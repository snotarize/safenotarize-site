import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const source = readFileSync(new URL('../assets/feedback.js', import.meta.url), 'utf8');
const tick = () => new Promise(resolve => setImmediate(resolve));
function fixture({ linked = true, fail = false } = {}) {
  const ids = ['feedback-form', 'feedback-status', 'feedback-consent', 'feedback-display', 'feedback-comment',
    'feedback-name', 'feedback-submit', 'feedback-received', 'feedback-private', 'feedback-saved-note', 'feedback-opt-out'];
  const elements = Object.fromEntries(ids.map(id => [id, { id, hidden: true, value: '', checked: false, disabled: false,
    dataset: {}, listeners: {}, textContent: '', addEventListener(kind, fn) { this.listeners[kind] = fn; } }]));
  const form = elements['feedback-form']; form.reportValidity = () => true; form.querySelector = () => null;
  form.elements = Object.values(elements).filter(e => e.id !== form.id);
  const calls = [], history = [];
  vm.runInNewContext(source, { URLSearchParams, AbortSignal, location: {
    hash: linked ? '#request=12345678-1234-4123-8123-123456789abc.' + 'a'.repeat(64) : '', pathname: '/feedback.html' },
    history: { replaceState(...args) { history.push(args); } },
    document: { getElementById: id => elements[id] },
    fetch: async (url, options) => {
      calls.push({ url, options, historyCount: history.length });
      if (url.endsWith('/submit') && fail) throw Error('network_lost');
      const body = JSON.parse(options.body);
      return { ok: true, json: async () => ({ state: url.endsWith('/status') ? 'ready' : 'submitted', consent: body.consent === true }) };
    } });
  return { elements, calls, history, submit: () => form.listeners.submit({ preventDefault() {} }) };
}
test('the private token is removed from the URL before the first request; only the fixed HTTPS backend receives it', async () => {
  const t = fixture(); await tick();
  assert.equal(t.history[0][2], '/feedback.html');
  assert.equal(t.calls[0].historyCount, 1);
  assert.equal(t.calls[0].options.referrerPolicy, 'no-referrer');
  assert.equal(t.calls[0].options.credentials, 'omit');
  assert.equal(t.calls[0].url, 'https://safenotarize-phase-c-premium-production.karlberryj.workers.dev/scheduled/v1/feedback/status');
  assert.equal(t.elements['feedback-form'].hidden, false);
});
test('permission changes preserve the comment, and unchecked permission omits the display name', async () => {
  const t = fixture(); await tick();
  t.elements['feedback-comment'].value = 'Helpful service. Please improve the join instructions.';
  t.elements['feedback-name'].value = 'Synthetic T.';
  t.elements['feedback-consent'].checked = true; t.elements['feedback-consent'].listeners.change();
  assert.equal(t.elements['feedback-display'].hidden, false);
  t.elements['feedback-consent'].checked = false; t.elements['feedback-consent'].listeners.change();
  await t.submit();
  const body = JSON.parse(t.calls.at(-1).options.body);
  assert.equal(body.feedback, 'Helpful service. Please improve the join instructions.');
  assert.equal(body.consent, false); assert.equal(body.displayName, '');
  assert.match(t.elements['feedback-saved-note'].textContent, /saved privately/);
  assert.equal(t.elements['feedback-private'].hidden, true);
});
test('a connection failure keeps the customer text and re-enables submission', async () => {
  const t = fixture({ fail: true }); await tick();
  t.elements['feedback-comment'].value = 'Synthetic comment retained after connection failure.';
  await t.submit();
  assert.equal(t.elements['feedback-comment'].value, 'Synthetic comment retained after connection failure.');
  assert.equal(t.elements['feedback-submit'].disabled, false);
  assert.equal(t.elements['feedback-form'].hidden, false);
  assert.match(t.elements['feedback-status'].textContent, /text is still here/);
});
test('the public preview cannot submit and makes no API requests', async () => {
  const t = fixture({ linked: false }); await tick();
  assert.equal(t.calls.length, 0);
  assert.equal(t.elements['feedback-form'].hidden, false);
  assert.equal(t.elements['feedback-submit'].disabled, true);
});
test('the form has no tracking or chat and public testimonial content is rendered as text', () => {
  const html = readFileSync(new URL('../feedback.html', import.meta.url), 'utf8');
  const script = readFileSync(new URL('../assets/customer-testimonials.js', import.meta.url), 'utf8');
  assert.doesNotMatch(html, /ga4|google-ads|tawk|order-attribution|visitor-journey/);
  assert.match(html, /noindex,nofollow/); assert.match(html, /name="referrer" content="no-referrer"/);
  assert.doesNotMatch(script, /innerHTML|insertAdjacentHTML|document\.write/);
  assert.doesNotMatch(source, /localStorage|sessionStorage/);
  const css = readFileSync(new URL('../assets/feedback.css', import.meta.url), 'utf8');
  assert.match(css, /font:16px/); assert.match(css, /min-height:46px/);
});
