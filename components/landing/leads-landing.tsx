"use client";

import { useActionState, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Briefcase,
  Building2,
  ChartBar,
  Check,
  ClipboardList,
  Globe,
  HardHat,
  HeartPulse,
  House,
  Lock,
  MapPin,
  ShieldCheck,
  ShoppingBag,
  TrendingUp,
  X,
  type LucideIcon,
} from "lucide-react";
import { submitLandingLead, type LandingLeadState } from "@/app/actions/landing-lead";
import { TurnstileField } from "@/components/shared/turnstile-field";
import { SessionField } from "@/components/shared/session-field";
import { track, trackLeadOfferProgress } from "@/lib/analytics";
import { LEAD_OFFER_FORM_STAGES, type LeadOfferFormStage } from "@/lib/lead-offer-funnel";
import { BUSINESS_TYPES, LANDING_BUDGETS, LANDING_SOURCE, campaignResults } from "@/lib/data/landing-100-leads";
import { PartnerPair } from "@/components/shared/partner-pair";
import { LandingHeader, LandingFooter } from "@/components/landing/landing-chrome";
import { HundredMark, ZeroFeeMark } from "@/components/landing/hero-marks";
import { ClientLogoWall, TrustSection } from "@/components/landing/trust";
import { GTA_EXTRA_BUSINESS_TYPES, GTA_EXTRA_BUDGETS, LANDING_CHANNELS, MULTISELECT_LANDING_CHANNELS, isValidLeadPhone, normaliseWebOrSocial } from "@/lib/landing-lead-fields";
import { GTA_LANDING_SOURCE } from "@/lib/data/landing-gta";
import { GOOGLE_META_LANDING_SOURCE } from "@/lib/data/landing-google-meta";
import { siteConfig } from "@/lib/site-config";

// Header/footer moved to landing-chrome.tsx (shared with /seo-visibility);
// re-exported so existing imports keep working.
export { LandingHeader, LandingFooter };

/**
 * "100 Qualified Leads" paid-traffic landing page — ported from the standalone
 * Vite build (branch `landing-page`). Styles live in app/100-leads/landing.css,
 * scoped under `.lp-root`, so this component owns its own header/footer and
 * the site chrome is hidden on this route (components/layout/chrome-gate.tsx).
 *
 * The three-step qualification flow is ONE <form> posting to
 * `submitLandingLead`; earlier steps' answers travel as hidden inputs so a
 * single server action sees the whole picture. On success the action
 * redirects to /100-leads/thank-you.
 */

const LOGOS = "/landing/logos";
const RESULTS = "/landing/results";

const TYPE_ICONS: Record<string, LucideIcon> = {
  "home-services": House,
  construction: HardHat,
  healthcare: HeartPulse,
  professional: Briefcase,
  "retail-ecommerce": ShoppingBag,
  other: Building2,
};

const steps = ["Business", "Campaign", "Contact"];
const initial: LandingLeadState = { ok: false, message: "" };

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return reduced;
}

/** utm_* / click ids / referrer from the landing URL → one hidden JSON field. */
function useAttribution(isLeadOffer: boolean) {
  const [attribution, setAttribution] = useState({ utm: "", oppref: "" });
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const out: Record<string, string> = {};
      for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "gbraid", "wbraid", "fbclid", "msclkid"]) {
        const v = params.get(k);
        if (v) out[k] = v.slice(0, 300);
      }
      if (document.referrer) out.referrer = document.referrer.slice(0, 300);
      out.path = window.location.pathname;
      const oppref = isLeadOffer ? params.get("oppref") || "" : "";
      setAttribution({ utm: JSON.stringify(out), oppref: oppref.length <= 2048 ? oppref : "" });
    } catch {
      /* attribution is a nice-to-have */
    }
  }, [isLeadOffer]);
  return attribution;
}

function scrollToForm() {
  document.getElementById("qualification")?.scrollIntoView({ behavior: "smooth", block: "center" });
}

