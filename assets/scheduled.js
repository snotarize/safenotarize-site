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
    change: 'Chanje lè a', pay: 'Peye kounye a', payLater: 'Peye pita', join: 'Antre nan sesyon an',
    lost: 'Yon lòt moun pran lè sa a. Chwazi yon lòt; enfòmasyon ak dokiman ou yo rete sou paj la.',
    quote: 'Nenpòt peman davans ap retire nan total final la. Ou ka peye pandan oswa apre sesyon an.',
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
    change: 'Changer l’heure', pay: 'Payer maintenant', payLater: 'Payer plus tard', join: 'Rejoindre la séance',
    lost: 'Ce créneau a été pris. Choisissez-en un autre; vos renseignements et fichiers restent sur cette page.',
    quote: 'Tout paiement anticipé sera déduit du total final. Vous pouvez payer pendant ou après la séance.',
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
    change: 'Change time', pay: 'Pay now', payLater: 'Pay later', join: 'Join your session',
    lost: 'That time was just taken. Choose another time; your details and files remain on this page.',
    quote: 'Any prepayment is credited toward your final total. You can pay during or after the session.',
    instructions: 'Join 10 minutes early from your confirmation email. Each signer uses their own link and photo ID.',
    joinWaiting: 'Keep this page or your confirmation email to join at your scheduled time.',
    joinLate: 'Having trouble joining? Call us for help or to reschedule.', call: 'Call SafeNotarize',
    empty: 'No available times this week.', error: 'We couldn’t finish. Your details remain on this page. Try again or call us.'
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
    let attempts = 0, refreshing = false, paymentBusy = false, uploadBusy = false;
    async function refresh() {
      if (refreshing || paymentBusy || uploadBusy) return;
      refreshing = true;
      try {
        const result = await request('/status', auth);
        const details = document.getElementById('appointment-details'); details.hidden = false;
        details.replaceChildren(node('p', result.startTime ? format(result.startTime, result.timeZone) + ' (' + result.timeZone + ')' : copy.pending, 'schedule-summary'));
        document.getElementById('appointment-title').textContent = result.serviceCompleted ? 'Notarization completed' : result.confirmed ? copy.confirmed : result.state === 'canceled' ? 'Appointment canceled' : copy.pending;
        status.textContent = result.confirmed ? '' : result.state === 'canceled' ? 'Contact SafeNotarize about any unused prepayment.' : copy.pending;
        if (!result.confirmed) { if (!['canceled', 'draft'].includes(result.state) && attempts++ < 12) setTimeout(refresh, 10000); return; }
        const draft = read(draftKey); if (draft?.id === id) sessionStorage.removeItem(draftKey);
        if (!result.serviceCompleted) details.append(node('p', copy.instructions));
        const sessionLink = safeSessionLink(result.joinUrl);
        if (sessionLink && !result.serviceCompleted) {
          const join = node('a', copy.join, 'schedule-button'); join.href = sessionLink;
          join.rel = 'noopener noreferrer'; join.referrerPolicy = 'no-referrer'; details.append(join);
        } else if (!result.serviceCompleted) {
          const late = Number.isFinite(Date.parse(result.startTime)) && Date.now() >= Date.parse(result.startTime);
          details.append(node('p', late ? copy.joinLate : copy.joinWaiting, 'schedule-note'));
          if (late) { const call = node('a', copy.call, 'schedule-button'); call.href = 'tel:+14074942083'; details.append(call); }
        }
        for (const [name, url] of [['Reschedule', result.rescheduleUrl], ['Cancel appointment', result.cancelUrl]]) if (url) { const link = node('a', name, 'schedule-button secondary'); link.href = url; details.append(link); }
        const payment = document.getElementById('appointment-payment'); payment.hidden = false;
        payment.replaceChildren(node('h2', 'Payment'), node('p', `Total: ${money(result.totalCents)} · Received: ${money(result.paidCents - result.refundedCents)} · Balance: ${money(result.balanceCents)}`), node('p', copy.quote, 'schedule-note'));
        if (result.paymentState === 'invoice_pending' && result.balanceCents > 0)
          payment.append(node('p', 'Your final price is confirmed. SafeNotarize will send an invoice for the remaining balance.', 'schedule-note'));
        if (['booker', 'primary'].includes(role) && result.balanceCents > 0) {
          for (const [choice, label] of [['pay_now', copy.pay], ['pay_later', copy.payLater]]) {
            const button = node('button', label, 'schedule-button' + (choice === 'pay_later' ? ' secondary' : ''));
            button.disabled = choice === 'pay_now' && !result.canPay;
            button.addEventListener('click', async () => { button.disabled = true; paymentBusy = true; try { const response = await request('/payment', { ...auth, choice });
              if (response.checkoutUrl) { const url = new URL(response.checkoutUrl); if (!['https://checkout.stripe.com', 'https://invoice.stripe.com'].includes(url.origin) || url.username || url.password) throw Error('unsafe_checkout'); location.assign(url.href); }
              else { status.textContent = copy.payLater; paymentBusy = false; refresh(); }
            } catch { status.textContent = 'Your appointment is still confirmed. Payment was not completed. You can pay later.'; button.disabled = false; }
            finally { paymentBusy = false; } }); payment.append(button);
          }
          payment.append(node('p', 'Unused prepayments are reviewed for refund if the appointment is canceled. No new cancellation fee applies.', 'schedule-note'));
        }
        const docs = document.getElementById('appointment-documents'); docs.hidden = false; docs.replaceChildren(node('h2', 'Documents'));
        docs.append(node('p', result.documentStatus === 'received' ? 'Your document has been received.' : 'Your document is still needed. Upload it before your appointment.'));
        if (['booker', 'primary'].includes(role) && !result.serviceCompleted) {
          const file = node('input'); file.type = 'file'; file.multiple = true; file.accept = '.pdf,.doc,.docx,.jpg,.jpeg,.png'; file.setAttribute('aria-label', copy.upload);
          const button = node('button', copy.upload, 'schedule-button secondary');
          button.addEventListener('click', async () => { button.disabled = true; uploadBusy = true; try { for (const selected of file.files) {
            if (selected.size > 5000000) throw Error('unsupported_document'); const form = new FormData(); form.append('id', id); form.append('access', access); form.append('file', selected); await request('/documents', form);
          } uploadBusy = false; refresh(); } catch { status.textContent = copy.error; button.disabled = false; }
          finally { uploadBusy = false; } }); docs.append(file, button);
        }
        if (result.canDownload) {
          const files = (await request('/delivery/list', auth)).documents;
          for (const file of files) { const button = node('button', 'Download ' + file.filename, 'schedule-button'); button.addEventListener('click', async () => {
            button.disabled = true; try { const blob = await request('/delivery/file', { ...auth, documentId: file.id }, { binary: true });
              const url = URL.createObjectURL(blob), link = node('a'); link.href = url; link.download = file.filename; document.body.append(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 10000);
            } catch { status.textContent = copy.error; } finally { button.disabled = false; }
          }); docs.append(button); }
        }
      } catch { status.textContent = copy.error; }
      finally { refreshing = false; }
    }
    refresh();
    setInterval(() => {
      const choosingFile = [...document.querySelectorAll('#appointment-documents input[type="file"]')].some(input => input.files.length > 0);
      if (document.visibilityState === 'visible' && !choosingFile) refresh();
    }, 60000);
  }
})();
