/* Local production-build regression test. Uses a fresh isolated browser and blocks all external requests and all submissions. */
import { chromium } from 'playwright';
import path from 'node:path';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';

const out = process.argv[2];
if (!out) throw Error('Pass the local QA output directory.');
const browser = await chromium.launch({channel:'chrome', headless:true});
const offline=process.argv[3];
const reports = [];
const origin = "http://localhost:4567";
const widths = (process.env.QA_WIDTHS||"390,1440,320,768,1024,430").split(",").map(Number);
try {
  for (const platform of ["google","meta"]) {
    const route = "/" + platform + "-ads-management-canada";
    const source = await fs.readFile(offline ? path.join(offline,(platform==="google"?"Google":"Meta")+" Ads Preview.html") : path.join(".next/server/app",route+".html"),"utf8");
    for (const width of widths) {
      const height = width === 320 ? 658 : width === 390 ? 844 : width === 430 ? 932 : 900;
      const interactive = width===390||width===1440;
      const page = await browser.newPage({viewport:{width,height},hasTouch:width < 800,reducedMotion:interactive ? "no-preference":"reduce"});
      const shot = name => page.screenshot({path:path.join(out,platform+"-"+width+"-"+name+".png")});
      const errors=[], missing=[], blocked=[];
      page.on('pageerror',e=>errors.push(e.message.slice(0,180)));
      page.on('console',m=>{if (m.type()==='error'&&!/Failed to load resource/.test(m.text())) errors.push(m.text().slice(0,165))});
      await page.route("**/*", async r=>{
        const url = new URL(r.request().url());
        if (url.origin!==origin||r.request().method()!=="GET"){
          blocked.push(url.origin);
          return r.abort();
        }
        const rel = decodeURIComponent(url.pathname);
        if (rel === route) return r.fulfill({status:200,body:source,contentType:"text/html; charset=utf-8"});
        if (rel.startsWith("/api/") || /privacy|terms|favicon|icon.png/.test(rel)) return r.fulfill({status:204});
        const root = path.resolve(rel.startsWith("/_next/")?".next":"public");
        const file = path.resolve(root,rel.replace(/^\/(?:_next\/)?/,''));
        if (!file.startsWith(root+path.sep)) return r.abort();
        try{await fs.access(file);await r.fulfill({path:file})}catch{missing.push(rel);await r.abort()}
      });
      page.setDefaultTimeout(6800);
      await page.goto(origin+route,{waitUntil:'load'});
      await page.waitForSelector('#request [data-offer]');
      const contrast = await page.evaluate(()=>['h1','#review-title','footer h2'].map(sel=>getComputedStyle(document.querySelector(sel)).color));
      assert(contrast.every(c=>c==='rgb(255, 255, 255)'),contrast.join(' '));
      await page.evaluate(()=>document.fonts.ready);
      const decline=page.getByRole('button',{name:'Decline',exact:true});
      if(!offline && width===390) {await decline.waitFor({state:'visible', timeout:6000}).catch(()=>{});await shot('consent')}
      if(!offline && await decline.waitFor({state:"visible",timeout:3000}).then(()=>true).catch(()=>false)) await decline.click();
      await page.waitForFunction(()=>Array.from(document.querySelectorAll('[data-pause]')).every(n=>n.ariaLabel));
      await page.evaluate(()=>Promise.allSettled(document.getAnimations().filter(a=>a.effect.getTiming().iterations===1).map(a=>a.finished)));
      const metrics=await page.evaluate(()=>{
        const rect = q => document.querySelector(q).getBoundingClientRect();
        return {doc:document.documentElement.scrollWidth,ctas:Math.round(rect("[data-offer=launch]").bottom),logos:Math.round(rect("[data-belt=logos]").top),title:Math.round(rect("h1").height),maxOverflow:[...document.querySelectorAll("h1,h2,h3,p,summary,button[data-offer]")].filter(el=>el.scrollWidth>el.clientWidth+2).map(el=>el.innerText.slice(0,30))};
      });
      await shot('hero');
      const credit = page.locator('#google-ads-credit');
      assert.equal(await credit.count(),platform==='google'?1:0);
      if (platform === 'google') {
        const summary = credit.locator('summary');
        await summary.click();
        const rows = await credit.locator('tbody tr').evaluateAll(list => list.map(r =>
          [...r.cells].map(c=>c.innerText.trim())));
        assert.deepEqual(rows,[
          ['CA$520','CA$520'],['CA$700','CA$640'],['CA$1,350','CA$925'],
          ['CA$2,800','CA$1,650'],['CA$3,900','CA$2,200'],['CA$7,200','CA$3,600'],['CA$8,500','CA$4,000'],
        ]);
        const terms = await credit.innerText();
        assert(terms.includes('20 days') && terms.includes('60 days') && terms.includes('future'));
        assert(await credit.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
        if (interactive) await credit.screenshot({path:path.join(out,platform+"-"+width+"-credits.png")});
        await credit.locator('button[data-offer=launch]').click();
        const note = page.locator('#lead-dialog[open] [data-launch-credit]');
        await note.waitFor({state:'visible'});
        const copy = await note.innerText();
        for (const s of ['CA$4,000','CA$8,500','60 days','20 days','CA$520']) assert(copy.includes(s),s);
        assert(await note.evaluate(el=>el.closest('dialog').scrollWidth<=el.closest('dialog').clientWidth+1));
        if (!offline) assert.equal(await page.locator('#lead-dialog [name=stage]').inputValue(),'launch');
        await page.evaluate(()=>Promise.allSettled(document.getAnimations().filter(a=>a.effect.getTiming().iterations===1).map(a=>a.finished)));
        if(interactive || width===320) await shot('launch-credit');
        await page.keyboard.press('Escape');
        await note.waitFor({state:'hidden'});
        await summary.click();
        await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
        metrics.creditTiers = rows.length;
      }
      if (width===390||width===1440) {
        await page.locator('[data-view-report="0"]').first().click();
        const viewer=page.locator("[data-lightbox]");
        await viewer.waitFor({state:"visible"});
        await viewer.locator('[data-shift="1"]').click();
        await viewer.locator('[data-zoom]').click();
        assert(await viewer.locator('[data-magnified]').count());
        assert((await viewer.locator('[data-position]').textContent()).startsWith('2 /'));
        await viewer.locator('[data-zoom]').click();
        await viewer.locator('[data-full]').evaluate(img=>img.decode());
        await shot('viewer');
        await viewer.locator('[data-close]').click();
        await page.evaluate(()=>scrollTo({top:0,behavior:"instant"}));
        for (const stage of ['existing','launch']){
          await page.locator('[data-offer='+stage+']').first().click();
          const dialog=page.locator('#lead-dialog[open]');
          await dialog.waitFor({state:'visible'});
          if(!offline) await page.waitForFunction(s=>document.querySelector('#lead-dialog input[name="stage"]').value===s,stage);
          if(!offline) assert.equal(await dialog.locator("input[required]").count(),4);
          assert.equal(await dialog.locator('[data-launch-credit]').isVisible(),platform==='google' && stage==='launch');
          assert(await dialog.locator('[data-request-title]').innerText().then(t=>t.includes(stage==='launch'?'launch plan':'account audit')));
          if(offline){
            assert(await dialog.locator('[data-preview-cta]').isDisabled());
            assert.equal(await dialog.locator('input:not(:disabled)').count(),0);
          }else{
          assert.equal(await dialog.locator('input[name=platform]').inputValue(),platform);
          assert(!await dialog.locator('form').evaluate(f=>f.checkValidity()));
          await dialog.locator('input[name=company]').fill('Offline Example');
          }
          if(stage==='existing') {await page.evaluate(()=>Promise.allSettled(document.getAnimations().filter(a=>a.effect.getTiming().iterations===1).map(a=>a.finished)));await shot('form');}
          await page.keyboard.press("Escape");
          await dialog.waitFor({state:'hidden'});
        }
      }
      for(const key of ['logos','reports']){
        const belt=page.locator('[data-belt='+key+']');
        const viewport=belt.locator('[data-viewport]');
        await viewport.evaluate(el=>el.scrollIntoView({block:'center',behavior:"instant"}));
        await page.mouse.move(2,2);
        const x=()=>viewport.evaluate(el=>el.scrollLeft);
        if(!interactive) assert.equal(await belt.locator('[data-still]').count(),1);
        const a=await x();
        await page.evaluate(()=>new Promise(resolve=>{let n=0;function frame(){if(n++>12)resolve();else requestAnimationFrame(frame)}frame()}));
        const b=await x();
        metrics[key+"Moves"]=Math.abs(a-b)>1;
        if(interactive){
          const widthLoop=await belt.locator('[data-reel]').evaluate(el=>el.firstElementChild.getBoundingClientRect().width);
          assert((a-b + widthLoop) % widthLoop < 160,"wrong marquee direction");
          await belt.locator('[data-pause]').click();
          const c=await x();
          await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
          assert(Math.abs(await x()-c)<2);
        }
        if (key==='reports'&&interactive) {
          await belt.locator('[data-step="1"]').click();
          await viewport.evaluate(el=>el.scrollIntoView({block:'center',behavior:"instant"}));
          await page.evaluate(()=>Promise.allSettled([...document.querySelectorAll('[data-report] img')].map(im=>{im.loading="eager";return im.decode()})));
          await shot('gallery');
          const index=await viewport.evaluate(el=>document.elementFromPoint(innerWidth*.45,innerHeight*.5)?.closest('[data-report]')?.dataset.report);
          if(index!==undefined){await page.mouse.click(width*.45,height*.5);await page.locator('[data-lightbox][open]').waitFor();await page.keyboard.press("Escape")}
        }
      }
      if (interactive) {
        await page.locator('#faq summary').first().click();
        assert.equal(await page.locator('#faq details[open]').count(),1);
        await page.evaluate(async()=>{await Promise.allSettled([...document.images].filter(im=>im.getAttribute('src')).map(im=>{im.loading="eager";return im.decode()}));scrollTo({top:0,behavior:'instant'})});
        await page.screenshot({fullPage:true,path:path.join(out,platform+'-'+width+'-full.png')});
      }
      reports.push({platform,width,metrics,errors,missing,blocked});
      console.log(JSON.stringify(reports.at(-1)));
      await page.close();
    }
  }
}finally{await browser.close();await fs.writeFile(path.join(out,'Page tests.json'),JSON.stringify(reports,null,2))}
for(const r of reports){
  assert(r.metrics.doc <= r.width && r.metrics.maxOverflow.length===0);
  assert.equal(r.metrics.logosMoves,[390,1440].includes(r.width));
  assert.equal(r.metrics.reportsMoves,[390,1440].includes(r.width));
  assert.equal(r.blocked.length + r.errors.length + r.missing.length,0);
}
