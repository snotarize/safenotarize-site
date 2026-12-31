import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
const source = readFileSync(new URL('../assets/scheduled.js', import.meta.url), 'utf8');
const id = '11111111-1111-4111-8111-111111111111', start = Date.parse('2026-12-29T14:00:00Z');
const safeLink = 'https://app.bluenotary.us/session/synthetic';
class Element {
  constructor(tag = 'div') { this.tag = tag; this.children = []; this.files = []; this.attributes = {}; this.listeners = new Map(); this.textContent = ''; this.hidden = false; }
  append(...children) { this.children.push(...children); }
  replaceChildren(...children) { this.children = [...children]; }
  setAttribute(k,v) { this.attributes[k] = v; }
  addEventListener(k,v) { this.listeners.set(k,v); }
  blur() {}
}
const descendants = el => [el, ...el.children.flatMap(descendants)];
const get = (el, name) => descendants(el).find(x => x.className?.split(' ').includes(name));
const allText = el => descendants(el).map(x=>x.textContent).join(' ');
async function fixture({role='primary', now=start-15*60_000-5000, lang='en', patch={}}={}) {
  let time=now, interval, statusRequests=0, paymentRequests=0, deliveryRequests=0, selected=[], current = {
    id, confirmed:true, state:'confirmed', startTime:new Date(start).toISOString(),timeZone:'America/New_York',
    totalCents:2500, paidCents:0, refundedCents:0, balanceCents:2500, canPay:true, documentStatus:'received',
    documentCount:1, serviceCompleted:false, sessionPrepared:false, ...patch
  };
  const elements = new Map(), el = name => {if (!elements.has(name)) elements.set(name,new Element());return elements.get(name);};
  const storage = new Map([['sn_scheduled_access_'+id,JSON.stringify(role==='booker'?'a'.repeat(64):'v1.'+role+'.synthetic')]]);
  class Clock extends Date { static now(){return time;} constructor(...args){super(...(args.length?args:[time]));} }
  const window = { SN_SCHEDULED:{enabled:true,endpoint:'https://safenotarize-phase-c-premium-production.karlberryj.workers.dev/scheduled/v1'},addEventListener(){} };
  runInNewContext(source,{
    window, location:{pathname:'/appointment.html',search:'?booking='+id+'&lang='+lang,hash:'',origin:'https://safenotarize.com'},
    document:{documentElement:{lang},getElementById:el,createElement:tag=>new Element(tag),visibilityState:'visible',addEventListener(){},
      querySelectorAll:()=>selected,activeElement:null},
    sessionStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},
    URL,URLSearchParams,Intl,Date:Clock,FormData,AbortSignal,crypto,setTimeout,setInterval:(fn)=>{interval=fn;},
    fetch:async (u)=>{if(u.endsWith('/status'))statusRequests++;if(u.endsWith('/payment'))paymentRequests++;if(u.endsWith('/delivery/list')){deliveryRequests++;return{ok:true,json:async()=>({documents:[{id:'fixture',filename:'final.pdf'}]})}}return{ok:true,json:async()=>({...current})}}
  });
  const flush=()=>new Promise(resolve=>setImmediate(resolve));
  await flush();
  return {el, panel:()=>get(el('appointment-details'),'appointment-join-panel'), update:v=>Object.assign(current,v),
    tick:async ms=>{time+=ms;interval();await flush();}, select:file=>{selected=[file];},
    get statusRequests(){return statusRequests;}, get paymentRequests(){return paymentRequests;}, get deliveryRequests(){return deliveryRequests;}};
}
test('signer sees countdown, joining opens 15 minutes early, automatic poll reveals only server-authorized link',async()=>{
  const p=await fixture(), panel=p.panel();
  assert.match(allText(panel),/Joining opens at 8:45 AM/);
  assert.match(get(panel,'appointment-countdown').textContent,/Opens in 0m [1-5]s/);
  assert.equal(get(panel,'appointment-join-cta'),undefined);
  const before=p.statusRequests;
  await p.tick(5000);
  assert.match(allText(panel),/Your session is being prepared/);
  assert.equal(p.statusRequests,before+1);
  const docs=p.el('appointment-documents'), file=descendants(docs).find(x=>x.type==='file');
  file.files=[{name:'synthetic.pdf'}];p.select(file);
  p.update({joinUrl:safeLink,sessionPrepared:true});
  await p.tick(15000);
  assert.equal(get(panel,'appointment-join-cta').href,safeLink);
  assert.equal(get(panel,'appointment-join-cta').referrerPolicy,'no-referrer');
  assert.equal(descendants(docs).find(x=>x.type==='file'),file);
  assert.equal(file.files.length,1);
});
test('booker receives management instructions without claiming access; self-booker can still use a server-authorized join link',async()=>{
  const p=await fixture({role:'booker'});
  assert.match(allText(p.panel()),/Manage your booking/);
  assert.match(allText(p.panel()),/each signer must use their personal link/);
  assert.equal(get(p.panel(),'appointment-join-cta'),undefined);
  p.update({joinUrl:safeLink});await p.tick(5000);
  assert.equal(get(p.panel(),'appointment-join-cta').href,safeLink);
});
test('manual check cannot expose an unsafe URL and shows the safe link when supplied',async()=>{
  const p=await fixture({now:start-10*60_000,patch:{joinUrl:'https://app.bluenotary.us.evil.test/fixture'}});
  assert.equal(get(p.panel(),'appointment-join-cta'),undefined);
  assert.ok(get(p.panel(),'appointment-check'));
  p.update({joinUrl:safeLink});
  await get(p.panel(),'appointment-check').listeners.get('click')();
  assert.equal(get(p.panel(),'appointment-join-cta').href,safeLink);
  assert.equal(p.statusRequests,2);
});
test('join panel does not survive cancellation or an expired join window',async()=>{
  const p=await fixture({now:start+2*60*60_000+1000});
  assert.match(allText(p.panel()),/joining window has ended/);
  assert.equal(get(p.panel(),'appointment-join-cta'),undefined);
  p.update({state:'canceled',confirmed:false});await p.tick(60000);
  assert.equal(p.panel().hidden,true);
  assert.equal(p.el('appointment-payment').hidden,true);
  assert.equal(p.el('appointment-documents').hidden,true);
});
test('English, French and Creole signers see localized countdowns',async()=>{
  for(const [lang,phrase] of [['en','Opens in'],['fr','Ouverture dans'],['ht','Tan ki rete']]) {
    const p=await fixture({lang});
    assert.ok(get(p.panel(),'appointment-countdown').textContent.includes(phrase));
  }
});
test('advance payment remains optional and selecting pay at appointment does not disable the button permanently',async()=>{
  const p=await fixture({now:start-600000});
  const button=descendants(p.el('appointment-payment')).find(x=>x.textContent==='Pay at appointment');
  assert.ok(button);await button.listeners.get('click')();
  assert.equal(p.paymentRequests,1);
  assert.equal(button.disabled,false);
});

