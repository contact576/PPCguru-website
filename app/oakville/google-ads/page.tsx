import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, MapPin } from "lucide-react";
import { PageHero } from "@/components/shared/page-hero";
import { CityServiceArt } from "@/components/illustrations/hero-art";
import { Section, SectionHeading } from "@/components/ui/section";
import { Button } from "@/components/ui/button";
import { TrustBadgeBar } from "@/components/sections/service-aeo";
import { FaqAccordion } from "@/components/sections/faq-accordion";
import { LeadBand } from "@/components/sections/lead-band";
import { JsonLd } from "@/components/seo/json-ld";
import { buildMetadata, locationAreaServedSchema, servicePageGraphSchema } from "@/lib/seo";
import { getCity } from "@/lib/data/locations";
import { getService } from "@/lib/data/services";
import { accentVars, getAccent } from "@/lib/data/themes";
import { siteConfig } from "@/lib/site-config";

const path = "/oakville/google-ads";
const city = getCity("oakville")!;
const service = getService("google-ads")!;
const crumbs = [
  { name: "Home", path: "/" },
  { name: "Locations", path: "/locations" },
  { name: "Google Ads in Oakville", path },
];
const faqs = [
  { q: "How much does Google Ads cost in Oakville?", a: "Google Ads costs depend on your industry, keyword competition and campaign goals. Your investment includes the advertising budget paid to Google and the agency's management fee. PPC Guru reviews your business, target audience and competition before recommending a budget that fits your goals." },
  { q: "Can Google Ads help Oakville professional services businesses?", a: "Yes. Google Ads helps professional services businesses connect with people actively searching for their expertise. Accounting firms, law firms, consultants and financial service providers can target relevant searches and direct potential clients to dedicated landing pages. The focus should be on generating quality enquiries and new clients, not just increasing website traffic." },
  { q: "Can B2B companies use Google Ads to generate leads?", a: "Yes. Google Search Ads can help B2B companies reach decision-makers searching for specific products, manufacturing solutions and technical services. Campaigns should focus on high-intent searches and direct potential customers to landing pages with relevant information and clear enquiry options. Since B2B sales often take longer, tracking lead quality and sales progress is just as important as generating enquiries." },
  { q: "How can healthcare businesses use Google Ads?", a: "Healthcare businesses can use Google Ads to reach people searching for relevant treatments, practitioners and healthcare services. Campaigns should be organised around the actual services offered, geographical coverage and appointment availability. Dedicated landing pages, clear service information and accurate call and booking tracking help measure whether advertising generates meaningful patient enquiries." },
  { q: "Should my Google Ads target only Oakville?", a: "It depends on your service area and business goals. A local clinic might focus on Oakville and nearby communities, while a consulting firm or B2B supplier may want to reach customers across the GTA and beyond. PPC Guru can organise campaigns by location, track where quality leads come from and adjust budgets to focus on the areas that matter most to your business." },
  { q: "What starting budget should an Oakville business use for Google Ads?", a: "There is no universal advertising budget that works for every Oakville business. The right starting budget depends on the number of relevant searches, average click costs, expected conversion rates, customer value and available sales capacity. We recommend establishing a realistic testing budget that can generate enough conversion data to evaluate campaign performance before making larger investments." },
  { q: "How long does Google Ads take to generate qualified leads?", a: "Google Ads can begin generating clicks and enquiries soon after campaigns launch. However, consistently attracting qualified leads requires ongoing optimisation. The initial weeks are important for evaluating search terms, testing advertisements, validating conversion tracking and understanding which customer segments are responding. Longer sales cycles may require additional time to determine which campaigns produce actual customers." },
  { q: "Does PPC Guru work with businesses outside Oakville?", a: "Yes. PPC Guru works with businesses across Oakville, the GTA, Southwestern Ontario and other parts of Canada. We tailor campaigns to your business needs, whether you're targeting local customers, reaching a wider regional audience or looking to generate leads across the country." },
];
const focus = [
  ["High-value customer acquisition", "Prioritise keywords and services that attract customers with meaningful revenue potential rather than chasing the highest traffic volume."],
  ["Professional services advertising", "Reach people searching for accounting, consulting, financial, legal and other specialised professional services."],
  ["Healthcare lead generation", "Develop campaigns around relevant treatments, services and appointment-related searches."],
  ["B2B search campaigns", "Target commercial search intent from companies researching specialised products, technical solutions and business services."],
  ["Customer journey optimisation", "Create landing pages that answer important questions and encourage prospects to request a consultation, quote or appointment."],
  ["Conversion and lead-quality tracking", "Measure calls, form submissions, booked appointments and qualified opportunities to understand what your advertising actually generates."],
];
const outcomes = [
  "More enquiries from customers actively looking for your services.",
  "Better alignment between advertising spend and customer value.",
  "Less budget wasted on irrelevant searches.",
  "Improved visibility into which services generate qualified opportunities.",
  "Better conversion rates through relevant advertising and landing pages.",
  "More informed decisions about where to increase or reduce advertising spend.",
];
const neighbourhoods = ["Downtown Oakville", "Bronte Village", "Kerr Village", "Uptown Core", "Glen Abbey", "West Oak Trails", "River Oaks", "Iroquois Ridge"];
const process = [
  ["Audit", "We begin by getting to know your business, the services you offer, your ideal customers, profit margins and sales process. From there, we review your existing Google Ads account, competitors, search demand and conversion tracking to see what's working, where you're losing money and what changes could improve your campaign results."],
  ["Build", "We build a campaign structure around your most important services and the customers you want to reach. This involves researching relevant keywords, understanding what potential customers are searching for, setting up location targeting, writing effective ad copy and recommending suitable landing pages. We also choose the right Google Ads campaign types based on your business goals and target audience."],
  ["Optimise", "Once your campaigns are live, we regularly review search terms, bidding results, conversion rates and the quality of incoming leads. We adjust keyword targeting, remove irrelevant searches, test different ad messages and look for ways to improve your landing pages. The aim is to get more value from your advertising budget and bring in enquiries that are more likely to turn into customers."],
  ["Scale", "As reliable conversion data becomes available, we identify opportunities to expand into additional services, customer segments and geographical markets. We scale based on demonstrated commercial value rather than increasing budgets simply to generate more traffic."],
];
const metrics = [
  "Cost per qualified lead.",
  "Cost per booked appointment or consultation.",
  "Conversion rate by keyword and campaign.",
  "Lead quality and sales acceptance.",
  "Revenue and return on ad spend where transaction data is available.",
  "Advertising performance by location and service.",
];
const auditPoints = [
  "Account performance review: Identify underperforming campaigns, inefficient bidding and opportunities to improve account structure.",
  "Keyword and search-term analysis: Find relevant commercial searches and identify irrelevant traffic consuming your budget.",
  "Conversion tracking assessment: Review whether calls, consultation requests, appointment bookings and form submissions are measured correctly.",
  "Competitor and market analysis: Identify opportunities to improve your positioning against other businesses competing for your customers.",
  "Landing-page recommendations: Find ways to improve the connection between your advertisements and the pages visitors reach.",
  "Prioritised 30-day action plan: Receive practical recommendations outlining what to fix, improve and test first.",
];

