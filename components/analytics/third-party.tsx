/**
 * Keep the vendor IDs in server-rendered markup, but create neither a vendor
 * queue nor a third-party request before the visitor accepts measurement.
 * Without JavaScript we cannot establish consent, so there is no tracking
 * fallback pixel or iframe.
 */
export const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID || "GTM-NRX9BRWF";
export const CLARITY_ID = process.env.NEXT_PUBLIC_CLARITY_ID || "xpxkvrbt7j";
/** "PPC Pixels" dataset in the PPC Guru business (ad account 978235853371610). */
export const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID || "813865793503374";
/** ChatGPT Ads Measurement Pixel. It does NOT auto-track: page_viewed is sent
 *  here (first load) + <VisitorTracker> (navigations), lead_created by trackLead(). */
export const OPENAI_PIXEL_ID = process.env.NEXT_PUBLIC_OPENAI_PIXEL_ID || "VaW8hbc5GLhy5y8FWYNcYt";

/** Render once in the head, before hydration and before any form can send. */
export function AnalyticsScripts() {
  const js = `(function(w,d){
var active=false,started=false,ready=false,pending=[];
function flush(){
  ready=true;
  if(!active)return;
  var batch=pending;
  pending=[];
  batch.forEach(function(fn){try{fn();}catch(e){}});
}
w.__ppcgAfterLoad=function(fn){if(ready&&active)fn();else pending.push(fn);};
function idle(){if(w.requestIdleCallback)w.requestIdleCallback(flush,{timeout:2000});else w.setTimeout(flush,1);}
if(d.readyState==="complete")idle();else w.addEventListener("load",idle,{once:true});
["pointerdown","keydown","touchstart"].forEach(function(e){w.addEventListener(e,flush,{once:true,passive:true});});
function start(){
(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;w.__ppcgAfterLoad(function(){f.parentNode.insertBefore(j,f);});
})(window,document,'script','dataLayer','${GTM_ID}');
(function(c,l,a,r,i){
c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
c.__ppcgAfterLoad(function(){
if(c.location.pathname.replace(/\\/$/,"")==="/ads-audit")c.clarity("consentv2",{ad_Storage:"denied",analytics_Storage:"granted"});
var t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
var y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);});
})(window,document,"clarity","script","${CLARITY_ID}");
!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
f.__ppcgAfterLoad(function(){s.parentNode.insertBefore(t,s)})}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '${META_PIXEL_ID}');
fbq('track', 'PageView');
!function(w,d,s,u){if(w.oaiq)return;var q=function(){q.q.push(arguments)};q.q=[];w.oaiq=q;var j=d.createElement(s);j.async=1;j.src=u;var f=d.getElementsByTagName(s)[0];w.__ppcgAfterLoad(function(){f.parentNode.insertBefore(j,f)})}(window,document,"script","https://bzrcdn.openai.com/sdk/oaiq.min.js");
oaiq("init",{pixelId:"${OPENAI_PIXEL_ID}"});
oaiq("measure","page_viewed",{type:"contents",contents:[{id:location.pathname,name:document.title,content_type:"page"}]});
}
function update(){
  var value=null,allow=false;
  try{value=localStorage.getItem("ppcg_cookie_consent");}catch(e){}
  try{
    var choice=value==="accepted"||value==="declined"?value:"";
    d.cookie="ppcg_consent="+choice+"; Path=/; SameSite=Lax; Max-Age="+(choice?31536000:0)+(location.protocol==="https:"?"; Secure":"");
    allow=choice==="accepted"&&d.cookie.split("; ").includes("ppcg_consent=accepted");
  }catch(e){}
  if(!allow){
    try{sessionStorage.removeItem("ppcg_lead_eid");localStorage.removeItem("ppcg_sid");}catch(e){}
    try{d.cookie="ppcg_touch=; Path=/; SameSite=Lax; Max-Age=0";}catch(e){}
  }
  if(allow===active)return;
  active=allow;
  var status=active?"granted":"denied";
  w.dataLayer=w.dataLayer||[];
  function gtag(){w.dataLayer.push(arguments);}
  gtag("consent",started?"update":"default",{ad_storage:status,ad_user_data:status,ad_personalization:status,analytics_storage:status});
  if(!started){started=true;start();return;}
  if(w.clarity){
    if(w.location.pathname.replace(/\\/$/,"")==="/ads-audit")w.clarity("consentv2",{ad_Storage:"denied",analytics_Storage:status});
    else if(active)w.clarity("consent");else w.clarity("consent",false);
  }
  if(w.fbq)w.fbq("consent",active?"grant":"revoke");
  if(w.oaiq)w.oaiq("consent",active);
  if(active&&ready)flush();
}
w.addEventListener("ppcg:consent",update);
w.addEventListener("storage",function(e){
  if(e.key===null||e.key==="ppcg_cookie_consent")w.dispatchEvent(new Event("ppcg:consent"));
});
w.addEventListener("pageshow",function(e){if(e.persisted)w.dispatchEvent(new Event("ppcg:consent"));});
update();
})(window,document);`;
  return <script id="ppcg-consent-signal" dangerouslySetInnerHTML={{ __html: js }} />;
}
