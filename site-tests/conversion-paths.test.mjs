import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync,existsSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {runInNewContext} from 'node:vm';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>readFileSync(resolve(root,p),'utf8');
const origin='https://safenotarize.com';
const choicePages=['start.html','start-ht.html','start-fr.html','florida-start.html','florida-affidavit-notary.html','florida-power-of-attorney-notary.html','florida-travel-consent-notary.html','french-notary-booking.html','book.html','book-ht.html'];
function allHtml(dir=root){
 return readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()&&!['.git','node_modules','site-tests'].includes(e.name)?allHtml(resolve(dir,e.name)):e.isFile()&&e.name.endsWith('.html')?[resolve(dir,e.name)]:[]);
}
test('every chooser has Notarize now first, both direct routes and shared non-preselected templates',()=>{
 for(const page of choicePages){
  const html=read(page),services=[...html.matchAll(/<article class="sn-service-card" data-sn-service="([^"]+)"/g)].map(m=>m[1]);
  assert.deepEqual(services,['premium','regular'],page);
  for(const service of services){
   const m=html.match(new RegExp('data-sn-choice-service="'+service+'" data-sn-choice-document="own" href="([^"]+)"'));
   assert.ok(m,page+' '+service);
   const next=new URL(m[1].replaceAll('&amp;','&'),origin);
   assert.equal(next.pathname,service==='premium'?'/premium.html':'/schedule.html',page);
  }
  assert.match(html,/sn-service-hours/);assert.match(html,/sn-service-add-ons/);
  assert.ok(html.indexOf('class="sn-trust"')<0||html.indexOf('class="sn-trust"')>html.indexOf('class="sn-service-add-ons"'),page+' trust follows choices');
  assert.doesNotMatch(html,/data-sn-choice-document="template"/);
 }
});
test('public links do not silently choose scheduled intake or a calendar',()=>{
 for(const file of allHtml()){
  const html=readFileSync(file,'utf8');
  for(const m of html.matchAll(/<a\b[^>]*href=(["'])([^"']+)\1[^>]*>[\s\S]*?<\/a>/gi)){
   if(m[2].includes('${'))continue;
   const url=new URL(m[2].replaceAll('&amp;','&'),origin+'/'+file.slice(root.length+1));
   if(!['safenotarize.com','www.safenotarize.com'].includes(url.hostname))continue;
   if(url.searchParams.has('order_id')||url.searchParams.get('flow')==='scheduled_v1')continue;
   assert.ok(!/^\/book(?:-ht)?(?:\.html)?$/.test(url.pathname),file+' '+m[2]);
   if(url.pathname==='/schedule.html')assert.match(m[0],/data-sn-choice-service="regular"/,file);
  }
 }
});
test('every local anchor target exists in the deployed source tree',()=>{
 for(const file of allHtml()){
  const html=readFileSync(file,'utf8');
  for(const m of html.matchAll(/<a\b[^>]*href=(["'])([^"']+)\1/gi)){
   if(m[2].includes('${'))continue;
   const url=new URL(m[2].replaceAll('&amp;','&'),origin+'/'+file.slice(root.length+1));
   if(!['safenotarize.com','www.safenotarize.com'].includes(url.hostname))continue;
   let path=decodeURIComponent(url.pathname);
   if(path.endsWith('/'))path+='index.html';
   assert.ok(existsSync(resolve(root,'.'+path))||(!path.split('/').at(-1).includes('.')&&existsSync(resolve(root,'.'+path+'.html'))),file+' '+url.pathname);
  }
 }
});
test('library handoffs always return both choices, preserving public context and keeping capabilities private',()=>{
 const script=read('assets/document-service-links.js').replaceAll('export ','');
 for(const lang of ['en','ht','fr'])for(const previous of ['regular','premium'])for(const saved of [true,false]){
  const location=new URL('/documents/create.html?service='+previous+'&lang='+lang+'&booking_type=other&gclid=fixture-click-123&email=private@example.test&access=private&order_id=private&utm_content=rec12345678901234',origin);
  const context={URL,URLSearchParams,location,document:{documentElement:{lang},querySelectorAll:()=>[]}};
  runInNewContext(script+";globalThis.result=documentBookingUrl("+JSON.stringify({language:lang,documentType:'vehicle-release',saved})+");",context);
  const next=new URL(context.result,origin);
  assert.equal(next.pathname,lang==='en'?'/start.html':'/start-'+lang+'.html');
  assert.equal(next.searchParams.get('document_type'),'vehicle-release');
  assert.equal(next.searchParams.get('document_source'),saved?'library':'official');
  assert.equal(next.searchParams.get('booking_type'),'other');
  assert.equal(next.searchParams.get('gclid'),'fixture-click-123');
  assert.equal(next.searchParams.has('service'),false);
  assert.doesNotMatch(next.href,/private|access|email|order_id|utm_content/);
 }
});
test('legacy link enhancement preserves context without touching a confirmed intake or existing order',()=>{
 const links=['/book.html?service=regular&document_source=library&document_type=vehicle-release','/book.html?service=regular&flow=scheduled_v1','/book.html?order_id=rec12345678901234'].map(path=>({
  href:origin+path,getAttribute(){return this.href},setAttribute(_key,value){this.href=value}
 }));
 runInNewContext(read('assets/scheduled-route.js'),{URL,URLSearchParams,location:new URL('/fr.html?booking_type=other&gclid=fixture-click-123',origin),
  document:{documentElement:{lang:'fr'},body:{},querySelectorAll:()=>links},MutationObserver:class{observe(){}}});
 const next=new URL(links[0].href,origin);
 assert.equal(next.pathname,'/start-fr.html');assert.equal(next.searchParams.get('document_type'),'vehicle-release');
 assert.equal(next.searchParams.get('booking_type'),'other');assert.equal(next.searchParams.has('service'),false);
 assert.match(links[1].href,/flow=scheduled_v1/);assert.match(links[2].href,/order_id=rec12345678901234/);
});

test('preparing another document keeps booker mode and language, and does not carry a previous service',()=>{
 const link={href:origin+'/documents/create.html?type=vehicle-release&service=premium',getAttribute(){return this.href},setAttribute(_key,value){this.href=value}};
 runInNewContext(read('assets/scheduled-route.js'),{URL,URLSearchParams,location:new URL('/documents/library.html?booking_type=other&lang=fr&gclid=fixture-click-123&email=private@example.test&access=private',origin),
  document:{documentElement:{lang:'en'},body:{},querySelectorAll:()=>[link]},MutationObserver:class{observe(){}}});
 const next=new URL(link.href,origin);
 assert.equal(next.pathname,'/documents/create.html');assert.equal(next.searchParams.get('type'),'vehicle-release');
 assert.equal(next.searchParams.get('booking_type'),'other');assert.equal(next.searchParams.get('lang'),'fr');
 assert.equal(next.searchParams.get('gclid'),'fixture-click-123');assert.equal(next.searchParams.has('service'),false);
 assert.doesNotMatch(next.href,/private|access|email/);
});
