import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const js = name => readFileSync(new URL('../assets/premium/'+name+'.js',import.meta.url),'utf8');
const script = js('complete');
const host = 'https://safenotarize-phase-c-premium-production.karlberryj.workers.dev';
const id = '11111111-1111-4111-8111-111111111111';
const token = '1999999999.'+'b'.repeat(64);
const invitation = 'https://app.onenotary.us/acts/fixture';
const link = host+'/premium-complete.html?order='+id+'#resume='+token;
const entry = 'https://safenotarize.com/appointment.html?service=premium';
const active = {state:'waiting',stage:'identity',rejoin:true,fresh:true};
function node() {
  return {hidden:true,removeAttribute(key){delete this[key]},setAttribute(k,v){this[k]=v},
    querySelector(){return node()},replaceChildren(){},addEventListener(){},append(){}};
}
async function render(reply, suffix='',url=link) {
  const elements=new Map(), seen=[], navigations=[], data=new Map();
  const get=key=>{if(!elements.has(key)) elements.set(key,node());return elements.get(key)};
  const location=new URL(url+suffix);
  location.replace=location.assign=value=>navigations.push(value);
  const window={SafeNotarizePremium:{settings:()=>({mode:'live',endpoint:host+'/phase-c'})}};
  const document={documentElement:{},getElementById:get,createElement:node};
  const sessionStorage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
  const history={replaceState(_o,_s,path){ location.href = new URL(path,location).href; }};
  const fetch=async (path,options)=>{
    seen.push([path,JSON.parse(options.body)]);
    return {ok:reply!==401,status:reply===401?401:200,json:async()=>reply};
  };
  runInNewContext(script,{window,document,location,history,sessionStorage,fetch,URL,URLSearchParams,
    AbortSignal,clearTimeout(){},setTimeout(){}});
  await new Promise(setImmediate);
  return {get,seen,navigations,location,data};
}
test('portal checks status once and opens a separate authenticated portal tab for each explicit action',async()=>{
  const {get,seen,navigations,location}=await render(active);
  assert.equal(location.hash,'');
  assert.equal(get('join').textContent,'Rejoin session');
  assert.equal(get('join').href,link+'&go=join');
  assert.equal(get('fresh-link').href,link+'&go=fresh');
  assert.match(get('fresh-note').textContent,/new card hold/);
  assert.deepEqual(navigations,[]);
  assert.deepEqual(seen,[[host+'/phase-c/final/status',{id,access:token,portal:true,action:'status'}]]);
  const html=readFileSync(new URL('../premium-complete.html',import.meta.url),'utf8');
  for (const name of ['join','fresh-link']) {
    const a=html.match(new RegExp('<a id="'+name+'"[^>]+>'))[0];
    assert.match(a,/target="_blank"/);
    assert.match(a,/rel="noopener noreferrer"/);
  }
});
test('the primary signer can return to the same verified session and no other origin',async()=>{
  const accepted=await render({...active,joinUrl:invitation},'&go=join');
  assert.deepEqual(accepted.navigations,[invitation]);
  assert.deepEqual(accepted.seen.map(x=>x[1].action),['join']);
  for (const joinUrl of ['http://app.onenotary.us/a','https://app.onenotary.us.example.org/a',
    'https://name@app.onenotary.us/a','javascript:void(0)']) {
    assert.deepEqual((await render({...active,joinUrl},'&go=join')).navigations,[]);
  }
});
test('a stale link does not open a locked, finished, unavailable or unrecognized session',async()=>{
  for(const info of [401,{...active,stage:'locked'},{...active,stage:'unknown'},{state:'processing'},{state:'review'}]) {
    for(const suffix of ['&go=join','&go=fresh']) {
      const {navigations,get}=await render(info===401?401:{...info,joinUrl:invitation},suffix);
      assert.deepEqual(navigations,info===401?[entry]:[]);
      for(const k of ['join','restart','premium-final-pay'])assert.equal(get(k).hidden,true);
    }
  }
});
test('a separate order never carries an existing document, order id or access key to checkout',async()=>{
  const ended={state:'waiting',stage:'ended',fresh:true};
  const page=await render(ended);
  assert.equal(page.get('join').hidden,true);
  assert.equal(page.get('restart').open,true);
  const next=await render(ended,'&go=fresh');
  assert.deepEqual(next.navigations,['https://safenotarize.com/premium.html?service=premium&document_source=own']);
  assert.deepEqual(next.seen.map(x=>x[1].action),['fresh']);
  assert.deepEqual((await render({...active,stage:'live'},'&go=fresh')).navigations,[]);
});
test('missing access opens the email form without private data and the public alias relays just the signed order to the private origin',async()=>{
  for (const url of [host+'/premium-complete.html',link.split('#')[0]+'#resume=bad']) {
    const page=await render(active,'',url);assert.equal(page.get('recover').hidden,false);
    assert.equal(page.seen.length,0);assert.deepEqual(page.navigations,[entry]);
  }
  const page=await render(active,'&go=join',link.replace(host,'https://safenotarize.com'));
  assert.deepEqual(page.navigations,[link]);assert.equal(page.seen.length,0);
});
test('checkout only accepts a portal callback matching the order, worker and return grant format',()=>{
  const script=js('checkout');
  const start=script.indexOf('function portalFor(');
  assert.ok(start>0);
  const portalFor=runInNewContext('('+script.slice(start,script.indexOf('\n  async function continueToNotary',start))+')',
    {URL,URLSearchParams,live:true,ht:false,params:new URLSearchParams()});
  assert.equal(portalFor({portalUrl:link+'&tracking=anything'},id).href,link);
  for(const portalUrl of [link.replace(host,'https://example.org'),link.replace(id,'unrelated'),link.replace(token,'bad')]) {
    assert.throws(()=>portalFor({portalUrl},id),/unsafe_link/);
  }
  assert.equal(portalFor({},id),null);
});
