(() => {
  'use strict';
  const query = new URLSearchParams(location.search);
  const language = document.documentElement.lang === 'ht' || query.get('lang') === 'ht' ? 'ht'
    : document.documentElement.lang === 'fr' || query.get('lang') === 'fr' ? 'fr' : 'en';
  const allowed = ['type', 'document_source', 'document_type', 'lang', 'booking_type', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'gclid', 'gbraid', 'wbraid'];
  function routeLinks() {
    for (const link of document.querySelectorAll('a[href]')) {
      // Native section/skip links must stay on the current page. Rewriting them
      // as entry routes removes their destination and breaks keyboard navigation.
      const raw = (link.getAttribute('href') || '').trim();
      if (!raw || raw.startsWith('#')) continue;
      let url; try { url = new URL(link.href, location.origin); } catch { continue; }
      if (url.origin !== location.origin || url.searchParams.has('order_id') || url.searchParams.get('flow') === 'scheduled_v1') continue;
      const legacy = /^\/book(?:-ht)?(?:\.html)?$/.test(url.pathname);
      const entry = /^\/start(?:-ht|-fr)?(?:\.html)?$/.test(url.pathname);
      const preparation = /^\/documents\/(?:[a-z0-9/-]+)\.html$/.test(url.pathname);
      if (!legacy && !entry && !preparation) continue;
      const lang = url.searchParams.get('lang') || (/-ht|\/ht\//.test(url.pathname) ? 'ht' : language);
      const next = new URL(preparation ? url.pathname : lang === 'ht' ? '/start-ht.html' : lang === 'fr' ? '/start-fr.html' : '/start.html', location.origin);
      for (const key of allowed) {
        const value = url.searchParams.get(key) || (key === 'type' ? '' : query.get(key));
        if (value && /^[a-zA-Z0-9_.-]{1,256}$/.test(value) && !(key === 'utm_content' && /^rec[A-Za-z0-9]+$/.test(value))) next.searchParams.set(key, value);
      }
      if (lang !== 'en') next.searchParams.set('lang', lang);
      const safeChoiceHash = ['#services', '#how-it-works', '#faq'].includes(url.hash);
      const hash = (preparation && /^#[a-zA-Z0-9_-]{1,100}$/.test(url.hash)) || (!preparation && safeChoiceHash) ? url.hash : '';
      const href = next.pathname + next.search + hash;
      if (link.getAttribute('href') !== href) link.setAttribute('href', href);
    }
  }
  routeLinks();
  new MutationObserver(routeLinks).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['href'] });
})();
