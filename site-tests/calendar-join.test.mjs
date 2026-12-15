import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
const source = readFileSync(new URL('../assets/calendar-join.js', import.meta.url), 'utf8');
const key = 'c1p_' + 'a'.repeat(32) + '_' + 'b'.repeat(32);
async function visit(fragment, target = 'https://safenotarize.com/appointment.html?booking=fixture#resume=private') {
  const state = { message: {}, requests: [] };
  runInNewContext(source, { document: { getElementById: () => state.message }, URLSearchParams, URL, AbortSignal,
    location: { hash: fragment, search: '', pathname: '/join.html', replace: value => { state.target = value; } },
    history: { replaceState: (_a,_b,path) => { state.cleanedPath = path; } },
    window: { SN_SCHEDULED: { endpoint: 'https://safenotarize-phase-c-premium-production.karlberryj.workers.dev/scheduled/v1' } },
    fetch: async (url, options) => { state.requests.push({ url, options }); return { ok: true, json: async () => ({ appointmentUrl: target }) }; }
  });
  await new Promise(resolve => setImmediate(resolve)); return state;
}
test('calendar link removes the private fragment before exchanging it and uses only the secure appointment destination', async () => {
  const page = await visit('#key=' + key);
  assert.equal(page.cleanedPath, '/join.html'); assert.equal(page.requests.length, 1);
  const options = page.requests[0].options; assert.equal(options.cache, 'no-store'); assert.equal(options.referrerPolicy, 'no-referrer');
  assert.equal(options.credentials, 'omit'); assert.equal(JSON.parse(options.body).key, key);
  assert.match(page.target, /^https:\/\/safenotarize.com\/appointment.html/);
});
test('a malformed key never calls the server and a foreign redirect never opens', async () => {
  assert.equal((await visit('#key=bad')).requests.length, 0);
  for (const destination of ['https://foreign.example/appointment.html', 'https://safenotarize.com@foreign.example/appointment.html', 'https://safenotarize.com/pay.html']) {
    const page = await visit('#key=' + key, destination); assert.equal(page.target, undefined); assert.match(page.message.textContent, /call us/);
  }
});
