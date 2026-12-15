import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import test from 'node:test';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const html = read('thank-you.html');
const copySource = html.slice(html.indexOf('const copy ='), html.indexOf('    const orderId = params.'));
const pollingSource = html.slice(html.indexOf('    let attempts ='), html.indexOf('    let allowLeave ='));

function waiting({ booker = false, identified = true, responder = async () => ({ ok: true, json: async () => ({ ready: false }) }) } = {}) {
  const elements = new Map(), timers = new Map(), events = [], listeners = {}, windowListeners = {};
  let timerId = 0, requests = 0;
  function element(tag = 'div') {
    return { tag, children: [], style: {}, classList: { add() {}, remove() {}, toggle() {} },
      parentElement: { style: {} }, setAttribute() {},
      addEventListener(name, fn) { this[name] = fn; },
      replaceChildren(...children) { this.children = children; }, appendChild(child) { this.children.push(child); } };
  }
  function get(id) { if (!elements.has(id)) elements.set(id, element()); return elements.get(id); }
  const document = { visibilityState: 'visible', getElementById: get,
    querySelector: selector => selector === '#join-button-area button' ? get('join-button-area').children.find(e => e.tag === 'button') : get(selector),
    createElement: element, addEventListener(name, fn) { listeners[name] = fn; } };
  const window = { addEventListener(name, fn) { windowListeners[name] = fn; },
    SafeNotarizeSessionJourney: { record: event => events.push(event) },
    SafeNotarizeFormAnalytics: { confirmStandardBooking() {} } };
  const context = { window, document, URL, Date, isKreyol: false, orderId: identified ? 'rec00000000000001' : '', uuid: '',
    signer: '', bookingType: booker ? 'other' : 'self', eventStartTime: '', isBookerFlow: booker,
    makeWebhookUrl: 'https://hook.us2.make.com/test', calendlyEventUrl: 'https://calendly.com/example', AbortController,
    setTimeout(fn, delay) { const id = ++timerId; timers.set(id, { fn, delay }); return id; },
    clearTimeout(id) { timers.delete(id); },
    async fetch(...args) { requests++; return responder(...args); } };
  runInNewContext(copySource + pollingSource + '\nwindow.start=checkSessionLink;', context);
  return { start: window.start, document, get, timers, events, listeners, windowListeners, requests: () => requests,
    async tick() { const item = [...timers].find(([, t]) => t.delay === 6000 || t.delay === 20000); assert.ok(item, 'a retry is scheduled'); timers.delete(item[0]); await item[1].fn(); return item[1].delay; } };
}

test('a link arriving after the old two-minute cutoff appears automatically', async () => {
  let replies = 0;
  const page = waiting({ responder: async () => ({ ok: true, json: async () => (++replies > 20 ? { ready: true, link: 'https://app.bluenotary.us/session/test' } : { ready: false }) }) });
  await page.start();
  for (let i = 1; i < 20; i++) assert.equal(await page.tick(), 6000);
  assert.equal(page.get('join-button-area').children[0].tag, 'button');
  assert.equal(page.get('join-button-area').children[0].textContent, 'Check again');
  assert.equal(await page.tick(), 20000);
  assert.equal(page.get('join-button-area').children[0].href, 'https://app.bluenotary.us/session/test');
  assert.equal(page.get('join-button-area').children[0].textContent, 'Continue to ID Verification');
  assert.equal(page.timers.size, 0);
  assert.deepEqual(page.events, ['session_link_delayed', 'session_join_ready']);
});

test('network and HTTP failures recover without accepting an error response as ready', async () => {
  let attempt = 0;
  const page = waiting({ responder: async () => {
    attempt++;
    if (attempt === 1) throw new Error('offline');
    return { ok: attempt > 2, json: async () => ({ ready: true, link: 'https://app.bluenotary.us/session/test' }) };
  } });
  await page.start(); await page.tick();
  assert.ok(!page.events.includes('session_join_ready'));
  await page.tick(); assert.ok(page.events.includes('session_join_ready'));
});

