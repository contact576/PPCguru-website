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

const path = "/london/google-ads";
const city = getCity("london")!;
const service = getService("google-ads")!;
const crumbs = [
  { name: "Home", path: "/" },
  { name: "Locations", path: "/locations" },
  { name: "Google Ads in London", path },
];

const faqs = [
  {
    q: "What does a Google Ads agency do?",
    a: "A Google Ads agency helps businesses attract potential customers by creating and managing paid campaigns across Google Search and other advertising platforms. At PPC Guru, we handle everything from keyword research and ad copy to bidding strategies, location targeting, conversion tracking and ongoing campaign improvements. Our goal is to help London businesses bring in more qualified leads, phone calls, bookings and sales through effective Google Ads campaigns.",
  },
  {
    q: "How much does Google Ads cost in London?",
    a: "The cost of running Google Ads in London depends on your industry, keyword competition, target audience, location and campaign goals. It's also important to understand the difference between what you pay Google for advertising and the agency's management fees. At PPC Guru, we take the time to understand your business, assess your competition and discuss your lead-generation goals before recommending a campaign strategy and budget that makes sense for your business.",
  },
  {
    q: "Can Google Ads work for small businesses in London?",
    a: "Absolutely. Small businesses can compete with larger companies by focusing on the services they offer, targeting keywords that show strong buying intent and reaching customers in specific locations. With well-organised campaigns, relevant landing pages, engaging ad copy and proper conversion tracking, even businesses with smaller budgets can get more value from their Google Ads spend.",
  },
  {
    q: "What kinds of London businesses can use Google Ads?",
    a: "Google Ads can support a wide range of London businesses, including HVAC companies, contractors, healthcare providers, physiotherapy clinics, dental practices, law firms, real estate businesses, manufacturers, professional service providers and e-commerce stores. Campaign structure and targeting should reflect each business's customers, services and sales process.",
  },
  {
    q: "Can Google Ads target specific London neighbourhoods?",
    a: "Yes. Google Ads offers location-targeting options that allow businesses to focus campaigns on selected geographical areas. PPC Guru can structure targeting around relevant parts of London, including Downtown, Masonville, Hyde Park, White Oaks, Byron and other service areas. Location settings and actual user-location reports should be reviewed regularly because Google's location targeting is not perfectly precise.",
  },
  {
    q: "How long before Google Ads campaigns show results?",
    a: "Google Ads campaigns can start bringing in clicks and enquiries soon after they go live, but getting consistent results takes time. The first few weeks are especially important for reviewing search terms, testing different ads, checking conversion tracking and finding out which keywords are bringing in quality leads. Over time, we measure performance by looking at lead quality, conversion rates and the cost of acquiring each customer, making adjustments to improve results along the way.",
  },
  {
    q: "Do you work with businesses outside London?",
    a: "Yes. PPC Guru works with businesses throughout London, Southwestern Ontario, the Greater Toronto Area and other parts of Canada. We tailor each Google Ads campaign to your service areas, target customers and business goals, helping you reach the right audience wherever they are.",
  },
];