function scrollToResults() {
  document.getElementById("results")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function Stepper({ step }: { step: number }) {
  return (
    <ol className="form-stepper" aria-label={`Step ${step} of ${steps.length}`}>
      {steps.map((label, index) => {
        const number = index + 1;
        const complete = number < step;
        return (
          <li key={label} aria-current={number === step ? "step" : undefined} className={number === step ? "is-current" : complete ? "is-complete" : ""}>
            <span>{complete ? <Check aria-hidden="true" /> : number}</span>
            <small>{label}</small>
          </li>
        );
      })}
    </ol>
  );
}

/** Copy that differs per landing page; defaults are the /100-leads wording. */
export type QualificationCopy = { source: string; topline: string; stepTwoLede: string; submitLabel: string; collectChannel?: boolean; stepOneLede?: string; contactLede?: string };
const DEFAULT_COPY: QualificationCopy = {
  source: LANDING_SOURCE,
  topline: "100-lead fit check",
  stepTwoLede: "These answers help us judge whether a 100-lead target is realistic.",
  submitLabel: "See if I qualify",
};

export function QualificationForm({ copy = DEFAULT_COPY }: { copy?: QualificationCopy } = {}) {
  const multiChannel = copy.source === GOOGLE_META_LANDING_SOURCE;
  const isGrowthPlan = copy.source === GTA_LANDING_SOURCE || copy.source === GOOGLE_META_LANDING_SOURCE;
  const businessTypes = isGrowthPlan ? [...BUSINESS_TYPES, ...GTA_EXTRA_BUSINESS_TYPES] : BUSINESS_TYPES;
  const budgets = isGrowthPlan ? [...LANDING_BUDGETS, ...GTA_EXTRA_BUDGETS] : LANDING_BUDGETS;
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ company: "", location: "", website: "", businessType: "", budget: "", channel: "", name: "", email: "", phone: "" });
  const [channels, setChannels] = useState<string[]>([]);
  const [state, action, pending] = useActionState(async (previous: LandingLeadState, data: FormData) => {
    try {
      return await submitLandingLead(previous, data);
    } catch (error) {
      // Preserve Next's successful redirect; network/server failures stay recoverable.
      unstable_rethrow(error);
      return { ok: false, message: "We couldn't confirm your request. Please try again, or contact us directly." };
    }
  }, initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [errorFocus, setErrorFocus] = useState<{ fields: string[]; step?: number } | null>(null);
  const [renderedAt, setRenderedAt] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const requiresTurnstile = Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);
  const verificationPending = requiresTurnstile && !turnstileToken;
  const formRef = useRef<HTMLFormElement>(null);
  const funnelAttempt = useRef<HTMLInputElement>(null);
  const lastFunnelStage = useRef(-1);
  const feedbackRef = useRef<HTMLParagraphElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const previousStep = useRef(1);
  const { utm, oppref } = useAttribution(copy.source === LANDING_SOURCE);

  useEffect(() => { setRenderedAt(String(Date.now())); }, []);
  useEffect(() => {
    if (previousStep.current !== step) headingRef.current?.focus();
    previousStep.current = step;
    if (step !== 3) setTurnstileToken("");
  }, [step]);

  // Turnstile tokens are single-use: after a rejected submit, issue a fresh
  // challenge before the retry.
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (state.message && !state.ok) setAttempt((n) => n + 1);
  }, [state]);

  // A server-side validation error on a step-1/2 field means the visitor
  // tampered or a stale tab — send them back to that step rather than stranding
  // them on the contact panel with an invisible error.
  useEffect(() => {
    const e = state.errors ?? {};
    setErrors(e);
    if (!state.message || state.ok) return;
    const errorStep = e.company || e.location || e.website ? 1 : e.business_type || e.budget || e.channel ? 2 : undefined;
    if (errorStep) setStep(errorStep);
    // Queue a single focus move after the corrected panel/errors have rendered.
    // Later navigation must not replay this server failure's focus request.
    setErrorFocus({ fields: Object.keys(e), step: errorStep });
  }, [state]);

  useEffect(() => {
    if (!errorFocus || pending || (errorFocus.step && step !== errorFocus.step)) return;
    const invalidField = errorFocus.fields.map((name) => formRef.current?.querySelector<HTMLElement>(
      `[name="${name}"]:not([type="hidden"]), [data-field="${name}"] [role="radio"], [data-field="${name}"] [role="checkbox"]`,
    )).find(Boolean);
    (invalidField ?? feedbackRef.current)?.focus();
    setErrorFocus(null);
  }, [errorFocus, pending, step]);

  const recordProgress = (stage: Exclude<LeadOfferFormStage, "submitted">) => {
    const input = funnelAttempt.current;
    const stageIndex = LEAD_OFFER_FORM_STAGES.indexOf(stage);
    if (!input || lastFunnelStage.current >= stageIndex) return;
    const attemptId = input.value || globalThis.crypto?.randomUUID?.();
    if (!attemptId) return;
    input.value = attemptId;
    lastFunnelStage.current = stageIndex;
    trackLeadOfferProgress(attemptId, stage);
  };

  const updateField = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    if (step === 1 && value.trim()) recordProgress("started");
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
  };
  const choose = (name: "businessType" | "budget" | "channel", value: string) => {
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name === "businessType" ? "business_type" : name]: "" }));
  };
  const toggleChannel = (id: string) => {
    setChannels((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id]);
    setErrors((current) => ({ ...current, channel: "" }));
  };

  const stepOneReady = form.company.trim().length >= 2 && form.location.trim().length >= 2;
  const stepTwoReady = Boolean(form.businessType && form.budget && (!copy.collectChannel || (multiChannel ? channels.length > 0 : form.channel)));

  const goTo = (next: number) => {
    if (pending) return;
    if (next === 2 && step === 1) {
      if (!stepOneReady) return;
      if (normaliseWebOrSocial(form.website) === null) {
        setErrors((current) => ({ ...current, website: "Enter a website such as yourbusiness.ca or an Instagram @handle." }));
        formRef.current?.querySelector<HTMLInputElement>('[name="website"]')?.focus();
        return;
      }
    }
    if (next === 3 && !stepTwoReady) return;
    if (next === 2 && step === 1) {
      track("audit_form_start", { source: copy.source });
      recordProgress("started");
      recordProgress("business_completed");
    }
    if (next === 3 && step === 2) recordProgress("campaign_completed");
    setStep(next);
  };

  /** Arrow keys move between the options in each single-selection group. */
  const chooseWithArrow = (event: React.KeyboardEvent<HTMLButtonElement>, name: "businessType" | "budget" | "channel", options: readonly { id: string }[]) => {
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const current = options.findIndex(({ id }) => id === form[name]);
    const delta = event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 1;
    const next = event.key === "Home" ? 0 : event.key === "End" ? options.length - 1 : (Math.max(current, 0) + delta + options.length) % options.length;
    choose(name, options[next].id);
    event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>("[role=radio]")[next]?.focus();
  };

  /** Enter on a step-1 field advances the step instead of submitting the whole form. */
  const advanceOnEnter = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    if (stepOneReady) goTo(2);
  };

  return (
    <section className="lead-form" id="qualification" aria-labelledby="qualification-title">
      <div className="form-topline">
        <span>
          <BadgeCheck aria-hidden="true" /> {copy.topline}
        </span>
        <strong>{step} of 3</strong>
      </div>
      <Stepper step={step} />

      <form ref={formRef} action={action} noValidate={step !== 3} aria-busy={pending} onSubmit={(event) => {
        if (step !== 3 || pending) {
          event.preventDefault();
          if (!pending) goTo(step + 1);
          return;
        }
        if (verificationPending) {
          event.preventDefault();
          return;
        }
        const contactErrors: Record<string, string> = {};
        if (form.name.trim().length < 2) contactErrors.name = "Please enter your name.";
        if (!isValidLeadPhone(form.phone)) contactErrors.phone = "Please enter a valid phone number, including the area code.";
        if (Object.keys(contactErrors).length) {
          event.preventDefault();
          setErrors(contactErrors);
          event.currentTarget.querySelector<HTMLInputElement>(`[name=${Object.keys(contactErrors)[0]}]`)?.focus();
        }
      }}>
        {/* Honeypot + attribution + first-party session id. */}
        <div hidden aria-hidden="true">
          <input type="text" name="company_website" tabIndex={-1} autoComplete="off" />
        </div>
        <input type="hidden" name="source" value={copy.source} />
        <input type="hidden" name="utm" value={utm} readOnly />
        {copy.source === LANDING_SOURCE ? <input type="hidden" name="openai_click_reference" value={oppref} readOnly /> : null}
        {copy.source === LANDING_SOURCE ? <input ref={funnelAttempt} type="hidden" name="funnel_attempt_id" /> : null}
        <SessionField />
        {/* Answers from earlier steps ride along as hidden fields. */}
        {step !== 1 ? (
          <>
            <input type="hidden" name="company" value={form.company} readOnly />
            <input type="hidden" name="location" value={form.location} readOnly />
            <input type="hidden" name="website" value={form.website} readOnly />
          </>
        ) : null}
        <input type="hidden" name="business_type" value={form.businessType} readOnly />
        <input type="hidden" name="budget" value={form.budget} readOnly />
        {copy.collectChannel ? multiChannel ? MULTISELECT_LANDING_CHANNELS.filter(({ id }) => channels.includes(id)).map(({ id }) => (
          <input key={id} type="hidden" name="channel" value={id} readOnly />
        )) : <input type="hidden" name="channel" value={form.channel} readOnly /> : null}
        {state.message && !state.ok ? (
          <p className="form-error" role="alert" ref={feedbackRef} tabIndex={-1}>
            {state.message}
            {!state.errors ? <> You can also <a className="underline" href={siteConfig.contact.phoneHref} data-phone-link="business">call {siteConfig.contact.phone}</a> or <a className="underline" href={`mailto:${siteConfig.contact.email}`}>email {siteConfig.contact.email}</a>.</> : null}
          </p>
        ) : null}

        {step === 1 && (
          <div className="form-panel">
            <div className="form-heading">
              <p className="form-kicker">Let’s start with your market</p>
              <h2 id="qualification-title" ref={headingRef} tabIndex={-1}>{isGrowthPlan ? "Tell us about your business" : "Where should we send the leads?"}</h2>
              <p>{copy.stepOneLede ?? (isGrowthPlan ? "Share your business and service area so we can shape your Google and Meta growth plan." : "Tell us which business and service area we would be advertising.")}</p>
            </div>
            <div className="input-stack">
              <label>
                <span id="qualification-company-label">Business name</span>
                <div className="input-shell">
                  <Building2 aria-hidden="true" />
                  <input name="company" aria-labelledby="qualification-company-label" value={form.company} onChange={updateField} onKeyDown={advanceOnEnter} placeholder="e.g. Northstar Heating" autoComplete="organization" minLength={2} maxLength={120} aria-invalid={Boolean(errors.company)} aria-describedby={errors.company ? "company-error" : undefined} required />
                </div>
                {errors.company ? <em className="field-error" id="company-error">{errors.company}</em> : null}
              </label>
              <label>
                <span id="qualification-location-label">Primary city or service area</span>
                <div className="input-shell">
                  <MapPin aria-hidden="true" />
                  <input name="location" aria-labelledby="qualification-location-label" value={form.location} onChange={updateField} onKeyDown={advanceOnEnter} placeholder="e.g. Toronto & GTA" autoComplete="address-level2" minLength={2} maxLength={120} aria-invalid={Boolean(errors.location)} aria-describedby={errors.location ? "location-error" : undefined} required />
                </div>
                {errors.location ? <em className="field-error" id="location-error">{errors.location}</em> : null}
              </label>
              <label>
                <span id="qualification-website-label">
                  Website or Instagram <i className="field-optional">optional</i>
                </span>
                <div className="input-shell">
                  <Globe aria-hidden="true" />
                  <input
                    name="website"
                    aria-labelledby="qualification-website-label"
                    value={form.website}
                    onChange={updateField}
                    onKeyDown={advanceOnEnter}
                    placeholder="northstarheating.ca or @northstarheating"
                    autoComplete="url"
                    inputMode="url"
                    maxLength={200}
                    aria-invalid={Boolean(errors.website)}
                    aria-describedby={errors.website ? "website-error" : undefined}
                  />
                </div>
                {errors.website ? <em className="field-error" id="website-error">{errors.website}</em> : null}
              </label>
            </div>
            <button className="primary-button" type="button" disabled={!stepOneReady} onClick={() => goTo(2)}>
              {isGrowthPlan ? "Continue" : "Map my lead market"} <ArrowRight aria-hidden="true" />
            </button>
            <p className="form-reassurance">
              <Lock aria-hidden="true" /> No credit card, contract or account access needed.
            </p>
          </div>
        )}

        {step === 2 && (
          <div className="form-panel">
            <div className="form-heading">
              <p className="form-kicker">Build the right campaign</p>
              <h2 id="qualification-title" ref={headingRef} tabIndex={-1}>What best describes {form.company || "your business"}?</h2>
              <p>{copy.stepTwoLede}</p>
            </div>
            <fieldset className="choice-fieldset">
              <legend>Business type</legend>
              <div className="choice-grid" role="radiogroup" data-field="business_type" aria-label="Business type" aria-invalid={Boolean(errors.business_type)} aria-describedby={errors.business_type ? "business-type-error" : undefined}>
                {businessTypes.map(({ id, label }, index) => {
                  const Icon = TYPE_ICONS[id] ?? Briefcase;
                  const selected = form.businessType === id;
                  return (
                    <button key={id} type="button" className={selected ? "choice-card is-selected" : "choice-card"} role="radio" aria-checked={selected} tabIndex={selected || (!form.businessType && index === 0) ? 0 : -1} onKeyDown={(event) => chooseWithArrow(event, "businessType", businessTypes)} onClick={() => choose("businessType", id)}>
                      <Icon aria-hidden="true" />
                      <span>{label}</span>
                      <i>{selected && <Check aria-hidden="true" />}</i>
                    </button>
                  );
                })}
              </div>
              {errors.business_type ? <em className="field-error" id="business-type-error">{errors.business_type}</em> : null}
            </fieldset>
            <fieldset className="choice-fieldset budget-fieldset">
              <legend>{copy.collectChannel ? "Monthly ad budget (CAD)" : "Monthly ad budget"}</legend>
              <div className="budget-grid" role="radiogroup" data-field="budget" aria-label="Monthly ad budget" aria-invalid={Boolean(errors.budget)} aria-describedby={errors.budget ? "budget-error" : undefined}>
                {budgets.map(({ id, label }, index) => (
                  <button key={id} type="button" className={form.budget === id ? "budget-choice is-selected" : "budget-choice"} style={id === "recommend" ? { gridColumn: "1 / -1" } : undefined} role="radio" aria-checked={form.budget === id} tabIndex={form.budget === id || (!form.budget && index === 0) ? 0 : -1} onKeyDown={(event) => chooseWithArrow(event, "budget", budgets)} onClick={() => choose("budget", id)}>
                    {label}
                  </button>
                ))}
              </div>
              {errors.budget ? <em className="field-error" id="budget-error">{errors.budget}</em> : null}
            </fieldset>
            {copy.collectChannel ? (
              <fieldset className="choice-fieldset budget-fieldset">
                <legend>Which channels are you interested in?</legend>
                {multiChannel ? <p className="channel-choice-hint" id="channel-choice-hint">Select all that apply.</p> : null}
                <div className="budget-grid" role={multiChannel ? "group" : "radiogroup"} data-field="channel" aria-label="Channels of interest" aria-invalid={Boolean(errors.channel)} aria-describedby={[multiChannel ? "channel-choice-hint" : "", errors.channel ? "channel-error" : ""].filter(Boolean).join(" ") || undefined}>
                  {multiChannel ? MULTISELECT_LANDING_CHANNELS.map(({ id, label }) => (
                    <button key={id} type="button" className={channels.includes(id) ? "budget-choice channel-choice is-selected" : "budget-choice channel-choice"} role="checkbox" aria-checked={channels.includes(id)} onClick={() => toggleChannel(id)}>
                      <span className="channel-check" aria-hidden="true">{channels.includes(id) ? <Check /> : null}</span>
                      <span>{label}</span>
                    </button>
                  )) : LANDING_CHANNELS.map(({ id, label }, index) => (
                    <button key={id} type="button" className={form.channel === id ? "budget-choice is-selected" : "budget-choice"} role="radio" aria-checked={form.channel === id} tabIndex={form.channel === id || (!form.channel && index === 0) ? 0 : -1} onKeyDown={(event) => chooseWithArrow(event, "channel", LANDING_CHANNELS)} onClick={() => choose("channel", id)}>
                      {label}
                    </button>
                  ))}
                </div>
                {errors.channel ? <em className="field-error" id="channel-error">{errors.channel}</em> : null}
              </fieldset>
            ) : null}
            <div className="form-actions">
              <button className="secondary-button" type="button" onClick={() => goTo(1)}>
                <ArrowLeft aria-hidden="true" /> Back
              </button>
              <button className="primary-button" type="button" disabled={!stepTwoReady} onClick={() => goTo(3)}>
                Continue <ArrowRight aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="form-panel">
            <div className="form-heading">
              <p className="form-kicker">Last step</p>
              <h2 id="qualification-title" ref={headingRef} tabIndex={-1}>{isGrowthPlan ? "Where can we reach you?" : "Where should we send your lead plan?"}</h2>
              <p>{copy.contactLede ?? (isGrowthPlan ? "We’ll use these details to arrange a short call about your growth plan." : "We’ll use this to arrange a short qualification call—not to spam you.")}</p>
            </div>
            <div className="input-stack compact-fields">
              <label>
                <span id="qualification-name-label">Your name</span>
                <input name="name" aria-labelledby="qualification-name-label" value={form.name} onChange={updateField} autoComplete="name" minLength={2} maxLength={100} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "name-error" : undefined} disabled={pending} required />
                {errors.name ? <em className="field-error" id="name-error">{errors.name}</em> : null}
              </label>
              <label>
                <span id="qualification-email-label">Work email</span>
                <input name="email" aria-labelledby="qualification-email-label" type="email" value={form.email} onChange={updateField} autoComplete="email" maxLength={254} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "email-error" : undefined} disabled={pending} required />
                {errors.email ? <em className="field-error" id="email-error">{errors.email}</em> : null}
              </label>
              <label>
                <span id="qualification-phone-label">Phone number</span>
                <input name="phone" aria-labelledby="qualification-phone-label" type="tel" value={form.phone} onChange={updateField} autoComplete="tel" minLength={7} maxLength={40} aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? "phone-error" : undefined} disabled={pending} required />
                {errors.phone ? <em className="field-error" id="phone-error">{errors.phone}</em> : null}
              </label>
            </div>
            <TurnstileField resetKey={attempt} renderedAt={renderedAt} onToken={setTurnstileToken} />
            {verificationPending ? <p className="form-reassurance" id="verification-wait">Complete the verification above before sending your request. If it does not load, <a href={`mailto:${siteConfig.contact.email}`}>email our team</a>.</p> : null}
            <div className="form-actions">
              <button className="secondary-button" type="button" onClick={() => goTo(2)} disabled={pending}>
                <ArrowLeft aria-hidden="true" /> Back
              </button>
              <button className="primary-button" type="submit" disabled={pending || verificationPending} aria-describedby={verificationPending ? "verification-wait" : undefined}>
                {pending ? "Sending your request…" : copy.submitLabel} <ArrowRight aria-hidden="true" />
              </button>
            </div>
            <p className="consent-copy">
              By continuing, you agree that PPC Guru may contact you about this request. See our <Link href="/privacy">Privacy Policy</Link>.
            </p>
          </div>
        )}
      </form>
    </section>
  );
}