test('a permanently unavailable link has bounded retries and can be checked manually', async () => {
  const page = waiting(); await page.start();
  for (let i = 1; i < 44; i++) await page.tick();
  assert.equal(page.timers.size, 0);
  assert.match(page.get('main-text').innerText, /Use Check again/);
  page.get('join-button-area').children[0].click();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(page.requests(), 45);
  assert.equal([...page.timers.values()][0].delay, 6000);
});

test('visibility and back-forward recovery never overlap lookups', async () => {
  let resolve;
  const page = waiting({ responder: () => new Promise(r => { resolve = r; }) });
  const first = page.start();
  await page.start(); page.listeners.visibilitychange();
  assert.equal(page.requests(), 1);
  page.document.visibilityState = 'hidden'; page.listeners.visibilitychange();
  resolve({ ok: true, json: async () => ({ ready: false }) }); await first;
  assert.equal(page.timers.size, 0);
  page.document.visibilityState = 'visible'; page.listeners.visibilitychange();
  assert.equal(page.requests(), 2);
  page.windowListeners.pagehide();
  resolve({ ok: true, json: async () => ({ ready: false }) });
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(page.timers.size, 0);
});

test('booker and unidentified views never fetch a signer link', async () => {
  for (const options of [{ booker: true }, { identified: false }]) {
    const page = waiting(options); await page.start();
    assert.equal(page.requests(), 0); assert.equal(page.timers.size, 0);
  }
});

function recovery(path, values = new Map(), blocked = false) {
  const card = { hidden: true, replaceChildren(...children) { this.children = children; } }, actions = [];
  const location = new URL(path, 'https://safenotarize.com'); location.assign = url => actions.push(url);
  const window = {};
  const document = { querySelector: () => card,
    createElement: tag => ({ tag, addEventListener(name, fn) { this[name] = fn; } }) };
  runInNewContext(read('assets/standard-session-return.js'), { location, document, window, URL, Date,
    sessionStorage: { getItem: key => { if (blocked) throw Error('blocked'); return values.get(key) || null; },
      setItem: (key, value) => { if (blocked) throw Error('blocked'); values.set(key, value); } } });
  return { api: window.SafeNotarizeStandardReturn, values, card, actions };
}

test('resuming preserves signer, booker and language without saving names or login links', () => {
  const page = recovery('/upload-ht.html?order_id=rec00000000000001&role=booker&booking_type=other&email=secret@example.test');
  page.api.remember('/thank-you.html?order_id=rec00000000000001&role=booker&booking_type=other&lang=ht&password=secret');
  recovery('/upload.html?order_id=rec00000000000001', page.values); // Browser Back must not downgrade the completed upload.
  const booking = recovery('/book-ht.html', page.values);
  assert.equal(booking.card.hidden, false);
  booking.card.children[2].click();
  assert.equal(booking.actions[0], '/thank-you.html?order_id=rec00000000000001&role=booker&booking_type=other&lang=ht');
  assert.doesNotMatch(JSON.stringify([...page.values]), /secret|email|password/);
});

test('malformed, expired and cross-origin recovery values are ignored; blocked storage never interrupts', () => {
  const key = 'sn_standard_session_return';
  for (const saved of ['broken', JSON.stringify({ saved_at: 1, url: '/thank-you.html?order_id=rec00000000000001' }),
    JSON.stringify({ saved_at: Date.now(), url: 'https://example.test/thank-you.html?order_id=rec00000000000001' })]) {
    assert.equal(recovery('/book.html', new Map([[key, saved]])).card.hidden, true);
  }
  const page = recovery('/book.html', new Map(), true);
  assert.doesNotThrow(() => page.api.remember('/upload.html?order_id=rec00000000000001'));
});

test('each existing Make additional-signer selector survives a return to the order', () => {
  for (const signer of ['primary', 's1', 's2', 's3']) {
    const page = recovery('/thank-you.html?order_id=rec00000000000001&signer=' + signer);
    const booking = recovery('/book.html', page.values);
    booking.card.children[2].click();
    assert.equal(new URL(booking.actions[0], 'https://safenotarize.com').searchParams.get('signer'), signer);
  }
});
