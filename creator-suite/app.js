import {db,staffSession} from '/team/client.js';

const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]));
const moduleLabels={
  general:'General',audio:'Audio Inspector',release:'Release Manager',writing:'Songwriting Lab',promo:'Promotion Engine',
  recording:'Recording Studio',mix_master:'Mix & Master',beat_lab:'Beat Lab',video:'Music Video Studio',royalty:'Royalty Tracker',radio:'Radio Automation'
};
let staff=null,people=[],projects=[],comments=[],activeProjectId=null,audioSnapshot=null,realtimeChannel=null,reloadTimer=null;

function personName(id){return people.find(p=>p.user_id===id)?.display_name||'Unassigned'}
function activeProject(){return projects.find(p=>p.id===activeProjectId)||null}
function el(tag,textValue,className){
  const node=document.createElement(tag);
  if(textValue!==undefined&&textValue!==null)node.textContent=String(textValue);
  if(className)node.className=className;
  return node;
}
function setCollabStatus(msg){if($('#collabStatus'))$('#collabStatus').textContent=msg}

$$('[data-open]').forEach(btn=>btn.addEventListener('click',()=>{
  const key=btn.dataset.open;
  $$('.workspace').forEach(x=>x.classList.toggle('active',x.id==='ws-'+key));
  $('#ws-'+key)?.scrollIntoView({behavior:'smooth',block:'start'});
}));

function projectOptions(select,selected,allowBlank=true){
  select.replaceChildren();
  if(allowBlank){const o=el('option','Unassigned');o.value='';select.append(o)}
  people.forEach(p=>{const o=el('option',p.display_name);o.value=p.user_id;if(p.user_id===selected)o.selected=true;select.append(o)});
}
function updateOwnerForm(){
  const s=$('#projectOwner'); if(!s)return;
  const previous=s.value;
  projectOptions(s,previous,true);
}

async function loadCollab(){
  try{
    staff=await staffSession();
    $('#collabLoggedOut').classList.toggle('hidden',!!staff);
    $('#collabWorkspace').classList.toggle('hidden',!staff);
    $('#tools')?.classList.toggle('hidden',!staff);
    $('#roadmap')?.classList.toggle('hidden',!staff);
    if(!staff){return}
    const [peopleRes,projectRes]=await Promise.all([
      db.from('staff_profiles').select('user_id,display_name,role').eq('active',true).order('display_name'),
      db.from('creator_suite_projects').select('*').neq('status','archived').order('updated_at',{ascending:false}).limit(100)
    ]);
    if(peopleRes.error)throw peopleRes.error;
    if(projectRes.error)throw projectRes.error;
    people=peopleRes.data||[];
    projects=projectRes.data||[];
    const ids=projects.map(p=>p.id);
    let commentData=[];
    if(ids.length){
      const commentRes=await db.from('creator_suite_comments').select('*').in('project_id',ids).order('created_at',{ascending:true}).limit(1000);
      if(commentRes.error)throw commentRes.error;
      commentData=commentRes.data||[];
    }
    comments=commentData;
    $('#collabUser').textContent=staff.display_name;
    $('#sharedProjectCount').textContent=projects.length;
    updateOwnerForm();
    renderProjects();
    setCollabStatus('Connected as '+staff.display_name+' · shared updates are live for approved HLR staff.');
    if(!realtimeChannel)setupRealtime();
  }catch(err){
    setCollabStatus('Creator Suite connection error: '+err.message);
  }
}

