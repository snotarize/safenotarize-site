import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import test from 'node:test';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const source = read('assets/session-journey.js');
const origin = 'https://safenotarize.com';

function editor(path, { optedOut = false, dnt = false, framed = false } = {}) {
  const appended = [], messages = [], frameEvents = {};
  const window = {};
  window.parent = framed ? {} : window;
  const document = {
    body: { append: element => appended.push(element) },
    createElement: tag => ({ tag, contentWindow: { postMessage: (data, target) => messages.push({ data, target }) },
      addEventListener: (name, callback) => { frameEvents[name] = callback; } })
  };
  runInNewContext(source, { window, document, location: new URL(path, origin),
    navigator: { globalPrivacyControl: optedOut, doNotTrack: dnt ? '1' : '0' }, URLSearchParams });
  return { window, appended, messages, load: () => frameEvents.load?.() };
}

function receiver({ optedOut = false, standalone = false } = {}) {
  const commands = [], scripts = [], listeners = {}, parent = {};
  const window = { parent, addEventListener: (name, callback) => { listeners[name] = callback; } };
  if (standalone) window.parent = window;
  const document = { createElement: tag => ({ tag }), head: { append: tag => scripts.push(tag) } };
  runInNewContext(source, { window, document, location: new URL('/assets/session-journey.html', origin),
    navigator: { globalPrivacyControl: optedOut, doNotTrack: '0' }, Date, URLSearchParams });
  function receive(data, messageOrigin = origin, messageSource = parent) {
    listeners.message?.({ data, origin: messageOrigin, source: messageSource });
    if (window.dataLayer) commands.splice(0, commands.length, ...window.dataLayer.map(args => Array.from(args)));
  }
  return { receive, commands, scripts };
}

test('private flow sends only fixed progress names, never private URLs or fields', () => {
  const page = editor('/upload.html?order_id=private-order&email=private-person&uuid=private-token#private-body');
  assert.equal(page.appended.length, 1);
  assert.equal(page.appended[0].referrerPolicy, 'no-referrer');
  assert.equal(page.appended[0].src, origin + '/assets/session-journey.html?v=20261203');
  page.load();
  page.window.SafeNotarizeSessionJourney.record('document_upload_submitted', { filename: 'private.pdf' });
  page.window.SafeNotarizeSessionJourney.record('document_upload_submitted');
  page.window.SafeNotarizeSessionJourney.record('session_join_clicked');
  page.window.SafeNotarizeSessionJourney.record('purchase');
  assert.deepEqual(page.messages.map(item => item.data.name), ['document_upload_opened','document_upload_submitted']);
  assert.deepEqual(Object.keys(page.messages[0].data).sort(), ['channel','language','name']);
  assert.doesNotMatch(JSON.stringify(page.messages), /private|email|uuid|filename|purchase|transaction|value/);
  assert.ok(page.messages.every(item => item.target === origin));
});

test('waiting events are distinct from an actual session join and cannot report payment', () => {
  const page = editor('/thank-you.html?order_id=private-order&lang=ht');page.load();
  page.window.SafeNotarizeSessionJourney.record('session_join_ready');
  page.window.SafeNotarizeSessionJourney.record('session_join_clicked');
  page.window.SafeNotarizeSessionJourney.record('session_join_clicked');
  page.window.SafeNotarizeSessionJourney.record('document_upload_submitted');
  assert.deepEqual(page.messages.map(item => item.data.name), ['session_waiting_opened','session_join_ready','session_join_clicked']);
  assert.ok(page.messages.every(item => item.data.language === 'ht'));
});

test('privacy opt-outs, public pages and nested flows cannot initialize the bridge', () => {
  for (const options of [{ optedOut:true },{ dnt:true },{ framed:true }]) {
    assert.equal(editor('/upload.html',options).appended.length,0);
  }
  for (const path of ['/book.html','/premium.html','/documents/create.html','https://example.test/upload.html']) {
    assert.equal(editor(path).appended.length,0,path);
  }
});

test('the isolated receiver rejects unexpected data and senders before loading the SDK', () => {
  const frame = receiver();
  const packet = { channel:'sn-session-journey-v1',name:'session_join_clicked',language:'en' };
  frame.receive({...packet,order_id:'private-order'});
  frame.receive({...packet,name:'purchase'});
  frame.receive({...packet,language:'private-person'});
  frame.receive(packet,'https://example.test');
  frame.receive(packet,origin,{});
  assert.equal(frame.scripts.length,0);
  frame.receive(packet);frame.receive(packet);
  const events = frame.commands.filter(args => args[0] === 'event');
  assert.equal(events.length,1);
  assert.equal(events[0][2].page_location,origin+'/thank-you.html');
  assert.equal(events[0][2].page_referrer,'');
  assert.equal(events[0][2].booking_route,'standard');
  assert.equal(frame.scripts[0].referrerPolicy,'no-referrer');
  assert.equal(frame.commands.find(args => args[0] === 'config')[2].send_page_view,false);
  assert.equal(frame.commands.find(args => args[0] === 'config')[2].allow_google_signals,false);
  assert.doesNotMatch(JSON.stringify(frame.commands),/private-order|email|uuid|filename|access/);
  for (const options of [{optedOut:true},{standalone:true}]) {
    const blocked=receiver(options);blocked.receive(packet);assert.equal(blocked.scripts.length,0);
  }
});

test('receipt hooks distinguish a Tally submission, a ready link and a join click', () => {
  for (const name of ['upload.html','upload-ht.html']) {
    const page=read(name);
    assert.match(page,/e.origin !== "https:\/\/tally.so"/);
    assert.match(page,/e.source !== tallyUploadFrame.contentWindow/);
    assert.match(page,/SafeNotarizeSessionJourney\?\.record\("document_upload_submitted"\)/);
  }
  const waiting=read('thank-you.html');
  assert.match(waiting,/join.addEventListener\('click',.*record\('session_join_clicked'\)/);
  assert.match(waiting,/record\('session_join_ready'\)/);
  assert.match(read('assets/session-journey.html'),/default-src 'none'/);
  assert.match(read('assets/session-journey.html'),/content="no-referrer"/);
});
