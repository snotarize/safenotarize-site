(() => {
  'use strict';

  const query = new URLSearchParams(location.search);
  const language = ['ht','fr'].includes(query.get('lang')) ? query.get('lang') : 'en';
  const column = ['en','ht','fr'].indexOf(language);
  const words = {
    portal: ['Private client portal','Pòtay prive kliyan','Espace client privé'],
    session: ['Session','Sesyon','Séance'],
    paymentLabel: ['Payment','Peman','Paiement'],
    files: ['Documents','Dokiman','Documents'],
    support: ['Need help?','Ou bezwen èd?','Besoin d’aide ?'],
    hours: ['Phone support is available Mon–Fri 9 AM–8 PM and Sat 10 AM–5 PM Eastern.','Rele lendi rive vandredi ant 9 AM ak 8 PM oswa samdi ant 10 AM ak 5 PM, lè lès Etazini.','Par téléphone du lundi au vendredi de 9 h à 20 h et le samedi de 10 h à 17 h, heure de l’Est.'],
    email: ['Email support','Ekri nou','Nous écrire'],
    privacy: ['Privacy & terms','Vi prive ak kondisyon','Confidentialité et conditions'],
    find: ['Email me a link','Voye lyen an pou mwen','Recevoir un lien'],
    access: ['Open your session','Ouvri sesyon ou','Accédez à votre séance'],
    resume: ['Enter your booking email on the next page to get a new private link.','Antre imèl ou te itilize a nan pwochen paj la pou jwenn yon nouvo lyen.','Indiquez votre adresse e-mail sur la page suivante pour recevoir un nouveau lien privé.'],
    ready: ['Your session is ready','Sesyon ou a pare','Votre séance est prête'],
    readyInfo: ['Have your ID and document ready. Your session opens in a new tab.','Prepare pyès idantite ou ak dokiman ou. Sesyon an ap ouvri nan yon lòt onglet.','Préparez votre pièce d’identité et votre document. La séance s’ouvre dans un nouvel onglet.'],
    identity: ['Finish verifying your ID','Fini verifye idantite ou','Terminez la vérification d’identité'],
    identityInfo: ['Rejoin to continue the ID check. If it didn’t go through, follow the instructions on screen. Contact us if you can’t try again.','Retounen nan sesyon an pou w kontinye. Si verifikasyon an pa pase, suiv enstriksyon sou ekran an. Kontakte nou si ou pa ka eseye ankò.','Reprenez la séance pour terminer la vérification. En cas d’échec, suivez les instructions à l’écran. Si vous ne pouvez pas réessayer, contactez-nous.'],
    locked: ['ID verification is locked','Verifikasyon idantite a bloke','Vérification d’identité bloquée'],
    lockedInfo: ['After unsuccessful attempts, verification is locked for 24 hours. Check back after the lock ends or contact us for help.','Apre plizyè tantativ ki pa pase, verifikasyon an bloke pou 24 èdtan. Tounen lè delè a fini oswa kontakte nou.','Après plusieurs échecs, la vérification est bloquée pendant 24 heures. Revenez après ce délai ou contactez-nous.'],
    paused: ['Your session is paused','Sesyon ou an poz','Votre séance est en pause'],
    pausedInfo: ['Rejoin your existing session to review what’s needed and continue with a notary.','Retounen nan menm sesyon an pou wè sa ki manke epi kontinye ak yon notè.','Reprenez votre séance pour vérifier ce qui manque et continuer avec un notaire.'],
    waitingRoom: ['Continue your session','Kontinye sesyon ou','Poursuivez votre séance'],
    waitingRoomInfo: ['Rejoin the waiting room and follow the next steps to meet your notary.','Retounen nan sal datant lan epi suiv etap yo pou rankontre notè a.','Revenez dans la salle d’attente et suivez les étapes pour rejoindre votre notaire.'],
    live: ['Your session is in progress','Sesyon ou ap fèt','Votre séance est en cours'],
    liveInfo: ['If you lost the connection, rejoin the same session here.','Si koneksyon ou koupe, retounen nan menm sesyon an isit la.','Si la connexion a été interrompue, reprenez la même séance ici.'],
    ended: ['This session has ended','Sesyon sa a fini','Cette séance a pris fin'],
    endedInfo: ['This session closed before completion and can’t be rejoined. You can start a new one below.','Sesyon an fèmen anvan li te fini. Ou pa ka retounen ladan l. Ou ka kòmanse yon lòt anba a.','La séance s’est arrêtée avant la fin et ne peut plus être reprise. Vous pouvez en démarrer une autre ci-dessous.'],
    expiredHold: ['Card authorization ended','Otorizasyon kat la ekspire','Autorisation de carte expirée'],
    expiredHoldInfo: ['The original card authorization is no longer active. Contact us if you need help with this order.','Premye otorizasyon kat la pa aktif ankò. Kontakte nou si ou bezwen èd ak kòmand sa a.','L’autorisation initiale n’est plus active. Contactez-nous si vous avez besoin d’aide.'],
    join: ['Join session','Antre nan sesyon an','Rejoindre la séance'],
    rejoin: ['Rejoin session','Retounen nan sesyon an','Reprendre la séance'],
    opening: ['Opening your session…','N ap ouvri sesyon ou…','Ouverture de la séance…'],
    returnNote: ['Keep this tab open. If the call drops or ID verification stops, return here or reopen your invitation email.','Kite onglet sa a ouvri. Si apèl la koupe oswa verifikasyon an kanpe, tounen isit la oswa ouvri imèl envitasyon an ankò.','Gardez cet onglet ouvert. Si l’appel ou la vérification s’interrompt, revenez ici ou rouvrez votre e-mail d’invitation.'],
    fresh: ['Start a new session','Kòmanse yon lòt sesyon','Démarrer une nouvelle séance'],
    confirm: ['Continue to new checkout','Kontinye ak nouvo kòmand lan','Passer à la nouvelle commande'],
    warning: ['A new session is a separate order. You’ll need to add your document again and authorize a new card hold. This won’t cancel the original order or release its hold. Rejoin first if you can.','Yon nouvo sesyon se yon lòt kòmand. W ap bezwen mete dokiman ou ankò epi otorize yon lòt rezèv sou kat ou. Sa p ap anile premye kòmand lan ni retire premye rezèv la. Si ou kapab, retounen nan menm sesyon an pito.','Il s’agit d’une autre commande. Vous devrez ajouter votre document et autoriser une nouvelle retenue sur votre carte. La commande et la retenue initiales seront conservées. Si possible, reprenez votre séance.'],
    separate: ['You’ll add your document again and authorize a new card hold. Starting over won’t release any existing hold.','W ap mete dokiman ou ankò epi otorize yon lòt rezèv sou kat ou. Sa p ap retire okenn rezèv ki la deja.','Vous devrez ajouter votre document et autoriser une nouvelle retenue. Cela ne libérera aucune retenue existante.'],
    another: ['You’ll add a document and authorize a new card hold for a separate order. Your completed documents will stay here.','W ap mete yon dokiman epi otorize yon lòt rezèv sou kat ou pou yon lòt kòmand. Dokiman ou yo ap rete isit la.','Vous devrez ajouter un document et autoriser une nouvelle retenue sur votre carte. Vos documents resteront accessibles ici.'],
    hold: ['Card authorization requested. Your final total depends on the services completed.','Nou mande otorizasyon kat ou. Total final la depann de sèvis ki fèt yo.','Autorisation de carte demandée. Le total dépend des services effectués.'],
    unfinished: ['A temporary card hold may still appear. Contact us if you have questions.','Ou ka toujou wè yon rezèv sou kat ou. Kontakte nou si ou gen kesyon.','Une retenue temporaire peut encore apparaître. Contactez-nous si vous avez des questions.'],
    balance: ['Final payment required','Peman final nesesè','Paiement final requis'],
    payment: ['Confirm the final total on Stripe. We’ll release the original card hold after payment.','Konfime pri final la sou Stripe. N ap retire premye rezèv sou kat la apre peman an.','Confirmez le total sur Stripe. Nous libérerons la retenue initiale après le paiement.'],
    pay: ['Pay final total','Peye pri final la','Payer le total'],
    paidLabel: ['Payment confirmed','Peman an konfime','Paiement confirmé'],
    title: ['Your notarized documents','Dokiman notarye ou','Vos documents notariés'],
    paid: ['Payment confirmed. Save your notarized documents below.','Peman an konfime. Dokiman notarye ou pare.','Paiement confirmé. Enregistrez vos documents notariés ci-dessous.'],
    download: ['Download notarized document','Telechaje dokiman notarye a','Télécharger le document notarié'],
    available: ['Ready to download. Save a copy on your device.','Dokiman ou pare. Sove yon kopi sou aparèy ou.','Téléchargement disponible. Enregistrez une copie sur votre appareil.'],
    filesPending: ['Available after the session is complete and payment is confirmed.','W ap jwenn dokiman yo apre sesyon an fini epi peman an konfime.','Disponibles une fois la séance terminée et le paiement confirmé.'],
    noFiles: ['No notarized documents are available here.','Pa gen dokiman notarye ki disponib isit la.','Aucun document notarié disponible ici.'],
    fileIssue: ['Payment is confirmed. We couldn’t load your documents. Refresh the link or contact us.','Peman an konfime. Nou pa ka jwenn dokiman yo. Eseye ankò oswa kontakte nou.','Paiement confirmé. Impossible de charger vos documents. Actualisez le lien ou contactez-nous.'],
    check: ['Checking your session…','N ap verifye sesyon ou…','Vérification de votre séance…'],
    waiting: ['We’re waiting for confirmation. This page will update automatically.','N ap tann konfimasyon. Paj sa a ap mete ajou otomatikman.','Nous attendons la confirmation. Cette page se mettra à jour automatiquement.'],
    reviewTitle: ['Your session needs review','Nou bezwen verifye sesyon ou','Votre séance nécessite une vérification'],
    review: ['Contact SafeNotarize about this session or payment before starting another order.','Kontakte SafeNotarize pou sesyon oswa peman sa a anvan ou fè yon lòt kòmand.','Contactez SafeNotarize au sujet de cette séance ou de ce paiement avant de passer une autre commande.'],
    unavailable: ['Status unavailable','Estati a pa disponib','État indisponible'],
    retry: ['We couldn’t check your session. Try again or contact us before starting another order.','Nou pa t ka verifye sesyon ou. Eseye ankò oswa kontakte nou anvan ou fè yon lòt kòmand.','Impossible de vérifier votre séance. Réessayez ou contactez-nous avant toute nouvelle commande.'],
    refresh: ['Check status','Tcheke estati a','Actualiser'],
    refreshLink: ['Refresh download link','Renouvle lyen an','Actualiser le lien'],
    notarization: ['Online notarization (1 signer and 1 stamp)','Notarizasyon (1 siyatè ak 1 so)','Notarisation (1 signataire et 1 sceau)'],
    signers: ['Additional signers','Siyatè anplis','Signataires supplémentaires'],
    stamps: ['Additional stamps','So anplis','Sceaux supplémentaires'],
    witnesses: ['Witnesses','Temwen','Témoins'],
    total: ['Total','Total','Total']
  };
  const text = Object.fromEntries(Object.entries(words).map(([key, translations]) => [key, translations[column]]));
  document.documentElement.lang = language;
  const byId = id => document.getElementById(id);
  const status = byId('premium-complete-status');
  const heading = byId('premium-complete-heading');
  const breakdown = byId('premium-final-breakdown');
  const pay = byId('premium-final-pay');
  const refresh = byId('premium-final-refresh');
  const downloads = byId('premium-downloads');
  const readyIcon = byId('premium-complete-icon');
  const join = byId('join');
  const restart = byId('restart');
  const recover = byId('recover');
  const languageControl = byId('language');
  window.addEventListener?.('hashchange', () => {
    if (location.hash.startsWith('#resume=')) location.reload();
  });
  const id = query.get('order');
  const validId = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(id || '');
  const host = 'https://safenotarize-phase-c-premium-production.karlberryj.workers.dev';
  const config = window.SafeNotarizePremium?.settings();
  const live = config?.mode === 'live';
  const validToken = value => /^\d{10}\.[a-f0-9]{64}$/.test(value || '');
  const fragment = new URLSearchParams(location.hash.slice(1));
  const token = fragment.get('resume');
  const memoryKey = 'sn_premium_resume_' + id;
  const store = (key,value) => { try { sessionStorage.setItem(key,value); } catch {} };
  const read = key => { try { return sessionStorage.getItem(key); } catch { return null; } };
  const setText = (key,value) => { if (byId(key)) byId(key).textContent = value; };
  const show = (element,visible) => { if (element) element.hidden = !visible; };
  function message(title,description) {
    heading.textContent = title;
    status.textContent = description;
  }
  const entryUrl = 'https://safenotarize.com/appointment.html?service=premium' +
    (language === 'en' ? '' : '&lang=' + language);
  function missing() {
    message(text.access, text.resume);
    show(recover,true);
    show(refresh,false);
    // Only the public email form is shown for a missing or expired grant.
    // No order, private fragment or provider URL travels to that form.
    location.replace(entryUrl);
  }
  function portalURL(lang, grant, action) {
    const url = new URL('/premium-complete.html',host);
    if (validId) url.searchParams.set('order',id);
    if (lang !== 'en') url.searchParams.set('lang',lang);
    if (validId && validToken(grant)) url.hash = 'resume=' + grant + (action ? '&go=' + action : '');
    return url.href;
  }
  for (const el of document.querySelectorAll?.('[data-label]') || []) el.textContent = text[el.dataset.label];
  if (location.hash && location.pathname) history.replaceState(null, '', location.pathname + location.search);
  if (recover) recover.href = entryUrl;
  if (languageControl) {
    languageControl.value = language;
    languageControl.addEventListener('change', () => {
      location.replace(portalURL(languageControl.value, validToken(token) ? token : read(memoryKey)));
    });
  }
  if (live && [ 'https://safenotarize.com','https://www.safenotarize.com' ].includes(location.origin)) {
    if (validId && validToken(token)) location.replace(portalURL(language, token));
    else missing();
    return;
  }
  let order;
  let action = 'status';
  if (validId && live && location.origin === host && config.endpoint === host + '/phase-c') {
    const grant = fragment.has('resume') ? token : read(memoryKey);
    if (validToken(grant)) {
      order = { id, access:grant };
      if (validToken(token)) store(memoryKey,token);
      if (validToken(token) && ['join','fresh'].includes(fragment.get('go'))) action = fragment.get('go');
    }
  } else if (validId && config?.mode === 'test') {
    let saved;
    try { saved = JSON.parse(read('sn_premium_order_v2')); } catch {}
    const key = read('sn_premium_access_' + id) || (saved?.id === id && saved.access);
    if (/^[a-f0-9]{64}$/.test(key || '')) order = { id, access:key };
  }
  if (!config && validId) {
    message(text.unavailable,text.retry);
    refresh.textContent = text.refresh;
    refresh.hidden = false;
    refresh.addEventListener('click', () => location.replace(portalURL(language, token)));
    return;
  }
  if (!order) { missing(); return; }

  let busy = false;
  let timer;
  let attempts = 0;
  let lastCheck = 0;
  let settled = false;
  const joinedKey = 'sn_now_joined_' + id;
  const money = cents => '$' + (cents / 100).toFixed(2);

  async function request(path, input = {}, file = false) {
    const options = {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ...order, ...input }),
      credentials: 'omit',
      cache: 'no-store',
      redirect: 'error',
      referrerPolicy: 'no-referrer',
      signal: AbortSignal.timeout(30000)
    };
    if (live) options.credentials = 'same-origin';
    const response = await fetch(config.endpoint + path, options);
    if (!response.ok) throw Error(response.status === 401 ? 'invalid_access' : 'request_failed');
    return file ? response.blob() : response.json();
  }

  function showTotal(info) {
    breakdown.hidden = true;
    if (!Number.isSafeInteger(info.amount) || info.amount <= 0) return;
    // The final invoice carries the order's saved quote. The current clock or
    // public checkout configuration must never reprice an existing receipt.
    const pricing = info.pricing;
    const validPricing = pricing && ['base', 'additionalSigner', 'additionalStamp', 'witness']
      .every(key => Number.isSafeInteger(pricing[key]) && pricing[key] > 0);
    const validCounts = Number.isSafeInteger(info.signers) && info.signers >= 1 &&
      Number.isSafeInteger(info.stamps) && info.stamps >= 1 &&
      Number.isSafeInteger(info.witnesses) && info.witnesses >= 0;
    let rows = [];
    if (validPricing && validCounts) {
      const items = [
        [text.notarization, pricing.base],
        [text.signers, (info.signers - 1) * pricing.additionalSigner],
        [text.stamps, (info.stamps - 1) * pricing.additionalStamp],
        [text.witnesses, info.witnesses * pricing.witness]
      ];
      if (items.every(([, amount]) => Number.isSafeInteger(amount) && amount >= 0) &&
          items.reduce((sum, [, amount]) => sum + amount, 0) === info.amount) {
        rows = items.filter(([, amount]) => amount > 0);
      }
    }
    // Older API replies may omit pricing. Show their verified total without
    // inventing a base price or a separate delivery fee.
    rows.push([text.total, info.amount]);
    breakdown.replaceChildren();
    for (const [label, amount] of rows) {
      const term = document.createElement('dt');
      term.textContent = label;
      const value = document.createElement('dd');
      value.textContent = money(amount);
      breakdown.append(term, value);
    }
    breakdown.hidden = false;
  }

  async function showDocuments() {
    const { documents } = await request('/delivery/list');
    if (!Array.isArray(documents) || !documents.length ||
        documents.some(doc => !/^[a-f0-9-]{36}$/i.test(doc?.id || ''))) {
      throw Error('documents_unavailable');
    }
    downloads.replaceChildren();
    documents.forEach((doc, index) => {
      const filename = 'safenotarize-notarized-' + (index + 1) + '.pdf';
      const label = text.download + (documents.length > 1 ? ' ' + (index + 1) : '');
      const scope = live ? order.id + '/' : '';
      const downloadPath = '/phase-c/delivery/file/' + scope + doc.id + '/' + filename;
      if (/^[a-f0-9-]{36}$/i.test(doc.id) && doc.downloadPath === downloadPath &&
          new URL(config.endpoint).origin === location.origin) {
        const link = document.createElement('a');
        link.className = 'sn-service-action';
        link.textContent = label;
        link.href = downloadPath;
        link.download = filename;
        link.target = '_blank';
        link.rel = 'noopener';
        downloads.append(link);
        return;
      }
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'sn-service-action';
      button.textContent = label;
      button.addEventListener('click', async () => {
        button.disabled = true;
        try {
          const file = await request('/delivery/download', { documentId: doc.id }, true);
          if (file.type !== 'application/pdf') throw Error('invalid_pdf');
          const url = URL.createObjectURL(file);
          const link = document.createElement('a');
          link.href = url;
          link.download = filename;
          link.click();
          setTimeout(() => URL.revokeObjectURL(url), 10000);
        } catch {
          status.textContent = text.retry;
        } finally {
          button.disabled = false;
        }
      });
      downloads.append(button);
    });
  }

  function progress(index, payment, files) {
    show(byId('progress'),index >= 0);
    show(byId('details'),index >= 0);
    for (let i=0;i<3;i++) {
      const step = byId('step-' + i);
      if (!step) continue;
      step.className = i < index ? 'done' : i === index ? 'current' : '';
      step.querySelector('span').textContent = i < index ? '✓' : String(i+1);
      if (index === i) step.setAttribute('aria-current','step');
      else step.removeAttribute('aria-current');
    }
    setText('payment-status',payment || '');
    setText('document-status',files || '');
  }

  function recovery(info) {
    const active = ['ready','identity','paused','live','waitingRoom'].includes(info.stage) && info.state === 'waiting';
    const canJoin = live && active && info.rejoin === true;
    const canStart = live && (info.state === 'paid' || (info.state === 'waiting' && info.fresh === true &&
      ['ready','identity','paused','waitingRoom','ended','expiredHold'].includes(info.stage)));
    if (join) {
      join.removeAttribute('href');
      if (canJoin) {
        join.href = portalURL(language,order.access,'join');
        join.textContent = info.stage === 'ready' && !read(joinedKey) ? text.join : text.rejoin;
      }
    }
    show(join,canJoin);
    show(byId('return-note'),canJoin);
    if (restart) {
      const next = byId('fresh-link');
      next.removeAttribute('href');
      if (canStart) {
        next.href = portalURL(language,order.access,'fresh');
        setText('fresh-note',info.state === 'paid' ? text.another : active ? text.warning : text.separate);
      } else restart.open = false;
      show(restart,canStart);
    }
  }

  function again(delay) {
    if (++attempts < 150) timer = setTimeout(() => {
      if (!document.hidden) check();
    },delay);
  }

  async function check() {
    if (busy) return;
    clearTimeout(timer);
    busy = true;
    lastCheck = Date.now();
    refresh.disabled = true;
    let documentsReady = false;
    let invalid = false;
    let leaving = false;
    const requested = action;
    action = 'status'; // Never repeat a launch on a refresh, return or network retry.
    try {
      const info = await request('/final/status',live ? {portal:true, action:requested} : {});
      if (requested === 'join' && info.state === 'waiting' && info.rejoin === true &&
          ['ready','identity','paused','live','waitingRoom'].includes(info.stage) && info.joinUrl) {
        const destination = new URL(info.joinUrl);
        if (destination.origin !== 'https://app.onenotary.us' || destination.username ||
            destination.password || destination.protocol !== 'https:') throw Error('unsafe_invite');
        store(joinedKey,'1');
        message(text.opening,text.returnNote);
        location.assign(destination.href);
        leaving = true;
        return;
      }
      if (requested === 'fresh' && info.fresh === true && (info.state === 'paid' ||
          (info.state === 'waiting' && ['ready','identity','paused','waitingRoom','ended','expiredHold'].includes(info.stage)))) {
        const next = new URL('/premium.html?service=premium&document_source=own','https://safenotarize.com');
        if (language !== 'en') next.searchParams.set('lang',language);
        // This tab has no opener and sends no previous order identifier or credential.
        location.assign(next.href);
        leaving = true;
        return;
      }
      settled = false;
      showTotal(info);
      pay.hidden = true;
      downloads.replaceChildren();
      recovery(info);
      if (info.state === 'paid') {
        settled = true;
        progress(2,text.paidLabel,text.filesPending);
        try {
          await showDocuments();
          documentsReady = true;
          progress(3,text.paidLabel,text.available);
          message(text.title,text.paid);
        } catch {
          progress(2,text.paidLabel,text.noFiles);
          message(text.paidLabel,text.fileIssue);
        }
      } else if (info.state === 'payment_required' && Number.isSafeInteger(info.amount) && info.amount > 0) {
        progress(1,text.balance,text.filesPending);
        pay.textContent = text.pay + ' ' + money(info.amount);
        pay.hidden = false;
        message(text.balance,text.payment);
      } else if (info.state === 'waiting' &&
          ['ready','identity','paused','live','waitingRoom','locked','expiredHold','ended'].includes(info.stage)) {
        const ended = ['ended','expiredHold'].includes(info.stage);
        progress(0,ended ? text.unfinished : text.hold,ended ? text.noFiles : text.filesPending);
        message(text[info.stage],text[info.stage+'Info']);
        if (ended && restart) restart.open = true;
        if (info.stage === 'expiredHold') settled = true;
        if (!ended && info.stage !== 'locked') again(24000);
      } else if (info.state === 'processing' || (info.state === 'waiting' && !info.stage)) {
        progress(-1);
        message(text.check,text.waiting);
        again(attempts < 8 ? 6000 : 24000);
      } else {
        recovery({});
        progress(-1);
        message(text.reviewTitle,text.review);
      }
    } catch (error) {
      pay.hidden = true;
      breakdown.hidden = true;
      downloads.replaceChildren();
      recovery({});
      progress(-1);
      invalid = error.message === 'invalid_access';
      if (invalid) missing();
      else { message(text.unavailable,text.retry); again(30000); }
    } finally {
      busy = false;
      refresh.hidden = invalid || leaving;
      refresh.disabled = false;
      refresh.textContent = documentsReady ? text.refreshLink : text.refresh;
      if (readyIcon) readyIcon.hidden = !documentsReady;
    }
  }

  join?.addEventListener('click', () => {
    store(joinedKey,'1');
    join.textContent = text.rejoin;
  });
  const revisit = () => {
    if (!document.hidden && !settled && Date.now()-lastCheck > 1500) { attempts = 0; check(); }
  };
  document.addEventListener?.('visibilitychange',revisit);
  window.addEventListener?.('focus',revisit);
  window.addEventListener?.('pageshow',event => { if (event.persisted) { attempts=0; check(); } });
  message(action === 'join' ? text.opening : text.check, action === 'join' ? text.returnNote : text.waiting);

  refresh.addEventListener('click', () => { attempts = 0; check(); });
  pay.addEventListener('click', async () => {
    if (busy || pay.hidden) return;
    busy = true;
    pay.disabled = true;
    let recheck = false;
    try {
      const result = await request('/final/checkout');
      if (!result.link) {
        recheck = true;
        return;
      }
      const url = new URL(result.link);
      if (url.protocol !== 'https:' || url.host !== 'checkout.stripe.com' ||
          url.username || url.password || !url.pathname.startsWith('/c/pay/')) throw Error('unsafe_checkout');
      location.assign(url.href);
    } catch {
      status.textContent = text.retry;
    } finally {
      busy = false;
      pay.disabled = false;
      if (recheck) check();
    }
  });
  check();
})();

