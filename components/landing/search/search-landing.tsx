import { ArrowDownRight, ArrowRight, ArrowUpRight, ChartNoAxesCombined, Check, ChevronDown, ChevronLeft, ChevronRight, Maximize2, Minus, Pause, Phone, Play, Plus, ScanSearch, Sparkle, Star, Target, UsersRound, X } from "lucide-react";
import { Bricolage_Grotesque, Instrument_Serif } from "next/font/google";
import { GoogleMetaAnalytics } from "@/components/landing/google-meta-analytics";
import { googleAdsReports, metaAdsReports } from "@/lib/data/landing-paid-ads-reports";
import { googleBusinessProfile, googleReviews } from "@/lib/data/google-reviews";
import { GOOGLE_PARTNER_PROFILE_URL, META_PARTNER_URL } from "@/lib/data/certifications";
import { logoName } from "@/lib/data/landing-100-leads";
import { siteConfig } from "@/lib/site-config";
import { SearchRequest } from "./search-request";
import { GoogleCreditOffers, GoogleLaunchNote } from "./google-credit";
import styles from "./search.module.css";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--search-display", display: "swap" });
const accent = Instrument_Serif({ weight: "400", style: "italic", subsets: ["latin"], variable: "--search-accent", display: "swap" });

const clients = [
  "a2z-comfort.png", "blockline-physiotherapy-wellness.png", "jk-appliance-repair-inc.webp",
  "palmdale-health-center.png", "rj-cad-solutions-inc.png", "rehab2go.png",
  "north-york-healthcare-associates.webp", "gcad-construction.png", "therapy-villa.png",
  "three-sisters-pharmacy.png", "xpertech.png", "apexshine-cleaning-inc.png",
  "true-life-wellness-and-physiotherapy.png", "westway-immigration.png", "xceed-homes.png",
  "ace-equity.png", "bombay-chaat-saskatoon.png", "vin-engineering-inc.png",
  "acure-security-solutions.jpg", "mdi-reno-and-construction-ltd.png",
];

// Keep each metric tied to its original screenshot, including Meta's row-level scope.
const google = {
  name: "Google Ads", platformLogo: "google-ads",
  summary: "We manage Google Ads across Canada. Get three fixes for wasted spend or a plan for your first campaign.",
  sample: "Appliance repair", count: "195", result: "Conversions", cost: "32.46", unit: "conversion", period: "Jul – Sep 2026",
  reports: googleAdsReports.filter(r => r.src.endsWith("-01.webp")),
  reviewers: ["Hunter Harris", "Niyati Gandhi", "Bhavani Darpan"],
  audit: ["Three fixes ranked by priority", "Searches to exclude from your campaign", "A check of your call and form tracking"],
  launch: ["Buyer searches and keywords to avoid", "A service area and starting budget", "A plan to track calls and enquiries", "A Google Ads credit eligibility check"],
  management: "We build campaigns around the services you want to sell. We review search terms, adjust bids and compare calls and forms with your sales team’s feedback.",
  specific: ["Can you review my current agency’s work?", "Yes. We can review a campaign together before you make any changes. We’ll explain what to keep, what to change and where we need more evidence."],
};
const meta = {
  name: "Meta Ads", platformLogo: "meta",
  summary: "We manage Facebook and Instagram ads across Canada. Get three fixes for your ads or a plan for your first campaign.",
  sample: "Office cleaning", count: "301", result: "Form leads", cost: "16.94", unit: "lead", period: "Jul – Sep",
  reports: ["Cleaning Services", "HVAC", "Roofing", "Appliance Repair", "Construction", "Dentistry", "Garage Door Repair", "Health Clinic", "Immigration Agency", "Physiotherapy", "Skin Clinic"]
    .map(client => metaAdsReports.find(r => r.client === client && r.src.endsWith(client === "HVAC" ? "-02.webp" : "-01.webp"))!),
  reviewers: ["Amy Ramirez", "Natalie Lewis", "Evan Johnson"],
  audit: ["Three fixes ranked by priority", "A review of your ads, audiences and forms", "A check of how lead quality is tracked"],
  launch: ["Two creative angles for your first ads", "A starting audience and budget", "A recommendation on instant forms or your site"],
  management: "We test creative, audiences and offers on Facebook and Instagram. We check the cost per enquiry against sales feedback and agree on creative production costs before launch.",
  specific: ["Does this include social media posting?", "The offer covers paid Facebook and Instagram advertising. Organic posts, replies and community management are separate services."],
};

