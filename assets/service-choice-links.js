(() => {
  'use strict';

  // The cards and their working destinations are already in HTML. This optional
  // enhancement carries document context without waiting for a payment service.
  const links = document.querySelectorAll('[data-sn-choice-service]');
  const params = new URLSearchParams(location.search);
  const ht = document.documentElement.lang === 'ht' || params.get('lang') === 'ht';
  const fr = document.documentElement.lang === 'fr' || params.get('lang') === 'fr';
  const pageType = document.body?.getAttribute('data-sn-document-type') || '';
  const documentPages = new Set(['affidavit', 'power-of-attorney', 'child-travel-consent', 'vehicle-release', 'proof-of-residency-affidavit']);
  const fixedType = documentPages.has(pageType) ? pageType : '';
  const type = fixedType || params.get('document_type') || '';
  const validType = /^[a-z0-9-]{1,64}$/.test(type);
  const source = fixedType ? 'own' : (params.get('document_source') || '').toLowerCase();
  const saved = validType && ['library', 'generated', 'template'].includes(source);

  // Shared template links also retain language, arranging-contact intent and attribution.
  for (const link of document.querySelectorAll('.sn-choice-library a')) {
    const next = new URL(link.href, location.origin);
    if (next.origin !== location.origin || !/^\/documents\/(?:library|create)/.test(next.pathname)) continue;
    next.searchParams.delete('service');
    for (const key of ['lang', 'booking_type', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'gclid', 'gbraid', 'wbraid']) {
      const value = key === 'lang' ? (ht ? 'ht' : fr ? 'fr' : '') : params.get(key);
      if (value && /^[a-zA-Z0-9_.-]{1,256}$/.test(value) && !(key === 'utm_content' && /^rec[A-Za-z0-9]+$/.test(value))) next.searchParams.set(key, value);
    }
    link.href = next.pathname + next.search;
  }

  for (const link of links) {
    const service = link.getAttribute('data-sn-choice-service');
    const choice = link.getAttribute('data-sn-choice-document');
    if (!['regular', 'premium'].includes(service) || !['own', 'template'].includes(choice)) continue;
    const matchingBuilder = choice === 'template' && ['affidavit', 'child-travel-consent'].includes(fixedType);
    const path = choice === 'template' ? (matchingBuilder ? '/documents/create.html' : (ht ? '/documents/library-ht.html' : '/documents/library.html'))
      : service === 'premium' ? '/premium.html' : '/schedule.html';
    const next = new URL(path, location.origin);
    next.searchParams.set('service', service);
    if (matchingBuilder) next.searchParams.set('type', fixedType);
    if (choice === 'own') {
      next.searchParams.set('document_source', saved ? 'library' : source === 'official' ? 'official' : 'own');
      if (service === 'regular') next.searchParams.set('document_ready', '1');
      if (validType) next.searchParams.set('document_type', type);
      if (ht || fr) next.searchParams.set('lang', ht ? 'ht' : 'fr');
    }
    if (params.get('booking_type') === 'other') next.searchParams.set('booking_type', 'other');
    // Do not forward email, order IDs, access capabilities or arbitrary queries.
    for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content']) {
      const value = params.get(key);
      if (value && /^[a-zA-Z0-9_.-]{1,100}$/.test(value) && !(key === 'utm_content' && /^rec[A-Za-z0-9]+$/.test(value))) next.searchParams.set(key, value);
    }
    for (const key of ['gclid', 'gbraid', 'wbraid']) {
      const value = params.get(key);
      if (value && /^[A-Za-z0-9_-]{8,256}$/.test(value)) next.searchParams.set(key, value);
    }
    link.href = next.pathname + next.search;
    link.addEventListener('click', () => {
      try {
        const attribution = window.SafeNotarizeOrderAttribution;
        if (attribution?.serviceSelected) attribution.serviceSelected(service);
        else window.SafeNotarizeAnalytics?.serviceSelected?.(service);
        window.SafeNotarizeAnalytics?.documentChoiceSelected?.(service, choice);
      } catch { /* Optional measurement never prevents native navigation. */ }
    });
  }
})();
