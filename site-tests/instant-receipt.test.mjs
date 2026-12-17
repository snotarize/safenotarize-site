import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
const completeScript = readFileSync(new URL('../assets/premium/complete.js', import.meta.url), 'utf8');
const assets = {
  '/premium-complete.html': { body: readFileSync(new URL('../premium-complete.html', import.meta.url), 'utf8') },
  '/assets/premium/receipt.css': { body: readFileSync(new URL('../assets/premium/receipt.css', import.meta.url), 'utf8') }
};
// Sample final-invoice API replies; the backend tests verify saved-quote selection.
const finalReceiptDetails = (order, invoice) => ({
  amount: invoice.amount, signers: invoice.signer_count, stamps: invoice.stamp_count,
  witnesses: invoice.witness_count, pricing: savedRates(order.pricing_base ?? 3000)
});

const origin = 'https://safenotarize-phase-c-premium-production.karlberryj.workers.dev';
const orderId = '11111111-1111-4111-8111-111111111111';
const documentId = '22222222-2222-4222-8222-222222222222';
const savedRates = base => ({ base, notarization: 2500, service: base - 2500,
  additionalSigner: 1000, additionalStamp: 1000, witness: 1500 });
const invoice = (amount, signers = 1, stamps = 1, witnesses = 0) => ({ amount,
  signer_count: signers, stamp_count: stamps, witness_count: witnesses });
const quotedOrder = base => ({ pricing_version: 'instant-hours-v1', pricing_base: base });

function element(tagName = 'div') {
  return { tagName, hidden: true, disabled: false, textContent: '', children: [], listeners: {},
    append(...items) { this.children.push(...items); },
    replaceChildren(...items) { this.children = [...items]; },
    addEventListener(name, action) { this.listeners[name] = action; },
    click() { return this.listeners.click?.(); }
  };
}

async function render(info, options = {}) {
  const names = ['premium-complete-heading', 'premium-complete-status', 'premium-final-breakdown',
    'premium-final-pay', 'premium-final-refresh', 'premium-downloads', 'premium-complete-icon'];
  const elements = Object.fromEntries(names.map(name => [name, element()]));
  const location = new URL('/premium-complete.html?order=' + orderId + (options.lang === 'ht' ? '&lang=ht' : ''), origin);
  location.hash = '#resume=1999999999.' + 'a'.repeat(64);
  const storage = new Map(), calls = [];
  const document = { documentElement: {}, getElementById: id => elements[id], createElement: element };
  const sessionStorage = { getItem: key => storage.get(key) || null,
    setItem: (key, value) => storage.set(key, value), removeItem: key => storage.delete(key) };
  const config = { mode: 'live', endpoint: origin + '/phase-c', pricing: savedRates(options.currentBase || 3000) };
  const fetch = async (url, request) => {
    calls.push({ url, request });
    if (options.fail) return { ok: false };
    if (url.endsWith('/final/status')) return { ok: true, json: async () => info };
    if (url.endsWith('/delivery/list')) return { ok: true, json: async () => ({ documents: options.documents || [{ id: documentId,
      downloadPath: '/phase-c/delivery/file/' + orderId + '/' + documentId + '/safenotarize-notarized-1.pdf' }] }) };
    throw Error('unexpected_network_call');
  };
  runInNewContext(completeScript, { document, location, sessionStorage, URL, URLSearchParams, AbortSignal, fetch,
    window: { SafeNotarizePremium: { settings: () => config } },
    history: { replaceState(_state, _title, url) { location.href = new URL(url, location).href; } },
    setTimeout() { return 1; }, clearTimeout() {} });
  await new Promise(setImmediate);
  return { elements, calls, location, storage, document };
}

const amounts = result => result.elements['premium-final-breakdown'].children
  .filter(node => node.tagName === 'dd').map(node => node.textContent);

test('a daytime order retains its saved $25 base when completed outside business hours', async () => {
  const details = finalReceiptDetails(quotedOrder(2500), invoice(2500));
  const result = await render({ state: 'paid', ...details }, { currentBase: 3000 });
  assert.deepEqual(amounts(result), ['$25.00', '$25.00']);
  assert.equal(result.elements['premium-downloads'].children.length, 1);
  assert.equal(result.elements['premium-final-refresh'].hidden, false);
  assert.equal(result.elements['premium-final-refresh'].textContent, 'Refresh download link');
  assert.equal(result.elements['premium-complete-icon'].hidden, false);
});

