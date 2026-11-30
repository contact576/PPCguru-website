export const LEAD_OFFER_FORM_EVENT = "lead_offer_form";
export const LEAD_OFFER_FORM_PATH = "/100-leads";
export const LEAD_OFFER_FORM_STAGES = ["started", "business_completed", "campaign_completed", "submitted"] as const;

export type LeadOfferFormStage = (typeof LEAD_OFFER_FORM_STAGES)[number];

/** The form funnel uses a fresh attempt ID, separate from visitor identity and ad attribution. */
export function leadOfferFormEvent(attemptId: unknown, stage: LeadOfferFormStage, utm?: Record<string, string>) {
  if (typeof attemptId !== "string" || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(attemptId)) return null;
  if (utm?.utm_source?.toLowerCase() !== "chatgpt" || utm.utm_medium?.toLowerCase() !== "paid") return null;
  const { utm_campaign, utm_content } = utm;
  if (!utm_campaign || !utm_content || !/^cmpn_[a-f0-9]{32}$/.test(utm_campaign) || !/^ad_[a-f0-9]{32}$/.test(utm_content)) return null;
  return {
    event: LEAD_OFFER_FORM_EVENT,
    path: LEAD_OFFER_FORM_PATH,
    target: stage,
    session_id: attemptId,
    utm: { utm_source: "chatgpt", utm_medium: "paid", utm_campaign, utm_content },
  };
}
