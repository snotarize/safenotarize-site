(() => {
  'use strict';
  // Same-tab recovery only. Never store signer details or platform login links.
  const key = 'sn_standard_session_return';
  const ttl = 24 * 60 * 60 * 1000;
  const paths = new Set(['/upload.html', '/upload-ht.html', '/thank-you.html', '/thank-you-ht.html']);
  function clean(value) {
    try {
      const url = new URL(value, location.origin);
      if (url.origin !== location.origin || !paths.has(url.pathname)) return '';
      const order = url.searchParams.get('order_id') || url.searchParams.get('record_id') || url.searchParams.get('utm_content');
      const uuid = url.searchParams.get('uuid') || url.searchParams.get('invitee_uuid') || url.searchParams.get('calendly_uuid');
      const target = new URL(url.pathname.startsWith('/upload') ? '/upload.html' : '/thank-you.html', location.origin);
      if (order && /^rec[a-zA-Z0-9]{14}$/.test(order)) target.searchParams.set('order_id', order);
      if (uuid && /^[a-zA-Z0-9_-]{8,100}$/.test(uuid)) target.searchParams.set('uuid', uuid);
      if (!target.searchParams.has('order_id') && !target.searchParams.has('uuid')) return '';
      for (const name of ['signer', 'role', 'booking_type']) {
        const item = url.searchParams.get(name) || (name === 'role' ? url.searchParams.get('viewer') : '');
        const allowed = name === 'role' ? /^(booker|signer)$/ : name === 'booking_type' ? /^(self|other)$/ : /^(primary|booker|s[123]|signer[123]|additional_?[12]|additional_signer_?[12])$/;
        if (item && allowed.test(item)) target.searchParams.set(name, item);
      }
      if (url.searchParams.get('lang') === 'ht' || url.pathname.endsWith('-ht.html')) target.searchParams.set('lang', 'ht');
      return target.pathname + target.search;
    } catch { return ''; }
  }
  function remember(value) {
    try {
      const url = clean(value);
      if (!url) return;
      const saved = previous();
      if (saved) {
        const old = new URL(saved, location.origin), next = new URL(url, location.origin);
        const sameOrder = ['order_id', 'uuid'].some(name => old.searchParams.get(name) && old.searchParams.get(name) === next.searchParams.get(name));
        if (sameOrder && old.pathname === '/thank-you.html' && next.pathname === '/upload.html') return;
      }
      sessionStorage.setItem(key, JSON.stringify({ url, saved_at: Date.now() }));
    } catch { /* Recovery is optional; it must never block a booking. */ }
  }
  function previous() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(key) || 'null');
      const age = Date.now() - saved?.saved_at;
      if (!Number.isFinite(age) || age < 0 || age > ttl) return '';
      return clean(saved.url);
    } catch { return ''; }
  }
  window.SafeNotarizeStandardReturn = { remember };
  if (paths.has(location.pathname)) remember(location.href);
  if (!/^\/book(?:-ht)?\.html$/.test(location.pathname)) return;
  const destination = previous();
  const card = document.querySelector('[data-sn-standard-return]');
  if (!destination || !card) return;
  const ht = location.pathname === '/book-ht.html';
  const title = document.createElement('strong');
  title.textContent = ht ? 'Ou deja kòmanse yon kòmann?' : 'Already started an order?';
  const text = document.createElement('p');
  text.textContent = ht ? 'Retounen kote ou te rete a san ou pa ranpli fòm nan ankò.' : 'Pick up where you left off without filling out another booking.';
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = ht ? 'Kontinye kòmann mwen an' : 'Resume my order';
  button.addEventListener('click', () => location.assign(destination));
  card.replaceChildren(title, text, button);
  card.hidden = false;
})();
