import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const source = read('assets/ga4-tracking.js');
function browser(path, { optedOut = false, dnt = false, blocked = false, clientId = '12345678.1795040000', forms = {}, storage = new Map(),
  referrer = 'https://www.google.com/search?q=private-search' } = {}) {
  const commands = [], tags = [], listeners = new Map();
  const window = { gtag(...args) {
    commands.push(args);
    if (args[0] === 'get' && !blocked) args[3](args[2] === 'client_id' ? clientId : 1795040000);
  }};
  window.addEventListener = (name, callback) => listeners.set(name, callback);
  window.parent = window;
  const context = {
    location: new URL(path, 'https://safenotarize.com'), window,
    document: { referrer, documentElement: { lang: 'en' },
      querySelector: selector => forms[selector] || null, createElement: () => ({}), head: { append: tag => tags.push(tag) },
      addEventListener: (name, callback) => listeners.set(name, callback) },
    navigator: { globalPrivacyControl: optedOut, doNotTrack: dnt ? '1' : '0' },
    sessionStorage: { getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value), removeItem: key => storage.delete(key) },
    URL, URLSearchParams, Promise, Date, setTimeout: fn => setTimeout(fn, 5), clearTimeout
  };
  runInNewContext(source, context);
  return { commands, tags, api: window.SafeNotarizeAnalytics,
    reloadScript: () => runInNewContext(source, context),
    click: href => listeners.get('click')?.({ button: 0, target: { closest: () => ({ href }) } }),
    documentReady: detail => listeners.get('sn:document-ready')?.({ detail }) };
}

test('document handoffs count once without emitting private document capabilities or a purchase', () => {
  const page = browser('/book.html?document_source=library&access=private-access');
  page.documentReady({ type: 'vehicle-release', token: 'private-token', filename: 'private.pdf' });
  page.documentReady({ type: 'vehicle-release' });
  page.documentReady({ type: 'private@example.test' });
  const events = page.commands.filter(args => args[0] === 'event' && args[1] === 'document_booking_ready');
  assert.equal(events.length, 1);
  assert.equal(events[0][2].form_type, 'vehicle-release');
  assert.doesNotMatch(JSON.stringify(page.commands), /private|filename|token|purchase/);
});

test('ad visits record one page view without passing private URL fields or enabling advertising personalization', () => {
  const { commands, tags } = browser('/start.html?utm_source=google&utm_medium=cpc&utm_campaign=online_notary_transactions&gclid=test-click-123&email=private%40example.test&order=private-order&access=private-access#resume=private-resume');
  const config = commands.find(args => args[0] === 'config');
  assert.equal(config[1], 'G-EJKPHSTSNH');
  assert.equal(config[2].send_page_view, false);
  assert.equal(config[2].allow_google_signals, false);
  assert.equal(config[2].allow_ad_personalization_signals, false);
  assert.equal(commands.filter(args => args[0] === 'event' && args[1] === 'page_view').length, 1);
  assert.doesNotMatch(JSON.stringify(commands), /private-|private%40|search\?q|resume/);
  assert.match(config[2].page_location, /gclid=test-click-123/);
  assert.equal(config[2].page_referrer, 'https://www.google.com/');
  assert.equal(tags.filter(tag => tag.src.includes('googletagmanager.com/gtag/js')).length, 1);
  assert.equal(tags.filter(tag => tag.src.includes('/assets/visitor-journey.js')).length, 1);
  assert.ok(tags.every(tag => tag.referrerPolicy === 'no-referrer'));
});

test('bookings are checkout steps, and no public page emits purchases', async () => {
  const { api, commands } = browser('/book.html');
  api.bookingStarted('standard');
  api.bookingStarted('unknown');
  const identity = await api.context();
  assert.deepEqual(JSON.parse(JSON.stringify(identity)), { clientId: '12345678.1795040000', sessionId: '1795040000' });
  assert.equal(commands.filter(args => args[0] === 'event' && args[1] === 'begin_checkout').length, 1);
  assert.equal(commands.some(args => args[1] === 'purchase'), false);
  assert.equal(api.purchase, undefined);
});

