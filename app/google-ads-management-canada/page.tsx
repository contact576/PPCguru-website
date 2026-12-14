import type { Metadata } from "next";
import { SearchLanding } from "@/components/landing/search/search-landing";

const title = "Google Ads Management in Canada | Free Audit or Launch Plan";
const description = "Get a free Google Ads account audit or a tailored launch plan for your business. Review search terms, ad spend and how your team tracks enquiries.";
const path = "/google-ads-management-canada";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: path },
  robots: { index: false, follow: false },
  openGraph: { title, description, url: path, type: "website" },
  twitter: { card: "summary", title, description },
};

export default function GoogleAdsManagementCanada() {
  return <SearchLanding platform="google" />;
}
