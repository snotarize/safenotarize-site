(() => {
  'use strict';
  const params = new URLSearchParams(location.search), config = window.SN_SCHEDULED;
  const locale = document.documentElement.lang === 'ht' || params.get('lang') === 'ht' ? 'ht' : params.get('lang') === 'fr' ? 'fr' : 'en';
  const copy = locale === 'ht' ? {
    title: 'Pran randevou ak notè ou', upload: 'Ajoute dokiman ou', addFiles: 'Ajoute fichye', removeFile: 'Retire', later: 'M ap voye dokiman an pita',
    files: 'PDF, Word, JPG oswa PNG. Jiska 5 fichye; 5 MB pou chak.', submit: 'Konfime randevou a',
    timezone: 'Zòn lè ou', day: 'Dat', previous: 'Semèn anvan', next: 'Semèn apre',
    loading: 'N ap chèche lè ki disponib…', unavailable: 'Randevou sou entènèt pa disponib pou kounye a. Rele (407) 494-2083.',
    pending: 'N ap verifye randevou ou. Pa kreye yon lòt.', confirmed: 'Randevou konfime',
    change: 'Chanje lè a', pay: 'Peye kounye a', payLater: 'Peye nan randevou a', join: 'Antre nan sesyon an',
    lost: 'Yon lòt moun pran lè sa a. Chwazi yon lòt; enfòmasyon ak dokiman ou yo rete sou paj la.',
    quote: 'Nenpòt peman davans ap retire nan total final la. Ou ka peye anvan oswa pandan randevou a. Tout balans lan dwe peye anvan notè a siyen oswa mete so li.',
    instructions: 'Antre 10 minit bonè depi imèl konfimasyon ou. Chak siyatè itilize pwòp lyen ak pyès idantite pa li.',
    joinWaiting: 'Konsève paj sa a oswa imèl konfimasyon ou pou antre nan lè randevou a.',
    joinLate: 'Ou pa kapab antre? Rele nou pou nou ede w oswa chanje randevou a.', call: 'Rele SafeNotarize',
    empty: 'Pa gen lè ki disponib nan semèn sa a.', error: 'Nou pa t kapab fini. Enfòmasyon ou yo rete la. Eseye ankò oswa rele nou.'
  } : locale === 'fr' ? {
    title: 'Planifiez votre rendez-vous', upload: 'Ajoutez vos documents', addFiles: 'Ajouter des fichiers', removeFile: 'Retirer', later: 'Je téléverserai les documents plus tard',
    files: 'PDF, Word, JPG ou PNG. Jusqu’à 5 fichiers, 5 Mo chacun.', submit: 'Confirmer le rendez-vous',
    timezone: 'Votre fuseau horaire', day: 'Date', previous: 'Semaine précédente', next: 'Semaine suivante',
    loading: 'Recherche des disponibilités…', unavailable: 'La réservation en ligne est temporairement indisponible. Appelez le (407) 494-2083.',
    pending: 'Nous vérifions votre réservation. N’en créez pas une autre.', confirmed: 'Rendez-vous confirmé',
    change: 'Changer l’heure', pay: 'Payer maintenant', payLater: 'Payer au rendez-vous', join: 'Rejoindre la séance',
    lost: 'Ce créneau a été pris. Choisissez-en un autre; vos renseignements et fichiers restent sur cette page.',
    quote: 'Tout paiement anticipé sera déduit du total final. Vous pouvez payer avant ou pendant le rendez-vous. Le solde doit être réglé avant la signature ou le sceau du notaire.',
    instructions: 'Rejoignez la séance 10 minutes à l’avance depuis votre courriel de confirmation. Chaque signataire utilise son propre lien et sa pièce d’identité.',
    joinWaiting: 'Conservez cette page ou votre courriel de confirmation pour rejoindre la séance à l’heure prévue.',
    joinLate: 'Impossible de rejoindre la séance? Appelez-nous pour obtenir de l’aide ou reporter le rendez-vous.', call: 'Appeler SafeNotarize',
    empty: 'Aucun créneau disponible cette semaine.', error: 'Impossible de terminer. Vos renseignements sont conservés sur cette page. Réessayez ou appelez-nous.'
  } : {
    title: 'Schedule your notary', upload: 'Upload your documents', addFiles: 'Add files', removeFile: 'Remove', later: 'I will upload my documents later',
    files: 'PDF, Word, JPG or PNG. Up to 5 files, 5 MB each.', submit: 'Confirm appointment',
    timezone: 'Your time zone', day: 'Date', previous: 'Previous week', next: 'Next week',
    loading: 'Loading available times…', unavailable: 'Online scheduling is temporarily unavailable. Call (407) 494-2083.',
    pending: 'We’re checking your booking. Please don’t create another one.', confirmed: 'Appointment confirmed',
    change: 'Change time', pay: 'Pay now', payLater: 'Pay at appointment', join: 'Join your session',
    lost: 'That time was just taken. Choose another time; your details and files remain on this page.',
    quote: 'Any prepayment is credited toward your final total. Pay before or during your appointment. Full payment is required before the notary signs or stamps your document.',
    instructions: 'Join 10 minutes early from your confirmation email. Each signer uses their own link and photo ID.',
    joinWaiting: 'Keep this page or your confirmation email to join at your scheduled time.',
    joinLate: 'Having trouble joining? Call us for help or to reschedule.', call: 'Call SafeNotarize',
    empty: 'No available times this week.', error: 'We couldn’t finish. Your details remain on this page. Try again or call us.'
  };
  // Appointment-only copy. The existing booking flow and server authorization are unchanged.
  const appointmentCopy = locale === 'ht' ? {
    joinHeading: 'Antre nan sesyon notè ou', openAt: 'Ou kapab antre apati', opensIn: 'Tan ki rete anvan ou antre',
    opening: 'N ap prepare sesyon ou', ready: 'Sesyon ou pare', expired: 'Lè pou antre a fini',
    early: 'Bouton pou antre a ap parèt isit la depi sesyon an pare, 15 minit anvan randevou ou.',
    wait: 'Randevou ou konfime. Bouton pou antre a ap parèt otomatikman depi sesyon an pare.',
    auto: 'Kite paj sa a ouvè. Li mete ajou otomatikman; ou pa bezwen rekòmanse.',
    id: 'Prepare yon pyès idantite ak foto. Sèvi ak lyen pèsonèl ou; ou pa bezwen kreye yon kont.',
    check: 'Tcheke kounye a', checking: 'N ap tcheke…', help: 'Bezwen èd? Rele nou', late: 'Si ou poko kapab antre, rele nou pou jwenn èd.',
    booker: 'Jere randevou a', bookerNote: 'Si ou pran randevou pou yon lòt moun, chak siyatè dwe sèvi ak lyen pèsonèl ki nan imèl konfimasyon li.',
    bookerSelf: 'Si ou se siyatè prensipal la tou, ouvè lyen pèsonèl nan imèl ou. Bouton pou antre a kapab parèt isit la tou lè sesyon an pare.',
    bookerActions: 'Ou ka jere dokiman, peman ak chanjman randevou sou paj sa a.',
    unavailable: 'Nou pa t kapab tcheke sesyon an. Eseye ankò oswa rele nou. Randevou ou pa chanje.',
    days: 'j', hours: 'è', minutes: 'min', seconds: 's'
  } : locale === 'fr' ? {
    joinHeading: 'Rejoindre votre séance de notarisation', openAt: 'Accès possible à partir de', opensIn: 'Ouverture dans',
    opening: 'Nous préparons votre séance', ready: 'Votre séance est prête', expired: 'La période de connexion est terminée',
    early: 'Le bouton de connexion apparaîtra ici dès que la séance sera prête, à partir de 15 minutes avant le rendez-vous.',
    wait: 'Votre rendez-vous est confirmé. Le bouton apparaîtra automatiquement dès que la séance sera prête.',
    auto: 'Gardez cette page ouverte. Elle se met à jour automatiquement, sans nouvelle réservation.',
    id: 'Préparez votre pièce d’identité avec photo. Utilisez votre lien personnel; aucun compte à créer.',
    check: 'Vérifier maintenant', checking: 'Vérification…', help: 'Besoin d’aide ? Appelez-nous', late: 'Si vous ne pouvez toujours pas rejoindre la séance, appelez-nous.',
    booker: 'Gérer le rendez-vous', bookerNote: 'Si vous avez réservé pour une autre personne, chaque signataire doit utiliser le lien personnel de son courriel de confirmation.',
    bookerSelf: 'Si vous êtes également le signataire principal, ouvrez votre lien personnel dans votre courriel. Le bouton de connexion peut aussi apparaître ici lorsque la séance est prête.',
    bookerActions: 'Gérez vos documents, votre paiement et les modifications de rendez-vous sur cette page.',
    unavailable: 'Impossible de vérifier la séance. Réessayez ou appelez-nous. Votre rendez-vous n’a pas été modifié.',
    days: 'j', hours: 'h', minutes: 'min', seconds: 's'
  } : {
    joinHeading: 'Join your notary session', openAt: 'Joining opens at', opensIn: 'Opens in',
    opening: 'Your session is being prepared', ready: 'Your session is ready', expired: 'The joining window has ended',
    early: 'Your Join button will appear here when your session is ready, starting 15 minutes before your appointment.',
    wait: 'Your appointment is confirmed. The Join button will appear here automatically as soon as your session is ready.',
    auto: 'Keep this page open. It updates automatically; you do not need to book again.',
    id: 'Have your photo ID ready. Use your own personal link; no account is needed.',
    check: 'Check now', checking: 'Checking…', help: 'Need help? Call us', late: 'If you still cannot join, call us for help.',
    booker: 'Manage your booking', bookerNote: 'If you booked for someone else, each signer must use their personal link from their confirmation email.',
    bookerSelf: 'If you are also the primary signer, use your personal email link. Your Join button can also appear here when the session is ready.',
    bookerActions: 'Use this page to manage your documents, payment and appointment changes.',
    unavailable: 'We could not check your session. Try again or call us. Your appointment has not changed.',
    days: 'd', hours: 'h', minutes: 'm', seconds: 's'
  };
  const management = locale === 'ht' ? {
    completed:'Notarizasyon fini', canceled:'Randevou anile', reschedule:'Chanje randevou', cancel:'Anile randevou', missed:'Ou rate randevou ou?', missedNote:'Mande nou yon lòt lè pou menm randevou a. Nou pral ede w chanje li san kreye yon lòt randevou.', requestReschedule:'Mande yon lòt lè', requestSubject:'Chanje randevou mwen', requestBody:'Bonjou, mwen ta renmen chanje lè randevou mwen. Nimewo randevou:', preferred:'Nouvo lè mwen prefere:',
    contactReschedule:'Rele pou chanje randevou', contactBooker:'Kontakte moun ki te pran randevou a oswa rele nou.', window:'Lyen an disponib', aim:'Eseye antre 10 minit bonè. Si ou anreta, rele nou; notè a ka pa disponib ankò.',
    delivery:'Dokiman notarize ou', ready:'Dokiman final ou pare pou telechaje.', download:'Telechaje dokiman final la', preparing:'N ap finalize dokiman yo. Moun ki gen otorizasyon an ap resevwa yon imèl lè yo pare.', recipient:'Dokiman final yo poko disponib nan lyen sa a. Moun ki gen otorizasyon ap resevwa yon imèl lè yo pare. Rele nou si sa nesesè.', awaitingPayment:'Dokiman final la ap disponib apre peman ak verifikasyon.', downloadError:'Telechajman an pa t reyisi. Eseye ankò oswa rele nou.', checkFiles:'Tcheke dokiman yo',
    payment:'Peman', total:'Total', received:'Resevwa', balance:'Balans', paid:'Peman resevwa', finalBalance:'Peye balans lan pou resevwa dokiman final ou.', invoice:'Notè a ap voye fakti pou balans lan. Peye l anvan notè a siyen oswa mete so li.', refund:'Si randevou a anile, n ap verifye peman davans ki pa itilize pou ranbousman.', paymentError:'Peman an pa fini. Randevou ou pa chanje.', payLaterSaved:'Ou chwazi peye nan randevou a.',
    documents:'Dokiman pou randevou a', receivedDocs:'Nou resevwa dokiman ou.', needsDocs:'Ajoute dokiman ou anvan randevou a.', uploadHelp:'PDF, Word, JPG oswa PNG; 5 MB pou chak fichye.', recipientBefore:'Moun ki gen otorizasyon an ap resevwa dokiman final yo lè yo pare.'
  } : locale === 'fr' ? {
    completed:'Notarisation terminée', canceled:'Rendez-vous annulé', reschedule:'Reporter le rendez-vous', cancel:'Annuler le rendez-vous', missed:'Vous avez manqué votre rendez-vous ?', missedNote:'Demandez une nouvelle heure pour ce rendez-vous. Nous vous aiderons à le reporter sans créer une deuxième réservation.', requestReschedule:'Demander un nouveau créneau', requestSubject:'Reporter mon rendez-vous', requestBody:'Bonjour, je souhaite reporter mon rendez-vous. Référence :', preferred:'Nouveau créneau souhaité :',
    contactReschedule:'Appeler pour reporter', contactBooker:'Contactez la personne qui a réservé ou appelez-nous.', window:'Période de connexion', aim:'Connectez-vous 10 minutes à l’avance. En cas de retard, appelez-nous : le notaire pourrait ne plus être disponible.',
    delivery:'Vos documents notariés', ready:'Vos documents finaux sont prêts à télécharger.', download:'Télécharger le document final', preparing:'Nous finalisons vos documents. Le destinataire autorisé recevra un courriel lorsqu’ils seront prêts.', recipient:'Les documents finaux ne sont pas encore disponibles via ce lien. Les destinataires autorisés recevront un courriel dès qu’ils seront prêts. Contactez-nous si nécessaire.', awaitingPayment:'Le document final sera disponible après paiement et vérification.', downloadError:'Le téléchargement a échoué. Réessayez ou appelez-nous.', checkFiles:'Vérifier les documents',
    payment:'Paiement', total:'Total', received:'Reçu', balance:'Solde', paid:'Paiement reçu', finalBalance:'Réglez le solde pour recevoir vos documents finaux.', invoice:'Votre notaire vous enverra une facture pour le solde. Réglez-la avant sa signature ou son sceau.', refund:'En cas d’annulation, les avances non utilisées sont examinées en vue d’un remboursement.', paymentError:'Le paiement n’a pas abouti. Votre rendez-vous reste inchangé.', payLaterSaved:'Vous avez choisi de payer au rendez-vous.',
    documents:'Documents du rendez-vous', receivedDocs:'Vos documents ont été reçus.', needsDocs:'Ajoutez vos documents avant le rendez-vous.', uploadHelp:'PDF, Word, JPG ou PNG ; 5 Mo par fichier.', recipientBefore:'Le destinataire autorisé recevra les documents finaux dès qu’ils seront prêts.'
  } : {
    completed:'Notarization completed', canceled:'Appointment canceled', reschedule:'Reschedule appointment', cancel:'Cancel appointment', missed:'Missed your appointment?', missedNote:'Request a new time for this booking. We will help you reschedule without creating a second booking.', requestReschedule:'Request a new time', requestSubject:'Reschedule my appointment', requestBody:'Hello, I would like to reschedule my existing appointment. Booking reference:', preferred:'My preferred new time:',
    contactReschedule:'Call to reschedule', contactBooker:'Contact the person who booked or call us.', window:'Joining window', aim:'Please join 10 minutes early. If you are running late, call us; the notary may no longer be available.',
    delivery:'Your notarized documents', ready:'Your final documents are ready to download.', download:'Download final document', preparing:'Your final documents are being prepared. We will email the authorized recipient when they are ready.', recipient:'The final documents are not available through this link yet. Authorized recipients will receive an email when they are ready. If you expected access, contact us.', awaitingPayment:'Your final documents will be available after payment and verification.', downloadError:'The download could not be completed. Please try again or call us.', checkFiles:'Check for documents',
    payment:'Payment', total:'Total', received:'Received', balance:'Balance due', paid:'Payment received', finalBalance:'Pay the remaining balance to receive your final documents.', invoice:'Your notary will send an invoice for the remaining balance. Please pay it before the notary signs or stamps.', refund:'Unused prepayments are reviewed for refund if the appointment is canceled. No new cancellation fee applies.', paymentError:'Payment was not completed. Your appointment has not changed.', payLaterSaved:'You chose to pay at your appointment.',
    documents:'Documents for your appointment', receivedDocs:'Your document has been received.', needsDocs:'Upload your documents before your appointment.', uploadHelp:'PDF, Word, JPG or PNG; up to 5 MB per file.', recipientBefore:'The authorized recipient will receive the final documents when they are ready.'
  };
  const draftKey = 'sn_scheduled_v1_draft', accessKey = id => 'sn_scheduled_access_' + id;
  const isBooking = /^\/book(?:-ht)?(?:\.html)?$/.test(location.pathname);
  const active = isBooking && params.get('flow') === 'scheduled_v1';
  const isPicker = /^\/schedule(?:\.html)?$/.test(location.pathname);
  const isReceipt = /^\/appointment(?:\.html)?$/.test(location.pathname);
  const read = key => { try { return JSON.parse(sessionStorage.getItem(key) || 'null'); } catch { return null; } };
  const save = (key, value) => { try { sessionStorage.setItem(key, JSON.stringify(value)); } catch { throw Error('storage_unavailable'); } };
  const node = (tag, text, className) => {
    const element = document.createElement(tag); if (text) element.textContent = text;
    if (className) element.className = className; return element;
  };
  const money = cents => '$' + (cents / 100).toFixed(2);
  const validZone = value => { try { new Intl.DateTimeFormat('en', { timeZone: value }).format(); return typeof value === 'string' && value ? value : 'America/New_York'; } catch { return 'America/New_York'; } };
  const format = (time, zone) => new Intl.DateTimeFormat(locale === 'fr' ? 'fr-CA' : 'en-US', {
    timeZone: validZone(zone), dateStyle: 'full', timeStyle: 'short' }).format(new Date(time));
  function enabled() {
    return config?.enabled === true && config.endpoint === 'https://safenotarize-phase-c-premium-production.karlberryj.workers.dev/scheduled/v1';
  }
  async function request(path, payload, { binary = false } = {}) {
    if (!config?.endpoint || !/^https:\/\/safenotarize-phase-c-premium-production\.karlberryj\.workers\.dev\/scheduled\/v1$/.test(config.endpoint)) throw Error('scheduled_unavailable');
    const multipart = payload instanceof FormData;
    const response = await fetch(config.endpoint + path, { method: payload ? 'POST' : 'GET',
      headers: payload && !multipart ? { 'content-type': 'application/json' } : undefined,
      body: payload ? multipart ? payload : JSON.stringify(payload) : undefined,
      credentials: 'omit', cache: 'no-store', redirect: 'error', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(120000) });
    if (response.ok && binary) return response.blob();
    const result = await response.json();
    if (!response.ok) throw Error(result.error || 'request_failed');
    return result;
  }
  function contextUrl(path) {
    const url = new URL(path, location.origin);
    for (const key of ['document_source', 'document_type', 'service', 'lang', 'booking_type', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'gclid', 'gbraid', 'wbraid']) {
      const value = params.get(key); if (value && /^[a-zA-Z0-9_.-]{1,256}$/.test(value)) url.searchParams.set(key, value);
    }
    if (locale !== 'en') url.searchParams.set('lang', locale);
    return url;
  }
  function localZone() { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/New_York'; } catch { return 'America/New_York'; } }
  function capability() {
    const existing = read(draftKey);
    if (/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(existing?.id || '') && /^[a-f0-9]{64}$/.test(existing.access || '')) return { ...existing, timeZone: validZone(existing.timeZone) };
    return { id: crypto.randomUUID(), access: [...crypto.getRandomValues(new Uint8Array(32))].map(byte => byte.toString(16).padStart(2, '0')).join('') };
  }
  function measurement(stage) { try { window.SafeNotarizeAnalytics?.bookingStep?.('scheduled', stage); } catch {} }
  function measureConfirmation(auth, result) {
    // Only an acknowledged booking can count. Keep the deduplication key local;
    // neither the booking ID nor its access capability belongs in Analytics.
    if (result?.confirmed !== true || result.id !== auth.id) return;
    const analytics = window.SafeNotarizeAnalytics;
    const key = 'sn_scheduled_confirmation_measured_' + auth.id;
    if (!analytics?.bookingConfirmed || read(key) === true) return;
    try {
      analytics.intakeSubmitted?.('scheduled');
      measurement('booking_confirmed');
      analytics.bookingConfirmed('scheduled');
      try { save(key, true); } catch { /* Optional measurement cannot prevent booking. */ }
    } catch { /* Optional measurement cannot prevent booking. */ }
  }
  function safeSessionLink(value) {
    try {
      const url = new URL(value);
      return url.protocol === 'https:' && url.hostname === 'app.bluenotary.us' &&
        !url.username && !url.password && !url.port ? url.href : null;
    } catch { return null; }
  }

  async function picker(holder, choose) {
    holder.hidden = false;
    const fields = node('div', '', 'schedule-picker-fields'), timeLabel = node('label', copy.timezone);
    const zone = node('select'); zone.setAttribute('aria-label', copy.timezone);
    const zones = [...new Set([validZone(read(draftKey)?.timeZone || localZone()), 'America/New_York', ...(Intl.supportedValuesOf?.('timeZone') || [])])];
    for (const value of zones) { const option = node('option', value.replaceAll('_', ' ')); option.value = value; zone.append(option); }
    timeLabel.append(zone);
    const dayLabel = node('label', copy.day), day = node('select'); day.setAttribute('aria-label', copy.day); dayLabel.append(day);
    fields.append(timeLabel, dayLabel);
    const nav = node('div', '', 'schedule-picker-nav'), previous = node('button', copy.previous), next = node('button', copy.next);
    previous.type = next.type = 'button'; nav.append(previous, next);
    const notice = node('p', copy.loading), grid = node('div', '', 'schedule-slots'); notice.setAttribute('role', 'status');
    holder.replaceChildren(fields, nav, notice, grid);
    let week = 0, slots = [], generation = 0;
    const dayText = slot => new Intl.DateTimeFormat(locale === 'fr' ? 'fr-CA' : 'en-US', { timeZone: zone.value, dateStyle: 'full' }).format(new Date(slot.start_time));
    function renderTimes() {
      grid.replaceChildren();
      for (const slot of slots.filter(item => dayText(item) === day.value)) {
        const button = node('button', new Intl.DateTimeFormat(locale === 'fr' ? 'fr-CA' : 'en-US', {
          timeZone: zone.value, hour: 'numeric', minute: '2-digit' }).format(new Date(slot.start_time)), 'schedule-slot');
        button.type = 'button';
        button.addEventListener('click', () => choose(slot.start_time, zone.value)); grid.append(button);
      }
    }
    function renderDays() {
      day.replaceChildren();
      for (const label of new Set(slots.map(dayText))) { const option = node('option', label); option.value = label; day.append(option); }
      renderTimes();
    }
    async function load() {
      const current = ++generation; notice.textContent = copy.loading; grid.replaceChildren(); previous.disabled = week === 0; next.disabled = week >= 7;
      try {
        const start = new Date(Date.now() + 60000 + week * 7 * 86400000), end = new Date(start.getTime() + 7 * 86400000);
        const result = await request('/slots?from=' + encodeURIComponent(start.toISOString()) + '&to=' + encodeURIComponent(end.toISOString()));
        if (current !== generation) return;
        slots = result.slots; notice.textContent = slots.length ? '' : copy.empty; renderDays();
      } catch { notice.textContent = copy.unavailable; }
    }
    zone.addEventListener('change', renderDays); day.addEventListener('change', renderTimes);
    previous.addEventListener('click', () => { if (week > 0) { week--; load(); } });
    next.addEventListener('click', () => { if (week < 7) { week++; load(); } });
    await load();
  }

  let upload, later, uploadStatus, summary, pickerPanel, busy = false;
  // File objects stay in this queue when a picker is reopened or booking type changes.
  // They remain private in memory until the customer submits the booking.
  let selectedFiles = [];
  function uploadControls() {
    const section = node('section', '', 'schedule-upload');
    section.append(node('h2', copy.upload), node('p', copy.files, 'schedule-note'));
    if (['library', 'generated', 'template'].includes(params.get('document_source')) && window.SafeNotarizeDocumentHandoff?.pending?.()) {
      section.append(node('p', locale === 'ht' ? 'PDF ou te prepare a ap ajoute otomatikman. Ajoute yon lòt fichye sèlman si ou bezwen sa.'
        : locale === 'fr' ? 'Votre PDF préparé sera inclus automatiquement. Ajoutez un autre fichier seulement si nécessaire.'
        : 'Your saved PDF will be included automatically. Add another file only if needed.', 'schedule-summary'));
    }
    upload = node('input'); upload.type = 'file'; upload.multiple = true; upload.accept = '.pdf,.doc,.docx,.jpg,.jpeg,.png'; upload.setAttribute('aria-label', copy.addFiles);
    upload.className = 'schedule-file-input'; upload.tabIndex = -1; upload.setAttribute('aria-hidden', 'true');
    const add = node('button', copy.addFiles, 'schedule-button'); add.type = 'button'; add.addEventListener('click', () => upload.click());
    const list = node('ul', '', 'schedule-files'); list.setAttribute('aria-label', copy.upload);
    const label = node('label'); later = node('input'); later.type = 'checkbox'; label.append(later, ' ' + copy.later);
    uploadStatus = node('p'); uploadStatus.setAttribute('role', 'status'); section.append(upload, add, list, label, uploadStatus);
    const fileKey = file => [file.name, file.size, file.lastModified || 0].join('|');
    const savedCount = () => ['library', 'generated', 'template'].includes(params.get('document_source')) && window.SafeNotarizeDocumentHandoff?.pending?.() ? 1 : 0;
    function renderFiles() {
      list.replaceChildren();
      for (const file of selectedFiles) {
        const item = node('li'), name = node('span', file.name), remove = node('button', copy.removeFile, 'schedule-file-remove');
        remove.type = 'button'; remove.setAttribute('aria-label', copy.removeFile + ' ' + file.name);
        remove.addEventListener('click', () => { selectedFiles = selectedFiles.filter(value => value !== file); renderFiles(); });
        item.append(name, remove); list.append(item);
      }
      list.hidden = selectedFiles.length === 0;
      add.disabled = later.checked; upload.disabled = later.checked;
    }
    upload.addEventListener('change', () => {
      const next = new Map(selectedFiles.map(file => [fileKey(file), file]));
      for (const file of upload.files) next.set(fileKey(file), file);
      const files = [...next.values()];
      if (files.length + savedCount() > 5 || files.some(file => file.size > 5000000 || !/\.(pdf|docx?|jpe?g|png)$/i.test(file.name))) {
        uploadStatus.textContent = copy.files; upload.value = ''; return;
      }
      selectedFiles = files; later.checked = false; upload.value = ''; uploadStatus.textContent = '';
      renderFiles(); measurement('document_selected');
    });
    later.addEventListener('change', renderFiles);
    renderFiles();
    return section;
  }
  async function securityToken() {
    if (!window.turnstile) await new Promise((resolve, reject) => {
      const script = document.createElement('script'); script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.onload = resolve; script.onerror = reject; document.head.append(script);
    });
    const holder = node('div'); uploadStatus.after(holder);
    return new Promise((resolve, reject) => {
      let widget;
      widget = window.turnstile.render(holder, { sitekey: config.siteKey, action: 'scheduled_booking', appearance: 'interaction-only', execution: 'execute',
        callback: token => { resolve(token); if (widget != null) window.turnstile.remove(widget); holder.remove(); },
        'error-callback': () => { reject(Error('verification_failed')); holder.remove(); },
        'expired-callback': () => { reject(Error('verification_failed')); holder.remove(); } });
      window.turnstile.execute(widget);
    });
  }
  async function uploadDocuments(auth) {
    const source = params.get('document_source');
    const library = ['library', 'generated', 'template'].includes(source);
    const pending = library ? window.SafeNotarizeDocumentHandoff?.pending?.() : null;
    if (library && !pending) throw Error('saved_document_missing');
    const files = later.checked ? [] : [...selectedFiles];
    if (files.length + Number(!!pending) > 5 || files.some(file => file.size > 5000000 || !/\.(pdf|docx?|jpe?g|png)$/i.test(file.name))) throw Error('unsupported_document');
    if (!pending && !files.length && !later.checked) throw Error('document_required');
    // Retrying a draft must not submit a previously removed or replaced original.
    await request('/documents/reset', auth);
    if (pending) await request('/library', { ...auth, documentId: pending.id, documentToken: pending.token });
    for (const file of files) { const form = new FormData(); form.append('id', auth.id); form.append('access', auth.access); form.append('file', file); await request('/documents', form); }
    if (!pending && !files.length) {
      if (!later.checked) throw Error('document_required');
      await request('/upload-later', auth);
    }
  }
  async function submit(form) {
    if (busy) return;
    if (!enabled()) { window.showStatus?.('error', copy.unavailable); return; }
    window.synchronizeActiveFields?.();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    if (window.validateCoordinatorSignerConflicts?.({ focusFirst: true, strict: true }) === false || window.validateUniqueSessionPeople?.() === false) return;
    const smsRequested = config.signerSmsEnabled === true && document.getElementById('primary-sms-opt-in')?.checked === true;
    const mobile = document.getElementById('primary_phone'), rawPhone = String(mobile?.value || '').trim(), digits = rawPhone.replace(/\D/g, '');
    if (smsRequested && (!/^[+\d\s().-]+$/.test(rawPhone) || !(rawPhone.startsWith('+') ? /^[1-9]\d{7,14}$/.test(digits) : /^\d{10}$|^1\d{10}$/.test(digits)))) {
      window.showStatus?.('error', 'Check the signer’s mobile number. Include the country code outside the U.S.'); mobile?.focus(); return;
    }
    const auth = capability();
    if (!auth.startTime || !auth.timeZone) { window.showStatus?.('error', copy.lost); pickerPanel.hidden = false; return; }
    busy = true; const button = document.getElementById('continue-btn'); button.disabled = true; button.textContent = copy.pending;
    try {
      if (!auth.created) { await request('/draft', { id: auth.id, access: auth.access, turnstile: await securityToken() }); auth.created = true; save(draftKey, auth); }
      // A timed-out booking POST may already have reserved the appointment. Recover it
      // before replacing any draft documents or attempting the booking again.
      if (auth.submitted) {
        const current = await request('/status', { id: auth.id, access: auth.access });
        if (current.state !== 'draft') { measureConfirmation(auth, current); location.assign('/appointment.html?booking=' + auth.id); return; }
        auth.submitted = false; save(draftKey, auth);
      }
      await uploadDocuments({ id: auth.id, access: auth.access });
      const payload = window.getFormPayload(auth.id); payload.language = locale;
      payload.primary_sms_opt_in = smsRequested;
      const attribution = await window.SafeNotarizeOrderAttribution?.scheduledContext?.();
      if (attribution) payload.attribution = attribution;
      auth.submitted = true; save(draftKey, auth); save(accessKey(auth.id), auth.access);
      const result = await request('/book', { id: auth.id, access: auth.access, startTime: auth.startTime, timeZone: auth.timeZone, payload });
      measureConfirmation(auth, result);
      if (result.confirmed) window.SafeNotarizeDocumentHandoff?.clearPending?.();
      location.assign('/appointment.html?booking=' + auth.id + (locale !== 'en' ? '&lang=' + locale : ''));
    } catch (error) {
      const message = error.message === 'slot_unavailable' ? copy.lost
        : error.message === 'document_required' ? copy.upload
        : error.message === 'unsupported_document' ? copy.files
        : error.message === 'sms_phone_required' ? 'Check the signer’s mobile number. Include the country code outside the U.S.'
        : error.message === 'saved_document_missing' ? 'Your saved PDF is unavailable. Return to your document and save it again.' : copy.error;
      window.showStatus?.('error', message);
      if (error.message === 'slot_unavailable') { auth.submitted = false; save(draftKey, auth); pickerPanel.hidden = false; pickerPanel.scrollIntoView({ behavior: 'smooth' }); }
    } finally { busy = false; button.disabled = false; button.textContent = copy.submit; }
  }
  window.SafeNotarizeScheduled = { active: () => active, submit };

  if (isBooking && !active && !params.has('order_id')) {
    const choice = contextUrl(locale === 'ht' ? '/start-ht.html' : locale === 'fr' ? '/start-fr.html' : '/start.html');
    choice.searchParams.delete('service');
    choice.searchParams.delete('document_ready');
    location.replace(choice.href); return;
  }
  if (isPicker) {
    document.documentElement.lang = locale;
    document.getElementById('schedule-title').textContent = copy.title;
    const status = document.getElementById('schedule-status');
    if (!enabled()) { status.textContent = copy.unavailable; return; }
    status.textContent = '';
    picker(document.getElementById('schedule-picker'), (startTime, timeZone) => {
      const auth = capability();
      if (auth.submitted) { status.textContent = copy.pending; const link = node('a', 'Open your booking'); link.href = '/appointment.html?booking=' + auth.id; status.append(' ', link); return; }
      save(draftKey, { ...auth, startTime, timeZone }); save(accessKey(auth.id), auth.access); measurement('time_selected');
      const url = contextUrl(locale === 'ht' ? '/book-ht.html' : '/book.html');
      url.searchParams.set('service', 'regular');
      url.searchParams.set('flow', 'scheduled_v1'); url.searchParams.set('document_ready', '1');
      if (!url.searchParams.has('document_source')) url.searchParams.set('document_source', 'own');
      location.assign(url.href);
    });
  }
  if (active) {
    const form = document.getElementById('booking-form');
    if (params.get('booking_type') === 'other') window.requestBookingType?.('other');
    if (config?.signerSmsEnabled === true) {
      const phone = document.getElementById('primary_phone'), label = node('label', '', 'schedule-sms-choice'), consent = node('input');
      consent.type = 'checkbox'; consent.id = 'primary-sms-opt-in';
      label.append(consent, locale === 'ht' ? ' Voye mesaj tèks sou randevou a bay siyatè a' : locale === 'fr' ? ' Envoyer les rappels par SMS au signataire' : ' Text appointment updates to the signer');
      const note = node('p', locale === 'ht' ? 'Sèlman avèk pèmisyon li. Li ka bezwen konfime pa tèks.' : locale === 'fr' ? 'Avec son accord. Le destinataire pourra devoir confirmer par SMS.' : 'Only with their permission. They may need to confirm by text.', 'schedule-note');
      phone.after(label); label.after(note);
    }
    document.getElementById('document-gate')?.setAttribute('hidden', ''); form.classList.remove('intake-hidden');
    const padding = form.querySelector('.panel-pad');
    summary = node('div', '', 'schedule-summary'); pickerPanel = node('section'); pickerPanel.hidden = true;
    const update = () => { const auth = capability(); summary.replaceChildren(node('strong', auth.startTime ? format(auth.startTime, auth.timeZone) + ' (' + auth.timeZone + ')' : copy.title));
      const change = node('button', copy.change, 'schedule-button secondary'); change.type = 'button'; change.addEventListener('click', () => { pickerPanel.hidden = !pickerPanel.hidden; }); summary.append(change); };
    padding.prepend(summary, pickerPanel, uploadControls()); update();
    picker(pickerPanel, (startTime, timeZone) => { const auth = capability(); if (auth.submitted) { window.showStatus?.('error', copy.pending); return; }
      save(draftKey, { ...auth, startTime, timeZone }); pickerPanel.hidden = true; update(); }); pickerPanel.hidden = true;
    const intro = form.querySelector('.section-head p'); if (intro) intro.textContent = locale === 'ht' ? 'Ajoute dokiman ou pi wo a, ranpli enfòmasyon yo epi konfime randevou a.'
      : locale === 'fr' ? 'Ajoutez votre document ci-dessus, remplissez les renseignements puis confirmez le rendez-vous.'
      : 'Add your document above, complete your details, and confirm your appointment.';
    const badge = document.getElementById('step-badge'); if (badge) badge.textContent = locale === 'ht' ? 'Detay randevou' : locale === 'fr' ? 'Détails du rendez-vous' : 'Appointment details';
    document.getElementById('continue-btn').textContent = copy.submit;
    if (!enabled()) window.showStatus?.('error', copy.unavailable);
  }

  if (isReceipt) {
    const id = params.get('booking'), fragment = new URLSearchParams(location.hash.slice(1));
    let access = fragment.get('resume') || read(accessKey(id));
    if (fragment.has('resume')) { save(accessKey(id), access); history.replaceState(null, '', location.pathname + location.search); }
    const auth = { id, access }, status = document.getElementById('schedule-status');
    if (!/^[a-f0-9-]{36}$/.test(id || '') || typeof access !== 'string') { status.textContent = 'Open the secure booking link in your confirmation email.'; return; }
    const role = access.length === 64 ? 'booker' : access.split('.')[1];
    // The server alone authorizes the join URL. Local time is used only for the visible countdown and polling.
    const joinEarly = 15 * 60_000, joinDuration = 2 * 60 * 60_000;
    let attempts = 0, refreshing = false, paymentBusy = false, uploadBusy = false;
    let latest = null, panel = null, countdown = null, panelKey = '', detailsKey = '', contentKey = '', deliveryKey = '', nextRefreshAt = 0;
    const mayManage = ['booker', 'primary'].includes(role), recipientOnly = /^d\d+$/.test(role || '');
    function openingTime(result, offset = -joinEarly) {
      const options = { timeZone: validZone(result.timeZone), hour: 'numeric', minute: '2-digit', timeZoneName: 'short' };
      return new Intl.DateTimeFormat(locale === 'fr' ? 'fr-CA' : 'en-US', options).format(new Date(Date.parse(result.startTime) + offset));
    }
    function countdownText(ms) {
      const total = Math.max(0, Math.ceil(ms / 1000));
      const days = Math.floor(total / 86400), hours = Math.floor(total % 86400 / 3600), minutes = Math.floor(total % 3600 / 60), seconds = total % 60;
      return [days && days + appointmentCopy.days, (days || hours) && hours + appointmentCopy.hours, minutes + appointmentCopy.minutes,
        !days && !hours && seconds + appointmentCopy.seconds].filter(Boolean).join(' ');
    }
    function joinState(result) {
      const start = Date.parse(result.startTime), now = Date.now(), link = safeSessionLink(result.joinUrl);
      if (!result.confirmed || result.serviceCompleted) return { phase: 'none' };
      const signer = result.canJoinAsSigner === true || (result.canJoinAsSigner == null && (role === 'primary' || /^s\d+$/.test(role || '') || !!link));
      if (recipientOnly) return { phase: 'none' };
      if (!Number.isFinite(start)) return { phase: signer ? 'waiting' : 'booker' };
      if (now > start + joinDuration) return { phase: 'expired' };
      if (!signer) return { phase: 'booker' };
      if (now < start - joinEarly) return { phase: 'early' };
      if (link) return { phase: 'ready', link };
      return { phase: 'waiting' };
    }
    function safeCalendarLink(value) {
      try {
        const url = new URL(value);
        return url.protocol === 'https:' && url.hostname === 'calendly.com' && !url.username && !url.password && !url.port ? url.href : null;
      } catch { return null; }
    }
    function appointmentLink(label, url, className) {
      const link = node('a', label, className);
      link.href = url; link.rel = 'noopener noreferrer'; link.referrerPolicy = 'no-referrer';
      return link;
    }
    function rescheduleAction(result, primary = false) {
      // Calendly's normal reschedule link may reject appointments after the start time.
      // A request after the start is for staff assistance with the existing booking, not a new appointment.
      const url = mayManage && Date.now() < Date.parse(result.startTime) && safeCalendarLink(result.rescheduleUrl);
      if (url) return appointmentLink(management.reschedule, url, 'schedule-button appointment-reschedule secondary');
      if (!mayManage) return appointmentLink(management.contactReschedule, 'tel:+14074942083', 'schedule-button appointment-reschedule' + (primary ? '' : ' secondary'));
      const mail = 'mailto:info@safenotarize.com?subject=' + encodeURIComponent(management.requestSubject) +
        '&body=' + encodeURIComponent(management.requestBody + ' ' + id + '\n\n' + management.preferred + ' ');
      return appointmentLink(management.requestReschedule, mail, 'schedule-button appointment-reschedule' + (primary ? '' : ' secondary'));
    }
    function renderJoinPanel(result) {
      if (!panel) return;
      const { phase, link } = joinState(result), start = Date.parse(result.startTime);
      const key = JSON.stringify([phase, link || '', result.startTime, result.timeZone, Date.now() >= start, result.rescheduleUrl]);
      if (panelKey !== key) {
        panelKey = key; countdown = null; panel.hidden = phase === 'none';
        panel.className = 'appointment-join-panel' + (phase === 'ready' ? ' is-ready' : '');
        panel.replaceChildren();
        if (phase === 'none') return;
        const heading = phase === 'booker' ? appointmentCopy.booker : appointmentCopy.joinHeading;
        panel.append(node('h2', heading));
        const add = (text, className = 'appointment-join-note') => panel.append(node('p', text, className));
        const call = () => { const a = node('a', appointmentCopy.help, 'appointment-join-help'); a.href = 'tel:+14074942083'; panel.append(a); };
        if (phase === 'booker') {
          add(appointmentCopy.bookerNote); add(appointmentCopy.bookerActions); call();
        } else if (phase === 'ready') {
          add(appointmentCopy.ready, 'appointment-join-state');
          const join = node('a', copy.join, 'schedule-button appointment-join-cta');
          join.href = link; join.rel = 'noopener noreferrer'; join.referrerPolicy = 'no-referrer'; panel.append(join);
          add(appointmentCopy.id); call();
        } else if (phase === 'expired') {
          add(appointmentCopy.expired, 'appointment-join-state');
          add(mayManage ? management.missedNote : management.contactBooker);
          if (Number.isFinite(start)) add(management.window + ': ' + openingTime(result) + ' – ' + openingTime(result, joinDuration), 'appointment-window');
          panel.append(rescheduleAction(result, true)); if (mayManage) call();
        } else {
          if (phase === 'early') {
            add(appointmentCopy.openAt + ' ' + openingTime(result), 'appointment-join-state');
            countdown = node('p', '', 'appointment-countdown'); countdown.setAttribute('role', 'timer');
            countdown.setAttribute('aria-live', 'off'); panel.append(countdown);
            add(management.aim);
          } else {
            add(appointmentCopy.opening, 'appointment-join-state'); add(appointmentCopy.wait);
            if (Date.now() >= start) add(appointmentCopy.late);
          }
          add(appointmentCopy.auto); add(appointmentCopy.id);
          const check = node('button', appointmentCopy.check, 'schedule-button secondary appointment-check');
          check.type = 'button'; check.addEventListener('click', async () => {
            check.disabled = true; check.textContent = appointmentCopy.checking;
            try { await refresh(); } finally { check.disabled = false; check.textContent = appointmentCopy.check; }
          }); panel.append(check); call();
        }
        if (phase !== 'expired' && Number.isFinite(start)) {
          add(management.window + ': ' + openingTime(result) + ' – ' + openingTime(result, joinDuration), 'appointment-window');
          if (phase === 'ready') add(management.aim);
        }
        if (phase !== 'expired' && mayManage) panel.append(rescheduleAction(result));
      }
      if (countdown) { const text = appointmentCopy.opensIn + ' ' + countdownText(start - joinEarly - Date.now()); if (countdown.textContent !== text) countdown.textContent = text; }
    }
    function updateDetails(result) {
      const details = document.getElementById('appointment-details'); details.hidden = false;
      const key = JSON.stringify([result.startTime, result.timeZone, result.confirmed, result.state, result.serviceCompleted, result.rescheduleUrl, result.cancelUrl]);
      if (key !== detailsKey) {
        detailsKey = key; panelKey = ''; countdown = null;
        const summary = node('p', result.startTime ? format(result.startTime, result.timeZone) + ' · ' + new Intl.DateTimeFormat(locale === 'fr' ? 'fr-CA' : 'en-US', {timeZone:validZone(result.timeZone),timeZoneName:'short',hour:'numeric'}).formatToParts(new Date(result.startTime)).find(p=>p.type==='timeZoneName')?.value : copy.pending, 'schedule-summary');
        panel = node('div', '', 'appointment-join-panel'); panel.hidden = true;
        details.replaceChildren(summary, panel);
        const cancel = safeCalendarLink(result.cancelUrl);
        if (result.confirmed && !result.serviceCompleted && role === 'booker' && cancel) details.append(appointmentLink(management.cancel, cancel, 'appointment-cancel'));
      }
      renderJoinPanel(result);
    }
    function refreshDelay(result) {
      const start = Date.parse(result?.startTime), now = Date.now(), opening = start - joinEarly;
      if (!result?.confirmed && !['canceled', 'draft'].includes(result?.state)) return 10000;
      if (!result?.confirmed || result.serviceCompleted || !Number.isFinite(start)) return 60000;
      // Refresh just as the 15-minute window opens, then every 15 seconds while waiting near the appointment.
      if (now < opening) return Math.max(1000, Math.min(60000, opening - now));
      return now <= start + 10 * 60_000 && !safeSessionLink(result.joinUrl) ? 15000 : 60000;
    }
    async function updateDelivery(result) {
      let delivery = document.getElementById('appointment-delivery');
      if (!delivery) { delivery = node('section'); delivery.id = 'appointment-delivery'; document.getElementById('appointment-payment').before(delivery); }
      const visible = result.confirmed && (result.serviceCompleted || recipientOnly);
      delivery.hidden = !visible;
      if (!visible) { deliveryKey = ''; delivery.replaceChildren(); return; }
      const next = JSON.stringify([result.serviceCompleted, result.canDownload, result.balanceCents, role]);
      if (deliveryKey === next) return;
      delivery.className = 'appointment-section appointment-delivery' + (result.canDownload ? ' is-ready' : '');
      delivery.replaceChildren(node('h2', management.delivery));
      if (!result.canDownload) {
        delivery.append(node('p', !result.serviceCompleted ? management.recipientBefore : result.balanceCents > 0 ? management.awaitingPayment : management.recipient, 'schedule-note'));
        deliveryKey = next; return;
      }
      try {
        const files = (await request('/delivery/list', auth)).documents;
        if (!Array.isArray(files) || !files.length) {
          delivery.append(node('p', management.preparing, 'schedule-note'));
          deliveryKey = ''; return;
        }
        delivery.append(node('p', management.ready, 'schedule-note'));
        const notice = node('p', '', 'schedule-note'); notice.setAttribute('role','status');
        for (const file of files) {
          const button = node('button', files.length === 1 ? management.download : management.download + ' – ' + file.filename, 'schedule-button appointment-download');
          button.type = 'button';
          button.addEventListener('click', async () => {
            button.disabled = true; notice.textContent = '';
            try {
              const blob = await request('/delivery/file', { ...auth, documentId: file.id }, { binary: true });
              const url = URL.createObjectURL(blob), link = node('a'); link.href = url; link.download = file.filename;
              document.body.append(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 10000);
            } catch { notice.textContent = management.downloadError; }
            finally { button.disabled = false; }
          });
          delivery.append(button);
        }
        delivery.append(notice); deliveryKey = next;
      } catch {
        delivery.append(node('p', management.downloadError, 'schedule-note'));
        const retry = node('button', management.checkFiles, 'schedule-button secondary'); retry.type = 'button';
        retry.addEventListener('click', () => { deliveryKey = ''; refresh(); }); delivery.append(retry);
        deliveryKey = '';
      }
    }
    async function refresh() {
      if (refreshing || paymentBusy || uploadBusy) return;
      refreshing = true;
      try {
        const result = await request('/status', auth);
        latest = result; nextRefreshAt = Date.now() + refreshDelay(result);
        updateDetails(result);
        document.getElementById('appointment-title').textContent = result.serviceCompleted ? management.completed : result.confirmed ? copy.confirmed : result.state === 'canceled' ? management.canceled : copy.pending;
        status.textContent = result.confirmed ? '' : result.state === 'canceled' ? 'Contact SafeNotarize about any unused prepayment.' : copy.pending;
        await updateDelivery(result);
        if (!result.confirmed) {
          document.getElementById('appointment-payment').hidden = true;
          document.getElementById('appointment-documents').hidden = true; contentKey = '';
          if (['canceled', 'draft'].includes(result.state) || attempts++ >= 12) nextRefreshAt = Date.now() + 60000;
          return;
        }
        const draft = read(draftKey); if (draft?.id === id) sessionStorage.removeItem(draftKey);
        // Poll the join state even while a customer has selected files. Do not replace the interactive fields.
        const choosingFile = [...document.querySelectorAll('#appointment-documents input[type="file"]')].some(input => input.files?.length);
        if (choosingFile || document.activeElement?.closest?.('#appointment-payment, #appointment-documents')) return;
        const nextContentKey = JSON.stringify([result.totalCents, result.paidCents, result.refundedCents, result.balanceCents, result.canPay, result.paymentState, result.paymentChoice, result.documentStatus, result.documentCount, result.serviceCompleted, result.canDownload]);
        if (nextContentKey === contentKey) return;
        const payment = document.getElementById('appointment-payment'); payment.hidden = recipientOnly; payment.className = 'appointment-section';
        const amounts = node('div', '', 'appointment-amounts');
        for (const [label, value] of [[management.total,result.totalCents],[management.received,result.paidCents-result.refundedCents],[management.balance,result.balanceCents]]) {
          const row = node('div'); row.append(node('span',label),node('strong',money(value))); amounts.append(row);
        }
        payment.replaceChildren(node('h2', management.payment), amounts);
        payment.append(node('p', result.balanceCents === 0 ? management.paid : result.serviceCompleted ? management.finalBalance : copy.quote, 'schedule-note'));
        if (result.paymentState === 'invoice_pending' && result.balanceCents > 0)
          payment.append(node('p', management.invoice, 'schedule-note'));
        if (['booker', 'primary'].includes(role) && result.balanceCents > 0) {
          for (const [choice, label] of result.serviceCompleted ? [['pay_now', copy.pay]] : [['pay_now', copy.pay], ['pay_later', copy.payLater]]) {
            const button = node('button', label, 'schedule-button' + (choice === 'pay_later' ? ' secondary' : ''));
            button.disabled = choice === 'pay_now' && !result.canPay;
            button.addEventListener('click', async () => { button.disabled = true; paymentBusy = true; try { const response = await request('/payment', { ...auth, choice });
              if (response.checkoutUrl) { const url = new URL(response.checkoutUrl); if (!['https://checkout.stripe.com', 'https://invoice.stripe.com'].includes(url.origin) || url.username || url.password) throw Error('unsafe_checkout'); location.assign(url.href); }
              else { status.textContent = management.payLaterSaved; button.disabled = false; button.blur?.(); paymentBusy = false; contentKey = ''; refresh(); }
            } catch { status.textContent = management.paymentError; button.disabled = false; }
            finally { paymentBusy = false; } }); payment.append(button);
          }
          if (!result.serviceCompleted) payment.append(node('p', management.refund, 'schedule-note'));
        }
        const docs = document.getElementById('appointment-documents'); docs.hidden = result.serviceCompleted || recipientOnly; docs.className = 'appointment-section'; docs.replaceChildren(node('h2', management.documents));
        docs.append(node('p', result.documentStatus === 'received' ? management.receivedDocs : management.needsDocs));
        if (['booker', 'primary'].includes(role) && !result.serviceCompleted) {
          const file = node('input'); file.type = 'file'; file.multiple = true; file.accept = '.pdf,.doc,.docx,.jpg,.jpeg,.png'; file.setAttribute('aria-label', copy.upload);
          const button = node('button', copy.upload, 'schedule-button secondary');
          button.addEventListener('click', async () => { button.disabled = true; uploadBusy = true; try { for (const selected of file.files) {
            if (selected.size > 5000000) throw Error('unsupported_document'); const form = new FormData(); form.append('id', id); form.append('access', access); form.append('file', selected); await request('/documents', form);
          } file.value = ''; button.disabled = false; button.blur?.(); uploadBusy = false; contentKey = ''; refresh(); } catch { status.textContent = copy.error; button.disabled = false; }
          finally { uploadBusy = false; } }); docs.append(file, node('p',management.uploadHelp,'schedule-note'), button);
        }
        contentKey = nextContentKey;
      } catch { status.textContent = appointmentCopy.unavailable; nextRefreshAt = Date.now() + 15000; }
      finally { refreshing = false; }
    }
    function tick() {
      if (document.visibilityState !== 'visible') return;
      if (latest) renderJoinPanel(latest);
      if (Date.now() >= nextRefreshAt) refresh();
    }
    refresh();
    setInterval(tick, 1000);
    document.addEventListener?.('visibilitychange', () => { if (document.visibilityState === 'visible') { nextRefreshAt = 0; tick(); } });
    window.addEventListener?.('focus', () => { nextRefreshAt = 0; tick(); });
  }
})();