function Stars() {
  return <span className={styles.stars} role="img" aria-label="5 stars">{[1,2,3,4,5].map(i => <Star aria-hidden key={i} size={15} fill="currentColor" />)}</span>;
}

function OfferButtons({ platform }: { platform: string }) {
  return <div className={styles.actions}>
    <button className={styles.primary} type="button" data-offer="existing" data-track={`search-${platform}-existing`}>Get my free audit <ArrowUpRight aria-hidden /></button>
    <button className={styles.alt} type="button" data-offer="launch" data-track={`search-${platform}-launch`}>Free launch plan <ArrowRight size={18} aria-hidden /></button>
  </div>;
}

function PauseButton({ label }: { label: string }) {
  return <button type="button" className={styles.control} aria-label={`Pause ${label}`} data-pause={label}>
    <Pause size={16} fill="currentColor" aria-hidden /><Play size={16} fill="currentColor" aria-hidden />
  </button>;
}

function Waves() {
  return <svg aria-hidden className={styles.waves} viewBox="0 0 900 660" fill="none" preserveAspectRatio="none">
    <defs>
      <linearGradient id="ribbon" x2="1" y2=".25">
        <stop stopColor="currentColor" stopOpacity="0" /><stop offset=".31" stopColor="currentColor" stopOpacity=".78"/>
        <stop offset=".62" stopColor="currentColor" stopOpacity=".29"/><stop offset=".88" stopColor="currentColor" stopOpacity=".9" /><stop offset="1" stopColor="currentColor" stopOpacity=".13" />
      </linearGradient>
    </defs>
    <g stroke="url(#ribbon)" strokeWidth=".95">
      {Array.from({ length: 46 }, (_, i) => <path key={i} d={`M-40 ${525+i*2.7} C230 ${720-i*10} 235 ${70+i*9} 447 ${130+i*6.4} S703 ${620-i*7.7} 981 ${-30+i*6}`}/>)}
    </g>
  </svg>;
}

