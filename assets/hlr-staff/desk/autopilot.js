import {node as n,field,button} from './work.js';

const categories={visual:'Visualizer',rights:'Rights review',spend:'Spending review',clarify:'Needs more detail'};
const time=value=>new Date(value).toLocaleString([], {month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});

export function nextStep(r,actor){
  if(!r||r.done||!r.recipient||r.verdict==='deny')return '';
  if(r.verdict==='clear')return r.sender===actor&&r.department==='visual'?'Review file':'';
  if(r.recipient!==actor)return '';
  if(!r.acknowledged)return 'Check request';
  if(r.department!=='visual')return 'Review request';
  return !r.file_version||r.returned?'Add file':'Check file';
}

function status(r){
  if(!r.recipient)return r.claim?'Reported only · no approval':'Unassigned · add more detail';
  if(r.done)return 'Done';
  if(r.verdict==='deny')return 'Declined';
  if(r.verdict==='clear')return r.department==='visual'?'Cleared · waiting for Nick':'Decision recorded · no action taken';
  if(r.returned)return 'Needs a new file';
  return 'Waiting for clearance';
}

export function pilotHome(host,desk,db,actor,name,show,save){
  const box=n('section',null,'pilot');
  const bar=n('div',null,'spread');
  const crew=n('a','Crew chat','btn pilotCrew');crew.href='#chat';
  bar.append(n('h2',desk.can_ask?'Ask Legion':'Needs Your Decision'),crew);
  box.append(bar);
  if(desk.can_ask){
    const form=n('form',null,'pilotAsk'),ask=n('input');
    ask.placeholder='What’s missing?';ask.setAttribute('aria-label','Ask Legion');
    ask.required=true;ask.maxLength=1000;ask.autocomplete='off';
    const send=n('button','Send','btn primary');send.type='submit';
    let token=crypto.randomUUID();
    ask.oninput=()=>{token=crypto.randomUUID()};
    form.onsubmit=async e=>{
      e.preventDefault();
      if(!ask.value.trim()||send.disabled)return;
      ask.readOnly=true;
      await save(send,'legion_ask',{p_token:token,p_body:ask.value});
      ask.readOnly=false;
    };
    form.append(ask,send);
    box.append(form,n('small','Try “The visualizer for Paper Houses is missing.” Money and rights need a separate review.'));
  }
  const grid=n('div',null,'pilotGrid'),todo=n('div'),feed=n('div');
  const queue=n('div'),changes=n('div');
  todo.append(n('h3',desk.can_ask?'Needs Your Decision':'My requests'),queue);
  feed.append(n('h3','What Changed'),changes);
  grid.append(todo,feed);box.append(grid);host.append(box);
  function draw(view){
    queue.replaceChildren();
    const items=[...view.items].sort((a,b)=>Number(!!nextStep(b,actor))-Number(!!nextStep(a,actor)));
    for(const r of items){
      const row=button('',()=>show(r));row.className='taskRow';
      const text=n('span');
      text.append(n('strong',r.department==='visual'?r.body:categories[r.department]),n('small',status(r)));
      row.append(text,n('b',nextStep(r,actor)||'View'));queue.append(row);
    }
    if(!items.length)queue.append(n('p','No requests waiting.','minor'));
    for(const a of view.alerts.slice(0,3)){
      queue.append(n('small',({reminder:'Please check your request.',backup:'Check in with the team. This alert gives no chat access or approval rights.',overdue:'A clearance is overdue.'})[a.kind]+' · '+time(a.at)));
    }
  }
  draw(desk);
  // Short, authenticated polling. Never subscribe to private table changes directly.
  async function updates(){
    if(!box.isConnected)return;
    try{
      const [recent,now]=await Promise.all([db.rpc('legion_pilot_updates'),db.rpc('legion_pilot_desk')]);
      if(!box.isConnected)return;
      if(now.error||recent.error||!now.data||!recent.data)throw Error();
      draw(now.data);changes.replaceChildren();
      for(const e of recent.data.slice().reverse()){
        const by=e.agent==='human'?name(e.by)+' · person':e.agent==='worker'?'Legion · worker':'Legion · rules';
        const row=n('div',null,'pilotEvent');
        const r=now.data.items.find(r=>r.id===e.source);
        const verb=({sent:'sent to '+(r?.recipient?name(r.recipient):'review'),accepted:'accepted the file',
          clear:'cleared for review',deny:'declined',blocked:'asked for a new file',reminder:'recorded a reminder',
          backup:'alerted the backup',overdue:'flagged a late decision',asked:'asked for help'})[e.what]||e.what;
        row.append(n('strong',by),n('span',' · '+verb),n('small',time(e.at)));
        if(r)row.prepend(button(categories[r.department],()=>show(r)));
        changes.append(row);
      }
      if(!recent.data.length)changes.append(n('p','No changes yet.','minor'));
    }catch{
      queue.replaceChildren();changes.textContent='Refresh to check for updates.';
    }
    if(box.isConnected)setTimeout(updates,15000);
  }
  updates();
}

export function pilotControls(root,r,actor,name,save){
  root.append(n('p',status(r),'kicker'),n('p',r.body));
  if(r.recipient)root.append(n('p','For '+name(r.recipient)+' · Due '+time(r.deadline),'minor'));
  if(r.claim)root.append(n('p','Someone reported an approval. That does not clear this request.','urgent'));
  if(r.reason)root.append(n('p',r.reason,'memo'));
  const strip=n('div',null,'receipts');
  for(const [key,title] of [['sent','Sent'],['seen','Seen'],['acknowledged','Acknowledged'],['done','Done']]){
    const chip=n('span',title,r[key]?'recorded':'');
    chip.append(n('small',r[key]?time(r[key]):'—'));strip.append(chip);
  }
  if(r.recipient)root.append(strip);
  if(r.context){
    const note=n('details',null,'pilotNote');
    note.append(n('summary','Legion note · rules fallback'),n('p',r.context.note),
      n('p','Source · '+name(r.sender)+' · '+r.context.quote,'memo'),
      n('small',r.context.message?'Thread message '+r.context.message:'Request '+r.context.source));
    for(const m of r.context.notes||[]){
      note.append(n('p',m.summary),n('p',name(m.by)+' · '+m.quote,'memo'),n('small','Thread message '+m.message));
    }
    root.append(note);
  }
  if(r.recipient!==actor||r.done)return;
  const actions=n('div',null,'pilotActions');root.append(actions);
  const receipt=(label,action)=>button(label,e=>save(e.currentTarget,'legion_receipt',{p_id:r.id,p_action:action}));
  if(!r.seen)actions.append(receipt('Mark seen','seen'));
  if(!r.acknowledged)actions.append(receipt('I got it','acknowledged'));
  if(!r.acknowledged||r.verdict||r.returned||(!r.file_version&&r.department==='visual'))return;
  if(r.department!=='visual')root.append(n('p','This records an internal review only. It cannot spend money or commit rights.'));
  const why=field(root,'Reason for decision','textarea');why.required=true;why.maxLength=500;
  for(const [label,v] of [['Clear for review','clear'],['Decline','deny']]){
    root.append(button(label,e=>{
      if(why.reportValidity())save(e.currentTarget,'legion_clear',{p_id:r.id,p_verdict:v,p_version:r.file_version,p_hash:r.checksum,p_reason:why.value});
    },v==='clear'));
  }
}