test('past appointment offers authorized reschedule with a support fallback; a stale join URL cannot reopen it',async()=>{
  const p=await fixture({now:start+2*3600000+1,patch:{joinUrl:safeLink,canJoinAsSigner:true,rescheduleUrl:'https://calendly.com/reschedulings/fixture'}});
  assert.equal(get(p.panel(),'appointment-join-cta'),undefined);
  assert.match(get(p.panel(),'appointment-reschedule').href,/^mailto:info@safenotarize.com/);
  const upcoming=await fixture({patch:{rescheduleUrl:'https://calendly.com/reschedulings/fixture'}});
  assert.equal(get(upcoming.panel(),'appointment-reschedule').href,'https://calendly.com/reschedulings/fixture');
  assert.match(allText(p.panel()),/8:45 AM.*11:00 AM/);
  const q=await fixture({now:start+2*3600000+1,patch:{rescheduleUrl:'https://calendly.com.evil.test/fixture'}});
  assert.match(get(q.panel(),'appointment-reschedule').href,/^mailto:info@safenotarize.com/);
});
test('document delivery is separate, role-authorized, and does not show uploads, joins, or rebooking controls after completion',async()=>{
  const p=await fixture({role:'d0',patch:{serviceCompleted:true,canDownload:true,balanceCents:0,paidCents:2500,rescheduleUrl:'https://calendly.com/reschedulings/fixture'}});
  assert.equal(p.deliveryRequests,1);
  assert.equal(p.el('appointment-delivery').hidden,false);
  assert.match(allText(p.el('appointment-delivery')),/Download final document/);
  assert.equal(p.el('appointment-documents').hidden,true);
  assert.equal(p.el('appointment-payment').hidden,true);
  assert.equal(p.panel().hidden,true);
  const q=await fixture({patch:{serviceCompleted:true,canDownload:false,balanceCents:2500}});
  assert.equal(q.deliveryRequests,0);
  assert.match(allText(q.el('appointment-delivery')),/after payment and verification/);
  assert.match(allText(q.el('appointment-payment')),/Pay now/);
  assert.doesNotMatch(allText(q.el('appointment-payment')),/Pay at appointment/);
  assert.equal(q.el('appointment-documents').hidden,true);
});
test('separate booker and additional signer see only permitted session actions',async()=>{
  const p=await fixture({role:'booker',patch:{canJoinAsSigner:true}});
  assert.ok(get(p.panel(),'appointment-countdown'));
  const q=await fixture({role:'s1',patch:{canJoinAsSigner:true,rescheduleUrl:'https://calendly.com/reschedulings/fixture'}});
  assert.equal(get(q.panel(),'appointment-reschedule'),undefined);
});

