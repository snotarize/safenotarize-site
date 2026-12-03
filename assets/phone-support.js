(() => {
  'use strict';
  const panels = document.querySelectorAll('[data-sn-call-support]');
  if (!panels.length) return;
  const hint = new URLSearchParams(location.search).get('lang');
  const language = hint === 'ht' ? 'ht' : (document.documentElement.lang || 'en').slice(0, 2);
  const copy = {
    en: {
      booking: 'Need help getting started?', upload: 'Need help uploading your document?', document: 'Need help before you start?',
      session: 'Trouble joining or verifying your ID?', checkout: 'Need help with your session or document?',
      hours: 'Phone support: Mon–Fri 9 AM–8 PM; Sat 10 AM–5 PM Eastern. Closed Sundays.',
      call: 'Call (407) 494-2083', label: 'Call SafeNotarize at (407) 494-2083'
    },
    ht: {
      booking: 'Ou bezwen èd pou kòmanse?', upload: 'Ou bezwen èd pou voye dokiman ou?', document: 'Ou bezwen èd anvan ou kòmanse?',
      session: 'Ou gen pwoblèm pou antre oswa verifye idantite ou?', checkout: 'Ou bezwen èd ak sesyon ou oswa dokiman ou?',
      hours: 'Sèvis telefòn: Lendi–Vandredi 9 AM–8 PM; Samdi 10 AM–5 PM, lè Lès. Fèmen dimanch.',
      call: 'Rele (407) 494-2083', label: 'Rele SafeNotarize nan (407) 494-2083'
    },
    fr: {
      booking: 'Besoin d’aide pour commencer ?', upload: 'Besoin d’aide pour envoyer votre document ?', document: 'Besoin d’aide avant de commencer ?',
      session: 'Un problème pour rejoindre la session ou vérifier votre identité ?', checkout: 'Besoin d’aide pour votre session ou votre document ?',
      hours: 'Assistance téléphonique : lun.–ven. 9 h–20 h ; sam. 10 h–17 h, heure de l’Est. Fermé le dimanche.',
      call: 'Appeler le (407) 494-2083', label: 'Appeler SafeNotarize au (407) 494-2083'
    }
  }[language] || null;
  if (!copy) return;
  for (const panel of panels) {
    const kind = panel.getAttribute('data-sn-call-support');
    const title = panel.querySelector('[data-sn-call-copy]');
    const hours = panel.querySelector('[data-sn-call-hours]');
    const label = panel.querySelector('[data-sn-call-label]');
    const link = panel.querySelector('a[href="tel:+14074942083"]');
    if (title && Object.hasOwn(copy, kind)) title.textContent = copy[kind];
    if (hours) hours.textContent = copy.hours;
    if (label) label.textContent = copy.call;
    if (link) link.setAttribute('aria-label', copy.label);
  }
})();