function renderProjects(){
  const box=$('#projectList'); if(!box)return;
  box.replaceChildren();
  if(!projects.length){box.append(el('div','No shared Creator Suite projects yet. Create the first one above.','small'));return}
  projects.forEach(p=>{
    const card=el('article',null,'project-card');
    const head=el('div',null,'project-head');
    const titleBox=el('div');
    titleBox.append(el('h3',p.title));
    titleBox.append(el('div',(moduleLabels[p.module]||p.module)+' · owner: '+personName(p.owner_user_id)+' · updated '+new Date(p.updated_at).toLocaleString(),'project-meta'));
    head.append(titleBox);
    const status=el('select');
    ['active','waiting','review','completed','archived'].forEach(v=>{const o=el('option',v.replaceAll('_',' '));o.value=v;if(v===p.status)o.selected=true;status.append(o)});
    status.addEventListener('change',()=>updateProject(p.id,{status:status.value},'Project status updated.'));
    head.append(status);
    card.append(head);

    const summary=el('textarea');
    summary.value=p.summary||'';
    summary.maxLength=6000;
    summary.setAttribute('aria-label','Shared brief for '+p.title);
    card.append(summary);

    const actions=el('div',null,'project-actions');
    const saveBrief=el('button','SAVE BRIEF','btn');
    saveBrief.type='button';
    saveBrief.addEventListener('click',()=>updateProject(p.id,{summary:summary.value},'Shared brief saved.'));
    actions.append(saveBrief);

    const owner=el('select');
    projectOptions(owner,p.owner_user_id,true);
    owner.setAttribute('aria-label','Owner for '+p.title);
    owner.addEventListener('change',()=>updateProject(p.id,{owner_user_id:owner.value||null},'Project owner updated.'));
    actions.append(owner);

    const open=el('button','OPEN WORKSPACE','btn primary');
    open.type='button';
    open.addEventListener('click',()=>openProject(p.id));
    actions.append(open);
    card.append(actions);

    const thread=el('div',null,'project-comments');
    (comments.filter(c=>c.project_id===p.id).slice(-8)).forEach(c=>{
      const row=el('div',null,'comment');
      row.append(el('strong',personName(c.author_id)+' · '+new Date(c.created_at).toLocaleString()));
      row.append(el('span',c.body));
      thread.append(row);
    });
    const form=el('form');
    const input=el('input');
    input.placeholder='Add a team comment or handoff…';
    input.maxLength=6000;
    input.required=true;
    const send=el('button','COMMENT','btn');
    send.type='submit';
    form.append(input,send);
    form.addEventListener('submit',async e=>{
      e.preventDefault();
      const body=input.value.trim(); if(!body)return;
      try{
        const r=await db.from('creator_suite_comments').insert({project_id:p.id,author_id:staff.user_id,body});
        if(r.error)throw r.error;
        input.value='';
        setCollabStatus('Comment added.');
        scheduleReload();
      }catch(err){setCollabStatus(err.message)}
    });
    thread.append(form);
    card.append(thread);
    box.append(card);
  });
}

async function updateProject(id,patch,message){
  try{
    const r=await db.from('creator_suite_projects').update(patch).eq('id',id);
    if(r.error)throw r.error;
    setCollabStatus(message);
    scheduleReload();
  }catch(err){setCollabStatus(err.message)}
}

$('#projectForm')?.addEventListener('submit',async e=>{
  e.preventDefault();
  if(!staff){setCollabStatus('Use Staff Login first.');return}
  const payload={
    title:$('#projectTitle').value.trim(),
    module:$('#projectModule').value,
    status:$('#projectStatus').value,
    summary:$('#projectSummary').value.trim(),
    owner_user_id:$('#projectOwner').value||null,
    created_by:staff.user_id
  };
  try{
    const r=await db.from('creator_suite_projects').insert(payload).select('id').single();
    if(r.error)throw r.error;
    e.target.reset();
    updateOwnerForm();
    activeProjectId=r.data.id;
    setCollabStatus('Shared project created.');
    scheduleReload();
  }catch(err){setCollabStatus(err.message)}
});
$('#refreshProjects')?.addEventListener('click',loadCollab);

function scheduleReload(){
  clearTimeout(reloadTimer);
  reloadTimer=setTimeout(()=>loadCollab(),180);
}

