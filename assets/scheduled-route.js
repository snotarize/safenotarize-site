(() => {
  'use strict';
  const ht = document.documentElement.lang === 'ht';
  const title = ht ? 'Pran randevou ak notè ou' : 'Schedule your notary';
  const allowed = ['document_source', 'document_type', 'service', 'lang', 'booking_type', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'gclid', 'gbraid', 'wbraid'];
  function routeLinks() {
    for (const link of document.querySelectorAll('a[href]')) {
      let url; try { url = new URL(link.href, location.origin); } catch { continue; }
      if (url.origin !== location.origin || !/^\/book(?:-ht)?(?:\.html)?$/.test(url.pathname) || url.searchParams.has('order_id') || url.searchParams.get('service') === 'premium') continue;
      const next = new URL('/schedule.html', location.origin);
      for (const key of allowed) {
        const value = url.searchParams.get(key);
        if (value && /^[a-zA-Z0-9_.-]{1,256}$/.test(value) && !(key === 'utm_content' && /^rec[A-Za-z0-9]+$/.test(value))) next.searchParams.set(key, value);
      }
      if (ht) next.searchParams.set('lang', 'ht');
      next.searchParams.set('service', 'regular'); link.href = next.pathname + next.search;
      if (link.matches('[data-sn-choice-service="regular"][data-sn-choice-document="own"]')) link.textContent = title;
    }
    for (const card of document.querySelectorAll('[data-sn-service="regular"]')) {
      const heading = card.querySelector('h2,h3'); if (heading && heading.textContent !== title) heading.textContent = title;
      const items = card.querySelectorAll('.sn-service-highlights li');
      if (items.length >= 5) {
        const values = ht ? ['Chwazi yon lè', 'Peye kounye a oswa pita'] : ['Choose a time', 'Pay now or later'];
        if (items[3].textContent !== values[0]) items[3].textContent = values[0];
        if (items[4].textContent !== values[1]) items[4].textContent = values[1];
      }
      const description = card.querySelector('.sn-service-description');
      const text = ht ? 'Chwazi yon lè ak SafeNotarize, ajoute dokiman ou epi konfime randevou a. Sesyon entènasyonal apati $35.'
        : 'Choose a time with SafeNotarize, add your document, and confirm your appointment. International sessions from $35.';
      if (description && description.textContent !== text) description.textContent = text;
    }
  }
  routeLinks();
  new MutationObserver(routeLinks).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['href'] });
})();
