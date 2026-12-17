import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

for (const suffix of ['', '-ht']) {
  test(`booking${suffix} has working service cards before external services load`, () => {
    const html = read('book' + suffix + '.html');
    assert.doesNotMatch(html, /phase-c\/config\.js|assets\/premium\/services\.js/);
    assert.match(html, /data-sn-direct-services/);
    const bootstrap = html.match(/<script id="sn-booking-view">([\s\S]*?)<\/script>/)[1];
    for (const [search, expected] of [['', 'choice'], ['?document_ready=1&document_source=library', 'choice'],
      ['?service=regular&document_ready=1', 'choice'], ['?service=regular&flow=scheduled_v1', 'intake'], ['?order_id=rec12345678901234', 'intake'], ['?service=premium', 'choice'],
      ['?service=%3Cscript%3Eprivate%3C/script%3E', 'choice']]) {
      const attributes = {};
      runInNewContext(bootstrap, { URLSearchParams, location: { search },
        document: { documentElement: { setAttribute: (key, value) => { attributes[key] = value; } } } });
      assert.equal(attributes['data-sn-booking-view'], expected);
    }
    assert.match(html, /html:not\(\[data-sn-booking-view="intake"\]\) \[data-sn-regular\]/);
    for (const service of ['regular', 'premium']) {
      const anchor = html.match(new RegExp('data-sn-choice-service="' + service + '" data-sn-choice-document="own" href="([^"]+)"'));
      assert.ok(anchor);
      const target = new URL(anchor[1].replaceAll('&amp;', '&'), 'https://safenotarize.com');
      assert.equal(target.pathname, service === 'regular' ? '/schedule.html' : '/premium.html');
      assert.equal(target.searchParams.get('service'), service);
    }
    assert.match(html, /width="40" height="40"/);
    assert.match(html, /class="sn-service-hours"/);
  });
}

test('service hours use Eastern time, weekends and daylight saving without claiming staff availability', () => {
  const source = read('assets/service-hours.js');
  const cases = [
    ['2026-12-10T08:00:00Z', /today at 9 AM Eastern/],
    ['2026-12-11T23:00:00Z', /Choose an available appointment/],
    ['2026-12-12T02:00:00Z', /Saturday at 10 AM Eastern/],
    ['2026-12-12T23:00:00Z', /Monday at 9 AM Eastern/],
    ['2026-12-13T16:00:00Z', /Monday at 9 AM Eastern/],
    ['2026-07-06T13:30:00Z', /Choose an available appointment/],
    ['2026-12-10T13:30:00Z', /today at 9 AM Eastern/]
  ];
  for (const [at, expected] of cases) {
    const node = { textContent: '' };
    const Clock = class extends Date { constructor() { super(at); } };
    runInNewContext(source, { Intl, Date: Clock, window: {},
      document: { documentElement: { lang: 'en' }, querySelectorAll: () => [node] } });
    assert.match(node.textContent, expected, at);
    assert.doesNotMatch(node.textContent, /notary is waiting|connect immediately/i);
  }
  const node = { textContent: '' };
  runInNewContext(source, { Intl, window: {}, Date: class extends Date { constructor() { super('2026-12-13T16:00:00Z'); } },
    document: { documentElement: { lang: 'ht' }, querySelectorAll: () => [node] } });
  assert.match(node.textContent, /lendi a 9 AM, lè Lès/);
});
