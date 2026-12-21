import Link from "next/link";
import { ArrowRight, Search, MousePointerClick, Target, Check } from "lucide-react";
import type { Service } from "@/lib/data/services";
import { Section, SectionHeading } from "@/components/ui/section";
import { Reveal } from "@/components/ui/reveal";
import { Button } from "@/components/ui/button";
import { Magnetic } from "@/components/ui/interactive";
import { AuditChecklist, AiAutomation, OptimizationCadence, Timeline30Day, ToolStack } from "@/components/sections/service-deep";
import { DashboardMock } from "@/components/illustrations/dashboard-mock";
import { ServiceProof } from "@/components/sections/service-proof";
import { EstimateBand } from "@/components/sections/estimate-band";
import { LeadBand } from "@/components/sections/lead-band";
import { FaqAccordion } from "@/components/sections/faq-accordion";
import { CtaBlock } from "@/components/sections/cta-block";
import { accentVarsFor } from "@/lib/data/themes";
import { TrustBadgeBar, ServiceIntro, ServiceStatBand, ComparisonTable } from "@/components/sections/service-aeo";
import { getServiceContent } from "@/lib/data/service-content";
import { ServiceIndustryAccordion } from "@/components/sections/service-industry-accordion";
import { industriesForService, getServiceIndustryAngle, serviceIndustryLabel } from "@/lib/data/service-industry";
import { HeroOffer } from "@/components/shared/hero-offer";
import { LeadCtaButton } from "@/components/shared/lead-cta";
import { getServiceOffer, genericOffer } from "@/lib/data/service-offers";
import { StatCounter } from "@/components/ui/stat-counter";

const ACCENT = "#2f6db0";
const INK = "#14170e";

const ANATOMY = [
  { icon: Search, title: "High Intent Search Campaigns", body: "We use keywords, match types and negative keywords that matter, to get to the potential customers with relevant services, products and locations." },
  { icon: Target, title: "Bidding Based on Conversion", body: "We optimize for measurable goals in the form of qualified leads, booked appointments and customer acquisition." },
  { icon: MousePointerClick, title: "Landing Pages & Conversion Tracking", body: "We optimize for landing page relevance and use GA4, Google Tag Manager and Google Ads conversion tracking to measure campaign performance." },
];

/** BESPOKE flagship layout for the Google Ads service — an "anatomy of a rebuilt
 *  account", audit-first design distinct from the generic service template. */
