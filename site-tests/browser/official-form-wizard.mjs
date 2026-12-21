import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,mkdir} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {pathToFileURL} from 'node:url';
import pdfLib from '../../assets/official-forms/vendor/pdf-lib-1.17.1.min.js';
const {chromium}=await import(pathToFileURL(process.env.SN_PLAYWRIGHT_MODULE).href);
const root=process.cwd(),out=process.env.SN_SCREENSHOTS||'/tmp/sn-official-screenshots';
await mkdir(out,{recursive:true});
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.pdf':'application/pdf','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml'};
const server=createServer(async(req,res)=>{
 const file=resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
 if(!file.startsWith(root+'/')){res.writeHead(403).end();return}
 try{const body=await readFile(file);res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream'}).end(body)}catch{res.writeHead(404).end()}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch(process.env.SN_CHROMIUM_EXECUTABLE?{executablePath:process.env.SN_CHROMIUM_EXECUTABLE,headless:true,args:['--no-sandbox']}:{headless:true});
const fixtures=[
 ['ds-3053','/documents/create/ds-3053.html',2],
 ['declaration-of-domicile','/documents/create/orange-county.html?type=declaration-of-domicile',1],
 ['notice-of-commencement','/documents/create/orange-county.html?type=notice-of-commencement',1],
 ['notice-of-termination','/documents/create/orange-county.html?type=notice-of-termination',1],
 ['ps-1583','/documents/create/ps-1583.html',2]
];
const {PDFDocument}=pdfLib;
async function fill(page){
 const inputs=page.locator('.official-step:visible :is(input,select,textarea):enabled:visible');
 for(let i=0;i<await inputs.count();i++){
  const input=inputs.nth(i),info=await input.evaluate(el=>({id:el.id,type:el.type,tag:el.tagName,required:el.required}));
  if(!info.required||info.type==='checkbox')continue;
  if(info.tag==='SELECT')await input.selectOption({index:info.id==='service'?2:1});
  else if(info.type==='date')await input.fill(info.id==='birthdate'?'2018-05-04':'2025-05-04');
  else if(info.type==='email')await input.fill('a@example.test');
  else if(info.type==='tel'||/Phone|phone/.test(info.id))await input.fill('4075550100');
  else await input.fill(/zip/i.test(info.id)?'32801':/state/i.test(info.id)?'FL':'A Test');
 }
}
try{
 const context=await browser.newContext({viewport:{width:390,height:740},acceptDownloads:true});
 await context.route('**/*',route=>route.request().url().startsWith(origin)?route.continue():route.abort());
 const page=await context.newPage();
 for(const [slug,path,count] of fixtures){
  for(const lang of ['en','ht']){
   let errors=[];const listener=e=>errors.push(e.message);page.on('pageerror',listener);
   await page.goto(origin+path+(lang==='ht'?(path.includes('?')?'&':'?')+'lang=ht':''),{waitUntil:'domcontentloaded'});
   await page.locator('form:not([hidden]) .official-step:visible').waitFor({timeout:10000});
   // Use the real official PDF and real PDF library. Mock only the network handoff.
   await page.evaluate(()=>{const h=window.SafeNotarizeDocumentHandoff;h.enabled=()=>true;h.stage=async(blob,name,type)=>{window.__staged={size:blob.size,name,type};};h.canBook=()=>true;});
   assert.equal(await page.evaluate(()=>document.documentElement.lang),lang);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   if(lang==='en')await page.screenshot({path:out+'/'+slug+'-mobile.png'});
   // Required validation should not permit skipping the first group.
   const forward=page.locator('form .actions button.secondary + button.primary');
   if(await forward.isVisible()){await forward.click();assert.match(await page.locator('.official-count').innerText(),/1/);}
   let attempts=0;
   while(await page.locator('form:not([hidden])').isVisible() && attempts++<60){
    await fill(page);
    if(slug==='ds-3053' && lang==='ht' && await page.locator('#second-parent').isVisible()){await page.locator('#second-parent').check();await page.locator('#same-contact').check();await fill(page);}
    if(await forward.isVisible())await forward.click();else{await page.locator('#review-button').click();break;}
   }
   await page.locator('#review:not([hidden])').waitFor({timeout:10000});
   const [file]=await Promise.all([page.waitForEvent('download'),page.locator('#pdf-copy').click()]);
   const bytes=await readFile(await file.path());
   const pdf=await PDFDocument.load(Uint8Array.from(bytes));assert.equal(pdf.getPageCount(),count,slug);
   assert.ok(bytes.length>10000);
   const filename=await page.locator('#pdf-copy').getAttribute('download');assert.ok(filename.endsWith('.pdf'));
   assert.equal(await page.evaluate(()=>window.__staged),undefined);
   await page.locator('#continue-button').click();
   await page.locator('#sn-service-dialog[open]').waitFor();
   assert.deepEqual(await page.locator('#sn-service-dialog [data-sn-modal-service]').evaluateAll(nodes=>nodes.map(n=>new URL(n.href).pathname)),['/premium.html','/schedule.html']);
   assert.equal(await page.evaluate(()=>window.__staged.type),slug);
   assert.equal(await page.evaluate(()=>window.__staged.size),bytes.length);
   await page.locator('#sn-service-dialog .sn-dialog-close').click();
   await page.locator('#edit-button').click();
   assert.ok(await page.locator('form .official-step:visible').isVisible());
   assert.equal(errors.length,0,slug+' browser errors '+errors.join('; '));
   page.off('pageerror',listener);
  }
 }
 await page.goto(origin+'/documents/create/orange-county.html');await page.locator('#county-chooser').waitFor();
 assert.equal(await page.locator('[data-county-option]').count(),3);
 for(const width of [320,1440]){
  await page.setViewportSize({width,height:800});
  for(const [slug,path] of fixtures){
   await page.goto(origin+path);await page.locator('form .official-step:visible').waitFor();
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),slug+' overflow at '+width);
  }
 }
 console.log('PASS: official form chooser and 10 complete real official PDFs with handoff choices; 10 narrow/desktop checks.');
 await context.close();
}finally{await browser.close();await new Promise(r=>server.close(r));}