function setupRealtime(){
  realtimeChannel=db.channel('hlr-creator-suite-team',{config:{presence:{key:staff.user_id}}})
    .on('presence',{event:'sync'},()=>{
      const state=realtimeChannel.presenceState();
      const rows=Object.values(state).flat();
      const unique=[...new Map(rows.map(x=>[x.user_id,x])).values()];
      $('#onlineCount').textContent=unique.length;
      $('#onlineNames').textContent=unique.length?'Online: '+unique.map(x=>x.display_name||'HLR staff').join(' · '):'No presence data yet.';
    })
    .on('postgres_changes',{event:'*',schema:'public',table:'creator_suite_projects'},scheduleReload)
    .on('postgres_changes',{event:'*',schema:'public',table:'creator_suite_comments'},scheduleReload)
    .subscribe(async status=>{
      if(status==='SUBSCRIBED'){
        await realtimeChannel.track({user_id:staff.user_id,display_name:staff.display_name,role:staff.role,online_at:new Date().toISOString()});
      }
    });
}

function setActiveBars(p){
  const labels={audio:'audioProjectBar',release:'releaseProjectBar',writing:'writingProjectBar',promo:'promoProjectBar'};
  Object.entries(labels).forEach(([module,id])=>{
    const bar=$('#'+id),button=$('#save'+({audio:'Audio',release:'Release',writing:'Writing',promo:'Promo'}[module])+'Shared');
    if(!bar)return;
    if(p&&p.module===module){
      bar.textContent='SHARED PROJECT: '+p.title+' · changes save to HLR HQ when you press the shared-save button.';
      if(button)button.classList.remove('hidden');
    }else{
      bar.textContent='Local-only mode · open a shared '+(moduleLabels[module]||module)+' project above to collaborate.';
      if(button)button.classList.add('hidden');
    }
  });
}
function openProject(id){
  const p=projects.find(x=>x.id===id); if(!p)return;
  activeProjectId=id;
  setActiveBars(p);
  showBrief(p);
  const module=p.module;
  if(['audio','release','writing','promo'].includes(module)){
    $$('.workspace').forEach(x=>x.classList.toggle('active',x.id==='ws-'+module));
    if(module==='release'&&p.shared_state?.release)fillRelease(p.shared_state.release);
    if(module==='writing'&&typeof p.shared_state?.lyrics==='string'){
      $('#lyricsInput').value=p.shared_state.lyrics;
      $('#lyricsInput').dispatchEvent(new Event('input'));
    }
    if(module==='promo'&&p.shared_state?.promo){
      const s=p.shared_state.promo;
      $('#promoArtist').value=s.artist||'';
      $('#promoTitle').value=s.title||'';
      $('#promoAngle').value=s.angle||'story';
      $('#promoLink').value=s.link||'';
      $('#promoContext').value=s.context||'';
      if(s.result)$('#promoResult').textContent=s.result;
    }
    if(module==='audio'&&p.shared_state?.audio){
      renderSavedAudio(p.shared_state.audio);
    }
    $('#ws-'+module)?.scrollIntoView({behavior:'smooth',block:'start'});
  }else{
    setCollabStatus((moduleLabels[module]||module)+' is on the roadmap. Use the shared brief/comments now; the interactive module is not built yet.');
  }
}

async function saveState(key,value,message){
  const p=activeProject();
  if(!p){setCollabStatus('Open a shared project first.');return}
  try{
    const r=await db.rpc('creator_suite_set_state',{p_project_id:p.id,p_key:key,p_value:value});
    if(r.error)throw r.error;
    setCollabStatus(message);
    scheduleReload();
  }catch(err){setCollabStatus(err.message)}
}

