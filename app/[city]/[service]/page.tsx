import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Check, ArrowRight, MapPin } from "lucide-react";
import { allLocationParams, getCity, getLocationService, cities, locationServices } from "@/lib/data/locations";
import { getService } from "@/lib/data/services";
import { getLocationServiceContent } from "@/lib/data/location-service-content";
import { getLocationParentLink } from "@/lib/data/location-parent-links";
import { CityServiceArt } from "@/components/illustrations/hero-art";
import { Section, SectionHeading } from "@/components/ui/section";
import { PageHero } from "@/components/shared/page-hero";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { Magnetic, SpotlightCard } from "@/components/ui/interactive";
import { FaqAccordion } from "@/components/sections/faq-accordion";
import { ServiceProof } from "@/components/sections/service-proof";
import { LeadBand } from "@/components/sections/lead-band";
import { CtaBlock } from "@/components/sections/cta-block";
import { TrustBadgeBar, ServiceIntro } from "@/components/sections/service-aeo";
import { getAccent, accentVars } from "@/lib/data/themes";
import { JsonLd } from "@/components/seo/json-ld";
import { buildMetadata, locationAreaServedSchema, servicePageGraphSchema } from "@/lib/seo";
import { withMetaOverride } from "@/lib/page-meta";
import { siteConfig } from "@/lib/site-config";
import { InlineLinkText } from "@/components/shared/inline-link-text";

// Only render the city×service combos we define; everything else 404s.
export const dynamicParams = false;

export function generateStaticParams() {
  return allLocationParams();
}

export async function generateMetadata({ params }: { params: Promise<{ city: string; service: string }> }): Promise<Metadata> {
  const { city, service } = await params;
  const c = getCity(city);
  const s = getLocationService(service);
  if (!c || !s) return {};
  const localContent = getLocationServiceContent(city, service);
  const metadata = await withMetaOverride(buildMetadata({
    title: localContent?.metaTitle ?? `${s.name} in ${c.name}, ${c.region}`,
    description:
      localContent?.metaDescription ??
      `${siteConfig.name} is a Google Partner & Meta Business Partner agency helping ${c.name} service businesses ${s.verb} that turn into booked jobs. Get a free audit.`,
    path: `/${city}/${service}`,
    keywords: [`${s.name} ${c.name}`, `${c.name} ${service}`, `digital marketing ${c.name}`, ...(localContent?.metaKeywords ?? [])],
  }), `/${city}/${service}`);
  if (city === "toronto" && service === "google-ads") {
    const title = "Google Ads Agency Toronto | Google Ads Management | PPC Guru";
    const description = "Looking for a Google Ads agency in Toronto? PPC Guru manages local Google Ads campaigns to attract qualified leads, reduce wasted spend and generate more booked jobs.";
    return {
      ...metadata,
      title: { absolute: title },
      description,
      keywords: ["Google Ads Management Toronto", "Google Ads Services Toronto", "Google PPC Management Toronto", "PPC Agency Toronto", "Google Ads Consultant Toronto"],
      openGraph: { ...metadata.openGraph, title, description },
      twitter: { ...metadata.twitter, title, description },
    };
  }
  if (city === "vaughan" && service === "google-ads") {
    const title = "Google Ads Agency Vaughan | Google Ads Management | PPC Guru";
    const description = "Looking for a Google Ads agency in Vaughan? PPC Guru manages Google Ads campaigns to attract local customers, generate qualified leads and reduce wasted ad spend.";
    return {
      ...metadata,
      title: { absolute: title },
      description,
      keywords: ["Google Ads Agency Vaughan", "Google Ads Management Vaughan", "Google Ads Services Vaughan", "PPC Agency Vaughan", "Google Ads Company Vaughan"],
      openGraph: { ...metadata.openGraph, title, description },
      twitter: { ...metadata.twitter, title, description },
    };
  }
  if (city === "toronto" && service === "seo") {
    const title = "SEO Agency Toronto | SEO Services & Local SEO | PPC Guru";
    const description = "Looking for an SEO agency in Toronto? PPC Guru helps businesses improve Google visibility, attract qualified organic traffic and generate more enquiries through SEO and local search.";
    return {
      ...metadata,
      title: { absolute: title },
      description,
      keywords: ["SEO Services Toronto", "Toronto SEO Company", "Local SEO Toronto", "SEO Consultant Toronto", "SEO Optimization Toronto", "SEO Agency Toronto"],
      openGraph: { ...metadata.openGraph, title, description },
      twitter: { ...metadata.twitter, title, description },
    };
  }
  if (city === "vaughan" && service === "seo") {
    const title = "SEO Agency Vaughan | Local SEO Services | PPC Guru";
    const description = "Looking for SEO services in Vaughan? PPC Guru helps local businesses improve Google rankings, Google Maps visibility and qualified organic enquiries. Get a free SEO audit.";
    return {
      ...metadata,
      title: { absolute: title },
      description,
      keywords: ["SEO Services Vaughan", "SEO Company Vaughan", "SEO Consultant Vaughan", "Local SEO Vaughan", "Vaughan SEO Services", "SEO Expert Vaughan", "SEO Optimization Vaughan", "SEO Management Vaughan", "SEO Marketing Vaughan"],
      openGraph: { ...metadata.openGraph, title, description },
      twitter: { ...metadata.twitter, title, description },
    };
  }
  return metadata;
}

