/**
 * Server-only email helpers. `leadRecipients()` is the single source of truth
 * for where contact / lead notifications are delivered.
 *
 * Sales, contact, and marketing always receive team notifications.
 * CONTACT_TO_EMAIL may add more recipients.
 * Example comma-separated list:
 *   CONTACT_TO_EMAIL="contact@ppcguru.ca,sales@ppcguru.ca"
 */

const REQUIRED_RECIPIENTS = [
  "sales@ppcguru.ca",
  "contact@ppcguru.ca",
  "marketing@ppcguru.ca",
];

/** Every lead form includes the three team inboxes, regardless of environment settings. */
export function leadRecipients(_source?: string): string[] {
  const parsed = (process.env.CONTACT_TO_EMAIL ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  return [...new Set([
    ...REQUIRED_RECIPIENTS,
    ...parsed,
  ])];
}

/** The "from" address used on all outbound mail. For SMTP this must match the
 *  authenticated mailbox (e.g. "PPC Guru <contact@ppcguru.ca>"). */
export function fromAddress(): string {
  return process.env.CONTACT_FROM_EMAIL || "PPC Guru <contact@ppcguru.ca>";
}

function smtpConfigured(): boolean {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

function smtpSelected(): boolean {
  // Production lead mail must never authenticate to the suspended mailbox.
  return process.env.NODE_ENV !== "production" && process.env.EMAIL_PROVIDER !== "resend" && smtpConfigured();
}

/** True when at least one real delivery channel (SMTP or Resend) is configured. */
export function emailConfigured(): boolean {
  return smtpSelected() || Boolean(process.env.RESEND_API_KEY);
}

export type MailInput = {
  to: string | string[];
  subject: string;
  html?: string;
  text?: string;
  replyTo?: string;
  headers?: Record<string, string>;
  /** Allow the Resend shared-sender rescue below when both channels reject the
   *  message. Only for INTERNAL mail (lead notifications) — never for anything
   *  addressed to the customer, which must not be re-routed to the team. */
  rescue?: boolean;
  /** Server-only retry bookkeeping for recipients a provider acknowledged. */
  onAccepted?: (recipients: string[]) => void;
};

/* ── Last-resort rescue channel ──────────────────────────────────────────────
   As of 2026-09-16 BOTH real channels are dead at the provider, not in code:
     • Hostinger answers hello@ppcguru.ca with
       "554 5.7.1 Outbound sending is disabled for this account";
     • Resend answers every send from ppcguru.ca with
       403 "The ppcguru.ca domain is not verified".
   So lead notifications were being written to Supabase and then silently
   dropped. Resend always accepts its own shared sender addressed to the
   account owner, so an INTERNAL message that nothing else would take is
   re-sent from there rather than lost. Delete this block once ppcguru.ca is
   verified at resend.com/domains (or Hostinger re-enables outbound). */
const RESCUE_FROM = () => process.env.RESEND_RESCUE_FROM || "PPC Guru <onboarding@resend.dev>";
const RESCUE_TO = () => process.env.RESEND_RESCUE_TO || "marketing@ppcguru.ca";

/** Resend rejections that mean "this sender identity isn't allowed yet". */
function isResendIdentityError(message: string): boolean {
  return /domain is not verified|only send testing emails/i.test(message);
}

/* ── SMTP circuit breaker ────────────────────────────────────────────────────
   Hostinger answers a mailbox whose outbound sending has been disabled with a
   permanent "554 5.7.1 Outbound sending is disabled for this account". Before
   this, EVERY form submission paid for a full SMTP connect + auth + rejected
   DATA round-trip TWICE (team notification + autoresponder) before falling
   back to Resend — that was most of the "submit button takes forever". A
   permanent (5xx) rejection now trips the breaker: SMTP is skipped for the
   next ten minutes and the Resend fallback is tried immediately. */
const SMTP_BREAKER_MS = 10 * 60_000;
let smtpDownUntil = 0;
let smtpLastError = "";

/** Last permanent SMTP error seen (for the admin email-health panel). */
export function smtpBreakerState(): { tripped: boolean; until: number; lastError: string } {
  return { tripped: Date.now() < smtpDownUntil, until: smtpDownUntil, lastError: smtpLastError };
}

function isPermanentSmtpError(err: unknown): boolean {
  const e = err as { responseCode?: number; code?: string; message?: string };
  if (typeof e?.responseCode === "number" && e.responseCode >= 500) return true;
  if (e?.code === "EAUTH") return true;
  return /outbound sending is disabled|authentication failed|invalid login/i.test(e?.message ?? "");
}

// One transporter per process — nodemailer pools the connection, so back-to-back
// sends (notification + autoresponder) share a socket instead of re-authenticating.
type Transporter = import("nodemailer").Transporter;
let transporterPromise: Promise<Transporter> | null = null;
async function smtpTransporter(): Promise<Transporter> {
  if (!transporterPromise) {
    transporterPromise = (async () => {
      const nodemailer = (await import("nodemailer")).default;
      const port = Number(process.env.SMTP_PORT || 465);
      return nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port,
        // 465 = implicit TLS; 587 = STARTTLS. SMTP_SECURE overrides if set.
        secure: process.env.SMTP_SECURE ? process.env.SMTP_SECURE === "true" : port === 465,
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
        pool: true,
        maxConnections: 2,
        // Hard caps so a slow mail host can never hold a form submission hostage.
        connectionTimeout: 8_000,
        greetingTimeout: 8_000,
        socketTimeout: 15_000,
      });
    })();
  }
  return transporterPromise;
}

