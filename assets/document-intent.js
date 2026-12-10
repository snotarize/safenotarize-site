(() => {
  'use strict';

  // Fixed public categories only. Never copy arbitrary query text into the page or an order.
  const labels = Object.freeze({
    affidavit: 'Affidavit',
    'power-of-attorney': 'Power of attorney',
    'child-travel-consent': 'Child travel consent',
    'vehicle-release': 'Vehicle release authorization',
    'vehicle-use': 'Vehicle use authorization',
    'proof-of-residency': 'Proof of residency letter',
    'proof-of-residency-affidavit': 'Proof of residency affidavit',
    'financial-support': 'Financial support letter',
    'letter-of-authorization': 'Letter of authorization'
  });
  const params = new URLSearchParams(location.search);
  const type = params.get('document_type') || '';
  const label = Object.hasOwn(labels, type) ? labels[type] : '';
  const ht = params.get('lang') === 'ht' || document.documentElement?.lang === 'ht';
  const translations = { affidavit: 'Afidavit', 'power-of-attorney': 'Pwokirasyon', 'child-travel-consent': 'Konsantman pou vwayaj timoun',
    'vehicle-release': 'Otorizasyon pou rekipere machin', 'vehicle-use': 'Otorizasyon pou sèvi ak machin',
    'proof-of-residency': 'Lèt prèv rezidans', 'proof-of-residency-affidavit': 'Afidavi prèv rezidans',
    'financial-support': 'Lèt sipò finansye', 'letter-of-authorization': 'Lèt otorizasyon' };
  for (const element of document.querySelectorAll('[data-sn-document-context]')) {
    if (!label) continue;
    element.textContent = ht ? 'Dokiman: ' + translations[type] : 'Your document: ' + label;
    element.hidden = false;
  }
  // Own-document POA requests use the existing notes field, not a new PDF handoff type.
  window.SafeNotarizeDocumentIntent = Object.freeze({
    note: () => label ? 'Document requested: ' + label + '.' : ''
  });
})();
