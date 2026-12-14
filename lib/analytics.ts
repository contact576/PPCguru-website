"use client";

import { siteConfig } from "@/lib/site-config";
import { leadOfferFormEvent, type LeadOfferFormStage } from "@/lib/lead-offer-funnel";

/**
 * First-party, consent-aware event beacon.
 *
 * Sends lightweight interaction events (pageviews, clicks, form/tool events) to
 * our own /api/track endpoint, which writes them to Supabase. Business phone
 * clicks also expose a consent-aware GTM data-layer event below.
 *
 * A missing or invalid choice, unavailable storage and an explicit decline
 * all suppress measurement. Sales forms stay independent of these helpers.
 */

const CONSENT_KEY = "ppcg_cookie_consent";
const SID_KEY = "ppcg_sid";

/** First-party session identifier for opted-in visits. */
export function sessionId(): string | undefined {
  if (consentState() !== "accepted") return;
  try {
    let id = localStorage.getItem(SID_KEY);
    if (!id) {
      id = crypto?.randomUUID?.() ?? `${Date.now()}${Math.random().toString(36).slice(2)}`;
      localStorage.setItem(SID_KEY, id);
    }
    return id;
  } catch {
    return undefined;
  }
}

/** Current cookie-consent choice. `null` = they haven't answered the banner yet. */
export function consentState(): "accepted" | "declined" | null {
  try {
    const v = localStorage.getItem(CONSENT_KEY);
    if (v === "accepted" && typeof document !== "undefined" && !document.cookie.split("; ").includes("ppcg_consent=accepted")) return null;
    return v === "accepted" || v === "declined" ? v : null;
  } catch {
    return null;
  }
}

function readUtm(): Record<string, string> {
  try {
    const p = new URLSearchParams(location.search);
    const out: Record<string, string> = {};
    for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "gbraid", "wbraid", "fbclid", "msclkid", "gad_campaignid", "adgroupid", "matchtype", "device"]) {
      const v = p.get(k);
      if (v) out[k] = v.slice(0, 200);
    }
    return out;
  } catch {
    return {};
  }
}

/** Fire a first-party event. Only accepted traffic reaches the first-party collector. */
export function sendEvent(event: string, extra: { target?: string; path?: string } = {}) {
  if (typeof window === "undefined") return;
  const consent = consentState();
  if (consent !== "accepted") return;
  try {
    postEvent({
      event,
      path: extra.path ?? location.pathname,
      referrer: document.referrer ? new URL(document.referrer).hostname : undefined,
      target: extra.target,
      session_id: sessionId(),
      consent: true,
      utm: readUtm(),
    });
  } catch {
    /* analytics must never break the page */
  }
}

function postEvent(payload: object) {
  const url = "/api/track";
  const body = JSON.stringify(payload);
  if (navigator.sendBeacon?.(url, new Blob([body], { type: "application/json" }))) return;
  fetch(url, { method: "POST", body, keepalive: true, headers: { "Content-Type": "application/json" } }).catch(() => {});
}

export function trackLeadOfferProgress(attemptId: string, stage: Exclude<LeadOfferFormStage, "submitted">) {
  if (consentState() !== "accepted") return;
  try {
    const event = leadOfferFormEvent(attemptId, stage, readUtm());
    if (event) postEvent(event);
  } catch {
    /* analytics must never break the form */
  }
}

/**
 * One event for a public business-phone link, including links rendered after
 * client navigation. This measures a tap to dial, not a completed phone call.
 * Returns true for a recognized link so the delegated tracker avoids also
 * recording the same interaction as a generic first-party click.
 */
