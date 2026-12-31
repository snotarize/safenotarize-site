import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const read = path => readFileSync(new URL('../'+path,import.meta.url),'utf8');
const entry=read('assets/scheduled-portal.js'),site='https://safenotarize.com';
const id='11111111-1111-4111-8111-111111111111';
const resume='1999999999.primary.'+'a'.repeat(64);
const instant='1999999999.'+'b'.repeat(64);
const token='4'.repeat(64);
const endpoint='https://safenotarize-phase-c-premium-production.karlberryj.workers.dev';
const request=endpoint+'/scheduled/v1/portal/request',open=endpoint+'/scheduled/v1/portal/open';
function fixture({search='',hash='',status=202,reply={accepted:true},proof=true}={}) {
  const elements=new Map(),events=new Map(),navigations=[],removed=[],calls=[];
  const byId=id=>{
    if(!elements.has(id))elements.set(id,{hidden:true,attributes:{},events:{},validity:{valid:true},
      setAttribute(k,v){this.attributes[k]=v;},removeAttribute(k){delete this.attributes[k];},focus(){},
      replaceChildren(){},querySelector:byId,addEventListener(k,v){this.events[k]=v;}});
    return elements.get(id);
  };
  let verify;
  const window={SN_SCHEDULED:{siteKey:'fixture'},turnstile:{
    render(el,opts){assert.equal(opts.action,'portal_access');verify=opts;return 'id';},
    execute(){proof?verify.callback('fixture-token'):verify['error-callback']();},remove(){}
  },addEventListener:(k,f)=>events.set(k,f)};
  const document={getElementById:byId,documentElement:{},querySelectorAll:()=>[],querySelector:()=>null};
  const go=value=>navigations.push(value);
  const location={origin:site,search,hash,replace:go,assign:go};
  const fetch=async(url,options)=>{
    calls.push({url,options,data:JSON.parse(options.body),hash:location.hash});
    return {ok:status<300,status,json:async()=>reply};
  };
  runInNewContext(entry,{URL,URLSearchParams,document,window,location,fetch,AbortSignal,
    history:{replaceState(_a,_b,url){location.hash='';location.search=new URL(url,site).search;}},
    sessionStorage:{removeItem:k=>removed.push(k)},setTimeout(){},clearTimeout(){},setInterval(){},clearInterval(){}});
  return {byId,window,document,navigations,removed,calls,async submit(value){
    byId('portal-email').value=value;
    byId('portal-form').events.submit({preventDefault(){}});
    await new Promise(setImmediate);
  }};
}
test('public entry uses email only and has no analytics, link paste or owner API',()=>{
  const {byId,navigations,calls}=fixture();
  assert.equal(byId('portal-entry').hidden,false);assert.equal(byId('portal-session').hidden,true);
  assert.deepEqual(navigations,[]);assert.deepEqual(calls,[]);
  const html=read('appointment.html');
  assert.match(html,/name="referrer" content="no-referrer"/);
  assert.match(html,/noindex,nofollow/);
  assert.match(html,/form-action 'none'/);
  assert.match(html,/type="email" inputmode="email" autocomplete="email"/);
  assert.doesNotMatch(html+entry,/type="url"|portal-link|paste it|google-ads|ga4-|tawk|airtable|chatgpt\.site|\/api\/session|localStorage/i);
});
test('emails are sent only by guarded POST, followed by a generic inbox message and cooldown',async()=>{
  for(const search of ['','?lang=ht&service=premium','?lang=fr']){
    const f=fixture({search});
    await f.submit(' Client@Example.Test ');
    assert.equal(f.calls.length,1);
    const [{url,data,options}]=f.calls;
    assert.equal(url,request);assert.equal(data.email,'client@example.test');
    assert.equal(data.service,search.includes('premium')?'premium':'all');
    assert.equal(data.turnstile,'fixture-token');assert.equal(options.method,'POST');
    assert.equal(options.credentials,'omit');assert.equal(options.redirect,'error');
    assert.equal(options.referrerPolicy,'no-referrer');assert.equal(options.cache,'no-store');
    assert.equal(f.byId('portal-sent').hidden,false);assert.equal(f.byId('portal-email').value,'');
    assert.equal(f.byId('portal-resend').disabled,true);
    f.byId('portal-resend').events.click();assert.equal(f.calls.length,1);
    assert.deepEqual(f.navigations,[]);
    f.byId('portal-change').events.click();assert.equal(f.byId('portal-form').hidden,false);
  }
});
test('bad input, a failed security check and temporary errors do not show a false success',async()=>{
  for(const value of ['',id,'https://example.test/','invalid@','a@b','a@example.test\r\nBcc:test@example.test']){
    const f=fixture();await f.submit(value);
    assert.equal(f.byId('portal-email').attributes['aria-invalid'],'true');assert.equal(f.calls.length,0);
  }
  for(const opts of [{status:429},{status:503},{proof:false}]){
    const f=fixture(opts);await f.submit('user@example.test');
    assert.equal(f.byId('portal-sent').hidden,true);assert.ok(f.byId('portal-error').textContent);
    if(!opts.proof&&opts.proof!==undefined)assert.equal(f.calls.length,0);
  }
});
test('one tap strips the one-use fragment before exchange and rebuilds only the expected portal URL',async()=>{
  for(const reply of [{id,service:'scheduled',resume},{id,service:'now',resume:instant}]){
    const f=fixture({hash:'#portal='+token,search:'?lang=fr',status:200,reply:{...reply,url:'https://other.example'}});
    await new Promise(setImmediate);
    assert.equal(f.calls.length,1);assert.equal(f.calls[0].hash,'');assert.equal(f.calls[0].url,open);
    assert.deepEqual(f.calls[0].data,{token});
    const base=reply.service==='scheduled'?site+'/appointment.html?booking=':endpoint+'/premium-complete.html?order=';
    assert.deepEqual(f.navigations,[base+id+'&lang=fr#resume='+reply.resume]);
  }
});
test('invalid email buttons return to the email form without revealing a booking',async()=>{
  for(const opts of [{status:401},{reply:{id,service:'now',resume}},{reply:{id,service:'admin',resume}},
                     {reply:{id,service:'scheduled',resume:'https://other.example'}},{hash:'#portal=bad'}]){
    const f=fixture({hash:'#portal='+token,...opts});await new Promise(setImmediate);
    assert.equal(f.byId('portal-form').hidden,false);assert.equal(f.byId('portal-session').hidden,true);
    assert.ok(f.byId('portal-error').textContent);assert.deepEqual(f.navigations,[]);
  }
});
test('existing links skip recovery and closing still clears just the selected appointment',()=>{
  const f=fixture({search:'?lang=ht&booking='+id,hash:'#resume='+resume});
  assert.equal(f.document.documentElement.lang,'ht');
  assert.deepEqual(f.calls,[]);
  f.window.SafeNotarizePortal.showRole('primary',()=>{});
  f.byId('portal-close').events.click();
  assert.deepEqual(f.removed,['sn_scheduled_access_'+id]);assert.equal(f.navigations.at(-1),'/appointment.html?lang=ht');
  assert.equal(f.byId('portal-session').hidden,true);
});
