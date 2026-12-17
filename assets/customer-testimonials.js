(() => {
  'use strict';
  const hosts = document.querySelectorAll('[data-sn-testimonials]');
  if (!hosts.length) return;
  const french = document.documentElement.lang.toLowerCase().startsWith('fr');
  fetch('https://safenotarize-phase-c-premium-production.karlberryj.workers.dev/scheduled/v1/feedback/public', {
    credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer', redirect: 'error',
    signal: AbortSignal.timeout(6000)
  }).then(response => response.ok ? response.json() : Promise.reject()).then(data => {
    if (!Array.isArray(data.testimonials) || !data.testimonials.length) return;
    for (const host of hosts) {
      const heading = document.createElement('h2'); heading.textContent = french ? 'Expériences clients' : 'Customer experiences';
      const intro = document.createElement('p'); intro.className = 'sn-testimonials-intro';
      intro.textContent = french ? 'Quelques avis de clients après leur rendez-vous, partagés avec leur autorisation.'
        : 'Selected feedback from completed scheduled bookings, shared with permission.';
      const grid = document.createElement('div'); grid.className = 'sn-testimonials-grid';
      for (const item of data.testimonials.slice(0, 6)) {
        if (typeof item.text !== 'string' || item.text.length > 1000 || typeof item.name !== 'string' || item.name.length > 50) continue;
        const card = document.createElement('figure'), quote = document.createElement('blockquote');
        quote.textContent = item.text;
        const name = document.createElement('figcaption'); name.textContent = item.name;
        const label = document.createElement('span'); label.textContent = french ? 'Réservation planifiée vérifiée' : 'Verified scheduled booking';
        name.append(label); card.append(quote, name); grid.append(card);
      }
      if (!grid.children.length) continue;
      host.replaceChildren(heading, intro, grid); host.hidden = false;
    }
  }).catch(() => { /* Booking never waits for feedback, and an empty feed has no placeholder claims. */ });
})();