function dbfs(v){
  if(!Number.isFinite(v)||v<=0)return '-∞ dBFS';
  return (20*Math.log10(v)).toFixed(1)+' dBFS';
}
function metric(label,value){
  return '<div class="metric"><strong>'+esc(value)+'</strong><span>'+esc(label)+'</span></div>';
}
function renderAudioMetrics(s){
  $('#audioMetrics').innerHTML=[
    metric('duration',s.duration_seconds.toFixed(2)+' s'),
    metric('sample rate',s.sample_rate_hz+' Hz'),
    metric('channels',s.channels),
    metric('peak',s.peak_dbfs),
    metric('approx. RMS',s.rms_dbfs),
    metric('samples ≥ 0.999',s.near_clip_samples+' ('+s.near_clip_pct.toFixed(4)+'%)'),
    metric('head below ~-60 dBFS',s.head_silence_seconds.toFixed(3)+' s'),
    metric('tail below ~-60 dBFS',s.tail_silence_seconds.toFixed(3)+' s'),
    metric('file size',s.file_size_mb.toFixed(2)+' MB')
  ].join('');
}
function renderSavedAudio(s){
  audioSnapshot=s;
  renderAudioMetrics(s);
  $('#audioStatus').textContent='Loaded shared technical snapshot for '+(s.file_name||'audio file')+'. The audio file itself is not stored here.';
}
$('#audioFile')?.addEventListener('change',async e=>{
  const file=e.target.files?.[0]; if(!file)return;
  const status=$('#audioStatus'),out=$('#audioMetrics');
  status.textContent='Decoding '+file.name+' locally…'; out.innerHTML='';
  try{
    const buf=await file.arrayBuffer();
    const ctx=new (window.AudioContext||window.webkitAudioContext)();
    const audio=await ctx.decodeAudioData(buf.slice(0));
    let peak=0,sumSq=0,count=0,nearClip=0,firstSignal=null,lastSignal=null;
    const threshold=Math.pow(10,-60/20);
    for(let ch=0;ch<audio.numberOfChannels;ch++){
      const data=audio.getChannelData(ch);
      for(let i=0;i<data.length;i++){
        const a=Math.abs(data[i]);
        if(a>peak)peak=a;
        sumSq+=data[i]*data[i];count++;
        if(a>=0.999)nearClip++;
        if(a>threshold){if(firstSignal===null||i<firstSignal)firstSignal=i;if(lastSignal===null||i>lastSignal)lastSignal=i}
      }
    }
    const rms=Math.sqrt(sumSq/Math.max(1,count));
    const head=firstSignal===null?audio.duration:firstSignal/audio.sampleRate;
    const tail=lastSignal===null?audio.duration:Math.max(0,audio.duration-(lastSignal/audio.sampleRate));
    const clipPct=(nearClip/Math.max(1,count))*100;
    audioSnapshot={
      file_name:file.name,file_size_mb:file.size/1024/1024,duration_seconds:audio.duration,sample_rate_hz:audio.sampleRate,
      channels:audio.numberOfChannels,peak_dbfs:dbfs(peak),rms_dbfs:dbfs(rms),near_clip_samples:nearClip,near_clip_pct:clipPct,
      head_silence_seconds:head,tail_silence_seconds:tail,analyzed_at:new Date().toISOString()
    };
    renderAudioMetrics(audioSnapshot);
    let verdict='Preflight complete. ';
    verdict+=nearClip>0?'Potential clipping detected. ':'No full-scale clipping samples detected. ';
    if(peak<0.5)verdict+='Peak level is relatively low; verify gain/mastering intentionally. ';
    status.textContent=verdict+'This is a technical screen, not a loudness/mastering certification.';
    await ctx.close();
  }catch(err){
    status.textContent='Could not decode this file in the browser. Try WAV, MP3, M4A or another browser-supported format.';
  }
});
$('#saveAudioShared')?.addEventListener('click',()=>{if(audioSnapshot)saveState('audio',audioSnapshot,'Audio metrics saved to the shared project. The audio file itself stayed on this device.');else setCollabStatus('Analyze an audio file first.')});

