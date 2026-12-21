import {officialWizard,splitGridFieldset} from './official-wizard.js?v=20261221-2';
import { documentBookingUrl, selectedService } from '../document-service-links.js?v=20261217-choices';
import { buildCountyPdf, countyDate, countyForm } from './orange-county-forms.js?v=20261221-2';

const query = new URLSearchParams(location.search);
const ht = query.get('lang') === 'ht';
const language = ht ? 'ht' : 'en';
const text = (english, creole) => ht ? creole : english;
const byId = id => document.getElementById(id);
const documentType = location.pathname.endsWith('/ps-1583.html') ? 'ps-1583' : query.get('type');
const definition = countyForm(documentType);

document.documentElement.lang = language;
if (ht) {
  document.title = 'Fòm Ofisyèl Konte Orange | SafeNotarize';
  for (const node of document.querySelectorAll('[data-ht]')) node.textContent = node.dataset.ht;
  byId('home-link').href = '/ht.html';
}
byId('library-link').href = `/documents/library${ht ? '-ht' : ''}.html${selectedService ? `?service=${selectedService}` : ''}`;
for(const link of document.querySelectorAll('[data-county-option]')){const q=new URLSearchParams({type:link.dataset.countyOption});if(ht)q.set('lang','ht');link.href='?'+q;}
if (definition) mountEditor();

function renderGroup(group) {
  const fieldset = document.createElement('fieldset');
  const legend = document.createElement('legend');
  legend.textContent = text(...group.title);
  const grid = document.createElement('div');
  grid.className = 'fields';
  for (const field of group.fields) {
    const row = document.createElement('div');
    if (field.wide) row.className = 'wide';
    const label = document.createElement('label');
    label.htmlFor = field.id;
    label.textContent = text(...field.label);
    const input = document.createElement(field.options?'select':field.multiline ? 'textarea' : 'input');
    if(field.options){const empty=document.createElement('option');empty.value='';empty.textContent=text('Choose an option','Chwazi yon opsyon');input.append(empty);for(const option of field.options){const item=document.createElement('option');item.value=option.value;item.textContent=text(...option.label);input.append(item);}}
    input.id = field.id;
    input.required = field.required === true;
    if (field.type) input.type = field.type;
    if (field.inputMode) input.inputMode = field.inputMode;
    row.append(label, input);
    if (field.hint) {
      const hint = document.createElement('small');
      hint.id = `${field.id}-hint`;
      hint.textContent = text(...field.hint);
      input.setAttribute('aria-describedby', hint.id);
      row.append(hint);
    }
    grid.append(row);
  }
  fieldset.append(legend, grid);
  return fieldset;
}