test('a new invoice appears during a call without losing selected files or requesting another checkout',async()=>{
  const p=await fixture({now:start,patch:{canJoinAsSigner:true,joinUrl:safeLink}});
  assert.equal(get(p.panel(),'appointment-join-cta').target,'_blank');
  const file=descendants(p.el('appointment-documents')).find(x=>x.type==='file');
  file.files=[{name:'synthetic.pdf'}];p.select(file);
  p.update({paymentState:'invoice_pending',canPay:false,totalCents:3500,paidCents:2500,balanceCents:1000});
  await p.tick(15000);
  assert.equal(get(p.el('appointment-payment'),'pay-actions'),undefined);
  p.update({paymentState:'invoice_open',canPay:true});
  await p.tick(15000);
  assert.match(allText(p.el('appointment-payment')),/Pay invoice · \$10\.00/);
  assert.doesNotMatch(allText(p.el('appointment-payment')),/Pay at appointment/);
  assert.equal(file,descendants(p.el('appointment-documents')).find(x=>x.type==='file'));
  assert.equal(p.paymentRequests,0);
  p.update({paymentState:'invoice_pending',paidCents:3500,balanceCents:0,canPay:false});
  await p.tick(15000);
  assert.match(allText(p.el('appointment-payment')),/Payment received/);
  assert.equal(get(p.el('appointment-payment'),'pay-actions'),undefined);
  assert.equal(allText(p.el('invoice-alert')),'');
  p.update({serviceCompleted:true,canDownload:true});
  await p.tick(15000);
  assert.equal(p.el('appointment-documents').hidden,true);
  assert.equal(p.deliveryRequests,1);
});
test('the portal withholds an invoice when the amount is inconsistent and withholds PDF access until settled',async()=>{
  const p=await fixture({patch:{paymentState:'invoice_open',paidCents:500,balanceCents:2500,canDownload:true}});
  assert.equal(get(p.el('appointment-payment'),'pay-actions'),undefined);
  assert.equal(p.deliveryRequests,0);
  p.update({serviceCompleted:true});await p.tick(60000);
  assert.equal(p.deliveryRequests,0);
});
test('no stale download or payment actions survive cancellation, an unrelated booking response or an additional signer view',async()=>{
  const p=await fixture({patch:{serviceCompleted:true,canDownload:true,balanceCents:0,paidCents:2500}});
  assert.equal(p.deliveryRequests,1);
  p.update({confirmed:false,state:'canceled'});await p.tick(60000);
  assert.equal(get(p.el('appointment-delivery'),'appointment-download'),undefined);
  for(const role of ['s1','d0']){
    const page=await fixture({role,patch:{canPay:true,rescheduleUrl:'https://calendly.com/reschedulings/synthetic'}});
    assert.equal(page.el('appointment-payment').hidden,true);
    assert.equal(page.el('appointment-documents').hidden,true);
    assert.equal(get(page.panel(),'appointment-reschedule'),undefined);
  }
  const q=await fixture({patch:{id:'22222222-2222-4222-8222-222222222222',canDownload:true}});
  assert.equal(q.deliveryRequests,0);
  assert.equal(q.el('appointment-details').hidden,true);
  assert.equal(q.el('appointment-payment').hidden,true);
});
