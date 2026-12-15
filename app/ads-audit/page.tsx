import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/json-ld";
import { siteConfig } from "@/lib/site-config";
import AdsAudit from "./AdsAudit";
import { angles, focusFor, type Focus } from "./offer";
import "./review.css";

type Props = { searchParams: Promise<{ focus?: string | string[] }> };

const descriptions: Record<Focus, string> = {
  google: "A PPC Guru specialist reviews your Google Ads account for free. Get written recommendations on search terms, service areas and call tracking.",
  agency: "Choosing a Google Ads agency in the GTA? Get a free campaign review from a PPC Guru specialist and a written plan showing what to keep or change.",
  meta: "Request a free Meta Ads audit from PPC Guru. We review your Facebook and Instagram campaigns, lead forms and follow-up.",
  waste: "Find out where your Google Ads budget goes. PPC Guru reviews search terms and conversion tracking in a free account audit.",
};

function offerPath(focus: Focus) {
  return focus === "agency" ? "/ads-audit?focus=agency" : "/ads-audit";
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const focus = focusFor((await searchParams).focus);
  const angle = angles[focus];
  const title = angle.first + " " + angle.accent + angle.end + " | PPC Guru";
  const description = descriptions[focus];

  return {
    title: { absolute: title },
    description,
    robots: { index: false, follow: false },
    alternates: { canonical: offerPath(focus) },
    openGraph: { title, description, url: offerPath(focus), type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function Page({ searchParams }: Props) {
  const focus = focusFor((await searchParams).focus);
  const url = new URL(offerPath(focus), siteConfig.url).href;
  return (
    <>
      {(focus === "google" || focus === "agency") && (
        <JsonLd data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: "Free Google Ads account audit",
          serviceType: "Google Ads campaign review",
          description: descriptions[focus],
          url,
          provider: { "@id": siteConfig.url + "/#organization" },
          areaServed: "Greater Toronto Area, Ontario",
          offers: { "@type": "Offer", price: "0", priceCurrency: "CAD", url },
        }} />
      )}
      <AdsAudit key={focus} focus={focus} />
    </>
  );
}
