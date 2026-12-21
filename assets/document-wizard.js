(() => {
  'use strict';
  const form = document.getElementById('form');
  const editor = document.querySelector('.layout > .editor');
  const preview = document.querySelector('.layout > .preview');
  const update = document.getElementById('update');
  const download = document.getElementById('download');
  const paper = document.getElementById('paper');
  // Only enhance the public general-template editors. Official forms have
  // their own validated workflows, and pilot/booking pages must not be changed.
  if (!form || !editor || !preview || !update || !download || !paper) return;
  const fields = [...form.children].filter(node => node.matches('.field'));
  if (!fields.length || fields.some(node => !node.querySelector('input,select,textarea'))) return;
  const ht = document.documentElement.lang === 'ht';
  const t = ht ? {
    step:'Etap', of:'sou', details:'Enfòmasyon dokiman an', more:'Lòt enfòmasyon',
    next:'Kontinye', back:'Retounen', review:'Verifye dokiman an', edit:'Modifye enfòmasyon yo',
    optional:'(si sa nesesè)', required:'* Chan obligatwa', error:'Tanpri ranpli chan sa a.',
    intro:'Ranpli kèk chan alafwa. Verifye dokiman an anvan ou telechaje li oswa notarye li.',
    check:'Modèl jeneral: verifye kondisyon moun k ap resevwa dokiman an.',
    reviewNote:'Verifye non, dat ak enfòmasyon yo. Tann notè a pou siyen si sa nesesè.',
    price:'Kopi PDF la gratis. Notarizasyon sou entènèt kòmanse a $25.',
    progress:'Pwogrè dokiman an', part:'Pati', privacy:'Enfòmasyon ou rete nan navigatè sa a pandan w ap prepare dokiman an.',
  } : {
    step:'Step', of:'of', details:'Document details', more:'More details',
    next:'Next', back:'Back', review:'Review your document', edit:'Edit details',
    optional:'(optional)', required:'* Required fields', error:'Please complete this field.',
    intro:'Answer a few questions at a time. Review your document before you download or notarize it.',
    check:'General template: check the receiving organization’s requirements.',
    reviewNote:'Check names, dates and details. Leave signatures blank until the notary instructs you.',
    price:'Your PDF copy is free. Online notarization starts at $25.',
    progress:'Document progress', part:'Part', privacy:'Your entries stay in this browser while you prepare the document.',
  };
  const create = (tag, cls, text) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text) el.textContent = text;
    return el;
  };
  const button = (cls, text) => {
    const b = create('button', cls, text); b.type = 'button'; return b;
  };
  const plain = {
    'Affiant Information':'Person making the statement',
    'Affiant':'Person making the statement',
    'Residency Information':'Address being confirmed',
    'Evidence and Purpose':'Evidence and reason',
    'Declarations':'Final details',
    'Business and Signer':'Business and person signing',
    'Authorized Representative':'Person being authorized',
    'Consent and Instructions':'Consent and instructions',
    'Authority and Limits':'Permission and limits',
    'Donor and Recipient':'Person giving and person receiving'
  };
  const englishLabel = {
    'affiant_name':'Full legal name of person making the statement',
    'affiant_address':'Current address of person making the statement',
    'affiant_contact':'Phone and email of person making the statement',
    'relationship':'Relationship to the person whose address is being confirmed',
    'resident_name':'Full legal name of person living at the address',
    'residence_address':'Address being confirmed',
    'residency_start':'When did the person start living there?',
    'residency_status':'How does the person live there?',
    'supporting_evidence':'What evidence confirms the address?',
    'reason':'Why is this affidavit needed?',
    'additional_statements':'Any other facts you want to include',
    'statement_date':'Date the affidavit will be signed',
  };
  if (!ht && location.pathname.endsWith('/proof-of-residency-affidavit.html')) {
    for (const [id, label] of Object.entries(englishLabel)) {
      const node = form.querySelector('label[for="' + id + '"]');
      if (node) node.textContent = label;
    }
  }
  // Keep native controls, IDs, values, labels and listeners in the same form.
  // Partition existing headings and fields without disabling hidden controls.
  const sections = [];
  let section;
  const headingNodes = [];
  for (const node of [...form.children]) {
    if (node.matches('h3')) {
      section = {title: plain[node.textContent.trim()] || node.textContent.trim(), fields:[]};
      sections.push(section); headingNodes.push(node);
    } else if (node.matches('.field')) {
      if (!section) { section = {title:t.details, fields:[]}; sections.push(section); }
      section.fields.push(node);
    }
  }
  // The configurable creators don't use headings. Use task-specific group
  // titles for our highest-intent templates, with a neutral fallback.
  if (!headingNodes.length && sections.length === 1) {
    const type = new URLSearchParams(location.search).get('type') || 'affidavit';
    const special = {
      'letter-of-authorization': ht ? ['Moun ki bay ak moun ki resevwa otorizasyon','Sa moun nan gen dwa fè ak dat yo'] : ['Who is giving and receiving permission?','Permission and dates'],
      'vehicle-release': ht ? ['Pwopriyetè, moun ki resevwa machin nan ak kote li ye','Enfòmasyon machin nan ak otorizasyon'] : ['Owner, recipient and vehicle location','Vehicle details and permission'],
      'proof-of-residency': ht ? ['Moun yo ak adrès la','Dat ak lòt enfòmasyon'] : ['People and address','Dates and additional details'],
      'child-travel-consent': ht ? ['Paran ak timoun','Moun k ap vwayaje ak destinasyon','Dat ak lòt detay'] : ['Parent and child','Traveler and destination','Additional details'],
      'custom': ht ? ['Ekri dokiman ou'] : ['Write your document']
    };
    const headings = special[type];
    const max = 3;
    const source = sections.pop().fields;
    const count = Math.ceil(source.length / max);
    // Balance the groups, so a short final step doesn't contain only one field.
    let cursor = 0;
    for (let i=0;i<count;i++) {
      const n = type==='letter-of-authorization' && source.length===5 ? (i===0?2:3) : Math.ceil((source.length-cursor)/(count-i));
      sections.push({title:headings?.[i] || (i===0?t.details:t.more), fields:source.slice(cursor,cursor+n)});
      cursor += n;
    }
  }
  const groups = [];
  for (const section of sections) {
    if (!section.fields.length) continue;
    const count = Math.ceil(section.fields.length / (headingNodes.length ? 4 : 3));
    let cursor=0;
    for (let i=0;i<count;i++) {
      const n=Math.ceil((section.fields.length-cursor)/(count-i));
      groups.push({
        title:section.title + (count>1 ? ' — '+t.part+' '+(i+1)+' '+t.of+' '+count : ''),
        fields:section.fields.slice(cursor,cursor+n)
      });
      cursor+=n;
    }
  }
  if (!groups.length) return;
  const root = editor.closest('main');
  const layout = editor.closest('.layout');
  const meter = create('div','sn-wizard-meter');
  const meterText = create('p','sn-wizard-count');
  meterText.setAttribute('aria-live','polite');
  const progress = create('progress','sn-wizard-progress');
  progress.setAttribute('aria-label',t.progress);
  progress.max=groups.length+1;
  meter.append(meterText,progress);
  layout.before(meter);
  const originalTitle = editor.querySelector('h2');
  if (originalTitle) originalTitle.hidden = true;
  const heading = create('h2','sn-wizard-heading');
  heading.tabIndex=-1;
  const required = create('p','sn-wizard-required',t.required);
  form.before(heading,required);
  headingNodes.forEach(node => node.hidden=true);
  for (const group of groups) {
    const panel = create('div','sn-wizard-step');
    panel.setAttribute('role','group');
    panel.setAttribute('aria-label',group.title);
    for(const field of group.fields) {
      const control=field.querySelector('input,select,textarea');
      const label=field.querySelector('label');
      if (label) {
        const text = label.textContent.trim();
        if (control.required && !text.endsWith('*')) label.append(create('span','sn-wizard-required-mark',' *'));
        if (!control.required && !/optional|si sa nesesè|if any|si genyen|if applicable/i.test(text)) label.append(create('span','sn-wizard-optional',' '+t.optional));
      }
      panel.append(field);
    }
    form.append(panel);
    group.panel=panel;
  }
  const nav=create('div','sn-wizard-nav');
  const previous=button('sn-wizard-back',t.back);
  const next=button('sn-wizard-next',t.next);
  nav.append(previous,next);
  update.hidden=true;
  update.after(nav);
  const error=create('p','sn-wizard-error');
  error.setAttribute('role','status');
  nav.before(error);
  const warning=editor.querySelector('.warning');
  const reviewTitle=create('h2','sn-wizard-heading',t.review);
  reviewTitle.tabIndex=-1;
  const reviewHead=create('div','sn-wizard-review-head');
  const edit=button('sn-wizard-back',t.edit);
  reviewHead.append(reviewTitle,edit);
  edit.setAttribute('aria-expanded','false');
  const editList=create('div','sn-wizard-edit-list');editList.id='sn-wizard-edit-list';editList.hidden=true;
  edit.setAttribute('aria-controls',editList.id);
  groups.forEach((group,i)=>{
    const jump=button('sn-wizard-back',group.title);
    jump.addEventListener('click',()=>{if(!busy())show(i);});
    editList.append(jump);
  });
  const note=create('p','sn-wizard-review-note',t.reviewNote);
  preview.prepend(reviewHead,editList,note);
  // Keep complete, template-specific instructions available on both the
  // first and final steps, while removing repeated long warnings mid-form.
  if (warning) {
    const details=create('details','sn-wizard-requirements');
    const summary=create('summary','',t.check);
    const reviewDetails=create('details','sn-wizard-requirements');
    reviewDetails.append(create('summary','',t.check));
    const clone=warning.cloneNode(true);clone.removeAttribute('id');
    reviewDetails.append(clone);
    warning.before(details);details.append(summary,warning);
    note.after(reviewDetails);
    warning.dataset.wizardWarning='true';
    // Specific cautions stay open at the initial step and review.
    if (/passport|guardianship|visa|government|an anglè/i.test(warning.textContent)) {
      details.open=true;reviewDetails.open=true;
    }
  }
  if (!preview.querySelector('.sn-template-offer')) {
    const price=create('p','sn-wizard-price',t.price);
    paper.after(price);
  }
  const sub=root.querySelector('.top p');
  if (sub) sub.textContent=t.intro;
  root.classList.add('sn-builder-active');
  let current=0;
  function busy() {return download.disabled;}
  function firstInvalid(group) {
    return group.fields.map(f=>f.querySelector('input,select,textarea')).find(control =>
      control.willValidate && (!control.validity.valid || (control.required && !control.value.trim())));
  }
  function show(index, focus=true) {
    current=index;
    editList.hidden=true;edit.setAttribute('aria-expanded','false');
    const review=index===groups.length;
    editor.hidden=review;preview.hidden=!review;
    groups.forEach((group,i)=>{group.panel.hidden=i!==index;});
    progress.value=index+1;meterText.textContent=t.step+' '+(index+1)+' '+t.of+' '+(groups.length+1);
    previous.hidden=index===0;
    next.textContent=index===groups.length-1?t.review:t.next;
    heading.textContent=review?t.review:groups[index].title;
    error.textContent='';
    const requirements=editor.querySelector('.sn-wizard-requirements');
    if(requirements) requirements.hidden=index!==0;
    if (review && typeof window.build==='function') window.build();
    if(focus){
      meter.scrollIntoView({block:'start',behavior:'auto'});
      (review?reviewTitle:heading).focus({preventScroll:true});
    }
  }
  function fail(control) {
    error.textContent=control.validationMessage||t.error;
    control.focus();
    control.reportValidity();
  }
  function forward() {
    const invalid=firstInvalid(groups[current]);
    if(invalid){fail(invalid);return;}
    if(current===groups.length-1) {
      for(let i=0;i<groups.length;i++){
        const problem=firstInvalid(groups[i]);
        if(problem){show(i);fail(problem);return;}
      }
    }
    show(current+1);
  }
  previous.addEventListener('click',()=>show(current-1));
  next.addEventListener('click',forward);
  edit.addEventListener('click',()=>{if(!busy()){editList.hidden=!editList.hidden;edit.setAttribute('aria-expanded',String(!editList.hidden));}});
  new MutationObserver(()=>{edit.disabled=busy();}).observe(download,{attributes:true,attributeFilter:['disabled']});
  form.addEventListener('submit',e=>{e.preventDefault();if(current<groups.length)forward();});
  form.addEventListener('input',()=>{error.textContent='';});
  show(0,false);
})();
