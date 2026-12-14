"use client";

import { useEffect, useState } from "react";
import { sessionId, consentState, leadEventId } from "@/lib/analytics";
import { newTouch } from "@/lib/lead-attribution";

function useMeasurementConsent() {
  const [accepted, setAccepted] = useState(false);
  useEffect(() => {
    const sync = () => setAccepted(consentState() === "accepted");
    sync();
    window.addEventListener("ppcg:consent", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("ppcg:consent", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return accepted;
}

/** Only opted-in legacy forms may include campaign values in their hidden fields. */
export function useLeadAttribution(isLeadOffer: boolean) {
  const accepted = useMeasurementConsent();
  const empty = { utm: "", oppref: "" };
  if (!accepted) return empty;
  try {
    const url = new URL(window.location.href);
    const oppref = isLeadOffer ? url.searchParams.get("oppref") || "" : "";
    return {
      utm: JSON.stringify(newTouch(url, document.referrer)),
      oppref: oppref.length <= 2048 ? oppref : "",
    };
  } catch {
    return empty;
  }
}

/** Keep a request functional even when all optional measurement fields are empty. */
export function SessionField() {
  const accepted = useMeasurementConsent();
  const [sid, setSid] = useState("");
  const [eid, setEid] = useState("");
  useEffect(() => {
    const refresh = () => {
      setSid(accepted ? sessionId() ?? "" : "");
      setEid(accepted ? leadEventId() : "");
    };
    refresh();
    window.addEventListener("ppcg:receipt-consumed", refresh);
    return () => window.removeEventListener("ppcg:receipt-consumed", refresh);
  }, [accepted]);
  return (
    <>
      <input type="hidden" name="measurement_consent" value={accepted ? "accepted" : ""} readOnly />
      <input type="hidden" name="session_id" value={accepted ? sid : ""} readOnly />
      <input type="hidden" name="event_id" value={accepted ? eid : ""} readOnly />
    </>
  );
}
