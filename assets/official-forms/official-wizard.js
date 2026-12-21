// One small group at a time. Keep all native form controls and their values.
export function officialWizard(form, review, ht) {
  const t=(en,cr)=>ht?cr:en;
  const steps=[...form.children].filter(e=>e.matches('fieldset,details.county-optional'));
  if(!steps.length)return;
  const make=(tag,cls,txt)=>{const e=document.createElement(tag);e.className=cls||'';if(txt)e.textContent=txt;return e};
  const panels=steps.map(step=>{
    const wrap=make('div','official-step');step.before(wrap);wrap.append(step);return {wrap,step};
  });
  const actions=form.querySelector('.actions'),submit=form.querySelector('#review-button');
  const meter=make('div','official-progress'),counter=make('p','official-count'),progress=make('progress','official-bar');
  progress.setAttribute('aria-label',t('Form progress','Pwogrè fòm nan'));meter.append(counter,progress);
  form.before(meter);
  const back=make('button','secondary',t('Back','Retounen')),forward=make('button','primary',t('Next','Kontinye'));
  back.type=forward.type='button';actions.prepend(back,forward);
  let index=0;
  const active=()=>panels.filter(({step})=>!step.hidden&&!step.disabled);
  function display(next,focus=true){
    const list=active(); index=Math.max(0,Math.min(next,list.length-1));
    panels.forEach(({wrap})=>wrap.hidden=true);const current=list[index];if(!current)return;
    current.wrap.hidden=false;
    counter.textContent=t('Step ','Etap ')+(index+1)+t(' of ',' sou ')+(list.length+1);
    progress.max=list.length+1;progress.value=index+1;
    back.hidden=index===0;forward.hidden=index===list.length-1;submit.hidden=index!==list.length-1;
    if(focus){meter.scrollIntoView({block:'start'});const first=current.wrap.querySelector('legend,summary');if(first){first.tabIndex=-1;first.focus({preventScroll:true})}}
  }
  function validateCurrent(){
    const item=active()[index];if(!item)return false;
    for(const control of item.wrap.querySelectorAll('input,select,textarea')){
      if(control.willValidate&&(!control.validity.valid||(control.required&&!control.value.trim()))){
        const details=control.closest('details');if(details)details.open=true;
        if(control.required&&!control.value.trim())control.setCustomValidity(t('Complete this field.','Ranpli espas sa a.'));
        control.reportValidity();return false;
      }
    }
    return true;
  }
  back.addEventListener('click',()=>display(index-1));
  forward.addEventListener('click',()=>{if(validateCurrent())display(index+1)});
  form.addEventListener('input',()=>{display(index,false)});
  form.addEventListener('invalid',event=>{
    const position=active().findIndex(({wrap})=>wrap.contains(event.target));
    if(position!==-1&&position!==index)display(position,false);
  },true);
  form.addEventListener('keydown',event=>{
    if(event.key==='Enter'&&event.target.matches('input:not([type=checkbox])')&&!forward.hidden){event.preventDefault();forward.click();}
  });
  document.getElementById('edit-button')?.addEventListener('click',()=>{display(0,false);meter.hidden=false;meter.scrollIntoView({block:'start'})});
  new MutationObserver(()=>{meter.hidden=form.hidden; if(!review.hidden){progress.value=progress.max;}}).observe(form,{attributes:true,attributeFilter:['hidden']});
  display(0,false);
}
// Split existing grids without changing controls or their handlers.
export function splitGridFieldset(fieldset,max,ht) {
  const grid=fieldset.querySelector(':scope > .fields');if(!grid)return;
  const rows=[...grid.children];if(rows.length<=max)return;
  const title=fieldset.querySelector('legend')?.textContent||'';
  let after=fieldset;
  for(let i=max;i<rows.length;i+=max){
    const more=document.createElement('fieldset'),legend=document.createElement('legend'),fields=document.createElement('div');
    legend.textContent=title+(ht?' — pati ':' — part ')+(Math.floor(i/max)+1);fields.className='fields';
    fields.append(...rows.slice(i,i+max));more.append(legend,fields);after.after(more);after=more;
  }
}
