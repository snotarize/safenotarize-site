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
    const portal = window.SafeNotarizePortal;
    const status = document.getElementById('schedule-status');
    const invalid = () => {
      status.textContent = 'Open the secure booking link in your confirmation email.';
      portal?.showEntry(!!id || fragment.has('resume'));
    };
    // A link supplied on this visit always supersedes remembered access for this booking.
    const access = fragment.has('resume') ? fragment.get('resume') : read(accessKey(id));
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    if (!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(id || '') ||
        params.getAll('booking').length !== 1 || !access || typeof access !== 'string') return invalid();
    const role = /^[a-f0-9]{64}$/.test(access) ? 'booker' : access.split('.')[1];
    if (!/^(booker|primary|d[01]|s[123])$/.test(role || '')) return invalid();
    const auth = { id, access };
    if (fragment.has('resume')) {
      try { save(accessKey(id), access); } catch { /* Keep the personal link usable in memory. */ }
    }
    const mayManage = ['booker', 'primary'].includes(role), recipientOnly = /^d[01]$/.test(role);
    const joinEarly = 15 * 60_000, joinDuration = 2 * 60 * 60_000;
    let attempts = 0, refreshing = false, paymentBusy = false, uploadBusy = false, revoked = false;
    let latest = null, panel = null, countdown = null, panelKey = '', detailsKey = '', deliveryKey = '', nextRefreshAt = 0;
    let paymentKey = '', documentKey = '', laterSaved = false, uploadNote = '';
    const details = document.getElementById('appointment-details'), payment = document.getElementById('appointment-payment');
    const docs = document.getElementById('appointment-documents'), refreshButton = document.getElementById('portal-refresh');
    const t = (en, ht, fr) => (locale === 'ht' ? ht : locale === 'fr' ? fr : en);
    const dateLocale = locale === 'fr' ? 'fr-FR' : 'en-US';
    const text = {
      video:t('Video session','Sesyon videyo','Séance vidéo'),
      id:t('Have your photo ID ready. Join 10 minutes early for verification.',
        'Prepare pyès idantite w ak foto. Antre 10 minit bonè pou verifikasyon an.',
        'Préparez votre pièce d’identité avec photo. Connectez-vous 10 minutes à l’avance.'),
      stay:t('Your video call opens in a new tab. Keep this tab open for payment.',
        'Apèl videyo a ap ouvri nan yon lòt onglet. Kenbe paj sa a ouvè pou peman an.',
        'La vidéo s’ouvre dans un autre onglet. Gardez cette page ouverte pour le paiement.'),
      auto:t('The join button will appear here when the notary is ready.',
        'Bouton pou antre a ap parèt isit la lè notè a pare.',
        'Le bouton pour rejoindre la séance apparaîtra ici dès que le notaire sera prêt.'),
      estimate:t('Estimate','Estimasyon','Estimation'),
      invoice:t('Pay invoice','Peye fakti a','Payer la facture'),
      pending:t('Your notary is confirming the invoice. This page updates automatically.',
        'Notè a ap konfime fakti a. Paj la ap mete ajou poukont li.',
        'Le notaire confirme la facture. Cette page se met à jour automatiquement.'),
      check:t('We’re checking the balance. Refresh before trying to pay.',
        'N ap verifye balans lan. Rafrechi paj la anvan ou eseye peye.',
        'Vérification du solde en cours. Actualisez la page avant de payer.'),
      mustPay:t('Please pay the balance before the notary signs or stamps your document.',
        'Peye balans lan anvan notè a siyen oswa mete so sou dokiman an.',
        'Réglez le solde avant la signature ou le sceau du notaire.'),
      paid:t('Payment received','Peman resevwa','Paiement reçu'),
      prepaid:t('Prepayment received. Your notary will confirm the final total.',
        'Nou resevwa peman davans ou. Notè a ap konfime total la.',
        'Avance reçue. Le notaire confirmera le montant final.'),
      adding:t('Uploading…','N ap voye fichye yo…','Envoi en cours…'),
      add:t('Add documents','Ajoute dokiman','Ajouter des documents'),
      received:t('Files received','Fichye nou resevwa','Fichiers reçus'),
      failed:t('Check the file types, sizes and number received before retrying.',
        'Verifye kalite, gwosè ak kantite fichye nou resevwa anvan ou eseye ankò.',
        'Vérifiez les formats, la taille et le nombre de fichiers reçus avant de réessayer.'),
      uploaded:t('Upload complete.','Nou resevwa dokiman yo.','Envoi terminé.'),
      canceled:t('Contact SafeNotarize about any unused prepayment.',
        'Kontakte SafeNotarize pou nenpòt peman davans ou pa itilize.',
        'Contactez SafeNotarize au sujet de toute avance non utilisée.'),
      refreshing:t('Checking payment…','N ap verifye peman an…','Vérification du paiement…'),
      retry:t('Try again','Eseye ankò','Réessayer'),
      awaiting:t('The authorized recipient will be able to download the final PDF here after verification.',
        'Apre verifikasyon an, moun ki gen otorizasyon an ap kapab telechaje PDF final la isit la.',
        'Après vérification, le destinataire autorisé pourra télécharger le PDF final ici.')
    };
    function sectionTitle(icon, label) {
      const h = node('h2'), mark = node('i', '', 'mark ' + icon);
      mark.setAttribute('aria-hidden','true'); h.append(mark, node('span',label)); return h;
    }
    function action(label, className, handler) {
      const button = node('button', label, className);
      button.type = 'button'; button.addEventListener('click', handler); return button;
    }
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
    function safeCalendarLink(value, action = 'reschedulings') {
      try {
        const url = new URL(value);
        return url.protocol === 'https:' && url.hostname === 'calendly.com' && !url.username && !url.password && !url.port &&
          url.pathname.startsWith('/' + action + '/') && /^\/[a-z]+\/[a-zA-Z0-9_-]+\/?$/.test(url.pathname) ? url.href : null;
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
      if (url) {
        const change = appointmentLink(management.reschedule, url, 'schedule-button appointment-reschedule secondary');
        change.target = '_blank'; return change;
      }
      if (!mayManage) return appointmentLink(management.contactReschedule, 'tel:+14074942083', 'schedule-button appointment-reschedule' + (primary ? '' : ' secondary'));
      const mail = 'mailto:info@safenotarize.com?subject=' + encodeURIComponent(management.requestSubject) +
        '&body=' + encodeURIComponent(management.requestBody + ' ' + id + '\n\n' + management.preferred + ' ');
      return appointmentLink(management.requestReschedule, mail, 'schedule-button appointment-reschedule' + (primary ? '' : ' secondary'));
    }
    function renderJoinPanel(result) {
      if (!panel) return;
      const { phase, link } = joinState(result), start = Date.parse(result.startTime);
      const key = JSON.stringify([phase, link, start, result.timeZone, Date.now() >= start, result.rescheduleUrl, result.cancelUrl]);
      if (panelKey !== key) {
        panelKey = key; countdown = null; panel.hidden = phase === 'none';
        panel.className = 'appointment-join-panel phase-' + phase + (phase === 'ready' ? ' is-ready' : '');
        panel.replaceChildren();
        if (phase === 'none') return;
        const body = node('div', '', 'join-copy'), actions = node('div', '', 'join-actions');
        const add = (message, cls = 'appointment-join-note') => body.append(node('p', message, cls));
        const state = message => {
          const p = node('p', message, 'appointment-join-state');
          p.setAttribute('role','status'); body.append(p);
        };
        if (phase === 'booker') {
          body.append(sectionTitle('calendar',appointmentCopy.booker));
          add(appointmentCopy.bookerNote);
        } else if (phase === 'ready') {
          body.append(sectionTitle('video',text.video));
          state(appointmentCopy.ready);
          const join = appointmentLink(copy.join, link, 'schedule-button appointment-join-cta');
          join.target = '_blank'; actions.append(join);
          add(text.stay);
          add(t('Have your photo ID ready.', 'Prepare pyès idantite w ak foto.', 'Préparez votre pièce d’identité avec photo.'));
        } else if (phase === 'expired') {
          body.append(sectionTitle('calendar',management.missed));
          state(appointmentCopy.expired);
          add(mayManage ? management.missedNote : management.contactBooker);
          actions.append(rescheduleAction(result, true));
        } else {
          body.append(sectionTitle('video',text.video));
          if (phase === 'early') {
            state(appointmentCopy.openAt + ' ' + openingTime(result));
            countdown = node('p', '', 'appointment-countdown'); countdown.setAttribute('role', 'timer');
            countdown.setAttribute('aria-live','off'); body.append(countdown);
          } else {
            state(appointmentCopy.opening);
            if (Date.now() >= start) add(appointmentCopy.late);
          }
          add(text.auto + ' ' + text.id);
          const check = action(appointmentCopy.check, 'schedule-button secondary appointment-check', async () => {
            check.disabled = true; check.textContent = appointmentCopy.checking;
            try { await refresh(); } finally { check.disabled = false; check.textContent = appointmentCopy.check; }
          });
          actions.append(check);
        }
        if (phase !== 'booker' && Number.isFinite(start)) {
          add(management.window + ' · ' + openingTime(result) + ' – ' + openingTime(result,joinDuration),'appointment-window');
        }
        if (phase !== 'expired' && mayManage) actions.append(rescheduleAction(result));
        const cancel = safeCalendarLink(result.cancelUrl,'cancellations');
        if (role === 'booker' && cancel && Date.now() < start) {
          const cancelLink = appointmentLink(management.cancel, cancel, 'appointment-cancel');
          cancelLink.target = '_blank'; actions.append(cancelLink);
        }
        if (phase !== 'ready' && !result.canJoinAsSigner && role === 'booker') {
          actions.append(appointmentLink(appointmentCopy.help, 'tel:+14074942083','appointment-join-help'));
        }
        panel.append(body,actions);
      }
      if (countdown) {
        const value = appointmentCopy.opensIn + ' ' + countdownText(start - joinEarly - Date.now());
        if (countdown.textContent !== value) countdown.textContent = value;
      }
    }
    function updateDetails(result) {
      const key = JSON.stringify([result.startTime,result.timeZone,result.confirmed,result.state,result.serviceCompleted]);
      if (key !== detailsKey) {
        detailsKey = key; panelKey = ''; countdown = null;
        const when = new Date(result.startTime), zone = validZone(result.timeZone);
        const summary = node('div','','schedule-summary');
        if (Number.isFinite(+when) && result.startTime) {
          const fmt = options => new Intl.DateTimeFormat(dateLocale, {timeZone:zone,...options}).format(when);
          const calendar = node('div','','calendar-tile');
          calendar.setAttribute('aria-hidden','true');
          let month = fmt({month:'short'}), date = fmt({dateStyle:'full'});
          if (locale === 'ht') {
            const days = ['dimanch','lendi','madi','mèkredi','jedi','vandredi','samdi'];
            const months = ['janvye','fevriye','mas','avril','me','jen','jiyè','out','septanm','oktòb','novanm','desanm'];
            const day = days[['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(fmt({weekday:'short'}))];
            const full = months[Number(fmt({month:'numeric'}))-1];
            date = [day,fmt({day:'numeric'}),full,fmt({year:'numeric'})].join(' ');
            month = full.slice(0,3);
          }
          calendar.append(node('span',month.replace('.','')),node('strong',fmt({day:'numeric'})));
          const lines = node('div','','date-lines');
          const time = node('time',fmt({hour:'numeric',minute:'2-digit',timeZoneName:'short'}));
          time.dateTime = when.toISOString();
          lines.append(node('p',date),time);
          summary.append(calendar,lines);
          if (result.confirmed) {
            const badge = node('span',result.serviceCompleted ? management.completed : copy.confirmed,'status-chip');
            summary.append(badge);
          }
        } else summary.hidden = true;
        panel = node('div','','appointment-join-panel'); panel.hidden = true;
        details.replaceChildren(summary,panel);
        details.hidden = summary.hidden && !result.confirmed;
      }
      renderJoinPanel(result);
    }
    function refreshDelay(result) {
      const start = Date.parse(result?.startTime), now = Date.now(), opening = start - joinEarly;
      if (!result?.confirmed && !['canceled','draft'].includes(result?.state)) return 10000;
      if (!result?.confirmed || !Number.isFinite(start)) return 60000;
      if (result.serviceCompleted) return result.canDownload ? 60000 : 30000;
      if (now < opening) return Math.max(1000, Math.min(60000, opening - now));
      // During the call, watch for the issued invoice and settlement, even after joining.
      return now <= start + joinDuration ? 15000 : 60000;
    }
    async function updateDelivery(result) {
      const delivery = document.getElementById('appointment-delivery');
      const visible = result.confirmed && (result.serviceCompleted || recipientOnly);
      delivery.hidden = !visible;
      if (!visible) { deliveryKey = ''; delivery.replaceChildren(); return; }
      const downloadable = result.serviceCompleted === true && result.canDownload === true && result.balanceCents === 0;
      const next = JSON.stringify([result.serviceCompleted, downloadable, result.balanceCents, role]);
      if (deliveryKey === next) return;
      delivery.className = 'appointment-section appointment-delivery' + (downloadable ? ' is-ready' : '');
      delivery.replaceChildren(sectionTitle('seal', management.delivery));
      if (!downloadable) {
        delivery.append(node('p', !result.serviceCompleted ? management.recipientBefore : result.balanceCents > 0 ? management.awaitingPayment : management.recipient, 'schedule-note'));
        deliveryKey = next; return;
      }
      try {
        const files = (await request('/delivery/list', auth)).documents;
        if (!Array.isArray(files) || !files.length || files.some(f => !f?.id || !f.filename)) {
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
              if (blob.type !== 'application/pdf' || !blob.size || await blob.slice(0,5).text() !== '%PDF-') throw Error('invalid_file');
              const url = URL.createObjectURL(blob), link = node('a'); link.href = url; link.download = file.filename.replace(/[\\/\u0000-\u001f]/g, '_');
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
    function renderPayment(result) {
      if (!mayManage || !result.confirmed) {
        document.getElementById('invoice-alert')?.replaceChildren();
        payment.hidden = true; payment.replaceChildren(); paymentKey = ''; return;
      }
      const {totalCents:total, paidCents:gross, refundedCents:refund, balanceCents:due, canPay, paymentState:state} = result;
      const key = JSON.stringify([total,gross,refund,due,canPay,state,result.paymentChoice,result.serviceCompleted,laterSaved]);
      if (key === paymentKey) return;
      paymentKey = key;
      document.getElementById('invoice-alert')?.replaceChildren();
      const final = !!state || result.serviceCompleted, invoice = state === 'invoice_open';
      const valid = [total,gross,refund,due].every(n=>Number.isSafeInteger(n) && n >= 0) &&
        refund <= gross && due === Math.max(0, total - (gross - refund));
      payment.hidden = false; payment.className = 'appointment-section';
      payment.replaceChildren(sectionTitle('card',management.payment));
      const notice = node('p','','schedule-note'); notice.setAttribute('role','status');
      if (!valid) { notice.textContent = text.check; payment.append(notice); return; }
      const amounts = node('div','','appointment-amounts');
      for (const [label,value] of [[final ? management.total : text.estimate,total],[management.received,gross-refund],[management.balance,due]]) {
        const row = node('div'); row.append(node('span',label),node('strong',money(value))); amounts.append(row);
      }
      payment.append(amounts);
      if (!due) {
        notice.className = 'notice success';
        notice.textContent = final ? text.paid : text.prepaid;
        payment.append(notice); return;
      }
      // A sent invoice and a prepayment must never be offered together.
      if (state === 'invoice_pending' || canPay !== true || (state && !invoice)) {
        notice.textContent = final ? text.pending : management.invoice;
        payment.append(notice); return;
      }
      if (invoice && !result.serviceCompleted) {
        const jump = action(t('View invoice','Gade fakti a','Voir la facture') + ' · ' + money(due),'invoice-shortcut',()=>{
          payment.scrollIntoView({block:'center'});
          payment.querySelector('button')?.focus({preventScroll:true});
        });
        document.getElementById('invoice-alert')?.replaceChildren(jump);
      }
      const payNote = invoice ? text.mustPay : result.serviceCompleted ? management.finalBalance : copy.quote;
      notice.textContent = laterSaved && !final ? management.payLaterSaved + ' ' + text.mustPay : payNote;
      const controls = node('div','','pay-actions'), buttons = [];
      const choices = [['pay_now', invoice ? text.invoice + ' · ' + money(due) : copy.pay]];
      if (!final && !laterSaved) choices.push(['pay_later', copy.payLater]);
      for (const [choice,label] of choices) {
        const button = action(label,'schedule-button' + (choice === 'pay_later' ? ' secondary' : ''),async () => {
          if (paymentBusy || revoked || paymentKey !== key) return;
          if (refreshing || uploadBusy) {
            notice.textContent = t('Updating your booking. Try again in a moment.', 'N ap mete randevou ou ajou. Eseye ankò talè.', 'Mise à jour en cours. Réessayez dans un instant.');
            return;
          }
          paymentBusy = true; buttons.forEach(b=>{ b.disabled = true; });
          notice.textContent = text.refreshing;
          let navigating = false;
          try {
            const response = await request('/payment', { ...auth, choice });
            if (response.id && response.id !== id) throw Error('invalid_booking');
            if (choice === 'pay_now' && response.checkoutUrl) {
              const url = new URL(response.checkoutUrl);
              if (!['https://checkout.stripe.com','https://invoice.stripe.com'].includes(url.origin) ||
                  url.username || url.password || (invoice && url.hostname !== 'invoice.stripe.com')) throw Error('unsafe_checkout');
              location.assign(url.href); navigating = true;
            } else if (choice === 'pay_later') {
              laterSaved = true; notice.textContent = management.payLaterSaved; paymentKey = '';
            } else {
              // The service can return a settled balance without a checkout URL.
              notice.textContent = text.check; paymentKey = '';
            }
          } catch {
            notice.textContent = management.paymentError; nextRefreshAt = Date.now() + 3000;
          } finally {
            if (!navigating) {
              paymentBusy = false; buttons.forEach(b=>{ b.disabled = false; });
              if (!paymentKey) await refresh();
            }
          }
        });
        buttons.push(button); controls.append(button);
      }
      payment.append(controls,notice);
      if (!final) {
        const policy = node('details','','policy');
        policy.append(node('summary',t('Prepayments','Peman davans','Paiements anticipés')),node('p',management.refund));
        payment.append(policy);
      }
    }
    function renderDocuments(result) {
      if (!mayManage || !result.confirmed || result.serviceCompleted) {
        docs.hidden = true; docs.replaceChildren(); documentKey = ''; return;
      }
      const key = JSON.stringify([result.documentStatus,result.documentCount,result.serviceCompleted,uploadNote]);
      // Polling should refresh the invoice and call, even if a file is selected.
      if (documentKey === key || (documentKey && [...document.querySelectorAll('#appointment-documents input[type="file"]')].some(el=>el.files?.length))) {
        docs.hidden = false; return;
      }
      documentKey = key;
      docs.hidden = false; docs.className = 'appointment-section';
      docs.replaceChildren(sectionTitle('file',t('Your documents','Dokiman ou yo','Vos documents')));
      const received = result.documentStatus === 'received', count = result.documentCount || 0;
      const receipt = received ? (count > 1 ? text.received + ' · ' + count : management.receivedDocs) : management.needsDocs;
      docs.append(node('p',receipt,received ? 'notice success' : 'schedule-note'));
      const note = node('p',uploadNote,'schedule-note'); note.setAttribute('role','status');
      docs.append(note);
      if (count < 5) {
        const form = node('details','','upload-form');
        form.open = !received;
        const file = node('input'); file.type = 'file'; file.multiple = true; file.accept = '.pdf,.doc,.docx,.jpg,.jpeg,.png';
        file.setAttribute('aria-label', copy.upload);
        const picked = node('ul','','selections');
        const upload = action(copy.upload,'schedule-button secondary',async () => {
          if (uploadBusy || revoked || documentKey !== key || !file.files.length) return;
          if (refreshing || paymentBusy) {
            note.textContent = t('Updating your booking. Try again in a moment.', 'N ap mete randevou ou ajou. Eseye ankò talè.', 'Mise à jour en cours. Réessayez dans un instant.');
            return;
          }
          const entries = [...file.files];
          if (entries.length + count > 5 || entries.some(item=>!item.size || item.size > 5000000 || !/\.(pdf|docx?|jpe?g|png)$/i.test(item.name))) {
            note.textContent = text.failed; return;
          }
          uploadBusy = true; file.disabled = upload.disabled = true;
          try {
            for (const [i,item] of entries.entries()) {
              note.textContent = text.adding + ' ' + (i+1) + '/' + entries.length;
              const payload = new FormData(); payload.append('id',id); payload.append('access',access); payload.append('file',item);
              await request('/documents',payload);
            }
            uploadNote = text.uploaded;
          } catch { uploadNote = text.failed; }
          finally {
            file.value = ''; uploadBusy = false; documentKey = '';
            file.disabled = false; note.textContent = uploadNote; await refresh();
          }
        });
        upload.disabled = true;
        file.addEventListener('change', () => {
          const files = Array.from(file.files || []);
          upload.disabled = !files.length;
          note.textContent = '';
          picked.replaceChildren(...files.map(f=>node('li',f.name)));
        });
        form.append(node('summary',text.add),file,picked,node('p',copy.files,'schedule-note'),upload);
        docs.append(form);
      }
      docs.append(node('p',text.awaiting,'bottom-note'));
    }
    function clearActions() {
      latest = null; panel = null; countdown = null;
      detailsKey = panelKey = paymentKey = documentKey = deliveryKey = '';
      for (const section of [details,payment,docs,document.getElementById('appointment-delivery')]) {
        section.hidden = true; section.replaceChildren();
      }
    }
    async function refresh() {
      if (refreshing || paymentBusy || uploadBusy || revoked) return;
      refreshing = true;
      if (refreshButton) refreshButton.disabled = true;
      payment.setAttribute('aria-busy','true');
      docs.setAttribute('aria-busy','true');
      try {
        const result = await request('/status', auth);
        if (result.id !== id) throw Error('invalid_access');
        if (typeof result.confirmed !== 'boolean') throw Error('booking_unavailable');
        latest = result; nextRefreshAt = Date.now() + refreshDelay(result);
        const canceled = result.state === 'canceled';
        if (canceled) result.confirmed = false;
        document.getElementById('appointment-title').textContent = canceled ? management.canceled :
          !result.confirmed ? t('Checking your appointment','N ap verifye randevou ou','Vérification de votre rendez-vous') :
          result.serviceCompleted || recipientOnly ? t('Your session','Sesyon ou','Votre séance') : t('Your appointment','Randevou ou','Votre rendez-vous');
        status.textContent = result.confirmed ? '' : canceled ? text.canceled : copy.pending;
        updateDetails(result);
        renderPayment(result);
        renderDocuments(result);
        await updateDelivery(result);
        if (!result.confirmed) {
          if (canceled || result.state === 'draft' || attempts++ >= 12) nextRefreshAt = Date.now() + 60000;
        } else if (read(draftKey)?.id === id) {
          try { sessionStorage.removeItem(draftKey); } catch {}
        }
      } catch (error) {
        document.getElementById('invoice-alert')?.replaceChildren();
        if (error.message === 'invalid_access' || error.message === 'booking_not_found') {
          revoked = true; clearActions(); invalid(); return;
        }
        // Remove stale links on an unavailable service. Keep any pending file selection for recovery.
        latest = null; panel = null; panelKey = detailsKey = paymentKey = deliveryKey = '';
        for (const section of [details,payment,document.getElementById('appointment-delivery')]) {
          section.hidden = true; section.replaceChildren();
        }
        docs.hidden = true;
        status.textContent = appointmentCopy.unavailable; nextRefreshAt = Date.now() + 15000;
        if (!config?.endpoint) status.append(action(text.retry,'schedule-button secondary',()=>location.reload()));
      } finally {
        refreshing = false;
        if (refreshButton) refreshButton.disabled = false;
        payment.setAttribute('aria-busy','false');
        docs.setAttribute('aria-busy','false');
      }
    }
    function tick() {
      if (revoked || document.visibilityState !== 'visible') return;
      if (latest) renderJoinPanel(latest);
      if (Date.now() >= nextRefreshAt) refresh();
    }
    portal?.showRole(role,refresh);
    refresh();
    setInterval(tick,1000);
    document.addEventListener?.('visibilitychange',()=>{ if (document.visibilityState === 'visible') { nextRefreshAt = 0; tick(); } });
    window.addEventListener?.('focus',()=>{ nextRefreshAt = 0; tick(); });
  }
})();
