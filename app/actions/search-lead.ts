"use server";

import { z } from "zod";
import { BUDGET_OPTIONS } from "@/lib/data/form-options";
import { isValidLeadPhone, normaliseWebOrSocial } from "@/lib/landing-lead-fields";
import { verifyTurnstile } from "@/lib/turnstile";
import { scoreSubmission } from "@/lib/spam-filter";
import { rateLimit, clientIpFromHeaders } from "@/lib/rate-limit";
import { cleanEventId, internalQa, readConversionContext } from "@/lib/conversion-context";
import { withGoogleMetaAttempt } from "@/lib/google-meta-submission";
import { reserveSearchReceipt, markSearchDelivery } from "@/lib/search-receipt";
import { saveLandingLead } from "@/lib/landing-leads";
import { identifyVisitor } from "@/lib/identity";
import { deliverLead } from "@/lib/lead-delivery";

export type SearchLeadState = {
  ok: boolean;
  message: string;
  errors?: Record<string, string>;
  eventId?: string;
};

const shortText = z.string().trim().min(2, "Please enter at least two characters.").max(120).regex(/^[^\r\n]+$/);
const schema = z.object({
  platform: z.enum(["google", "meta"]),
  stage: z.enum(["launch", "existing"]),
  name: shortText.max(100),
  company: shortText,
  city: shortText,
  email: z.string().trim().email("Please enter a valid email address.").max(254),
  phone: z.string().trim().max(40).refine((s) => !s || isValidLeadPhone(s), "Include the area code.").optional(),
  website: z.string().trim().max(200).refine((s) => normaliseWebOrSocial(s) !== null, "Enter a website or @handle.").optional(),
  budget: z.enum([...BUDGET_OPTIONS, "Not sure", ""]).optional(),
  session_id: z.string().max(64).optional(),
  company_website: z.string().max(0).optional(),
  turnstileToken: z.string().max(4000).optional(),
  renderedAt: z.string().max(20).optional(),
});

export async function submitSearchLead(_previous: SearchLeadState, form: FormData): Promise<SearchLeadState> {
  const parsed = schema.safeParse(Object.fromEntries(form.entries()));
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) errors[String(issue.path[0])] = issue.message;
    return { ok: false, message: "Please check the highlighted fields.", errors };
  }
  const data = parsed.data;
  if (internalQa(data.email, data.company)) return { ok: false, message: "Internal test held. No lead was sent." };
  const ip = await clientIpFromHeaders();
  if (!rateLimit("search-lead:" + ip, 5, 10 * 60_000).ok) {
    return { ok: false, message: "Please wait 10 minutes before trying again, or call us directly." };
  }
  if (!(await verifyTurnstile(data.turnstileToken, ip)).ok) {
    return { ok: false, message: "Please complete verification and try again." };
  }
  const { name, email, phone, company, city, stage, platform } = data;
  const website = normaliseWebOrSocial(data.website) || "";
  const verdict = scoreSubmission({ name, email, phone, website, renderedAt: data.renderedAt, message: company + " " + city });
  if (verdict.spam) return { ok: false, message: "We couldn't verify your details. Please check them or contact us directly." };

  const ctx = await readConversionContext(form);
  const eventId = ctx.accepted ? cleanEventId(form.get("event_id")) : undefined;
  const landing = platform + "-ads-management-canada";
  const source = "landing:" + landing + ":" + stage;
  const service = platform === "google" ? "Google Ads" : "Meta Ads";
  const request = stage === "existing" ? "Free account audit" : "Free launch plan";
  const budget = data.budget || "Not sure";
  const message = [request, "Service area: " + city, "Monthly media budget: " + budget].join("\n");
  const record = { name, email, phone, company, website, source, service, budget, message };
  const utm = ctx.accepted ? ctx.attribution?.last : undefined;

  return withGoogleMetaAttempt(record, eventId, async (attempt) => {
    // The canonical server row is the CRM receipt. Never trust a browser-supplied row ID.
    if (attempt.accepted) return { ok: true, message: "Your request was already received." };
    const receipt = attempt.leadId ? { id: attempt.leadId, inserted: true } : await reserveSearchReceipt(record, eventId);
    if (!receipt) return { ok: false, message: "We couldn't confirm your request. Please check your inbox or contact us directly." };
    if (!receipt.inserted) return { ok: true, message: "Your request was already received." };
    const leadId = attempt.leadId = receipt.id;
    const answers = { platform, stage, request, ...(eventId ? { event_id: eventId } : {}) };
    if (!attempt.landingSaved) {
      const id = await saveLandingLead({
        leadId, landing, name, email, phone, company, website, location: city, budget,
        answers: { ...answers, ghl_delivery: "pending" },
        utm,
      });
      if (id) attempt.landingSaved = true;
    }
    if (ctx.accepted && !attempt.identified) {
      await identifyVisitor({ sessionId: data.session_id, leadId, email, name });
      attempt.identified = true;
    }
    const delivery = await deliverLead({
      eventId, attempt, conversionContext: { ...ctx, sourceUrl: "https://ppcguru.ca/" + landing },
      requireDelivery: true, requireGhl: true, record, leadId, lead: { name, email },
      notification: {
        replyTo: email,
        subject: request + " for " + service + " — " + company,
        text: [
          "Receipt: " + leadId, "Source: " + source, "Name: " + name,
          "Business: " + company, "Email: " + email, phone && "Phone: " + phone,
          website && "Website: " + website, "Service: " + service, message,
        ].filter(Boolean).join("\n"),
      },
    });
    if (attempt.landingSaved) await markSearchDelivery(leadId, answers, delivery.ok);
    // The lead belongs to us once saved. Failed CRM delivery is a team task,
    // never a request for the visitor to submit the same form a second time.
    if (!delivery.ok) return { ok: true, message: "Your request was saved." };
    return { ok: true, message: "Your request was received.", eventId };
  });
}