test('first form input and validation failures are counted without reading form or card values', () => {
  const listeners = new Map();
  const form = { addEventListener: (name, callback) => listeners.set(name, callback) };
  const page = browser('/book.html?email=private@example.test', { forms: { '#booking-form': form } });
  const privateEvent = { get target() { throw Error('must not read a field'); } };
  listeners.get('input')(privateEvent);
  listeners.get('input')(privateEvent);
  listeners.get('invalid')(privateEvent);
  listeners.get('invalid')(privateEvent);
  page.api.formStarted('premium');
  page.api.formStarted('premium');
  page.api.formStarted('private@example.test');
  page.api.failure('premium', 'card_details_invalid');
  const events = page.commands.filter(args => args[0] === 'event');
  assert.equal(events.filter(args => args[1] === 'notarization_form_started').length, 2);
  assert.equal(events.filter(args => args[1] === 'notarization_issue' && args[2].error_type === 'validation_failed').length, 1);
  assert.equal(events.filter(args => args[1] === 'notarization_issue' && args[2].error_type === 'card_details_invalid').length, 1);
  assert.doesNotMatch(JSON.stringify(page.commands), /private|field|card number|purchase/);
});

test('blocked tags and invalid identities produce no fabricated Analytics identity', async () => {
  assert.equal(await browser('/premium.html', { blocked: true }).api.context(), null);
  assert.equal(await browser('/premium.html', { clientId: 'private@example.test' }).api.context(), null);
});

test('only a valid SDK identity is cached for the same-tab document journey', () => {
  const key = 'sn_ga4_journey_context';
  const storage = new Map();
  browser('/documents/vehicle-release-authorization.html?email=private@example.test&token=private-token', { storage });
  const value = JSON.parse(storage.get(key));
  assert.equal(value.clientId, '12345678.1795040000');
  assert.equal(value.sessionId, '1795040000');
  assert.ok(Number.isSafeInteger(value.capturedAt));
  assert.deepEqual(Object.keys(value).sort(), ['capturedAt', 'clientId', 'sessionId']);
  assert.doesNotMatch(storage.get(key), /private|email|token|page|referrer/);
  for (const options of [{ blocked: true }, { optedOut: true }, { dnt: true }, { clientId: 'private@example.test' }]) {
    const empty = new Map();browser('/start.html', { ...options, storage: empty });
    assert.equal(empty.has(key), false);
  }
  // An isolated official-form journey must not inherit an earlier shared identity.
  browser('/documents/official/ds-3053.html', { storage });
  assert.equal(storage.has(key), false);
});

test('a template or library navigation cannot increment the booking-only click event', () => {
  const page = browser('/documents/vehicle-release-authorization.html');
  page.click('https://safenotarize.com/documents/create.html?type=vehicle-release');
  page.click('https://safenotarize.com/documents/library.html');
  assert.equal(page.commands.filter(row => row[1] === 'notarization_booking_clicked').length, 0);
  page.click('https://safenotarize.com/book.html?document_type=vehicle-release');
  page.click('https://safenotarize.com/book.html?document_type=vehicle-release');
  assert.equal(page.commands.filter(row => row[1] === 'notarization_booking_clicked').length, 1);
});

test('private receipt pages, uploads, editors and opted-out visitors are excluded', () => {
  for (const path of ['/appointment.html?booking=private#resume=private', '/join.html#key=private', '/scheduled.html', '/pay.html?id=private', '/premium-complete.html?order=private', '/thank-you.html', '/upload.html', '/documents/create/ds-3053.html']) {
    const page = browser(path);
    assert.equal(page.api, undefined, path);
    assert.equal(page.commands.length, 0, path);
  }
  assert.equal(browser('/start.html', { optedOut: true }).api, undefined);
  assert.equal(browser('/start.html', { dnt: true }).api, undefined);
});

