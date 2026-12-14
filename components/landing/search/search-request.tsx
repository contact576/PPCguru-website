"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, CircleCheck, FileSearch, LockKeyhole, Rocket } from "lucide-react";
import { submitSearchLead, type SearchLeadState } from "@/app/actions/search-lead";
import { ConfirmedSearchConversion } from "@/components/landing/confirmed-search-conversion";
import { SessionField } from "@/components/shared/session-field";
import { TurnstileField } from "@/components/shared/turnstile-field";
import { BUDGET_OPTIONS } from "@/lib/data/form-options";
import { track } from "@/lib/analytics";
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

const offers = [
  { stage: "launch", title: "I’m starting ads", action: "Get a free launch plan", icon: Rocket },
  { stage: "existing", title: "I’m running ads", action: "Get a free account audit", icon: FileSearch },
] as const;

export function SearchRequest({ platform }: { platform: "google" | "meta" }) {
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
  const section = useRef<HTMLDivElement>(null);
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

  function select(next: Stage | null) {
    setStage(next);
    setToken("");
    if (next && !started.current) {
      started.current = true;
      track("audit_form_start", { label: `search:${platform}:${next}` });
    }
    requestAnimationFrame(() => {
      section.current?.querySelector("h2")?.focus({ preventScroll: true });
      if (section.current && section.current.getBoundingClientRect().bottom > window.innerHeight) {
        section.current.scrollIntoView({ block: "start" });
      }
    });
  }

  return (
    <div id="request" className={styles.request} ref={section} data-clarity-mask="true">
      {state.ok ? (
        <div className={styles.success}>
          {state.eventId && <ConfirmedSearchConversion eventId={state.eventId} platform={platform} />}
          <CircleCheck size={42} aria-hidden="true" />
          <h2 tabIndex={-1}>We received your request.</h2>
          <p>Our team will follow up about your free {service} {offer}. You can also choose a time to speak with us now.</p>
          <a className={styles.primary} href={siteConfig.booking.url} target="_blank" rel="noopener noreferrer"
            onClick={() => track("booking_click", { label: `search:${platform}:${stage}` })}>
            Book a free call <ArrowRight aria-hidden="true" />
          </a>
          <p>Questions? {reachUs}</p>
        </div>
      ) : !stage ? (
        <>
          <p className={styles.label}>100% free · No obligation</p>
          <h2 tabIndex={-1}>Where are you now?</h2>
          <div className={styles.choices}>
            {offers.map(({ stage: choice, title, action, icon: Icon }) => (
              <button type="button" key={choice} onClick={() => select(choice)} data-track={`search-${platform}-${choice}`}>
                <Icon size={23} aria-hidden="true" />
                <span><strong>{title}</strong><small>{action}</small></span>
                <ArrowRight size={21} aria-hidden="true" />
              </button>
            ))}
          </div>
          <p className={styles.note}><LockKeyhole size={14} aria-hidden="true" /> No passwords or payment details needed.</p>
        </>
      ) : (
        <>
          <button className={styles.back} type="button" disabled={pending} onClick={() => select(null)}>
            <ArrowLeft size={15} aria-hidden="true" /> Change my choice
          </button>
          <h2 tabIndex={-1}>Free {service} {offer}</h2>
          <p className={styles.explain}>{stage === "existing" ? "Get three priority fixes and a tracking check." : "See what to test first and how much to budget."}</p>
          <form action={submit} aria-busy={pending} onSubmit={(event) => {
            if (pending || verify) event.preventDefault();
          }}>
            <input type="hidden" name="platform" value={platform} />
            <input type="hidden" name="stage" value={stage} />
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
            <TurnstileField resetKey={attempt} onToken={setToken} className={styles.human} />
            {state.message && <p role="alert" tabIndex={-1} className={styles.error}>{state.message} You can also reach us at {reachUs}.</p>}
            <button className={styles.primary} type="submit" disabled={pending || verify}>
              {pending ? "Sending…" : verify ? "Verifying…" : `Get my free ${offer}`} <ArrowRight aria-hidden="true" />
            </button>
            <p className={styles.privacy}>We’ll contact you about this request. <a href="/privacy" target="_blank" rel="noopener noreferrer">Privacy policy</a>{verify && <> · Need help? {reachUs}</>}</p>
          </form>
        </>
      )}
    </div>
  );
}
