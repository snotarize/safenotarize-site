# Organic search improvements — December 10, 2026

Visitors searching for authorization letters, residency statements, financial-support letters and vehicle permissions need a clear route from a relevant answer to the right template or notarization service. This release improves those existing pages and their discovery links.

## Published scope

- Clarify titles, descriptions and page headings for authorization, residency and financial-support letters. Align WebPage structured data with the visible content without inventing review dates, credentials or testimonials.
- Explain whose signature needs notarization, what to confirm with the receiving organization, and how a coordinator can book for someone else. Show the existing Standard starting price beside the relevant document choices.
- Link the existing residency affidavit editor directly from its guide and distinguish an affidavit from an ordinary residency letter.
- Add task-specific preparation help to vehicle-release and vehicle-use pages while preserving their existing titles, canonical URLs and free-template routes.
- Add crawlable links to useful document starting points from the homepage, online-notary page and document library. Keep library search and the initial task panel ahead of the added links. Link the existing French-session guide from the French homepage.
- Carry approved residency-affidavit and financial-support document labels through the existing booking-context whitelist. Refresh the shared script version on the booking pages.
- Update sitemap modification dates only for public pages materially changed on December 10. Keep the existing 97-URL main sitemap, canonical URLs and intentional private-flow exclusions.

## Library stability follow-up

The first live mobile check found a 0.248 layout shift while JavaScript populated the library lists. Include the existing official-form and template links in the initial English/Creole HTML, and replace those rows during hydration so they are not duplicated. Search, service selection and the catalog remain interactive. Use a descriptive English navigation label, “Start notarization.”

## Validation

- All 144 existing Node tests pass, including booking, document handoff, privacy, attribution and verified-purchase checks.
- Validate sitemap XML, public-page canonical and robots directives, JSON-LD, local internal-link targets, unique titles/descriptions and mobile layout before deployment.
- After deployment, verify the changed public routes, resubmit the existing sitemap in Google Search Console and Bing Webmaster Tools, and request recrawling of priority documents. Submission acceptance does not mean a page has been indexed or ranked.

Private account performance, order evidence and customer details are not included in this repository. Existing attribution, payment verification and notary-session creation remain unchanged.

## Search guidance

- Google Search Essentials: https://developers.google.com/search/docs/essentials
- Google sitemap guidance: https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap
- Bing Webmaster Guidelines: https://www.bing.com/webmasters/help/webmaster-guidelines-30fba23a
- IndexNow protocol: https://www.indexnow.org/documentation
