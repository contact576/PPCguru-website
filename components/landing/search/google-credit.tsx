import { ArrowUpRight, ChevronDown, Ticket } from "lucide-react";
import styles from "./search.module.css";

// Google Partners → Promotional offers, Canadian billing, checked 14 Dec 2026.
// Per eligible account. Review actual inventory, currency and terms before redemption.
const offers = [
  { spend: 520, credit: 520 },
  { spend: 700, credit: 640 },
  { spend: 1350, credit: 925 },
  { spend: 2800, credit: 1650 },
  { spend: 3900, credit: 2200 },
  { spend: 7200, credit: 3600 },
  { spend: 8500, credit: 4000 },
] as const;

const top = offers[offers.length - 1];
const first = offers[0];
const cad = (n: number) => "CA$" + n.toLocaleString("en-CA");
const terms = "https://www.google.com/intl/en_ca/ads/coupons/terms/";
const rules = "https://support.google.com/google-ads/answer/15329625?hl=en";

export function GoogleCreditOffers() {
  return (
    <details id="google-ads-credit" className={styles.credit}>
      <summary>
        <span className={styles.creditLabel}><Ticket size={17} aria-hidden />Eligible new Canadian advertisers</span>
        <strong>Up to <span>{cad(top.credit)}</span> in Google Ads credit</strong>
        <span className={styles.creditSpend}>The top offer requires {cad(top.spend)} in qualifying ad spend within 60 days of redemption.</span>
        <span className={styles.creditToggle}>
          <span>Compare all {offers.length} offers</span><span>Hide offers</span>
          <ChevronDown size={16} aria-hidden />
        </span>
      </summary>
      <div className={styles.creditBody}>
        <p>Start with the budget you already have in mind. We’ll check which offer fits your launch.</p>
        <table aria-label="Google Ads credit examples for eligible new Canadian advertisers">
          <thead>
            <tr><th scope="col">Ad spend in 60 days</th><th scope="col">Potential credit</th></tr>
          </thead>
          <tbody>{offers.map(({ spend, credit }) => (
            <tr key={spend}><td>{cad(spend)}</td><td>{cad(credit)}</td></tr>
          ))}</tbody>
        </table>
        <p><b>Ask before you open an account.</b> As a Google Partner, we have 20 days from account creation to redeem one available offer for an eligible new advertiser.</p>
        <p>Google checks eligibility after you meet the spend requirement. Credit covers future Google Ads costs only. Requesting a plan doesn’t reserve an offer.</p>
        <div className={styles.creditLinks}>
          <a href={rules} target="_blank" rel="noopener noreferrer">Eligibility rules</a>
          <a href={terms} target="_blank" rel="noopener noreferrer">Canadian terms</a>
        </div>
        <button type="button" className={styles.primary} data-offer="launch" data-track="search-google-credit-launch">
          Get my free launch plan <ArrowUpRight size={18} aria-hidden />
        </button>
      </div>
    </details>
  );
}

export function GoogleLaunchNote() {
  return (
    <div className={styles.creditNote}>
      <strong>We’ll check if you qualify for ad credit.</strong>
      <p>Eligible new Canadian advertisers could earn {cad(first.credit)} after {cad(first.spend)} in ad spend, or up to {cad(top.credit)} after {cad(top.spend)}. Spend within 60 days of redemption.</p>
      <p>We must redeem an available offer within 20 days of account creation. <a href={terms} target="_blank" rel="noopener noreferrer">Google’s terms apply</a>.</p>
    </div>
  );
}
