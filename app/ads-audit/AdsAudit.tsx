"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState, type FormEvent } from "react";
import { CampaignEvidence } from "./CampaignEvidence";
import { Logo } from "@/components/shared/logo";
import { TurnstileField } from "@/components/shared/turnstile-field";
import { consentState, sendEvent, trackLead, leadEventId } from "@/lib/analytics";
import { GOOGLE_META_GA4_ID, googleMetaTag } from "@/components/landing/google-meta-analytics";
import { angles, calendar, platforms, spend, type Focus } from "./offer";

const files = "/ads-audit-assets/";
const reviews = [
  ["Bhavani Darpan","We hired PPC Guru to clean up our Google Ads account after months of wasted spend. Results improved within weeks, and the leads finally made sense."],
  ["Natalie Lewis","Their team is knowledgeable, our ads are creative, and we saw an improvement in customer acquisition costs after they refined our audience targeting."],
  ["Niyati Gandhi","PPC Guru overhauled our local SEO and Google Ads, and within a few weeks, we started getting steady, qualified leads."],
  ["Nancy Gonzalez","What stood out was that he didn't try to close us on the first call. He asked what wasn't working with our current setup, went away, and came back three days later with an actual audit of our account showing specific issues."],
  ["Hunter Harris","We're in the home renovation space in Brampton. Shrikaanth restructured our Google Ads campaigns in the first two weeks and the quality of leads improved noticeably after that."],
  ["Amy Ramirez","Shrikaanth rebuilt our Meta ads account from scratch because the previous setup had overlapping audiences and broken tracking. Took him about a week. Things are running cleaner now and we can actually trust the numbers in the reports."],
];
const googleProfile = "https://www.google.com/maps/search/?api=1&query=PPC%20Guru&query_place_id=ChIJlfQi4wjL1IkRTPpkOAwOs80";
const googlePartner = "https://www.google.com/partners/agency?id=1117142019";
const metaPartner = "https://drive.google.com/drive/folders/1iXDLvUEAtihzXgrjJdIwuXUL-Bs9NQxy?usp=sharing";
const arrow = <svg className="lr-arrow" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 12h17M13 5l7 7-7 7"/></svg>;
const mark = <svg className="lr-stroke" viewBox="0 0 360 22" preserveAspectRatio="none" aria-hidden="true"><path fill="currentColor" d="M4 14 Q95 -4 244 3 T355 12 L351 15 Q294 10 202 12 Q100 13 2 21 L14 17 Z"/><path d="M12 20 Q173 4 341 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>;
function Clip(){
  return <svg className="lr-clip" viewBox="0 0 170 65" fill="none" aria-hidden="true">
   <defs>
    <linearGradient id="lrMetal" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#77746a"/><stop offset=".07" stopColor="#fcfaf1"/><stop offset=".23" stopColor="#949389"/><stop offset=".42" stopColor="#fdfdf5"/><stop offset=".6" stopColor="#c4c3bb"/><stop offset=".91" stopColor="#949489"/><stop offset="1" stopColor="#4a4b47"/></linearGradient>
    <linearGradient id="lrShine"><stop stopColor="#4c4d49"/><stop offset=".14" stopColor="#eeeeea"/><stop offset=".24" stopColor="#8f918a"/><stop offset=".6" stopColor="#faf9f5"/><stop offset=".83" stopColor="#9c9e9b"/><stop offset="1" stopColor="#f7f8f7"/></linearGradient>
   </defs>
   <path d="M59 30v-6c0-28 52-28 52 0v6z" stroke="#57564e" strokeWidth="8"/><path d="M59 29v-6c0-28 52-28 52 0v6z" stroke="url(#lrShine)" strokeWidth="6"/>
   <rect x="10" y="23" width="150" height="23" rx="7" fill="url(#lrMetal)" stroke="#817f74"/>
   <rect x="17" y="29" width="136" height="8" rx="4" fill="url(#lrShine)"/>
   <path d="M18 34Q12 34 12 42v6q0 9 9 9h128q9 0 9-9v-6q0-8-6-8" stroke="#57574d" strokeWidth="7"/>
   <path d="M18 33Q12 33 12 41v6q0 9 9 9h128q9 0 9-9v-6q0-8-6-8" stroke="url(#lrShine)" strokeWidth="5"/>
   <path d="M25 55h120" stroke="#fff" strokeWidth="1.4"/><g fill="#34352f"><rect x="6" y="43" width="25" height="18" rx="5"/><rect x="139" y="43" width="25" height="18" rx="5"/></g><path d="M9 46h18m115 0h18" stroke="#595a54" strokeWidth="2.5"/>
  </svg>;
}
function Pencil(){
  return <svg viewBox="0 0 34 339" className="lr-pencil" aria-hidden="true">
    <defs><linearGradient id="lrBand"><stop stopColor="#74716c"/><stop offset=".22" stopColor="#f5f5f5"/><stop offset=".5" stopColor="#acb0ad"/><stop offset=".84" stopColor="#6e7071"/><stop offset="1" stopColor="#e6e7e4"/></linearGradient>
    <linearGradient id="lrRub"><stop stopColor="#e6fda8"/><stop offset=".37" stopColor="#ceff3a"/><stop offset=".85" stopColor="#95b42b"/><stop offset="1" stopColor="#ba5d50"/></linearGradient></defs>
    <path fill="url(#lrRub)" d="M2 10Q2 3 8 3h18q6 0 6 7v17H2z"/>
    <path d="M2 28h30v259l-15 49L2 287z" fill="#edc18b"/><path d="M17 333L8 287l7-4z" fill="#ffe0ab"/><path d="M17 333l6-50 9 4z" fill="#bd885b"/>
    <path d="M2 40h30v248q-5-7-9-1q-6-8-13 0q-4-6-8 1z" fill="#22271b"/><path d="M2 41h8v246q-4-6-8 1z" fill="#434939"/><path d="M23 41h9v247q-5-7-9-1z" fill="#0b0d09"/>
    <path d="M12 320q5-3 10 0l-5 17z" fill="#14170e"/>
    <rect x="1.4" y="22" width="31.2" height="23" rx="2" fill="url(#lrBand)"/><path d="M2 25h30M2 28h30M2 39h30M2 42h30" stroke="#575552" opacity=".55" strokeWidth="1.2"/>
    <path d="M9 47h1v237H9z" fill="#ceff3a"/>
    <text x="14" y="91" transform="rotate(90 14 91)" fontSize="7.5" fontWeight="800" fill="#ceff3a" letterSpacing="1.8">PPC GURU   ✦   HB</text>
  </svg>
}
function Testimonial({idx}:{idx:number}) {
 const [author,quote] = reviews[idx];
 return <figure className="lr-test"><blockquote>“{quote}”</blockquote><figcaption><span className="lr-stars" aria-label="5 out of 5 stars">★★★★★</span><b>{author}</b><a href={googleProfile} rel="noopener noreferrer" target="_blank">Google review ↗</a></figcaption></figure>;
}
function Guide({focus}:{focus:Focus}){
 if (focus === "agency") return <ol className="lr-checklist">
   <li><b>What’s worth keeping?</b><p>We’ll flag campaigns and searches already bringing in the right enquiries, so a switch doesn’t undo what works.</p></li>
   <li><b>Which leads turn into work?</b><p>We’ll compare what Google counts as a conversion with your calls and bookings where records allow.</p></li>
   <li><b>What would we change first?</b><p>You’ll get a written list of priorities. If you want us to manage the account, we’ll explain our fee and what it covers.</p></li>
 </ol>;
 const meta = focus === "meta";
 return <ol className="lr-checklist">
   <li><b>{meta?"Who fills out your form?":"Which clicks are worth buying?"}</b><p>{meta?"We compare the offer in your ads with the questions in your forms and check for low-intent submissions.":"We check actual search terms and service areas for people looking for the wrong job, location or price."}</p></li>
   <li><b>What counts as a lead?</b><p>We look for duplicate conversions, short calls and clicks counted as enquiries. We compare them with booked work where records allow.</p></li>
   <li><b>What should you change first?</b><p>You get a prioritized list of fixes with examples from your account, including what to leave alone.</p></li>
 </ol>
}
export default function AdsAudit({focus}:{focus:Focus}) {
 const angle=angles[focus];
 const specialistReview = focus === "google" || focus === "agency";
 const [channel,setChannel]=useState<string>(angle.platform);
 const [budget,setBudget]=useState("");
 const [stage,setStage]=useState<"fit"|"contact"|"book">("fit");
 const [error,setError]=useState("");
 const [busy,setBusy]=useState(false);
 const [reset,setReset]=useState(0);
 const [backup,setBackup]=useState(false);
 const [more,setMore]=useState(0);
 const form=useRef<HTMLDivElement>(null);
 const start=useRef("");
 const attempt=useRef("");
 const loading=useRef(false);
 const touched=useRef(false);
 const click=useRef("");
 useEffect(()=>{
   start.current=String(Date.now());
   const raw=new URLSearchParams(window.location.search).get("oppref");
   if(raw && raw.length<=2048 && consentState()!=="declined")click.current=raw;
 },[]);
 function record(event:string) {
   const name="ppc_audit_"+event;
   sendEvent(name,{target:focus});
   if(consentState()!=="accepted")return;
   try{
     const w=window as Window & {dataLayer?:unknown[],clarity?:(...args:string[])=>void};
     const data={form_id:"ads_audit",audit_angle:focus,ad_platform:channel||"unspecified"};
     (w.dataLayer??=[]).push({event:name,...data});
     // Existing GTM Google tag loads GA4. Send one event via that tag, with no form values.
     googleMetaTag("event",event==="eligible"?"generate_lead":name,{...data,send_to:GOOGLE_META_GA4_ID});
     w.clarity?.("event",name);
   }catch{/* Measurement must not interfere with submitting or booking. */}
 }
 function change(next:typeof stage) {
   setError("");setStage(next);
   requestAnimationFrame(()=>{
     const node=form.current;
     if(!node)return;
     node.focus({preventScroll:true});
     const r=node.getBoundingClientRect();
     if(r.top<48 || r.bottom>window.innerHeight-18 || window.innerWidth<900)node.scrollIntoView({block:"start"});
   });
 }
 function begin() {
   if(!touched.current){record("started"); touched.current=true}
 }
 function next(e:FormEvent<HTMLFormElement>) {
   e.preventDefault();begin();
   if(!channel||!budget){setError(channel?"Choose your ad spend to continue.":budget?"Choose your ad platform to continue.":"Choose your ad platform and spend to continue.");return}

   record("details");change("contact");
 }
 async function submit(e:FormEvent<HTMLFormElement>){
   e.preventDefault();
   if(loading.current)return;
   const data=new FormData(e.currentTarget);
   const val=(key:string)=>String(data.get(key)??"").trim();
   const digits=val("phone").replace(/\D/g,"").replace(/^1(?=\d{10}$)/,"");
   if(!/^[2-9]\d{2}[2-9]\d{6}$/.test(digits) || !/^\+?[0-9() .-]+$/.test(val("phone"))){setError("Enter a Canadian or US phone number with the area code.");return}
   if(val("name").length<2||val("company").length<2||val("city").length<2){setError("Check your name, business and service area.");return}
   if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(val("email"))){setError("Enter a valid work email.");return}
   loading.current=true;setBusy(true);setError("");
   try {
     const q=new URLSearchParams(window.location.search);
     const consent=consentState()==="accepted";
     const utm:Record<string,string>={};
     for(const key of ["utm_source","utm_medium","utm_campaign","utm_term","utm_content"]) {
       const v=q.get(key);
       if(v&&v.length<=200&&/^[\w .~-]+$/.test(v))utm[key]=v;
     }
     const eventId=consent?leadEventId():"";
     if(!attempt.current)attempt.current=crypto.randomUUID();
     const response=await fetch("/api/ads-audit",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({
       name:val("name"), company:val("company"), city:val("city"), email:val("email"), phone:val("phone"),
       channel,budget,focus,utm:consent?utm:{},attempt:attempt.current,consent,eventId,oppref:consent?click.current:"",
       renderedAt:start.current, token:val("turnstileToken"),trap:val("company_website")
     })});
     const info=await response.json().catch(()=>null);
     if(!response.ok||!info?.saved){
       setError(info?.message||"We couldn’t confirm your request. Please retry or email sales@ppcguru.ca.");setReset(v=>v+1);
       record("error"); return;
     }
     if(info.measure&&consentState()==="accepted"&&eventId) {
       record("eligible");
       try{trackLead({requireId:true,expectedEventId:eventId})}catch{}
     }
     setBackup(!info.delivered);if(!info.internal)record(info.delivered?"received":"saved_for_review");
     change("book");
   } catch{
     setError("We couldn’t confirm delivery. Try again or email sales@ppcguru.ca.");setReset(v=>v+1);
   } finally{loading.current=false;setBusy(false)}
 }
 const extras=[3,4,1,2,5,0].filter(n=>n!==angle.review);
 const title=stage==="fit"?"Get your free audit":stage==="contact"?"Where can we reach you?":"Set up your audit";
 return <div className={"lr lr-"+focus}>
  <header className="lr-bar"><div className="lr-wrap lr-head">
   <Logo className="lr-brand" variant="dark" size={48} />
   <div className="lr-badges"><a href={googlePartner} target="_blank" rel="noopener noreferrer" aria-label="PPC Guru's Google Partner profile"><img src={files+"google-partner-official.svg"} alt="Google Partner"/></a>
   <span aria-hidden="true"></span><a href={metaPartner} target="_blank" rel="noopener noreferrer" aria-label="PPC Guru's Meta Business Partner credentials"><img src={files+"meta-business-partner.svg"} alt="Meta Business Partner"/></a></div>
  </div></header>
  <section className="lr-wrap lr-hero">
   <div className="lr-copy">
    <p className="lr-label"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M19.5 10c0 5-7.5 12-7.5 12S4.5 15 4.5 10a7.5 7.5 0 1 1 15 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>Toronto &amp; GTA service businesses</p>
    <h1>{angle.first}<br/><span><em>{angle.accent}{mark}</em>{angle.end&&<span className="lr-rest">{angle.end}</span>}</span></h1>
    <p className="lr-deck">{angle.line} <strong>{specialistReview ? "A PPC Guru specialist will review your account for free." : `Get a free ${platforms[angle.platform]} audit.`}</strong> {angle.scope}</p>
    <div className="lr-assure"><span>No passwords</span><span>Written fixes</span><span>No obligation</span></div>
   </div>
   <section data-clarity-mask="true" className={"lr-board lr-stage-"+stage} id="request" aria-labelledby="lr-title">
    <div className="lr-backboard"></div><Pencil/>
    <div className="lr-paper" role="group" aria-labelledby="lr-title" tabIndex={-1} ref={form}>
     <Clip/>
     <div className="lr-form-head">
       {stage==="fit"?<span className="lr-step">01 / 02</span>:stage!=="book"?<button type="button" className="lr-back" disabled={busy} onClick={()=>change("fit")}>← Back</button>:null}
       <h2 id="lr-title">{title}</h2>
     </div>
     {stage==="fit"&&<form onSubmit={next} noValidate method="post">
       <fieldset><legend>Where do you run ads?</legend>
         <div className="lr-channels">{Object.entries(platforms).map(([key,name])=><label key={key}>
         <input type="radio" name="platform" value={key} checked={channel===key} onChange={()=>{begin();setChannel(key);setError("")}}/>
         <span>{key!=="both"&&<i className={"lr-icon lr-icon-"+key}><img src={files+(key==="google"?"google-ads-logo.svg":"meta-logo.svg")} alt=""/></i>}{name}</span></label>)}</div>
       </fieldset>
       <fieldset><legend>What did you spend in the last 30 days?</legend>
        <p className="lr-sub">CAD, excluding agency fees. No minimum spend.</p>
        <div className="lr-budgets">{Object.entries(spend).map(([key,name])=><label key={key}><input type="radio" name="spend" value={key} checked={budget===key} onChange={()=>{begin();setBudget(key);setError("")}}/><span>{name}</span></label>)}</div>
       </fieldset>
       {error&&<p className="lr-error" role="alert">{error}</p>}
       <button type="submit" className="lr-submit">Get my free audit {arrow}</button>
       <p className="lr-small">{specialistReview ? "For existing accounts. Start with a 10-minute call." : "For existing accounts. You keep the written audit."}</p>
     </form>}
     {stage==="contact"&&<form onSubmit={submit} onInput={()=>{if(error)setError("")}} method="post" className="lr-fields" data-clarity-mask="true">
       <p className="lr-sub">Step 2 of 2 · {platforms[channel as keyof typeof platforms]} · {spend[budget as keyof typeof spend]}</p>
       <label>Your name<input name="name" autoComplete="name" maxLength={100} minLength={2} required/></label>
       <div className="lr-pair"><label>Business name<input name="company" autoComplete="organization" minLength={2} maxLength={120} required/></label><label>Service area<input name="city" autoComplete="address-level2" placeholder="e.g. Toronto" minLength={2} maxLength={100} required/></label></div>
       <label>Work email<input type="email" autoComplete="email" name="email" maxLength={254} required/></label>
       <label>Phone number<input type="tel" autoComplete="tel" name="phone" maxLength={28} required/></label>
       <input type="hidden" tabIndex={-1} name="company_website" autoComplete="off" aria-hidden="true"/>
       <TurnstileField action="ads_audit" resetKey={reset} renderedAt={start.current}/>
       {error&&<p role="alert" className="lr-error">{error}</p>}

       <button className="lr-submit" type="submit" disabled={busy}>{busy?"Sending…":"Request my free audit"} {arrow}</button>
       <p className="lr-small">By requesting an audit, you agree PPC Guru may call or email about it. <a href="https://ppcguru.ca/privacy" target="_blank" rel="noopener noreferrer">Privacy policy</a></p>
     </form>}

     {stage==="book"&&<div className="lr-book" data-clarity-mask="true">
       <p role="status">We saved your request. Your call is confirmed once you choose a slot and receive a confirmation.</p>
       <p>Choose “10-Minute Qualification Call” to tell us what makes a good lead. We’ll arrange read-only access or a screen share for the audit. Never share your password.</p>
       {backup&&<p>Our team notification needs a check. Please book directly below or email <a href="mailto:sales@ppcguru.ca">sales@ppcguru.ca</a>.</p>}
       <iframe title="Book an audit introduction with PPC Guru" src={calendar} referrerPolicy="no-referrer"/>
       <a className="lr-submit" href={calendar} rel="noopener noreferrer" target="_blank" onClick={()=>record("calendar_open")}>Open booking calendar {arrow}</a>

     </div>}
    </div>
   </section>
   <div className="lr-featured"><Testimonial idx={angle.review}/></div>
  </section>
  <CampaignEvidence initial={angle.platform} onInspect={network => record("dashboard_" + network)}/>
  <section className="lr-details"><div className="lr-wrap lr-columns">
    <div><p className="lr-label">Inside your free audit</p>
    <h2>{focus==="agency" ? <>Before you sign.<br/><em>What would change?</em></> : <>Better leads.<br/><em>Where to start?</em></>}</h2>
    <p>Start with a 10-minute call about your goals. Then we’ll review your account with read-only access or on a screen share. You keep the written recommendations, even if you never hire us.</p>
    <p>{focus==="agency" ? "You keep control of your account. You can get a second opinion without leaving your current agency." : "Considering ongoing management? We’ll quote the fee separately. You keep your ad account and pay the platform directly."}</p>
    <button className="lr-jump" onClick={()=>change(stage)}> {stage==="book"?"Choose a time":"Get my free audit"} {arrow}</button></div>
    <Guide focus={focus}/>
  </div></section>
  <section className="lr-wrap lr-proof">
   <p className="lr-label">Client reviews</p>
   <div className="lr-carousel"><button aria-label="Previous review" onClick={()=>setMore((more+extras.length-1)%extras.length)}>←</button><div aria-live="polite"><Testimonial idx={extras[more]}/></div><button aria-label="Next review" onClick={()=>setMore((more+1)%extras.length)}>→</button></div>
  </section>
  <footer className="lr-wrap lr-foot"><span>© PPC Guru · Toronto, Ontario</span><a href="https://ppcguru.ca/privacy" target="_blank" rel="noopener noreferrer">Privacy</a><a href="https://ppcguru.ca/terms" target="_blank" rel="noopener noreferrer">Terms</a></footer>
 </div>
}
