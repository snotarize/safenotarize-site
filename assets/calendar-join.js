(() => {
  'use strict';
  const message = document.getElementById('join-status'), params = new URLSearchParams(location.hash.slice(1));
  const key = params.get('key') || new URLSearchParams(location.search).get('key');
  history.replaceState(null, '', location.pathname);
  if (!/^c1[pb]_[a-f0-9]{32}_[a-f0-9]{32}$/.test(key || '')) {
    message.textContent = 'Open the secure link in your SafeNotarize confirmation email.'; return;
  }
  const endpoint = window.SN_SCHEDULED?.endpoint;
  if (endpoint !== 'https://safenotarize-phase-c-premium-production.karlberryj.workers.dev/scheduled/v1') {
    message.textContent = 'Please try your link again, or call us for help.'; return;
  }
  fetch(endpoint + '/calendar-entry', { method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ key }), cache: 'no-store', credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(20000) })
    .then(async response => {
      if (!response.ok) throw Error('unavailable'); const result = await response.json();
      const url = new URL(result.appointmentUrl);
      if (url.origin !== 'https://safenotarize.com' || url.pathname !== '/appointment.html' || url.username || url.password) throw Error('unavailable');
      location.replace(url.href);
    }).catch(() => { message.textContent = 'Your link is unavailable. Open your SafeNotarize confirmation email or call us for help.'; });
})();
