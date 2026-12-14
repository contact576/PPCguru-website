"use client";

import { useActionState, useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight, CircleCheck, X } from "lucide-react";
import { submitSearchLead, type SearchLeadState } from "@/app/actions/search-lead";
import { ConfirmedSearchConversion } from "@/components/landing/confirmed-search-conversion";
import { SessionField } from "@/components/shared/session-field";
import { TurnstileField } from "@/components/shared/turnstile-field";
import { BUDGET_OPTIONS } from "@/lib/data/form-options";
import { track } from "@/lib/analytics";
import { enhanceSearchPage } from "./enhance";
import { siteConfig } from "@/lib/site-config";
import styles from "./search.module.css";

type Stage = "launch" | "existing";
const fields = [
  { name: "company", label: "Business name", type: "text", autoComplete: "organization", required: true },
  { name: "city", label: "City", type: "text", autoComplete: "address-level2", required: true },
  { name: "name", label: "Your name", type: "text", autoComplete: "name", required: true },
  { name: "email", label: "Email", type: "email", autoComplete: "email", required: true },
  { name: "phone", label: "Phone", type: "tel", autoComplete: "tel", required: false },
] as const;


export function SearchRequest({ platform, launchNote }: { platform: "google" | "meta"; launchNote?: ReactNode }) {
  const [stage, setStage] = useState<Stage | null>(null);
  const [values, setValues] = useState({ company: "", city: "", name: "", email: "", phone: "", budget: "" });
  const [attempt, setAttempt] = useState(0);
  const [token, setToken] = useState("");
  const [state, submit, pending] = useActionState(async (prev: SearchLeadState, data: FormData): Promise<SearchLeadState> => {
    try {
      return await submitSearchLead(prev, data);
    } catch {
      return { ok: false, message: "We couldn’t confirm your request. Please check your inbox or email our team." };
    }
  }, { ok: false, message: "" });
  const section = useRef<HTMLDialogElement>(null);
  const started = useRef(false);
  const verify = Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY) && !token;
  const offer = stage === "launch" ? "launch plan" : "account audit";
  const service = platform === "google" ? "Google Ads" : "Meta Ads";
  const reachUs = <a href={`mailto:${siteConfig.contact.salesEmail}`}>{siteConfig.contact.salesEmail}</a>;

  useEffect(() => {
    if (!state.ok && !state.message) return;
    if (!state.ok) {
      setAttempt((n) => n + 1);
      setToken("");
    }
    const target = section.current?.querySelector<HTMLElement>('[aria-invalid="true"], [role="alert"], h2');
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: "center" });
  }, [state]);

  useEffect(() => {
    const dialog = section.current!;
    return enhanceSearchPage(dialog.closest<HTMLElement>("[data-platform]")!);
  }, []);

  useEffect(() => {
    const dialog = section.current!;
    const page = dialog.closest<HTMLElement>("[data-platform]")!;
    function openRequest(event: MouseEvent) {
      const next = (event.target as Element).closest<HTMLElement>("[data-offer]")?.dataset.offer;
      if (next !== "launch" && next !== "existing") return;
      if (!state.ok) {
        setStage(next);
        setToken("");
        if (!started.current) {
          started.current = true;
          track("audit_form_start", { label: `search:${platform}:${next}` });
        }
      }
      dialog.showModal();
      dialog.scrollTop = 0;
      dialog.querySelector("h2")?.focus({ preventScroll: true });
    }
    page.addEventListener("click", openRequest);
    return () => page.removeEventListener("click", openRequest);
  }, [platform, state.ok]);

  return (
    <dialog id="lead-dialog" className={styles.request} ref={section} data-clarity-mask="true" aria-labelledby="request-title"
      data-lenis-prevent="" onClose={() => { if (!state.ok) setStage(null); setToken(""); }}
      onCancel={e => { if (pending) e.preventDefault(); }}
      onClick={e => {
        if (pending || e.target !== e.currentTarget) return;
        const rect = e.currentTarget.getBoundingClientRect();
        if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) e.currentTarget.close();
      }}>
      <button className={styles.dismiss} type="button" data-dismiss="" aria-label="Close" disabled={pending} onClick={() => section.current?.close()}><X size={20} aria-hidden /></button>
      {state.ok ? (
        <div className={styles.success}>
          {state.eventId && <ConfirmedSearchConversion eventId={state.eventId} platform={platform} />}
          <CircleCheck size={42} aria-hidden="true" />
          <h2 id="request-title" tabIndex={-1}>We received your request.</h2>
          <p>Our team will follow up about your free {service} {offer}. You can also choose a time to speak with us now.</p>
          <a className={styles.primary} href={siteConfig.booking.url} target="_blank" rel="noopener noreferrer"
            onClick={() => track("booking_click", { label: `search:${platform}:${stage}` })}>
            Book a free call <ArrowRight aria-hidden="true" />
          </a>
          <p>Questions? {reachUs}</p>
        </div>
      ) : (
        <>
          <p className={styles.label}>100% free · No obligation</p>
          <h2 id="request-title" data-request-title="" tabIndex={-1}>Free {service} {offer}</h2>
          {launchNote && <div data-launch-credit="" hidden={stage !== "launch"}>{launchNote}</div>}
          <p className={styles.explain} data-request-hint="" hidden={Boolean(launchNote) && stage === "launch"}>{stage === "existing" ? "Get three priority fixes and a tracking check." : "See what to test first and how much to budget."}</p>
          <form action={submit} aria-busy={pending} onSubmit={(event) => {
            if (pending || verify || !stage) event.preventDefault();
          }}>
            <input type="hidden" name="platform" value={platform} />
            <input type="hidden" name="stage" value={stage ?? ""} />
            <input type="text" name="company_website" tabIndex={-1} autoComplete="off" aria-hidden="true" hidden />
            <SessionField />
            <div className={styles.fields}>
              {fields.map(({ name, label, type, autoComplete, required }) => (
                <label key={name}>
                  <span>{label}{!required && <small> (optional)</small>}</span>
                  <input name={name} type={type} autoComplete={autoComplete} required={required}
                    minLength={name === "name" || name === "company" || name === "city" ? 2 : undefined}
                    value={values[name]} onChange={(e) => setValues({ ...values, [name]: e.target.value })}
                    readOnly={pending} aria-invalid={!!state.errors?.[name]}
                    aria-describedby={state.errors?.[name] ? `error-${name}` : undefined} />
                  {state.errors?.[name] && <span className={styles.error} id={`error-${name}`}>{state.errors[name]}</span>}
                </label>
              ))}
              <label>
                <span>Ad spend / month <small>(CAD)</small></span>
                <select name="budget" value={values.budget} disabled={pending} onChange={(e) => setValues({ ...values, budget: e.target.value })}>
                  <option value="">Optional</option>
                  {BUDGET_OPTIONS.map((value) => <option key={value}>{value}</option>)}
                  <option>Not sure</option>
                </select>
              </label>
            </div>
            {stage && <TurnstileField resetKey={attempt} onToken={setToken} className={styles.human} />}
            {state.message && <p role="alert" tabIndex={-1} className={styles.error}>{state.message} You can also reach us at {reachUs}.</p>}
            <button className={styles.primary} type="submit" disabled={pending || verify || !stage}>
              {pending ? "Sending…" : verify ? "Verifying…" : `Get my free ${offer}`} <ArrowRight aria-hidden="true" />
            </button>
            <p className={styles.privacy}>We’ll contact you about this request. <a href="/privacy" target="_blank" rel="noopener noreferrer">Privacy policy</a>{verify && <> · Need help? {reachUs}</>}</p>
          </form>
        </>
      )}
    </dialog>
  );
}