export function GoogleAdsFlagship({ service }: { service: Service }) {
  const content = getServiceContent("google-ads");
  const offer = getServiceOffer("google-ads") ?? genericOffer;
  const siRows = industriesForService("google-ads").flatMap((iSlug) => {
    const a = getServiceIndustryAngle("google-ads", iSlug);
    return a ? [{ industrySlug: iSlug, label: serviceIndustryLabel("google-ads", iSlug), href: `/services/google-ads/${iSlug}`, angle: a }] : [];
  });
  return (
    <div style={accentVarsFor(ACCENT)}>
      <section className="relative overflow-hidden border-b border-[var(--color-border)] pt-24 pb-10 md:pt-28 md:pb-14" style={{ background: `color-mix(in srgb, ${ACCENT} 8%, var(--color-base))` }}>
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[3px]" style={{ background: ACCENT }} />
        <div className="pointer-events-none absolute -right-32 -top-24 h-[440px] w-[440px] rounded-full" style={{ background: `radial-gradient(circle, color-mix(in srgb, ${ACCENT} 22%, transparent), transparent 65%)` }} />
        <div className="container-page relative grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-sm text-[var(--color-ink-faint)]">
              <Link href="/" className="hover:text-[var(--color-ink)]">Home</Link><span>/</span>
              <Link href="/services" className="hover:text-[var(--color-ink)]">Services</Link><span>/</span>
              <span className="text-[var(--color-ink-dim)]">Google Ads</span>
            </nav>
            <span className="mono inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-[11px] font-bold uppercase tracking-[.1em]" style={{ color: ACCENT, border: `1px solid color-mix(in srgb, ${ACCENT} 40%, transparent)` }}>
              <Search size={13} /> Google Ads management
            </span>
            <h1 className="head mt-5 text-[clamp(2.6rem,5.6vw,4.6rem)]">Google Ads Management for <span style={{ color: ACCENT }}>Canadian Service Businesses</span></h1>
            <div className="mt-6 max-w-xl space-y-4 text-lg text-[var(--color-ink-dim)]">
              <p><strong>Turn high-intent Google searches into qualified enquiries and booked jobs.</strong></p>
              <p>PPC Guru is a <strong>Google Ads agency in Canada</strong> that helps businesses attract high-intent customers, generate qualified inquiries and achieve measurable results. Our <strong>Google Ads management services</strong> include campaign strategy, keyword research, Search, Performance Max and Shopping campaigns, conversion tracking and ongoing optimization, all customized to your services, target market, budget and customer acquisition goals.</p>
            </div>
            <HeroOffer className="mt-7 max-w-xl" badge="Free website audit" line="Switching agencies? Get a free website and Google Ads audit — no contract, no setup fee, no obligation." credit />
            <div className="mt-7 flex flex-wrap gap-3">
              <Magnetic>
                <LeadCtaButton label={<>Get my free audit <ArrowRight size={18} /></>} source="offer:google-ads:flagship-hero" title={offer.popupTitle} blurb={offer.popupBody} submitLabel={offer.ctaLabel} className="inline-flex items-center justify-center gap-2 rounded-[14px] px-6 py-3.5 text-[15px] font-bold text-white" style={{ background: ACCENT }} />
              </Magnetic>
              <Button href="#estimate" variant="outline">Estimate your results</Button>
            </div>
            <div className="mt-9 grid grid-cols-3 gap-3 max-w-md">
              {service.proofStats.map((s) => (
                <div key={s.label}><div className="head text-[clamp(1.4rem,3vw,1.9rem)]" style={{ color: INK }}><StatCounter value={s.value} /></div><div className="mono mt-1 text-[9.5px] uppercase leading-tight tracking-[.04em] text-[var(--color-ink-dim)]">{s.label}</div></div>
              ))}
            </div>
          </div>
          <Reveal className="relative">{service.dashboardMock ? <DashboardMock data={service.dashboardMock} /> : null}</Reveal>
        </div>
      </section>

      <TrustBadgeBar />
      {content?.definition && <ServiceIntro name="Google Ads management" definition={content.definition} heading={content.definitionHeading} link={content.definitionLink} emphasis={content.definitionEmphasis} />}
      <ServiceStatBand slug="google-ads" />

      {/* Revenue calculator — high on the page (strongest hook) */}
      <EstimateBand platform="google-search" title={<>See how much revenue <span style={{ color: ACCENT }}>Google Ads</span> could make you</>} intro="Pick your industry and monthly budget — we'll model the leads, booked calls and revenue your Google Ads could produce, using real benchmarks and your average ticket." />

      {/* Anatomy of a rebuilt account (bespoke) */}
      <Section>
        <SectionHeading align="left" eyebrow="What we build" title={<>The anatomy of a <span style={{ color: ACCENT }}>rebuilt account</span></>} intro="Most accounts we inherit waste 20–40% of spend on the wrong searches, weak bidding and broken tracking. Here's the structure we rebuild toward." />
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {ANATOMY.map((a, i) => {
            const Icon = a.icon;
            return (
              <Reveal key={a.title} delay={i * 0.05}>
                <div className="h-full rounded-[22px] border border-[#dddbc9] bg-white p-7">
                  <span className="flex h-12 w-12 items-center justify-center rounded-[14px]" style={{ background: ACCENT, color: "#fff" }}><Icon size={21} /></span>
                  <h3 className="head mt-4 text-[18px]">{a.title}</h3>
                  <p className="mt-2 text-sm text-[var(--color-ink-dim)]">{a.body}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </Section>

      {service.auditChecklist && <AuditChecklist serviceName={service.name} groups={service.auditChecklist} intro={<><span>We begin each Google Ads management engagement by evaluating your present account, website, conversion tracking, and business goals.</span><span className="mt-4 block">We identify where campaigns may be losing money, attracting irrelevant traffic or failing to measure valuable customer actions before we increase budgets or change bidding strategies.</span></>} />}
      {service.aiAutomation && <AiAutomation items={service.aiAutomation} />}
      {service.optimizationCadence && <OptimizationCadence cadence={service.optimizationCadence} />}
      {service.first30Days && <Timeline30Day items={service.first30Days} intro="The first month focuses on measurement, wasted-spend checks, campaign structure, and a clear plan for the next 90 days. The sequence depends on your account’s starting condition and the data available." />}
      {service.toolStack && <ToolStack groups={service.toolStack} />}

      <ServiceProof serviceName={service.name} proofStats={service.proofStats} caseStudySlugs={service.caseStudySlugs} />
      <LeadBand source="flagship:google-ads" title="Get a free Google Ads audit" />
      {siRows.length > 0 && (
        <Section>
          <SectionHeading align="left" eyebrow="Industry playbooks" title={<>Google Ads for <span style={{ color: ACCENT }}>your industry</span></>} intro="Tap an industry to see how we run Google Ads for it — what good looks like, best practices, typical benchmarks and what to expect." />
          <ServiceIndustryAccordion rows={siRows} />
        </Section>
      )}
      {content?.comparison && <ComparisonTable rows={content.comparison} serviceName="Google Ads management" />}
      <FaqAccordion faqs={content?.faqs ?? service.faqs} title="Google Ads Management — questions" emitSchema={false} />
      <CtaBlock />
    </div>
  );
}

