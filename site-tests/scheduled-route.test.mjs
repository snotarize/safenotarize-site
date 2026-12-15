import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
const source = readFileSync(new URL('../assets/scheduled.js', import.meta.url), 'utf8');
const root = 'https://safenotarize.com';
class Element {
  constructor(tag = 'div') { this.tag = tag; this.children = []; this.hidden = false; this.value = ''; this.files = [];
    this.listeners = new Map(); this.classList = { remove() {}, toggle() {} }; this.textContent = ''; this.attributes = {}; }
  append(...children) { this.children.push(...children); if (this.tag === 'select' && !this.value) this.value = this.children[0]?.value || ''; }
  prepend(...children) { this.children.unshift(...children); }
  replaceChildren(...children) { this.children = []; this.value = ''; this.append(...children); }
  setAttribute(name, value) { this.attributes[name] = value; } addEventListener(event, callback) { this.listeners.set(event, callback); }
  querySelector(selector) { return this.slots?.[selector] || null; }
  after() {} remove() {} scrollIntoView() {}
}
async function render(path, { enabled = false, slots = [] } = {}) {
  const location = new URL(path, root), nodes = new Map(), storage = new Map(), requests = [], messages = [];
  const el = id => { if (!nodes.has(id)) nodes.set(id, new Element()); return nodes.get(id); };
  const form = el('booking-form'); form.slots = { '.panel-pad': new Element(), '.section-head p': new Element() };
  const window = { requestBookingType: type => { el('booking_type').value = type; }, SN_SCHEDULED: { enabled, endpoint: 'https://safenotarize-phase-c-premium-production.karlberryj.workers.dev/scheduled/v1' },
    showStatus: (...args) => messages.push(args) };
  let assigned;
  runInNewContext(source, { window, location: { pathname: location.pathname, search: location.search, hash: '', origin: root,
    replace: value => { assigned = value; }, assign: value => { assigned = value; } },
    document: { documentElement: { lang: 'en' }, getElementById: el, createElement: tag => new Element(tag) },
    sessionStorage: { getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value), removeItem: key => storage.delete(key) },
    crypto, URL, URLSearchParams, FormData, Intl, Date, AbortSignal, setTimeout,
    fetch: async (url, options) => { requests.push({ url, method: options.method }); return { ok: true, json: async () => ({ slots }) }; }
  });
  await new Promise(resolve => setImmediate(resolve));
  return { window, el, requests, messages, storage, assigned: () => assigned };
}

test('an explicitly scheduled intake fails closed when calendar configuration is unavailable', async () => {
  const page = await render('/book.html?flow=scheduled_v1&document_source=own');
  assert.equal(page.window.SafeNotarizeScheduled.active(), true);
  await page.window.SafeNotarizeScheduled.submit(page.el('booking-form'));
  assert.match(page.messages.at(-1)[1], /scheduling is temporarily unavailable/);
  assert.ok(page.requests.every(request => request.method === 'GET'));
  assert.equal(page.requests.some(request => request.url.includes('make.com')), false);
});

test('booking for another signer survives choosing a time and opens the arranging-contact fields', async () => {
  const page = await render('/schedule.html?booking_type=other&lang=ht', { enabled: true,
    slots: [{ start_time: '2026-12-16T16:10:00.000000Z', status: 'available' }] });
  page.el('schedule-picker').children.at(-1).children[0].listeners.get('click')();
  const next = new URL(page.assigned()); assert.equal(next.searchParams.get('booking_type'), 'other');
  const intake = await render(next.pathname + next.search, { enabled: true });
  assert.equal(intake.el('booking_type').value, 'other');
  const self = await render('/book.html?flow=scheduled_v1&document_source=own', { enabled: true });
  assert.notEqual(self.el('booking_type').value, 'other');
});

test('multiple picker selections accumulate, duplicate selection is harmless, and removal retains the other original', async () => {
  const page = await render('/book.html?flow=scheduled_v1&document_source=own', { enabled: true });
  const section = page.el('booking-form').slots['.panel-pad'].children.find(el => el.className === 'schedule-upload');
  const input = section.children.find(el => el.type === 'file'), list = section.children.find(el => el.tag === 'ul');
  const a = { name: 'first.pdf', size: 1200, lastModified: 1 }, b = { name: 'second.pdf', size: 1400, lastModified: 2 };
  input.files = [a]; input.listeners.get('change')();
  input.files = [b, a]; input.listeners.get('change')();
  assert.deepEqual(Array.from(list.children, item => item.children[0].textContent), ['first.pdf', 'second.pdf']);
  const switchSource = readFileSync(new URL('../book.html', import.meta.url), 'utf8');
  const changeType = switchSource.slice(switchSource.indexOf('    function requestBookingType('), switchSource.indexOf('    function handleModeSwitchModalKeydown('));
  runInNewContext(changeType + "requestBookingType('other'); requestBookingType('self');", {
    document: { getElementById: page.el }, setBookingType: type => { page.el('booking_type').value = type; },
    clearCoordinatorConflictErrors() {}, toggleInvoiceOther() {}, toggleDocumentOther() {}, updateEstimate() {}
  });
  assert.equal(list.children.length, 2); assert.equal(page.el('booking_type').value, 'self');
  list.children[0].children[1].listeners.get('click')();
  assert.deepEqual(Array.from(list.children, item => item.children[0].textContent), ['second.pdf']);
});