/**
 * Single outbound-mail entry point. Prefers Hostinger SMTP (nodemailer) when
 * configured, falls back to Resend, otherwise logs. Best-effort: never throws,
 * Production and EMAIL_PROVIDER=resend skip SMTP entirely. Returns true only when providers
 * accepted every intended recipient; acceptance is not proof of inbox delivery.
 */
export async function sendMail(msg: MailInput): Promise<boolean> {
  const from = fromAddress();
  let pending = [...new Set((Array.isArray(msg.to) ? msg.to : [msg.to])
    .flatMap((address) => address.split(","))
    .map((address) => address.trim().toLowerCase()).filter(Boolean))];
  if (!pending.length) return false;

  // 1) SMTP (Hostinger) — preferred, unless the breaker is open.
  if (smtpSelected() && Date.now() >= smtpDownUntil) {
    try {
      const transporter = await smtpTransporter();
      const info = await transporter.sendMail({
        from,
        to: pending.join(", "),
        subject: msg.subject,
        html: msg.html,
        text: msg.text,
        replyTo: msg.replyTo,
        headers: msg.headers,
      });
      if (info.rejected?.length) console.warn("[email] SMTP rejected recipients:", info.rejected);
      const accepted = new Set((info.accepted ?? []).map((recipient: string | { address: string }) =>
        (typeof recipient === "string" ? recipient : recipient.address).toLowerCase()));
      msg.onAccepted?.(pending.filter((address) => accepted.has(address)));
      pending = pending.filter((address) => !accepted.has(address));
      if (!pending.length) return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error("[email] SMTP send failed:", message);
      if (isPermanentSmtpError(err)) {
        smtpDownUntil = Date.now() + SMTP_BREAKER_MS;
        smtpLastError = message;
        console.error(`[email] SMTP looks permanently broken — skipping it for ${SMTP_BREAKER_MS / 60_000} min and using Resend.`);
      }
      // fall through to Resend if available
    }
  }

  // 2) Resend fallback.
  if (process.env.RESEND_API_KEY) {
    try {
      const { Resend } = await import("resend");
      const resend = new Resend(process.env.RESEND_API_KEY);
      const { error } = await resend.emails.send({
        from,
        // Retry only recipients SMTP did not accept, avoiding duplicate mail.
        to: pending,
        subject: msg.subject,
        html: msg.html,
        text: msg.text ?? msg.subject,
        replyTo: msg.replyTo,
        headers: msg.headers,
      });
      // The SDK resolves (never throws) on a 4xx — e.g. "domain is not verified".
      if (error) {
        console.error("[email] Resend rejected the message:", error.message);
        if (msg.rescue && isResendIdentityError(error.message)) {
          const rescued = await rescueSend(resend, msg);
          // An owner-only rescue alert is useful, but cannot stand in for
          // acceptance by the required sales + contact destinations.
          if (rescued) {
            const accepted = pending.filter((address) => address === RESCUE_TO().trim().toLowerCase());
            msg.onAccepted?.(accepted);
            if (accepted.length === pending.length) return true;
          }
        }
        return false;
      }
      msg.onAccepted?.(pending);
      return true;
    } catch (err) {
      console.error("[email] Resend send failed:", err instanceof Error ? err.message : err);
    }
  }

  return false;
}

/**
 * Re-send an internal notification from Resend's shared sender to the Resend
 * account owner, keeping the original recipient list and Reply-To in the body
 * so the team can still reply straight to the lead.
 */
