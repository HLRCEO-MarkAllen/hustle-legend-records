import {field,button,node} from './work.js';

export function thread(root,item,people,actor,db,save){
  const panel=node('details',null,'thread');
  const title=node('summary',item?'Item thread':'Crew Chat');
  const list=node('div');
  panel.append(title,list);root.append(panel);
  const channel=item?.id??null;
  const name=id=>people.find(p=>p.id===id)?.name||'Former staff';
  let generation=0;
  async function refresh(){
    const v=++generation;
    list.textContent='Loading…';
    const {data,error}=await db.rpc('legion_thread',{p_id:channel});
    if(!panel.isConnected||v!==generation)return;
    if(error||!data){list.textContent='Thread unavailable.';return}
    list.replaceChildren(node('p',item?'Only the requester and assignee can read this thread.':'All active staff can read this channel. Only Mark confirms tasks here.','minor'));
    const send=async(b,fn,args)=>{
      b.disabled=true;
      try{
        const r=await db.rpc(fn,args);
        if(r.error)throw r.error;
        await refresh();
      }catch(e){b.disabled=false;b.after(node('p',e.message,'urgent'))}
    };
    for(const m of data.messages){
      const post=node('article',null,'memo');
      post.append(node('strong',name(m.author)),node('p',new Date(m.sent).toLocaleString(),'minor'),node('p',m.body));
      const id={p_message:m.id};
      const p=m.proposal;
      if(p){
        post.append(node('p',p.assigned?'Task confirmed':'Proposal · awaiting confirmation','tagline'),
          node('b',p.title),node('p',p.output),node('p',name(p.recipient)+' · '+new Date(p.due).toLocaleString(),'minor'));
        if(data.can_confirm&&!p.assigned)post.append(button('Confirm proposed task',e=>save(e.currentTarget,'legion_confirm',id),true));
      }else{
        if(m.author!==actor&&!m.mine)post.append(button('Agree',e=>send(e.currentTarget,'legion_agree',id)));
        if(m.agreed){
          const draft=node('details');draft.append(node('summary','Propose task from message'));
          const task=field(draft,'Proposed task'),owner=field(draft,'Proposed owner','select');
          owner.add(new Option('Choose a person',''));
          for(const p of people)if(!item||[item.requester,item.owner].includes(p.id))owner.add(new Option(p.name,p.id));
          const output=field(draft,'Proposed deliverable','textarea',m.body);
          const due=field(draft,'Proposed deadline','datetime-local');
          for(const input of [task,owner,output,due])input.required=true;
          draft.append(button('Save proposal only',e=>{
            if([task,owner,output,due].every(f=>f.reportValidity()))send(e.currentTarget,'legion_propose',
              {...id,p_title:task.value,p_owner:owner.value,p_output:output.value,p_due:new Date(due.value).toISOString()});
          }));post.append(draft);
        }
      }
      list.append(post);
    }
    const body=field(list,item?'Reply to this item':'Message #Crew','textarea');
    body.maxLength=2000;body.required=true;
    let token=crypto.randomUUID();body.oninput=()=>{token=crypto.randomUUID()};
    list.append(button('Send message',e=>{
      if(body.reportValidity())send(e.currentTarget,'legion_say',{p_id:channel,p_token:token,p_body:body.value});
    },true),button('Reload thread',refresh));
  }
  panel.ontoggle=()=>{if(panel.open)refresh()};
}
