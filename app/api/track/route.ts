import { NextRequest, NextResponse, after } from "next/server";
import { z } from "zod";
import { saveVisitorEvent } from "@/lib/tracking";
import { LEAD_OFFER_FORM_EVENT, leadOfferFormEvent } from "@/lib/lead-offer-funnel";
import { resolveVisitor, touchIdentity } from "@/lib/identity";
import { runJourneys } from "@/lib/journeys";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * First-party analytics collector. Receives lightweight interaction events from
 * the browser (see lib/analytics.ts). Hardened:
 *  - POST only, body size capped, Zod-validated, unknown keys stripped.
 *  - Per-instance rate limit per IP.
 *  - IP / coarse geo / user-agent are stored ONLY when the client reports consent.
 *
 * It is also where a visit becomes attributable: if this device (or the signed
 * identity cookie) belongs to someone who has previously submitted a form, the
 * event is stamped with their `lead_id` and the behavioural journeys are
 * evaluated. Both the identity lookup and the journey run happen in `after()`
 * so the browser still gets its 204 immediately — analytics must never be felt.
 */
const schema = z.object({
  event: z.string().min(1).max(40),
  path: z.string().max(512).optional(),
  referrer: z.string().max(1024).optional(),
  target: z.string().max(200).optional(),
  session_id: z.string().max(64).optional(),
  consent: z.boolean().optional(),
  utm: z.record(z.string().max(40), z.string().max(200)).optional(),
});

// Best-effort per-instance limiter (serverless instances are short-lived, but this
// still blunts abusive bursts). ~40 events / 10s from a single IP.
const hits = new Map<string, { n: number; t: number }>();
function rateLimited(ip: string): boolean {
  if (!ip) return false;
  const now = Date.now();
  const cur = hits.get(ip);
  if (!cur || now - cur.t > 10_000) {
    hits.set(ip, { n: 1, t: now });
    if (hits.size > 5000) hits.clear(); // bound memory
    return false;
  }
  cur.n += 1;
  return cur.n > 40;
}

function clientIp(req: NextRequest): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "";
}

export async function POST(req: NextRequest) {
  if (req.cookies.get("ppcg_consent")?.value !== "accepted") return new NextResponse(null, { status: 204 });
  let body: unknown;
  try {
    const text = await req.text();
    if (text.length > 4000) return NextResponse.json({ ok: false }, { status: 413 });
    body = JSON.parse(text);
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ ok: false }, { status: 400 });

  const ip = clientIp(req);
  if (rateLimited(ip)) return NextResponse.json({ ok: false }, { status: 429 });

  const data = parsed.data;
  if (data.event === LEAD_OFFER_FORM_EVENT) {
    const stage = data.target;
    if (stage !== "started" && stage !== "business_completed" && stage !== "campaign_completed") {
      return NextResponse.json({ ok: false }, { status: 400 });
    }
    const progress = leadOfferFormEvent(data.session_id, stage, data.utm);
    if (!progress) return NextResponse.json({ ok: false }, { status: 400 });
    after(async () => {
      if (!(await saveVisitorEvent(progress))) console.warn("[track] Unable to save form progress.");
    });
    return new NextResponse(null, { status: 204 });
  }
  if (data.consent !== true) return new NextResponse(null, { status: 204 });
  const consent = data.consent === true;
  const geo = (h: string) => (consent ? req.headers.get(h) || null : null);

  // Read everything request-scoped up front, so the deferred work below doesn't
  // depend on `req` still being live.
  const event = {
    session_id: data.session_id,
    event: data.event,
    path: data.path,
    referrer: data.referrer,
    target: data.target,
    utm: data.utm ?? null,
    // Personal / technical fields — consent-gated (PIPEDA-aligned).
    ip: consent ? ip || null : null,
    country: geo("x-vercel-ip-country"),
    region: geo("x-vercel-ip-country-region"),
    city: consent ? decodeURIComponent(req.headers.get("x-vercel-ip-city") || "").trim() || null : null,
    ua: consent ? (req.headers.get("user-agent") || "").slice(0, 400) || null : null,
  };

  // Everything past this point runs AFTER the 204 is on the wire. Identity
  // resolution and journey evaluation both hit the DB, and a visitor should
  // never wait on our bookkeeping.
  after(async () => {
    try {
      // Known person? Cookie first, then this device's mapping. Null for the
      // overwhelming majority of traffic, which costs one indexed lookup.
      const visitor = await resolveVisitor(data.session_id);

      await saveVisitorEvent({ ...event, lead_id: visitor?.leadId ?? null });

      if (visitor) {
        await touchIdentity(data.session_id);
        // Behaviour-triggered email (return visit, high intent). Self-limiting:
        // consent-checked and frequency-capped inside.
        await runJourneys({ visitor, event: data.event, path: data.path });
      }
    } catch (err) {
      console.error("[track] deferred work failed:", err instanceof Error ? err.message : err);
    }
  });

  return new NextResponse(null, { status: 204 });
}

// Any non-POST verb → 405.
export function GET() {
  return NextResponse.json({ ok: false }, { status: 405 });
}