async function rescueSend(resend: import("resend").Resend, msg: MailInput): Promise<boolean> {
  const intended = Array.isArray(msg.to) ? msg.to.join(", ") : msg.to;
  const to = RESCUE_TO();
  try {
    const { error } = await resend.emails.send({
      from: RESCUE_FROM(),
      to: [to],
      subject: msg.subject,
      text: [
        msg.text ?? msg.subject,
        "",
        "———",
        `Delivered via the Resend shared sender because ppcguru.ca is not verified and Hostinger has outbound disabled on ${process.env.SMTP_USER ?? "the SMTP mailbox"}.`,
        `Intended recipients: ${intended}`,
        msg.replyTo ? `Reply to: ${msg.replyTo}` : "",
      ]
        .filter((l) => l !== "")
        .join("\n"),
      html: undefined,
      replyTo: msg.replyTo,
      headers: msg.headers,
    });
    if (error) {
      console.error("[email] rescue send rejected:", error.message);
      return false;
    }
    console.warn(`[email] lead notification rescued to ${to} (intended: ${intended}) — verify ppcguru.ca at resend.com/domains to stop this.`);
    return true;
  } catch (err) {
    console.error("[email] rescue send failed:", err instanceof Error ? err.message : err);
    return false;
  }
}

/* ── Delivery health probe (admin panel) ────────────────────────────────────
   Actually exercises the SMTP channel (connect + auth, no message) so the
   /admin Settings page can say WHY nobody is getting form emails instead of
   just "keys present". */
export type EmailChannelHealth = {
  channel: "smtp" | "resend";
  configured: boolean;
  ok: boolean;
  detail: string;
  ms: number;
};

export async function probeEmailHealth(): Promise<EmailChannelHealth[]> {
  const out: EmailChannelHealth[] = [];
  const t0 = Date.now();
  if (process.env.NODE_ENV === "production" || process.env.EMAIL_PROVIDER === "resend") {
    out.push({ channel: "smtp", configured: smtpConfigured(), ok: false, detail: "SMTP is bypassed; production and EMAIL_PROVIDER=resend use direct Resend delivery.", ms: 0 });
  } else if (!smtpConfigured()) {
    out.push({ channel: "smtp", configured: false, ok: false, detail: "SMTP_HOST / SMTP_USER / SMTP_PASS not set.", ms: 0 });
  } else {
    try {
      const transporter = await smtpTransporter();
      await transporter.verify();
      const b = smtpBreakerState();
      out.push({
        channel: "smtp",
        configured: true,
        ok: !b.tripped,
        detail: b.tripped
          ? `Login works but the last send was rejected: "${b.lastError}". Hostinger has disabled outbound mail for ${process.env.SMTP_USER}. Re-enable it in hPanel → Emails (or contact Hostinger support), then send a test.`
          : `Login OK as ${process.env.SMTP_USER} on ${process.env.SMTP_HOST}. Send a test to confirm outbound is enabled.`,
        ms: Date.now() - t0,
      });
    } catch (err) {
      out.push({ channel: "smtp", configured: true, ok: false, detail: `Connection/login failed: ${err instanceof Error ? err.message : String(err)}`, ms: Date.now() - t0 });
    }
  }
  if (!process.env.RESEND_API_KEY) {
    out.push({ channel: "resend", configured: false, ok: false, detail: "RESEND_API_KEY not set.", ms: 0 });
  } else {
    out.push({
      channel: "resend",
      configured: true,
      ok: true,
      detail: `Key present. Sends from ${fromAddress()} — the sending domain must be verified at resend.com/domains or every send is rejected with 403 "domain is not verified".`,
      ms: 0,
    });
  }
  return out;
}

/** Send a real test notification to the team list; returns the outcome. */
export async function sendTestNotification(): Promise<{ ok: boolean; detail: string }> {
  const to = leadRecipients();
  const t0 = Date.now();
  const ok = await sendMail({
    to,
    rescue: true,
    subject: "[Test] PPC Guru form notifications are working",
    text: `This is a delivery test sent from the website admin at ${new Date().toISOString()}.\nRecipients: ${to.join(", ")}\nIf you can read this, lead notifications will arrive here.`,
  });
  const b = smtpBreakerState();
  const detail = ok
    ? `Accepted for ${to.join(", ")} in ${Date.now() - t0} ms. Check the recipient inboxes to confirm delivery.`
    : `Not all intended recipients accepted the message.${b.lastError ? ` SMTP said: ${b.lastError}.` : ""} An owner-only rescue alert does not confirm team delivery. Check the sender's domain verification and provider delivery logs.`;
  return { ok, detail };
}