const focus = [
  ["Local search targeting", "Reach potential customers across Downtown London, Masonville, Hyde Park, White Oaks, Old South and other relevant service areas."],
  ["Industry-specific campaigns", "Build separate campaigns for healthcare, home services, professional services, manufacturing, retail and B2B businesses."],
  ["High-intent keyword targeting", "Prioritise searches from people actively looking for your services instead of spending heavily on broad, low-intent keywords."],
  ["Conversion tracking", "Measure calls, form submissions, booked appointments and qualified business enquiries."],
  ["Budget control", "Use negative keywords, bidding strategies and campaign segmentation to reduce irrelevant clicks."],
  ["Landing page optimisation", "Connect each campaign to a relevant landing page that makes it easier for potential customers to take action."],
];
const outcomes = [
  "More qualified leads from London and surrounding service areas.",
  "Less wasted advertising spend on irrelevant searches.",
  "Better visibility for high-intent commercial keywords.",
  "More reliable conversion tracking and reporting.",
  "Improved cost per qualified lead and cost per booked job.",
];
const neighbourhoods = ["London", "Downtown London", "Masonville", "Hyde Park", "White Oaks", "Old South", "Byron", "Westmount", "Lambeth", "Wortley Village"];
const process = [
  ["Audit", "We start with a detailed Google Ads account audit. We review your existing campaigns, search terms, keyword targeting, bidding strategies, location settings, landing pages and conversion tracking to identify where your budget is being wasted and where opportunities exist."],
  ["Build", "We structure your campaigns around the services and products that matter most to your business and what your customers are actually searching for. This includes creating targeted ad groups, writing compelling ad copy, refining location settings and making sure your landing pages match what potential customers in London are looking for."],
  ["Optimise", "We continuously review search terms, bids, budgets, negative keywords, ad performance and conversion data. Our goal is to attract more relevant prospects while improving the cost and quality of the leads your campaigns generate."],
  ["Scale", "Once we know which campaigns and keywords are bringing in quality leads, we focus on growing those results. We put more budget behind the services, audiences and locations that are performing well, while keeping a close eye on cost per lead and overall return on ad spend."],
];
const metrics = [
  "Qualified leads and phone enquiries.",
  "Cost per lead and cost per booked job.",
  "Conversion rates by campaign and keyword.",
  "Advertising spend by location and service.",
  "Return on ad spend for e-commerce campaigns.",
];
const auditPoints = [
  "Wasted-spend review: Identify irrelevant searches, inefficient keywords and budget allocation issues.",
  "Campaign performance analysis: Understand which campaigns and services generate the most valuable opportunities.",
  "Conversion tracking review: Check whether calls, form submissions and other important actions are being measured correctly.",
  "Competitor and keyword insights: Identify opportunities to reach customers searching for your services in London.",
  "Prioritised 30-day action plan: Get clear recommendations on what to fix, improve and test first.",
];

export const metadata: Metadata = buildMetadata({
  title: "Google Ads Agency in London, ON | PPC Guru",
  description: "PPC Guru manages Google Search and Performance Max campaigns for London, Ontario businesses. Improve lead quality and tracking. Get a free Google Ads audit.",
  path,
  keywords: ["Google Ads agency London Ontario", "Google Ads management London ON", "PPC agency London Ontario", "London Google Ads audit"],
});

