export const angles = {
 google: {
  first: "Google Ads leads", accent: "going nowhere?", end: "", platform: "google",
  line: "Paying for wrong numbers, out-of-area calls or quotes that never book?",
  scope: "We’ll check your search terms, targeting and conversion tracking, then show you what to fix first.", review: 0
 },
 meta: {
  first: "Meta leads that", accent: "never reply?", end: "", platform: "meta",
  line: "The form fills are cheap. Reaching the right people is expensive.",
  scope: "We’ll check your ads, lead forms and follow-up process, then show you what to fix first.", review: 5
 },
 waste: {
  first: "Where does your", accent: "ad spend go?", end: "", platform: "google",
  line: "Before you increase your budget, find out which clicks are worth paying for.",
  scope: "We’ll check for mismatched searches, wasted spend and conversions counted twice.", review: 0
 },
 agency: {
  first: "Choosing a new", accent: "Google Ads", end: " agency?", platform: "google",
  line: "See how we’d manage your current campaigns before you sign.",
  scope: "Get an independent review of your spend and lead quality, with a clear list of what to keep and what to change.", review: 3
 }
} as const;
export type Focus = keyof typeof angles;
export const platforms = { google: "Google Ads", meta: "Meta Ads", both: "Both" } as const;
export const spend = {
  "under-1000": "Under $1,000",
  "1000-2500": "$1,000 – $2,499",
  "2500-5000": "$2,500 – $4,999",
  "5000-plus": "$5,000+",
} as const;
export function focusFor(input: unknown): Focus {
  return typeof input === "string" && Object.hasOwn(angles,input) ? input as Focus : "google";
}
export const calendar = "https://api.leadconnectorhq.com/widget/booking/zbrJAxyqqqT6te57YdYU";
export const reviewSource = "landing:ads-audit";