/* ── Lead autoresponder (sent TO the person who filled a form) ──────────────
   CASL-compliant: identifies the sender, states why they're getting it, and
   carries an unsubscribe path + mailing address in the footer. Best-effort —
   never throws, so a delivery hiccup can't break form submission. */

const BUSINESS = {
  name: "PPC Guru",
  email: "contact@ppcguru.ca",
  site: "https://ppcguru.ca",
  // [VERIFY-client] confirm the real mailing address for the CASL footer.
  address: "Toronto, Ontario, Canada",
};

// Colours mirror the site (ink / lime / cream) so the email feels on-brand.
const C = { ink: "#14170e", lime: "#ceff3a", cream: "#f1efe3", olive: "#5f6f17", dim: "#54564a", faint: "#8a8c72" };

/** Sources select fixed, first-party destinations; form input cannot supply a URL. */
function autoresponderCopy(source?: string) {
  const search = /^landing:(google|meta)-ads-management-canada:(existing|launch)$/.exec(source || "");
  if (search) {
    const platform = search[1] === "google" ? "Google Ads" : "Meta Ads";
    const audit = search[2] === "existing";
    const intro = "A strategist will review your request. The " + (audit ? "audit" : "launch plan") + " is 100% free.";
    const review = audit ? "We review your campaigns and lead tracking" : "We review your service area, goals and media budget";
    return {
      request: platform + (audit ? " audit request" : " launch plan request"),
      htmlIntro: intro, textIntro: intro, reviewHtml: review, reviewText: review,
      plan: audit ? "You get three prioritized fixes and a tracking check" : "You get a tailored launch plan with fees and ad spend shown separately",
      bookingUrl: "https://api.leadconnectorhq.com/widget/booking/zbrJAxyqqqT6te57YdYU",
      ctaLabel: "Choose a time to talk",
    };
  }
  if (source === "landing:google-meta-ads") {
    return {
      request: "Google Ads eligibility-review request",
      htmlIntro: "We’ll review your previous 30-day Google Ads performance to see whether your account qualifies. The offer is available to eligible existing advertisers; your request does not confirm eligibility. If we don’t generate more qualified leads during the agreed comparison period, our management fee for that period is $0. Ad spend is separate and non-refundable. Here’s what happens next:",
      textIntro: "We’ll review your previous 30-day Google Ads performance to see whether your account qualifies. The offer is available to eligible existing advertisers; your request does not confirm eligibility. If we don’t generate more qualified leads during the agreed comparison period, our management fee for that period is $0. Ad spend is separate and non-refundable. Here’s what happens next:",
      reviewHtml: "We verify your previous 30-day Google Ads baseline before launch",
      reviewText: "We verify your previous 30-day Google Ads baseline before launch",
      plan: "Before launch, we confirm eligibility, lead criteria, baseline, attribution, campaign period and a comparable advertising budget",
      bookingUrl: `${BUSINESS.site}/google-ads-and-meta-ads/thank-you#book`,
      ctaLabel: "Book your eligibility review",
    };
  }
  return {
    request: "request",
    htmlIntro: "A real strategist (not a bot) is already reviewing what you sent. Here's what happens next:",
    textIntro: "A real strategist is already reviewing what you sent. What happens next:",
    reviewHtml: "We review your ads / site &amp; find where budget is leaking",
    reviewText: "We review your ads / site and find where budget is leaking",
    plan: "You get a clear plan to turn spend into booked jobs",
    bookingUrl: `${BUSINESS.site}/free-audit`,
    ctaLabel: "Book your free audit call",
  };
}

