import type { Metadata } from "next";
import { SearchLanding } from "@/components/landing/search/search-landing";

const title = "Meta Ads Management in Canada | Free Audit or Launch Plan";
const description = "Get a free audit of your Facebook and Instagram ads or a tailored Meta Ads launch plan. Compare creative ideas, lead forms, ad spend and management fees.";
const path = "/meta-ads-management-canada";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: path },
  robots: { index: false, follow: false },
  openGraph: { title, description, url: path, type: "website" },
  twitter: { card: "summary", title, description },
};

export default function MetaAdsManagementCanada() {
  return <SearchLanding platform="meta" />;
}
