(() => {
  'use strict';

  const config = window.SN_PREMIUM;
  const params = new URLSearchParams(location.search);
  const selectedService = params.get('service');
  const ht = document.documentElement.lang === 'ht' ||
    (/^\/premium(?:\.html)?$/.test(location.pathname) && params.get('lang') === 'ht');
  const fr = params.get('lang') === 'fr';
  const startPath = ht ? '/start-ht.html' : fr ? '/start-fr.html' : '/start.html';
  const bookPath = ht ? '/book-ht.html' : '/book.html';
  const documentSource = (params.get('document_source') || '').trim().toLowerCase();
  const generated = ['library', 'generated', 'template'].includes(documentSource);
  const requestedType = (params.get('document_type') || '').trim().toLowerCase();
  const documentType = /^[a-z0-9-]{1,64}$/.test(requestedType) ? requestedType : '';
  const testPricing = { base: 3000, additionalSigner: 1000, additionalStamp: 1000, witness: 1500 };
  const dollars = cents => '$' + (cents / 100);

  function settings() {
    if (config?.enabled !== true || !Array.isArray(config.allowedOrigins) ||
        !config.allowedOrigins.includes(location.origin)) return null;
    const mode = config.mode ?? 'test';
    if (mode !== 'test' && mode !== 'live') return null;
    const keyPattern = mode === 'live' ? /^pk_live_[a-zA-Z0-9]+$/ : /^pk_test_[a-zA-Z0-9]+$/;
    if (!keyPattern.test(config.stripePublishableKey || '') || !config.turnstileSiteKey) return null;
    try {
      const endpoint = new URL(config.endpoint);
      if (endpoint.protocol !== 'https:' || endpoint.username || endpoint.password || endpoint.port ||
          endpoint.pathname.replace(/\/$/, '') !== '/phase-c' || endpoint.search || endpoint.hash) return null;
      const premiumHost = 'https://safenotarize-phase-c-premium-production.karlberryj.workers.dev';
      if (mode === 'live' && (endpoint.origin !== premiumHost ||
          !['https://www.safenotarize.com', 'https://safenotarize.com', premiumHost].includes(location.origin))) return null;
      const pricing = mode === 'live' ? config.pricing : testPricing;
      if (mode === 'live' && (!pricing ||
          !['base', 'notarization', 'additionalSigner', 'additionalStamp', 'witness']
            .every(key => Number.isSafeInteger(pricing[key]) && pricing[key] > 0) ||
          !Number.isSafeInteger(pricing.service) || pricing.service < 0 ||
          pricing.base !== pricing.notarization + pricing.service)) return null;
      return { ...config, mode, pricing, endpoint: endpoint.origin + '/phase-c' };
    } catch {
      return null;
    }
  }

  function documentContext() {
    const handoff = window.SafeNotarizeDocumentHandoff;
    const pending = generated && documentType && handoff?.canBook({
      document_source: 'library',
      document_type: documentType
    }) ? handoff.pending() : null;
    return { source: generated ? 'library' : 'own', pending };
  }

  const relative = url => url.pathname + url.search + url.hash;
  const preparePath = new URL(startPath, location.origin);
  preparePath.searchParams.set('service', 'premium');
  const libraryPath = new URL(ht ? '/documents/library-ht.html' : '/documents/library.html', location.origin);
  libraryPath.searchParams.set('service', 'premium');
  const ownCheckout = new URL('/premium.html', location.origin);
  ownCheckout.searchParams.set('service', 'premium');
  ownCheckout.searchParams.set('document_source', 'own');
  if (ht || fr) ownCheckout.searchParams.set('lang', ht ? 'ht' : 'fr');
  if (documentType) {
    ownCheckout.searchParams.set('document_type', documentType);
    preparePath.searchParams.set('document_type', documentType);
  }
  const checkoutPath = new URL(ownCheckout);
  const backToDocumentOptions = selectedService === 'premium' && !generated;
  const backPath = backToDocumentOptions ? preparePath : new URL(generated ? bookPath : startPath, location.origin);
  if (generated) {
    checkoutPath.searchParams.set('document_source', 'library');
    checkoutPath.searchParams.set('document_type', documentType);
    backPath.searchParams.set('document_ready', '1');
    backPath.searchParams.set('document_source', 'library');
    backPath.searchParams.set('document_type', documentType);
  }
  for (const target of [preparePath, libraryPath, ownCheckout, checkoutPath, backPath]) {
    if (fr) target.searchParams.set('lang', 'fr');
    if (params.get('booking_type') === 'other') target.searchParams.set('booking_type', 'other');
  }
  window.SafeNotarizePremium = {
    settings, documentContext, backPath: relative(backPath), backToDocumentOptions, libraryPath: relative(libraryPath)
  };

  if (['premium', 'regular'].includes(selectedService) && /^\/documents\/library(?:-ht)?(?:\.html)?$/.test(location.pathname)) {
    for (const link of document.querySelectorAll('a[href*="create"]')) {
      const template = new URL(link.href);
      if (template.origin === location.origin &&
          /^\/documents\/(?:create(?:-ht)?\.html|create\/[a-z0-9-]+\.html)$/.test(template.pathname)) {
        template.searchParams.set('service', selectedService);
        link.href = relative(template);
      }
    }
  }

  const chooser = document.querySelector('[data-sn-service-choice]');
  if (!chooser) return;

  const bookingPage = /^\/book(?:-ht)?(?:\.html)?$/.test(location.pathname);
  const ready = ['1', 'yes'].includes((params.get('document_ready') || '').trim().toLowerCase());
  const pendingDocument = documentContext().pending;
  const hasDocument = !!pendingDocument || (bookingPage &&
    (ready || generated || documentSource === 'own'));
  if (hasDocument && selectedService === 'regular') return;

  const premium = settings();
  if (!premium || (premium.mode === 'live' && premium.acceptingOrders !== true)) return;

  const rates = premium.pricing;
  const isStartLanding = Boolean(document.querySelector('[data-sn-start-landing]'));
  const copy = ht ? {
    heading: 'Kilè ou bezwen yon notè sou entènèt?',
    from: 'Apati',
    standard: 'Pran randevou ak notè ou',
    standardDescription: 'Chwazi yon lè, ajoute dokiman ak detay ou, epi konfime randevou a. Sesyon entènasyonal apati $35.',
    standardIncluded: '1 siyatè, 2 so',
    standardAction: 'Chwazi yon lè',
    onDemand: 'Notarize kounye a',
    onDemandDescription: 'Rezo notè 24/7 pou siyatè nan tout 50 eta Etazini yo ak aletranje. Verifikasyon idantite ak kondisyon dokiman yo aplike. Lang yo depann de disponiblite. Yon rezèv tanporè sou kat la nesesè.',
    onDemandIncluded: '1 siyatè, 1 so',
    onDemandAction: isStartLanding ? 'Mande yon notè kounye a' : 'Chwazi sèvis sou demann',
    documentQuestion: 'Èske dokiman ou pare?',
    selectedService: 'Sèvis ou chwazi:',
    haveDocument: 'Wi, mwen gen dokiman mwen',
    bookNext: isStartLanding ? 'Kontinye nan notarizasyon' : 'Kontinye pou pran randevou',
    checkoutNext: 'Kontinye nan peman',
    needDocument: 'Mwen bezwen yon fòm oswa yon modèl',
    libraryNext: 'Louvri Bibliyotèk Dokiman an',
    prices: 'Gade pri sèvis anplis',
    addOn: 'Sèvis anplis',
    extraSigner: 'Siyatè anplis',
    extraStamp: 'So anplis',
    witness: 'Temwen',
    witnessNote: 'Pou sèvis estanda a, pri sa a aplike pou temwen SafeNotarize bay.'
  } : {
    heading: 'When do you need an online notary?',
    from: 'From',
    standard: 'Schedule your notary',
    standardDescription: 'Choose a time, upload your documents with your details, then confirm your appointment. International sessions from $35.',
    standardIncluded: '1 signer, 2 stamps',
    standardAction: 'Choose a time',
    onDemand: 'Notarize now',
    onDemandDescription: '24/7 notary network for signers in all 50 U.S. states and abroad. ID verification and document requirements apply. Language requests depend on availability. A temporary card hold is required.',
    onDemandIncluded: '1 signer, 1 stamp',
    onDemandAction: isStartLanding ? 'Request a notary now' : 'Choose On-Demand',
    documentQuestion: 'Is your document ready?',
    selectedService: 'Selected service:',
    haveDocument: 'Yes, I have my document',
    bookNext: isStartLanding ? 'Continue to notarization' : 'Continue to booking',
    checkoutNext: 'Continue to checkout',
    needDocument: 'I need a form or template',
    libraryNext: 'Open Document Library',
    prices: 'See add-on prices',
    addOn: 'Add-on',
    extraSigner: 'Extra signer',
    extraStamp: 'Extra stamp',
    witness: 'Witness',
    witnessNote: 'The Standard witness fee applies to witnesses SafeNotarize provides.'
  };

  const serviceButtons = [];

  function plan({name, description, price, included, action, service, href}) {
    const card = document.createElement('article');
    card.className = 'sn-service-card';
    card.setAttribute('data-sn-service', service);
    const heading = document.createElement(isStartLanding ? 'h3' : 'h2');
    heading.textContent = name;
    const summary = document.createElement('p');
    summary.className = 'sn-service-description';
    summary.textContent = description;

    const cost = document.createElement('div');
    cost.className = 'sn-service-cost';
    const amount = document.createElement('p');
    amount.className = 'sn-service-price';
    const priceText = document.createElement('strong');
    priceText.textContent = price;
    amount.append(copy.from + ' ', priceText);
    const allowance = document.createElement('p');
    allowance.className = 'sn-service-included';
    allowance.textContent = included;
    cost.append(amount, allowance);
    if (service === 'premium' && premium.quotedPricing === true) {
      const hours = document.createElement('p');
      hours.className = 'sn-service-rate';
      hours.textContent = ht ? '$25 pandan lè sèvis yo · $30 andeyò lè sa yo'
        : '$25 during business hours · $30 outside them';
      cost.append(hours);
    }

    const control = document.createElement(href ? 'a' : 'button');
    control.className = 'sn-service-action';
    control.addEventListener('click', () => window.SafeNotarizeOrderAttribution?.serviceSelected?.(service));
    if (href) {
      control.href = href;
      control.textContent = action;
    } else {
      control.type = 'button';
      control.setAttribute('aria-pressed', 'false');
      control.setAttribute('aria-expanded', 'false');
      control.setAttribute('aria-controls', 'sn-document-options');
      const check = document.createElement('span');
      check.className = 'sn-service-check';
      check.setAttribute('aria-hidden', 'true');
      check.textContent = '✓';
      control.append(check, action);
      serviceButtons.push({ service, card, control });
    }
    card.append(heading, summary, cost, control);
    return card;
  }

  function addOnPrices() {
    const details = document.createElement('details');
    details.className = 'sn-service-add-ons';
    const summary = document.createElement('summary');
    summary.textContent = copy.prices;
    const table = document.createElement('table');
    const head = document.createElement('thead');
    const headings = document.createElement('tr');
    for (const name of [copy.addOn, copy.standard, copy.onDemand]) {
      const cell = document.createElement('th');
      cell.scope = 'col';
      cell.textContent = name;
      headings.append(cell);
    }
    head.append(headings);

    const body = document.createElement('tbody');
    for (const [name, standardPrice, onDemandPrice] of [
      [copy.extraSigner, '$10', rates.additionalSigner],
      [copy.extraStamp, '$5', rates.additionalStamp],
      [copy.witness, '$15', rates.witness]
    ]) {
      const row = document.createElement('tr');
      const label = document.createElement('th');
      label.scope = 'row';
      label.textContent = name;
      const standard = document.createElement('td');
      standard.textContent = standardPrice;
      const onDemand = document.createElement('td');
      onDemand.textContent = dollars(onDemandPrice);
      row.append(label, standard, onDemand);
      body.append(row);
    }
    table.append(head, body);
    const note = document.createElement('p');
    note.textContent = copy.witnessNote;
    details.append(summary, table, note);
    return details;
  }

  function documentAnswer(label, next) {
    const link = document.createElement('a');
    link.className = 'sn-document-answer';
    const title = document.createElement('span');
    title.textContent = label;
    link.append(title, next);
    return link;
  }

  const regular = new URL(hasDocument && bookingPage ? location.href : bookPath, location.origin);
  regular.searchParams.set('service', 'regular');
  regular.searchParams.set('document_ready', '1');
  if (!bookingPage || !hasDocument) {
    regular.searchParams.set('document_source', pendingDocument ? 'library' : 'own');
    if (documentType) regular.searchParams.set('document_type', documentType);
  }

  const onDemand = hasDocument && generated
    ? (pendingDocument ? checkoutPath : preparePath)
    : ownCheckout;
  chooser.classList.add('sn-service-options');
  chooser.append(
    plan({name: copy.standard, description: copy.standardDescription, price: '$25',
      included: copy.standardIncluded, action: copy.standardAction, service: 'regular',
      href: hasDocument ? relative(regular) : null}),
    plan({name: copy.onDemand + ' 24/7', description: copy.onDemandDescription, price: dollars(premium.quotedPricing === true ? 2500 : rates.base),
      included: copy.onDemandIncluded, action: copy.onDemandAction, service: 'premium',
      href: hasDocument ? relative(onDemand) : null})
  );
  if (!hasDocument) {
    const documentOptions = document.createElement('section');
    documentOptions.id = 'sn-document-options';
    documentOptions.className = 'sn-document-options';
    documentOptions.hidden = true;
    const selectedLabel = document.createElement('p');
    selectedLabel.id = 'sn-document-service';
    selectedLabel.className = 'sn-document-service';
    const question = document.createElement('h2');
    question.id = 'sn-document-question';
    question.tabIndex = -1;
    question.textContent = copy.documentQuestion;
    documentOptions.setAttribute('aria-labelledby', selectedLabel.id + ' ' + question.id);
    const readyNext = document.createElement('small');
    const readyLink = documentAnswer(copy.haveDocument, readyNext);
    const libraryNext = document.createElement('small');
    libraryNext.textContent = copy.libraryNext;
    const needLink = documentAnswer(copy.needDocument, libraryNext);
    for (const [link, choice] of [[readyLink, 'own'], [needLink, 'template']]) {
      link.addEventListener('click', () => {
        const service = new URL(link.href).searchParams.get('service');
        window.SafeNotarizeAnalytics?.documentChoiceSelected?.(service, choice);
      });
    }
    const answers = document.createElement('div');
    answers.className = 'sn-document-answers';
    answers.append(readyLink, needLink);
    documentOptions.append(selectedLabel, question, answers);
    chooser.append(documentOptions);

    const stacked = typeof window.matchMedia === 'function' ? window.matchMedia('(max-width: 620px)') : null;
    let activeService = null;
    function placeDocumentOptions() {
      if (!activeService) return;
      const selected = serviceButtons.find(button => button.service === activeService);
      // Match visual and keyboard order: on a phone, the next step follows its card.
      // On wider screens both service cards stay together above the shared next step.
      const anchor = stacked?.matches ? selected.card : serviceButtons[serviceButtons.length - 1].card;
      anchor.after(documentOptions);
    }
    if (typeof stacked?.addEventListener === 'function') stacked.addEventListener('change', placeDocumentOptions);
    else stacked?.addListener?.(placeDocumentOptions);

    function showDocumentOptions(service) {
      activeService = service;
      const isOnDemand = service === 'premium';
      for (const button of serviceButtons) {
        const active = button.service === service;
        button.control.setAttribute('aria-pressed', String(active));
        button.control.setAttribute('aria-expanded', String(active));
        button.card.classList.toggle('sn-service-selected', active);
      }
      readyLink.href = relative(isOnDemand ? onDemand : regular);
      readyNext.textContent = isOnDemand ? copy.checkoutNext : copy.bookNext;
      const library = new URL(libraryPath);
      library.searchParams.set('service', service);
      needLink.href = relative(library);
      selectedLabel.textContent = copy.selectedService + ' ' + (isOnDemand ? copy.onDemand + ' 24/7' : copy.standard);
      placeDocumentOptions();
      documentOptions.hidden = false;
    }

    for (const { service, control } of serviceButtons) {
      control.addEventListener('click', () => {
        showDocumentOptions(service);
        const url = new URL(location.href);
        url.searchParams.set('service', service);
        try { window.history.replaceState(window.history.state, '', relative(url)); }
        catch { /* A restricted browser history must not stop the document choices. */ }
        question.focus({ preventScroll: true });
        documentOptions.scrollIntoView({ block: 'nearest' });
      });
    }
    if (selectedService === 'regular' || selectedService === 'premium') showDocumentOptions(selectedService);
  }
  chooser.append(addOnPrices());
  if (!isStartLanding) {
    const intro = document.querySelector('[data-sn-service-intro]');
    intro.querySelector('h1').textContent = copy.heading;
    intro.querySelectorAll('.pill, p').forEach(node => { node.hidden = true; });
  }
  document.querySelectorAll('[data-sn-regular]').forEach(node => { node.hidden = true; });
  chooser.hidden = false;
})();
