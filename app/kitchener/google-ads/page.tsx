import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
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

const path = "/kitchener/google-ads";
const city = getCity("kitchener")!;
const service = getService("google-ads")!;
const crumbs = [
  { name: "Home", path: "/" },
  { name: "Locations", path: "/locations" },
  { name: "Google Ads in Kitchener", path },
];
const faqs = [
  { q: "Is Google Ads good for B2B companies in Kitchener?", a: "Yes. Google Ads can help Kitchener B2B companies reach decision-makers who are actively searching for products, technical solutions, suppliers and professional services. The strategy should distinguish research searches from commercial intent and measure qualified opportunities, not every form submission as a successful lead." },
  { q: "Can Google Ads lead generation work for manufacturing companies in Kitchener?", a: "Yes. Manufacturers can use Google Search campaigns to target businesses looking for specialised components, industrial equipment, production services and technical suppliers. Effective campaigns are a mix of relevant product and application keywords, detailed landing pages and conversion tracking for quote requests and procurement enquiries." },
  { q: "How should Kitchener tech companies measure Google Ads performance?", a: "Tech companies need to measure more than just clicks and demo form submissions. Useful metrics depending on the sales process include qualified demo requests, completed demos, sales accepted leads, opportunities created and eventual customer acquisition costs. Combining CRM data and ad measurement can provide a more comprehensive view of campaign performance." },
  { q: "Should Kitchener and Waterloo run their own Google Ads campaigns?", a: "Individual campaigns can be useful if Kitchener and Waterloo have different service coverage, budget, customer demand, landing pages or lead quality. But there’s no need to create separate campaigns just to enter different city names. The choice should depend on the significant differences in search demand and business performance." },
  { q: "Should Kitchener companies target the whole Waterloo Region?", a: "That depends on where the business can realistically serve customers and where the qualified demand is. While a local service company may require a smaller geographic area to serve, a technology provider or manufacturer may be able to serve businesses throughout Kitchener, Waterloo, Cambridge and other markets. Make your campaign about real customer acquisition opportunities." },
  { q: "What is the cost of Google Ads management in Kitchener?", a: "How much it costs depends on your industry, your advertising budget, the complexity of your campaign, the competition, the geographical coverage and your measurement needs. Your Google advertising spend and agency management fee should be separate. PPC Guru looks at your business goals and what you need from your campaign and suggests a management strategy that will work for you." },
  { q: "Can B2B companies run Performance Max campaigns?", a: "Yes, you can run B2B Google Ads with Performance Max. Performance Max can be useful where a business has reliable conversion tracking, suitable creative assets and clearly defined business objectives. But for lots of B2B companies, Search campaigns are a more obvious starting point to understand the demand for commercial keywords. Automation should be implemented where the available data supports it." },
  { q: "How long does it take to generate qualified Google Ads leads?", a: "Campaigns can start getting clicks and enquiries soon after launch, but it takes time to assess the consistent quality of leads. For B2B companies, assessment periods may need to be longer, because demonstrations, procurement conversations and sales opportunities often go through several stages. Campaign optimisation needs to take into account the real length of your sales cycle." },
  { q: "Does PPC Guru work outside Kitchener?", a: "Yes. PPC Guru serves businesses across Kitchener, Waterloo, Cambridge, the Greater Toronto Area and other Canadian markets. Campaigns can be structured around local service areas, regional customer acquisition or broader national advertising objectives." },
];
const focus = [
  ["Separate technical research from commercial intent", "Some people who search for a product or service aren't looking to buy. We look at the intent behind each search, distinguishing between general research and technical queries and product comparisons and searches by people actively looking for a supplier."],
  ["Build campaigns around the B2B buying process", "We organise keywords and landing pages around different buying stages, from identifying a problem to comparing solutions and contacting a provider."],
  ["Measure opportunities beyond form submissions", "We look at the quality of demo requests, consultations, calls and sales enquiries. Where CRM integration and tracking permissions allow, downstream sales stages can inform campaign optimisation."],
  ["Control regional advertising coverage", "We separate Kitchener searches from searches that originated in Waterloo, Cambridge and the wider Waterloo Region. Campaigns are focused on your real service areas, customer locations and business priorities rather than considering every nearby market as one."],
  ["Match advertisements with technical landing pages", "Business buyers often need more than a brief service description. Landing pages must clearly communicate capabilities, product specifications, applications, industry experience, and the next step."],
];
const outcomes = [
  "More visibility for commercially relevant product and service searches.",
  "Better separation between research traffic and potential customers.",
  "More meaningful measurement of B2B enquiries.",
  "Improved visibility into which locations produce worthwhile opportunities.",
  "Better alignment between marketing campaigns and sales follow-up.",
];
const process = [
  ["Search intent", "We identify the searches potential customers use to research a problem, evaluate technical solutions, compare providers, and choose a supplier. We separate commercial and informational keywords so you don’t waste money on advertising."],
  ["Lead qualification", "We work to establish which actions matter to your sales team. A product demo, technical consultation, quote request or distributor enquiry should have a clear qualification definition. Where possible, we distinguish an initial conversion from a sales-accepted opportunity."],
  ["Regional coverage", "We run campaigns based on actual business coverage across Kitchener, Waterloo, Cambridge and other applicable markets. Keyword targeting, landing pages, budgets and location settings are matched to where your business can acquire and serve customers."],
  ["Optimisation", "We look at the search terms, the campaign performance, conversion rates and any sales feedback we have. This allows us to see which searches lead to real opportunities, which keywords are burning money and where we can increase advertising spend."],
];
const scope = [
  ["Keyword & Account Strategy", "Campaigns are based on commercial search themes, customer needs, product categories and buying stages. We figure out negative keywords and differentiate between low-intent research and searches that show a potential customer."],
  ["Advertising Strategy and Landing Page", "Each campaign needs a suitable landing destination. Technology companies might need product demo pages; manufacturers might need technical product or capability pages; and professional service firms might need dedicated consultation pages."],
  ["CRM Conversion and Measurement", "We explain how important actions are tracked, such as calls, forms, demo requests and quote submissions. When we have the right CRM integration and data permissions, we can also measure qualified opportunities and downstream sales results."],
  ["Reporting and Account Ownership", "Your business needs the right level of administrator access and visibility to its advertising account. Reporting should clearly distinguish campaign data from media spend, management work, conversions, qualified leads and the decisions being made."],
];
const auditPoints = [
  "Search intent and keyword relevance.",
  "Technical research versus commercial buying searches.",
  "Campaign structure and advertising budget allocation.",
  "Conversion tracking and lead qualification.",
  "Kitchener, Waterloo and Cambridge location targeting.",
  "Landing-page relevance and the next step for potential customers.",
];

