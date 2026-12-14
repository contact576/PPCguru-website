import { ATTRIBUTION_COOKIE, newTouch, nextTouch, parseTouch, type LeadAttribution } from "@/lib/lead-attribution";

/**
 * Request-scoped signals the ad platforms' server-side conversion APIs match on
 * (Meta CAPI — lib/meta-capi.ts, OpenAI Conversions API — lib/openai-capi.ts).
 *
 * Must be read during the server action, NOT inside `after()`: headers() and
 * cookies() are gone once the response has been sent.
 */
export type ConversionContext = {
  attribution?: LeadAttribution;
  ip?: string;
  userAgent?: string;
  sourceUrl?: string;
  /** Meta Pixel cookies. */
  fbp?: string;
  fbc?: string;
  /** OpenAI pixel: click reference + browser reference cookies. */
  oppref?: string;
  obref?: string;
  /** Both the current browser submission and the same-site consent cookie must agree. */
  accepted: boolean;
};

export async function readConversionContext(form?: FormData): Promise<ConversionContext> {
  try {
    if (form?.get("measurement_consent") !== "accepted") return { accepted: false };
    const { headers, cookies } = await import("next/headers");
    const c = await cookies();
    if (c.get("ppcg_consent")?.value !== "accepted") return { accepted: false };
    const h = await headers();
    const raw = h.get("referer");
    const url = raw ? new URL(raw) : undefined;
    const sameSite = url?.host === h.get("host") || url?.hostname === "ppcguru.ca" || url?.hostname === "www.ppcguru.ca";
    const previous = parseTouch(c.get(ATTRIBUTION_COOKIE)?.value);
    const attribution = url && sameSite ? nextTouch(previous, newTouch(url)) : previous;
    const sourceUrl = url && sameSite ? url.origin + url.pathname : undefined;
    let fbc = c.get("_fbc")?.value;
    if (!fbc && attribution) {
      const fbclid = attribution.last.fbclid;
      if (fbclid) fbc = `fb.1.${Date.now()}.${fbclid}`;
    }
    return {
      ip: h.get("x-forwarded-for")?.split(",")[0].trim() || h.get("x-real-ip") || undefined,
      userAgent: h.get("user-agent") || undefined,
      sourceUrl,
      fbp: c.get("_fbp")?.value,
      fbc,
      oppref: c.get("__oppref")?.value,
      obref: c.get("__obref")?.value,
      accepted: true,
      attribution,
    };
  } catch {
    return { accepted: false };
  }
}

/** Browser-generated conversion event id, shared by pixel + server so each lead counts once. */
export function cleanEventId(v: unknown): string | undefined {
  return typeof v === "string" && /^[\w-]{8,64}$/.test(v) ? v : undefined;
}

/** A QA query parameter alone must never make us discard a genuine prospect. */
export function internalQa(email: string, company: string): boolean {
  return /@ppcguru\.ca$/i.test(email.trim()) && /\bQA\b.*\bTEST\b|\bDO NOT CONTACT\b/i.test(company);
}