let openedBrief;
async function showBrief(project){
  openedBrief=null;
  $('#briefDesk').classList.add('hidden');
  if(project.module!=='release'||staff?.role!=='owner'||!project.shared_state?.release)return;
  openedBrief=project;
  $('#briefDesk').classList.remove('hidden');
  for(const key of ['Mission','Due','Baseline','Ref','Inventory'])$('#brief'+key).value='';
  $('#briefSource').textContent=JSON.stringify(project.shared_state.release,null,2);
  await refreshBrief();
}
async function refreshBrief(){
  const p=openedBrief;
  if(!p)return;
  const status=$('#briefState');
  $('#briefQueue').disabled=true;
  status.textContent='Loading assignment…';
  const {data,error}=await db.rpc('legion_brief_status',{p_project:p.id});
  if(p!==openedBrief)return;
  if(error){status.textContent=error.message;return}
  status.textContent=data?[data.status,data.failure,data.prepared?'Last prepared '+new Date(data.prepared).toLocaleString():''].filter(Boolean).join(' · '):'No authorization yet.';
  $('#briefQueue').disabled=!!data&&!['failed','blocked','changes'].includes(data.status);
  for(const [k,v] of Object.entries({Mission:data?.mission,Baseline:data?.baseline,Ref:data?.reference})){
    $('#brief'+k).readOnly=!!data;
    if(data)$('#brief'+k).value=v??'';
  }
}
$('#briefRefresh').onclick=refreshBrief;
$('#briefQueue').onclick=async()=>{
  const p=openedBrief;
  if(!p||p.id!==activeProjectId)return;
  const state=$('#briefState'),b=$('#briefQueue');
  b.disabled=true;
  try{
    const file=$('#briefInventory').files[0];
    if(file?.size>300000)throw Error('Inventory report is too large.');
    const inv=file?JSON.parse(await file.text()):null;
    if(p!==openedBrief)return;
    const due=new Date($('#briefDue').value);
    if(!(due>Date.now()))throw Error('Set a future review deadline.');
    const {error}=await db.rpc('legion_authorize_brief',{
      p_project:p.id,p_mission:$('#briefMission').value.trim(),p_snapshot:p.shared_state.release,
      p_inventory:inv,p_due:due.toISOString(),p_baseline:$('#briefBaseline').valueAsNumber||null,
      p_reference:$('#briefRef').value.trim()||null
    });
    if(error)throw error;
    if(p===openedBrief)await refreshBrief();
  }catch(e){if(p===openedBrief){state.textContent=e.message;b.disabled=false}}
};

const relIds=['relArtist','relTitle','relUpc','relDate','relTracks','relCredits','relEvidence'];
function releaseData(){
  const data={}; relIds.forEach(id=>data[id]=$('#'+id)?.value||'');
  data.checks={}; $$('[data-relcheck]').forEach(x=>data.checks[x.dataset.relcheck]=x.checked);
  data.saved_at=new Date().toISOString(); return data;
}
function fillRelease(data){
  if(!data)return;
  relIds.forEach(id=>{if($('#'+id))$('#'+id).value=data[id]||''});
  $$('[data-relcheck]').forEach(x=>x.checked=!!data.checks?.[x.dataset.relcheck]);
}
function releaseSummary(data){
  const checks=Object.values(data.checks||{}),done=checks.filter(Boolean).length;
  return 'Release record: '+(data.relArtist||'Unknown artist')+' — '+(data.relTitle||'Untitled')+'\nReadiness checks: '+done+'/'+checks.length+' complete\nLast saved: '+new Date(data.saved_at).toLocaleString();
}
try{
  const saved=JSON.parse(localStorage.getItem('hlrCreatorSuite.release')||'null');
  if(saved){fillRelease(saved);$('#releaseStatus').textContent=releaseSummary(saved)}
}catch{}
$('#saveRelease')?.addEventListener('click',()=>{
  const data=releaseData(); localStorage.setItem('hlrCreatorSuite.release',JSON.stringify(data)); $('#releaseStatus').textContent=releaseSummary(data);
});
$('#saveReleaseShared')?.addEventListener('click',()=>{
  const data=releaseData(); saveState('release',data,'Release Manager state saved to the shared project.'); $('#releaseStatus').textContent=releaseSummary(data);
});
$('#exportRelease')?.addEventListener('click',()=>{
  const data=releaseData(),blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),a=document.createElement('a');
  a.href=URL.createObjectURL(blob);a.download=((data.relArtist||'artist')+'-'+(data.relTitle||'release')+'-hlr-release.json').toLowerCase().replace(/[^a-z0-9.-]+/g,'-');a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
});
$('#clearRelease')?.addEventListener('click',()=>{
  localStorage.removeItem('hlrCreatorSuite.release');relIds.forEach(id=>{if($('#'+id))$('#'+id).value=''});$$('[data-relcheck]').forEach(x=>x.checked=false);$('#releaseStatus').textContent='Local release record cleared.';
});

