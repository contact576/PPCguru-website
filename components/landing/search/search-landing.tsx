import { ArrowDown, ArrowRight, Check, ChevronDown, Phone } from "lucide-react";
import { GoogleMetaAnalytics } from "@/components/landing/google-meta-analytics";
import { PartnerPair } from "@/components/shared/partner-pair";
import { googleAdsReports, metaAdsReports } from "@/lib/data/landing-paid-ads-reports";
import { googleBusinessProfile, googleReviews } from "@/lib/data/google-reviews";
import { logoName } from "@/lib/data/landing-100-leads";
import { siteConfig } from "@/lib/site-config";
import { SearchRequest } from "./search-request";
import styles from "./search.module.css";

const brands = [
  "ecocare-home-comfort.png", "blockline-physiotherapy-wellness.png",
  "gcad-construction.png", "therapy-villa.png", "jk-appliance-repair-inc.webp",
  "millennial-events.webp",
];

const google = {
  name: "Google Ads",
  headline: "Google Ads that reach",
  emphasis: "ready buyers.",
  description: "We manage your search ads, cut out irrelevant clicks and track which calls and forms turn into sales conversations.",
  proof: "Roofing, dentistry and physiotherapy",
  examples: ["Roofing", "Dentistry", "Physiotherapy"],
  reports: googleAdsReports,
  reviewer: "aya",
  audit: "See which searches use your budget, where visitors drop off and whether real enquiries count as conversions.",
  launch: "Get a shortlist of searches to target and avoid, a recommended service area and a starting budget.",
  management: "We build campaigns around your most valuable services. We review search terms, refine bids and compare reported conversions with your team’s actual enquiries.",
  specific: ["Can you review my current agency’s work?", "Yes. We can review a campaign with you before you make any changes. We’ll explain what to keep, what to change and what the evidence cannot tell us yet."],
};

const meta = {
  name: "Meta Ads",
  headline: "Facebook & Instagram ads for",
  emphasis: "better leads.",
  description: "We manage paid campaigns on Facebook and Instagram, test your creative and track which enquiries become sales conversations.",
  proof: "HVAC, cleaning and construction",
  examples: ["HVAC", "Cleaning Services", "Construction"],
  reports: metaAdsReports,
  reviewer: "Aditi Singh",
  audit: "See which ads attract the wrong enquiries, where your form loses people and how to track lead quality.",
  launch: "Get two creative ideas, a starting budget and a recommendation on using Meta’s instant form or your website.",
  management: "We plan and test creative, audiences and offers on Facebook and Instagram. We compare cost per enquiry with feedback from your sales team and agree on creative production costs before launch.",
  specific: ["Does this include social media posting?", "This offer covers paid Facebook and Instagram advertising. Organic posts, replies and community management are separate services."],
};

