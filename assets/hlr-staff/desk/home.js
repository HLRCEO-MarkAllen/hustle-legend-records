import {nextStep,pilotHome,pilotControls} from './autopilot.js?v=pilot1';
import {node as n,button,field,briefControls} from './work.js';
import {fileControls} from './files.js?v=pilot1';
import {thread} from './chat.js';
import {syncDesk,syncCard} from './sync.js';
import {studio,mediaControls,readyQueue} from './media.js?v=pilot1';
import {teamTools} from './team.js';

const $=id=>document.getElementById(id);
const plain=value=>String(value||'').replaceAll('_',' ');
const format=(v,options)=>new Date(v).toLocaleDateString('en-US',options);
const stamp=v=>v?format(v,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}):'No deadline';
const deadline=t=>t.due?Date.parse(t.due):Infinity;
const closed=t=>['completed','accepted','cancelled'].includes(t.phase);
const tools={
  'Team work':[['tasks','My tasks'],['chat','Crew chat'],['alerts','My alerts'],['projects','Projects'],
    ['meetings','Meetings'],['team','Team & access'],['communications','Email follow-ups']],
  'Music & radio':[['vault','Songs & credits'],['/creator-suite/','Creator Suite'],['artists','New artists'],
    ['sync','Song licenses'],['studio','Edit a podcast'],['ready','Ready for air'],['radio','Radio status'],
    ['/podcast/manage/','Manage podcasts']],
  'Writing & plans':[['assistant','Write with AI'],['missions','Plan a project'],['academy','Training'],
    ['memory','Company notes'],['intelligence','Search more records'],['/hq-ai-ops.html','AI requests']],
  'Business':[['opportunities','Opportunities'],['analytics','Company numbers'],['activity','Recent changes'],
    ['sentinel','Company alerts'],['treasury','Money & rights'],['compensation','Team pay'],
    ['director','Director'],['socialdesk','Social posts']]
};
const names=Object.fromEntries(Object.values(tools).flat());
const secondary=['projects','meetings','team','communications','artists','opportunities','radio','analytics','compensation','activity'];
function link(key,label,cls=''){
  const a=n('a',label,cls);a.href=key.startsWith('/')?key:'#'+key;return a;
}
function line(...children){
  const wrap=n('div',null,'spread');wrap.append(...children);return wrap;
}
function icon(key){
  const paths={
    chat:'M21 14a4 4 0 0 1-4 4H9l-6 4V6a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z M7 8h10M7 12h6',
    search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6',
    song:'M9 17V5l12-3v12M9 17a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0M21 14a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0M9 9l12-3',
    project:'M2 6V4h7l3 3h10v13H2zM3 10h18',
    bell:'M4 17h16l-2-4V9a6 6 0 0 0-12 0v4zM10 21h4M12 3V1',
    next:'M4 12h16M14 6l6 6-6 6',task:'M20 12v8H4V4h11M9 10l3 3 9-10',
    clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2'
  };
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('aria-hidden','true');svg.setAttribute('viewBox','0 0 24 24');
  const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',paths[key]);svg.append(path);return svg;
}
function when(t){
  if(!t.due)return 'No deadline';
  const day=new Date(t.due),today=new Date(),tomorrow=new Date();
  tomorrow.setDate(today.getDate()+1);
  const time=day.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});
  if(!closed(t)&&deadline(t)<Date.now())return 'Late · '+stamp(t.due);
  if(day.toDateString()===today.toDateString())return 'Today · '+time;
  if(day.toDateString()===tomorrow.toDateString())return 'Tomorrow · '+time;
  return stamp(t.due);
}
function filterBox(placeholder,run){
  const wrap=n('label',null,'find'),input=n('input');
  input.placeholder=placeholder;input.setAttribute('aria-label',placeholder);
  input.type='search';input.maxLength=100;input.oninput=()=>run(input.value.trim().toLowerCase());
  wrap.append(icon('search'),input);return wrap;
}

