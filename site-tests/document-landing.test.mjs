import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const pages = [
  ['florida-affidavit-notary.html', 'affidavit'],
  ['florida-power-of-attorney-notary.html', 'power-of-attorney'],
  ['florida-travel-consent-notary.html', 'child-travel-consent']
];

for (const [path, type] of pages) {
  test(`${path} works with native links and explains document-specific requirements`, () => {
    const html = read(path);
    assert.match(html, new RegExp(`data-sn-document-type="${type}"`));
    assert.match(html, /noindex, follow/);
    assert.match(html, /id="before-you-start"/);
    assert.match(html, /U\.S\. and international signers welcome/);
    assert.match(html, /International from \$35/);
    const own = [...html.matchAll(/data-sn-choice-service="(regular|premium)" data-sn-choice-document="own" href="([^"]+)"/g)];
    assert.equal(own.length, 2);
    for (const [, service, href] of own) {
      const next = new URL(href.replaceAll('&amp;', '&'), 'https://safenotarize.com');
      assert.equal(next.pathname, service === 'regular' ? '/schedule.html' : '/premium.html');
      assert.equal(next.searchParams.get('document_type'), type);
      assert.equal(next.searchParams.get('document_source'), 'own');
    }
    const templateLinks = [...html.matchAll(/data-sn-choice-service="(regular|premium)" data-sn-choice-document="template" href="([^"]+)"/g)];
    assert.equal(templateLinks.length, type === 'power-of-attorney' ? 0 : 2);
    for (const [, service, href] of templateLinks) {
      const next = new URL(href.replaceAll('&amp;', '&'), 'https://safenotarize.com');
      assert.equal(next.pathname, '/documents/create.html');
      assert.equal(next.searchParams.get('type'), type);
      assert.equal(next.searchParams.get('service'), service);
      assert.match(read('documents/create.html'), new RegExp(`['"]${type}['"]`));
    }
    // Cards retain the short, scannable feature copy requested by the user.
    for (const list of html.matchAll(/class="sn-service-highlights">([\s\S]*?)<\/ul>/g)) {
      for (const item of list[1].matchAll(/<li>([^<]+)<\/li>/g)) assert.ok(item[1].split(/\s+/).filter(word => word !== '·').length <= 4);
    }
  });
}

function documentIntent(search) {
  const element = { hidden: true, textContent: '' };
  const window = {};
  runInNewContext(read('assets/document-intent.js'), { window, location: { search }, URLSearchParams,
    document: { querySelectorAll: () => [element] } });
  return { element, note: window.SafeNotarizeDocumentIntent.note() };
}

test('intake and checkout show a fixed document label without displaying private query values', () => {
  for (const [type, label] of [['affidavit', 'Affidavit'], ['power-of-attorney', 'Power of attorney'], ['child-travel-consent', 'Child travel consent']]) {
    const { element, note } = documentIntent('?document_type=' + type + '&email=private@example.test&token=private-token');
    assert.equal(element.hidden, false);
    assert.equal(element.textContent, 'Your document: ' + label);
    assert.equal(note, 'Document requested: ' + label + '.');
  }
  for (const type of ['', 'constructor', '__proto__', '<script>private</script>']) {
    const { element, note } = documentIntent('?document_type=' + encodeURIComponent(type));
    assert.equal(element.hidden, true);
    assert.equal(note, '');
  }
});

test('the POA selection reaches the Standard order through notes without changing the PDF handoff contract', () => {
  const html = read('book.html');
  const allowlist = html.match(/DOCUMENT_TYPE_ALLOWLIST = new Set\((\[[^;]+\])\)/)[1];
  assert.equal(JSON.parse(allowlist).includes('power-of-attorney'), false);
  const expression = html.match(/notes:(\[[^\n]+),\n/)[1];
  const result = runInNewContext(expression, {
    window: { SafeNotarizeDocumentIntent: { note: () => documentIntent('?document_type=power-of-attorney').note } },
    data: { notes: 'Please confirm my witness arrangements.' }, locationNote: 'Location needs review.'
  });
  assert.equal(result, 'Document requested: Power of attorney.\nPlease confirm my witness arrangements.\nLocation needs review.');
  assert.equal(runInNewContext(expression, { window: {}, data: { notes: 'Existing request' }, locationNote: '' }), 'Existing request');
  for (const path of ['book.html', 'premium.html']) {
    const source = read(path);
    assert.match(source, /data-sn-document-context hidden/);
    assert.match(source, /src="\/assets\/document-intent\.js\?v=20261210-search" defer/);
  }
});