export function SearchLanding({ platform }: { platform: "google" | "meta" }) {
  const copy = platform === "google" ? google : meta;
  const review = googleReviews.find((item) => item.name === copy.reviewer);
  const contact = siteConfig.contact;
  const questions = [
    ["Is this really free?", "Yes. The audit or launch plan is 100% free. You can use the recommendations yourself. There’s no obligation to hire us and no credit card required."],
    ["What happens after I send my request?", "A member of our team will contact you to check your service area, goals and budget. You can also pick a call time immediately after submitting."],
    ["Do you need access to my account?", "For a new campaign plan, no. For a detailed audit we can use a screen share or limited read access. Never send a password. You keep control of your accounts and data."],
    ["What would ongoing management include?", copy.management],
    copy.specific,
    ["How much should I budget?", "It depends on the market you serve, your capacity and what a customer is worth to you. We’ll show you an estimated media budget and our management fee separately before you decide. Management is month to month with terms agreed in writing."],
  ];

  return (
    <div className={styles.page} id="top" data-platform={platform}>
      <GoogleMetaAnalytics />
      <div className={styles.hero}>
        <div className={styles.wrap}>
          <header className={styles.header}>
            <a href="#top" aria-label="PPC Guru home on this page">
              <img src="/brand/ppc-guru-master.png" width="2400" height="313" alt="PPC Guru" />
            </a>
            <a href={contact.phoneHref}><Phone size={16} aria-hidden="true" />{contact.phone}</a>
          </header>
          <div className={styles.heroGrid}>
            <div className={styles.intro}>
              <p className={styles.label}>{copy.name} management · Canada</p>
              <h1>{copy.headline} <em>{copy.emphasis}</em></h1>
              <p className={styles.summary}>{copy.description}</p>
              <div className={styles.proofLinks}>
                <span><Check size={17} aria-hidden="true" />200+ clients</span>
                <a href="#results">See campaign reports <ArrowDown size={15} aria-hidden="true" /></a>
              </div>
            </div>
            <SearchRequest platform={platform} />
            <PartnerPair size="sm" className={styles.partners} />
          </div>
        </div>
      </div>

      <div className={styles.clients}>
        <div className={styles.wrap}>
          <p className={styles.label}>A few of the businesses we work with</p>
          <ul>{brands.map((file) => (
            <li key={file}><img src={`/landing/logos/${file}`} width="132" height="60" loading="lazy" alt={logoName(file)} /></li>
          ))}</ul>
        </div>
      </div>

      <section className={styles.wrap} id="how-it-works" aria-labelledby="offer-title">
        <div className={styles.offer}>
          <div>
            <p className={styles.label}>What you’ll get</p>
            <h2 id="offer-title">Know what to fix or where to start.</h2>
          </div>
          <div className={styles.deliverables}>
            <h3>Free {copy.name} account audit</h3>
            <p>{copy.audit} We’ll give you three changes to prioritize and a tracking check.</p>
            <h3>Free launch plan</h3>
            <p>{copy.launch} You can start without an existing account.</p>
            <p id="fees"><strong>What about costs?</strong> We separate your ad spend from management fees. You decide whether to go ahead.</p>
            <a className={styles.primary} href="#request">Choose my free review <ArrowRight aria-hidden="true" /></a>
          </div>
        </div>
      </section>

      <section id="results" className={styles.evidence} aria-labelledby="results-title">
        <div className={styles.wrap}>
          <p className={styles.label}>{copy.proof}</p>
          <h2 id="results-title">Inside our {copy.name} campaigns.</h2>
          <p>Open a report to see the original figures and date range. Platforms measure actions such as calls, forms or messages. Sales and revenue require separate verification. Results vary.</p>
          <div className={styles.reports}>
            {copy.examples.map((industry) => {
              const report = copy.reports.find((item) => item.client === industry);
              if (!report) return null;
              return (
                <a key={industry} href={report.src} target="_blank" rel="noopener noreferrer" aria-label={`Open ${industry} campaign report in a new tab`}>
                  <span>{industry}<ArrowRight aria-hidden="true" size={19} /></span>
                  <img src={report.src} width={report.width} height={report.height} alt={report.alt} loading="lazy" decoding="async" />
                </a>
              );
            })}
          </div>
          {review && (
            <figure id="reviews" className={styles.review}>
              <blockquote>“{review.text}”</blockquote>
              <figcaption>{review.name} · <a href={googleBusinessProfile.url} target="_blank" rel="noopener noreferrer">Google review</a></figcaption>
            </figure>
          )}
        </div>
      </section>

      <section className={styles.wrap} id="faq" aria-labelledby="faq-title">
        <div className={styles.offer}>
          <div>
            <p className={styles.label}>Before we talk</p>
            <h2 id="faq-title">Common questions</h2>
          </div>
          <div className={styles.questions}>
            {questions.map(([question, answer]) => (
              <details key={question}>
                <summary>{question}<ChevronDown aria-hidden="true" /></summary>
                <p>{answer}</p>
              </details>
            ))}
            <a href="#request" className={styles.primary}>Get my free audit or plan <ArrowRight aria-hidden="true" /></a>
          </div>
        </div>
      </section>
      <footer className={styles.footer}>
        <div className={styles.wrap}>
          <span>© {new Date().getFullYear()} PPC Guru · Toronto, Canada</span>
          <a href={`mailto:${contact.salesEmail}`}>{contact.salesEmail}</a>
          <a href="/privacy">Privacy</a>
          <a href="/terms">Terms</a>
        </div>
      </footer>
    </div>
  );
}