export function createDesk(db,staff,actor,refreshLibrary){
  const root=$('desk'),records=$('records'),box=$('taskBox'),owner=staff.role==='owner';
  const team=teamTools(records,db,staff,refreshLibrary);
  let pilot=null;
  let page,serial=0,live=true,urls=[],people=[],jobs=[],notice='',group='open',busy=false;
  const name=id=>people.find(p=>p.id===id)?.name||'Team member';
  const url=blob=>{const u=URL.createObjectURL(blob);urls.push(u);return u};
  function clearURLs(){urls.forEach(u=>URL.revokeObjectURL(u));urls=[]}
  function close(){if(box.open)box.close();box.replaceChildren();clearURLs()}
  box.oncancel=()=>{if(busy)return false;box.replaceChildren();clearURLs()};
  function panel(title){
    close();
    const h=n('h2',title);h.id='taskHeading';
    const end=button('×',close);end.setAttribute('aria-label','Close');
    const head=line(h,end);head.classList.add('boxTitle');
    const body=n('div',null,'boxBody');box.append(head,body);
    box.showModal();return body;
  }
  function allowed(key,library=false){
    if(['socialdesk','director'].includes(key)&&!owner)return false;
    if(key==='studio'&&staff.role!=='contributor')return false;
    if(key==='ready'&&!['owner','contributor','station_manager'].includes(staff.role))return false;
    return library||secondary.includes(key)||['command','tasks','tools','chat','alerts','studio','ready','sync'].includes(key);
  }
  function leave(){
    serial++;close();team.open(null);$('recordBox').close();$('recordBox').replaceChildren();
    root.replaceChildren();root.hidden=records.hidden=true;
  }
  function needs(t){
    if(t.pilot)return !!nextStep(t.pilot,actor);
    if(t.kind==='legacy')return t.approval_required?owner:t.owner===actor&&!['waiting','needs_review'].includes(t.phase);
    if(t.phase==='submitted'||(t.kind==='brief'&&t.phase!=='open')||(['radio','podcast'].includes(t.kind)&&t.phase==='changes'))return t.requester===actor;
    return t.owner===actor||t.delegate;
  }
  function action(t){
    if(t.pilot)return nextStep(t.pilot,actor)||'View';
    if(t.delegate)return 'Check in';
    if(closed(t))return 'See details';
    if(t.approval_required)return owner?'Review task':'Waiting for approval';
    if(!needs(t))return 'See details';
    if(t.details?.file)return t.phase==='submitted'?'Review file':t.phase==='blocked'?'Send a new file':'Send file';
    return ({sync:'Check rights',brief:'Read notes',podcast:'Review episode',radio:'Review radio copy',input:'Add details'})[t.kind]||
        (t.phase==='submitted'?'Review work':'Open task');
  }
  async function save(b,fn,args){
    if(b.disabled||busy||!live||!b.isConnected)return;
    busy=true;b.disabled=true;
    const v=serial,error=n('p',null,'urgent');
    error.setAttribute('role','alert');b.after(error);
    try{
      const result=typeof fn==='function'?await fn():await db.rpc(fn,args);
      if(!live||v!==serial)return;
      if(result.error)throw result.error;
      notice='Saved.';close();await open(page);
    }catch(e){
      error.textContent=e.code==='P0001'?e.message:'We could not confirm that change. Refresh and check before trying again.';
      b.disabled=false;
    }finally{busy=false}
  }
  function newTask(){
    if(!people.length)return;
    const body=panel('New task');
    const title=field(body,'What needs to be done?');title.maxLength=200;
    const person=field(body,'Who will do it?','select');person.add(new Option('Choose a person',''));
    for(const p of people)person.add(new Option(p.name,p.id));
    const due=field(body,'When is it due?','datetime-local');
    const details=field(body,'What should they send back?','textarea');details.maxLength=4000;
    const file=field(body,'Ask for a file','checkbox');
    const review=field(body,'Does this hold up a release?','select');review.add(new Option('No',''));
    for(const t of jobs.filter(t=>t.kind==='brief'&&t.owner===actor&&t.phase==='open'))review.add(new Option(t.title,t.id));
    review.parentElement.hidden=review.options.length===1;
    const next=n('div');
    for(const f of [title,person,due,details,file,review])f.oninput=()=>next.replaceChildren();
    body.append(button('Check task',()=>{
      for(const f of [title,person,due,details]){
        f.required=true;
        if(!f.reportValidity()||!f.value.trim()){f.focus();return}
      }
      if(!(new Date(due.value)>new Date())){next.textContent='Choose a time after now.';return}
      if(file.checked&&actor===person.value){next.textContent='Ask another person for the file.';return}
      const args={p_id:crypto.randomUUID(),p_owner:person.value,p_title:title.value.trim(),
        p_output:details.value.trim(),p_due:new Date(due.value).toISOString(),p_brief:review.value||null};
      next.replaceChildren(n('p',name(args.p_owner)+' · '+stamp(args.p_due)+'\n'+args.p_title+'\n'+args.p_output+(file.checked?'\nFile required':''),'memo'),
        button('Assign task',e=>save(e.currentTarget,file.checked?'legion_file_request':'legion_request',args),true));
      next.scrollIntoView({block:'nearest'});
    }),next);
    title.focus();
  }
  function legacy(body,t){
    if(t.approval_required&&!closed(t)){
      if(!owner){body.append(n('p','Mark needs to approve this task.'));return}
      const note=field(body,'Note for the team (optional)','textarea');note.maxLength=500;
      body.append(button('Approve this task',e=>save(e.currentTarget,'approve_hq_task',{p_task_id:t.id,p_note:note.value}),true));
      return;
    }
    if((t.owner!==actor&&!owner)||t.phase==='cancelled')return;
    const status=closed(t)?'todo':'completed';
    body.append(button(closed(t)?'Reopen task':'Mark done',e=>save(e.currentTarget,async()=>{
      const r=await db.from('hq_tasks').update({status}).eq('id',t.id).eq('status',t.phase).eq('approval_required',false).select('id').maybeSingle();
      if(r.error||!r.data)return {error:true};
      if(live)await db.from('hq_activity').insert({actor_name:staff.display_name,department:staff.role,action:'task_updated',summary:'Task marked '+status,linked_type:'task',linked_id:t.id});
      return r;
    }),true));
  }
  async function showRequest(r,chat=false){
    const body=panel(r.department==='visual'?'Missing visualizer':'Request');
    body.textContent='Checking access…';
    const args={p_id:r.id};
    const [desk,note,task]=await Promise.all([db.rpc('legion_pilot_desk',args),db.rpc('legion_pilot_context',args),
      r.department==='visual'&&r.recipient?db.rpc('legion_item',args):null]);
    if(!live||!body.isConnected)return;
    const item=desk.data?.items?.[0];
    if(!item||task&&!task.data){body.textContent='This request is no longer available.';return}
    body.replaceChildren();
    item.context=note.data;
    pilotControls(body,item,actor,name,save);
    if(!task)return;
    const t=task.data;
    for(const h of t.history||[])body.append(n('p',name(h.actor)+' · '+plain(h.decision)+' · '+stamp(h.at_time)+'\n'+h.note,'memo'));
    if(item.acknowledged)fileControls(body,{...t,pilot:item},actor,db,save,url);
    thread(body,t,people,actor,db,save);
    if(chat)body.querySelector('.thread').open=true;
  }
  function view(t,chat=false){
    if(!live)return;
    if(t.details?.pilot){showRequest({id:t.id,department:'visual',recipient:t.owner},chat);return}
    const body=panel(t.title);
    body.append(n('p',when(t)+' · '+(t.owner===actor?'For you':t.assignee_name||name(t.owner)),'minor'),n('p',t.output));
    if(t.kind==='legacy'){legacy(body,t);return}
    if(t.delegate){body.append(n('p','Ask '+name(t.owner)+' if they need help.'));return}
    if(t.blocks)body.append(n('p','A release is waiting for this task.','urgent'));
    if(t.risk)body.append(n('p','The release may be late.','urgent'));
    for(const h of t.history||[])body.append(n('p',name(h.actor)+' · '+plain(h.decision)+' · '+stamp(h.at_time)+'\n'+h.note,'memo'));
    const area=n('div',null,'controls');body.append(area);
    if(t.kind==='sync')syncCard(area,t,actor,save);
    if(['input','radio','podcast'].includes(t.kind))mediaControls(area,t,actor,save,url);
    if(t.kind==='brief')briefControls(area,t,actor,save);
    if(t.details.file)fileControls(area,t,actor,db,save,url);
    else if(t.kind==='request'&&!closed(t)){
      const choices=t.phase==='submitted'?(actor===t.requester?[['Accept work','accepted'],['Ask for changes','changes']]:[]):
        (actor===t.owner?[['Send for review','submitted'],['I need help','blocked']]:[]);
      if(choices.length){
        const note=field(area,t.phase==='submitted'?'What did you check?':'What did you do or need help with?','textarea');
        note.required=true;note.maxLength=4000;
        choices.forEach(([label,p_choice],i)=>area.append(button(label,e=>{
          if(note.reportValidity())save(e.currentTarget,'legion_respond',{p_id:t.id,p_revision:t.revision,p_choice,p_note:note.value});
        },!i)));
      }
    }
    thread(body,t,people,actor,db,save);
    if(chat)body.querySelector('.thread').open=true;
  }
  function taskRow(t){
    const row=button('',()=>view(t));row.className='taskRow';
    const content=n('span'),sub=closed(t)?'Done':!needs(t)?'Waiting':action(t);
    content.append(n('strong',t.title),n('small',sub+' · '+(t.owner===actor?'You':t.assignee_name||name(t.owner))));
    const date=n('span',when(t),!closed(t)&&deadline(t)<Date.now()?'urgent':'');
    row.append(icon('task'),content,date,icon('next'));return row;
  }
  function heading(title,allowNew=false){
    const h=n('h1',title);
    if(!allowNew||!people.length)return h;
    const b=button('+ New task',newTask,true);return line(h,b);
  }
  function section(title,key){
    const area=n('section',null,'block');
    area.append(key?line(n('h2',title),link(key,'See all →')):n('h2',title));return area;
  }
  function showTasks(){
    root.append(heading('My tasks',true));
    const choices=n('div',null,'filters'),list=n('div',null,'listBox');
    let term='';
    const sets={open:'To do',waiting:'Waiting',done:'Done'};
    function draw(){
      const filtered=jobs.filter(t=>(closed(t)?'done':needs(t)?'open':'waiting')===group&&
        [t.title,t.output,t.assignee_name,name(t.owner)].join(' ').toLowerCase().includes(term));
      for(const b of choices.children)b.setAttribute('aria-pressed',String(group===b.value));
      list.replaceChildren(...filtered.map(taskRow));
      if(!filtered.length)list.append(n('p',term?'No tasks match that search.':'No tasks here right now.','minor'));
    }
    for(const [k,label] of Object.entries(sets)){
      const b=button(label,()=>{group=k;draw()});b.value=k;choices.append(b);
    }
    root.append(filterBox('Find a task',q=>{term=q;draw()}),choices,list);draw();
  }
  function showHome(alerts){
    const focus=jobs.filter(t=>!closed(t)&&needs(t)),first=focus[0];
    const day=format(Date.now(),{weekday:'long',month:'long',day:'numeric'});
    root.append(n('div',day,'kicker'),heading('Hi, '+staff.display_name.trim().split(' ')[0]+'.',true));
    if(pilot)pilotHome(root,pilot,db,actor,name,showRequest,save);
    const hero=n('section',null,'nextUp'),copy=n('div',null,'copy');
    const art=n('div',null,'vinyl');art.setAttribute('aria-hidden','true');
    art.append(n('div',null,'disc'));
    copy.append(n('div',first?'Your next task':'Your desk','kicker'),n('h2',first?.title||'You’re caught up.'));
    if(first){
      copy.append(n('p',when(first)+(first.requester&&first.requester!==actor?'  ·  From '+name(first.requester):'')));
      const b=button(action(first),()=>view(first),true);b.append(icon('next'));copy.append(b);
    }else{
      copy.append(n('p',jobs.some(t=>!closed(t))?'Your other tasks are waiting for someone else.':'No tasks need you right now.'));
      copy.append(link('chat','Open crew chat →','solid'));
    }
    hero.append(copy,art);root.append(hero);
    const quick=n('div',null,'quick');
    for(const [target,label,key] of [['chat','Crew chat','chat'],['projects','Projects','project'],['alerts','My alerts','bell'],['tools','Find anything','search']]){
      if(pilot&&target==='chat')continue;
      const a=link(target,label);a.prepend(icon(key));quick.append(a);
    }
    const cols=n('div',null,'columns'),todo=section('Up next','tasks'),news=section('Latest alerts','alerts');
    const rest=focus.slice(1,5);
    todo.append(...rest.map(taskRow));
    if(!rest.length)todo.append(n('p',first?'That’s your only task for now.':'Nothing else is due.','minor'));
    showAlerts(news,alerts,true);
    cols.append(todo,news);root.append(quick,cols);
  }
  function showAlerts(host,alerts,short=false){
    if(!alerts?.length)host.append(n('p',alerts?'You have no alerts.':'Alerts could not load. Try Refresh.','minor'));
    for(const a of (alerts||[]).slice(0,short?3:30)){
      const entry=n('details',null,'alertRow');
      const title=n('summary',a.title);title.append(n('small',stamp(a.created_at)));
      entry.append(title,n('p',a.body||'No more details.'));host.append(entry);
    }
  }
  function showTools(){
    root.append(heading('More tools'));
    const results=n('div'),grid=n('div',null,'toolGroups');
    let version=0;
    const input=filterBox('Search tasks, chats and tools',q=>{
      const v=++version;results.replaceChildren();
      for(const a of grid.querySelectorAll('a'))a.hidden=!a.textContent.toLowerCase().includes(q);
      for(const area of grid.children)area.hidden=!area.querySelector('a:not([hidden])');
      if(!q)return;
      if(q.length<2){results.append(n('p','Type at least two letters to search tasks and chats.','minor'));return}
      setTimeout(async()=>{
        if(v!==version||!live||!results.isConnected)return;
        const r=await db.rpc('legion_search',{p_text:q,p_id:null});
        if(v!==version||!live||!results.isConnected)return;
        if(r.error){results.textContent='Task search could not load. Try Refresh.';return}
        for(const hit of r.data||[]){
          if(hit.kind==='crew')results.append(link('chat','Crew chat · '+hit.title,'toolLink'));
          if(['thread','item'].includes(hit.kind))results.append(button((hit.kind==='item'?'Task':'Chat')+' · '+hit.title,async()=>{
            const r=await db.rpc('legion_my_work',{p_id:hit.id});
            if(!live||!results.isConnected||v!==version)return;
            const job=r.data?.items?.[0];
            if(!r.error&&job?.id===hit.id)view(job,hit.kind==='thread');
            else results.textContent='This item is no longer available.';
          }));
        }
        if(!results.children.length&&!grid.querySelector('a:not([hidden])'))results.textContent='No matches.';
      },220);
    });
    for(const [title,entries] of Object.entries(tools)){
      const area=section(title);
      for(const [key,label] of entries){
        if(!allowed(key,true))continue;
        const a=link(key,label,'toolLink');a.append(icon('next'));area.append(a);
      }
      grid.append(area);
    }
    root.append(input,results,grid);
  }
  async function readBoard(){
    const data=[];
    for(;;){
      const r=await db.from('hq_tasks').select('id,title,description,assignee_user_id,assignee_name,status,priority,due_at,approval_required')
        .order('id').range(data.length,data.length+499);
      if(r.error)throw Error('tasks');
      data.push(...r.data);
      if(r.data.length<500)return data;
    }
  }
  async function open(key){
    if(!live)return;
    leave();const version=serial;page=key;
    root.hidden=false;
    if(notice){const message=n('p',notice,'success');message.setAttribute('role','status');root.append(message);notice=''}
    if(secondary.includes(key)){
      root.append(link('tools','← All tools','back'));records.hidden=false;await team.open(key);return;
    }
    if(key==='sync'){
      root.append(link('tools','← All tools','back'),heading('Song licenses'),n('p','Tell Mark how the song will be used. He checks the rights before anyone can give a price.'));
      syncDesk(root,save);return;
    }
    const pending=n('p','Loading your desk…','minor');root.append(pending);
    try{
      const needJobs=['tasks','command'].includes(key);
      const [work,legacy,alerts,automation]=await Promise.all([
        db.rpc('legion_my_work'),needJobs?readBoard():[],
        ['command','alerts'].includes(key)?db.from('hq_alerts').select('title,body,created_at').eq('recipient_user_id',actor)
          .order('created_at',{ascending:false}).limit(30):null,
        needJobs?db.rpc('legion_pilot_desk'):null
      ]);
      if(!live||version!==serial)return;
      pending.remove();
      if(work.error||work.data?.actor!==actor)throw Error('work');
      people=work.data.people;
      if(needJobs){
        pilot=automation?.data?.items?automation.data:null;
        for(const t of work.data.items){
          if(!t.details?.pilot)continue;
          t.pilot=pilot?.items.find(r=>r.id===t.id);
          t.due=t.pilot?.deadline||t.details.deadline;
        }
        const existing=legacy.map(t=>({...t,owner:t.assignee_user_id,phase:t.status,kind:'legacy',output:t.description||'',due:t.due_at}));
        jobs=[...work.data.items,...existing].sort((a,b)=>deadline(a)-deadline(b)||a.title.localeCompare(b.title));
        if(key==='tasks')showTasks();else showHome(alerts?.error?null:alerts?.data);
      }
      if(key==='alerts'){root.append(heading('My alerts'));showAlerts(root,alerts?.error?null:alerts?.data)}
      if(key==='chat'){
        root.append(heading('Crew chat'));
        thread(root,null,people,actor,db,save);
        const panel=root.querySelector('.thread');panel.open=true;panel.querySelector('summary').hidden=true;
      }
      if(key==='tools')showTools();
      if(['ready','studio'].includes(key)){
        const r=await db.rpc(key==='studio'?'legion_edits':'legion_ready');
        if(version!==serial||!live)return;
        if(r.error||!Array.isArray(r.data))throw Error();
        root.append(link('tools','← All tools','back'),heading(names[key]));
        if(key==='ready')readyQueue(root,r.data);
        else{studio(root,r.data,save,url);root.querySelector('details').open=true}
      }
    }catch{
      if(!live||version!==serial)return;
      root.replaceChildren(n('h1','We couldn’t load this page.'),n('p','Try again or open another tool.'),button('Try again',()=>open(key)));
      if(key==='tools')showTools();
    }
  }
  return {open,allowed,leave,dispose(){live=false;leave();team.dispose();pilot=null;jobs=[];people=[];box.oncancel=null}};
}
