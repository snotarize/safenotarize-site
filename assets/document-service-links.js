const context = new URLSearchParams(location.search);
// A previous service choice is not a commitment after preparing a document.
export const selectedService = '';

export function documentBookingUrl({ language, documentType, saved = false, documentSource = documentType ? 'official' : 'own' }) {
  const lang = language === 'ht' || context.get('lang') === 'ht' ? 'ht'
    : language === 'fr' || context.get('lang') === 'fr' ? 'fr' : 'en';
  const path = lang === 'ht' ? '/start-ht.html' : lang === 'fr' ? '/start-fr.html' : '/start.html';
  const query = new URLSearchParams();
  query.set('document_source', saved ? 'library' : ['own', 'official'].includes(documentSource) ? documentSource : 'own');
  if (/^[a-z0-9-]{1,64}$/.test(documentType || '')) query.set('document_type', documentType);
  if (lang !== 'en') query.set('lang', lang);
  if (context.get('booking_type') === 'other') query.set('booking_type', 'other');
  for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'gclid', 'gbraid', 'wbraid']) {
    const value = context.get(key);
    if (value && /^[a-zA-Z0-9_.-]{1,256}$/.test(value) && !(key === 'utm_content' && /^rec[A-Za-z0-9]+$/.test(value))) query.set(key, value);
  }
  return path + '?' + query;
}

for (const link of document.querySelectorAll('a[data-document-booking]')) {
  link.href = documentBookingUrl({
    language: document.documentElement.lang,
    documentType: link.dataset.documentBooking
  });
}