test('a rejected file selection leaves the earlier valid originals intact', async () => {
  const page = await render('/book.html?flow=scheduled_v1&document_source=own', { enabled: true });
  const section = page.el('booking-form').slots['.panel-pad'].children.find(el => el.className === 'schedule-upload');
  const input = section.children.find(el => el.type === 'file'), list = section.children.find(el => el.tag === 'ul');
  input.files = [{ name: 'original.pdf', size: 1200 }]; input.listeners.get('change')();
  for (const rejected of [[{ name: 'too-big.pdf', size: 5000001 }], [{ name: 'program.exe', size: 1 }],
    Array.from({ length: 5 }, (_, n) => ({ name: 'extra' + n + '.pdf', size: 1 }))]) {
    input.files = rejected; input.listeners.get('change')();
    assert.deepEqual(Array.from(list.children, item => item.children[0].textContent), ['original.pdf']);
  }
});

test('changing booking type keeps entered booker details but disables them while the signer books for themself', () => {
  for (const path of ['book.html', 'book-ht.html']) {
    const html = readFileSync(new URL('../' + path, import.meta.url), 'utf8'), fields = new Map();
    const el = id => { if (!fields.has(id)) { const e = new Element(); e.setCustomValidity = () => {}; fields.set(id, e); } return fields.get(id); };
    el('booker_name').value = 'Synthetic Booker'; el('booker_email').value = 'booker@example.test';
    const code = html.slice(html.indexOf('    function setBookingType('), html.indexOf('    function hasMeaningfulBookingData('));
    runInNewContext(code + "setBookingType('self'); setBookingType('other');", { document: { getElementById: el }, clearCoordinatorConflictErrors() {} });
    assert.equal(el('booker_name').value, 'Synthetic Booker'); assert.equal(el('booker_email').value, 'booker@example.test');
    assert.equal(el('booker_email').disabled, false); assert.equal(el('booker_email').required, true);
  }
});

test('an existing legacy order is not redirected or recreated while scheduling is disabled', async () => {
  const page = await render('/book.html?service=regular&document_ready=1&order_id=rec12345678901234');
  assert.equal(page.window.SafeNotarizeScheduled.active(), false);
  assert.equal(page.assigned(), undefined); assert.equal(page.requests.length, 0);
});

test('new Standard visitors still go to scheduling when its server is unavailable', async () => {
  const page = await render('/book.html?service=regular&document_ready=1');
  assert.equal(new URL(page.assigned()).pathname, '/schedule.html');
  assert.equal(page.requests.length, 0);
});

test('a missing scheduling client never submits a new form to the old automation', async () => {
  for (const path of ['book.html', 'book-ht.html']) {
    const html = readFileSync(new URL('../' + path, import.meta.url), 'utf8');
    const body = html.slice(html.indexOf('    document.getElementById("booking-form").addEventListener("submit",async function(e){'),
      html.indexOf('    document.getElementById("mode-switch-cancel")'));
    let callback, posted = 0; const messages = [];
    runInNewContext(body, { window: {}, document: { getElementById: () => ({ addEventListener: (_event, fn) => { callback = fn; } }) },
      showStatus: (...args) => messages.push(args), submitIntake: () => posted++ });
    await callback({ preventDefault() {}, currentTarget: {} });
    assert.equal(posted, 0); assert.equal(messages[0][0], 'error');
  }
});

test('enabling scheduling preserves the existing instant route for a saved document', async () => {
  const page = await render('/book.html?service=premium&document_source=library&document_type=child-travel-consent', { enabled: true });
  assert.equal(page.window.SafeNotarizeScheduled.active(), false);
  assert.equal(page.assigned(), undefined);
  assert.equal(page.requests.length, 0);
});

test('enabled scheduling sends a new Standard entry through the picker while preserving the saved-document context', async () => {
  const page = await render('/book.html?service=regular&document_source=library&document_type=child-travel-consent&gclid=fixture-click-123', { enabled: true });
  const next = new URL(page.assigned());
  assert.equal(next.pathname, '/schedule.html'); assert.equal(next.searchParams.get('document_source'), 'library');
  assert.equal(next.searchParams.get('document_type'), 'child-travel-consent'); assert.equal(next.searchParams.get('gclid'), 'fixture-click-123');
});

test('picking a displayed slot preserves its exact UTC value without creating an order or notary session', async () => {
  const time = '2026-12-16T16:10:00.000000Z';
  const page = await render('/schedule.html?document_source=library&document_type=child-travel-consent', {
    enabled: true, slots: [{ start_time: time, status: 'available' }]
  });
  const grid = page.el('schedule-picker').children.at(-1);
  assert.equal(grid.children.length, 1); grid.children[0].listeners.get('click')();
  const draft = JSON.parse(page.storage.get('sn_scheduled_v1_draft'));
  assert.equal(draft.startTime, time);
  const next = new URL(page.assigned()); assert.equal(next.pathname, '/book.html');
  assert.equal(next.searchParams.get('flow'), 'scheduled_v1');
  assert.equal(next.searchParams.get('service'), 'regular');
  assert.equal(next.searchParams.get('document_type'), 'child-travel-consent');
  assert.ok(page.requests.every(request => request.method === 'GET'));
});
