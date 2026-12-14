import { createHash } from "node:crypto";
import { supabaseAdmin, type LeadInput } from "@/lib/supabase";

/**
 * The existing leads.id primary key arbitrates concurrent workers. An API retry
 * can never replace an earlier row. A genuinely new browser event is a new
 * enquiry, even on the same contact. When sessionStorage is unavailable, bound
 * the fallback duplicate window to a 30-minute bucket.
 */
export async function reserveSearchReceipt(record: LeadInput, eventId?: string) {
  const db = supabaseAdmin();
  if (!db) return null;
  const key = eventId || "no-storage:" + Math.floor(Date.now() / 1_800_000);
  const bytes = createHash("sha256").update(JSON.stringify(["search-v1", key, record])).digest();
  bytes[6] = (bytes[6] & 0x0f) | 0x80;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = bytes.toString("hex");
  const id = [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20, 32)].join("-");
  try {
    const { data, error } = await db.from("leads")
      .upsert({ ...record, id }, { onConflict: "id", ignoreDuplicates: true })
      .select("id");
    if (error || !Array.isArray(data)) return null;
    if (!data.length) return { id, inserted: false };
    return data[0]?.id === id ? { id, inserted: true } : null;
  } catch {
    return null;
  }
}

/** Operational recovery marker on the separate landing record. Does not modify sales status. */
export async function markSearchDelivery(leadId: string, answers: Record<string, string>, delivered: boolean) {
  try {
    const db = supabaseAdmin();
    if (!db) return;
    const { error } = await db.from("landing_page_leads")
      .update({ answers: { ...answers, ghl_delivery: delivered ? "accepted" : "retry_required" } })
      .eq("lead_id", leadId);
    if (!error) return;
  } catch { /* The original receipt is already safe. */ }
  console.warn("[search-lead] Unable to update delivery marker", { leadId });
}