export const metadata: Metadata = buildMetadata({
  title: "Google Ads Agency Oakville | PPC Management | PPC Guru",
  description: "Need more qualified leads in Oakville? PPC Guru manages Google Ads campaigns for professional services, healthcare, B2B and local businesses. Get a free audit.",
  path,
  keywords: ["Google Ads agency Oakville", "Google Ads management Oakville", "Google Ads company Oakville", "PPC agency Oakville", "Google Ads services Oakville", "PPC management Oakville Ontario", "Google advertising agency Oakville"],
});

export default function OakvilleGoogleAdsPage() {
  const schema = servicePageGraphSchema({
    name: "Google Ads Management in Oakville, Ontario",
    description: "PPC Guru helps Oakville businesses connect with people actively searching for their services and turn ad spend into quality enquiries, consultations and sales.",
    path,
    faqs,
    crumbs,
    areaServed: locationAreaServedSchema(city),
    serviceType: ["Google Ads management", "Google Search Ads", "Pay-per-click advertising management"],
    relatedServicePath: "/services/google-ads",
  });
  return (
    <div style={accentVars("google-ads")}>
      <JsonLd data={schema} />
      <PageHero
        eyebrow="Oakville, Ontario"
        title={<>Google Ads Management in <span className="text-gradient">Oakville, Ontario</span></>}
        intro={<>Reach the right customers and generate more valuable leads with professionally managed Google Ads campaigns. PPC Guru helps Oakville businesses connect with people actively searching for their services and turn ad spend into quality enquiries, consultations and sales.<br /><br />Whether you run a professional services firm, healthcare practice, technology company, manufacturing business or local service company, we create Google Ads campaigns around your business goals and help you get more value from your advertising budget.</>}
        breadcrumbs={crumbs}
        accent={getAccent("google-ads")}
        art={<CityServiceArt icon={service.icon} city="Oakville" accent={getAccent("google-ads")} />}
      >
        <Button href="#lead-band" size="lg" className="bg-[var(--accent)] text-white hover:bg-[var(--accent-strong)]">Get a Free Oakville Google Ads Audit <ArrowRight size={18} /></Button>
      </PageHero>
      <TrustBadgeBar />

      <Section>
        <div className="mx-auto max-w-3xl space-y-4 text-[17px] leading-relaxed text-[var(--color-ink-dim)]">
          <h2 className="head text-3xl text-[var(--color-ink)]">Google Ads for Oakville businesses</h2>
          <p>Oakville is home to a wide range of businesses, from professional services and healthcare providers to advanced manufacturing, technology and retail companies. Each industry has its own customer acquisition costs, sales cycles and expectations when it comes to generating quality leads.</p>
          <p>For example, a consulting firm may want more enquiries from potential clients looking for expert advice. A healthcare clinic may focus on increasing appointment bookings, while a manufacturing company may want to connect with procurement teams and key business decision-makers.</p>
          <p>Getting more clicks alone isn't enough to grow a business.</p>
          <p>At PPC Guru, we build Google Ads campaigns with your business goals in mind. We focus on attracting the right customers, understanding what motivates them to get in touch and making sure your advertising budget is spent on opportunities that can contribute to long-term business growth.</p>
        </div>
      </Section>

      <Section>
        <div className="grid gap-10 lg:grid-cols-[1.5fr_1fr]">
          <div>
            <SectionHeading align="left" eyebrow="Why local matters" title="Google Ads built for the Oakville market" />
            <div className="mt-6 space-y-4 text-[var(--color-ink-dim)]">
              <p>Many Oakville businesses compete for customers who take time to research their options before making a decision. This is especially common in industries such as professional services, finance, healthcare, technology and specialised B2B services, where building trust and reaching the right audience can make all the difference.</p>
              <p>Your Google Ads campaigns should reflect how these customers search, evaluate providers and eventually make contact.</p>
              <p>For example, someone looking for consulting services may compare a few different providers before deciding who to contact. Similarly, a business searching for a manufacturing or technology partner may want to learn more about their services and capabilities before reaching out with an enquiry.</p>
              <p>Our approach connects keyword targeting, advertising messages, landing pages and conversion tracking to these different buying journeys.</p>
            </div>
            <div className="mt-7 rounded-[18px] border border-[var(--accent-line)] bg-[var(--accent-soft)] p-5">
              <div className="mono text-[11px] font-bold uppercase tracking-[.1em] text-[var(--accent-strong)]">In Oakville, we focus on</div>
              <ul className="mt-3 space-y-2.5">{focus.map(([label, body]) => <li key={label} className="text-[15px] text-[var(--color-ink)]"><strong>{label}:</strong> {body}</li>)}</ul>
            </div>
            <ul className="mt-7 space-y-3">{outcomes.map((outcome) => <li key={outcome} className="flex items-center gap-3"><Check size={16} className="shrink-0 text-[var(--accent-strong)]" />{outcome}</li>)}</ul>
          </div>
          <aside className="h-fit rounded-[22px] border border-[#dddbc9] bg-[#fbfaf2] p-6">
            <div className="flex items-center gap-2 text-sm font-semibold"><MapPin size={16} className="text-[var(--accent)]" /> Neighbourhoods we serve</div>
            <div className="mt-4 flex flex-wrap gap-2">{neighbourhoods.map((n) => <span key={n} className="rounded-full border border-[var(--color-border)] px-3 py-1.5 text-xs text-[var(--color-ink-dim)]">{n}</span>)}</div>
            <p className="mt-5 text-sm text-[var(--color-ink-dim)]">PPC Guru serves businesses throughout Oakville, Ontario, from its Toronto base.</p>
            <div className="mt-6 border-t border-[var(--color-border)] pt-5 text-sm font-semibold">Other services in Oakville</div>
            <div className="mt-3 flex flex-col gap-2"><Link href="/oakville/meta-ads">Meta Ads Management →</Link><Link href="/oakville/seo">SEO Services →</Link></div>
          </aside>
        </div>
      </Section>

      <Section tone="cream">
        <SectionHeading align="left" eyebrow="How we work" title="How we run Google Ads in Oakville" intro="Our process is built around understanding your business model, identifying commercially valuable searches and continuously improving the quality of the customers your campaigns attract." />
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">{process.map(([title, body], i) => <div key={title} className="h-full rounded-[22px] border border-[var(--color-border)] bg-white p-6"><span className="head text-[42px] text-[var(--accent-strong)]">0{i + 1}</span><h3 className="head mt-3 text-[18px]">{title}</h3><p className="mt-1.5 text-sm text-[var(--color-ink-dim)]">{body}</p></div>)}</div>
      </Section>

      <Section id="results">
        <SectionHeading align="left" eyebrow="Results" title="Measure the outcomes that matter" intro="A successful advertising campaign should contribute to your business's revenue, not just increase website traffic." />
        <p className="mt-6 text-[var(--color-ink-dim)]">At PPC Guru, we look at more than just clicks and conversions. We focus on how much you're spending to acquire new customers and, more importantly, whether the enquiries coming through are genuinely valuable to your business.</p>
        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {[
            ["0–45%", "Typical reduction in wasted advertising spend during the first 90 days."],
            ["0–3×", "Potential increase in qualified leads as bidding and campaign optimisation mature."],
            ["30 days", "An initial period for identifying tracking problems, reducing obvious waste and establishing a more reliable cost-per-lead baseline."],
          ].map(([value, label]) => <div key={value} className="rounded-[22px] border border-[#dddbc9] bg-[#fbfaf2] p-7"><div className="head text-[clamp(1.9rem,3.6vw,2.7rem)]">{value}</div><p className="mt-3 text-sm text-[var(--color-ink-dim)]">{label}</p></div>)}
        </div>
        <p className="mt-8 text-xs text-[var(--color-ink-faint)]">These are representative figures across PPC Guru engagements, not guaranteed Oakville-specific results. Individual performance depends on competition, industry, budget, conversion tracking, landing pages and sales processes.</p>
        <ul className="mt-8 grid gap-3 md:grid-cols-2">{metrics.map((metric) => <li key={metric} className="flex items-center gap-2"><Check size={16} className="text-[var(--accent-strong)]" />{metric}</li>)}</ul>
        <p className="mt-6 text-[var(--color-ink-dim)]">Our objective is to help you understand which campaigns are generating worthwhile business opportunities and where your next advertising investment should go.</p>
        <Link href="/results" className="mt-5 inline-flex font-semibold text-[var(--accent-strong)]">Explore PPC Guru Results →</Link>
      </Section>

      <Section className="bg-[var(--color-base-2)]">
        <SectionHeading align="left" eyebrow="Nearby" title="Google Ads in other Ontario cities" intro="Looking to reach customers beyond Oakville? PPC Guru also manages campaigns for businesses targeting other Ontario markets." />
        <div className="mt-8 flex flex-wrap gap-3">{["Toronto", "Mississauga", "Brampton", "Vaughan"].map((name) => <Link key={name} href={`/${name.toLowerCase()}/google-ads`} className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-2.5 text-sm hover:border-[var(--accent)]">{name} Google Ads →</Link>)}</div>
      </Section>

      <LeadBand
        source="location:oakville/google-ads"
        title="Get a free Oakville Google Ads audit"
        blurb="Are your Google Ads generating enough qualified enquiries? Or are you paying for clicks without knowing which campaigns actually contribute to sales? PPC Guru can review your Google Ads account and show you where there's room for improvement, from targeting and campaign structure to conversion tracking and lead quality. Whether you're already running ads or thinking about getting started, we'll help you understand what needs to be done and where your budget can be put to better use before you invest more in advertising."
        points={auditPoints}
        ctaLabel="Get My Free Google Ads Audit"
      />
      <div className="container-page py-6 text-center text-sm text-[var(--color-ink-dim)]">
        <p>No long-term contracts. No setup fee. No obligation. You retain ownership of your Google Ads account.</p>
        <p className="mt-2">Share your website, current advertising goals and the challenges you're facing. Our team will review your information and contact you with the next steps.</p>
        <p className="mt-2">No obligation · We reply within one business day.</p>
      </div>
      <FaqAccordion faqs={faqs} title="Google Ads in Oakville — questions" emitSchema={false} />
      <section className="bg-[var(--color-lime)] px-5 py-20 text-center">
        <div className="mx-auto max-w-3xl">
          <h2 className="head text-[clamp(2.4rem,5vw,4rem)]">Grow your Oakville business with Google Ads</h2>
          <p className="mt-6 text-lg">Getting more clicks is not the same as getting more customers.</p>
          <p className="mt-4 text-lg">Your Google Ads strategy should attract the right audience, communicate the value of your services and turn relevant searches into enquiries that contribute to business growth.</p>
          <p className="mt-4 text-lg">PPC Guru helps Oakville businesses build, manage and optimise Google Ads campaigns with a focus on qualified leads, measurable performance and better advertising decisions.</p>
          <p className="mt-4 text-lg">Start with a free Google Ads audit and find out where your advertising can improve.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3"><Button href="#lead-band">Get Your Free Google Ads Audit</Button><Button href="/tools/google-ads-calculator" variant="outline">Try the Google Ads ROI Calculator</Button><Button href={siteConfig.contact.whatsapp} variant="outline">WhatsApp Us</Button></div>
          <p className="mono mt-7 text-xs">No long-term contracts · No setup fee · You keep ownership of your accounts.</p>
        </div>
      </section>
    </div>
  );
}
