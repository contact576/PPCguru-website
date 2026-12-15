import type { Metadata } from "next";
import AdsAudit from "./AdsAudit";
import { angles, focusFor, type Focus } from "./offer";
import "./review.css";

type Props = { searchParams: Promise<{ focus?: string | string[] }> };

const descriptions: Record<Focus, string> = {
  google: "Request a free Google Ads audit from PPC Guru. We review search terms, service areas and lead tracking for Toronto and GTA businesses.",
  agency: "Choosing a Google Ads agency in the GTA? PPC Guru reviews your existing account and explains what to keep and what to change before you sign.",
  meta: "Request a free Meta Ads audit from PPC Guru. We review your Facebook and Instagram campaigns, lead forms and follow-up.",
  waste: "Find out where your Google Ads budget goes. PPC Guru reviews search terms and conversion tracking in a free account audit.",
};

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const focus = focusFor((await searchParams).focus);
  const angle = angles[focus];
  const title = angle.first + " " + angle.accent + angle.end + " | PPC Guru";
  const description = descriptions[focus];

  return {
    title: { absolute: title },
    description,
    robots: { index: false, follow: false },
    alternates: { canonical: "/ads-audit" },
    openGraph: { title, description, url: "/ads-audit", type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function Page({ searchParams }: Props) {
  const focus = focusFor((await searchParams).focus);
  return <AdsAudit key={focus} focus={focus} />;
}
