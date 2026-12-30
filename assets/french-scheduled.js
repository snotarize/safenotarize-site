(() => {
  'use strict';
  const params = new URLSearchParams(location.search);
  if (params.get('lang') !== 'fr' || !/^\/(?:schedule|book|appointment)(?:\.html)?$/.test(location.pathname)) return;
  if (/^\/book/.test(location.pathname) && params.get('flow') !== 'scheduled_v1') return;
  document.documentElement.lang = 'fr';
  const phrases = new Map(Object.entries({
    'Back to service options':'Retour aux services',
    'Choose an available time, then upload your document and complete your booking details.':'Choisissez une heure, puis ajoutez vos documents et vos coordonnées.',
    'Mon–Fri 9 AM–8 PM · Sat 10 AM–5 PM Eastern. Closed Sundays.':'Lun–ven : 9 h–20 h · Sam : 10 h–17 h, heure de l’Est des États-Unis. Fermé le dimanche.',
    'Selecting a time does not reserve it. Your appointment is confirmed after you submit your booking.':'Votre rendez-vous sera confirmé après l’envoi de votre réservation.',
    'Need help? Call (407) 494-2083':'Besoin d’aide ? Appelez le (407) 494-2083',
    'Call SafeNotarize':'Appeler SafeNotarize', 'Call us':'Appelez-nous', 'Questions? Call us':'Une question ? Appelez-nous',
    'Your appointment':'Votre rendez-vous', 'Checking your booking…':'Vérification de votre réservation…',
    'Complete your booking':'Confirmez votre réservation', 'Booking details':'Détails du rendez-vous',
    'Starts at $25 for 1 signer and 2 stamps.':'À partir de 25 $ pour 1 signataire et 2 sceaux.',
    'I am signing':'Je suis signataire', 'Booking for someone else':'Je réserve pour quelqu’un d’autre', 'Selected':'Sélectionné',
    'Choose this if you are one of the people signing the document.':'Choisissez cette option si vous signez le document.',
    'You will receive your own invitation to join at your scheduled time.':'Vous recevrez votre lien personnel pour rejoindre la séance à l’heure prévue.',
    'Choose this only if you will NOT sign the document.':'Choisissez cette option si vous ne signez pas le document.',
    'You are arranging the session for another person. The signer will receive the session invitation.':'Vous organisez la séance pour une autre personne. Le signataire recevra son invitation.',
    'Booking contact':'Personne qui réserve', 'Primary signer':'Signataire principal', 'Required':'Obligatoire',
    'Your name':'Votre nom', 'Your email':'Votre adresse e-mail', 'Your phone':'Votre téléphone',
    'Full name':'Nom complet', 'Email address':'Adresse e-mail', 'Phone number':'Téléphone',
    'Signer location':'Situation des signataires', 'Is any signer outside the U.S. or unable to verify with an SSN?':'Un signataire se trouve-t-il hors des États-Unis ou doit-il vérifier son identité sans SSN ?',
    'No':'Non', 'Yes':'Oui', 'Not sure':'Je ne sais pas', 'Extra people':'Participants supplémentaires', 'Optional':'Facultatif',
    '+ Add signer':'+ Ajouter un signataire', '+ Add witness':'+ Ajouter un témoin', '+ Add observer':'+ Ajouter un observateur',
    'Remove':'Retirer', 'Witness option':'Option de témoin', 'SafeNotarize provides witness':'Témoin fourni par SafeNotarize',
    'Client provides witness':'J’apporte mon témoin', 'Witness name':'Nom du témoin', 'Witness email':'E-mail du témoin',
    'Observer full name':'Nom de l’observateur', 'Observer email':'E-mail de l’observateur', 'Observer phone':'Téléphone de l’observateur',
    'Current estimate':'Estimation', 'Updates live':'Mise à jour automatique', 'Estimated total':'Total estimé',
    'Extra stamps needed?':'Sceaux supplémentaires ?', 'No extra stamps':'Aucun sceau supplémentaire',
    'Basic and international sessions include 1 signer and 2 stamps. This is only an estimate; your final invoice may change if the document needs more stamps or special handling.':'Les séances incluent 1 signataire et 2 sceaux. Le montant final dépend des participants et des besoins du document.',
    'Continue':'Continuer', 'Back':'Retour', 'Invoice & document delivery':'Facture et document final',
    'Who should receive the invoice?':'Qui doit recevoir la facture ?', 'Who should receive the completed document?':'Qui doit recevoir le document final ?',
    'Person booking/payer':'Personne qui réserve ou paie', 'Someone else':'Une autre personne', 'Both':'Les deux',
    'Invoice recipient name':'Nom du destinataire de la facture', 'Invoice recipient email':'E-mail du destinataire de la facture',
    'Document recipient name':'Nom du destinataire du document', 'Document recipient email':'E-mail du destinataire du document',
    'Notes or special instructions':'Précisions ou instructions', 'Person booking or paying':'Personne qui réserve ou paie',
    'Primary signer full name':'Nom complet du signataire principal', 'Additional signer full name':'Nom complet du signataire supplémentaire',
    'Name':'Nom', 'Need help getting started?':'Besoin d’aide ?',
    'Phone support: Mon–Fri 9 AM–8 PM; Sat 10 AM–5 PM Eastern. Closed Sundays.':'Assistance : lun–ven 9 h–20 h, sam 10 h–17 h, heure de l’Est. Fermé le dimanche.',
    'Open your booking':'Ouvrir ma réservation', 'Payment':'Paiement', 'Documents':'Documents',
    'Reschedule':'Changer le rendez-vous', 'Cancel appointment':'Annuler le rendez-vous',
    'Notarization completed':'Séance terminée', 'Appointment canceled':'Rendez-vous annulé',
    'Your document has been received.':'Vos documents ont été reçus.',
    'Your document is still needed. Upload it before your appointment.':'Ajoutez vos documents avant votre rendez-vous.',
    'Open the secure booking link in your confirmation email.':'Ouvrez le lien personnel dans votre e-mail de confirmation.',
    'Your final price is confirmed. SafeNotarize will send an invoice for the remaining balance.':'Votre prix final est confirmé. SafeNotarize vous enverra une facture pour le solde.',
    'Unused prepayments are reviewed for refund if the appointment is canceled. No new cancellation fee applies.':'En cas d’annulation, les avances non utilisées sont examinées en vue d’un remboursement. Aucun nouveau frais d’annulation ne s’applique.',
    'Your appointment is still confirmed. Payment was not completed. Please pay before or during your appointment.':'Votre rendez-vous reste confirmé. Le paiement n’a pas abouti ; veuillez payer avant ou pendant votre rendez-vous.'
  }));
  function translate(value) {
    const key = value.trim();
    let next = phrases.get(key);
    if (!next && /^(Additional signer|Witness|Observer) \d+$/.test(key)) next = key.replace('Additional signer','Signataire supplémentaire').replace('Witness','Témoin').replace('Observer','Observateur');
    if (!next && /^\d+ extra stamps?$/.test(key)) next = key.replace(/extra stamps?/, 'sceau(x) supplémentaire(s)');
    return next ? value.replace(key, next) : value;
  }
  function localize() {
    const roots = document.querySelectorAll('.schedule-shell, #booking-form, [data-sn-intake-heading], .sn-customer-header, .sn-call-support, #schedule-back');
    for (const root of roots) {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const text = walker.currentNode;
        if (text.parentElement?.closest('script,style,textarea,input,[data-customer-value]')) continue;
        const next = translate(text.nodeValue); if (next !== text.nodeValue) text.nodeValue = next;
      }
      for (const input of root.querySelectorAll('[placeholder]')) { const value = input.getAttribute('placeholder'), next = translate(value); if (value !== next) input.setAttribute('placeholder', next); }
    }
  }
  localize();
  const observer = new MutationObserver(localize); observer.observe(document.body, { childList:true, subtree:true });
  const form = document.getElementById('booking-form');
  if (form && !document.getElementById('french-session-notice')) {
    const notice = document.createElement('p'); notice.id = 'french-session-notice'; notice.className = 'schedule-summary french-session-notice';
    notice.textContent = 'Séance en français avec Berry — votre préférence sera transmise avec la réservation.';
    form.querySelector('.panel-pad')?.prepend(notice);
  }
})();