export default function LondonGoogleAdsPage() {
  const schema = servicePageGraphSchema({
    name: "Google Ads Agency in London, Ontario",
    description: "PPC Guru helps London businesses get more out of Google Ads. We create and manage campaigns that improve local visibility, reach potential customers across Southwestern Ontario, and generate more qualified leads while keeping ad spend under control.",
    path,
    faqs,
    crumbs,
    areaServed: locationAreaServedSchema(city),
    serviceType: ["Google Ads management", "Google Search Ads", "Performance Max management", "Pay-per-click advertising management"],
    relatedServicePath: "/services/google-ads",
  });

  return (
    <div style={accentVars("google-ads")}>
      <JsonLd data={schema} />
      <PageHero
        eyebrow="London, Ontario"
        title={<>Google Ads Agency in <span className="text-gradient">London</span></>}
        intro="Looking for a Google Ads agency in London, ON that's focused on lead generation rather than just clicks? PPC Guru helps London businesses get the right customers by running targeted Google Search and Performance Max campaigns. We work with a wide range of businesses from local service providers and professional firms right through to healthcare, manufacturers and growing B2B companies. Our campaigns are built to turn your ad spend into real business opportunities."
        breadcrumbs={crumbs}
        accent={getAccent("google-ads")}
        art={<CityServiceArt icon={service.icon} city="London" accent={getAccent("google-ads")} />}
      >
        <Button href="#lead-band" size="lg" className="bg-[var(--accent)] text-white hover:bg-[var(--accent-strong)]">Get a free London Google Ads audit <ArrowRight size={18} /></Button>
      </PageHero>
      <TrustBadgeBar />

      <Section>
        <div className="mx-auto max-w-3xl space-y-4 text-[17px] leading-relaxed text-[var(--color-ink-dim)]">
          <h2 className="head text-3xl text-[var(--color-ink)]">Google Ads management for London businesses</h2>
          <p>A successful Google Ads strategy in London requires more than selecting keywords and setting a daily budget. Businesses need to reach the right customers, control their service-area targeting and measure which advertising campaigns generate valuable enquiries.</p>
          <p>PPC Guru helps London businesses get more out of Google Ads. We create and manage campaigns that improve local visibility, reach potential customers across Southwestern Ontario, and generate more qualified leads while keeping ad spend under control.</p>
          <p>London has a diverse business economy, with established healthcare, education, manufacturing, technology, professional services and retail sectors. Each industry has different customer search behaviour, sales cycles and conversion requirements.</p>
          <p>Our approach focuses on matching your advertising strategy to your actual business goals, whether that means generating phone calls, booking appointments, acquiring B2B leads or increasing online sales.</p>
        </div>
      </Section>

      <Section>
        <div className="grid gap-10 lg:grid-cols-[1.5fr_1fr]">
          <div>
            <SectionHeading align="left" eyebrow="Why local matters" title="Google Ads built for the London market" />
            <div className="mt-6 space-y-4 text-[var(--color-ink-dim)]">
              <p>Businesses in London have different goals depending on their industry, target audience and service area. For example, a residential contractor might want more phone calls from local homeowners, while a healthcare provider may focus on getting more appointment bookings. An advanced manufacturing company, on the other hand, may be looking to connect with decision-makers and generate quality B2B leads from across Ontario.</p>
              <p>These businesses should not all run the same Google Ads strategy.</p>
              <p>PPC Guru develops campaigns around your services, ideal customers, search intent and actual operating area. We focus on reaching people who are most likely to become paying customers rather than increasing traffic without a clear business outcome.</p>
            </div>
            <div className="mt-7 rounded-[18px] border border-[var(--accent-line)] bg-[var(--accent-soft)] p-5">
              <div className="mono text-[11px] font-bold uppercase tracking-[.1em] text-[var(--accent-strong)]">In London, we focus on</div>
              <ul className="mt-3 space-y-2.5">{focus.map(([label, body]) => <li key={label} className="text-[15px] text-[var(--color-ink)]"><strong>{label}:</strong> {body}</li>)}</ul>
            </div>
            <ul className="mt-7 space-y-3">{outcomes.map((outcome) => <li key={outcome} className="flex items-center gap-3"><Check size={16} className="shrink-0 text-[var(--accent-strong)]" />{outcome}</li>)}</ul>
          </div>
          <aside className="h-fit rounded-[22px] border border-[#dddbc9] bg-[#fbfaf2] p-6">
            <div className="flex items-center gap-2 text-sm font-semibold"><MapPin size={16} className="text-[var(--accent)]" /> Neighbourhoods we serve</div>
            <div className="mt-4 flex flex-wrap gap-2">{neighbourhoods.map((n) => <span key={n} className="rounded-full border border-[var(--color-border)] px-3 py-1.5 text-xs text-[var(--color-ink-dim)]">{n}</span>)}</div>
            <div className="mt-6 border-t border-[var(--color-border)] pt-5 text-sm font-semibold">Other services in London</div>
            <div className="mt-3 flex flex-col gap-2"><Link href="/london/meta-ads">Meta Ads Management →</Link><Link href="/london/seo">SEO Services →</Link></div>
          </aside>
        </div>
      </Section>

      <Section tone="cream">
        <SectionHeading align="left" eyebrow="How we work" title="How we run Google Ads in London" intro="Our Google Ads management approach focuses on cutting unnecessary ad spend, improving campaign results and bringing in more leads that can turn into real business opportunities." />
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">{process.map(([title, body], i) => <div key={title} className="h-full rounded-[22px] border border-[var(--color-border)] bg-white p-6"><span className="head text-[42px] text-[var(--accent-strong)]">0{i + 1}</span><h3 className="head mt-3 text-[18px]">{title}</h3><p className="mt-1.5 text-sm text-[var(--color-ink-dim)]">{body}</p></div>)}</div>
      </Section>

      <Section id="results">
        <SectionHeading align="left" eyebrow="Results" title="Measure the outcomes that matter" intro="Effective Google Ads management should be measured by business outcomes, not just impressions and clicks." />
        <p className="mt-6 text-[var(--color-ink-dim)]">At PPC Guru, we focus on the metrics that help businesses understand whether their advertising investment is producing meaningful results.</p>
        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {[
            ["0–45%", "Typical reduction in wasted advertising spend during the first 90 days."],
            ["0–3×", "Potential increase in qualified leads as campaign targeting and bidding mature."],
            ["30 days", "A practical initial optimisation period for improving tracking, identifying wasted spend and establishing a cleaner cost-per-lead baseline."],
          ].map(([value, label]) => <div key={value} className="rounded-[22px] border border-[#dddbc9] bg-[#fbfaf2] p-7"><div className="head text-[clamp(1.9rem,3.6vw,2.7rem)]">{value}</div><p className="mt-3 text-sm text-[var(--color-ink-dim)]">{label}</p></div>)}
        </div>
        <ul className="mt-8 grid gap-3 md:grid-cols-2">{metrics.map((metric) => <li key={metric} className="flex items-center gap-2"><Check size={16} className="text-[var(--accent-strong)]" />{metric}</li>)}</ul>
        <p className="mt-8 text-xs text-[var(--color-ink-faint)]">Figures are representative of results across our client base, not guaranteed London-specific outcomes. Actual results vary depending on industry, competition, advertising budget, website performance, conversion tracking and offer.</p>
        <Link href="/results" className="mt-5 inline-flex font-semibold text-[var(--accent-strong)]">Read our client case studies →</Link>
      </Section>

      <Section className="bg-[var(--color-base-2)]">
        <SectionHeading align="left" eyebrow="Nearby" title="Google Ads in other Ontario cities" intro="PPC Guru also helps businesses reach customers in other Ontario markets through targeted Google Ads campaigns." />
        <div className="mt-8 flex flex-wrap gap-3">{["Toronto", "Brampton", "Mississauga", "Vaughan", "Markham"].map((name) => <Link key={name} href={`/${name.toLowerCase()}/google-ads`} className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-2.5 text-sm hover:border-[var(--accent)]">{name} Google Ads →</Link>)}</div>
      </Section>

      <LeadBand
        source="location:london/google-ads"
        title="Get a free London Google Ads audit"
        blurb="Not getting the quality leads you expected from Google Ads? PPC Guru can take a closer look at your campaigns, find areas for improvement, cut unnecessary ad spend and help bring in more enquiries from the customers who matter to your business. Our audit looks at your existing campaigns, conversion tracking, search terms, landing pages and competitors to provide practical recommendations for your business."
        points={auditPoints}
        ctaLabel="Get My Free Audit"
      />
      <div className="container-page py-6 text-center text-sm text-[var(--color-ink-dim)]">
        <p>No long-term contracts. No setup fee. No obligation. You keep ownership of your Google Ads account.</p>
        <p className="mt-2">Tell us about your business and advertising goals. Our team will review your request and get back to you with the next steps.</p>
        <p className="mt-2">No obligation · We reply within one business day.</p>
      </div>
      <FaqAccordion faqs={faqs} title="Google Ads in London — questions" emitSchema={false} />
      <section className="bg-[var(--color-lime)] px-5 py-20 text-center">
        <div className="mx-auto max-w-3xl">
          <h2 className="head text-[clamp(2.4rem,5vw,4rem)]">Grow your London business with Google Ads</h2>
          <p className="mt-6 text-lg">Your advertising budget should generate more than website visits. It should help your business attract the right customers, create qualified opportunities and increase revenue.</p>
          <p className="mt-4 text-lg">PPC Guru helps businesses in London, Ontario build and manage Google Ads campaigns focused on measurable performance, better lead quality and sustainable growth.</p>
          <p className="mt-4 text-lg">Start with a free London Google Ads audit and discover where your current campaigns can improve.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3"><Button href="#lead-band">Get Your Free Google Ads Audit</Button><Button href="/tools/google-ads-calculator" variant="outline">Try the Google Ads ROI Calculator</Button><Button href={siteConfig.contact.whatsapp} variant="outline">WhatsApp Us</Button></div>
          <p className="mono mt-7 text-xs">No long-term contracts · No setup fee · You keep ownership of your accounts.</p>
        </div>
      </section>
    </div>
  );
}