test('after-hours and legacy orders show a $30 base without a second $5 delivery line', async () => {
  for (const order of [quotedOrder(3000), {}]) {
    const details = finalReceiptDetails(order, invoice(3000));
    const result = await render({ state: 'paid', ...details }, { currentBase: 2500 });
    assert.deepEqual(amounts(result), ['$30.00', '$30.00']);
  }
});

test('actual additional signers, stamps and witnesses reconcile to the final invoice total', async () => {
  const details = finalReceiptDetails(quotedOrder(2500), invoice(7000, 2, 3, 1));
  const result = await render({ state: 'paid', ...details });
  assert.deepEqual(amounts(result), ['$25.00', '$10.00', '$20.00', '$15.00', '$70.00']);
});

test('missing or inconsistent historical pricing shows the verified total without invented charges', async () => {
  for (const pricing of [undefined, savedRates(3000), { ...savedRates(2500), additionalStamp: NaN }]) {
    const result = await render({ state: 'paid', amount: 2500, signers: 1, stamps: 1, witnesses: 0, pricing });
    assert.deepEqual(amounts(result), ['$25.00']);
    assert.equal(result.elements['premium-downloads'].children.length, 1);
  }
});

test('payment and review states never expose document links and retain a recovery action', async () => {
  for (const state of ['waiting', 'review', 'payment_required']) {
    const result = await render({ state, ...finalReceiptDetails(quotedOrder(2500), invoice(2500)) });
    assert.equal(result.elements['premium-downloads'].children.length, 0);
    assert.equal(result.elements['premium-final-refresh'].hidden, false);
    assert.equal(result.elements['premium-final-pay'].hidden, state !== 'payment_required');
    assert.equal(result.calls.length, 1);
  }
});

test('an expired access grant or unavailable document does not leave a misleading ready state', async () => {
  for (const options of [{ fail: true }, { documents: [{ id: 'malformed', downloadPath: 'https://example.test/file.pdf' }] }]) {
    const result = await render({ state: 'paid', ...finalReceiptDetails(quotedOrder(2500), invoice(2500)) }, options);
    assert.equal(result.elements['premium-downloads'].children.length, 0);
    assert.equal(result.elements['premium-final-refresh'].hidden, false);
    assert.equal(result.elements['premium-complete-icon'].hidden, true);
  }
});

test('emailed return links remove their private fragment and keep download requests scoped', async () => {
  const result = await render({ state: 'paid', ...finalReceiptDetails(quotedOrder(2500), invoice(2500)) });
  assert.equal(result.location.hash, '');
  assert.ok(result.storage.has('sn_premium_resume_' + orderId));
  for (const { url, request } of result.calls) {
    assert.ok(url.startsWith(origin + '/phase-c/'));
    assert.equal(request.credentials, 'same-origin');
    assert.equal(request.referrerPolicy, 'no-referrer');
    assert.equal(request.cache, 'no-store');
  }
  const link = result.elements['premium-downloads'].children[0];
  assert.equal(link.href, '/phase-c/delivery/file/' + orderId + '/' + documentId + '/safenotarize-notarized-1.pdf');
});

test('Creole receipt retains its existing approved wording and receives the same accurate amount', async () => {
  const result = await render({ state: 'paid', ...finalReceiptDetails(quotedOrder(2500), invoice(2500)) }, { lang: 'ht' });
  assert.deepEqual(amounts(result), ['$25.00', '$25.00']);
  assert.equal(result.elements['premium-complete-heading'].textContent, 'Dokiman notarye ou');
  assert.equal(result.elements['premium-complete-status'].textContent, 'Peman an konfime. Dokiman notarye ou pare.');
});

test('hosted receipt has matching branding and a primary download before the breakdown, with no analytics', () => {
  const html = assets['/premium-complete.html'].body;
  assert.match(html, /sn-customer-header/);
  assert.match(html, /safenotarize-phase-c-premium-production\.karlberryj\.workers\.dev\/phase-c\/config\.js/);
  assert.match(html, /https:\/\/safenotarize.com\/White-logo-transparent-background.png/);
  assert.ok(html.indexOf('id="premium-downloads"') < html.indexOf('id="premium-final-breakdown"'));
  assert.doesNotMatch(html, /google-ads|ga4-|order-attribution|tawk|stripe\.com\/v3/);
  assert.match(assets['/assets/premium/receipt.css'].body, /@media\(max-width:520px\)/);
  assert.match(html, /name="robots" content="noindex, nofollow"/);
  assert.match(html, /name="referrer" content="no-referrer"/);
});
