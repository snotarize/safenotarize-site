import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const source = readFileSync(new URL('../assets/premium/checkout.js', import.meta.url), 'utf8');

async function checkout({ configAvailable = true, ready = true } = {}) {
  const nodes = new Map(), observations = [], requests = [];
  const el = id => {
    if (!nodes.has(id)) nodes.set(id, { hidden: true, disabled: false, valueAsNumber: 0,
      checked: false, clientWidth: 360, listeners: new Map(),
      addEventListener(name, callback) { this.listeners.set(name, callback); } });
    return nodes.get(id);
  };
  let cardChange;
  const config = { mode: 'live', endpoint: 'https://example.test/phase-c',
    estimatedAuthorization: true, stripePublishableKey: 'pk_live_fixture', turnstileSiteKey: 'fixture',
    pricing: { base: 3000, notarization: 2500, service: 500, additionalSigner: 1000, additionalStamp: 1000, witness: 1500 } };
  const window = {
    SafeNotarizePremium: { settings: () => configAvailable ? config : null,
      documentContext: () => ({ source: 'own', pending: null }), backPath: '/start.html', libraryPath: '/documents/library.html' },
    SafeNotarizeAnalytics: { failure: (...args) => observations.push(['issue', ...args]),
      formStarted: (...args) => observations.push(['input', ...args]) },
    SafeNotarizeOrderAttribution: { bookingStarted: (...args) => observations.push(['ready', ...args]) },
    Stripe: () => ({ elements: () => ({ create: () => ({ mount() {}, on(name, callback) {
      assert.equal(name, 'change'); cardChange = callback;
    } }) }) }),
    turnstile: { render(_target, options) { options.callback('synthetic-security-token'); return 'widget'; } }
  };
  runInNewContext(source, { window, location: new URL('https://safenotarize.com/premium.html'),
    URL, URLSearchParams, AbortSignal: { timeout: () => ({}) },
    sessionStorage: { getItem: () => null },
    document: { documentElement: {}, getElementById: el, createElement: () => ({}),
      head: { append: script => script.onload() } },
    fetch: async (url, options) => {
      requests.push({ url, method: options.method });
      assert.match(url, /\/availability\?/);
      assert.equal(options.method, 'GET');
      return { ok: true, json: async () => ({ ready, mode: 'live' }) };
    }
  });
  await new Promise(resolve => setImmediate(resolve));
  return { el: name => el('premium-' + name), cardChange, observations, requests };
}

test('the visible hold follows the existing price estimate and changing extras clears authorization consent', async () => {
  const page = await checkout();
  assert.equal(page.el('form').hidden, false);
  assert.equal(page.el('hold-total').textContent, '$30');
  page.el('extra-signers').valueAsNumber = 1;
  page.el('extra-stamps').valueAsNumber = 2;
  page.el('witnesses').valueAsNumber = 1;
  page.el('terms').checked = true;
  page.el('estimate').listeners.get('input')();
  assert.equal(page.el('hold-total').textContent, '$75');
  assert.equal(page.el('submit').textContent, 'Authorize $75 and continue');
  assert.match(page.el('terms-label').textContent, /I authorize a \$75 hold/);
  assert.equal(page.el('terms').checked, false);
  assert.ok(page.requests.every(request => request.method === 'GET'));
});

test('Stripe input observations use fixed categories without sending the card error or contents', async () => {
  const page = await checkout();
  page.cardChange({ empty: true });
  assert.equal(page.observations.some(row => row[0] === 'input'), false);
  page.cardChange({ empty: false, error: { message: 'private card input', code: 'private-code' } });
  page.cardChange({ empty: false, error: { message: 'another private error' } });
  assert.equal(page.observations.filter(row => row[0] === 'issue').length, 1);
  assert.equal(page.observations.find(row => row[0] === 'issue')[2], 'card_details_invalid');
  assert.doesNotMatch(JSON.stringify(page.observations), /private|card input|code/);
});

test('native entry links do not bypass unavailable checkout configuration or server availability', async () => {
  const missing = await checkout({ configAvailable: false });
  assert.equal(missing.requests.length, 0);
  assert.equal(missing.el('form').hidden, true);
  assert.equal(missing.el('status').textContent, 'On-demand checkout is currently unavailable.');
  const unavailable = await checkout({ ready: false });
  assert.equal(unavailable.el('form').hidden, true);
  assert.equal(unavailable.cardChange, undefined);
  assert.deepEqual(unavailable.observations, [['issue', 'premium', 'checkout_unavailable']]);
});
