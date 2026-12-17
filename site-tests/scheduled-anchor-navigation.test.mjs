import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
const origin='https://safenotarize.com';
const source=readFileSync(new URL('../assets/scheduled-route.js',import.meta.url),'utf8');
function render(path, hrefs, lang='en') {
 const location=new URL(path,origin);
 const links=hrefs.map(raw=>({raw,get href(){return new URL(this.raw,location).href},getAttribute(){return this.raw},setAttribute(_name,value){this.raw=value}}));
 runInNewContext(source,{URL,URLSearchParams,location,document:{documentElement:{lang},body:{},querySelectorAll:()=>links},MutationObserver:class{observe(){}}});
 return links.map(link=>link.raw);
}
for(const [path,lang] of [['/start.html','en'],['/start-ht.html','ht'],['/start-fr.html','fr'],['/florida-start.html','en'],['/documents/library.html','en']]) {
 test(`${path} preserves native same-page navigation and accessibility anchors`,()=>{
  const hashes=['#services','#how-it-works','#faq','#'];
  assert.deepEqual(render(path+'?document_source=library&booking_type=other&gclid=fixture-click-123',hashes,lang),hashes);
 });
}
test('rewritten conversion targets keep valid fragments and allowed context, but not previously selected services or private parameters',()=>{
 const [legacy,entry,document]=render('/index.html?booking_type=other&gclid=fixture-click-123',['/book.html?service=regular&email=private%40example.test#services','/start.html?document_type=vehicle-release#faq','/documents/library.html?order_id=private-order#search']);
 const a=new URL(legacy,origin),b=new URL(entry,origin);
 assert.equal(a.pathname,'/start.html');assert.equal(a.hash,'#services');assert.equal(a.searchParams.get('booking_type'),'other');assert.equal(a.searchParams.get('gclid'),'fixture-click-123');assert.equal(a.searchParams.has('service'),false);assert.equal(a.searchParams.has('email'),false);
 assert.equal(b.hash,'#faq');assert.equal(b.searchParams.get('document_type'),'vehicle-release');
 assert.equal(document,'/documents/library.html?order_id=private-order#search');
});
test('existing scheduled intake, existing orders, and direct service links remain untouched',()=>{
 const paths=['/book.html?flow=scheduled_v1&service=regular','/book.html?order_id=private-order','#faq','/schedule.html?service=regular&document_ready=1','/premium.html?service=premium'];
 assert.deepEqual(render('/start.html?gclid=fixture-click-123',paths),paths);
});
