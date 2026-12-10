# Organic conversion improvements - December 10, 2026

The audit found only 35 organic sessions in the latest GA4 28-day report. Its mobile lab run gave the document-ready booking service chooser a 56 performance score, 9.7-second LCP and 0.383 CLS, compared with 100 and 0.9-second LCP on the public vehicle-release page. These are pre-release lab observations, not measured lost revenue.

## Website changes

- Serve both English/Creole booking choices in the initial HTML, using native links and short feature lists. Remove the remote configuration and dynamic service renderer from these two pages. Preserve authoritative Premium validation at checkout.
- Select chooser versus Standard intake before first paint. Reserve logo and availability space. Service hours use America/New_York, including daylight saving, Saturday and Sunday; service hours do not promise a notary is currently waiting.
- Carry fixed vehicle-release, vehicle-use, residency and authorization labels into intake/checkout. Include explicit optional notarization pricing beside the two generic PDF editors while retaining the free-copy route and existing secure handoff.
- Separate booking-only clicks from editor/library navigation. Count Standard checkout only on the selected visible intake route. Reuse a real, recent analytics session in the clean document frame, with a 30-minute limit and an explicit linked/unlinked indicator.
- Link the existing vehicle templates from the notary services guide and expose both vehicle referral destinations in the existing partner kit.

## Reporting definitions configured in GA4

Property 545412805 already had event-scoped `booking_route`, `form_type` and `form_language`. On December 10, the live Admin table confirmed five new event-scoped definitions: `cta_target`, `booking_step`, `document_choice`, `error_type` and `journey_linked` (eight total). Purchase remains the completed-paid-service outcome. No template, click, intake or payment hold was made a purchase or a new ad primary conversion.

These definitions apply prospectively. Report organic, referral, direct and paid traffic separately. Use a filtered report for traffic-quality investigation; do not permanently drop whole countries or erase historical rows from the evidence.

## Order reconciliation boundary

The website already sends proof-bound Standard/Premium order attribution to private collectors, including organic/referral classification and consent-eligible GA4 identity. This change improves the client journey without changing that collector contract. The deployed payment-verification reporter and private attribution datastore are not contained in this public repository. Reconciliation must use those authoritative records; blank Intake Source fields must not be backfilled by guessing. Use the existing private reporting workflows and current production bindings; a staging README does not establish which code is deployed.

On December 10, the established private GitHub Actions connection successfully read the current production attribution and order stores. The follow-up reconciled the November 12-December 9 and November 26-December 9 Eastern-time order cohorts using private order proofs and read-only payment evidence. Source totals, revenue, readiness details and the diagnostic scripts are retained privately. No production orders, payments, sessions, events, settings or Worker deployments were changed by that investigation.

## Growth materials and evaluation

The existing `/partner.html#vehicle-release-referral` kit has its counter poster, QR code and referral-tagged customer link. It also links the vehicle-use letter. Relevant partners can link directly to the document they need, using `utm_medium=referral` on incoming links. Do not put new campaign tags on internal website links or claim a business is a partner without an agreement.

Suggested referral introduction for review: "SafeNotarize helps vehicle owners prepare a release letter and, when your facility accepts it, complete online notarization. The template is free; Standard notarization starts at $25 for 1 signer and 2 stamps. Here is the customer page and counter poster. Would this be useful for customers who cannot collect their vehicle themselves?"

After release, compare the same document/device cohorts: qualified entries, booking-only clicks, service choices, visible intake starts, accepted intakes, document/session readiness, joined sessions and verified paid/completed orders. Count free downloads separately. With this traffic volume, review sequential changes and avoid declaring a winner from one or two orders.

## Verification

Run `node --test site-tests/*.test.mjs`, inspect the live native links/Standard form and rerun the identical mobile PageSpeed URL. The unit suite exercises routing, opt-outs, real/invalid/stale analytics identity, no private query forwarding, no purchase from a page view, and weekends/daylight saving. No new customer order, provider session, card authorization or email is necessary for this release's tests.

### Published results

- [PR 57](https://github.com/snotarize/safenotarize-site/pull/57) merged as `ca3077e156a0df5518c3d50beef3b2493168dd77`; its GitHub Actions check passed. All 144 local Node tests passed, and `git diff --check` passed.
- Live English and Creole document-ready URLs displayed the native choices, selected document and next Standard hours. Selecting Standard revealed the existing intake and preserved the document type. The vehicle-release editor displayed its specific heading, optional prices and free-copy action.
- The [post-release mobile PageSpeed report](https://pagespeed.web.dev/analysis/https-safenotarize-com-book-html/28l1d7pmn23i5q4enidx8p?hl=en&form_factor=mobile), captured December 10 at 3:39 AM Eastern, tested the same full document-ready vehicle-release booking URL as the baseline.

| Mobile lab metric | Before | After |
| --- | ---: | ---: |
| Performance | 56 | 99 |
| Largest Contentful Paint | 9.7 s | 1.1 s |
| Cumulative Layout Shift | 0.383 | 0.030 |
| Total Blocking Time | 90 ms | 150 ms |

These are individual lab runs, not field measurements or proof of increased conversions. Real-user field data was unavailable. No customer data was entered or submitted in the live checks. The subsequent private source-to-paid-order reconciliation used the established GitHub Actions connection to Cloudflare and the order systems.
