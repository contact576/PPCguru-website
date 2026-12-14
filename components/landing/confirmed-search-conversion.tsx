"use client";

import { useEffect } from "react";
import { consentState, sendEvent, trackLead } from "@/lib/analytics";
import { configureGoogleMetaAds, googleMetaTag, GOOGLE_META_ADS_CONVERSION, GOOGLE_META_GA4_ID } from "@/components/landing/google-meta-analytics";

export type SearchPlatform = "google" | "meta";

/** A server success and the same unconsumed browser ID are both required. */
export function recordConfirmedLead(eventId: string | undefined, formName: string) {
  if (!eventId || consentState() !== "accepted") return false;
  if (!trackLead({ requireId: true, expectedEventId: eventId })) return false;
  sendEvent("audit_form_submit", { target: formName });
  configureGoogleMetaAds();
  googleMetaTag("event", "generate_lead", { send_to: GOOGLE_META_GA4_ID, form_name: formName, event_id: eventId });
  if (formName.endsWith("_ads_management")) googleMetaTag("event", "conversion", { send_to: GOOGLE_META_ADS_CONVERSION, transaction_id: eventId });
  const win = window as typeof window & { fbq?: (...args: unknown[]) => void };
  win.fbq?.("track", "Lead", { content_name: formName }, { eventID: eventId });
  return true;
}

export function ConfirmedSearchConversion({ eventId, platform }: { eventId?: string; platform: SearchPlatform }) {
  useEffect(() => {
    recordConfirmedLead(eventId, platform + "_ads_management");
  }, [eventId, platform]);
  return null;
}
