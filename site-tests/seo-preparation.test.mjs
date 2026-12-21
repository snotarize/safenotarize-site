import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const targets = [
  "documents/vehicle-bill-of-sale.html",
  "affidavit-of-correction-notary.html",
  "documents/general-affidavit-guide.html",
  "designation-of-healthcare-surrogate-notary.html",
  "documents/release-of-information-authorization-guide.html",
  "international-online-notary.html",
  "revocation-of-power-of-attorney-notary.html",
  "certification-of-trust-notary.html",
  "online-notary-with-witnesses.html",
  "authorized-signer-affidavit-notary.html",
  "acceptable-id-online-notary.html",
  "child-pickup-authorization-notary.html",
  "advance-healthcare-directive-notary.html",
  "medical-power-of-attorney-notary.html",
  "vehicle-power-of-attorney-notary.html",
  "documents/affidavit-of-support.html",
  "financial-power-of-attorney-notary.html",
  "corporate-resolution-notary.html",
  "durable-power-of-attorney-notary.html",
  "documents/temporary-guardianship-authorization.html",
  "caregiver-authorization-affidavit-notary.html",
  "documents/medical-consent.html",
  "documents/financial-support-letter.html",
  "documents/ht/business-authorization-letter.html",
  "documents/ht/employment-verification-letter.html",
  "documents/ht/general-consent-letter.html",
  "documents/ht/release-of-information-authorization.html",
  "documents/ht/travel-authorization.html",
  "documents/invitation-letter.html"
];
const sitemap = read('sitemap.xml');
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
test('all 29 priority pages have unique, visible preparation guidance, links and indexable canonicals', () => {
 const headings = new Set();
 for (const path of targets) {
   const html=read(path);
   const canonical='https://safenotarize.com/'+path;
   assert.ok(urls.includes(canonical),path);
   assert.ok(html.includes('href="'+canonical+'"'),path);
   assert.doesNotMatch(html,/<meta[^>]+name="robots"[^>]+content="[^"]*noindex/i,path);
   assert.equal((html.match(/<h1\b/g)||[]).length,1,path);
   assert.ok(html.includes('/assets/seo-preparation.css'),path);
   const note=html.match(/<section class="sn-preparation-note[^"]*"[^>]*>([\s\S]*?)<\/section>/);
   assert.ok(note,path);
   const heading=note[1].match(/<h2 id="sn-preparation-title">([^<]+)<\/h2>/)[1];
   assert.ok(!headings.has(heading),path); headings.add(heading);
   assert.equal((note[1].match(/<li><strong>/g)||[]).length,3,path);
   const links=[...note[1].matchAll(/<a href="([^"]+)">/g)].map(m=>m[1]);
   assert.equal(links.length,2,path);
   assert.equal(new Set(links).size,2,path);
   for (const href of links) {
     assert.ok(href.startsWith('/') && href.endsWith('.html'),path);
     const destination='https://safenotarize.com'+href;
     assert.ok(urls.includes(destination),href);
     assert.ok(read(href.slice(1)).includes('href="'+destination+'"'),href);
   }
 }
});
test('sitemap maintains unique public URLs and excludes transactional pages',()=>{
 assert.equal(urls.length,97);
 assert.equal(new Set(urls).size,97);
 for(const path of ['upload.html','thank-you.html','premium.html','schedule.html','start.html','documents/create.html','assets/official-forms/ps-1583-06-2024.pdf'])assert.ok(!urls.includes('https://safenotarize.com/'+path),path);
});
