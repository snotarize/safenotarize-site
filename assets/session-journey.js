(() => {
  'use strict';
  const origins = new Set(['https://safenotarize.com', 'https://www.safenotarize.com']);
  const names = new Set(['document_upload_opened', 'document_upload_submitted', 'session_waiting_opened',
    'session_join_ready', 'session_join_clicked', 'session_link_delayed']);
  const channel = 'sn-session-journey-v1';
  const framePath = '/assets/session-journey.html';
  if (!origins.has(location.origin) || navigator.globalPrivacyControl === true || navigator.doNotTrack === '1') return;

  // Private URLs, order references and document data never reach Analytics.
  // The SDK is isolated in a blank same-origin frame with a fixed clean URL.
  if (location.pathname === framePath) {
    if (window.parent === window) return;
    const seen = new Set();
    let initialized = false;
    window.addEventListener('message', message => {
      const packet = message.data;
      if (message.origin !== location.origin || message.source !== window.parent ||
          !packet || Object.keys(packet).some(key => !['channel', 'name', 'language'].includes(key)) ||
          packet.channel !== channel || !names.has(packet.name) || !['en', 'ht'].includes(packet.language)) return;
      if (seen.has(packet.name)) return;
      seen.add(packet.name);
      const upload = packet.name.startsWith('document_upload_');
      const fields = {
        page_location: 'https://safenotarize.com/' + (upload ? 'upload' : 'thank-you') + '.html',
        page_referrer: '', page_title: 'SafeNotarize ' + (upload ? 'Document Upload' : 'Join Session')
      };
      if (!initialized) {
        initialized = true;
        window.dataLayer = [];
        window.gtag = function () { window.dataLayer.push(arguments); };
        window.gtag('js', new Date());
        window.gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
        window.gtag('set', fields);
        window.gtag('config', 'G-EJKPHSTSNH', {
          ...fields, send_page_view: false, cookie_update: false,
          allow_google_signals: false, allow_ad_personalization_signals: false
        });
        const script = document.createElement('script');
        script.async = true;
        script.referrerPolicy = 'no-referrer';
        script.src = 'https://www.googletagmanager.com/gtag/js?id=G-EJKPHSTSNH';
        document.head.append(script);
      }
      window.gtag('event', packet.name, {
        ...fields, booking_route: 'standard', form_language: packet.language,
        send_to: 'G-EJKPHSTSNH', transport_type: 'beacon'
      });
    });
    return;
  }

  const upload = /^\/upload(?:-ht)?\.html$/.test(location.pathname);
  const waiting = location.pathname === '/thank-you.html';
  if (window.parent !== window || (!upload && !waiting) || window.SafeNotarizeSessionJourney) return;
  const language = location.pathname === '/upload-ht.html' ||
    new URLSearchParams(location.search).get('lang') === 'ht' ? 'ht' : 'en';
  const frame = document.createElement('iframe');
  frame.hidden = true;
  frame.title = 'Anonymous session progress';
  frame.referrerPolicy = 'no-referrer';
  frame.src = location.origin + framePath + '?v=20261203';
  const pending = [], recorded = new Set();
  let ready = false;
  function deliver(packet) {
    try { frame.contentWindow?.postMessage(packet, location.origin); } catch { /* Optional measurement. */ }
  }
  frame.addEventListener('load', () => {
    ready = true;
    for (const packet of pending.splice(0)) deliver(packet);
  }, { once: true });
  function record(name) {
    if (!names.has(name) || recorded.has(name) || upload !== name.startsWith('document_upload_')) return;
    recorded.add(name);
    const packet = { channel, name, language };
    if (ready) deliver(packet);
    else if (pending.length < names.size) pending.push(packet);
  }
  window.SafeNotarizeSessionJourney = { record };
  document.body.append(frame);
  record(upload ? 'document_upload_opened' : 'session_waiting_opened');
})();
