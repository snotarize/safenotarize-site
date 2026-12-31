(() => {
  'use strict';
  // This page never lists orders or looks up a client by name or email.
  const byId = id => document.getElementById(id);
  const query = new URLSearchParams(location.search);
  const locale = ['ht','fr'].includes(query.get('lang')) ? query.get('lang') : 'en';
  const labels = {
    en: {
      portal:'Client portal', invalid:'Open the latest personal link from your SafeNotarize email. If it has expired, contact us.',
      badLink:'Paste the complete SafeNotarize link from your email. You can also open it directly in your email.',
      title:'Your appointment', loading:'Checking your booking…', lang:'Language',
      booker:'Booking contact', signer:'Signer', receiver:'Document recipient', cancel:'Appointment canceled',
      lose:'This will clear your selected files. Continue?'
    },
    ht: {
      portal:'Pòtay kliyan', open:'Ouvri randevou ou',
      intro:'Peze lyen pèsonèl ki nan imèl SafeNotarize ou a oswa kole l isit la. Ou pa bezwen kreye kont.',
      yourLink:'Lyen pèsonèl ou', access:'Ouvri pòtay la', lost:'Ou pa jwenn lyen an?',
      help:'Chèche SafeNotarize nan bwat resepsyon ou ak nan imèl endezirab yo. Si ou bezwen èd, kontakte nou ak adrès imèl ou te itilize pou pran randevou a.',
      accessTitle:'Yon sèl lyen pou randevou ou', features:'Antre nan sesyon an, chanje lè a, peye fakti a epi telechaje dokiman notarize ou yo.',
      privacy:'Pa pataje lyen pèsonèl ou.', support:'Ou bezwen èd?', email:'Ekri nou', terms:'Konfidansyalite ak kondisyon',
      refresh:'Rafrechi', close:'Fèmen pòtay la', title:'Randevou ou', loading:'N ap verifye randevou ou…', lang:'Lang',
      booker:'Kontak randevou a', signer:'Siyatè', receiver:'Moun k ap resevwa dokiman an', cancel:'Randevou anile',
      invalid:'Ouvri dènye lyen pèsonèl ou te resevwa nan imèl SafeNotarize la. Si li ekspire, kontakte nou.',
      badLink:'Kole tout lyen SafeNotarize ou te resevwa a. Ou ka ouvri l dirèkteman nan imèl la tou.',
      lose:'Fichye ou chwazi yo ap efase nan lis la. Kontinye?'
    },
    fr: {
      portal:'Espace client', open:'Accédez à votre rendez-vous',
      intro:'Ouvrez le lien personnel de votre courriel SafeNotarize ou collez-le ici. Aucun compte à créer.',
      yourLink:'Votre lien personnel', access:'Accéder à mon espace', lost:'Vous ne trouvez pas votre lien ?',
      help:'Recherchez SafeNotarize dans vos courriels, y compris les indésirables. Au besoin, contactez-nous depuis l’adresse utilisée pour la réservation.',
      accessTitle:'Un seul lien pour votre séance', features:'Rejoignez la séance, changez l’heure, réglez la facture et téléchargez vos documents notariés.',
      privacy:'Gardez votre lien confidentiel.', support:'Besoin d’aide ?', email:'Nous contacter', terms:'Confidentialité et conditions',
      refresh:'Actualiser', close:'Fermer l’espace', title:'Votre rendez-vous', loading:'Vérification de votre réservation…', lang:'Langue',
      booker:'Contact de réservation', signer:'Signataire', receiver:'Destinataire du document', cancel:'Rendez-vous annulé',
      invalid:'Ouvrez le dernier lien personnel envoyé par SafeNotarize. Si le lien a expiré, contactez-nous.',
      badLink:'Collez le lien SafeNotarize complet ou ouvrez-le directement depuis votre courriel.',
      lose:'La sélection de fichiers sera perdue. Continuer ?'
    }
  }[locale];
  document.documentElement.lang = locale;
  document.title = labels.portal + ' | SafeNotarize';
  for (const el of document.querySelectorAll('[data-copy]')) {
    if (labels[el.dataset.copy]) el.textContent = labels[el.dataset.copy];
  }
  const lang = byId('portal-language'), close = byId('portal-close');
  const entry = byId('portal-entry'), session = byId('portal-session'), error = byId('portal-error');
  const input = byId('portal-link'), accessButton = byId('portal-open');
  const booking = query.get('booking');
  const home = language => '/appointment.html' + (language === 'en' ? '' : '?lang=' + language);
  const hasSelection = () => !!document.querySelector('#appointment-documents input[type=file]')?.files.length;
  const forget = () => {
    try { sessionStorage.removeItem('sn_scheduled_access_' + booking); } catch {}
  };
  byId('appointment-title').textContent = labels.title;
  byId('schedule-status').textContent = labels.loading;
  lang.value = locale;
  lang.setAttribute('aria-label', labels.lang);
  lang.addEventListener('change', () => {
    if (hasSelection() && !confirm(labels.lose)) { lang.value = locale; return; }
    const next = new URL(home(lang.value), location.origin);
    if (!session.hidden && booking) next.searchParams.set('booking', booking);
    location.replace(next.href);
  });
  close.addEventListener('click', () => {
    if (hasSelection() && !confirm(labels.lose)) return;
    session.hidden = true;
    forget();
    location.replace(home(locale));
  });
  function showEntry(invalid) {
    entry.hidden = false;
    session.hidden = true;
    if (invalid) {
      error.textContent = labels.invalid;
      forget();
      history.replaceState(null,'',home(locale));
    }
  }
  function showRole(role, refresh) {
    entry.hidden = true;
    session.hidden = false;
    byId('portal-role').textContent = role === 'booker' ? labels.booker : /^d/.test(role) ? labels.receiver : labels.signer;
    const trigger = byId('portal-refresh');
    trigger.hidden = close.hidden = false;
    trigger.addEventListener('click', refresh);
  }

  // Rebuild only known private routes. Never follow an arbitrary pasted URL,
  // put a grant in the query, or relay any part of it to a link shortener.
  function destination(value) {
    const url = new URL(value);
    if (url.username || url.password || url.port || url.protocol !== 'https:') return;
    const site = 'https://safenotarize.com';
    const provider = 'https://safenotarize-phase-c-premium-production.karlberryj.workers.dev';
    const own = [site,'https://www.safenotarize.com'].includes(url.origin);
    const hash = new URLSearchParams(url.hash.slice(1)), token = hash.get('resume');
    const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;
    const language = query.has('lang') ? locale : ['fr','ht'].includes(url.searchParams.get('lang')) ? url.searchParams.get('lang') : 'en';
    const suffix = language === 'en' ? '' : '&lang=' + language;
    if (own && /^\/join(?:\.html)?$/.test(url.pathname)) {
      const key = hash.get('key') || url.searchParams.get('key');
      if (/^c1[pb]_[a-f0-9]{32}_[a-f0-9]{32}$/.test(key || '')) return site + '/join.html#key=' + key;
    }
    const id = url.searchParams.get('booking');
    if (own && /^\/appointment(?:\.html)?$/.test(url.pathname) && uuid.test(id) &&
        /^\d{10}\.(?:booker|primary|s[123]|d[01])\.[a-f0-9]{64}$/.test(token || ''))
      return site + '/appointment.html?booking=' + id + suffix + '#resume=' + token;
    const order = url.searchParams.get('order');
    if ((own || url.origin === provider) && url.pathname === '/premium-complete.html' &&
        uuid.test(order) && /^\d{10}\.[a-f0-9]{64}$/.test(token || ''))
      return provider + '/premium-complete.html?order=' + order + suffix + '#resume=' + token;
  }
  function open() {
    let target;
    try { target = destination(input.value.trim()); } catch {}
    input.value = '';
    if (!target) {
      error.textContent = labels.badLink;
      input.setAttribute('aria-invalid','true');
      input.focus();
      return;
    }
    location.assign(target);
  }
  accessButton.addEventListener('click', open);
  input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); open(); } });
  input.addEventListener('input', () => { error.textContent = ''; input.removeAttribute('aria-invalid'); });
  window.addEventListener('hashchange', () => {
    if (new URLSearchParams(location.hash.slice(1)).has('resume')) { session.hidden = true; location.reload(); }
  });
  window.addEventListener('pagehide', () => { input.value = ''; session.hidden = true; });
  window.addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
  window.SafeNotarizePortal = Object.freeze({ showEntry, showRole });
  if (!booking && !location.hash) showEntry(false);
})();
