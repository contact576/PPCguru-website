import type { Metadata } from "next";
import AdsAudit from "./AdsAudit";
import { angles, focusFor } from "./offer";
import "./review.css";

type Props = { searchParams: Promise<{ focus?: string | string[] }> };
export async function generateMetadata({searchParams}:Props):Promise<Metadata> {
  const a = angles[focusFor((await searchParams).focus)];
  const title = a.first + " " + a.accent + a.end + " | PPC Guru";
  const description = "Get a free Google or Meta Ads audit for your GTA business. Find out why leads go quiet, where ad spend is wasted and what to change first.";
  return { title: { absolute: title }, description, robots: { index:false, follow:false }, alternates:{canonical:"/ads-audit"}, openGraph:{ title, description, url:"/ads-audit", type:"website" } };
}
export default async function Page({searchParams}:Props) {
  return <AdsAudit key={focusFor((await searchParams).focus)} focus={focusFor((await searchParams).focus)} />;
}