export const metadata: Metadata = buildMetadata({
  title: "Google Ads Agency Kitchener | B2B & PPC Management | PPC Guru",
  description: "Generate qualified B2B leads in Kitchener with Google Ads. PPC Guru helps technology, manufacturing and service businesses turn search demand into sales opportunities.",
  path,
  keywords: ["Google Ads agency Kitchener", "Google Ads management Kitchener", "PPC agency Kitchener", "Google Ads company Kitchener", "Google Ads for manufacturing companies", "B2B Google Ads agency Kitchener", "Google Ads for technology companies", "PPC management Kitchener Ontario"],
});

export default function KitchenerGoogleAdsPage() {
  const schema = servicePageGraphSchema({
    name: "Google Ads Management in Kitchener",
    description: "PPC Guru helps Kitchener businesses turn relevant searches into product enquiries, consultation requests, sales opportunities and qualified B2B leads.",
    path,
    faqs,
    crumbs,
    areaServed: locationAreaServedSchema(city),
    serviceType: ["Google Ads management", "B2B Google Ads", "Google Search Ads", "Pay-per-click advertising management"],
    relatedServicePath: "/services/google-ads",
  });
  return (
    <div style={accentVars("google-ads")}>
      <JsonLd data={schema} />
      <PageHero
        eyebrow="Kitchener, Ontario"
        title={<>Google Ads Management in <span className="text-gradient">Kitchener</span></>}
        intro={<>Generate more quality leads with Google Ads campaigns designed around how your customers search and make buying decisions. PPC Guru helps Kitchener businesses turn relevant searches into product enquiries, consultation requests, sales opportunities and qualified B2B leads.<br /><br />Whether you run a technology company, manufacturing business, healthcare practice or professional services firm, we create targeted campaigns that connect potential customers with the right ads and landing pages while focusing on measurable business results.</>}
        breadcrumbs={crumbs}
        accent={getAccent("google-ads")}
        art={<CityServiceArt icon={service.icon} city="Kitchener" accent={getAccent("google-ads")} />}
      >
        <Button href="#lead-band" size="lg" className="bg-[var(--accent)] text-white hover:bg-[var(--accent-strong)]">Review My Google Ads Priorities <ArrowRight size={18} /></Button>
      </PageHero>
      <TrustBadgeBar />

      <Section>
        <div className="mx-auto max-w-3xl space-y-4 text-[17px] leading-relaxed text-[var(--color-ink-dim)]">
          <h2 className="head text-3xl text-[var(--color-ink)]">Google Ads for Kitchener businesses</h2>
          <p>When you need a Google Ads agency in Kitchener, you want one that knows what searches will actually bring you customers. You need to understand how your sales team defines lead quality so you can tell the difference between people who are just doing research and those who are ready to make an enquiry.</p>
          <p>At PPC Guru, we analyse your campaign structure, keywords, conversion tracking, location targeting and lead journey before we propose changes to your advertising budget.</p>
          <p>If your business has a longer sales cycle, you can’t just measure form submissions. A product demo, technical consult, distributor enquiry and sales qualified opportunity can have very different commercial values.</p>
          <p>Our objective is to help your Google Ads account generate opportunities that your business can actually pursue.</p>
        </div>
      </Section>

      <Section>
        <div className="grid gap-10 lg:grid-cols-[1.5fr_1fr]">
          <div>
            <SectionHeading align="left" eyebrow="Why local matters" title="Google Ads built for Kitchener and Waterloo Region" />
            <div className="mt-6 space-y-4 text-[var(--color-ink-dim)]">
              <p>Kitchener is part of the larger business and innovation community of Waterloo Region, which has a healthy mix of technology, manufacturing, healthcare, education and professional services firms.</p>
              <p>These industries create different types of search demand.</p>
              <p>A software company may need qualified demo requests from businesses evaluating a technical solution. An industrial manufacturer may want enquiries from purchasing managers searching for specialised components. A healthcare business may need appointment requests from local customers.</p>
              <p>Each requires a different campaign structure, keyword strategy and conversion measurement approach.</p>
            </div>
            <div className="mt-7 rounded-[18px] border border-[var(--accent-line)] bg-[var(--accent-soft)] p-5">
              <div className="mono text-[11px] font-bold uppercase tracking-[.1em] text-[var(--accent-strong)]">In Kitchener, we focus on</div>
              <ol className="mt-3 space-y-4">{focus.map(([label, body], i) => <li key={label} className="text-[15px] text-[var(--color-ink)]"><strong>{i + 1}. {label}</strong><p className="mt-1">{body}</p></li>)}</ol>
            </div>
            <ul className="mt-7 space-y-3">{outcomes.map((outcome) => <li key={outcome} className="flex items-center gap-3"><Check size={16} className="shrink-0 text-[var(--accent-strong)]" />{outcome}</li>)}</ul>
          </div>
          <aside className="h-fit rounded-[22px] border border-[#dddbc9] bg-[#fbfaf2] p-6">
            <h3 className="head text-xl">Related services</h3>
            <div className="mt-4 flex flex-col gap-3"><Link href="/services/google-ads">Google Ads →</Link><Link href="/kitchener/meta-ads">Meta Ads →</Link><Link href="/kitchener/seo">SEO →</Link></div>
          </aside>
        </div>
      </Section>

      <Section tone="cream">
        <SectionHeading align="left" eyebrow="How we work" title="How we run Google Ads in Kitchener" intro="A successful B2B advertising strategy needs to connect search intent with the actual sales process. Our approach focuses on understanding what potential customers are looking for and what makes an enquiry valuable to your business." />
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">{process.map(([title, body], i) => <div key={title} className="h-full rounded-[22px] border border-[var(--color-border)] bg-white p-6"><span className="head text-[42px] text-[var(--accent-strong)]">0{i + 1}</span><h3 className="head mt-3 text-[18px]">{title}</h3><p className="mt-1.5 text-sm text-[var(--color-ink-dim)]">{body}</p></div>)}</div>
        <p className="mt-8 text-[var(--color-ink-dim)]">Different industries require different campaign strategies. Before activating more advertising channels or increasing budgets, we identify the type of demand your business needs to capture.</p>
        <p className="mt-4 text-[var(--color-ink-dim)]">Google Ads location targeting is not perfect. We review location settings, exclusions, user-location reports and actual enquiry locations to understand if campaigns are reaching the markets your business can serve.</p>
      </Section>

      <Section>
        <SectionHeading align="left" eyebrow="Management scope" title="What Google Ads management includes" intro="Google Ads management must define what the agency is doing, what the client is responsible for, and how campaign success will be measured. The amount of work involved for Kitchener businesses will depend on whether the campaigns are supporting local leads, technical B2B sales, product demos or regional expansion." />
        <div className="mt-10 grid gap-6 md:grid-cols-2">{scope.map(([title, body], i) => <div key={title} className="rounded-[22px] border border-[var(--color-border)] p-6"><h3 className="head text-xl">0{i + 1}. {title}</h3><p className="mt-3 text-[var(--color-ink-dim)]">{body}</p></div>)}</div>
      </Section>

      <Section id="results">
        <SectionHeading align="left" eyebrow="Results" title="Measure qualified opportunities" intro="For businesses with longer sales cycles, a low cost per lead does not automatically mean a successful campaign." />
        <p className="mt-6 text-[var(--color-ink-dim)]">We look at the evidence behind each conversion to understand whether advertising is attracting the right customers and supporting your sales pipeline.</p>
        <ul className="mt-8 space-y-4">{[
          "Are your campaigns attracting people searching for the products, technical solutions and services your business actually provides?",
          "Which enquiries become relevant conversations, qualified demo requests, quote opportunities or sales-accepted leads?",
          "Where data is available, which campaigns and search themes contribute to opportunities that progress through the sales process?",
          "Are Kitchener, Waterloo, Cambridge and other target markets producing enquiries that align with your business coverage and customer acquisition goals?",
        ].map((item) => <li key={item} className="flex gap-3"><Check size={18} className="mt-1 shrink-0 text-[var(--accent-strong)]" />{item}</li>)}</ul>
        <p className="mt-8 text-[var(--color-ink-dim)]">Our focus is to make advertising performance understandable enough to support better decisions about budgets, campaigns and future growth.</p>
      </Section>

      <Section tone="cream">
        <SectionHeading align="left" eyebrow="Related channels" title="Connect search with the wider customer journey" intro="Google Ads is great at capturing existing search demand, especially when businesses and decision makers are actively looking for products, suppliers and services. But customers don’t always find a business through search. Technology companies, manufacturers and B2B service providers may utilise various channels to support various stages in customer acquisition." />
        <ul className="mt-8 space-y-4">
          <li><Link href="/services/google-ads" className="font-semibold">Google Ads:</Link> Capture existing searches from people actively evaluating products, solutions and service providers.</li>
          <li><Link href="/kitchener/meta-ads" className="font-semibold">Meta Ads:</Link> Build awareness, reach relevant audiences and generate demand for products or services that potential customers may not be actively searching for.</li>
          <li><Link href="/kitchener/seo" className="font-semibold">SEO:</Link> Build organic visibility for technical questions, product research, industry-specific searches and longer-term discovery.</li>
        </ul>
        <p className="mt-7">Explore <Link href="/services/google-ads" className="font-semibold underline">PPC Guru&apos;s Canada-wide Google Ads management service</Link> for a broader overview of our paid search capabilities.</p>
        <p className="mt-3">Compare <Link href="/kitchener/meta-ads" className="font-semibold underline">Kitchener Meta Ads</Link> when your objective is audience discovery and demand generation, or <Link href="/kitchener/seo" className="font-semibold underline">Kitchener SEO</Link> when the priority is sustained organic visibility.</p>
      </Section>

      <Section className="bg-[var(--color-base-2)]">
        <SectionHeading align="left" eyebrow="Nearby" title="Google Ads in other Ontario cities" intro="Looking to reach customers outside Kitchener? Explore our Google Ads services in other Ontario markets:" />
        <div className="mt-8 flex flex-wrap gap-3">{["Toronto", "Mississauga", "Brampton"].map((name) => <Link key={name} href={`/${name.toLowerCase()}/google-ads`} className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-2.5 text-sm hover:border-[var(--accent)]">{name} Google Ads →</Link>)}</div>
      </Section>

      <LeadBand
        source="location:kitchener/google-ads"
        title="Request a Kitchener Google Ads review"
        blurb="Are your campaigns actually generating leads or are you simply burning cash on searches that rarely translate into meaningful sales conversations? With PPC Guru, we can audit your Google Ads account, keyword targeting, conversion tracking, landing pages and regional campaign structure to identify opportunities for improvement."
        points={auditPoints}
        ctaLabel="Get My Free Audit"
      />
      <div className="container-page py-6 text-center text-sm text-[var(--color-ink-dim)]">
        <p>You&apos;ll receive practical recommendations to help you understand what needs attention before investing more in advertising.</p>
        <p className="mt-2">Tell us about your business, current campaigns and the results you want to improve. Our team will review your request and respond with the next steps.</p>
        <p className="mt-2">No obligation · No long-term contracts · You retain ownership of your advertising account.</p>
      </div>
      <FaqAccordion faqs={faqs} title="Google Ads in Kitchener — questions" emitSchema={false} />
      <section className="bg-[var(--color-lime)] px-5 py-20 text-center">
        <div className="mx-auto max-w-3xl">
          <h2 className="head text-[clamp(2.4rem,5vw,4rem)]">Review your Kitchener Google Ads priorities</h2>
          <p className="mt-6 text-lg">Your Google Ads campaigns should do more than generate website traffic. They should help your business connect with relevant buyers, create qualified sales conversations and build a measurable pipeline of opportunities.</p>
          <p className="mt-4 text-lg">PPC Guru helps Kitchener businesses plan, manage and optimise Google Ads campaigns around commercial search intent, lead quality and business outcomes.</p>
          <Button href="#lead-band" className="mt-8">Review Your Kitchener Google Ads Priorities <ArrowRight size={18} /></Button>
          <p className="mono mt-7 text-xs">No long-term contracts · Transparent account ownership · Performance-focused management</p>
        </div>
      </section>
    </div>
  );
}
