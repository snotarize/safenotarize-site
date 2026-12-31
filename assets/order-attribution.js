(() => {
  'use strict';

  const origins = new Set(['https://safenotarize.com', 'https://www.safenotarize.com']);
  const optedOut = () => navigator.globalPrivacyControl === true || navigator.doNotTrack === '1';
  if (!origins.has(location.origin)) return;
  if (optedOut()) {
    try { for (const key of ['sn_order_attribution_visit','sn_order_attribution_pending','sn_ga4_journey_context']) sessionStorage.removeItem(key); } catch {}
    return;
  }

  const endpoint = 'https://safenotarize-vehicle-release-metrics.karlberryj.workers.dev/v1/';
  const nativeCampaign = 'online_notary_7872348986';
  const nativeEndpoint = 'https://safenotarize-google-ads-7872348986.karlberryj.workers.dev/v1/';
  const visitKey = 'sn_order_attribution_visit';
  const pendingKey = 'sn_order_attribution_pending';
  const lifetime = 24 * 60 * 60 * 1000;
  const campaignNames = new Set(['online_notary_transactions', 'vehicle_release_orlando', nativeCampaign]);
  const clickTypes = ['gclid', 'gbraid', 'wbraid'];
  const clickPattern = /^[A-Za-z0-9_-]{8,256}$/;
  const openAiClickPattern = /^[A-Za-z0-9._~+\/=-]{8,512}$/;
  const standardId = /^rec[A-Za-z0-9]{14,20}$/;
  const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  const resultPage = /^\/(?:thank-you(?:-ht)?|premium-complete|upload(?:-ht)?)(?:\.html)?$/.test(location.pathname);
  const inFlight = new Set();

  function read(key, fallback) {
    try { return JSON.parse(sessionStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
  }

  function save(key, value) {
    try { sessionStorage.setItem(key, JSON.stringify(value)); }
    catch { /* A browser storage failure never blocks a booking. */ }
  }

  function fresh(time) {
    const age = Date.now() - time;
    return Number.isSafeInteger(time) && age >= 0 && age < lifetime;
  }

  function visit() {
    const saved = read(visitKey, null);
    return fresh(saved?.startedAt) ? saved : { source: 'direct_or_unknown', startedAt: Date.now() };
  }

  const publicPages = new Set([
    '/',
    '/acceptable-id-online-notary.html',
    '/advance-healthcare-directive-notary.html',
    '/affidavit-notary.html',
    '/affidavit-of-correction-notary.html',
    '/affidavit-of-heirship-notary.html',
    '/affidavit-of-loss-notary.html',
    '/authorized-signer-affidavit-notary.html',
    '/caregiver-authorization-affidavit-notary.html',
    '/certification-of-trust-notary.html',
    '/child-pickup-authorization-notary.html',
    '/corporate-resolution-notary.html',
    '/designation-of-healthcare-surrogate-notary.html',
    '/documents/affidavit-of-support.html',
    '/documents/business-authorization-letter.html',
    '/documents/child-passport-consent.html',
    '/documents/child-travel-consent.html',
    '/documents/employment-verification-letter.html',
    '/documents/financial-support-letter-guide.html',
    '/documents/financial-support-letter.html',
    '/documents/general-affidavit-guide.html',
    '/documents/general-affidavit.html',
    '/documents/general-consent-letter-guide.html',
    '/documents/general-consent-letter.html',
    '/documents/ht/affidavit-of-support.html',
    '/documents/ht/business-authorization-letter.html',
    '/documents/ht/child-passport-consent.html',
    '/documents/ht/child-travel-consent.html',
    '/documents/ht/employment-verification-letter.html',
    '/documents/ht/financial-support-letter.html',
    '/documents/ht/general-affidavit.html',
    '/documents/ht/general-consent-letter.html',
    '/documents/ht/identity-affidavit.html',
    '/documents/ht/invitation-letter.html',
    '/documents/ht/letter-of-authorization.html',
    '/documents/ht/medical-consent.html',
    '/documents/ht/minor-medical-consent.html',
    '/documents/ht/name-affidavit.html',
    '/documents/ht/official/ds-3053.html',
    '/documents/ht/official/ps-1583.html',
    '/documents/ht/proof-of-residency-affidavit.html',
    '/documents/ht/proof-of-residency-letter.html',
    '/documents/ht/release-of-information-authorization.html',
    '/documents/ht/temporary-guardianship-authorization.html',
    '/documents/ht/travel-authorization.html',
    '/documents/ht/vehicle-bill-of-sale.html',
    '/documents/ht/vehicle-gift-affidavit.html',
    '/documents/ht/vehicle-release-authorization.html',
    '/documents/ht/vehicle-use-authorization.html',
    '/documents/identity-affidavit.html',
    '/documents/invitation-letter.html',
    '/documents/letter-of-authorization-guide.html',
    '/documents/letter-of-authorization.html',
    '/documents/library-ht.html',
    '/documents/library.html',
    '/documents/medical-consent.html',
    '/documents/minor-medical-consent.html',
    '/documents/name-affidavit.html',
    '/documents/official/ds-3053.html',
    '/documents/official/ps-1583.html',
    '/documents/proof-of-residency-affidavit.html',
    '/documents/proof-of-residency-letter.html',
    '/documents/release-of-information-authorization-guide.html',
    '/documents/temporary-guardianship-authorization.html',
    '/documents/travel-authorization.html',
    '/documents/vehicle-bill-of-sale.html',
    '/documents/vehicle-gift-affidavit.html',
    '/documents/vehicle-release-authorization.html',
    '/documents/vehicle-use-authorization-guide.html',
    '/documents/vehicle-use-authorization.html',
    '/durable-power-of-attorney-notary.html',
    '/financial-power-of-attorney-notary.html',
    '/florida-lien-release-notary.html',
    '/florida-notice-of-commencement-notary.html',
    '/fr.html',
    '/french-online-notary.html',
    '/haitian-online-notary.html',
    '/ht.html',
    '/international-online-notary.html',
    '/legal.html',
    '/limited-power-of-attorney-notary.html',
    '/living-will-notary.html',
    '/llc-member-resolution-notary.html',
    '/lost-vehicle-title-affidavit-notary.html',
    '/medical-power-of-attorney-notary.html',
    '/online-notary-with-witnesses.html',
    '/online-notary.html',
    '/parental-consent-school-activities-notary.html',
    '/partner.html',
    '/power-of-attorney-notary.html',
    '/revocation-of-power-of-attorney-notary.html',
    '/school-authorization-letter-notary.html',
    '/secretarys-certificate-notary.html',
    '/single-status-affidavit-notary.html',
    '/temporary-guardianship-extension-notary.html',
    '/vehicle-power-of-attorney-notary.html',
    '/vehicle-title-affidavit-notary.html',
  ]);
  const publicTypes = new Set([
    'affidavit',
    'affidavit-of-support',
    'business-authorization-letter',
    'child-passport-consent',
    'child-travel-consent',
    'custom',
    'declaration-of-domicile',
    'ds-3053',
    'employment-verification-letter',
    'financial-support',
    'general-consent',
    'identity-affidavit',
    'information-release',
    'invitation-letter',
    'letter-of-authorization',
    'medical-consent',
    'minor-medical-consent',
    'name-affidavit',
    'notice-of-commencement',
    'notice-of-termination',
    'power-of-attorney',
    'proof-of-residency',
    'proof-of-residency-affidavit',
    'ps-1583',
    'temporary-guardianship-authorization',
    'travel-authorization',
    'vehicle-bill-of-sale',
    'vehicle-gift-affidavit',
    'vehicle-release',
    'vehicle-use',
  ]);
  function engineFor(host) {
    if (/^(?:www\.)?google(?:\.(?:com|[a-z]{2}|(?:co|com)\.[a-z]{2}))?$/.test(host)) return 'google';
    if (/^(?:www\.)?bing(?:\.com)?$/.test(host)) return 'bing';
    if (/^(?:www\.)?(?:duckduckgo\.com|search\.yahoo\.com|search\.brave\.com)$/.test(host)) return 'other';
    return 'unknown';
  }

  // Record only fixed public page paths and categories. Never persist a raw
  // URL, arbitrary campaign label, private page, file name or search query.
  function entry(source, host) {
    const path = location.pathname === '/index.html' ? '/' : location.pathname;
    if (!publicPages.has(path)) return {};
    const page = path;
    const lang = document.documentElement?.lang;
    const language = ['en','ht','fr'].includes(lang) ? lang : 'en';
    const screen = !window.innerWidth ? 'unknown' : window.innerWidth < 768 ? 'small' : 'large';
    return { journey: {page, language, screen, engine: source === 'organic_search' ? engineFor(host) : 'unknown', type:'unknown'} };
  }

  function acquisitionForOrder() {
    const a = { ...visit() };
    const j = a.journey;
    const type = new URLSearchParams(location.search).get('document_type');
    if (j) {
      delete a.journey;
      if (publicPages.has(j.page) && ['small','large','unknown'].includes(j.screen) &&
          ['en','ht','fr'].includes(j.language) && ['google','bing','other','unknown'].includes(j.engine)) {
        a.journey = {page:j.page, language:j.language, screen:j.screen, engine:j.engine,
          type:publicTypes.has(type) ? type : 'unknown'};
      }
    }
    return a;
  }

  function captureVisit() {
    const params = new URLSearchParams(location.search);
    const medium = (params.get('utm_medium') ?? '').toLowerCase();
    const taggedSource = (params.get('utm_source') ?? '').toLowerCase();
    const name = params.get('utm_campaign');
    const clickType = clickTypes.find(type => clickPattern.test(params.get(type) ?? ''));
    const paidMedium = /^(?:cpc|ppc|paid(?:[_ -](?:search|social))?|cpm|display)$/.test(medium);
    const startedAt = Date.now();
    const previous = read(visitKey, null);
    let referrer;
    try { if (document.referrer) referrer = new URL(document.referrer); } catch {}
    const internal = referrer && origins.has(referrer.origin);
    // Query tags can be carried forward by service-choice links. Preserve the
    // original timestamp, engine and landing page for that same navigation.
    if (fresh(previous?.startedAt) && internal && (!clickType || previous.clickId === params.get(clickType))) return;
    if (clickType || (paidMedium && taggedSource === 'google')) {
      save(visitKey, { source: 'google_ads', startedAt, ...entry('google_ads'),
        ...(campaignNames.has(name) ? { campaign: name } : {}),
        ...(clickType ? { clickType, clickId: params.get(clickType) } : {}) });
      return;
    }
    if (medium === 'cpc' && taggedSource === 'chatgpt' && name === 'online_notary_chatgpt' &&
        typeof crypto.randomUUID === 'function') {
      const previousId = visit().chatgptVisitId;
      const visitId = uuid.test(previousId) ? previousId : crypto.randomUUID();
      const reference = params.get('oppref');
      const isAdReference = reference && reference !== 'preview_mock' && openAiClickPattern.test(reference);
      save(visitKey, {
        source: 'other_paid', startedAt, chatgptVisitId: visitId,
        ...(isAdReference ? { chatgptClickRef: reference } : {})
      });
      trackStage('landing', '', visitId);
      return;
    }
    if (paidMedium || params.has('msclkid')) {
      save(visitKey, { source: 'other_paid', startedAt, ...entry('other_paid') });
      return;
    }
    if (medium === 'organic' || medium === 'referral') {
      const source = medium === 'organic' ? 'organic_search' : 'referral';
      save(visitKey, { source, startedAt, ...entry(source,taggedSource || referrer?.hostname || '') });
      return;
    }
    if (!referrer || internal) {
      if (!fresh(previous?.startedAt)) save(visitKey, {source:'direct_or_unknown',startedAt,...entry('direct_or_unknown')});
      return;
    }
    // Authentication, card verification and provider returns are continuations.
    if (fresh(previous?.startedAt) && /(^|\.)(?:stripe\.com|onenotary\.us|calendly\.com|bluenotary\.us)$/.test(referrer.hostname)) return;
    const source = engineFor(referrer.hostname) !== 'unknown' ? 'organic_search' : 'referral';
    save(visitKey, {source, startedAt, ...entry(source,referrer.hostname)});
  }

  function pending() {
    const rows = read(pendingKey, []);
    return Array.isArray(rows) ? rows.filter(row => fresh(row?.createdAt)).slice(-8) : [];
  }

  function orderKey(row) {
    return row.route + ':' + row.orderId + ':' + row.proof;
  }

  async function orderProof(value) {
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
    return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
  }

  function post(path, body) {
    const target = path === 'orders' && body.source === 'google_ads' && body.campaign === nativeCampaign
      ? nativeEndpoint : endpoint;
    return fetch(target + path, {
      method: 'POST', body: JSON.stringify(body), keepalive: true,
      headers: { 'content-type': 'text/plain;charset=UTF-8' },
      credentials: 'omit', referrerPolicy: 'no-referrer', redirect: 'error'
    });
  }

  function trackStage(stage, route, visitId = visit().chatgptVisitId) {
    try {
      if (!uuid.test(visitId)) return;
      void post('chatgpt-funnel', { stage, route, visitId }).catch(() => {});
    } catch { /* Measurement never blocks a booking. */ }
  }

  function send(row) {
    if (optedOut()) return;
    const key = orderKey(row);
    if (inFlight.has(key)) return;
    inFlight.add(key);
    const { createdAt, ...body } = row;
    void post('orders', body).then(response => {
      // Older edge versions can accept the unchanged original order contract.
      if (response.status !== 400 || !body.journey) return response;
      const { journey, ...original } = body;
      return post('orders', original);
    }).then(response => {
      if (response.ok) save(pendingKey, pending().filter(item => orderKey(item) !== key));
    }).catch(() => {}).finally(() => inFlight.delete(key));
  }

  async function remember(route, orderId, proof, source, acquisition) {
    const documentSource = ['library', 'generated', 'template'].includes(source) ? 'library' : 'own';
    const { startedAt, ...attribution } = acquisition;
    // The dedicated Google Ads collector owns its existing strict schema.
    if (attribution.campaign === nativeCampaign || attribution.chatgptVisitId) delete attribution.journey;
    let ga4;
    try { ga4 = await window.SafeNotarizeAnalytics?.context?.(); } catch { /* Optional identity never prevents click attribution. */ }
    const row = { route, orderId, proof, documentSource, ...attribution,
      ...(ga4 ? { ga4 } : {}), createdAt: Date.now() };
    const queue = pending();
    const previous = queue.find(item => orderKey(item) === orderKey(row));
    if (!previous) save(pendingKey, [...queue, row].slice(-8));
    send(previous ?? row);
  }

  window.SafeNotarizeOrderAttribution = {
    async scheduledContext() {
      if (optedOut()) return undefined;
      const acquisition = acquisitionForOrder();
      try {
        const ga4 = await window.SafeNotarizeAnalytics?.context?.();
        if (ga4) acquisition.ga4 = ga4;
      } catch { /* Measurement never prevents an appointment. */ }
      return acquisition;
    },
    serviceSelected(service) {
      trackStage('service_selected', service === 'regular' ? 'standard' : 'premium');
      window.SafeNotarizeAnalytics?.serviceSelected?.(service);
    },
    bookingStarted(route) {
      trackStage('booking_started', route);
      window.SafeNotarizeAnalytics?.bookingStarted?.(route);
    },
    async standard(orderId, requestId, documentSource) {
      try {
        if (!standardId.test(orderId) || !uuid.test(requestId)) return;
        const acquisition = acquisitionForOrder();
        const proof = await orderProof(requestId.toLowerCase());
        await remember('standard', orderId, proof, documentSource, acquisition);
        window.SafeNotarizeAnalytics?.intakeSubmitted?.('standard');
      } catch { /* Attribution is optional for order intake. */ }
    },
    async premium(orderId, access, documentSource) {
      try {
        if (!uuid.test(orderId) || !/^[0-9a-f]{64}$/.test(access)) return;
        const acquisition = acquisitionForOrder();
        const proof = await orderProof(access);
        await remember('premium', orderId, proof, documentSource, acquisition);
        window.SafeNotarizeAnalytics?.intakeSubmitted?.('premium');
      } catch { /* Attribution is optional for checkout. */ }
    }
  };

  try {
    if (!resultPage) captureVisit();
    const standardForm = document.getElementById?.('booking-form');
    // A document-ready URL can still be the service chooser. Only the selected
    // Standard route exposes an intake; a chooser view is not checkout.
    if (standardForm && new URLSearchParams(location.search).get('service') === 'regular' &&
        !standardForm.classList.contains('intake-hidden')) {
      const route = new URLSearchParams(location.search).get('flow') === 'scheduled_v1' ? 'scheduled' : 'standard';
      if (route === 'standard') trackStage('booking_started', route);
      window.SafeNotarizeAnalytics?.bookingStarted?.(route);
    }
    for (const row of pending()) send(row);
  } catch { /* The site remains usable when attribution is unavailable. */ }
})();
