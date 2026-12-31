(() => {
  'use strict';

  const params = new URLSearchParams(location.search);
  const ht = params.get('lang') === 'ht';
  const copy = ht ? {
    title: 'Notarize kounye a',
    back: 'Retounen nan opsyon sèvis yo',
    package: '1 siyatè · 1 so',
    saved: 'PDF ou te sove a ap disponib nan sesyon an.',
    upload: 'Voye dokiman ou nan pwochen etap la.',
    intro: 'Peman tès. Sèvi ak yon kat tès Stripe pou otorize $30.',
    email: 'Imèl siyatè prensipal la',
    rates: 'Chak siyatè oswa so anplis koute $10. Chak temwen koute $15.',
    terms: 'Mwen otorize yon rezèv $30 epi mwen dakò ak pri final la selon sèvis ki fèt yo.',
    card: 'Kat tès',
    submit: 'Otorize $30 epi kontinye',
    join: 'Antre nan sesyon ou',
    library: 'Ou bezwen yon dokiman? Gade bibliyotèk la',
    badge: 'Disponib 24/7',
    extras: 'Ajoute siyatè, so oswa temwen',
    details: 'Kijan sa mache ak pri yo',
    secure: 'Peman an sekirite ak Stripe',
    loading: 'N ap prepare peman an…',
    unavailable: 'Peman pou sèvis sou demann lan pa disponib kounye a.',
    missing: 'PDF ou a pa disponib. Retounen nan dokiman ou a epi sove li ankò.',
    authorizing: 'N ap verifye otorizasyon kat la…',
    cardError: 'Kat la pa t otorize. Verifye enfòmasyon kat la epi eseye ankò.',
    opening: 'N ap prepare sesyon ou a…',
    invalidEstimate: 'Verifye kantite siyatè, so ak temwen yo.',
    retry: 'Nou pa t kapab kontinye. Eseye ankò sou menm paj sa a.',
    review: 'Nou bezwen verifye demann sa a. Kontakte SafeNotarize anvan ou kòmanse yon lòt.'
  } : {
    title: 'Notarize now',
    back: 'Back to service options',
    package: '1 signer · 1 stamp',
    saved: 'Your saved PDF will be ready in your session.',
    upload: 'Upload your document in the next step.',
    intro: 'Test checkout. Use a Stripe test card for the $30 hold.',
    email: 'Primary signer’s email',
    rates: 'Each additional signer or stamp is $10. Each witness is $15.',
    terms: 'I authorize a $30 hold and agree to the final price based on the services completed.',
    card: 'Test card',
    submit: 'Authorize $30 and continue',
    join: 'Join your session',
    library: 'Need a document? Browse the library',
    badge: 'Available 24/7',
    extras: 'Add signers, stamps or witnesses',
    details: 'How it works & pricing',
    secure: 'Secure payment by Stripe',
    loading: 'Loading secure checkout…',
    unavailable: 'On-demand checkout is currently unavailable.',
    missing: 'Your saved PDF is unavailable. Return to your document and save it again.',
    authorizing: 'Checking your card authorization…',
    cardError: 'The card authorization failed. Check the card details and try again.',
    opening: 'Preparing your session…',
    invalidEstimate: 'Check the number of additional signers, stamps, and witnesses.',
    retry: 'We couldn’t continue. Try again on this page.',
    review: 'SafeNotarize needs to review this request before you start another one.'
  };
  document.documentElement.lang = ht ? 'ht' : 'en';
  document.title = `${copy.title} | SafeNotarize`;

  const el = id => document.getElementById('premium-' + id);
  const form = el('form');
  const status = el('status');
  const submit = el('submit');
  const service = window.SafeNotarizePremium;
  const config = service?.settings();
  const live = config?.mode === 'live';
  const estimated = live && config.estimatedAuthorization === true;
  function recordIssue(category) { window.SafeNotarizeAnalytics?.failure?.('premium', category); }
  function updateLivePrices() {
    if (!live) return;
    const { base, notarization, service: delivery, additionalSigner, additionalStamp, witness } = config.pricing;
    const dollars = cents => '$' + (cents / 100);
    copy.package = el('base-price')
      ? (ht ? '1 siyatè · 1 so' : '1 signer · 1 stamp')
      : (ht ? `${dollars(base)} pou 1 siyatè ak 1 so.` : `${dollars(base)} for 1 signer and 1 stamp.`);
    if (el('base-price')) el('base-price').textContent = dollars(base);
    copy.rates = ht
      ? `Siyatè anplis ${dollars(additionalSigner)} · So anplis ${dollars(additionalStamp)} · Temwen ${dollars(witness)}`
      : `Extra signer ${dollars(additionalSigner)} · Extra stamp ${dollars(additionalStamp)} · Witness ${dollars(witness)}`;
    copy.intro = ht
      ? 'Sa a se yon rezèv tanporè sou kat la, se pa peman final la. W ap peye pou sèvis ki fèt apre sesyon an. Si montan final la depase rezèv la, w ap konfime peman anplis la.'
      : 'This is a temporary card hold, not the final charge. You authorize before the session and pay for services completed afterward. If the final total exceeds this hold, you’ll confirm the extra payment.';
    copy.terms = ht
      ? `Mwen otorize yon rezèv ${dollars(base)} ak peman final SafeNotarize pou sèvis ki fèt yo apre sesyon mwen an.`
      : `I authorize a ${dollars(base)} hold and SafeNotarize’s final charge for services completed after my session.`;
    copy.submit = ht ? `Otorize ${dollars(base)} epi kontinye` : `Authorize ${dollars(base)} and continue`;
    copy.card = ht ? 'Enfòmasyon kat la' : 'Card information';
    if (el('hold-total')) el('hold-total').textContent = dollars(base);
  }
  updateLivePrices();
  if (live && config.quotedPricing === true) {
    copy.package = ht ? 'N ap verifye pri aktyèl ou…' : 'Checking your current price…';
    if (el('base-price')) el('base-price').textContent = '…';
  } else if (config && !live && el('base-price')) el('base-price').textContent = '$30';
  for (const [id, key] of Object.entries({
    title: 'title', back: 'back', package: 'package', intro: 'intro', 'email-label': 'email', rates: 'rates',
    'terms-label': 'terms', 'card-label': 'card', submit: 'submit', join: 'join', library: 'library',
    badge: 'badge', 'extras-label': 'extras', 'details-label': 'details', 'secure-label': 'secure'
  })) if (el(id)) el(id).textContent = copy[key];
  el('back').href = service?.backPath || (ht ? '/start-ht.html' : '/start.html');
  if (service?.backToDocumentOptions) {
    el('back').textContent = copy.back;
  }
  el('library').href = service?.libraryPath || (ht ? '/documents/library-ht.html' : '/documents/library.html');
  if (el('next-step')) el('next-step').textContent = ht
    ? 'Apre sa: voye dokiman ou, verifye idantite ou, epi konekte lè yon notè pare.'
    : 'Next: add your document (if needed), verify your ID, and meet a notary by video when available.';
  if (el('hold-label')) el('hold-label').textContent = ht ? 'Rezèv tanporè sou kat la' : 'Temporary card hold';
  if (el('international')) el('international').textContent = ht
    ? 'Siyatè Ozetazini ak aletranje yo byenvini. Kondisyon pou pyès idantite ak dokiman yo aplike.'
    : 'U.S. and international signers welcome. ID and document requirements apply.';
  if (el('phone-hours')) el('phone-hours').textContent = ht
    ? 'Sèvis telefòn swiv lè sèvis yo. Fèmen dimanch.'
    : 'Phone support follows business hours. Closed Sundays.';

  if (!config) {
    recordIssue('checkout_unavailable');
    status.textContent = copy.unavailable;
    return;
  }

  const { source, pending } = service.documentContext();
  if (source === 'library' && !pending) {
    recordIssue('saved_document_missing');
    status.textContent = copy.missing;
    el('library').hidden = false;
    return;
  }

  const storageKey = 'sn_premium_order_v2';
  let activePriceQuote = null;
  function storedOrder() {
    try { return JSON.parse(sessionStorage.getItem(storageKey) || 'null'); }
    catch { return null; }
  }
  function validQuote(quote) {
    const rates = quote?.pricing;
    return quote?.version === 'instant-hours-v1' && typeof quote.token === 'string' &&
      /^v1\.\d{13}\.(2500|3000)\.[a-f0-9]{64}$/.test(quote.token) &&
      Number.isSafeInteger(quote.expiresAt) && rates &&
      [2500, 3000].includes(rates.base) && rates.notarization === 2500 &&
      rates.service === rates.base - 2500 && rates.additionalSigner === 1000 &&
      rates.additionalStamp === 1000 && rates.witness === 1500;
  }
  async function loadPriceQuote({ refresh = false } = {}) {
    if (!live || config.quotedPricing !== true) return;
    const saved = storedOrder();
    if (saved && !saved.priceQuote && !refresh) return; // Existing $30 order.
    const quote = !refresh && validQuote(saved?.priceQuote) ? saved.priceQuote : await request('/quote');
    if (!validQuote(quote)) throw Error('payment_contract_invalid');
    activePriceQuote = quote;
    config.pricing = { ...quote.pricing };
    if (saved && refresh) sessionStorage.setItem(storageKey, JSON.stringify({ ...saved, priceQuote: quote }));
    updateLivePrices();
    el('package').textContent = copy.package;
    el('rates').textContent = copy.rates;
    el('terms').checked = false;
    showEstimate();
  }

  const estimateFields = [
    ['extraSigners', 'extra-signers', 'additionalSigner', ht ? 'Siyatè anplis' : 'Additional signers'],
    ['extraStamps', 'extra-stamps', 'additionalStamp', ht ? 'So anplis' : 'Additional stamps'],
    ['witnesses', 'witnesses', 'witness', ht ? 'Temwen' : 'Witnesses']
  ];
  let challenge = '';
  let stripe;
  let card;
  let widget;
  let busy = false;

  const hex = bytes => Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, '0')).join('');

  function estimate() {
    const details = {};
    let amount = config.pricing.base;
    if (estimated) {
      for (const [key, input, rate] of estimateFields) {
        const quantity = el(input).valueAsNumber;
        if (!Number.isSafeInteger(quantity) || quantity < 0) throw Error('invalid_quantity');
        details[key] = quantity;
        amount += quantity * config.pricing[rate];
      }
      if (!Number.isSafeInteger(amount) || amount > 99999999) throw Error('invalid_quantity');
    }
    return { amount, details };
  }

  function showEstimate() {
    let total;
    try { total = '$' + (estimate().amount / 100); }
    catch { return; }
    if (el('hold-total')) el('hold-total').textContent = total;
    el('terms-label').textContent = ht
      ? `Mwen otorize yon rezèv ${total} ak peman final SafeNotarize pou sèvis ki fèt yo apre sesyon mwen an.`
      : `I authorize a ${total} hold and SafeNotarize’s final charge for services completed after my session.`;
    submit.textContent = ht ? `Otorize ${total} epi kontinye` : `Authorize ${total} and continue`;
    const quantity = Object.values(estimate().details).reduce((sum, count) => sum + count, 0);
    if (el('extras-count')) el('extras-count').textContent = quantity
      ? (ht ? `${quantity} anplis` : `${quantity} added`)
      : (ht ? 'Opsyonèl' : 'Optional');
  }

  function initializeEstimate() {
    const panel = el('estimate');
    const saved = storedOrder()?.estimate;
    el('estimate-label').textContent = ht ? 'Estimasyon pou sèvis anplis' : 'Estimated extras';
    for (const [key, input, , label] of estimateFields) {
      el(input + '-label').textContent = label;
      if (Number.isSafeInteger(saved?.[key]) && saved[key] >= 0) el(input).value = saved[key];
    }
    panel.hidden = false;
    panel.disabled = Boolean(saved);
    const extras = el('extras');
    if (extras) {
      extras.hidden = false;
      extras.open = estimateFields.some(([key]) => saved?.[key] > 0);
      // A collapsed optional section must not hide a field that needs correction.
      panel.addEventListener('invalid', () => { extras.open = true; }, true);
    }
    panel.addEventListener('input', () => {
      el('terms').checked = false;
      showEstimate();
    });
    showEstimate();
  }

  async function request(path, payload) {
    const response = await fetch(config.endpoint + path, {
      method: payload ? 'POST' : 'GET',
      headers: payload ? { 'content-type': 'application/json' } : undefined,
      body: payload ? JSON.stringify(payload) : undefined,
      credentials: 'omit',
      cache: 'no-store',
      redirect: 'error',
      referrerPolicy: 'no-referrer',
      signal: AbortSignal.timeout(120000)
    });
    const result = await response.json();
    if (!response.ok) throw Error(result.error || 'request_failed');
    return result;
  }

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      script.onload = resolve;
      script.onerror = reject;
      document.head.append(script);
    });
  }

  async function orderFor(payload) {
    const encoded = new TextEncoder().encode(JSON.stringify(payload));
    const fingerprint = hex(await crypto.subtle.digest('SHA-256', encoded));
    const existing = storedOrder();
    if (existing) {
      if (existing.fingerprint !== fingerprint) throw Error('order_details_changed');
      return existing;
    }
    const item = { id: crypto.randomUUID(), access: hex(crypto.getRandomValues(new Uint8Array(32))), fingerprint,
      ...(payload.estimate ? { estimate: payload.estimate } : {}),
      ...(activePriceQuote ? { priceQuote: activePriceQuote } : {}) };
    sessionStorage.setItem(storageKey, JSON.stringify(item));
    return item;
  }

  async function authorize(secret, amount) {
    const result = await stripe.retrievePaymentIntent(secret);
    const intent = result.paymentIntent;
    if (result.error || intent?.amount !== amount || intent.currency !== 'usd' || intent.livemode !== live) {
      throw Error('payment_contract_invalid');
    }
    if (intent.status === 'requires_capture') return;
    if (!['requires_payment_method', 'requires_confirmation', 'requires_action'].includes(intent.status)) {
      throw Error('payment_contract_invalid');
    }
    const authorized = await stripe.confirmCardPayment(secret, { payment_method: { card } });
    if (authorized.error || authorized.paymentIntent?.status !== 'requires_capture') throw Error('card_authorization_failed');
  }

  // The browser receives only the primary signer's order-scoped return link.
  // Reconstruct it from a fixed origin and verified fields before navigation.
  function portalFor(session, id) {
    if (!live || session.portalUrl === undefined) return null; // Older deployments.
    const host = 'https://safenotarize-phase-c-premium-production.karlberryj.workers.dev';
    const target = new URL(session.portalUrl);
    const resume = new URLSearchParams(target.hash.slice(1)).get('resume');
    if (target.origin !== host || target.username || target.password ||
        target.pathname !== '/premium-complete.html' || target.searchParams.get('order') !== id ||
        !/^\d{10}\.[a-f0-9]{64}$/.test(resume || '')) throw Error('unsafe_link');
    const destination = new URL('/premium-complete.html',host);
    destination.searchParams.set('order',id);
    if (ht || params.get('lang') === 'fr') destination.searchParams.set('lang', ht ? 'ht' : 'fr');
    destination.hash = 'resume=' + resume;
    return destination;
  }

  async function continueToNotary(event) {
    event.preventDefault();
    if (busy || !challenge) return;
    if (!form.reportValidity()) return;
    const email = el('email').value.trim().toLowerCase();

    busy = true;
    submit.disabled = true;
    let joined = false;
    try {
      if (activePriceQuote && !storedOrder() && Date.now() >= activePriceQuote.expiresAt) {
        await loadPriceQuote({ refresh: true });
        status.textContent = ht ? 'Pri a mete ajou. Verifye montan an epi bay otorizasyon an ankò.'
          : 'Your price quote has refreshed. Review the amount and authorize it again.';
        return;
      }
      const { amount, details } = estimate();
      const current = service.documentContext().pending;
      if (source === 'library' && current?.id !== pending.id) throw Error('document_access_denied');
      const order = {
        source, signers: [email], documentId: pending?.id, preferredLanguage: ht ? 'ht' : 'en',
        billingFlow: 'post_session_v1', acceptedTerms: el('terms').checked,
        ...(estimated ? { estimate: details } : {})
      };
      const { id, access } = await orderFor(order);
      if (estimated) el('estimate').disabled = true;
      const documentToken = current?.token;
      status.textContent = copy.authorizing;
      window.SafeNotarizeAnalytics?.bookingStep?.('premium', 'authorizing_card');
      const payment = await request('/payment', { ...order, id, access, documentToken, turnstile: challenge,
        ...(activePriceQuote ? { priceQuote: activePriceQuote.token } : {}) });
      if (payment.orderId !== id || payment.amount !== amount || typeof payment.clientSecret !== 'string') {
        throw Error('payment_contract_invalid');
      }
      if (live) await window.SafeNotarizeOrderAttribution?.premium(id, access, source);
      await authorize(payment.clientSecret, amount);

      status.textContent = copy.opening;
      window.SafeNotarizeAnalytics?.bookingStep?.('premium', 'opening_session');
      const session = await request('/session', { id, access, documentToken });
      const link = new URL(session.link);
      if (link.protocol !== 'https:' || link.host !== 'app.onenotary.us' || link.username || link.password) {
        throw Error('unsafe_link');
      }
      const portal = portalFor(session, id);
      sessionStorage.setItem('sn_premium_access_' + id, access);
      form.hidden = true;
      if (portal) el('join').textContent = ht ? 'Ouvri pòtay sesyon an' : 'Open session portal';
      el('join').href = (portal || link).href;
      el('join').hidden = false;
      status.textContent = '';
      joined = true;
      window.SafeNotarizeAnalytics?.bookingStep?.('premium', 'session_ready');
      if (live) {
        try { await window.SafeNotarizeFormAnalytics?.confirmPremiumBooking(params.get('document_type'), id); }
        catch { /* An analytics outage must never strand an authorized signer. */ }
      }
      if (portal) {
        // Only retire this checkout's draft once its private portal exists.
        if (storedOrder()?.id === id) sessionStorage.removeItem(storageKey);
        location.replace(portal.href);
      } else location.assign(link.href);
    } catch (error) {
      const code = error.message;
      if (code === 'price_quote_expired') {
        await loadPriceQuote({ refresh: true });
        status.textContent = ht ? 'Pri a mete ajou. Verifye montan an epi bay otorizasyon an ankò.'
          : 'Your price quote has refreshed. Review the amount and authorize it again.';
        return;
      }
      const observed = {
        card_authorization_failed: 'card_authorization_failed', payment_contract_invalid: 'payment_contract_invalid',
        invalid_quantity: 'invalid_quantity', document_access_denied: 'document_unavailable',
        document_already_claimed: 'document_unavailable', document_unavailable: 'document_unavailable',
        document_invalid: 'document_unavailable', order_needs_review: 'order_needs_review',
        session_outcome_unknown: 'session_request_failed', premium_unavailable: 'checkout_unavailable'
      };
      recordIssue(Object.hasOwn(observed, code) ? observed[code] : 'submission_failed');
      status.textContent = code === 'card_authorization_failed' ? copy.cardError
        : code === 'invalid_quantity' ? copy.invalidEstimate
        : ['document_access_denied', 'document_already_claimed', 'document_unavailable', 'document_invalid'].includes(code) ? copy.missing
        : ['payment_contract_invalid', 'payment_outcome_unknown', 'order_details_changed', 'payload_mismatch',
          'order_needs_review', 'session_outcome_unknown', 'unsafe_link'].includes(code) ? copy.review
        : code === 'premium_unavailable' ? copy.unavailable : copy.retry;
    } finally {
      busy = false;
      challenge = '';
      if (!joined) window.turnstile.reset(widget);
    }
  }

  async function initialize() {
    status.textContent = copy.loading;
    try {
      const availability = await request('/availability?billing_flow=post_session_v1&source=' + source);
      if (availability.ready !== true || availability.mode !== config.mode) throw Error('premium_unavailable');
      await loadPriceQuote();
      // Display the quoted amount, or the original amount for a resumed legacy order.
      updateLivePrices();
      el('package').textContent = copy.package;
      if (el('pricing-hours')) el('pricing-hours').textContent = ht
        ? '$25 pandan lè sèvis yo; $30 andeyò lè sa yo. Lendi–vandredi 9 AM–8 PM, samdi 10 AM–5 PM, lè lès Etazini.'
        : '$25 during business hours; $30 outside them. Mon–Fri 9 AM–8 PM, Sat 10 AM–5 PM Eastern.';
      await Promise.all([
        loadScript('https://js.stripe.com/v3/'),
        loadScript('https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit')
      ]);
      stripe = window.Stripe(config.stripePublishableKey);
      const elements = stripe.elements({ locale: ht ? 'en' : 'auto' });
      card = elements.create('card', { style: { base: { fontSize: '16px' } } });
      el('document').textContent = copy[source === 'library' ? 'saved' : 'upload'];
      el('document').hidden = false;
      el('library').hidden = source === 'library';
      el('intro').hidden = false;
      if (estimated) initializeEstimate();
      form.hidden = false;
      card.mount('#premium-card');
      let cardHadError = false;
      card.on('change', state => {
        if (state.empty === false) window.SafeNotarizeAnalytics?.formStarted?.('premium');
        if (state.error && !cardHadError) recordIssue('card_details_invalid');
        cardHadError = Boolean(state.error);
      });
      function clearChallenge() {
        challenge = '';
        submit.disabled = true;
      }
      widget = window.turnstile.render('#premium-security', {
        sitekey: config.turnstileSiteKey,
        action: 'premium_order',
        size: el('security').clientWidth < 300 ? 'compact' : 'flexible',
        callback: token => {
          challenge = token;
          submit.disabled = busy;
        },
        'expired-callback': clearChallenge,
        'error-callback': () => { recordIssue('security_check_failed'); clearChallenge(); }
      });
      form.addEventListener('submit', continueToNotary);
      status.textContent = '';
      window.SafeNotarizeOrderAttribution?.bookingStarted?.('premium');
    } catch {
      recordIssue('checkout_unavailable');
      form.hidden = true;
      status.textContent = copy.unavailable;
    }
  }

  initialize();
})();