function ResultsCarousel() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const pointerStart = useRef<number | null>(null);
  const didSwipe = useRef(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const reducedMotion = useReducedMotion();
  const total = campaignResults.length;

  const move = useCallback((direction: number) => setIndex((current) => (current + direction + total) % total), [total]);

  useEffect(() => {
    if (paused || reducedMotion || lightboxOpen) return undefined;
    const timer = window.setInterval(() => move(1), 6000);
    return () => window.clearInterval(timer);
  }, [paused, reducedMotion, lightboxOpen, move]);

  useEffect(() => {
    if (!lightboxOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLightboxOpen(false);
      if (event.key === "ArrowLeft") move(-1);
      if (event.key === "ArrowRight") move(1);
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [lightboxOpen, move]);

  const handlePointerUp = (event: React.PointerEvent) => {
    if (pointerStart.current === null) return;
    const distance = event.clientX - pointerStart.current;
    if (Math.abs(distance) > 40) {
      didSwipe.current = true;
      move(distance < 0 ? 1 : -1);
    }
    pointerStart.current = null;
  };

  const previous = campaignResults[(index - 1 + total) % total];
  const active = campaignResults[index];
  const next = campaignResults[(index + 1) % total];
  const counter = `${String(index + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;

  /* eslint-disable @next/next/no-img-element -- supplied JPEG screenshots inside a swipe/lightbox deck */
  return (
    <section className="results-section" id="results" aria-labelledby="results-title">
      <div className="results-heading">
        <div>
          <p className="section-kicker">Original Meta Ads dashboards</p>
          <h2 id="results-title">
            Get 100 qualified leads. <span>Or our management fee is $0.</span>
          </h2>
        </div>
        <p>Open original PPC Guru campaign screenshots and inspect the results behind the promise. No recreated charts and no made-up dashboard mockups.</p>
      </div>
      <div
        className="proof-shell"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocusCapture={() => setPaused(true)}
        onBlurCapture={() => setPaused(false)}
        onPointerDown={(event) => {
          pointerStart.current = event.clientX;
          didSwipe.current = false;
          setPaused(true);
        }}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          pointerStart.current = null;
          didSwipe.current = false;
        }}
      >
        <div className="proof-stage">
          <div className="dashboard-ghost ghost-left" aria-hidden="true">
            <img src={`${RESULTS}/${previous.file}`} alt="" />
          </div>
          <button
            className="dashboard-card"
            type="button"
            onClick={() => {
              if (didSwipe.current) {
                didSwipe.current = false;
                return;
              }
              setLightboxOpen(true);
            }}
            aria-label={`Open ${active.client} Meta Ads result full size`}
          >
            <div className="dashboard-card-head">
              <span className="client-lockup">
                <img src={`${LOGOS}/${active.logo}`} alt="" />
                <span>
                  <strong>{active.client}</strong>
                  <small>Meta Ads · Client snapshot</small>
                </span>
              </span>
              <span className="verified-chip">
                <BadgeCheck aria-hidden="true" /> Actual result
              </span>
            </div>
            <div className="dashboard-stats" aria-live="polite">
              <span>
                <small>Result</small>
                <strong>{active.result}</strong>
              </span>
              <span>
                <small>Cost</small>
                <strong>{active.cost}</strong>
              </span>
              <span>
                <small>Spend</small>
                <strong>{active.spend}</strong>
              </span>
            </div>
            <div className="dashboard-image-wrap">
              <img src={`${RESULTS}/${active.file}`} alt={`${active.client} Meta Ads dashboard screenshot`} />
            </div>
            <span className="open-result">
              Tap to inspect full result <ArrowRight aria-hidden="true" />
            </span>
          </button>
          <div className="dashboard-ghost ghost-right" aria-hidden="true">
            <img src={`${RESULTS}/${next.file}`} alt="" />
          </div>
        </div>
        <div className="proof-controls">
          <button type="button" onClick={() => move(-1)} aria-label="Previous campaign result">
            <ArrowLeft />
          </button>
          <div className="result-dots" role="group" aria-label="Choose campaign result">
            {campaignResults.map((result, resultIndex) => (
              <button
                key={result.file}
                type="button"
                className={resultIndex === index ? "is-active" : ""}
                aria-label={`Show ${result.client}`}
                aria-current={resultIndex === index ? "true" : undefined}
                onClick={() => setIndex(resultIndex)}
              />
            ))}
          </div>
          <span>{counter}</span>
          <button type="button" onClick={() => move(1)} aria-label="Next campaign result">
            <ArrowRight />
          </button>
        </div>
      </div>
      <p className="result-disclosure">
        These are real campaign screenshots supplied by PPC Guru. Results vary by offer, market, budget and follow-up. Lead and enquiry results are not the same as independently verified sales or revenue.
      </p>
      {lightboxOpen && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`${active.client} campaign result`}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setLightboxOpen(false);
          }}
        >
          <button ref={closeRef} className="lightbox-close" type="button" onClick={() => setLightboxOpen(false)} aria-label="Close full result">
            <X />
          </button>
          <button className="lightbox-arrow lightbox-arrow-left" type="button" onClick={() => move(-1)} aria-label="Previous result">
            <ArrowLeft />
          </button>
          <figure>
            <img src={`${RESULTS}/${active.file}`} alt={`${active.client} Meta Ads dashboard screenshot, full size`} />
            <figcaption>
              <span>
                <strong>{active.client}</strong>
                <small>
                  {active.result} · {active.cost}
                </small>
              </span>
              <b>{counter}</b>
            </figcaption>
          </figure>
          <button className="lightbox-arrow lightbox-arrow-right" type="button" onClick={() => move(1)} aria-label="Next result">
            <ArrowRight />
          </button>
        </div>
      )}
    </section>
  );
  /* eslint-enable @next/next/no-img-element */
}

function QualitySection() {
  const qualityChecks = [
    "Needs the service you actually sell",
    "Located inside the agreed service area",
    "Provides real, usable contact information",
    "Shows genuine intent—not a bot or duplicate",
  ];
  const process: { Icon: LucideIcon; title: string; copy: string }[] = [
    { Icon: ClipboardList, title: "Agree", copy: "We define the offer, geography and quality rules in writing." },
    { Icon: ChartBar, title: "Launch", copy: "We build the campaign, creative, tracking and lead flow." },
    { Icon: ShieldCheck, title: "Prove", copy: "Every enquiry is tracked against the agreed 100-lead target." },
  ];
  return (
    <section className="quality-section" aria-labelledby="quality-title">
      <div className="quality-copy">
        <p className="section-kicker">No vague definition of “quality”</p>
        <h2 id="quality-title">
          We agree on what counts <span>before your first ad runs.</span>
        </h2>
        <p>You should never have to argue about whether junk enquiries count toward the target. The qualification rules are set upfront.</p>
        <ul>
          {qualityChecks.map((item) => (
            <li key={item}>
              <Check aria-hidden="true" /> {item}
            </li>
          ))}
        </ul>
      </div>
      <div className="guarantee-card">
        <div className="guarantee-number">
          <TrendingUp aria-hidden="true" />
          <strong>100</strong>
          <span>agreed-quality leads</span>
        </div>
        <div className="guarantee-zero">
          <small>If we miss the target</small>
          <strong>$0</strong>
          <span>management fee</span>
        </div>
        <p>Ad spend is separate and paid directly to Google or Meta. Qualification and written campaign terms apply.</p>
      </div>
      <ol className="process-row">
        {process.map(({ Icon, title, copy }, index) => (
          <li key={title}>
            <span>{index + 1}</span>
            <Icon aria-hidden="true" />
            <div>
              <h3>{title}</h3>
              <p>{copy}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function LeadsLanding() {
  return (
    <div className="lp-root">
      <div className="site-shell" id="top">
        <div className="hero-surface">
          <LandingHeader />
          <div className="lp-main">
            <section className="hero-section">
              <div className="hero-copy">
                <p className="hero-kicker">
                  <span /> Performance-paid lead generation · Canada & USA
                </p>
                <h1>
                  Get 100 qualified leads.
                  <br />
                  <em>Or our fee is $0.</em>
                </h1>
                <p className="hero-lede">Not bots. Not junk. Real prospects who match the service, location and intent criteria we agree on before launch.</p>
                <div className="hero-checks">
                  <span>
                    <Check aria-hidden="true" /> Offer and ads built for you
                  </span>
                  <span>
                    <Check aria-hidden="true" /> Every enquiry tracked
                  </span>
                  <span>
                    <Check aria-hidden="true" /> Your ad accounts stay yours
                  </span>
                </div>
                <div className="hero-assurance has-marks">
                  <div>
                    <HundredMark />
                    <span>
                      <strong>Qualified leads</strong> agreed before launch
                    </span>
                  </div>
                  <div>
                    <ZeroFeeMark />
                    <span>
                      <strong>Management fee</strong> if we miss the target
                    </span>
                  </div>
                  <button type="button" onClick={scrollToResults}>
                    See real results <ArrowRight aria-hidden="true" />
                  </button>
                </div>
                {/* Both partner badges, same frame — see components/shared/partner-pair.tsx. */}
                <PartnerPair size="sm" style={{ marginTop: 14, maxWidth: 470 }} />
              </div>
              <QualificationForm />
            </section>
          </div>
        </div>
        <ClientLogoWall />
        <ResultsCarousel />
        <QualitySection />
        <TrustSection />
        <section className="final-cta" aria-labelledby="final-cta-title">
          <div>
            <p className="section-kicker">A 60-second fit check</p>
            <h2 id="final-cta-title">Want to know if 100 leads is realistic for your business?</h2>
          </div>
          <button className="primary-button" type="button" onClick={scrollToForm}>
            Build my lead plan <ArrowRight aria-hidden="true" />
          </button>
        </section>
        <LandingFooter />
      </div>
    </div>
  );
}
