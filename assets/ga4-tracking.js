(() => {
  'use strict';

  const origins = new Set(['https://safenotarize.com', 'https://www.safenotarize.com']);
  // Private receipts, uploads, document editors and Worker-hosted documents are deliberately excluded.
  if (!origins.has(location.origin) || window.parent !== window ||
      navigator.globalPrivacyControl === true || navigator.doNotTrack === '1' ||
      /^\/(?:appointment|join|scheduled|pay|premium-complete|thank-you(?:-ht)?|upload(?:-ht)?)(?:\.html)?$/.test(location.pathname) ||
      /^\/documents\/create(?:\/|(?:-ht)?\.html)/.test(location.pathname)) return;
  if (window.SafeNotarizeAnalytics) return;

  // Reuse the existing chat visitor timeline; only public, allowlisted events leave the page.
  if (!document.querySelector('script[src*="/assets/visitor-journey.js"]')) {
    const journey = document.createElement('script');
    journey.async = true;
    journey.src = '/assets/visitor-journey.js?v=20261219-chat-opt-in';
    journey.referrerPolicy = 'no-referrer';
    document.head.append(journey);
  }

  const stream = 'G-EJKPHSTSNH';
  const contextKey = 'sn_ga4_journey_context';
  function clearContext() {
    try { sessionStorage.removeItem(contextKey); } catch { /* Storage is optional. */ }
  }
  const params = new URLSearchParams(location.search);
  const hasPaidClick = ['gclid', 'dclid', 'gbraid', 'wbraid', 'msclkid'].some(key => params.has(key));
  const medium = (params.get('utm_medium') || '').trim().toLowerCase();
  let referringHost = '';
  try { referringHost = new URL(document.referrer).hostname; } catch {}
  // Existing isolated journeys own these specific page views. Direct visits
  // and other traffic are measured here so the pages no longer have blind spots.
  const official = /^\/documents\/(?:ht\/)?official\/(?:ds-3053|ps-1583)\.html$/.test(location.pathname);
  const organicEngine = medium === 'organic' && ['google', 'bing'].includes((params.get('utm_source') || '').trim().toLowerCase());
  const organicReferrer = /^(?:www\.)?(?:google\.(?:com|[a-z]{2}|(?:co|com)\.[a-z]{2})|bing\.com)$/.test(referringHost);
  if (official && !hasPaidClick && (!medium || medium === 'organic') && (organicEngine || organicReferrer)) {
    clearContext();
    return;
  }
  const vehicle = /^\/documents\/(?:ht\/)?vehicle-release-authorization\.html$/.test(location.pathname);
  if (vehicle && !hasPaidClick && params.get('utm_source') === 'ketterle_sons' &&
      params.get('utm_medium') === 'referral' && params.get('utm_campaign') === 'vehicle_release' &&
      ['counter_qr', 'checklist_pdf', 'website_link'].includes(params.get('utm_content') ?? 'website_link')) {
    clearContext();
    return;
  }

  try {
    if (!document.referrer || !origins.has(new URL(document.referrer).origin)) clearContext();
  } catch { clearContext(); }
  const page = new URL(location.pathname, location.origin);
  for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content']) {
    const value = params.get(key);
    if (value && /^[a-zA-Z0-9_.-]{1,100}$/.test(value)) page.searchParams.set(key, value);
  }
  for (const key of ['gclid', 'gbraid', 'wbraid']) {
    const value = params.get(key);
    if (value && /^[A-Za-z0-9_-]{8,256}$/.test(value)) page.searchParams.set(key, value);
  }
  let referrer = '';
  try { if (document.referrer) referrer = new URL(document.referrer).origin + '/'; } catch {}
  const fields = { page_location: page.href, page_referrer: referrer };
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  const needsTag = !document.querySelector('script[src*="googletagmanager.com/gtag/js"]');
  if (needsTag && !window.SafeNotarizeGoogleAdsTag) window.gtag('js', new Date());
  // Apply clean URLs before configuring GA4 so access tokens, email addresses and order URLs stay private.
  window.gtag('set', fields);
  window.gtag('config', stream, {
    ...fields, send_page_view: false,
    allow_google_signals: false, allow_ad_personalization_signals: false
  });
  if (needsTag) {
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + stream;
    tag.referrerPolicy = 'no-referrer';
    document.head.append(tag);
  }
  const recorded = new Set();
  function event(name, values = {}, once = '') {
    if (once && recorded.has(once)) return;
    if (once) recorded.add(once);
    try {
      if (window.SafeNotarizeJourney) window.SafeNotarizeJourney.record(name, values);
      else {
        const queue = window.SafeNotarizeJourneyQueue = window.SafeNotarizeJourneyQueue || [];
        if (queue.length < 30) queue.push({ name, values });
      }
    } catch { /* Visitor timelines cannot interrupt measurement or booking. */ }
    try {
      window.gtag('event', name, { ...fields, ...values, send_to: stream, transport_type: 'beacon' });
    } catch { /* Optional measurement never blocks navigation or a booking. */ }
  }
  // New Regular selections lead to scheduled booking; legacy Standard intake
  // retains its own diagnostic route and paid-order attribution contract.
  const routeFor = service => service === 'regular' || service === 'scheduled' ? 'scheduled'
    : service === 'standard' ? 'standard' : service === 'premium' ? 'premium' : null;
  function bookingStep(route, step) {
    const valid = route === 'standard' ? ['signer_details', 'session_details']
      : route === 'premium' ? ['payment_details', 'authorizing_card', 'opening_session', 'session_ready']
      : route === 'scheduled' ? ['signer_details', 'time_selected', 'document_selected', 'booking_confirmed'] : [];
    if (valid.includes(step)) event('notarization_booking_step', {
      booking_route: route, booking_step: step
    }, 'step:' + route + ':' + step);
  }
  function formStarted(route) {
    if (['standard', 'premium', 'scheduled'].includes(route)) event('notarization_form_started', {
      booking_route: route
    }, 'form-started:' + route);
  }
  event('page_view');

  // Observe interaction and validation, never names, email, card input or other values.
  for (const [selector, route] of [['#booking-form', params.get('flow') === 'scheduled_v1' ? 'scheduled' : 'standard'], ['#premium-form', 'premium']]) {
    const form = document.querySelector(selector);
    form?.addEventListener('input', () => formStarted(route), { once: true });
    form?.addEventListener('invalid', () => event('notarization_issue', {
      booking_route: route, error_type: 'validation_failed'
    }, 'form-validation:' + route), { capture: true });
  }

  // The handoff component publishes only an allowlisted document category after
  // confirming that this browser has the PDF needed for the booking form.
  const documentTypes = new Set(['vehicle-release', 'vehicle-use', 'proof-of-residency', 'letter-of-authorization']);
  window.addEventListener?.('sn:document-ready', notice => {
    const type = notice.detail?.type;
    if (documentTypes.has(type)) event('document_booking_ready', {
      form_type: type, form_language: document.documentElement.lang === 'ht' ? 'ht' : 'en'
    }, 'document-ready:' + type);
  });

  // Only fixed navigation categories are measured. Never read form values,
  // link text, document contents, customer identifiers or destination queries.
  document.addEventListener?.('click', click => {
    try {
      if (click.button > 0) return;
      const link = click.target?.closest?.('a[href]');
      if (!link) return;
      const next = new URL(link.href, location.href);
      if (next.protocol === 'tel:' && next.pathname === '+14074942083') {
        const placement = link.closest?.('[data-sn-call-support]')?.getAttribute?.('data-sn-call-support');
        event('phone_support_click', { support_location: ['booking', 'checkout'].includes(placement) ? placement : 'public_page' });
        return;
      }
      if (!origins.has(next.origin)) return;
      const target = /^\/start(?:-ht|-fr)?(?:\.html)?$/.test(next.pathname) ? 'start'
        : /^\/schedule(?:\.html)?$/.test(next.pathname) ? 'scheduled_booking'
        : /^\/book(?:-ht)?(?:\.html)?$/.test(next.pathname) ? 'standard_booking'
        : /^\/premium(?:\.html)?$/.test(next.pathname) ? 'premium_booking'
        : /^\/documents\/library(?:-ht)?(?:\.html)?$/.test(next.pathname) ? 'document_library'
        : /^\/documents\/create(?:\/|(?:-ht)?\.html)/.test(next.pathname) ? 'document_editor' : null;
      if (target) {
        event('notarization_cta_click', { cta_target: target }, 'cta:' + target);
        if (['start', 'scheduled_booking', 'standard_booking', 'premium_booking'].includes(target)) {
          event('notarization_booking_clicked', { cta_target: target }, 'booking-click:' + target);
        }
      }
    } catch { /* Malformed links do not affect the customer journey. */ }
  }, { capture: true });

  function get(field) {
    return new Promise(resolve => {
      const timer = setTimeout(() => resolve(null), 1200);
      window.gtag('get', stream, field, value => { clearTimeout(timer); resolve(value); });
    });
  }
  // A checkout can start in the same tab before gtag finishes responding.
  // Reuse a recently observed SDK pair only on a same-site handoff. Reject
  // mismatched IDs, fresh campaigns, expired context and opt-outs.
  function handoffIdentity(clientId, sessionId) {
    try {
      if (!origins.has(new URL(document.referrer).origin) ||
          !/^\/(?:book(?:-ht)?|schedule(?:-ht)?|premium)(?:\.html)?$/.test(location.pathname)) return null;
      const saved = JSON.parse(sessionStorage.getItem(contextKey));
      const age = Date.now() - saved.capturedAt;
      if (!Number.isSafeInteger(saved.capturedAt) || age < 0 || age >= 30 * 60000 ||
          typeof saved.clientId !== 'string' || !/^\d{1,20}\.\d{1,20}$/.test(saved.clientId) ||
          typeof saved.sessionId !== 'string' || !/^\d{1,20}$/.test(saved.sessionId) ||
          !Number.isSafeInteger(+saved.sessionId) || +saved.sessionId < 1 ||
          (clientId != null && clientId !== saved.clientId) ||
          (sessionId != null && String(sessionId) !== saved.sessionId)) return null;
      return {clientId:saved.clientId, sessionId:saved.sessionId};
    } catch { return null; }
  }
  const disabled = () => navigator.globalPrivacyControl === true || navigator.doNotTrack === '1' || window['ga-disable-' + stream] === true;
  window.SafeNotarizeAnalytics = {
    async context() {
      try {
        if (disabled()) { clearContext(); return null; }
        const [clientId, sessionId] = await Promise.all([get('client_id'), get('session_id')]);
        if (disabled()) { clearContext(); return null; }
        const session = String(sessionId ?? '');
        const identity = typeof clientId === 'string' && /^\d{1,20}\.\d{1,20}$/.test(clientId) && /^\d{1,20}$/.test(session)
          && Number.isSafeInteger(+session) && +session > 0
          ? { clientId, sessionId: session } : null;
        if (identity) rememberContext(identity);
        return identity || handoffIdentity(clientId, sessionId);
      } catch { return null; }
    },
    bookingStarted(route) {
      if (!['standard', 'premium', 'scheduled'].includes(route)) return;
      event('begin_checkout', { booking_route: route }, 'checkout:' + route);
      bookingStep(route, route === 'premium' ? 'payment_details' : 'signer_details');
    },
    serviceSelected(service) {
      const route = routeFor(service);
      if (route) event('notarization_service_selected', { booking_route: route }, 'service:' + route);
    },
    documentChoiceSelected(service, choice) {
      const route = routeFor(service);
      if (route && ['own', 'template'].includes(choice)) event('notarization_document_choice', {
        booking_route: route, document_choice: choice
      }, 'document:' + route + ':' + choice);
    },
    bookingStep,
    formStarted,
    failure(route, category) {
      const allowed = ['validation_failed', 'participant_conflict', 'saved_document_missing',
        'intake_request_failed', 'intake_response_incomplete', 'submission_failed', 'checkout_unavailable',
        'card_authorization_failed', 'payment_contract_invalid', 'invalid_quantity', 'document_unavailable',
        'order_needs_review', 'session_request_failed', 'security_check_failed', 'card_details_invalid'];
      if (['standard', 'premium', 'scheduled'].includes(route) && allowed.includes(category)) event('notarization_issue', {
        booking_route: route, error_type: category
      });
    },
    intakeSubmitted(route) {
      if (['standard', 'premium', 'scheduled'].includes(route)) event('notarization_intake_submitted', {
        booking_route: route
      }, 'intake:' + route);
    },
    bookingConfirmed(route) {
      if (route !== 'scheduled') return;
      event('notarization_booking_confirmed', { booking_route: route }, 'confirmed:' + route);
    }
  };
  function rememberContext(identity) {
    if (disabled()) { clearContext(); return; }
    if (!/^\d{1,20}\.\d{1,20}$/.test(identity.clientId || '') || !/^\d{1,20}$/.test(identity.sessionId || '')) return;
    try {
      // Same-tab, short-lived identity only. No URL, source query, form data or
      // document capability is stored or passed to the clean editor frame.
      sessionStorage.setItem(contextKey, JSON.stringify({
        clientId: identity.clientId, sessionId: identity.sessionId, capturedAt: Date.now()
      }));
    } catch { /* A storage failure cannot interrupt a document or order. */ }
  }
  const identity = {};
  for (const field of ['client_id', 'session_id']) {
    try {
      window.gtag('get', stream, field, value => {
        identity[field === 'client_id' ? 'clientId' : 'sessionId'] = String(value ?? '');
        if (identity.clientId && identity.sessionId) rememberContext(identity);
      });
    } catch { /* Do not fabricate an identity when Analytics is blocked. */ }
  }
  // Purchases are emitted privately after payment verification; visiting a page never emits a purchase.
})();