test('phone help is measured separately from sales without exporting private booking details', () => {
  const page = browser('/book.html?order_id=private-order&email=private%40example.test&access=private-access');
  page.click('tel:+14074942083');
  const calls = page.commands.filter(args => args[0] === 'event' && args[1] === 'phone_support_click');
  assert.equal(calls.length, 1);
  assert.equal(calls[0][2].support_location, 'public_page');
  assert.equal(page.commands.some(args => args[1] === 'purchase'), false);
  assert.doesNotMatch(JSON.stringify(page.commands), /private-|private%40/);
  for (const path of ['/thank-you.html?order_id=private-order', '/upload.html?email=private%40example.test']) {
    const privatePage = browser(path);
    privatePage.click('tel:+14074942083');
    assert.equal(privatePage.commands.length, 0);
  }
  const optedOut = browser('/book.html', { dnt: true });
  optedOut.click('tel:+14074942083');
  assert.equal(optedOut.commands.length, 0);
});

test('vehicle-release referral measurement is preserved without duplicating its page view', () => {
  assert.equal(browser('/documents/vehicle-release-authorization.html?utm_source=ketterle_sons&utm_medium=referral&utm_campaign=vehicle_release').api, undefined);
  assert.ok(browser('/documents/vehicle-release-authorization.html?utm_source=google&utm_medium=cpc').api);
  assert.ok(browser('/documents/vehicle-release-authorization.html', { referrer: '' }).api);
});

test('official-form organic page views stay isolated and paid/direct visits are now covered', () => {
  for (const path of ['/documents/official/ds-3053.html', '/documents/ht/official/ps-1583.html']) {
    assert.equal(browser(path).api, undefined);
    assert.equal(browser(path + '?utm_source=bing&utm_medium=organic', { referrer: '' }).api, undefined);
    assert.ok(browser(path, { referrer: '' }).api);
    assert.ok(browser(path + '?gclid=test-paid-click').api);
    assert.ok(browser(path + '?utm_source=google&utm_medium=cpc').api);
  }
});

test('public ad entry and booking pages load Analytics before order attribution', () => {
  for (const page of ['start.html', 'start-ht.html', 'florida-start.html', 'book.html', 'book-ht.html', 'premium.html', 'documents/library.html']) {
    const html = read(page);
    assert.ok(html.indexOf('/assets/ga4-tracking.js') > 0, page);
    assert.ok(html.indexOf('/assets/ga4-tracking.js') < html.indexOf('/assets/order-attribution.js'), page);
  }
  assert.doesNotMatch(read('premium-complete.html'), /ga4-tracking/);
});

test('funnel steps reject customer data and repeated callbacks do not inflate the funnel', () => {
  const { api, commands, reloadScript } = browser('/start.html?email=private@example.test');
  reloadScript();
  api.serviceSelected('regular');
  api.serviceSelected('regular');
  api.serviceSelected('premium');
  api.serviceSelected('private@example.test');
  api.documentChoiceSelected('regular', 'own');
  api.documentChoiceSelected('regular', 'template');
  api.documentChoiceSelected('regular', 'private document contents');
  api.bookingStarted('standard');
  api.bookingStarted('standard');
  api.bookingStep('standard', 'session_details');
  api.bookingStep('standard', 'session_details');
  api.bookingStep('standard', 'private person name');
  api.bookingStep('premium', 'session_details');
  api.intakeSubmitted('standard');
  api.intakeSubmitted('standard');
  api.intakeSubmitted('private@example.test');
  const names = commands.filter(args => args[0] === 'event').map(args => args[1]);
  assert.equal(names.filter(name => name === 'page_view').length, 1);
  assert.equal(names.filter(name => name === 'begin_checkout').length, 1);
  assert.equal(names.filter(name => name === 'notarization_service_selected').length, 2);
  assert.equal(names.filter(name => name === 'notarization_document_choice').length, 2);
  assert.equal(names.filter(name => name === 'notarization_booking_step').length, 2);
  assert.equal(names.filter(name => name === 'notarization_intake_submitted').length, 1);
  assert.doesNotMatch(JSON.stringify(commands), /private|person name|purchase|transaction_id|value|currency/);
});

