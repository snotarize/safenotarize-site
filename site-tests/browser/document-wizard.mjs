import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,mkdir} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {pathToFileURL} from 'node:url';
const {chromium}=await import(pathToFileURL(process.env.SN_PLAYWRIGHT_MODULE).href);
const root=process.cwd(), out=process.env.SN_SCREENSHOTS||'/tmp/sn-wizard-screenshots';
await mkdir(out,{recursive:true});
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml'};
const server=createServer(async(req,res)=>{
 const file=resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
 if(!file.startsWith(root+'/')) {res.writeHead(403).end();return;}
 try{res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream'}).end(await readFile(file));}catch{res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch(process.env.SN_CHROMIUM_EXECUTABLE ? {executablePath:process.env.SN_CHROMIUM_EXECUTABLE,headless:true,args:['--no-sandbox']} : {headless:true});
const dynamic=['custom','affidavit','general-consent','information-release','child-travel-consent','proof-of-residency','letter-of-authorization','financial-support','vehicle-release','vehicle-use','identity-affidavit','name-affidavit','medical-consent','travel-authorization'];
const staticSlugs=['affidavit-of-support','business-authorization-letter','child-passport-consent','employment-verification-letter','invitation-letter','minor-medical-consent','proof-of-residency-affidavit','temporary-guardianship-authorization','vehicle-bill-of-sale','vehicle-gift-affidavit'];
const allPaths=[...dynamic.map(t=>'/documents/create.html?type='+t),...[...dynamic,...staticSlugs].map(t=>'/documents/create-ht.html?type='+t),...staticSlugs.map(t=>'/documents/create/'+t+'.html')];
const pdfFixture=`window.jspdf={jsPDF:class{
 constructor(){this.record=[];}setFont(){}setFontSize(){}setDrawColor(){}setLineWidth(){}addPage(){}line(){}rect(){}
 splitTextToSize(text){return [String(text)];}
 text(text){this.record.push(String(text));}
 output(){window.__pdfText=this.record.join('\\n');return new Blob([window.__pdfText],{type:'application/pdf'});}
 save(name){window.__pdfDownload={name,text:this.record.join('\\n')};}
}};`;
let checked=0;
async function noOverflow(page,width,path){
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),path+' horizontal overflow '+width);
}
async function configure(context) {
 await context.route('**/*',async route=>{
   const url=route.request().url();
   if(url.startsWith(origin))return route.continue();
   if(url.includes('/jspdf/')) return route.fulfill({contentType:'application/javascript',body:pdfFixture});
   return route.abort();
 });
}
async function fillVisible(page) {
 const controls=page.locator('.sn-wizard-step:not([hidden]) :is(input,textarea,select)');
 for(let i=0;i<await controls.count();i++){
    const c=controls.nth(i);if(!await c.isVisible())continue;
    const info=await c.evaluate(e=>({type:e.type,id:e.id,tag:e.tagName,min:e.min,max:e.max,required:e.required}));
    if(!info.required)continue;
    if(info.tag==='SELECT')await c.selectOption({index:1});
    else if(info.type==='date')await c.fill(info.min||'2025-05-04');
    else if(info.type==='number')await c.fill(info.min||'123');
    else if(info.type==='email')await c.fill('fixture@example.test');
    else if(info.type==='tel')await c.fill('4075550100');
    else await c.fill('Fixture '+info.id+' content');
 }
}
async function testCreator(page,path,width,full=false){
 await page.goto(origin+path,{waitUntil:'domcontentloaded'});
 await page.locator('.sn-wizard-step:not([hidden])').waitFor();
 const initial=await page.locator('#form :is(input,textarea,select)').count();
 assert.ok(initial>0,path+' has controls');
 const total=await page.locator('.sn-wizard-step').count();
 assert.equal(await page.locator('.sn-wizard-step:not([hidden])').count(),1,path);
 assert.ok(await page.locator('.sn-wizard-step:not([hidden]) .field').count()<=4,path+' too many visible questions');
 assert.equal(await page.locator('.preview').isVisible(),false,path+' preview hidden while editing');
 await noOverflow(page,width,path);
 if(full || path.includes('proof-of-residency-affidavit') || path.includes('letter-of-authorization') || path.includes('vehicle-release')){
   const next=page.locator('.sn-wizard-next');
   // Required validation cannot be skipped.
   const firstRequired=page.locator('.sn-wizard-step:not([hidden]) [required]').first();
   if(await firstRequired.count()){
      await next.click();assert.match(await page.locator('.sn-wizard-count').innerText(),/1/);
   }
   let firstId;
   for(let step=0;step<total;step++){
     await fillVisible(page);
     if(step===0)firstId=await page.locator('.sn-wizard-step:not([hidden]) [required]').first().getAttribute('id');
     if(step===1&&firstId){
       await page.locator('.sn-wizard-back:visible').first().click();
       assert.ok((await page.locator('#'+firstId).inputValue()).length>0,'previous answer preserved');
       await next.click();
     }
     await noOverflow(page,width,path);
     await next.click();
   }
   assert.equal(await page.locator('.preview').isVisible(),true,path+' review visible');
   assert.equal(await page.locator('.editor').isVisible(),false,path+' form not shown on review');
   assert.equal(await page.locator('#form :is(input,textarea,select)').count(),initial,path+' all original fields preserved');
   assert.match(await page.locator('#paper').innerText(),/Fixture|2025/,path+' preview contains entered values');
   await noOverflow(page,width,path);
   const edit=page.locator('.sn-wizard-review-head button');
   await edit.click();assert.equal(await page.locator('.sn-wizard-edit-list').isVisible(),true);
   if(full){
     // Only use synthetic data and a local PDF test double. No network handoff.
     await page.evaluate(()=>{
       window.__stageCount=0;
       window.SafeNotarizeDocumentHandoff.enabled=()=>true;
       window.SafeNotarizeDocumentHandoff.stage=async(blob,name,slug,form)=>{
         window.__stageCount++;window.__staged={type:blob.type,name,slug,fields:[...form.querySelectorAll('input,textarea,select')].map(e=>e.value)};
       };
     });
     await edit.click();
     await page.locator('#sn-download-copy').click();
     await page.waitForFunction(()=>window.__pdfDownload?.name.endsWith('.pdf'));
     assert.equal(await page.evaluate(()=>window.__stageCount),0,'free copy never stages');
     await page.locator('#download').click();
     await page.locator('#sn-service-dialog[open]').waitFor();
     assert.equal(await page.evaluate(()=>window.__stageCount),1,'notarization stages once');
     const routes=await page.locator('#sn-service-dialog [data-sn-modal-service]').evaluateAll(nodes=>nodes.map(n=>new URL(n.href).pathname));
     assert.deepEqual(routes,['/premium.html','/schedule.html']);
     await page.locator('#sn-service-dialog .sn-dialog-close').click();
   }
 }
 checked++;
}
try{
 const context=await browser.newContext({viewport:{width:390,height:740}});
 await configure(context);const page=await context.newPage();
 for(const p of allPaths)await testCreator(page,p,390,true);
 for(const width of [320,430,1440]){
   await page.setViewportSize({width,height:width===320?568:900});
   for(const path of ['/documents/create/proof-of-residency-affidavit.html','/documents/create.html?type=letter-of-authorization','/documents/create.html?type=vehicle-release','/documents/create-ht.html?type=proof-of-residency-affidavit']){
     await page.goto(origin+path);
     await page.locator('.sn-wizard-step:not([hidden])').waitFor();await noOverflow(page,width,path);
     if(path.includes('proof-of-residency-affidavit.html'))await page.screenshot({path:out+'/residency-step-'+width+'.png'});
     await testCreator(page,path,width);
   }
 }
 for(const width of [320,390,1440]){
   await page.setViewportSize({width,height:800});
   for(const lang of ['','-ht']){
      await page.goto(origin+'/documents/library'+lang+'.html');
      await page.locator('.library-more').waitFor();
      assert.equal(await page.locator('#template-links li:not([hidden])').count(),8);
      await page.locator('.library-more').click();assert.ok(await page.locator('#template-links li:not([hidden])').count()>8);
      await page.locator('.library-more').click();assert.equal(await page.locator('#template-links li:not([hidden])').count(),8);
      await page.locator('#document-search').fill('vehicle release');
      assert.ok(await page.locator('#template-links li:not([hidden]) a').count()>0);
      assert.equal(await page.locator('.library-more').isVisible(),false);
      await page.locator('#clear-search').click();
      await noOverflow(page,width,'library'+lang);
      if(!lang&&width===390)await page.screenshot({path:out+'/library-mobile.png'});
   }
 }
 console.log('PASS: '+checked+' creator/viewport walkthroughs, both library languages, mock PDF copy and both notarization routes');
 await context.close();
}finally{await browser.close();await new Promise(r=>server.close(r));}