export function trackBusinessPhoneClick({ href, linkText, source, isBusinessLink = false }: {
  href: string;
  linkText: string;
  source: string;
  isBusinessLink?: boolean;
}): boolean {
  if (typeof window === "undefined" || /^\/admin(?:\/|$)/.test(location.pathname)) return false;
  if (!/^tel:[+\d().\s-]+$/i.test(href)) return false;
  const nationalNumber = (value: string) => value.replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");
  const phoneNumber = nationalNumber(siteConfig.contact.phoneHref);
  // Marked links remain identifiable when Google replaces the dial string with
  // a forwarding number. Always report the actual URL that opens the dialer.
  if (!isBusinessLink && nationalNumber(href) !== phoneNumber) return false;
  if (consentState() !== "accepted") return true;

  sendEvent("phone_click", { target: href });
  try {
    const win = window as Window & { dataLayer?: Array<Record<string, unknown> | IArguments> };
    (win.dataLayer ??= []).push({
      event: "phone_click",
      click_url: href,
      link_url: href,
      phone_number: phoneNumber,
      page_path: location.pathname,
      link_text: linkText.slice(0, 120),
      source: source.slice(0, 120),
    });
  } catch {
    /* Tracking must never prevent the browser from opening its dialer. */
  }
  return true;
}

export type AnalyticsEvent =
  | "cta_click"
  | "audit_form_start"
  | "audit_form_submit"
  | "trial_offer_click"
  | "phone_click"
  | "whatsapp_click"
  /** Tap on the "Book a meeting" button / booking-calendar fallback link. */
  | "booking_click"
  | "calculator_complete"
  | "popup_submit"
  | "service_card_click";

type Oaiq = (...args: unknown[]) => void;

/** OpenAI (ChatGPT Ads) page_viewed — the pixel doesn't auto-track page views. */
export function trackPageViewed(path: string) {
  if (consentState() !== "accepted") return;
  (window as { oaiq?: Oaiq }).oaiq?.("measure", "page_viewed", {
    type: "contents",
    contents: [{ id: path, name: document.title, content_type: "page" }],
  });
}

const EID_KEY = "ppcg_lead_eid";

/**
 * The conversion event id for the next lead from this tab. Every lead form posts
 * it as a hidden `event_id` (see SessionField); the server sends it to the
 * OpenAI + Meta conversion APIs and trackLead() fires the pixel with the same
 * id, so the platforms count the lead once.
 */
export function leadEventId(): string {
  if (consentState() !== "accepted") return "";
  try {
    let id = sessionStorage.getItem(EID_KEY);
    if (!id) {
      id = crypto.randomUUID();
      sessionStorage.setItem(EID_KEY, id);
    }
    return id;
  } catch {
    return "";
  }
}

/**
 * A lead form succeeded: OpenAI Measurement Pixel `lead_created`, deduped with
 * the server-side event. Verify consent again before consuming an ID.
 * `requireId` (thank-you pages) skips reloads/direct visits that had no submit.
 */
export function trackLead({ requireId = false, expectedEventId }: { requireId?: boolean; expectedEventId?: string } = {}): boolean {
  if (typeof window === "undefined" || consentState() !== "accepted") return false;
  let id: string | null = null;
  try {
    id = sessionStorage.getItem(EID_KEY);
    if (expectedEventId && id !== expectedEventId) return false;
    sessionStorage.removeItem(EID_KEY); // next lead gets a fresh id
  } catch {
    /* storage unavailable */
  }
  if (expectedEventId && id !== expectedEventId) return false;
  if (requireId && !id) return false;
  // Any other forms mounted on this page must rotate away from the consumed ID.
  window.dispatchEvent?.(new Event("ppcg:receipt-consumed"));
  (window as { oaiq?: Oaiq }).oaiq?.("measure", "lead_created", { type: "customer_action" }, id ? { event_id: id } : undefined);
  return true;
}

/** Back-compat helper used across the app — now forwards to the first-party beacon. */
export function track(event: AnalyticsEvent, payload: Record<string, unknown> = {}) {
  const target =
    typeof payload.label === "string" ? payload.label : typeof payload.target === "string" ? payload.target : undefined;
  sendEvent(event, { target });
  if (process.env.NODE_ENV !== "production") {
    // eslint-disable-next-line no-console
    console.debug("[analytics]", event, payload);
  }
}