export function SearchLanding({ platform }: { platform: "google" | "meta" }) {
  const copy = platform === "google" ? google : meta;
  const hero = copy.reports[0];
  const contact = siteConfig.contact;
  const questions = [
    ["Is the audit really free?", "Yes. The account audit and the launch plan are both free. Keep the recommendations even if you decide to run the ads yourself. No credit card or contract is required."],
    ["What happens after I send my request?", "You can choose a call time right away. Otherwise, our team will contact you to confirm your goals, service area and budget. We’ll review your current ads or put together a launch plan and walk you through it."],
    ["Do you need access to my ad account?", "A launch plan needs no account access. For an audit, we can use a screen share or read-only access. Never send a password. You keep control of your accounts and data."],
    ["What does ongoing management include?", copy.management],
    copy.specific,
    ["How much should I budget?", "It depends on your market, capacity and how much a new customer is worth. We’ll show the proposed ad spend and our management fee separately before you decide."],
  ];
  return (
    <div className={`${styles.page} ${display.variable} ${accent.variable}`} id="top" data-platform={platform}>
      <GoogleMetaAnalytics />
      <div className={styles.hero}>
        <div className={styles.wrap}>
          <header className={styles.header}>
            <a href="#top" aria-label="PPC Guru"><img src="/brand/ppc-guru-master.png" width="2400" height="313" alt="PPC Guru" /></a>
            <nav aria-label="On this page"><a href="#results">Results</a><a href="#how-it-works">What you get</a><a href="#reviews">Reviews</a><a href="#faq">FAQs</a></nav>
            <a href={contact.phoneHref}><Phone size={16} aria-hidden/>{contact.phone}</a>
          </header>
          <div className={styles.heroGrid}>
            <div className={styles.intro}>
              <p className={styles.eyebrow}><img src={`/platforms/${copy.platformLogo}.svg`} width="24" height="24" alt=""/>{copy.name} management <i/> Canada</p>
              <h1>Get better leads<br/>from <em>{copy.name}.</em></h1>
              <p className={styles.summary}>{copy.summary}</p>
              <OfferButtons platform={platform}/>
              <p className={styles.noRisk}><Check size={15} aria-hidden/>{platform === "google" ? "Free review" : "100% free"} <i/> No obligation <i/> No credit card</p>
              {platform === "google" && <GoogleCreditOffers />}
            </div>
            <div className={styles.showcase}>
              <Waves/>
              <div className={styles.orbit} aria-hidden><Sparkle fill="currentColor"/><Sparkle fill="currentColor"/></div>
              <button type="button" className={styles.sample} data-view-report="0" aria-label={`Open original ${copy.sample} dashboard with ${copy.count} ${copy.result}`}>
                <span className={styles.device}><img src={hero.src} width={hero.width} height={hero.height} fetchPriority="high" alt={hero.alt}/></span>
                <span className={styles.kpi}><span>{platform === "google" ? <Target aria-hidden/> : <UsersRound aria-hidden/>}{copy.result}</span><strong>{copy.count}</strong></span>
                <span className={styles.price}><span><ChartNoAxesCombined aria-hidden/>Cost per {copy.unit}</span><strong><small>CA$</small>{copy.cost}</strong></span>
              </button>
              <button type="button" className={styles.sampleLink} data-view-report="0">{copy.sample} <i/> {copy.period} <Maximize2 size={14} aria-hidden/></button>
            </div>
            <div className={styles.trust}>
              <a href={GOOGLE_PARTNER_PROFILE_URL} target="_blank" rel="noopener noreferrer"><img src="/platforms/google.svg" width={28} height={28} alt=""/><span>Google<br/>Partner</span></a>
              <a href={META_PARTNER_URL} target="_blank" rel="noopener noreferrer"><img src="/platforms/meta.svg" width={36} height={32} alt=""/><span>Meta Business<br/>Partner</span></a>
              <a href="#reviews"><Stars/><span>Google reviews</span></a>
            </div>
          </div>
        </div>
      </div>

      <section className={styles.clients} data-belt="logos" aria-labelledby="brands-title">
        <div className={styles.bandLabel}><h2 id="brands-title">Trusted by <strong>200+</strong> clients</h2><PauseButton label="client logos"/></div>
        <div className={styles.viewport} data-viewport>
          <div className={styles.reel} data-reel>
            {[0,1].map(n=><ul className={styles.loop} key={n} aria-hidden={n === 1 || undefined}>
              {clients.map(file=><li key={file}><img src={`/landing/logos/${file}`} loading="lazy" width={148} height={66} alt={n ? "" : logoName(file)} /></li>)}
            </ul>)}
          </div>
        </div>
      </section>
      <section id="results" className={styles.evidence} data-belt="reports" aria-labelledby="results-title">
        <div className={styles.wrap}>
          <div className={styles.sectionTop}>
            <div>
              <p className={styles.label}>Campaign results</p>
              <h2 id="results-title">See the <em>actual numbers.</em></h2>
            </div>
            <div className={styles.controlRow}>
              <button type="button" className={styles.control} aria-label="Previous dashboard" data-step="-1"><ChevronLeft aria-hidden/></button>
              <PauseButton label="dashboard scrolling"/>
              <button type="button" className={styles.control} aria-label="Next dashboard" data-step="1"><ChevronRight aria-hidden/></button>
            </div>
          </div>
          <p className={styles.lede}>Explore {copy.reports.length} {copy.name} dashboards. Tap any report to see it full size.</p>
        </div>
        <div className={styles.viewport} data-viewport>
          <div className={styles.reel} data-reel>
            {[0,1].map(n=><div className={styles.loop} key={n} data-gallery={n} aria-hidden={n === 1 || undefined}>
              {copy.reports.map((r,j) => (
                <button type="button" key={r.src} data-report={j} data-title={r.client} tabIndex={n ? -1 : 0} className={styles.report} aria-label={`Open ${r.client} dashboard`}>
                  <span><strong>{r.client}</strong><Maximize2 size={15} aria-hidden/></span>
                  <img src={r.src} width={r.width} height={r.height} alt={r.alt} loading="lazy" decoding="async"/>
                </button>
              ))}
            </div>)}
          </div>
        </div>
        <p className={styles.fine}>Selected campaigns. {platform === "meta" ? "The featured figures refer to the Office Cleaning row. " : ""}Platform results include actions such as form submissions{platform === "google" ? " and calls" : " and messages"}. They don’t establish sales or predict your results.</p>
      </section>

      <section id="how-it-works" className={`${styles.wrap} ${styles.offers}`} aria-labelledby="offer-title">
        <p className={styles.label}>Your free review</p>
        <h2 id="offer-title">A plan you can <em>keep.</em></h2>
        <p className={styles.lede}>Pick a call time right after you send your request. Use our recommendations yourself or let us manage the campaigns.</p>
        <div className={styles.duo} id="request">
          {([["existing", "Already running ads?", "Free account audit", copy.audit, ScanSearch],["launch", "Starting from scratch?", "Free launch plan", copy.launch, ArrowDownRight]] as const).map(([stage, context, title, bullets, Icon])=>(
            <article key={stage}>
              <Icon aria-hidden size={37}/>
              <p>{context}</p>
              <h3>{title}</h3>
              <ul>{bullets.map(b=><li key={b}><Check size={18} aria-hidden/>{b}</li>)}</ul>
              <button type="button" className={styles.primary} data-offer={stage}>Get my {stage === "existing" ? "free audit" : "free launch plan"} <ArrowUpRight aria-hidden/></button>
            </article>
          ))}
        </div>
        <p className={styles.fine} id="fees">If you choose management, you’ll see agency fees and ad spend separately before you decide.</p>
      </section>

      <section className={styles.reviewSection} id="reviews" aria-labelledby="review-title">
        <div className={styles.wrap}>
          <div className={styles.sectionTop}>
            <div><p className={styles.label}>Google reviews</p><h2 id="review-title">In our clients’ <em>words.</em></h2></div>
            <a href={googleBusinessProfile.url} target="_blank" rel="noopener noreferrer">See reviews on Google <ArrowUpRight size={18} aria-hidden/></a>
          </div>
          <div className={styles.reviews}>
            {copy.reviewers.map(name => {
              const review = googleReviews.find(item => item.name === name);
              if (!review) return null;
              return <figure key={name}>
                <Stars/>
                <blockquote>“{review.text}”</blockquote>
                <figcaption><img src="/platforms/google.svg" width={21} height={21} alt="Google review"/>{name}</figcaption>
              </figure>;
            })}
          </div>
        </div>
      </section>

      <section className={`${styles.wrap} ${styles.faq}`} id="faq" aria-labelledby="faq-title">
        <div><p className={styles.label}>FAQs</p><h2 id="faq-title">Before we <em>talk.</em></h2></div>
        <div>{questions.map(([q, a])=><details key={q}><summary>{q}<ChevronDown size={21} aria-hidden/></summary><p>{a}</p></details>)}</div>
      </section>
      <footer className={styles.footer}>
        <div className={styles.wrap}>
          <h2>Let’s talk <em>{copy.name}.</em></h2>
          <OfferButtons platform={platform}/>
          <div><span>© {new Date().getFullYear()} PPC Guru · Toronto, Canada</span>
            <a href={`mailto:${contact.salesEmail}`}>{contact.salesEmail}</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a>
          </div>
        </div>
      </footer>

      <dialog className={styles.lightbox} data-lightbox data-lenis-prevent="" aria-labelledby="report-name">
        <div><strong id="report-name" data-report-name></strong><button type="button" data-close aria-label="Close dashboard"><X aria-hidden/></button></div>
        <div data-zoom-view><img data-full alt=""/></div>
        <div>
          <button type="button" data-shift="-1" aria-label="Previous report"><ChevronLeft aria-hidden/></button>
          <span data-position aria-live="polite"></span>
          <button type="button" data-zoom aria-label="Zoom in" aria-pressed="false"><Plus aria-hidden/><Minus aria-hidden/></button>
          <button type="button" data-shift="1" aria-label="Next report"><ChevronRight aria-hidden/></button>
        </div>
      </dialog>
      <SearchRequest platform={platform} launchNote={platform === "google" ? <GoogleLaunchNote /> : null} />
    </div>
  );
}
