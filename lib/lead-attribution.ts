/** Keep only attribution data. Never forward the full query, fragment or an arbitrary referrer. */
export const ATTRIBUTION_COOKIE = "ppcg_touch";
const KEYS = [
  "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content",
  "gclid", "gbraid", "wbraid", "fbclid", "msclkid", "gad_campaignid",
  "adgroupid", "matchtype", "device",
] as const;

export type Touch = Partial<Record<typeof KEYS[number] | "path" | "referrer", string>>;
export type LeadAttribution = { first: Touch; last: Touch };

function clean(input: Record<string, unknown>): Touch {
  const out: Touch = {};
  for (const key of KEYS) {
    const value = input[key];
    if (typeof value !== "string" || !value.trim() || /[\r\n@<>]/.test(value)) continue;
    if (/^(gclid|gbraid|wbraid|fbclid|msclkid)$/.test(key) && !/^[\w.~-]{1,300}$/.test(value)) continue;
    out[key] = value.trim().slice(0, 300);
  }
  if (typeof input.path === "string" && /^\/(?!\/)[a-zA-Z0-9/_-]{0,199}$/.test(input.path)) out.path = input.path;
  if (typeof input.referrer === "string" && /^[a-z0-9.-]{1,150}$/i.test(input.referrer)) out.referrer = input.referrer;
  return out;
}

export function parseTouch(raw?: string): LeadAttribution | undefined {
  try {
    if (!raw || raw.length > 4100) return;
    const data = JSON.parse(raw.startsWith("{") ? raw : decodeURIComponent(raw));
    const first = clean(data.first);
    const last = clean(data.last);
    if (first.path && last.path) return { first, last };
  } catch { /* Malformed attribution must not prevent an enquiry. */ }
}

export function newTouch(url: URL, referrer = ""): Touch {
  let host: string | undefined;
  try {
    const ref = new URL(referrer);
    if (ref.hostname.replace(/^www\./, "") !== url.hostname.replace(/^www\./, "")) host = ref.hostname;
  } catch { /* No external referrer. */ }
  return clean({ ...Object.fromEntries(url.searchParams), path: url.pathname, referrer: host });
}

/** A new ad replaces the entire previous click. Never splice together IDs from separate visits. */
export function nextTouch(previous: LeadAttribution | undefined, current: Touch): LeadAttribution | undefined {
  if (!current.path) return previous;
  if (!previous) return { first: current, last: current };
  const tagged = KEYS.some((key) => current[key]);
  if (!tagged && !current.referrer) return previous;
  return { first: previous.first, last: current };
}

/** Short-lived first-party storage for cross-page handoff, only after explicit acceptance. */
export function rememberTouch(consent: "accepted" | "declined" | null, firstLoad: boolean) {
  try {
    const suffix = "; Path=/; SameSite=Lax; Secure";
    if (consent !== "accepted") {
      document.cookie = ATTRIBUTION_COOKIE + "=; Max-Age=0" + suffix;
      return;
    }
    const previous = parseTouch(document.cookie.split("; ").find((s) => s.startsWith(ATTRIBUTION_COOKIE + "="))?.slice(ATTRIBUTION_COOKIE.length + 1));
    const current = newTouch(new URL(location.href), firstLoad ? document.referrer : "");
    const next = nextTouch(previous, current);
    if (!next || previous === next) return;
    const raw = encodeURIComponent(JSON.stringify(next));
    document.cookie = ATTRIBUTION_COOKIE + "=" + (raw.length <= 3900 ? raw + "; Max-Age=1800" : "; Max-Age=0") + suffix;
  } catch { /* Storage is optional. */ }
}