function syllables(word){
  let w=String(word).toLowerCase().replace(/[^a-z']/g,'');if(!w)return 0;if(w.length<=3)return 1;
  w=w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/,'').replace(/^y/,'');
  const groups=w.match(/[aeiouy]{1,2}/g);return Math.max(1,groups?groups.length:1);
}
function endKey(line){
  const words=line.toLowerCase().match(/[a-z']+/g)||[],w=words.at(-1)||'';if(!w)return '';
  const m=w.match(/[aeiouy][a-z']{0,4}$/);return m?m[0]:w.slice(-3);
}
function analyzeLyrics(){
  const value=$('#lyricsInput').value,words=value.match(/[A-Za-z']+/g)||[],lines=value.split(/\n/).map(x=>x.trim()).filter(Boolean);
  $('#wordCount').textContent=words.length;$('#lineCount').textContent=lines.length;$('#syllableCount').textContent=words.reduce((n,w)=>n+syllables(w),0);
  const fam={};lines.forEach(line=>{const k=endKey(line);if(k)(fam[k]??=[]).push((line.match(/[A-Za-z']+/g)||[]).at(-1))});
  const groups=Object.entries(fam).filter(([,v])=>v.length>1).sort((a,b)=>b[1].length-a[1].length);
  $('#rhymeResult').textContent=groups.length?'Repeated end-rhyme families (approx.):\n'+groups.slice(0,10).map(([k,v])=>'• '+k+': '+v.join(', ')).join('\n'):'No repeated end-rhyme families detected yet.';
}
$('#lyricsInput')?.addEventListener('input',analyzeLyrics);
$('#saveWritingShared')?.addEventListener('click',()=>saveState('lyrics',$('#lyricsInput').value,'Writing draft saved to the shared project.'));

const angleCopy={
  story:(a,t,c)=>[t+' is more than a record—it comes from '+c+'.','Behind '+t+': '+c+'.','Every record has a reason. '+t+' started with '+c+'.'],
  energy:(a,t,c)=>['Turn '+t+' up. '+c+'.',t+' was built for volume. '+c+'.','No quiet entrance on this one. '+t+' — '+c+'.'],
  proof:(a,t,c)=>['The movement keeps growing around '+t+'. '+c+'.',t+' keeps finding new ears. '+c+'.','Another chapter for '+a+': '+t+'. '+c+'.'],
  direct:(a,t,c)=>[t+' is out now. '+c+'.','Press play on '+t+'. '+c+'.','If you have not heard '+t+' yet, start here. '+c+'.']
};
function promoData(){
  return {artist:$('#promoArtist').value.trim(),title:$('#promoTitle').value.trim(),angle:$('#promoAngle').value,link:$('#promoLink').value.trim(),context:$('#promoContext').value.trim(),result:$('#promoResult').textContent};
}
$('#buildPromo')?.addEventListener('click',()=>{
  const a=$('#promoArtist').value.trim()||'HLR Artist',t=$('#promoTitle').value.trim()||'the new release',c=$('#promoContext').value.trim()||'independent music built on ownership and creative control',link=$('#promoLink').value.trim(),angle=$('#promoAngle').value;
  const options=(angleCopy[angle]||angleCopy.direct)(a,t,c).map((x,i)=>'OPTION '+(i+1)+'\n'+x+'\n\n'+(link?link+'\n\n':'')+'#HustleLegendRecords #IndependentMusic #'+a.replace(/[^A-Za-z0-9]/g,''));
  $('#promoResult').textContent=options.join('\n\n────────────\n\n');
});
$('#savePromoShared')?.addEventListener('click',()=>saveState('promo',promoData(),'Promotion draft saved to the shared project.'));

window.addEventListener('pagehide',()=>{
  clearTimeout(reloadTimer);
  if(realtimeChannel)db.removeChannel(realtimeChannel);
});

loadCollab();