function escapeHtmlText(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function autoresponderHtml(name: string, source?: string): string {
  const first = escapeHtmlText((name || "there").trim().split(/\s+/)[0]);
  const unsub = `mailto:${BUSINESS.email}?subject=Unsubscribe`;
  const copy = autoresponderCopy(source);
  return `<!doctype html><html><body style="margin:0;background:${C.cream};font-family:Arial,Helvetica,sans-serif;color:${C.ink};">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.cream};padding:28px 12px;">
    <tr><td align="center">
      <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#ffffff;border:1px solid #e3e0d0;border-radius:18px;overflow:hidden;">
        <tr><td style="background:${C.ink};padding:22px 28px;">
          <span style="color:${C.lime};font-weight:800;font-size:19px;letter-spacing:-.02em;">PPC&nbsp;Guru</span>
          <span style="color:#a9aa97;font-size:12px;"> &nbsp;·&nbsp; Google &amp; Meta Ads, done right</span>
        </td></tr>
        <tr><td style="padding:32px 28px 8px;">
          <h1 style="margin:0 0 14px;font-size:23px;line-height:1.25;">Thanks, ${first} — we've got your ${copy.request}. ✅</h1>
          <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:${C.dim};">
            ${copy.htmlIntro}
          </p>
          <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 20px;">
            <tr><td style="padding:6px 0;font-size:15px;color:${C.ink};">✅ &nbsp;${copy.reviewHtml}</td></tr>
            <tr><td style="padding:6px 0;font-size:15px;color:${C.ink};">📞 &nbsp;We reach out within <strong>1 business day</strong> with next steps</td></tr>
            <tr><td style="padding:6px 0;font-size:15px;color:${C.ink};">🚀 &nbsp;${copy.plan}</td></tr>
          </table>
          <a href="${copy.bookingUrl}" style="display:inline-block;background:${C.lime};color:${C.ink};font-weight:700;font-size:14px;text-decoration:none;padding:14px 24px;border-radius:12px;">${copy.ctaLabel} →</a>
          <p style="margin:22px 0 0;font-size:14px;line-height:1.6;color:${C.dim};">
            In the meantime, our <a href="${BUSINESS.site}/tools" style="color:${C.olive};font-weight:700;">free calculators</a> and
            <a href="${BUSINESS.site}/blog" style="color:${C.olive};font-weight:700;">latest guides</a> are worth a look.
          </p>
          <p style="margin:20px 0 0;font-size:14px;line-height:1.6;color:${C.dim};">— The PPC Guru team</p>
        </td></tr>
        <tr><td style="padding:22px 28px;border-top:1px solid #eeece0;">
          <p style="margin:0 0 6px;font-size:11px;line-height:1.6;color:${C.faint};">
            You're receiving this because you submitted a form on <a href="${BUSINESS.site}" style="color:${C.faint};">ppcguru.ca</a>.
            ${BUSINESS.name} · ${BUSINESS.address} · <a href="mailto:${BUSINESS.email}" style="color:${C.faint};">${BUSINESS.email}</a>
          </p>
          <p style="margin:0;font-size:11px;color:${C.faint};">
            <a href="${unsub}" style="color:${C.faint};text-decoration:underline;">Unsubscribe</a> — you won't hear from us again.
          </p>
        </td></tr>
      </table>
    </td></tr>
  </table></body></html>`;
}

function autoresponderText(name: string, source?: string): string {
  const first = (name || "there").trim().split(/\s+/)[0];
  const copy = autoresponderCopy(source);
  return [
    `Thanks, ${first} — we've got your ${copy.request}.`,
    ``,
    copy.textIntro,
    `  - ${copy.reviewText}`,
    `  - We reach out within 1 business day with next steps`,
    `  - ${copy.plan}`,
    ``,
    `${copy.ctaLabel}: ${copy.bookingUrl}`,
    `Free tools: ${BUSINESS.site}/tools  ·  Guides: ${BUSINESS.site}/blog`,
    ``,
    `— The PPC Guru team`,
    ``,
    `———`,
    `You're receiving this because you submitted a form on ppcguru.ca.`,
    `${BUSINESS.name} · ${BUSINESS.address} · ${BUSINESS.email}`,
    `Unsubscribe: reply "Unsubscribe" or email ${BUSINESS.email}.`,
  ].join("\n");
}

/**
 * Send the branded welcome/autoresponder to a lead. Fire-and-forget: returns
 * false (never throws) when Resend isn't configured or delivery fails, so it
 * can't affect the form-submission result.
 */
export async function sendLeadAutoresponder(lead: { name?: string; email?: string }, context: { source?: string } = {}): Promise<boolean> {
  if (!lead.email || !emailConfigured()) return false;
  const name = lead.name || "";
  return sendMail({
    to: lead.email,
    subject: "Thanks — here's what happens next 🚀",
    html: autoresponderHtml(name, context.source),
    text: autoresponderText(name, context.source),
    headers: {
      // Improves deliverability + gives inbox providers a one-click unsubscribe.
      "List-Unsubscribe": `<mailto:${BUSINESS.email}?subject=Unsubscribe>`,
    },
  });
}
