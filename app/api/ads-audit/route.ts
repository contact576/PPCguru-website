import { createHash } from "node:crypto";
import { z } from "zod";
import { supabaseAdmin } from "@/lib/supabase";
import { saveLandingLead } from "@/lib/landing-leads";
import { syncLeadToGhl, ghlConfigured } from "@/lib/gohighlevel";
import { emailConfigured, leadRecipients, sendMail } from "@/lib/email";
import { readConversionContext, cleanEventId } from "@/lib/conversion-context";
import { sendOpenAiLead } from "@/lib/openai-capi";
import { verifyTurnstile } from "@/lib/turnstile";
import { scoreSubmission } from "@/lib/spam-filter";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { platforms, spend, reviewSource } from "../../ads-audit/offer";

export const runtime="nodejs";
export const maxDuration=60;
const textField=(n:number)=>z.string().trim().min(2).max(n).regex(/^[^\x00-\x1F<>]+$/u);
const utmPart=z.string().regex(/^[\w .~-]{1,200}$/).optional();
const cleanPhone=(s:string)=>s.replace(/\D/g,"").replace(/^1(?=\d{10}$)/,"");
// Keep accepting the previous spend ranges from already-open forms.
const budgetLabels = {
  ...spend,
  "under-2500": "Under $2,500",
  "5000-10000": "$5,000 – $9,999",
  "10000-plus": "$10,000+",
} as const;
type Budget = keyof typeof budgetLabels;
const schema=z.object({
  name:textField(100),company:textField(120),city:textField(100),email:z.string().trim().email().max(254),
  phone:z.string().trim().max(28).regex(/^\+?[0-9() .-]+$/).refine(v=>/^[2-9]\d{2}[2-9]\d{6}$/.test(cleanPhone(v))),
  channel:z.enum(["google","meta","both"]),budget:z.enum(Object.keys(budgetLabels) as [Budget, ...Budget[]]),
  focus:z.enum(["google","meta","waste","agency"]),attempt:z.string().uuid(),eventId:z.string().max(64),
  utm:z.object({utm_source:utmPart,utm_medium:utmPart,utm_campaign:utmPart,utm_content:utmPart,utm_term:utmPart}),
  token:z.string().max(4000),trap:z.literal(""),renderedAt:z.string().regex(/^\d{13}$/),
  consent:z.boolean(),oppref:z.string().max(2048)
}).strict();
function respond(data:object,status=200){
  return Response.json(data,{status,headers:{"Cache-Control":"private, no-store"}});
}
const fail=(message:string,status=422)=>respond({saved:false,message},status);
const offline="We couldn’t save your request. Please try again or email sales@ppcguru.ca.";
const invalid="Check the phone number, email and business details, then try again.";
const unverified="Please check your details and try again, or email sales@ppcguru.ca.";
// A random per-form attempt becomes the same database key across retries and workers.
// Replayed IDs never return a contact record or send another CRM note or advertising event.
function receipt(attempt:string){
  const h=createHash("sha256").update("ppc-audit-v1/"+attempt).digest("hex");
  return [h.slice(0,8),h.slice(8,12),"5"+h.slice(13,16),"8"+h.slice(17,20),h.slice(20,32)].join("-");
}
export async function POST(req:Request){
  const origin=req.headers.get("origin");
  const allowed = origin==="https://ppcguru.ca" || origin==="https://www.ppcguru.ca" || (origin===new URL(req.url).origin && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin));
  if(!allowed || !/^application\/json(?:;|$)/i.test(req.headers.get("content-type")||""))return fail(unverified,403);
  const ip=clientIp(req);
  if(!rateLimit("reviews:"+ip,5,600000).ok)return fail("Too many attempts. Please wait 10 minutes or email sales@ppcguru.ca.",429);
  if(Number(req.headers.get("content-length"))>16384)return fail(invalid,413);
  const body=await req.text().catch(()=>"");
  if(body.length>16384)return fail(invalid,413);
  let input:unknown;
  try{input=JSON.parse(body)}catch{return fail(invalid)}
  const parsed=schema.safeParse(input);
  if(!parsed.success)return fail(invalid);
  const d=parsed.data;
  const check=await verifyTurnstile(d.token,ip);
  if(!check.ok)return fail("Please complete the verification again or email sales@ppcguru.ca.");
  const {name,email,company,city,focus,channel,budget}=d;
  const phone="+1"+cleanPhone(d.phone);
  if(scoreSubmission({name,phone,email,message:company+" "+city,renderedAt:d.renderedAt}).spam)return fail(unverified);
  const db=supabaseAdmin();
  if(!db || !ghlConfigured() || !emailConfigured())return fail(offline,503);
  const id=receipt(d.attempt);
  const choice = new FormData();
  if(d.consent) choice.set("measurement_consent", "accepted");
  const ctx=await readConversionContext(choice);
  const internal=/@ppcguru\.ca$/i.test(email) || /55501\d{2}$/.test(phone);
  // All existing accounts can request an audit. Spend is context for sales only.
  const allow=!internal && ctx.accepted;
  const eventId=allow?(cleanEventId(d.eventId)||id):undefined;
  const utm={...(ctx.accepted ? d.utm : {}),path:"/ads-audit"};
  const attribution=Object.entries(utm).map(([k,v])=>k+"="+v).join(" ");
  const message=[
    internal?"INTERNAL QA ONLY. Never call, sell to or count this contact.":"",
    "Service area: "+city,
    "Advertising: "+(channel==="both"?"Google Ads and Meta Ads":platforms[channel]),
    "Last 30 days (CAD, excluding management fees): "+budgetLabels[budget],
    "Offer: Free account audit and prioritized written recommendations. Page: "+focus+".",
    "Requested contact by phone or email about this audit.",
    "Attribution: "+attribution,
    eventId?"OpenAI event ID: "+eventId:"",
  ].filter(Boolean).join("\n");
  const record={name,email,phone,company,source:reviewSource,budget:budgetLabels[budget],service:"Free ads audit",message};
  // Persist first. Never display a false success or emit a conversion on an unsaved request.
  try{
    const {error}=await db.from("leads").insert({id,...record});
    if(error?.code==="23505")return respond({saved:true,delivered:false,measure:false,duplicate:true});
    if(error)return fail(offline,503);
  }catch{return fail(offline,503)}
  const landing=saveLandingLead({leadId:id,landing:"ads-audit",name,email,phone,company,location:city,budget,utm,
    answers:{channel,focus,window:"last 30 days excluding fees",contactPermission:"review request"}}).catch(()=>null);
  const sync=await syncLeadToGhl({...record,submissionId:id,createdAt:new Date().toISOString()}).catch(()=>null);
  const title=(internal?"[INTERNAL TEST – NO CONTACT] ":"")+(sync?.ok?"Ad audit requested":"HighLevel check required")+" — "+company+" ("+city+")";
  const mail=sendMail({to:leadRecipients(reviewSource),replyTo:email,subject:title,rescue:true,text:[
    "PPC Guru • Free ads audit",name,company,email,phone,message,"Reference: "+id,
    sync?.ok?"Contact, note and tag accepted. Verify owner and open task.":"Check the saved lead before retrying HighLevel delivery.",
    internal?"Internal delivery check. Do not call, text, email or qualify this test.":"Free audit at any ad spend. Check existing owner and booking. Call promptly, confirm goals and timing. Record a decision. One opportunity after qualification only.",
    "For the audit, use read-only access or screen share. Send a written priority list."
  ].join("\n")}).catch(()=>false);
  const [row,emailed]=await Promise.all([landing,mail]);
  const delivered=Boolean(sync?.ok && emailed);
  if(!delivered||!row)console.error("[ads-audit] reconcile saved submission",{id,crm:Boolean(sync?.ok),emailed,landing:Boolean(row)});
  // Count a delivered audit request separately from a qualified opportunity or a booking.
  if(delivered && allow && eventId){
    const ok=await sendOpenAiLead({name,email,phone,eventId,source:reviewSource},{
      ...ctx,sourceUrl:"https://ppcguru.ca/ads-audit",oppref:d.oppref||ctx.oppref
    }).catch(()=>false);
    if(!ok)console.warn("[ads-audit] server event unavailable",{eventId});
  }
  return respond({saved:true,delivered,internal,measure:Boolean(delivered&&allow&&eventId)});
}
