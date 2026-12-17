import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
const landing = readFileSync(new URL('../assets/french-booking.js', import.meta.url), 'utf8');
const localization = readFileSync(new URL('../assets/french-scheduled.js', import.meta.url), 'utf8');
function landingLinks(search) {
  const links = ['self','other'].map(type=>({ href:'https://safenotarize.com/schedule.html?lang=fr'+(type==='other'?'&booking_type=other':'') }));
  runInNewContext(landing,{location:{origin:'https://safenotarize.com',search},URL,URLSearchParams,document:{querySelectorAll:()=>links}});
  return links.map(link=>new URL(link.href,'https://safenotarize.com'));
}
test('both French calls to action preserve paid attribution and booking-for-another-person intent',()=>{
  const links=landingLinks('?gclid=Abcdefgh1234&utm_source=google&utm_medium=cpc&utm_campaign=online_notary_7872348986&utm_content=french_service');
  for(const link of links){
    assert.equal(link.pathname,'/schedule.html');assert.equal(link.searchParams.get('lang'),'fr');
    assert.equal(link.searchParams.get('gclid'),'Abcdefgh1234');assert.equal(link.searchParams.get('utm_campaign'),'online_notary_7872348986');
    assert.equal(link.searchParams.get('document_source'),'own');assert.equal(link.searchParams.get('service'),'regular');
  }
  assert.equal(links[0].searchParams.has('booking_type'),false);assert.equal(links[1].searchParams.get('booking_type'),'other');
});
test('untrusted tracking cannot redirect a visitor or replace the French scheduled service',()=>{
  const links=landingLinks('?lang=en&service=premium&booking_type=self&redirect=https://evil.example&gclid=%3Cscript%3Ebad%3C%2Fscript%3E&utm_content=valid');
  for(const link of links){assert.equal(link.origin,'https://safenotarize.com');assert.equal(link.searchParams.get('service'),'regular');assert.equal(link.searchParams.has('gclid'),false);assert.equal(link.searchParams.has('redirect'),false);}
  assert.equal(links[1].searchParams.get('booking_type'),'other');
});
test('French localization leaves other booking languages entirely untouched',()=>{
  runInNewContext(localization,{location:{search:'?lang=ht&flow=scheduled_v1',pathname:'/book.html'},URLSearchParams});
  runInNewContext(localization,{location:{search:'?lang=en&flow=scheduled_v1',pathname:'/book.html'},URLSearchParams});
});
test('French labels preserve required markers, field values and machine-readable selections',()=>{
  const nodes=[{nodeValue:'Full name ',parentElement:{closest:()=>null}},{nodeValue:'*',parentElement:{closest:()=>null}}];
  const input={value:'Customer supplied name',placeholder:'Primary signer full name',getAttribute(){return this.placeholder;},setAttribute(_k,v){this.placeholder=v;}};
  const root={querySelectorAll:()=>[input]};let observed=false;
  const document={documentElement:{lang:'en'},body:{},querySelectorAll:()=>[root],getElementById:()=>null,
    createTreeWalker(){let index=-1;return{currentNode:null,nextNode(){this.currentNode=nodes[++index];return !!this.currentNode;}};}};
  runInNewContext(localization,{location:{search:'?lang=fr&flow=scheduled_v1',pathname:'/book.html'},URLSearchParams,document,NodeFilter:{SHOW_TEXT:4},MutationObserver:class{observe(){observed=true;}}});
  assert.equal(nodes[0].nodeValue,'Nom complet ');assert.equal(nodes[1].nodeValue,'*');
  assert.equal(input.value,'Customer supplied name');assert.equal(input.placeholder,'Nom complet du signataire principal');assert.equal(document.documentElement.lang,'fr');assert.equal(observed,true);
});
