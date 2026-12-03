(() => {
  'use strict';
  const origins = new Set(['https://safenotarize.com', 'https://www.safenotarize.com']);
  const types = new Set(['vehicle-release', 'vehicle-use', 'proof-of-residency', 'letter-of-authorization']);
  const names = new Set(['document_template_opened', 'document_preview_ready', 'document_download_requested',
    'document_notarization_continue', 'document_handoff_ready', 'document_handoff_failed', 'document_generation_failed']);
  const channel = 'sn-document-journey-v1';
  const framePath = '/assets/document-journey.html';
  const editorPaths = new Set(['/documents/create.html', '/documents/create-ht.html']);
  if (!origins.has(location.origin) || navigator.globalPrivacyControl === true || navigator.doNotTrack === '1') return;

  // The Analytics SDK runs only inside a clean, no-referrer frame. It never runs
  // in the document editor, where a URL, heading or automatic event may be private.
  if (location.pathname === framePath) {
    if (window.parent === window) return;
    const seen = new Set();
    let initialized = false;
    window.addEventListener('message', message => {
      const packet = message.data;
      if (message.origin !== location.origin || message.source !== window.parent ||
          !packet || Object.keys(packet).some(key => !['channel', 'name', 'type', 'language'].includes(key)) ||
          packet.channel !== channel || !names.has(packet.name) || !types.has(packet.type) ||
          !['en', 'ht'].includes(packet.language)) return;
      const key = packet.name + ':' + packet.type;
      if (seen.has(key)) return;
      seen.add(key);
      const fields = {
        page_location: 'https://safenotarize.com/documents/create' + (packet.language === 'ht' ? '-ht' : '') + '.html',
        page_referrer: '', page_title: 'SafeNotarize Document Editor'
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
        ...fields, form_type: packet.type, form_language: packet.language,
        send_to: 'G-EJKPHSTSNH', transport_type: 'beacon'
      });
    });
    return;
  }

  if (window.parent !== window || !editorPaths.has(location.pathname) || window.SafeNotarizeDocumentJourney) return;
  const type = new URLSearchParams(location.search).get('type');
  if (!types.has(type)) return;
  const language = location.pathname === '/documents/create-ht.html' ? 'ht' : 'en';
  const frame = document.createElement('iframe');
  frame.hidden = true;
  frame.title = 'Anonymous document progress';
  frame.referrerPolicy = 'no-referrer';
  frame.src = location.origin + framePath + '?v=20261203';
  const pending = [];
  const recorded = new Set();
  let ready = false;
  function deliver(packet) {
    try { frame.contentWindow?.postMessage(packet, location.origin); } catch { /* Optional measurement. */ }
  }
  frame.addEventListener('load', () => {
    ready = true;
    for (const packet of pending.splice(0)) deliver(packet);
  }, { once: true });
  function record(name) {
    if (!names.has(name) || recorded.has(name)) return;
    recorded.add(name);
    const packet = { channel, name, type, language };
    if (ready) deliver(packet);
    else if (pending.length < names.size) pending.push(packet);
  }
  window.SafeNotarizeDocumentJourney = { record };
  document.body.append(frame);
  record('document_template_opened');
})();
