import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,mkdir} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {pathToFileURL} from 'node:url';
const {chromium}=await import(pathToFileURL(process.env.SN_PLAYWRIGHT_MODULE).href);
const root=process.cwd(),out=process.env.SN_SCREENSHOTS||'/tmp/sn-choice-screenshots';
await mkdir(out,{recursive:true});
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.webp':'image/webp'};
const server=createServer(async(req,res)=>{
 const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
 const file=resolve(root,'.'+(path.endsWith('/')?path+'index.html':path));
 if(!file.startsWith(root+'/')){res.writeHead(403).end();return;}
 try{const body=await readFile(file);res.writeHead(200,{'content-type':mime[extname(file)]||'application/octet-stream'}).end(body);}catch{res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true});
const problems=[],measurements=[];
async function verifyPhoto(locator,path,viewport){
 assert.equal(await locator.count(),1,path+' has one hero photo');
 await locator.evaluate(n=>n.decode());
 const photo=await locator.evaluate(n=>{const r=n.getBoundingClientRect(),style=getComputedStyle(n);return {x:r.x,y:r.y,right:r.right,bottom:r.bottom,width:r.width,height:r.height,naturalWidth:n.naturalWidth,naturalHeight:n.naturalHeight,fit:style.objectFit,display:style.display,visibility:style.visibility,src:n.currentSrc};});
 assert.ok(photo.width>0&&photo.height>0&&photo.naturalWidth>0&&photo.naturalHeight>0&&photo.display!=='none'&&photo.visibility!=='hidden',path+' photo is visible and decoded '+JSON.stringify(photo));
 assert.ok(photo.x>=-1&&photo.right<=viewport.width+1,path+' photo overflows '+JSON.stringify(photo));
 assert.equal(photo.fit,'contain',path+' photo must not crop people');
 assert.ok(Math.abs(photo.width/photo.height-photo.naturalWidth/photo.naturalHeight)<0.03,path+' image ratio not preserved '+JSON.stringify(photo));
 if(path.includes('affidavit'))assert.match(photo.src,/affidavit-session(?:-mobile)?\.webp/);
 return photo;
}
async function verifyTrust(page,path,viewport,hasRail=true){
 const badge=page.locator('.sn-photo-assurance');
 assert.equal(await badge.count(),1,path+' one notary assurance');
 await badge.locator('img').evaluate(n=>n.decode());
 assert.equal(await badge.locator('img').getAttribute('src'),'/assets/original-trust/verified-white.png',path+' original white verification icon');
 const b=await badge.boundingBox();assert.ok(b&&b.width>0&&b.height>0&&b.x>=-1&&b.x+b.width<=viewport.width+1,path+' badge safely contained');
 const photo=await page.locator('.sn-brand-hero-media > img').first().boundingBox();
 assert.ok(photo&&b.y>=photo.y+photo.height-1,path+' assurance must not cover the photo');
 if(hasRail){
  const rail=page.locator('.sn-assurance-rail'), icons=rail.locator('li img');
  assert.equal(await rail.count(),1,path+' one trust rail');
  assert.equal(await icons.count(),4,path+' four trust icons');
  assert.deepEqual(await icons.evaluateAll(nodes=>nodes.map(n=>n.getAttribute('src'))),['/assets/original-trust/security-checked.png','/assets/original-trust/certificate.png','/assets/original-trust/encrypted.png','/assets/original-trust/verified.png'],path+' exact original icon files in order');
  await icons.evaluateAll(nodes=>Promise.all(nodes.map(n=>n.decode())));
  const r=await rail.boundingBox();assert.ok(r&&r.x>=-1&&r.x+r.width<=viewport.width+1&&r.height>0,path+' trust rail visible');
  const visible=await rail.locator('li').evaluateAll(nodes=>nodes.every(n=>{const r=n.getBoundingClientRect();return r.width>0&&r.height>0&&n.querySelector('img')?.getAttribute('alt')?.trim().length>0;}));
  assert.ok(visible,path+' all four trust labels readable');
 }
}
try{
 for(const viewport of [{width:320,height:568},{width:360,height:640},{width:390,height:700},{width:430,height:740},{width:1440,height:900}]){
  const context=await browser.newContext({viewport});
  await context.route('**/*',route=>route.request().url().startsWith(origin)?route.continue():route.abort());
  const page=await context.newPage();
  for(const path of ['start.html','start-ht.html','start-fr.html','florida-start.html','florida-affidavit-notary.html','florida-power-of-attorney-notary.html','florida-travel-consent-notary.html','french-notary-booking.html','documents/vehicle-release-authorization.html']){
   await page.goto(origin+'/'+path,{waitUntil:'domcontentloaded'});
   await page.waitForTimeout(100);
   // Inspect live DOM after route enhancements, not just the static HTML.
   const sectionLinks=await page.locator('a.sn-skip, .sn-landing-header a[href]').evaluateAll(nodes=>nodes.filter(n=>n.classList.contains('sn-skip')||['How it works','Questions','Kijan sa mache','Kesyon'].includes(n.textContent.trim())).map(n=>({text:n.textContent.trim(),href:n.getAttribute('href')})));
   for(const link of sectionLinks){if(link.href.startsWith('#')){assert.match(link.href,/^#(?:services|how-it-works|faq)$/);assert.equal(await page.locator(link.href).count(),1,path+' '+link.text);}else assert.match(link.href,/^\/fr\.html#(?:notary-flow|faq)$/);}
   const m=await page.evaluate(()=>{
    const rect=selector=>{const el=document.querySelector(selector),r=el.getBoundingClientRect(),style=getComputedStyle(el);return {x:r.x,y:r.y,right:r.right,bottom:r.bottom,width:r.width,height:r.height,visible:style.display!=='none'&&style.visibility!=='hidden'}};
    return {now:rect('[data-sn-choice-service="premium"]'),scheduled:rect('[data-sn-choice-service="regular"]'),hours:rect('.sn-service-hours'),extras:rect('.sn-service-add-ons summary'),template:rect('.sn-choice-library a'),scrollWidth:document.documentElement.scrollWidth};
   });
   measurements.push({path,width:viewport.width,bottom:Math.round(m.extras.bottom)});
   console.log('CHOICE_MEASUREMENT '+JSON.stringify({path,width:viewport.width,height:viewport.height,bottom:Math.round(m.extras.bottom)}));
   const bad=Object.entries(m).filter(([k,v])=>k!=='scrollWidth'&&(!v.visible||v.x<0||v.right>viewport.width+1||v.height<1||(viewport.width<=430&&v.bottom>viewport.height)));
   if(m.scrollWidth>viewport.width+1)bad.push(['horizontalOverflow',m.scrollWidth]);
   if(viewport.width>430&&(m.now.x>=m.scheduled.x||Math.abs(m.now.y-m.scheduled.y)>1))bad.push(['desktopCardOrder',m]);
   if(bad.length)problems.push({path,viewport,bad});
   const photo=await verifyPhoto(page.locator('.sn-brand-ad-photo > img'),path,viewport);
   await verifyTrust(page,path,viewport);
   if (/^(?:florida-|french-notary-booking|documents\/vehicle-release)/.test(path)) {
    assert.equal(await page.locator('.sn-original-icon-rail li span').count(),4,path+' visible trust labels');
    assert.ok(await page.locator('.sn-original-icon-rail li span').evaluateAll(nodes=>nodes.every(n=>n.getBoundingClientRect().height>0&&n.textContent.trim())));
   }
   if(path==='documents/vehicle-release-authorization.html'){
    await page.goto(origin+'/'+path+'?gclid=fixture-click-123&utm_source=google&utm_medium=cpc&utm_campaign=online_notary_7872348986&utm_content=recovery_document_vehicle_release');
    for(const [service,dest] of [['premium','/premium.html'],['regular','/schedule.html']]){
     const url=new URL(await page.locator('[data-sn-choice-service="'+service+'"]').getAttribute('href'),origin);
     assert.equal(url.pathname,dest);assert.equal(url.searchParams.get('document_type'),'vehicle-release');assert.equal(url.searchParams.get('gclid'),'fixture-click-123');
     assert.equal(url.searchParams.get('utm_content'),'recovery_document_vehicle_release');
    }
    const template=new URL(await page.locator('.sn-choice-library a').getAttribute('href'),origin);
    assert.equal(template.pathname,'/documents/create.html');assert.equal(template.searchParams.get('type'),'vehicle-release');
   }
   if(viewport.width<=800){
    assert.ok(photo.y>=Math.max(m.now.bottom,m.scheduled.bottom),path+' photo must follow both choices');
    assert.ok(m.now.x<m.scheduled.x&&Math.abs(m.now.bottom-m.scheduled.bottom)<=1,path+' order and aligned buttons');
    assert.ok(Math.abs(m.extras.y-m.template.y)<=2,path+' add-ons and template should share a mobile row');
    assert.ok(m.extras.height>=43&&m.template.height>=43,path+' accessible 44-pixel tools');
    const styles=await page.evaluate(()=>{const now=getComputedStyle(document.querySelector('[data-sn-choice-service="premium"]')),scheduled=getComputedStyle(document.querySelector('[data-sn-choice-service="regular"]'));return {now:now.backgroundColor,later:scheduled.backgroundColor,border:scheduled.borderTopColor};});
    assert.equal(styles.now,'rgb(0, 39, 77)',path+' primary navy CTA');
    assert.equal(styles.later,/^(?:florida-|french-notary-booking|documents\/vehicle-release)/.test(path)?'rgb(19, 115, 58)':'rgb(255, 255, 255)',path+' secondary CTA matches approved design');
    assert.equal(styles.border,'rgb(19, 115, 58)',path+' secondary green border');
    if(viewport.width>=390&&!['start-ht.html','start-fr.html','french-notary-booking.html'].includes(path)){assert.ok(photo.y<=viewport.height-50,path+' photo starts on initial mobile screen '+photo.y);}
   }
   else assert.ok(photo.right<=m.now.x,path+' desktop photo should stay left of choices');
   console.log('PHOTO_MEASUREMENT '+JSON.stringify({path,width:viewport.width,photoTop:Math.round(photo.y),photoHeight:Math.round(photo.height),fit:photo.fit}));

   if(viewport.width===320||viewport.width===390||viewport.width===1440)await page.screenshot({path:out+'/'+path.replaceAll('/','-').replace('.html','')+'-'+viewport.width+'.png',fullPage:false});
   if(viewport.width===390||viewport.width===1440)await page.locator('.sn-top').screenshot({path:out+'/'+path.replaceAll('/','-').replace('.html','')+'-full-hero-'+viewport.width+'.png'});
   if(viewport.width===320||viewport.width===390){
    const summary=page.locator('.sn-service-add-ons summary');
    await summary.click();assert.equal(await page.locator('.sn-service-add-ons[open]').count(),1,path+' native add-on disclosure opens');
    const table=await page.locator('.sn-service-add-ons table').boundingBox(),link=await page.locator('.sn-choice-library a').boundingBox();
    assert.ok(table&&table.x>=-1&&table.x+table.width<=viewport.width+1&&table.height>0,path+' expanded table fits phone');
    assert.ok(link&&link.y>=table.y+table.height-1,path+' template stays below expanded table');
    await summary.click();assert.equal(await page.locator('.sn-service-add-ons[open]').count(),0,path+' disclosure closes');
   }
  }
  await page.goto(origin+'/start.html?service=regular&document_source=library&document_type=vehicle-release&booking_type=other&gclid=fixture-click-123&email=private@example.test&access=private');
  await page.evaluate(()=>sessionStorage.setItem('sn_phase_b_handoff',JSON.stringify({id:'fixture',token:'private-fixture-capability',document_type:'vehicle-release'})));
  const links=await page.locator('[data-sn-choice-service][data-sn-choice-document="own"]').evaluateAll(nodes=>nodes.map(n=>({service:n.dataset.snChoiceService,href:n.getAttribute('href')})));
  for(const link of links){const url=new URL(link.href,origin);assert.equal(url.searchParams.get('document_source'),'library');assert.equal(url.searchParams.get('document_type'),'vehicle-release');assert.equal(url.searchParams.get('booking_type'),'other');assert.equal(url.searchParams.get('gclid'),'fixture-click-123');assert.doesNotMatch(link.href,/private|email|access/);}
  assert.match(await page.evaluate(()=>sessionStorage.getItem('sn_phase_b_handoff')),/private-fixture-capability/);
  await page.goto(origin+'/book.html?service=regular&document_source=library&document_type=vehicle-release&booking_type=other&gclid=fixture-click-123');
  await page.waitForURL('**/start.html?**');
  assert.equal(new URL(page.url()).searchParams.has('service'),false);
  assert.equal(new URL(page.url()).searchParams.get('document_type'),'vehicle-release');
  for(const path of ['index.html','affidavit-notary.html','power-of-attorney-notary.html','fr.html','ht.html']){
   await page.goto(origin+'/'+path+'?gclid=fixture-click-123&email=private@example.test&access=private');
   const actions=page.locator('#sn-service-actions');
   const now=actions.locator('[data-sn-direct-route="premium"]'),later=actions.locator('[data-sn-direct-route="regular"]');
   for(const [link,dest] of [[now,'/premium.html'],[later,'/schedule.html']]){
    const url=new URL(await link.getAttribute('href'),origin);
    assert.equal(url.pathname,dest,path);
    assert.equal(url.searchParams.get('gclid'),'fixture-click-123');
    assert.doesNotMatch(url.href,/private|access|email/);
    if(path==='affidavit-notary.html')assert.equal(url.searchParams.get('document_type'),'affidavit');
   }
   assert.ok(await now.isVisible() && await later.isVisible());
   const rect=await actions.boundingBox();
   assert.ok(rect&&rect.x>=-1&&rect.x+rect.width<=viewport.width+1,path+' actions overflow '+JSON.stringify(rect));
   if(viewport.width<=430)assert.ok(rect.y+rect.height<=viewport.height,path+' actions below fold '+JSON.stringify(rect));
   const image=page.locator('.sn-brand-marketing-hero .sn-brand-hero-media > img');
   await verifyPhoto(image,path,viewport);
   await verifyTrust(page,path,viewport);
   await page.locator('.hero-points img').evaluateAll(nodes=>Promise.all(nodes.map(n=>n.decode())));
   assert.equal(await page.locator('.hero-points img').evaluateAll(nodes=>nodes.every(n=>n.complete&&n.naturalWidth>0&&n.getAttribute('src')==='/assets/original-trust/checkmark.png')),true,path+' local hero icons');
   assert.equal(await page.locator('header.sn-unified-header').count(),1);
   assert.equal(await page.locator('footer.sn-unified-footer').count(),1);
   if(viewport.width===320||viewport.width===390||viewport.width===1440)await page.screenshot({path:out+'/'+path.replaceAll('/','-').replace('.html','')+'-brand-'+viewport.width+'.png',fullPage:false});
  }
  if(viewport.width===390||viewport.width===1440){
   for(const path of ['affidavit-of-correction-notary.html','affidavit-of-heirship-notary.html','affidavit-of-loss-notary.html','single-status-affidavit-notary.html','documents/general-affidavit.html','documents/affidavit-of-support.html','documents/ht/general-affidavit.html']){
    await page.goto(origin+'/'+path);
    const photo=page.locator('.sn-brand-hero-media > img').first();
    await photo.scrollIntoViewIfNeeded();
    await verifyPhoto(photo,path,viewport);
    await verifyTrust(page,path,viewport,!path.startsWith('documents/'));
    if(path==='documents/general-affidavit.html')await photo.screenshot({path:out+'/general-affidavit-photo-'+viewport.width+'.png'});
   }
  }
  await page.goto(origin+'/index.html?gclid=fixture-click-123');
  await page.locator('#sn-service-actions [data-sn-direct-route="premium"]').click();await page.waitForURL('**/premium.html?**');
  assert.equal(new URL(page.url()).searchParams.get('service'),'premium');
  await page.goto(origin+'/index.html');
  await page.locator('#sn-service-actions [data-sn-direct-route="regular"]').click();await page.waitForURL('**/schedule.html?**');
  assert.equal(new URL(page.url()).searchParams.get('document_ready'),'1');
  await page.goto(origin+'/index.html');
  await page.locator('#sn-service-actions .sn-brand-template').click();await page.waitForURL('**/documents/library.html');
  await page.goto(origin+'/documents/library.html?gclid=fixture-click-123&email=private@example.test&access=private');
  const library=page.locator('#own-document-upload a');
  await library.click();
  const modal=page.locator('#sn-service-dialog[open]');
  assert.equal(await modal.count(),1);
  const modalRect=await modal.boundingBox();assert.ok(modalRect&&modalRect.x>=0&&modalRect.y>=0&&modalRect.x+modalRect.width<=viewport.width+1&&modalRect.y+modalRect.height<=viewport.height+1);
  assert.equal(new URL(await modal.locator('[data-sn-modal-service="premium"]').getAttribute('href'),origin).pathname,'/premium.html');
  assert.equal(new URL(await modal.locator('[data-sn-modal-service="regular"]').getAttribute('href'),origin).pathname,'/schedule.html');
  await page.keyboard.press('Escape');assert.equal(await modal.count(),0);
  assert.equal(await library.evaluate(a=>document.activeElement===a),true);
  await library.click();
  await modal.locator('[data-sn-modal-service="regular"]').click();await page.waitForURL('**/schedule.html?**');
  assert.doesNotMatch(page.url(),/private|access|email/);
  await page.goto(origin+'/documents/create.html?type=affidavit&booking_type=other&gclid=fixture-click-123');
  // Simulate only the confirmed staging handoff; no live PDF, appointment or payment is created.
  await page.evaluate(()=>window.SafeNotarizeServiceModal.openOrNavigate('/start.html?document_source=library&document_type=affidavit&booking_type=other'));
  assert.equal(await modal.count(),1);
  for(const service of ['premium','regular']) {
   const url=new URL(await modal.locator('[data-sn-modal-service="'+service+'"]').getAttribute('href'),origin);
   assert.equal(url.searchParams.get('document_source'),'library');assert.equal(url.searchParams.get('document_type'),'affidavit');assert.equal(url.searchParams.get('booking_type'),'other');assert.equal(url.searchParams.get('gclid'),'fixture-click-123');
  }
  if(viewport.width===320||viewport.width===390||viewport.width===1440)await page.screenshot({path:out+'/document-modal-'+viewport.width+'.png',fullPage:false});
  await modal.locator('[data-sn-modal-service="premium"]').click();await page.waitForURL('**/premium.html?**');
  assert.equal(new URL(page.url()).searchParams.get('document_source'),'library');
  await page.goto(origin+'/start-fr.html?booking_type=other&gclid=fixture-click-123&email=private@example.test&access=private');
  await page.locator('#need-btn').click();
  await page.waitForURL('**/documents/library.html?**');
  assert.equal(new URL(page.url()).searchParams.get('booking_type'),'other');
  assert.equal(new URL(page.url()).searchParams.get('lang'),'fr');
  await page.locator('a[href*="type=vehicle-release"]').first().click();
  await page.waitForURL('**/documents/create.html?**');
  assert.equal(new URL(page.url()).searchParams.get('booking_type'),'other');
  assert.equal(new URL(page.url()).searchParams.get('lang'),'fr');
  assert.equal(new URL(page.url()).searchParams.get('gclid'),'fixture-click-123');
  assert.doesNotMatch(page.url(),/private|access|email/);
  const prepared=await page.locator('#continue').getAttribute('href');
  assert.equal(new URL(prepared,origin).pathname,'/start-fr.html');
  assert.equal(new URL(prepared,origin).searchParams.get('booking_type'),'other');
  if(viewport.width===320||viewport.width===390||viewport.width===1440){
   for(const path of ['international-online-notary.html','online-notary-with-witnesses.html','documents/vehicle-bill-of-sale.html','documents/medical-consent.html','documents/ht/travel-authorization.html']){
    await page.goto(origin+'/'+path);
    const section=page.locator('.sn-preparation-note');
    assert.equal(await section.count(),1,path);
    const layout=await section.evaluate(n=>{
     const rect=n.getBoundingClientRect(),g=n.querySelector('.sn-preparation-checks');
     return {x:rect.x,right:rect.right,width:rect.width,scrollWidth:n.scrollWidth,clientWidth:n.clientWidth,columns:getComputedStyle(g).gridTemplateColumns.split(' ').length,embedded:n.classList.contains('sn-preparation-embedded'),y:rect.y,heading:n.querySelector('h2').innerText,links:[...n.querySelectorAll('a')].map(a=>({width:a.getBoundingClientRect().width,right:a.getBoundingClientRect().right})),heroBottom:document.querySelector('#sn-service-actions')?.getBoundingClientRect().bottom};
    });
    assert.ok(layout.x>=-1&&layout.right<=viewport.width+1&&layout.scrollWidth<=layout.clientWidth+1,path+' guidance overflow '+JSON.stringify(layout));
    assert.equal(layout.columns,viewport.width<=720||layout.embedded?1:3,path+' responsive guidance columns');
    assert.ok(layout.heading&&layout.links.length===2&&layout.links.every(l=>l.width>0&&l.right<=viewport.width+1),path+' readable links');
    if(layout.heroBottom!==undefined)assert.ok(layout.y>=layout.heroBottom-1,path+' guidance must follow conversion choices');
   }
  }
  await context.close();
 }

 // Exercise the private appointment using synthetic data and a fixed clock. No live appointment or payment is created.
 for(const viewport of [{width:320,height:568},{width:390,height:700},{width:1440,height:900}]){
  const context=await browser.newContext({viewport,serviceWorkers:'block'});
  const endpoint='https://safenotarize-phase-c-premium-production.karlberryj.workers.dev/scheduled/v1';
  const booking='11111111-1111-4111-8111-111111111111';
  const fixture={id:booking,state:'confirmed',confirmed:true,startTime:'2026-12-29T14:00:00Z',timeZone:'America/New_York',totalCents:2500,paidCents:0,refundedCents:0,balanceCents:2500,canPay:true,documentStatus:'received',documentCount:1,sessionPrepared:false,serviceCompleted:false,canJoinAsSigner:true,rescheduleUrl:'https://calendly.com/reschedulings/fixture'};
  const headers={'access-control-allow-origin':origin,'access-control-allow-methods':'GET,POST,OPTIONS','access-control-allow-headers':'content-type'};
  await context.route('**/*',async route=>{
   const request=route.request(),url=request.url();
   if(url.startsWith(origin))return route.continue();
   if(url===endpoint+'/config.js')return route.fulfill({contentType:'application/javascript',body:'window.SN_SCHEDULED='+JSON.stringify({enabled:true,endpoint})});
   if(url.startsWith(endpoint+'/')&&request.method()==='OPTIONS')return route.fulfill({status:204,headers});
   if(url===endpoint+'/status')return route.fulfill({json:fixture,headers});
   if(url===endpoint+'/delivery/list')return route.fulfill({json:{documents:[{id:'fixture',filename:'final.pdf'}]},headers});
   if(url===endpoint+'/delivery/file')return route.fulfill({body:Buffer.from('%PDF-1.4 synthetic final'),contentType:'application/pdf',headers});
   return route.abort();
  });
  const page=await context.newPage();
  await page.clock.install({time:new Date('2026-12-29T13:44:55Z')});
  await page.goto(origin+'/appointment.html?booking='+booking+'#resume=v1.primary.synthetic');
  await page.locator('.appointment-countdown').waitFor();
  assert.match(await page.locator('.appointment-join-state').innerText(),/8:45 AM/);
  assert.equal(await page.locator('.appointment-join-cta').count(),0);
  const checkLayout=async()=>{
   const panel=await page.locator('.appointment-join-panel').boundingBox();
   assert.ok(panel&&panel.x>=-1&&panel.x+panel.width<=viewport.width+1,'appointment join panel fits '+viewport.width);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'appointment page has no horizontal overflow '+viewport.width);
  };
  await checkLayout();
  await page.screenshot({path:out+'/appointment-countdown-'+viewport.width+'.png',fullPage:false});
  const file=page.locator('#appointment-documents input[type=file]');
  await file.setInputFiles({name:'synthetic.pdf',mimeType:'application/pdf',buffer:Buffer.from('%PDF-1.4 synthetic')});
  await page.clock.fastForward(6000);
  await page.getByText('Your session is being prepared',{exact:true}).waitFor();
  // Allow the status refresh at opening to settle before supplying a ready response.
  await page.waitForTimeout(100);
  fixture.sessionPrepared=true;fixture.joinUrl='https://app.bluenotary.us/session/synthetic';
  await page.clock.fastForward(16000);
  const join=page.locator('.appointment-join-cta');
  await join.waitFor();
  assert.equal(await join.getAttribute('href'),fixture.joinUrl);
  assert.equal(await join.getAttribute('referrerpolicy'),'no-referrer');
  assert.equal(await file.evaluate(n=>n.files.length),1,'file selection survived join refresh');
  const joinRect=await join.boundingBox(),payment=await page.locator('#appointment-payment').boundingBox();
  assert.ok(joinRect&&payment&&joinRect.height>=44&&joinRect.y+joinRect.height<payment.y,'join is the first action');
  await checkLayout();await page.screenshot({path:out+'/appointment-ready-'+viewport.width+'.png',fullPage:false});
  await file.setInputFiles([]);
  await page.clock.fastForward(3*3600000);
  await page.getByText('The joining window has ended',{exact:true}).waitFor();
  assert.equal(await join.count(),0);
  assert.match(await page.getByRole('link',{name:'Request a new time'}).getAttribute('href'),/^mailto:info@safenotarize.com/);
  await checkLayout();await page.screenshot({path:out+'/appointment-expired-'+viewport.width+'.png',fullPage:false});
  fixture.serviceCompleted=true;fixture.canDownload=true;fixture.balanceCents=0;fixture.paidCents=2500;
  await page.clock.fastForward(61000);
  const download=page.getByRole('button',{name:'Download final document'});
  await download.waitFor();
  assert.equal(await page.locator('#appointment-documents').isVisible(),false);
  assert.equal(await page.getByRole('link',{name:'Request a new time'}).count(),0);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  const event=page.waitForEvent('download');await download.click();assert.equal((await event).suggestedFilename(),'final.pdf');
  await page.screenshot({path:out+'/appointment-completed-'+viewport.width+'.png',fullPage:false});
  await context.close();
 }
 for(const width of [320,375,414,1280]){
  const context=await browser.newContext({viewport:{width,height:width===320?640:800}});
  await context.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue():route.abort());
  const page=await context.newPage();
  page.on('pageerror',e=>problems.push(e.message));
  await page.goto(origin+'/documents/vehicle-use-authorization.html?utm_source=google&utm_medium=organic&email=private');
  await page.screenshot({path:out+'/vehicle-use-'+width+'.png'});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'vehicle use layout '+width);
  for(const service of ['premium','regular']){
   const link=page.locator('.sn-drive [data-sn-direct-route="'+service+'"]');
   const dest=new URL(await link.getAttribute('href'),origin);
   const box=await link.boundingBox();
   assert.ok(box && box.height>=44 && box.y+box.height<= (width===320?640:800),'vehicle use '+service+' '+width+' '+JSON.stringify(box));
   assert.equal(dest.pathname, service==='premium'?'/premium.html':'/schedule.html');
   assert.equal(dest.searchParams.get('document_source'),'own');
   assert.equal(dest.searchParams.get('document_type'),'vehicle-use');
   assert.ok(!dest.searchParams.has('email'));
  }
  const editor=new URL(await page.locator('.sn-drive-create').getAttribute('href'),origin);
  assert.equal(editor.pathname,'/documents/create.html');
  assert.equal(editor.searchParams.get('type'),'vehicle-use');
  await page.locator('.sn-drive-upload').click();
  assert.ok(await page.locator('#sn-service-dialog').isVisible());
  await page.keyboard.press('Escape');
  await context.close();
 }
 console.log('CHOICE_MEASUREMENTS '+JSON.stringify(measurements));
 assert.deepEqual(problems,[]);
 console.log('Mobile choices, appointment hours, add-ons, desktop order, library and legacy handoffs passed.');
}finally{await browser.close();await new Promise(r=>server.close(r));}