test('navigation measurement never transmits destination queries, private contents or external URLs', () => {
  const { click, commands } = browser('/affidavit-notary.html');
  click('https://safenotarize.com/start.html?email=private@example.test');
  click('https://safenotarize.com/book.html?order=private-order&access=private-access');
  click('https://safenotarize.com/documents/create/affidavit-of-support.html?name=private-name');
  click('https://example.test/book.html?email=private@example.test');
  click('mailto:private@example.test');
  const navigation = commands.filter(args => args[1] === 'notarization_cta_click');
  assert.deepEqual(navigation.map(args => args[2].cta_target), ['start', 'standard_booking', 'document_editor']);
  assert.ok(navigation.every(args => args[2].transport_type === 'beacon'));
  assert.doesNotMatch(JSON.stringify(commands), /private|example\.test|document contents|access=/);
});

test('scheduled CTA clicks and confirmed bookings are separate from purchases and carry no booking identity', () => {
  const page = browser('/florida-start.html');
  page.click('https://safenotarize.com/schedule.html?booking=private-booking&access=private-access');
  page.click('https://safenotarize.com/schedule.html?document_source=own');
  page.api.serviceSelected('regular');
  page.api.documentChoiceSelected('regular', 'own');
  page.api.bookingConfirmed('scheduled');
  page.api.bookingConfirmed('scheduled');
  page.api.bookingConfirmed('standard');
  page.api.bookingConfirmed('private@example.test');
  assert.equal(page.commands.filter(row => row[1] === 'notarization_cta_click' && row[2].cta_target === 'scheduled_booking').length, 1);
  assert.equal(page.commands.filter(row => row[1] === 'notarization_booking_clicked').length, 1);
  assert.equal(page.commands.filter(row => row[1] === 'notarization_booking_confirmed').length, 1);
  assert.equal(page.commands.find(row => row[1] === 'notarization_service_selected')[2].booking_route, 'scheduled');
  assert.equal(page.commands.find(row => row[1] === 'notarization_document_choice')[2].booking_route, 'scheduled');
  assert.doesNotMatch(JSON.stringify(page.commands), /private|purchase|transaction_id|currency/);
  for (const opts of [{ optedOut: true }, { dnt: true }]) assert.equal(browser('/schedule.html', opts).api, undefined);
});

test('all public sitemap pages are covered while receipt and editor pages stay private', () => {
  const pages = [...read('sitemap.xml').matchAll(/<loc>(https:\/\/safenotarize\.com[^<]*)<\/loc>/g)]
    .map(match => new URL(match[1]).pathname.slice(1) || 'index.html');
  assert.ok(pages.length > 90);
  for (const page of pages) {
    const html = read(page);
    assert.equal((html.match(/src="\/assets\/ga4-tracking\.js/g) || []).length, 1, page);
    assert.ok(html.indexOf('/assets/ga4-tracking.js') < html.indexOf('/assets/order-attribution.js'), page);
  }
  for (const page of ['premium-complete.html', 'thank-you.html', 'thank-you-ht.html', 'upload.html',
    'upload-ht.html', 'documents/create.html', 'documents/create/ds-3053.html']) {
    assert.doesNotMatch(read(page), /src="\/assets\/ga4-tracking\.js/, page);
  }
});

test('internal checkout can reuse fresh GA context when the next SDK response is delayed', async () => {
 const storage=new Map(), key='sn_ga4_journey_context';
 const referrer='https://safenotarize.com/documents/vehicle-use-authorization.html';
 browser('/documents/vehicle-use-authorization.html',{storage});
 const saved=storage.get(key);
 for(const path of ['/premium.html','/book.html?flow=scheduled_v1']){
   const ids=await browser(path,{storage,blocked:true,referrer}).api.context();
   assert.equal(ids.clientId,'12345678.1795040000');
   assert.equal(ids.sessionId,'1795040000');
 }
 for(const capturedAt of [Date.now()-1800001,Date.now()+90000]){
   storage.set(key,JSON.stringify({...JSON.parse(saved),capturedAt}));
   assert.equal(await browser('/premium.html',{storage,blocked:true,referrer}).api.context(),null);
 }
 storage.set(key,saved);
 assert.equal(await browser('/premium.html',{storage,blocked:true,referrer:'https://www.google.com/'}).api.context(),null);
 assert.equal(storage.has(key),false);
});
