(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const query = new URLSearchParams(location.search);
  const locale = ['ht','fr'].includes(query.get('lang')) ? query.get('lang') : 'en';
  const premium = query.get('service') === 'premium';
  const provider = 'https://safenotarize-phase-c-premium-production.karlberryj.workers.dev';
  const endpoint = provider + '/scheduled/v1/portal/';
  const labels = {
    en: {
      portal:'Client portal', open:'Open your session', intro:'Enter the email you used for your session. We’ll send you a private link. No password needed.',
      yourEmail:'Email address', access:'Email me a link', pending:'Sending…', sent:'Check your inbox',
      inbox:'If this address matches a session, you’ll get a SafeNotarize email. Tap the button in the email to open your portal.',
      limit:'Each button works once and expires in 15 minutes.', resend:'Resend email', change:'Use another email',
      emailInvalid:'Enter a valid email address.', blocked:'We couldn’t verify this request. Please try again or contact us.',
      busy:'Please wait a minute before trying again.', retry:'We couldn’t process your request. Try again or contact us.',
      invalid:'This link has expired or is no longer valid. Enter your email for a new one.',
      opening:'Opening your portal…', wait:'We’re checking your private link.',
      title:'Your appointment', loading:'Checking your booking…', lang:'Language',
      booker:'Booking contact', signer:'Signer', receiver:'Document recipient', cancel:'Appointment canceled',
      lose:'This will clear your selected files. Continue?'
    },
    ht: {
      portal:'Pòtay kliyan', open:'Ouvri sesyon ou', intro:'Antre adrès imèl ou te itilize pou sesyon an. N ap voye yon lyen prive ba ou. Ou pa bezwen modpas.',
      yourEmail:'Adrès imèl', access:'Voye lyen an pou mwen', pending:'N ap voye l…', sent:'Tcheke imèl ou',
      inbox:'Si adrès la koresponn ak yon sesyon, w ap resevwa yon imèl SafeNotarize. Peze bouton ki nan imèl la pou ouvri pòtay ou.',
      limit:'Chak bouton mache yon sèl fwa epi li ekspire nan 15 minit.', resend:'Voye imèl la ankò', change:'Sèvi ak yon lòt imèl',
      emailInvalid:'Antre yon adrès imèl ki valab.', blocked:'Nou pa t ka verifye demann lan. Eseye ankò oswa kontakte nou.',
      busy:'Tann yon minit epi eseye ankò.', retry:'Nou pa t ka trete demann ou an. Eseye ankò oswa kontakte nou.',
      invalid:'Lyen sa a ekspire oswa li pa valab ankò. Antre imèl ou pou jwenn yon nouvo lyen.',
      opening:'N ap ouvri pòtay ou…', wait:'N ap verifye lyen prive ou a.',
      lost:'Ou pa resevwa imèl la?', help:'Tcheke imèl endezirab yo. Sèvi ak menm adrès ou te itilize pou sesyon an. Si yon lòt moun te pran randevou a pou ou, sèvi ak imèl pa w antanke siyatè.',
      accessTitle:'Sesyon ou yon sèl kote', features:'Antre nan sesyon an, verifye peman an epi telechaje dokiman notarye ou yo.',
      privacy:'Pa pataje lyen ou.', support:'Ou bezwen èd?', email:'Ekri nou', terms:'Konfidansyalite ak kondisyon',
      refresh:'Rafrechi', close:'Fèmen pòtay la', title:'Randevou ou', loading:'N ap verifye randevou ou…', lang:'Lang',
      booker:'Kontak randevou a', signer:'Siyatè', receiver:'Moun k ap resevwa dokiman an', cancel:'Randevou anile',
      lose:'Fichye ou chwazi yo ap efase nan lis la. Kontinye?'
    },
    fr: {
      portal:'Espace client', open:'Accédez à votre séance', intro:'Saisissez l’adresse e-mail utilisée pour votre séance. Vous recevrez un lien privé. Aucun mot de passe nécessaire.',
      yourEmail:'Adresse e-mail', access:'Recevoir mon lien', pending:'Envoi…', sent:'Consultez vos e-mails',
      inbox:'Si cette adresse correspond à une séance, vous recevrez un e-mail de SafeNotarize. Appuyez sur le bouton dans le message pour accéder à votre espace.',
      limit:'Chaque bouton fonctionne une seule fois pendant 15 minutes.', resend:'Renvoyer l’e-mail', change:'Utiliser une autre adresse',
      emailInvalid:'Saisissez une adresse e-mail valide.', blocked:'La vérification a échoué. Réessayez ou contactez-nous.',
      busy:'Patientez une minute avant de réessayer.', retry:'Impossible de traiter votre demande. Réessayez ou contactez-nous.',
      invalid:'Ce lien a expiré ou n’est plus valide. Saisissez votre adresse pour en recevoir un autre.',
      opening:'Ouverture de votre espace…', wait:'Vérification de votre lien privé.',
      lost:'Vous n’avez pas reçu l’e-mail ?', help:'Vérifiez vos courriers indésirables et l’adresse utilisée pour la réservation. Si une autre personne a réservé pour vous, utilisez votre propre adresse de signataire.',
      accessTitle:'Votre séance au même endroit', features:'Rejoignez votre séance, vérifiez le paiement et téléchargez vos documents notariés.',
      privacy:'Gardez votre lien confidentiel.', support:'Besoin d’aide ?', email:'Nous contacter', terms:'Confidentialité et conditions',
      refresh:'Actualiser', close:'Fermer l’espace', title:'Votre rendez-vous', loading:'Vérification de votre réservation…', lang:'Langue',
      booker:'Contact de réservation', signer:'Signataire', receiver:'Destinataire du document', cancel:'Rendez-vous annulé',
      lose:'La sélection de fichiers sera perdue. Continuer ?'
    }
  }[locale];
  document.documentElement.lang = locale;
  document.title = (premium ? 'Notarize Now' : labels.portal) + ' | SafeNotarize';
  for (const el of document.querySelectorAll('[data-copy]')) {
    if (labels[el.dataset.copy]) el.textContent = labels[el.dataset.copy];
  }
  if (premium) byId('portal-entry').querySelector('[data-copy="portal"]').textContent = 'Notarize Now';
  const lang=byId('portal-language'), close=byId('portal-close');
  const entry=byId('portal-entry'), session=byId('portal-session'), error=byId('portal-error');
  const form=byId('portal-form'), input=byId('portal-email'), send=byId('portal-open'), challenge=byId('portal-check');
  const sent=byId('portal-sent'), resend=byId('portal-resend'), change=byId('portal-change');
  const heading=byId('entry-heading'), intro=byId('entry-intro'), help=byId('entry-help');
  const booking=query.get('booking');
  const fragment=new URLSearchParams(location.hash.slice(1));
  let opening=!booking && fragment.has('portal'), busy=false, previous='', cooldown=0, timer, ready;
  function home(language) {
    const params=new URLSearchParams();
    if (premium) params.set('service','premium');
    if (language!=='en') params.set('lang',language);
    return '/appointment.html' + (params.size?'?'+params:'');
  }
  const hasSelection=()=>!!document.querySelector('#appointment-documents input[type=file]')?.files.length;
  const forget=()=>{ try { sessionStorage.removeItem('sn_scheduled_access_'+booking); } catch {} };
  byId('appointment-title').textContent=labels.title;
  byId('schedule-status').textContent=labels.loading;
  lang.value=locale;
  lang.setAttribute('aria-label',labels.lang);
  lang.addEventListener('change',()=>{
    if(hasSelection()&&!confirm(labels.lose)){lang.value=locale;return;}
    const next=new URL(home(lang.value),location.origin);
    if(!session.hidden&&booking)next.searchParams.set('booking',booking);
    location.replace(next.href);
  });
  close.addEventListener('click',()=>{
    if(hasSelection()&&!confirm(labels.lose))return;
    session.hidden=true;
    forget();
    location.replace(home(locale));
  });
  function showEntry(invalid) {
    if(opening)return;
    entry.hidden=false;
    session.hidden=true;
    form.hidden=false;
    sent.hidden=true;
    heading.textContent=labels.open;
    intro.textContent=labels.intro;
    send.textContent=labels.access;
    help.hidden=false;
    if(invalid) {
      error.textContent=labels.invalid;
      forget();
      history.replaceState(null,'',home(locale));
    }
  }
  function showRole(role, refresh) {
    entry.hidden=true;
    session.hidden=false;
    byId('portal-role').textContent=role==='booker'?labels.booker:/^d/.test(role)?labels.receiver:labels.signer;
    const trigger=byId('portal-refresh');
    trigger.hidden=close.hidden=false;
    trigger.addEventListener('click',refresh);
  }
  async function post(path, data) {
    const result=await fetch(endpoint+path,{method:'POST',credentials:'omit',redirect:'error',
      cache:'no-store',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(25000),
      headers:{'content-type':'application/json'},body:JSON.stringify(data)});
    if(!result.ok)throw Error(String(result.status));
    return result.json();
  }
  async function proof() {
    const key=window.SN_SCHEDULED?.siteKey;
    if(!key)throw Error('unavailable');
    if(!window.turnstile) {
      ready ||= new Promise((resolve,reject)=>{
        const script=document.createElement('script');
        script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        const timeout=setTimeout(()=>{script.remove();reject(Error('403'));},15000);
        script.onload=()=>{clearTimeout(timeout);resolve();};
        script.onerror=()=>{clearTimeout(timeout);script.remove();reject(Error('403'));};
        document.head.append(script);
      }).catch(err=>{ready=null;throw err;});
      await ready;
    }
    let widget;
    try {
      return await new Promise((resolve,reject)=>{
        const fail=()=>{reject(Error('403'));return true;};
        const timeout=setTimeout(fail,120000);
        try {
          widget=window.turnstile.render(challenge,{sitekey:key,action:'portal_access',
            size:challenge.clientWidth<300?'compact':'normal',appearance:'interaction-only',execution:'execute',
            'response-field':false,callback:value=>{clearTimeout(timeout);resolve(value);},
            'error-callback':()=>{clearTimeout(timeout);return fail();},
            'timeout-callback':()=>{clearTimeout(timeout);fail();},
            'expired-callback':()=>{clearTimeout(timeout);fail();}});
          window.turnstile.execute(widget);
        } catch {clearTimeout(timeout);fail();}
      });
    } finally {
      if(widget!=null)window.turnstile?.remove(widget);
      challenge.replaceChildren();
    }
  }
  function remaining() {return Math.max(0,Math.ceil((cooldown-Date.now())/1000));}
  function tick() {
    const left=remaining();
    resend.disabled=busy||left>0;
    resend.textContent=left?labels.resend+' ('+left+'s)':labels.resend;
    if(!left)clearInterval(timer);
  }
  function showSent(email) {
    previous=email;
    form.hidden=true;
    sent.hidden=false;
    input.value='';
    heading.textContent=labels.sent;
    intro.textContent=labels.inbox;
    byId('portal-inbox').textContent=labels.limit;
    help.open=false;
    heading.focus();
    clearInterval(timer);
    cooldown=Date.now()+60000;
    timer=setInterval(tick,1000);
    tick();
  }
  async function requestLink(email) {
    if(busy||opening||entry.hidden)return;
    error.textContent='';
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254||!input.validity.valid) {
      error.textContent=labels.emailInvalid;
      input.setAttribute('aria-invalid','true');input.focus();return;
    }
    if(previous===email&&remaining()){error.textContent=labels.busy;return;}
    busy=true;
    send.disabled=resend.disabled=change.disabled=lang.disabled=true;
    send.textContent=labels.pending;
    input.readOnly=true;
    try {
      const turnstile=await proof();
      const result=await post('request',{email,lang:locale,service:premium?'premium':'all',turnstile});
      if(result.accepted!==true)throw Error('unavailable');
      showSent(email);
    } catch(err) {
      error.textContent=err.message==='403'?labels.blocked:err.message==='429'?labels.busy:labels.retry;
    } finally {
      busy=false;
      send.disabled=change.disabled=lang.disabled=input.readOnly=false;
      send.textContent=labels.access;
      tick();
    }
  }
  form.addEventListener('submit',event=>{event.preventDefault();requestLink(input.value.trim().toLowerCase());});
  input.addEventListener('input',()=>{error.textContent='';input.removeAttribute('aria-invalid');});
  change.addEventListener('click',()=>{
    if(busy)return;
    showEntry(false);error.textContent='';input.value='';input.focus();
  });
  resend.addEventListener('click',()=>{
    if(busy||remaining()||!previous)return;
    showEntry(false);input.value=previous;requestLink(previous);
  });
  // Exchange the short-lived email button for an existing role-specific session.
  // The server cannot supply a destination host and no grant goes in the query.
  async function openButton(token) {
    history.replaceState(null,'',home(locale));
    session.hidden=form.hidden=sent.hidden=help.hidden=lang.disabled=true;
    entry.hidden=false;
    heading.textContent=labels.opening;
    intro.textContent=labels.wait;
    try {
      if(!/^[a-f0-9]{64}$/.test(token||''))throw Error('401');
      const {id,service,resume}=await post('open',{token});
      const scheduled=service==='scheduled';
      if(!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(id||'')||
        !(scheduled?/^\d{10}\.(?:booker|primary|s[123]|d[01])\.[a-f0-9]{64}$/.test(resume||''):
          service==='now'&&/^\d{10}\.[a-f0-9]{64}$/.test(resume||'')))throw Error('401');
      const target=new URL(scheduled?'/appointment.html':'/premium-complete.html',scheduled?location.origin:provider);
      target.searchParams.set(scheduled?'booking':'order',id);
      if(locale!=='en')target.searchParams.set('lang',locale);
      target.hash='resume='+resume;
      location.replace(target.href);
    } catch(err) {
      opening=false;lang.disabled=false;
      showEntry(false);
      error.textContent=err.message==='401'?labels.invalid:err.message==='429'?labels.busy:labels.retry;
    }
  }
  window.addEventListener('hashchange',()=>{
    const hash=new URLSearchParams(location.hash.slice(1));
    if(hash.has('resume')||hash.has('portal')){session.hidden=true;location.reload();}
  });
  window.addEventListener('pagehide',()=>{input.value='';previous='';session.hidden=true;clearInterval(timer);});
  window.addEventListener('pageshow',e=>{if(e.persisted)location.reload();});
  window.SafeNotarizePortal=Object.freeze({showEntry,showRole});
  if(opening)openButton(fragment.get('portal'));
  else if(!booking&&!location.hash)showEntry(false);
})();
