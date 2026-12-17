export function node(tag, text, cls) {
  const n=document.createElement(tag);
  if(text!=null)n.textContent=text;
  if(cls)n.className=cls;
  return n;
}
export function button(label, run, primary=false) {
  const b=node('button',label,'btn'+(primary?' primary':''));
  b.type='button';
  b.onclick=run;
  return b;
}
export function field(root,label,type='text',value='') {
  const wrap=node('label',label);
  const f=node(['select','textarea'].includes(type)?type:'input');
  f.setAttribute('aria-label',label);
  if(f.tagName==='INPUT')f.type=type;
  f.value=value;
  wrap.append(f); root.append(wrap);
  return f;
}
const time=iso=>iso?new Date(iso).toLocaleString([], {dateStyle:'medium',timeStyle:'short'}):'No deadline';
export function briefControls(action,t,actor,save){
  const d=t.details;
  action.append(node('p','Creator Suite · version '+d.generation+' · approved '+time(d.approved_at),'minor'),
    node('div',d.memo,'memo'));
  if(d.pilot)action.append(node('div',d.pilot,'memo'),node('p',d.instructions,'minor'));
  if(d.inventory){
    const proof=node('details');
    proof.append(node('summary','Inspect track evidence'));
    for(const x of d.inventory.tracks)proof.append(node('p',[x.track,'ZIP: '+x.archive,
      'Reviewer open: '+(x.open_ref||'unknown'),'Published: '+(x.published_ref||'unknown')].join('\n'),'memo'));
    action.append(proof);
  }
  action.append(node('p','Manual baseline: '+(d.baseline==null?'unknown':d.baseline+' min')+
    ' · Net across reviews: '+(d.net==null?'unknown':d.net+' min'),'minor'));
  if(t.phase!=='open'){
    if(t.phase!=='accepted')action.append(node('p','Owner action: correct the saved inputs and reauthorize in Creator Suite.','urgent'));
    return;
  }
  if(t.owner!==actor)return;
  if(t.outstanding)action.append(node('p',t.outstanding+' open handoff(s). Resolve before accepting.','urgent'));
  const note=field(action,'Findings or corrections','textarea');
  const review=field(action,'Review minutes','number');
  const fix=field(action,'Correction minutes (enter 0 if none)','number');
  for(const f of [note,review,fix])f.required=true;
  review.min='1';fix.min='0';review.max=fix.max='1440';
  for(const [label,p_choice] of [['Accept brief','accepted'],['Request changes','changes'],['Mark blocked','blocked']]){
    if(t.outstanding&&p_choice==='accepted')continue;
    action.append(button(label,e=>{
      if(![note,review,fix].every(f=>f.reportValidity()))return;
      save(e.currentTarget,'legion_review_brief',{p_id:t.id,p_revision:t.revision,p_choice,p_note:note.value,
        p_review:review.valueAsNumber,p_correction:fix.valueAsNumber});
    },p_choice==='accepted'));
  }
}
