import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isAuthed } from "@/lib/admin-auth";
import { getLandingLeads } from "@/lib/landing-leads";
import { getLeadOfferFunnel } from "@/lib/tracking";
import { LEAD_OFFER_FORM_STAGES } from "@/lib/lead-offer-funnel";
import { AdminShell } from "@/components/admin/admin-shell";
import { LandingLeadsView } from "@/components/admin/landing-leads-view";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Landing page leads", robots: { index: false, follow: false } };

/**
 * /admin/landing-leads — every submission from the /100-leads and
 * /seo-visibility funnels with the
 * landing-specific answers (service area, business type, budget tier,
 * attribution) and a follow-up status. The same leads also appear in
 * /admin/leads (the canonical mirror) tagged `landing · 100-leads`.
 */
export default async function AdminLandingLeadsPage() {
  if (!(await isAuthed())) redirect("/admin/login");
  const [{ rows, fallback }, funnel] = await Promise.all([getLandingLeads(), getLeadOfferFunnel()]);
  return (
    <AdminShell>
      <LeadOfferFunnel funnel={funnel} />
      <LandingLeadsView rows={rows} fallback={fallback} />
    </AdminShell>
  );
}

function LeadOfferFunnel({ funnel }: { funnel: Awaited<ReturnType<typeof getLeadOfferFunnel>> }) {
  const rows = funnel ? [["All ads", funnel.total] as const, ...funnel.byAd] : [];
  return (
    <section className="mb-6 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-4" aria-labelledby="lead-offer-funnel-heading">
      <h2 id="lead-offer-funnel-heading" className="text-lg font-semibold">100 Leads form · ChatGPT Ads</h2>
      <p className="mt-1 text-sm text-[var(--color-ink-dim)]">Tracked form attempts in the last 30 days. Drop-off is the share that did not reach the next stage.</p>
      {!funnel ? (
        <p className="mt-3 text-sm">Form tracking data is unavailable.</p>
      ) : !funnel.total.started ? (
        <p className="mt-3 text-sm">No tracked form attempts yet.</p>
      ) : (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border)]">
                {["Ad", "Form started", "Business completed", "Campaign completed", "Submitted"].map((label) => (
                  <th key={label} scope="col" className="px-3 py-2">{label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(([ad, counts]) => (
                <tr key={ad} className="border-b border-[var(--color-border)]">
                  <th scope="row" className="whitespace-nowrap px-3 py-2 font-medium">{ad}</th>
                  {LEAD_OFFER_FORM_STAGES.map((stage, index) => {
                    const previous = index > 0 ? counts[LEAD_OFFER_FORM_STAGES[index - 1]] : 0;
                    const dropOff = previous ? Math.round(100 * (previous - counts[stage]) / previous) : null;
                    return (
                      <td key={stage} className="whitespace-nowrap px-3 py-2 tabular-nums">
                        {counts[stage]}{dropOff !== null && <span className="block text-xs text-[var(--color-ink-dim)]">{dropOff}% drop-off</span>}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
