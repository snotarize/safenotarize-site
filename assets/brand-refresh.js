(() => {
  'use strict';
  // Static links are usable without JS; only neutral document handoffs open a modal.
  const here = new URL(location.href);
  const keys = ['utm_source','utm_medium','utm_campaign','utm_content','gclid','gbraid','wbraid'];
  const localPaths = /^\/(?:start(?:-ht|-fr)?\.html|premium\.html|schedule\.html|documents\/(?:library(?:-ht)?\.html|create(?:-ht)?\.html|create\/[a-z0-9-]+\.html))$/;
  const validType = value => /^[a-z0-9-]{1,64}$/.test(value || '');
  const clean = (key, value) => value && /^[A-Za-z0-9_.-]{1,256}$/.test(value) && !(key === 'utm_content' && /^rec[A-Za-z0-9]+$/.test(value));
  const language = (url = here) => ['ht','fr'].includes(url.searchParams.get('lang')) ? url.searchParams.get('lang') :
    /start-ht|library-ht|create-ht|\/ht\//.test(url.pathname) ? 'ht' : /start-fr/.test(url.pathname) ? 'fr' :
    ['ht','fr'].includes(here.searchParams.get('lang')) ? here.searchParams.get('lang') : ['ht','fr'].includes(document.documentElement.lang) ? document.documentElement.lang : 'en';
  function publicContext(target, source = here) {
    for (const key of keys) {
      const value = source.searchParams.get(key) || here.searchParams.get(key);
      if (clean(key, value)) target.searchParams.set(key,value);
    }
    if (source.searchParams.get('booking_type') === 'other' || here.searchParams.get('booking_type') === 'other') target.searchParams.set('booking_type','other');
    const lang = language(source);
    if (lang !== 'en') target.searchParams.set('lang',lang);
    return target;
  }
  const relative = url => url.pathname + url.search + url.hash;
  function routes(fallback) {
    let source;
    try { source = new URL(fallback,location.origin); } catch { return null; }
    if (source.origin !== location.origin || !/^\/start(?:-ht|-fr)?\.html$/.test(source.pathname)) return null;
    if (source.searchParams.has('order_id') || source.searchParams.has('access') || source.searchParams.get('flow') === 'scheduled_v1') return null;
    const type = source.searchParams.get('document_type');
    const kind = source.searchParams.get('document_source');
    const doc = ['library','generated','template'].includes(kind) && validType(type) ? 'library' : kind === 'official' ? 'official' : 'own';
    return Object.fromEntries(['premium','regular'].map(service => {
      const next = new URL(service === 'premium' ? '/premium.html' : '/schedule.html',location.origin);
      next.searchParams.set('service',service);
      next.searchParams.set('document_source',doc);
      if (service === 'regular') next.searchParams.set('document_ready','1');
      if (validType(type)) next.searchParams.set('document_type',type);
      return [service,relative(publicContext(next, source))];
    }));
  }
  const copy = {
    en:{title:'When do you need a notary?',intro:'Choose the option that works best for you.',now:'Notarize now',nowDetail:'Connect with a notary as soon as one is available.',later:'Schedule your notary',laterDetail:'Choose an appointment time that works for you.',foot:'You will see the price and details before confirming.',close:'Close'},
    ht:{title:'Kilè ou bezwen yon notè?',intro:'Chwazi opsyon ki pi bon pou ou.',now:'Notarye kounye a',nowDetail:'Konekte ak yon notè ki disponib.',later:'Pran randevou ak notè ou',laterDetail:'Chwazi yon lè ki bon pou ou.',foot:'W ap wè pri ak detay yo anvan ou konfime.',close:'Fèmen'},
    fr:{title:'Quand avez-vous besoin d’un notaire ?',intro:'Choisissez l’option qui vous convient.',now:'Notariser maintenant',nowDetail:'Contactez un notaire dès qu’il est disponible.',later:'Planifier un rendez-vous',laterDetail:'Choisissez une date et une heure qui vous conviennent.',foot:'Vous verrez le prix et les détails avant de confirmer.',close:'Fermer'}
  };
  function measure(service,choice='own') {
    try {
      const attribution=window.SafeNotarizeOrderAttribution;
      if (attribution?.serviceSelected) attribution.serviceSelected(service);
      else window.SafeNotarizeAnalytics?.serviceSelected?.(service);
      window.SafeNotarizeAnalytics?.documentChoiceSelected?.(service,choice);
    } catch { /* Optional analytics must never gate booking. */ }
  }
  let dialog,trigger;
  function open(fallback,from=document.activeElement) {
    const targets=routes(fallback);
    // Native navigation remains the safe fallback for older browsers.
    if (!targets || typeof HTMLDialogElement === 'undefined' || typeof HTMLDialogElement.prototype.showModal !== 'function') return false;
    if (!dialog) {
      dialog=document.createElement('dialog');dialog.id='sn-service-dialog';dialog.setAttribute('aria-labelledby','sn-modal-title');
      dialog.innerHTML='<div class="sn-dialog-inner"><div class="sn-dialog-top"><h2 id="sn-modal-title"></h2><button type="button" class="sn-dialog-close">×</button></div><p class="sn-dialog-intro"></p><div class="sn-modal-options"><a class="sn-brand-button" data-sn-modal-service="premium"><strong></strong><small></small></a><a class="sn-brand-button sn-brand-schedule" data-sn-modal-service="regular"><strong></strong><small></small></a></div><p class="sn-dialog-foot"></p></div>';
      document.body.append(dialog);
      dialog.querySelector('button').addEventListener('click',()=>dialog.close());
      dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
      dialog.addEventListener('close',()=>{if(trigger?.isConnected)trigger.focus({preventScroll:true});});
      dialog.querySelectorAll('[data-sn-modal-service]').forEach(a=>a.addEventListener('click',()=>measure(a.dataset.snModalService,new URL(a.href).searchParams.get('document_source')==='library'?'template':'own')));
    }
    if (dialog.open) dialog.close();
    const lang=language(new URL(fallback,location.origin)),labels=copy[lang];
    dialog.lang=lang;trigger=from;
    dialog.querySelector('h2').textContent=labels.title;
    dialog.querySelector('.sn-dialog-intro').textContent=labels.intro;
    const close=dialog.querySelector('button');close.setAttribute('aria-label',labels.close);
    const now=dialog.querySelector('[data-sn-modal-service="premium"]'),later=dialog.querySelector('[data-sn-modal-service="regular"]');
    now.href=targets.premium;later.href=targets.regular;
    now.querySelector('strong').textContent=labels.now;now.querySelector('small').textContent=labels.nowDetail;
    later.querySelector('strong').textContent=labels.later;later.querySelector('small').textContent=labels.laterDetail;
    dialog.querySelector('.sn-dialog-foot').textContent=labels.foot;
    dialog.showModal();now.focus();return true;
  }
  window.SafeNotarizeServiceModal=Object.freeze({open,openOrNavigate(fallback){
    if (open(fallback)) return;
    const alternatives = routes(fallback);
    if (!alternatives) return;
    const chosen = new URL(alternatives.premium,location.origin);
    chosen.pathname = language(chosen)==='ht' ? '/start-ht.html' : language(chosen)==='fr' ? '/start-fr.html' : '/start.html';
    chosen.searchParams.delete('service'); chosen.searchParams.delete('document_ready');
    location.assign(relative(chosen));
  }});
  function decorate() {
    for (const a of document.querySelectorAll('a[data-sn-direct-route],a[data-sn-template-route]')) {
      let target;try{target=new URL(a.getAttribute('href'),location.origin);}catch{continue;}
      if(target.origin!==location.origin || !localPaths.test(target.pathname))continue;
      const service=a.dataset.snDirectRoute;
      if(service && !['premium','regular'].includes(service))continue;
      const next=new URL(target.pathname,location.origin);
      for (const k of ['service','document_source','document_type','document_ready','type','booking_type','lang']){
        const v=target.searchParams.get(k);
        if(v && /^[a-z0-9-]{1,64}$/.test(v))next.searchParams.set(k,v);
      }
      publicContext(next,target); next.hash=target.hash;
      a.setAttribute('href',relative(next));
    }
  }
  decorate();
  // Delegation covers generated links added dynamically by the library/editor.
  document.addEventListener('click',event=>{
    const a=event.target.closest?.('a[href]');
    if(!a || event.defaultPrevented || event.button!==0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || a.target==='_blank' || a.hasAttribute('download'))return;
    if(a.hasAttribute('data-sn-direct-route')){measure(a.dataset.snDirectRoute);return;}
    const isDocument=/^\/documents\//.test(here.pathname);
    let target;try{target=new URL(a.href,location.origin);}catch{return;}
    if(!a.hasAttribute('data-sn-service-modal') && !(isDocument && target.origin===location.origin && /^\/start(?:-ht|-fr)?\.html$/.test(target.pathname)))return;
    if(open(a.href,a))event.preventDefault();
  });
  document.addEventListener('click',event=>{for(const menu of document.querySelectorAll('.sn-brand-nav-menu[open]'))if(!menu.contains(event.target))menu.open=false;});
  document.addEventListener('keydown',event=>{if(event.key==='Escape')for(const menu of document.querySelectorAll('.sn-brand-nav-menu[open]')){menu.open=false;menu.querySelector('summary')?.focus();}});
})();
