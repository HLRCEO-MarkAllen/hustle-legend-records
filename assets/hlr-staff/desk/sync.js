import {node,button,field} from './work.js';

export function syncDesk(root,save){
  const title=field(root,'Recording and project'),scope=field(root,'Use, media, territory and term','textarea'),
    due=field(root,'Rights review deadline','datetime-local');
  let id=crypto.randomUUID();
  for(const f of [title,scope,due]){f.required=true;f.oninput=()=>{id=crypto.randomUUID()}}
  root.append(button('Request rights review',e=>{
    if([title,scope,due].every(f=>f.reportValidity()))save(e.currentTarget,'legion_sync_start',{
      p_id:id,p_title:title.value,p_scope:scope.value,p_due:new Date(due.value).toISOString()});
  },true));
}

export function syncCard(root,t,actor,save){
  const d=t.details,ctx={p_id:t.id,p_revision:t.revision};
  root.append(node('p',d.unlocked?'Internal quote unlocked':'Quote locked · rights review','tagline'));
  if(d.quote)root.append(node('p','Internal draft only\n'+d.quote,'memo'));
  const names={master:'Master control',publishing:'Publishing control',splits:'Documented splits',
    samples:'Samples and third parties',scope:'Requested use and term',restrictions:'Restrictions and conflicts'};
  for(const [key,label] of Object.entries(names)){
    const proof=d.rights[key];
    root.append(node('p',label+' · '+(!proof?'Pending':(proof.passed?'Verified':'Blocked')+' · '+proof.source),'minor'));
  }
  if(actor!==t.owner)return;
  const record=node('details');record.append(node('summary','Review or revise rights evidence'));
  const type=field(record,'Rights check','select');
  for(const [key,label] of Object.entries(names))type.add(new Option(label,key));
  const ref=field(record,'Evidence reference or blocker'),doc=field(record,'Supporting document up to 2 MiB','file');
  const sides=node('div');
  sides.append(node('p','Enter one party per line as name, percentage. Each side must total 100%.','minor'));
  const master=field(sides,'Master shares','textarea'),publishing=field(sides,'Publishing shares','textarea');
  record.append(sides);sides.hidden=true;type.onchange=()=>{sides.hidden=type.value!=='splits'};
  const feedback=node('p',null,'feedback');
  function parse(f){
    return f.value.trim().split('\n').map(line=>{
      const m=line.match(/^(.+),\s*(\d{1,3}(?:\.\d{1,2})?)\s*%?\s*$/);
      if(!m)throw Error('Enter a party and percentage separated by a comma.');
      return {party:m[1].trim(),bp:Math.round(Number(m[2])*100)};
    });
  }
  for(const [label,passed] of [['Confirm with evidence',true],['Flag blocker',false]]){
    record.append(button(label,e=>{
      const b=e.currentTarget,file=doc.files[0];
      try{
        const args={...ctx,p_check:type.value,p_pass:passed,p_source:ref.value,p_doc:null,
          p_splits:passed&&type.value==='splits'?{master:parse(master),publishing:parse(publishing)}:null};
        if(!passed)return save(b,'legion_sync_check',args);
        if(!file?.size||file.size>2097152)throw Error('Choose a supporting document up to 2 MiB.');
        const reader=new FileReader();
        reader.onload=()=>save(b,'legion_sync_check',{...args,p_doc:reader.result.split(',')[1]});
        reader.onerror=()=>{feedback.textContent='Read failed.'};reader.readAsDataURL(file);
      }catch(err){feedback.textContent=err.message}
    }));
  }
  record.append(feedback);root.append(record);
  if(d.unlocked){
    const quote=field(root,'Internal quote draft','textarea',d.quote||'');
    root.append(button('Save internally',e=>save(e.currentTarget,'legion_sync_quote',{...ctx,p_quote:quote.value}),true));
  }
}
