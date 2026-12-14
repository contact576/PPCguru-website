"use client";
/* eslint-disable @next/next/no-img-element -- use the existing, redacted reports at their original aspect ratios */
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Maximize2, Pause, Play, X } from "lucide-react";
import { googleAdsReports, metaAdsReports } from "@/lib/data/landing-paid-ads-reports";
import { logoName } from "@/lib/data/landing-100-leads";

const logos = [
  "mr-lube.png", "boston-pizza.svg", "gcad-construction.png", "oxford-learning.svg",
  "century-21-canada.png", "best-western.svg", "a2z-comfort.png", "blockline-physiotherapy-wellness.png",
  "jk-appliance-repair-inc.webp", "palmdale-health-center.png", "rj-cad-solutions-inc.png", "rehab2go.png",
  "north-york-healthcare-associates.webp", "therapy-villa.png", "three-sisters-pharmacy.png",
  "xpertech.png", "apexshine-cleaning-inc.png", "true-life-wellness-and-physiotherapy.png",
  "westway-immigration.png", "xceed-homes.png", "ace-equity.png", "bombay-chaat-saskatoon.png",
  "vin-engineering-inc.png", "acure-security-solutions.jpg", "mdi-reno-and-construction-ltd.png",
];

function ClientLogos() {
  const [paused, setPaused] = useState(false);
  return <section className="lr-brands" aria-labelledby="client-heading">
    <div className="lr-brand-caption">
      <h2 id="client-heading">Brands we’ve worked with</h2>
      <button type="button" className="lr-round" aria-label={paused ? "Resume client logos" : "Pause client logos"}
        onClick={() => setPaused(!paused)}>
        {paused ? <Play size={15} fill="currentColor" aria-hidden/> : <Pause size={15} fill="currentColor" aria-hidden/>}
      </button>
    </div>
    <div className="lr-belt">
      <div className="lr-ribbon" data-paused={paused}>
        {[0, 1].map(copy => <ul className="lr-marks" key={copy} aria-hidden={copy === 1 || undefined}>
          {logos.map(file => <li key={file}>
            <img src={"/landing/logos/" + file} width="144" height="62" alt={copy ? "" : logoName(file)}
              fetchPriority="low" decoding="async" />
          </li>)}
        </ul>)}
      </div>
    </div>
  </section>;
}

// One original per industry, matching the selection on the search landing pages.
const reports = {
  google: googleAdsReports.filter(r => r.src.endsWith("-01.webp")),
  meta: metaAdsReports.filter(r => r.src.endsWith(r.client === "HVAC" ? "-02.webp" : "-01.webp")),
};
const networks = {google: "Google Ads", meta: "Meta Ads"};
type Network = keyof typeof networks;

export function CampaignEvidence({initial, onInspect}: {initial: Network; onInspect: (network: Network) => void}) {
  const [network, setNetwork] = useState(initial);
  const [opened, setOpened] = useState<number | null>(null);
  const sheet = useRef<HTMLDialogElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const data = reports[network];
  const report = opened === null ? null : data[opened];

  function step(direction: number) {
    const row = rail.current;
    if (!row || row.children.length < 2) return;
    const [a, b] = row.children;
    const stride = b.getBoundingClientRect().left - a.getBoundingClientRect().left;
    const max = row.scrollWidth - row.clientWidth;
    const index = direction === 1 ? Math.floor((row.scrollLeft + 1) / stride) : Math.ceil((row.scrollLeft - 1) / stride);
    const next = direction === 1 && row.scrollLeft >= max - 1 ? 0
      : direction === -1 && row.scrollLeft <= 1 ? max
      : (index + direction) * stride;
    row.scrollTo({left: next});
  }

  function advance(direction: number) {
    if (opened === null) return;
    setOpened((opened + direction + data.length) % data.length);
    if (sheet.current) sheet.current.scrollTop = 0;
  }

  return <>
    <ClientLogos/>
    <section className="lr-reports" id="reports" aria-labelledby="reports-title">
      <div className="lr-wrap">
        <p className="lr-label">Client campaigns</p>
        <h2 id="reports-title">See the <em>actual numbers.</em></h2>
        <div className="lr-filters">
          <div className="lr-networks" role="group" aria-label="Choose a platform">
            {(["google","meta"] as const).map(key =>
              <button type="button" key={key} aria-pressed={key === network} aria-controls="audit-reports"
                onClick={() => {setNetwork(key); rail.current?.scrollTo({left: 0, behavior: "instant"});}}>
                <img src={key === "google" ? "/platforms/google-ads.svg" : "/platforms/meta.svg"} width={20} height={20} alt=""/>
                {networks[key]}
              </button>)}
          </div>
          <div className="lr-report-nav">
            <button type="button" className="lr-round" aria-label="Previous dashboard" aria-controls="audit-reports" onClick={() => step(-1)}><ChevronLeft aria-hidden/></button>
            <button type="button" className="lr-round" aria-label="Next dashboard" aria-controls="audit-reports" onClick={() => step(1)}><ChevronRight aria-hidden/></button>
          </div>
        </div>
        <p className="lr-invite" aria-live="polite">Explore {data.length} {networks[network]} dashboards. Tap a report to enlarge it.</p>
        <div className="lr-gallery" id="audit-reports" ref={rail} role="region" aria-label={networks[network] + " client dashboards"}>
          {data.map((item, i) =>
            <button key={item.src} type="button" className="lr-report" aria-haspopup="dialog"
              aria-label={"Open " + item.client + " " + networks[network] + " dashboard"}
              onClick={() => {setOpened(i); sheet.current?.showModal(); if (sheet.current) sheet.current.scrollTop = 0; onInspect(network);}}>
              <span>{item.client}<Maximize2 size={16} aria-hidden/></span>
              <img src={item.src} width={item.width} height={item.height} alt={item.alt} loading="lazy" decoding="async"/>
            </button>)}
        </div>
        <p className="lr-caption">Each report covers its own date range. Calls and form submissions can count as conversions even when they don’t lead to a sale. Your results will vary.</p>
      </div>
      <dialog ref={sheet} aria-label="Client campaign report" className="lr-viewer"
        onClose={() => setOpened(null)}
        onClick={e => {if (e.target === e.currentTarget) sheet.current?.close();}}
        onKeyDown={e => {
          if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
            e.preventDefault();
            advance(e.key === "ArrowLeft" ? -1 : 1);
          }
        }}>
        <div className="lr-viewbar">
          <div aria-live="polite"><strong>{report?.client}</strong><span>{networks[network]} · {(opened ?? 0) + 1} / {data.length}</span></div>
          <button type="button" className="lr-round" aria-label="Previous report" onClick={() => advance(-1)}><ChevronLeft aria-hidden/></button>
          <button type="button" className="lr-round" aria-label="Next report" onClick={() => advance(1)}><ChevronRight aria-hidden/></button>
          <button type="button" className="lr-round" aria-label="Close report" onClick={() => sheet.current?.close()}><X aria-hidden/></button>
        </div>
        {report && <img key={report.src} src={report.src} width={report.width} height={report.height} alt={report.alt}/>}
      </dialog>
    </section>
  </>;
}
