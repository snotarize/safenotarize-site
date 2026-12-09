(() => {
  'use strict';

  // The cards and their working destinations are already in HTML. This optional
  // enhancement carries document context without waiting for a payment service.
  const links = document.querySelectorAll('[data-sn-choice-service]');
  const params = new URLSearchParams(location.search);
  const ht = document.documentElement.lang === 'ht';
  const pageType = document.body?.getAttribute('data-sn-document-type') || '';
  const documentPages = new Set(['affidavit', 'power-of-attorney', 'child-travel-consent']);
  const fixedType = documentPages.has(pageType) ? pageType : '';
  const type = fixedType || params.get('document_type') || '';
  const validType = /^[a-z0-9-]{1,64}$/.test(type);
  const source = fixedType ? 'own' : (params.get('document_source') || '').toLowerCase();
  const saved = validType && ['library', 'generated', 'template'].includes(source);

  for (const link of links) {
    const service = link.getAttribute('data-sn-choice-service');
    const choice = link.getAttribute('data-sn-choice-document');
    if (!['regular', 'premium'].includes(service) || !['own', 'template'].includes(choice)) continue;
    const matchingBuilder = choice === 'template' && ['affidavit', 'child-travel-consent'].includes(fixedType);
    const path = choice === 'template' ? (matchingBuilder ? '/documents/create.html' : (ht ? '/documents/library-ht.html' : '/documents/library.html'))
      : service === 'premium' ? '/premium.html' : (ht ? '/book-ht.html' : '/book.html');
    const next = new URL(path, location.origin);
    next.searchParams.set('service', service);
    if (matchingBuilder) next.searchParams.set('type', fixedType);
    if (choice === 'own') {
      next.searchParams.set('document_source', saved ? 'library' : source === 'official' ? 'official' : 'own');
      if (service === 'regular') next.searchParams.set('document_ready', '1');
      if (validType) next.searchParams.set('document_type', type);
      if (ht && service === 'premium') next.searchParams.set('lang', 'ht');
    }
    // Do not forward email, order IDs, access capabilities or arbitrary queries.
    for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content']) {
      const value = params.get(key);
      if (value && /^[a-zA-Z0-9_.-]{1,100}$/.test(value)) next.searchParams.set(key, value);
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
