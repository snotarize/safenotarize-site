import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const read = path => readFileSync(new URL('../'+path,import.meta.url),'utf8');
const entry = read('assets/scheduled-portal.js'), site = 'https://safenotarize.com';
const id = '11111111-1111-4111-8111-111111111111';
const token = '1999999999.primary.' + 'a'.repeat(64);
const url = site + '/appointment.html?booking=' + id + '#resume=' + token;
const key = 'c1p_' + '1'.repeat(32) + '_' + 'b'.repeat(32);
const endpoint = 'https://safenotarize-phase-c-premium-production.karlberryj.workers.dev';
function fixture(search='') {
  const elements = new Map(), events = new Map(), navigations = [], removed = [];
  const byId = id => {
    if (!elements.has(id)) elements.set(id,{hidden:true,attributes:{},events:{},
      setAttribute(k,v){this.attributes[k]=v;}, removeAttribute(k){delete this.attributes[k];}, focus(){},
      addEventListener(k,v){this.events[k]=v;}});
    return elements.get(id);
  };
  const window = { addEventListener:(k,f)=>events.set(k,f) };
  const document = { getElementById:byId, documentElement:{},querySelectorAll:()=>[],querySelector:()=>null };
  const go = value=>navigations.push(value);
  runInNewContext(entry,{URL,URLSearchParams,document,window,location:{origin:site,search,hash:'',replace:go,assign:go},
    history:{replaceState:(a,b,url)=>go(url)},sessionStorage:{removeItem:k=>removed.push(k)}});
  return {byId,window,document,navigations,removed,paste(value){
    byId('portal-link').value=value;
    byId('portal-open').events.click();
    assert.equal(byId('portal-link').value,'');
  }};
}
test('portal has a private default state with no search, marketing tags, or access to owner APIs',()=>{
  const {byId,navigations}=fixture();
  assert.equal(byId('portal-entry').hidden,false);assert.equal(byId('portal-session').hidden,true);
  assert.deepEqual(navigations,[]);
  const html=read('appointment.html');
  assert.match(html,/name="referrer" content="no-referrer"/);
  assert.match(html,/noindex,nofollow/);
  assert.match(html,/form-action 'none'/);
  assert.doesNotMatch(html+entry,/google-ads|ga4-|tawk|airtable|chatgpt\.site|\/api\/session|localStorage/i);
});
test('paste accepts only recognized session links and drops extra parameters',()=>{
  const f=fixture();
  f.paste(url.replace('#','&redirect=elsewhere#')+'&unused=1');
  f.paste(site+'/join.html?key='+key);
  const instant=endpoint+'/premium-complete.html?order='+id+'#resume=1999999999.'+'f'.repeat(64);
  f.paste(instant);
  assert.deepEqual(f.navigations,[url,site+'/join.html#key='+key,instant]);
});
test('a bare booking ID, foreign origins, payment links and unrelated paths cannot open the portal',()=>{
  const f=fixture();
  for(const value of [id,url.split('#')[0],url.replace('https:', 'http:'),url.replace('.com/', '.com.test/'),
     url.replace('.com/', '.com:8443/'),url.replace('.com/', '.com@other.test/'),url.replace('https://','https://name@'),
     url.replace('appointment.html','elsewhere'),url.replace('primary','admin'),url.replace('#resume','&resume'),
     'javascript:void(0)','https://invoice.stripe.com/i/example',site+'/join.html?key=wrong']) f.paste(value);
  assert.equal(f.byId('portal-link').attributes['aria-invalid'],'true');
  assert.deepEqual(f.navigations,[]);
});
test('localized entry preserves the chosen language and closing clears just the selected appointment',()=>{
  const f=fixture('?lang=ht&booking='+id);
  f.paste(url);assert.equal(f.document.documentElement.lang,'ht');
  assert.equal(f.navigations[0],url.replace('#','&lang=ht#'));
  f.window.SafeNotarizePortal.showRole('primary',()=>{});
  f.byId('portal-close').events.click();
  assert.deepEqual(f.removed,['sn_scheduled_access_'+id]);
  assert.equal(f.navigations.at(-1),'/appointment.html?lang=ht');
  assert.equal(f.byId('portal-session').hidden,true);
});
