import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const source = read('assets/service-choice-links.js');
const origin = 'https://safenotarize.com';

function render(path, { lang = 'en', blockedMeasurement = false, pageType = '' } = {}) {
  const observations = [];
  const links = [];
  for (const service of ['regular', 'premium']) for (const choice of ['own', 'template']) {
    const listeners = new Map();
    const attributes = { 'data-sn-choice-service': service, 'data-sn-choice-document': choice };
    links.push({ getAttribute: key => attributes[key],
      addEventListener: (event, callback) => listeners.set(event, callback),
      click: () => listeners.get('click')?.(), service, choice });
  }
  const window = { SafeNotarizeOrderAttribution: { serviceSelected(service) {
    if (blockedMeasurement) throw Error('measurement unavailable');
    observations.push(['service', service]);
  } }, SafeNotarizeAnalytics: { documentChoiceSelected: (...args) => observations.push(['document', ...args]) } };
  runInNewContext(source, {
    window, location: new URL(path, origin), URL, URLSearchParams,
    document: { documentElement: { lang }, body: { getAttribute: () => pageType }, querySelectorAll: selector => selector === '.sn-choice-library a' ? [] : links }
  });
  return { links, observations };
}

for (const lang of ['en', 'ht']) {
  const suffix = lang === 'ht' ? '-ht' : '';
  test(`${lang} direct choices open the correct intake, checkout and template routes`, () => {
    const { links } = render('/start' + suffix + '.html', { lang });
    for (const link of links) {
      const next = new URL(link.href, origin);
      assert.equal(next.searchParams.get('service'), link.service);
      if (link.choice === 'template') {
        assert.equal(next.pathname, '/documents/library' + suffix + '.html');
        assert.equal(next.searchParams.has('document_ready'), false);
      } else if (link.service === 'regular') {
        assert.equal(next.pathname, '/schedule.html');
        assert.equal(next.searchParams.get('document_ready'), '1');
        assert.equal(next.searchParams.get('document_source'), 'own');
      } else {
        assert.equal(next.pathname, '/premium.html');
        assert.equal(next.searchParams.get('lang'), lang === 'ht' ? 'ht' : null);
      }
    }
  });
}

test('a saved PDF keeps its type and library route without disclosing its access capability', () => {
  const { links } = render('/start.html?document_source=library&document_type=general-affidavit&access=private-access&order_id=private-order&email=private%40example.test');
  for (const link of links.filter(link => link.choice === 'own')) {
    const next = new URL(link.href, origin);
    assert.equal(next.searchParams.get('document_type'), 'general-affidavit');
    assert.equal(next.searchParams.get('document_source'), 'library');
    assert.doesNotMatch(link.href, /private|access|order_id|email/);
  }
});

test('paid-click attribution survives direct navigation while unapproved query fields are dropped', () => {
  const { links, observations } = render('/florida-start.html?gclid=fixture-click-123&utm_source=google&utm_medium=cpc&utm_campaign=online_notary_7872348986&redirect=https://example.test&document_type=../../private&email=private@example.test');
  for (const link of links) {
    const next = new URL(link.href, origin);
    assert.equal(next.origin, origin);
    assert.equal(next.searchParams.get('gclid'), 'fixture-click-123');
    assert.equal(next.searchParams.get('utm_campaign'), 'online_notary_7872348986');
    assert.equal(next.searchParams.has('document_type'), false);
    assert.doesNotMatch(link.href, /private|redirect|example\.test/);
    link.click();
  }
  assert.equal(observations.filter(row => row[0] === 'service').length, 4);
  assert.equal(observations.filter(row => row[0] === 'document').length, 4);
});

test('measurement failure cannot stop a direct service link', () => {
  const { links } = render('/start.html', { blockedMeasurement: true });
  for (const link of links) assert.doesNotThrow(() => link.click());
});

for (const pageType of ['affidavit', 'child-travel-consent', 'power-of-attorney']) {
  test(`${pageType} landing choices retain the page intent and paid-click attribution`, () => {
    const { links } = render('/document-page.html?document_type=ds-3053&document_source=library&gclid=fixture-click-123&utm_content=document_fixture&email=private@example.test&token=secret', { pageType });
    for (const link of links) {
      const next = new URL(link.href, origin);
      assert.equal(next.searchParams.get('gclid'), 'fixture-click-123');
      assert.equal(next.searchParams.get('utm_content'), 'document_fixture');
      assert.doesNotMatch(link.href, /private|secret|ds-3053|token|email/);
      if (link.choice === 'own') {
        assert.equal(next.searchParams.get('document_type'), pageType);
        assert.equal(next.searchParams.get('document_source'), 'own');
      } else if (pageType !== 'power-of-attorney') {
        assert.equal(next.pathname, '/documents/create.html');
        assert.equal(next.searchParams.get('type'), pageType);
        assert.equal(next.searchParams.get('service'), link.service);
      } else {
        assert.equal(next.pathname, '/documents/library.html');
      }
    }
  });
}

test('an unrecognized page type cannot override the existing document route', () => {
  const { links } = render('/start.html?document_type=affidavit', { pageType: 'constructor' });
  for (const link of links.filter(link => link.choice === 'own')) {
    assert.equal(new URL(link.href, origin).searchParams.get('document_type'), 'affidavit');
  }
});

test('all service entry pages expose working native choices without remote configuration or an extra gate', () => {
  for (const path of ['start.html', 'florida-start.html', 'start-ht.html']) {
    const html = read(path);
    assert.match(html, /data-sn-direct-services/);
    assert.match(html, /class="sn-choice-library"/);
    assert.match(html, /id="need-btn" href="\/documents\/library/);
    assert.doesNotMatch(html, /phase-c\/config\.js|assets\/premium\/services\.js|sn-start-fallback/);
    for (const service of ['regular', 'premium']) {
      assert.match(html, new RegExp('data-sn-choice-service="' + service + '" data-sn-choice-document="own" href="/'));

    }
  }
});

test('specialist residency and travel landing pages preserve the selected document type and native booking routes', () => {
  for (const slug of ['proof-of-residency-affidavit', 'child-travel-consent']) {
    const html = read('documents/' + slug + '.html');
    assert.match(html, new RegExp('data-sn-document-type="' + slug + '"'));
    const now = html.indexOf('data-sn-choice-service="premium"');
    const later = html.indexOf('data-sn-choice-service="regular"');
    assert.ok(now > 0 && later > now);
    assert.match(html, new RegExp('href="/premium.html\\?service=premium&amp;document_source=own&amp;document_type=' + slug + '"'));
    assert.match(html, new RegExp('href="/schedule.html\\?service=regular&amp;document_source=own&amp;document_ready=1&amp;document_type=' + slug + '"'));
    assert.match(html, /sn-choice-library/);
    const { links } = render('/documents/' + slug + '.html?gclid=fixture-click-123&utm_content=specialist&document_type=other&email=private@example.test', { pageType: slug });
    for (const link of links.filter(link => link.choice === 'own')) {
      const url = new URL(link.href, origin);
      assert.equal(url.searchParams.get('document_type'), slug);
      assert.equal(url.searchParams.get('gclid'), 'fixture-click-123');
      assert.equal(url.searchParams.get('utm_content'), 'specialist');
      assert.equal(url.searchParams.get('document_source'), 'own');
      assert.doesNotMatch(url.href, /private/);
    }
  }
});