function mountEditor() {
  const { title, intro, filename, template, source, recording, groups, optionalGroups = [] } = definition;
  const isTermination = documentType === 'notice-of-termination';
  const allGroups = [...groups, ...optionalGroups];
  const form = byId('county-form');
  const review = byId('review');
  const download = byId('pdf-copy');
  const formStatus = byId('form-status');
  const handoffStatus = byId('handoff-status');
  const next = byId('continue-button');
  const edit = byId('edit-button');
  const reviewButton = byId('review-button');
  const manualUpload = byId('manual-upload');
  const completedForm = byId('completed-form-link');
  const postal = documentType==='ps-1583';
  const handoff = window.SafeNotarizeDocumentHandoff;
  const templateUrl = new URL(template, import.meta.url);
  let sourceBytes;
  let pdf;

  document.title = `${text(...title)} | SafeNotarize`;
  byId('form-title').textContent = text(...title);
  byId('form-intro').textContent = text(...intro);
  byId('termination-rules').hidden = !isTermination;
  byId('official-pdf').href = source;
  byId('recording-link').href = recording;
  if(postal){byId('recording-link').textContent=text('USPS instructions (page 2)','Enstriksyon USPS (paj 2)');byId('county-resources').querySelector('#official-pdf').textContent=text('Open USPS official PDF','Louvri PDF USPS');}
  byId('county-resources').hidden = false;
  byId('county-chooser').hidden = true;
  byId('upload-link').href = completedForm.href = documentBookingUrl({ language, documentType });
  completedForm.hidden = false;
  download.download = filename;
  form.prepend(...groups.map(renderGroup));
  if(optionalGroups.length){
    const choice=document.createElement('fieldset'),legend=document.createElement('legend');
    legend.textContent=text('Any additional sections?','Gen lòt seksyon?');choice.append(legend);
    const hint=document.createElement('p');hint.className='section-note';hint.textContent=text('Select only the sections that apply to you. You can skip this step if none apply.','Chwazi sèlman seksyon ki aplikab pou ou. Si okenn pa aplikab, kontinye.');choice.append(hint);
    form.querySelector('.privacy').before(choice);
    const entries=[];
    optionalGroups.forEach((group,i)=>{
      const label=document.createElement('label'),toggle=document.createElement('input'),span=document.createElement('span');
      label.className='checkbox';toggle.type='checkbox';toggle.id='optional-group-'+i;span.textContent=text(...group.title);label.append(toggle,span);choice.append(label);
      const section=renderGroup(group), fields=section.querySelector('.fields'),rows=[...fields.children];
      form.querySelector('.privacy').before(section);splitGridFieldset(section,4,ht);
      const chunks=[section];let cursor=section.nextElementSibling;
      while(cursor?.tagName==='FIELDSET' && cursor!==choice && cursor.querySelector('legend')?.textContent.startsWith(text(...group.title)+' —')){chunks.push(cursor);cursor=cursor.nextElementSibling;}
      const sync=()=>chunks.forEach(el=>{el.hidden=el.disabled=!toggle.checked;
        if(postal && [0,1,2,4].includes(i)){for(const control of el.querySelectorAll('input,select')){if(!/Middle|Expiry|State|Zip|registration/i.test(control.id))control.required=toggle.checked;}}
      });
      toggle.addEventListener('input',sync);sync();entries.push({toggle,sync});
    });
    if(postal){
      const service=byId('service');
      const updateBusiness=()=>{if(service.value==='business'&&entries[4]){entries[4].toggle.checked=true;entries[4].sync();entries[4].toggle.disabled=true;}else if(entries[4])entries[4].toggle.disabled=false;};
      service.addEventListener('input',updateBusiness);updateBusiness();
      for(const entry of entries.slice(0,3))entry.toggle.addEventListener('input',()=>{for(const other of entries.slice(0,3)){other.toggle.checked=entry.toggle.checked;other.sync();}});
    }
  }
  const inputs = [...form.querySelectorAll('input:not([type=checkbox]), textarea, select')];

  function showReview(values) {
    const details = byId('review-details');
    details.replaceChildren();
    for (const group of allGroups) {
      const filled = group.fields.filter(field => values[field.id]);
      if (!filled.length) continue;
      const section = document.createElement('div');
      const heading = document.createElement('h3');
      heading.textContent = text(...group.title);
      const list = document.createElement('dl');
      for (const field of filled) {
        const key = document.createElement('dt');
        const value = document.createElement('dd');
        key.textContent = text(...field.label);
        value.textContent = field.options?text(...field.options.find(o=>o.value===values[field.id]).label):values[field.id];
        list.append(key, value);
      }
      section.append(heading, list);
      details.append(section);
    }
    byId('bond-note').hidden = !(values.surety || values.bondAmount || values.suretyAddress || values.suretyPhone);
    download.href = URL.createObjectURL(pdf);
    form.hidden = true;
    review.hidden = false;
    completedForm.hidden = false;
    next.hidden = false;
    manualUpload.hidden = true;
    handoffStatus.textContent = !handoff?.enabled()
      ? text('Download your PDF to continue.', 'Telechaje PDF ou a pou w kontinye.') : '';
    byId('review-title').focus();
  }

  async function loadTemplate() {
    const response = await fetch(templateUrl);
    if (!response.ok) throw new Error('County template unavailable');
    return response.arrayBuffer();
  }

  form.addEventListener('invalid', event => {
    const details = event.target.closest('details');
    if (details) details.open = true;
  }, true);

  form.addEventListener('input', event => {
    event.target.setCustomValidity?.('');
    formStatus.textContent = '';
  });

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (reviewButton.disabled) return;
    const values = {};
    for (const input of inputs) {
      if(input.matches(':disabled'))continue;
      const value = input.value.trim().replace(/\s+/gu, ' ').normalize('NFC');
      if (input.required && !value) {
        input.setCustomValidity(text('Complete this field.', 'Ranpli espas sa a.'));
        input.reportValidity();
        return;
      }
      values[input.id] = value && input.type === 'date' ? countyDate(value) : value;
    }

    const editable=inputs.filter(input=>!input.matches(':disabled'));
    for (const input of editable) input.disabled = true;
    reviewButton.disabled = true;
    formStatus.textContent = text('Preparing your PDF…', 'N ap prepare PDF ou a…');
    let failure;
    try {
      const [bytes] = await Promise.all([
        sourceBytes || loadTemplate(), import('./vendor/pdf-lib-1.17.1.min.js')
      ]);
      sourceBytes = bytes;
      pdf = new Blob([await buildCountyPdf(bytes, definition, values, window.PDFLib)], { type: 'application/pdf' });
      formStatus.textContent = '';
      showReview(values);
    } catch (error) {
      failure = error;
    } finally {
      for (const input of editable) input.disabled = false;
      reviewButton.disabled = false;
    }
    if (failure) {
      completedForm.hidden = false;
      const field = failure.field && byId(failure.field);
      if (field) {
        formStatus.textContent = failure.reason === 'characters'
          ? text('This entry uses a character this editor can’t print. Open the county PDF below to prepare the form.', 'Gen yon karaktè PDF sa a pa ka montre. Louvri PDF konte a anba a pou prepare fòm nan.')
          : text('This entry exceeds the space on the county form. Open the county PDF below if you need to keep the full entry.', 'Sa ou antre a depase espas ki sou fòm konte a. Louvri PDF konte a anba a si ou bezwen mete tout enfòmasyon yo.');
        field.setCustomValidity(formStatus.textContent);
        field.reportValidity();
      } else {
        formStatus.textContent = text('We couldn’t prepare the PDF. Try again or open the official PDF below.', 'Nou pa t kapab prepare PDF la. Eseye ankò oswa louvri PDF ofisyèl la anba a.');
      }
    }
  });

  edit.addEventListener('click', () => {
    handoff?.clearPending?.();
    URL.revokeObjectURL(download.href);
    download.removeAttribute('href');
    pdf = null;
    review.hidden = true;
    form.hidden = false;
    inputs[0].focus();
  });

  next.addEventListener('click', async () => {
    if (next.disabled || !pdf) return;
    if(!handoff?.enabled()){manualUpload.hidden=false;handoffStatus.textContent=text('Download the PDF, then continue with your downloaded copy.','Telechaje PDF la epi kontinye ak kopi ou a.');return;}
    next.disabled = edit.disabled = true;
    handoffStatus.textContent = text('Sending your PDF securely…', 'N ap voye PDF ou a an sekirite…');
    try {
      await handoff.stage(pdf, filename, documentType);
      if (!handoff.canBook({ document_source: 'library', document_type: documentType })) {
        throw new Error('Missing saved PDF');
      }
      const nextUrl = documentBookingUrl({ language, documentType, saved: true });
    if (window.SafeNotarizeServiceModal?.openOrNavigate) window.SafeNotarizeServiceModal.openOrNavigate(nextUrl);
    else location.assign(nextUrl);
    } catch {
      handoffStatus.textContent = text('We couldn’t send your PDF. Try again or download it to continue.', 'Nou pa t kapab voye PDF la. Eseye ankò oswa telechaje l pou w kontinye.');
      manualUpload.hidden = false;
    } finally {
      next.disabled = edit.disabled = false;
    }
  });

  window.addEventListener('pageshow', event => {
    if (event.persisted && !next.hidden) handoffStatus.textContent = '';
  });
  for(const section of form.querySelectorAll(':scope > fieldset'))splitGridFieldset(section,4,ht);

  officialWizard(form,review,ht);
  form.hidden = false;
}
