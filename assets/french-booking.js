(() => {
  'use strict';
  const context = new URLSearchParams(location.search);
  const keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'gclid', 'gbraid', 'wbraid'];
  for (const link of document.querySelectorAll('[data-french-booking]')) {
    const url = new URL(link.href, location.origin);
    if (url.origin !== location.origin || url.pathname !== '/schedule.html') continue;
    for (const key of keys) {
      const value = context.get(key);
      if (value && /^[a-zA-Z0-9_.-]{1,256}$/.test(value)) url.searchParams.set(key, value);
    }
    url.searchParams.set('lang', 'fr'); url.searchParams.set('service', 'regular');
    url.searchParams.set('document_source', 'own'); link.href = url.pathname + url.search;
  }
})();
