import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import test from 'node:test';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const source = read('assets/document-journey.js');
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
  runInNewContext(source, { window, document, location: new URL('/assets/document-journey.html', origin),
    navigator: { globalPrivacyControl: optedOut, doNotTrack: '0' }, Date, URLSearchParams });
  function receive(data, messageOrigin = origin, messageSource = parent) {
    listeners.message?.({ data, origin: messageOrigin, source: messageSource });
    if (window.dataLayer) commands.splice(0, commands.length, ...window.dataLayer.map(args => Array.from(args)));
  }
  return { receive, commands, scripts };
}

test('the editor sends only fixed progress categories through a clean no-referrer iframe', () => {
  const page = editor('/documents/create.html?type=vehicle-release&name=private-person&token=private-token#private-body');
  assert.equal(page.appended.length, 1);
  assert.equal(page.appended[0].tag, 'iframe');
  assert.equal(page.appended[0].referrerPolicy, 'no-referrer');
  assert.equal(page.appended[0].src, origin + '/assets/document-journey.html?v=20261203');
  assert.equal(page.messages.length, 0);
  page.load();
  page.window.SafeNotarizeDocumentJourney.record('document_preview_ready', { filename: 'private.pdf' });
  page.window.SafeNotarizeDocumentJourney.record('document_preview_ready');
  page.window.SafeNotarizeDocumentJourney.record('purchase');
  page.window.SafeNotarizeDocumentJourney.record('private-body');
  assert.deepEqual(page.messages.map(item => item.data.name), ['document_template_opened', 'document_preview_ready']);
  assert.ok(page.messages.every(item => item.target === origin));
  assert.doesNotMatch(JSON.stringify(page.messages), /private|token|filename|purchase|transaction|value/);
  assert.deepEqual(Object.keys(page.messages[0].data).sort(), ['channel', 'language', 'name', 'type']);
});

test('private editors retain opt-outs and unapproved routes do not initialize tracking', () => {
  for (const options of [{ optedOut: true }, { dnt: true }, { framed: true }]) {
    assert.equal(editor('/documents/create.html?type=vehicle-release', options).appended.length, 0);
  }
  for (const path of ['/documents/create.html?type=private-person', '/thank-you.html?type=vehicle-release',
    '/upload.html?type=vehicle-release', 'http://example.test/documents/create.html?type=vehicle-release']) {
    assert.equal(editor(path).appended.length, 0, path);
  }
});

test('the receiver rejects injected metadata and foreign senders before loading Analytics', () => {
  const frame = receiver();
  const packet = { channel: 'sn-document-journey-v1', name: 'document_preview_ready', type: 'vehicle-use', language: 'en' };
  frame.receive({ ...packet, token: 'private-token' });
  frame.receive({ ...packet, type: 'private-person' });
  frame.receive({ ...packet, language: 'private-language' });
  frame.receive({ ...packet, name: 'purchase' });
  frame.receive(packet, 'https://example.test');
  frame.receive(packet, origin, {});
  assert.equal(frame.scripts.length, 0);
  assert.equal(frame.commands.length, 0);
  frame.receive(packet);
  frame.receive(packet);
  const events = frame.commands.filter(args => args[0] === 'event');
  assert.equal(events.length, 1);
  assert.equal(events[0][2].page_location, origin + '/documents/create.html');
  assert.equal(events[0][2].page_referrer, '');
  assert.equal(events[0][2].form_type, 'vehicle-use');
  assert.equal(frame.scripts.length, 1);
  assert.equal(frame.scripts[0].referrerPolicy, 'no-referrer');
  assert.equal(frame.commands.find(args => args[0] === 'config')[2].send_page_view, false);
  assert.equal(frame.commands.find(args => args[0] === 'config')[2].allow_google_signals, false);
});

test('receiver opt-out, standalone loading, and Creole events keep their boundaries', () => {
  const packet = { channel: 'sn-document-journey-v1', name: 'document_download_requested', type: 'proof-of-residency', language: 'ht' };
  for (const options of [{ optedOut: true }, { standalone: true }]) {
    const frame = receiver(options);frame.receive(packet);assert.equal(frame.scripts.length, 0);
  }
  const frame = receiver();frame.receive(packet);
  const event = frame.commands.find(args => args[0] === 'event');
  assert.equal(event[2].page_location, origin + '/documents/create-ht.html');
  assert.equal(event[2].form_language, 'ht');
  const page = read('assets/document-journey.html');
  assert.match(page, /content="no-referrer"/);
  assert.match(page, /default-src 'none'/);
  assert.match(page, /noindex,nofollow/);
});