export default async function LocationServicePage({ params }: { params: Promise<{ city: string; service: string }> }) {
  const { city, service } = await params;
  const c = getCity(city);
  const s = getLocationService(service);
  const fullService = getService(service);
  if (!c || !s || !fullService) notFound();
  const localContent = getLocationServiceContent(city, service);
  const parentLink = getLocationParentLink(city, service);

  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Locations", path: "/locations" },
    { name: `${s.name} in ${c.name}`, path: `/${city}/${service}` },
  ];

  const cityDef =
    localContent?.definition ??
    `${s.name} in ${c.name} means running ${s.name.toLowerCase()} campaigns built specifically for the ${c.name}, ${c.region} market. ${siteConfig.name} is a Google Partner and Meta Business Partner serving ${c.name} service businesses across ${c.region} and Canada — engineering ${s.name.toLowerCase()} around booked jobs and local demand, not clicks.`;
  const cityDefHeading = localContent?.definitionHeading ?? `What is ${s.name} in ${c.name}?`;
  const pageFaqs = localContent?.faqs ?? fullService.faqs;
  const localSchema = servicePageGraphSchema({
    name: `${s.name} in ${c.name}`,
    description: cityDef,
    path: `/${city}/${service}`,
    faqs: pageFaqs,
    crumbs,
    areaServed: locationAreaServedSchema(c),
    serviceType:
      service === "google-ads"
        ? ["Google Ads management", "Pay-per-click advertising management", "Google Search Ads", "Performance Max management"]
        : [s.name],
    relatedServicePath: `/services/${service}`,
  });

  const otherCities = localContent?.nearbyCities
    ? localContent.nearbyCities.map((slug) => getCity(slug)).filter((x): x is NonNullable<typeof x> => Boolean(x))
    : cities.filter((x) => x.slug !== city).slice(0, 6);

  return (
    <div style={accentVars(service)}>
      <JsonLd data={localSchema} />

      <PageHero
        eyebrow={`${c.name}, ${c.region}`}
        title={localContent?.heroTitle ?? <>{city === "vaughan" && service === "google-ads" ? "Google Ads Agency" : s.name} in <span className="text-gradient">{c.name}</span></>}
        intro={city === "vaughan" && service === "seo" && localContent?.heroIntro ? localContent.heroIntro.split(/\n\n+/).map((paragraph, index) => <span key={paragraph} className={index ? "mt-4 block" : undefined}>{index === 0 ? <strong>{paragraph}</strong> : paragraph}</span>) : city === "toronto" && service === "seo" && localContent?.heroIntro ? localContent.heroIntro.split(/\n\n+/).map((paragraph, index) => <span key={paragraph} className={index ? "mt-4 block" : undefined}>{index === 0 ? <>{paragraph.split("SEO agency in Toronto")[0]}<strong>SEO agency in Toronto</strong>{paragraph.split("SEO agency in Toronto")[1]}</> : paragraph}</span>) : localContent?.heroIntro ?? `We help ${c.name} service businesses ${s.verb} that turn into qualified leads and booked jobs. ${c.context}`}
        breadcrumbs={crumbs}
        accent={getAccent(service)}
        art={<CityServiceArt icon={fullService.icon} city={c.name} accent={getAccent(service)} />}
      >
        <Magnetic>
          <Button href="/contact" size="lg" className="bg-[var(--accent)] text-white hover:bg-[var(--accent-strong)]">{localContent?.heroCtaLabel ?? `Get a free ${c.name} audit`} <ArrowRight size={18} /></Button>
        </Magnetic>
      </PageHero>

      <TrustBadgeBar />
      <ServiceIntro name={`${s.name} in ${c.name}`} definition={cityDef} heading={cityDefHeading} />

      <Section>
        <div className="grid gap-10 lg:grid-cols-[1.5fr_1fr]">
          <div>
            <SectionHeading align="left" eyebrow="Why local matters" title={`${s.name} built for the ${c.name} market`} />
            {localContent ? (
              <p className="mt-6 text-[var(--color-ink-dim)]">
                <InlineLinkText text={localContent.whyLocal} link={localContent.whyLocalLink} />
                {parentLink ? <>{" "}<InlineLinkText text={parentLink.sentence} link={parentLink} /></> : null}
              </p>
            ) : (
              <>
                <p className="mt-6 text-[var(--color-ink-dim)]">{c.context}</p>
                <p className="mt-4 text-[var(--color-ink-dim)]">
                  As a Google Partner and Meta Business Partner, {siteConfig.name} pairs national-grade
                  expertise with on-the-ground knowledge of {c.name} and the wider {c.region} market. We
                  build campaigns around your most profitable services and the neighbourhoods that matter —
                  from {c.neighbourhoods.slice(0, 3).join(", ")} to {c.neighbourhoods[c.neighbourhoods.length - 1]}.
                </p>
              </>
            )}
            <div className="mt-7 rounded-[18px] border border-[var(--accent-line)] bg-[var(--accent-soft)] p-5">
              <div className="mono text-[11px] font-bold uppercase tracking-[.1em] text-[var(--accent-strong)]">In {c.name}, we focus on</div>
              <ul className="mt-3 space-y-2.5">
                {(localContent?.localFocus ?? c.localFocus).map((f) => (
                  <li key={f} className="flex items-start gap-3 text-[15px] text-[var(--color-ink)]">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />{f}
                  </li>
                ))}
              </ul>
            </div>
            <ul className="mt-7 space-y-3">
              {(localContent?.localOutcomes ?? fullService.outcomes).map((o) => (
                <li key={o} className="flex items-center gap-3 text-[var(--color-ink)]">
                  <span className="flex h-6 w-6 items-center justify-center rounded-[7px] bg-[var(--accent)] text-white"><Check size={13} /></span>
                  {o}
                </li>
              ))}
            </ul>
            {!localContent?.whyLocalLink && !parentLink ? (
              <div className="mt-8">
                <Button href={`/services/${fullService.slug}`} variant="outline">
                  Full {fullService.name} details <ArrowRight size={16} />
                </Button>
              </div>
            ) : null}
          </div>

          <aside className="h-fit rounded-[22px] border border-[#dddbc9] bg-[#fbfaf2] p-6">
            <div className="flex items-center gap-2 text-sm font-semibold"><MapPin size={16} className="text-[var(--accent)]" /> Neighbourhoods we serve</div>
            <div className="mt-4 flex flex-wrap gap-2">
              {c.neighbourhoods.map((n) => (
                <span key={n} className="rounded-full border border-[var(--color-border)] px-3 py-1.5 text-xs text-[var(--color-ink-dim)]">{n}</span>
              ))}
            </div>
            {localContent?.serviceAreaNote ? <p className="mt-4 text-sm text-[var(--color-ink-dim)]">{localContent.serviceAreaNote}</p> : null}
            <div className="mt-6 border-t border-[var(--color-border)] pt-5 text-sm font-semibold">Other services in {c.name}</div>
            <div className="mt-3 flex flex-col gap-2">
              {locationServices.filter((x) => x.slug !== service).map((x) => (
                <Link key={x.slug} href={`/${city}/${x.slug}`} className="text-sm text-[var(--color-ink-dim)] hover:text-[var(--accent-strong)]">{x.name} →</Link>
              ))}
            </div>
          </aside>
        </div>
      </Section>

      {localContent?.additionalSections?.map((section) => (
        <Section key={section.heading}>
          <SectionHeading align="left" title={section.heading} />
          {section.intro ? <p className="mt-6 max-w-3xl text-[var(--color-ink-dim)]">{section.intro}</p> : null}
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {section.items.map((item) => (
              <div key={item.heading} className="rounded-[22px] border border-[var(--color-border)] bg-white p-6">
                <h3 className="head text-[20px]">{item.href ? <Link href={item.href} className="hover:text-[var(--accent-strong)]">{item.heading} →</Link> : item.heading}</h3>
                <p className="mt-3 text-sm leading-7 text-[var(--color-ink-dim)]">{item.body}</p>
                {item.points ? <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-[var(--color-ink-dim)]">{item.points.map((point) => <li key={point}>{point}</li>)}</ul> : null}
              </div>
            ))}
          </div>
          {section.outro ? <p className="mt-6 max-w-3xl text-[var(--color-ink-dim)]">{section.outro}</p> : null}
        </Section>
      ))}

      {/* How we run this service locally */}
      <Section tone="cream">
        <SectionHeading align="left" eyebrow="How we work" title={<>How we run <span className="text-gradient">{s.name.toLowerCase()}</span> in {c.name}</>} />
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {(localContent?.process ?? fullService.process).map((p, i) => (
            <Reveal key={p.step} delay={(i % 4) * 0.05}>
              <SpotlightCard className="h-full rounded-[22px] border border-[var(--color-border)] bg-white p-6">
                <span className="head text-[42px]" style={{ color: "color-mix(in srgb, var(--accent) 38%, transparent)" }}>{p.step}</span>
                <h3 className="head mt-3 text-[18px]">{p.title}</h3>
                <p className="mt-1.5 text-sm text-[var(--color-ink-dim)]">{p.body}</p>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* Local proof — representative results for this service */}
      <ServiceProof serviceName={fullService.name} proofStats={fullService.proofStats} caseStudySlugs={fullService.caseStudySlugs} />
      <div className="container-page -mt-10 md:-mt-14">
        <p className="text-center text-xs text-[var(--color-ink-faint)]">Figures are representative of results across our client base — not specific to {c.name}. Actual results vary by market, budget, tracking and offer.</p>
      </div>

      <Section className="bg-[var(--color-base-2)]">
        <SectionHeading align="left" eyebrow="Nearby" title={`${s.name} in other ${c.region} cities`} />
        {localContent?.nearbyIntro ? <div className="mt-6 max-w-3xl space-y-4 text-[var(--color-ink-dim)]">{localContent.nearbyIntro.split(/\n\n+/).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div> : null}
        <div className="mt-8 flex flex-wrap gap-3">
          {otherCities.map((x) => (
            <Link key={x.slug} href={`/${x.slug}/${service}`} className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-2.5 text-sm transition-colors hover:border-[var(--accent)] hover:text-[var(--accent-strong)]">
              {x.name}
            </Link>
          ))}
        </div>
        {localContent?.nearbyOutro ? <p className="mt-6 max-w-3xl text-[var(--color-ink-dim)]">{localContent.nearbyOutro}</p> : null}
      </Section>

      {city === "toronto" && service === "seo" ? (
        <Section>
          <SectionHeading align="left" title="Local SEO Toronto: Improve Your Visibility in Nearby Searches" />
          <div className="mt-6 max-w-3xl space-y-4 text-[var(--color-ink-dim)]">
            <p>If your business serves customers in Toronto, appearing in relevant local search results can help potential customers find your services when they need them.</p>
            <p>Our <strong>local SEO services in Toronto</strong> focus on improving your website&apos;s local relevance and your business&apos;s presence across Google&apos;s local search results.</p>
            <p>This can include:</p>
            <ul className="list-disc space-y-2 pl-6">
              <li>Google Business Profile review and optimization.</li>
              <li>Consistency in your business name, address, phone number and other information.</li>
              <li>Local keyword and competitor research.</li>
              <li>Service-area and location-page optimization.</li>
              <li>Local business and service-related content.</li>
              <li>Relevant local citations and directory opportunities.</li>
              <li>Review strategy recommendations.</li>
              <li>Local search performance monitoring.</li>
            </ul>
            <p>We assess the need for unique location pages with useful, area-specific service information rather than simply swapping neighborhood names. The goal is to help search engines understand where your business operates and help potential customers find relevant information.</p>
          </div>
        </Section>
      ) : null}

      <LeadBand source={`location:${city}/${service}`} title={localContent?.auditTitle ?? `Get a free ${c.name} audit`} blurb={localContent?.auditBlurb} points={localContent?.auditPoints} />

      {city === "vaughan" && service === "seo" ? (
        <Section>
          <div className="mx-auto max-w-4xl">
            <SectionHeading align="left" title="Why Choose PPC Guru as Your Vaughan SEO Agency?" />
            <div className="mt-6 space-y-5 text-[var(--color-ink-dim)]">
              <p>Choosing an SEO company involves more than comparing keyword promises. You need a team that understands your business, can explain what it does and build an SEO strategy around your commercial goals.</p>
              <p>PPC Guru combines SEO, paid advertising and conversion-focused marketing to help service businesses improve the way they attract and convert customers.</p>
              <p className="font-semibold text-[var(--color-ink)]">What you can expect from our approach:</p>
              <ul className="list-disc space-y-3 pl-6">
                <li><strong>Business-driven strategy:</strong> SEO priorities are aligned with your offerings, your audience and your growth goals.</li>
                <li><strong>Local search expertise:</strong> We consider Vaughan’s neighbourhoods, relevant service areas and local search competition.</li>
                <li><strong>Technical and content capability:</strong> We work on the foundations of the website and on the content that customers see.</li>
                <li><strong>Clear reporting:</strong> Insight into organic performance, work completed and priorities ahead.</li>
                <li><strong>Human-reviewed content:</strong> Research and AI-assisted workflows support production, with human review before publication.</li>
              </ul>
              <p>We want your SEO investment to build lasting search visibility and a stronger source of organic enquiries.</p>
            </div>
          </div>
        </Section>
      ) : null}

      <FaqAccordion faqs={pageFaqs} title={`${s.name} in ${c.name} — questions`} emitSchema={false} />
      <CtaBlock title={`Grow your ${c.name} business with ${s.name.toLowerCase()}`} intro={localContent?.ctaIntro} />
    </div>
  );
}

