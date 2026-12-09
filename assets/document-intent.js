(() => {
  'use strict';

  // Fixed public categories only. Never copy arbitrary query text into the page or an order.
  const labels = Object.freeze({
    affidavit: 'Affidavit',
    'power-of-attorney': 'Power of attorney',
    'child-travel-consent': 'Child travel consent'
  });
  const params = new URLSearchParams(location.search);
  const type = params.get('document_type') || '';
  const label = Object.hasOwn(labels, type) ? labels[type] : '';
  const ht = params.get('lang') === 'ht';
  const translations = { affidavit: 'Afidavit', 'power-of-attorney': 'Pwokirasyon', 'child-travel-consent': 'Konsantman pou vwayaj timoun' };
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
