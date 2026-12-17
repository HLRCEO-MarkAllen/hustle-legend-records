// Record forms retained from HQ. Each section loads only its own permitted records.
const panels=`      <section id="page-projects" class="page hidden">
        <div class="hero"><div><h1>Projects</h1><p>Releases, campaigns, infrastructure and company initiatives.</p></div><button class="btn primary" onclick="openProjectModal()">+ New project</button></div>
        <div id="projectsGrid" class="grid three"></div>
      </section>

      <section id="page-opportunities" class="page hidden">
        <div class="hero"><div><h1>Opportunities</h1><p>Track sync, radio, press, playlists, podcasts, collaborations and deals.</p></div><button class="btn primary" onclick="openOpportunityModal()">+ New opportunity</button></div>
        <div class="card section"><div id="oppsTable"></div></div>
      </section>



      <section id="page-meetings" class="page hidden">
        <div class="hero"><div><h1>Meetings</h1><p>Internal business meetings, agendas, decisions and follow-up.</p></div><button class="btn primary" onclick="openMeetingModal()">+ Schedule meeting</button></div>
        <div id="meetingsGrid" class="grid two"></div>
      </section>

      <section id="page-analytics" class="page hidden">
        <div class="hero"><div><h1>Analytics</h1><p>See saved numbers and the dates they came from.</p></div><button class="btn primary" onclick="openKpiModal()">+ Add KPI</button></div>
        <div class="card section"><div id="kpiTable"></div></div>
      </section>

      <section id="page-radio" class="page hidden">
        <div class="hero"><div><h1>Radio status</h1><p>Existing radio backend status, media, shows and artist opportunities.</p></div></div>
        <div class="grid kpis">
          <div class="card kpi"><div class="label">Station mode</div><div class="value" id="radioMode">—</div></div>
          <div class="card kpi"><div class="label">Shows</div><div class="value" id="radioShows">—</div></div>
          <div class="card kpi"><div class="label">Media items</div><div class="value" id="radioMedia">—</div></div>
          <div class="card kpi"><div class="label">Artist opportunities</div><div class="value" id="radioOpps">—</div></div>
        </div>
        <div class="notice">This shows the station status. It does not change what plays.</div>
      </section>

      <section id="page-communications" class="page hidden">
        <div class="hero"><div><h1>Communications</h1><p>HLR business email activity for sync, radio, press, distribution and operations.</p></div></div>

        <div class="grid kpis">
          <div class="card kpi"><div class="label">Tracked messages</div><div class="value" id="commsTotal">—</div><div class="foot">Business-relevant email</div></div>
          <div class="card kpi"><div class="label">Waiting</div><div class="value" id="commsWaiting">—</div><div class="foot">Replies / outcomes pending</div></div>
          <div class="card kpi"><div class="label">Follow-up</div><div class="value" id="commsFollowup">—</div><div class="foot">Needs action</div></div>
          <div class="card kpi"><div class="label">Closed</div><div class="value" id="commsClosed">—</div><div class="foot">Finished threads</div></div>
        </div>
        <div class="card section"><div id="commsList" class="list"></div></div>
      </section>

      <section id="page-artists" class="page hidden">
        <div class="hero">
          <div><h1>Artist Onboarding</h1><p>See what each artist still needs before release.</p></div>
          <button class="btn primary" id="newArtistBtn" onclick="openArtistModal()">+ Start onboarding</button>
        </div>
        <div class="notice" style="margin-bottom:14px"><strong>Automation rule:</strong> an artist cannot become onboarding-ready until every required identity, contract, rights, clearance, release and payment step is completed. Publishing ownership is documented separately from staff compensation.</div>
        <div id="artistsGrid" class="grid two"></div>
      </section>

      <section id="page-team" class="page hidden">
        <div class="hero"><div><h1>Team</h1><p>Roles, access status and staff approvals.</p></div></div>
        <div id="teamGrid" class="grid two"></div>
        <div id="accessRequestsBox" class="card section hidden" style="margin-top:14px"><h3>Pending access requests</h3><div id="accessRequests"></div></div>
      </section>

      <section id="page-compensation" class="page hidden">
        <div class="hero"><div><h1>Compensation</h1><p>Transparent HLR staff profit-sharing. Artist/master and publishing income remain separate.</p></div><button class="btn primary" id="newCompBtn" onclick="openCompModal()">+ New payout period</button></div>
        <div class="grid kpis">
          <div class="card kpi"><div class="label">Tax reserve</div><div class="value" id="compTaxPct">—</div><div class="foot">Policy percentage</div></div>
          <div class="card kpi"><div class="label">Operating reserve</div><div class="value" id="compOpsPct">—</div><div class="foot">Keeps HLR funded</div></div>
          <div class="card kpi"><div class="label">Team pool</div><div class="value" id="compTeamPct">—</div><div class="foot">Shared by active staff</div></div>
          <div class="card kpi"><div class="label">Split rule</div><div class="value" id="compSplitRule" style="font-size:20px">—</div><div class="foot">Current staff policy</div></div>
        </div>
        <div class="notice" style="margin-bottom:14px"><strong>HLR rule:</strong> staff profit share is separate from artist master payouts and from songwriting/publishing ownership. This page tracks staff compensation only.</div>
        <div class="grid two">
          <div class="card section"><h3>Payout periods</h3><div id="compCycles"></div></div>
          <div class="card section"><h3>Latest team allocations</h3><div id="compAllocations"></div></div>
        </div>
      </section>

      <section id="page-activity" class="page hidden">
        <div class="hero"><div><h1>Activity</h1><p>Operational audit trail.</p></div></div>
        <div class="card section"><div id="activityList" class="list"></div></div>
      </section>
    `;
export function teamTools(root,supabase,person,refresh){
  let staff=person, session=true, cache={}, pendingHqAccessRequests=[], version=0;
  const $=s=>root.querySelector(s)||document.getElementById('recordBox').querySelector(s);
  const $$=s=>[...document.getElementById('recordBox').querySelectorAll(s)];
  const dialog=document.getElementById('recordBox');
  const closeModal=()=>{dialog.close();dialog.replaceChildren()};
  function openModal(title,body){
    if(!staff)return;
    dialog.innerHTML='<div class="boxTitle"><h2></h2><button type="button" aria-label="Close">×</button></div><div id="modalBody"></div>';
    dialog.querySelector('h2').textContent=title;
    dialog.querySelector('button').onclick=closeModal;
    const content=$('#modalBody');
    content.innerHTML=body;
    const form=content.querySelector('form');
    if(form)form.onsubmit=async e=>{
      e.preventDefault();
      const saveButton=form.querySelector('button');
      if(saveButton.disabled)return;
      saveButton.disabled=true;
      try{await window[form.dataset.action](new FormData(form))}
      catch{if(form.isConnected)$('#modalStatus').textContent='We could not confirm the save. Refresh before trying again.'}
      finally{saveButton.disabled=false}
    };
    dialog.showModal();
  }
  let section;
  function loadAll(){if(staff)return section?open(section):refresh()}
  async function open(key){
    const request=++version;
    section=key;
    root.replaceChildren();
    if(!key||!staff)return;
    const groups={
      projects:['projects'],opportunities:['opps'],meetings:['meetings'],analytics:['kpis'],
      communications:['communications'],artists:['artists','artistSteps'],team:['team'],
      radio:['station','shows','media','radioOpps'],compensation:['compPolicy','compCycles','compAllocations'],
      activity:['activity']
    };
    if(!Object.hasOwn(groups,key))return;
    const queries={
      projects:()=>supabase.from('hq_projects').select('*').order('updated_at',{ascending:false}),
      opps:()=>supabase.from('hq_opportunities').select('*').order('updated_at',{ascending:false}),
      team:()=>supabase.from('hq_team').select('*').order('name'),
      meetings:()=>supabase.from('hq_meetings').select('*').order('starts_at',{ascending:false}),
      kpis:()=>supabase.from('hq_kpis').select('*').order('snapshot_date',{ascending:false}),
      activity:()=>supabase.from('hq_activity').select('*').order('occurred_at',{ascending:false}).limit(40),
      station:()=>supabase.from('station_state').select('mode').limit(1),
      shows:()=>supabase.from('shows').select('id'),media:()=>supabase.from('media_library').select('id'),
      radioOpps:()=>supabase.from('artist_opportunities').select('id'),
      compPolicy:()=>supabase.from('hq_comp_policy').select('*').eq('id',1).maybeSingle(),
      compCycles:()=>supabase.from('hq_comp_cycles').select('*').order('created_at',{ascending:false}).limit(20),
      compAllocations:()=>supabase.from('hq_comp_allocations').select('*').order('created_at',{ascending:false}).limit(50),
      artists:()=>supabase.from('hq_artists').select('*').order('created_at',{ascending:false}),
      artistSteps:()=>supabase.from('hq_artist_onboarding_steps').select('*').order('sort_order',{ascending:true}),
      communications:()=>supabase.from('hq_communications').select('*').order('occurred_at',{ascending:false}).limit(100)
    };
    root.textContent='Loading…';
    try{
      const entries=await Promise.all(groups[key].map(async k=>[k,await queries[k]()]));
      if(request!==version||!staff)return;
      if(entries.some(([,r])=>r.error))throw Error();
      cache=Object.fromEntries(entries.map(([k,r])=>[k,r.data||[]]));
      const template=document.createElement('template');
      template.innerHTML=panels;
      const panel=template.content.querySelector('#page-'+key);
      panel.classList.remove('hidden');
      root.replaceChildren(panel);
      const render={projects:renderProjects,opportunities:renderOpps,meetings:renderMeetings,analytics:renderKpis,
        communications:renderCommunications,artists:renderArtists,team:renderTeam,radio:renderRadio,
        compensation:renderComp,activity:renderActivity};
      render[key]();
      if(key==='team'&&staff.role==='owner')await loadAccessRequests();
    }catch{if(request===version)root.textContent='We could not load this tool. Try Refresh.'}
  }
const esc=(v='')=>String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]));
const safeUrl=u=>{try{const x=new URL(String(u||''));return x.protocol==='https:'?x.href:''}catch{return ''}};
const fmt=d=>d?new Date(d).toLocaleString([], {month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}):'—';
const badge=v=>'<span class="badge '+esc(v||'')+'">'+esc((v||'').replaceAll('_',' '))+'</span>';
const empty=t=>'<div class="empty">'+esc(t)+'</div>';

async function log(action,summary,linked_type=null,linked_id=null){
  if(!session||!staff)return;
  await supabase.from('hq_activity').insert({actor_name:staff.display_name||staff.name||'HLR Staff',department:staff.role,action,summary,linked_type,linked_id});
}
function rowHtml(title,meta,right){return '<div class="row"><div><strong>'+esc(title)+'</strong><div class="meta">'+esc(meta)+'</div></div><div>'+right+'</div></div>'}
function renderProjects(){
  $('#projectsGrid').innerHTML=cache.projects.length?cache.projects.map(x=>'<div class="card section"><div style="display:flex;justify-content:space-between;gap:8px"><strong>'+esc(x.title)+'</strong>'+badge(x.status)+'</div><p style="color:var(--muted);font-size:13px">'+esc(x.description||'')+'</p><div class="meta">'+esc(x.category||'')+' · '+esc(x.priority||'')+'</div><div style="height:7px;background:#242433;border-radius:999px;margin-top:12px;overflow:hidden"><div style="height:100%;width:'+Number(x.progress_percent||0)+'%;background:linear-gradient(90deg,#9a7727,#e4c15f)"></div></div></div>').join(''):empty('No projects yet.');
}
function renderOpps(){
  $('#oppsTable').innerHTML=cache.opps.length?'<div class="tablewrap"><table><thead><tr><th>Opportunity</th><th>Type</th><th>Stage</th><th>Next action</th><th>Deadline</th></tr></thead><tbody>'+cache.opps.map(x=>'<tr><td>'+esc(x.title)+'</td><td>'+esc(x.opportunity_type)+'</td><td>'+badge(x.stage)+'</td><td>'+esc(x.next_action||'—')+'</td><td>'+esc(fmt(x.deadline))+'</td></tr>').join('')+'</tbody></table></div>':empty('No opportunities yet.');
}

function renderMeetings(){
  $('#meetingsGrid').innerHTML=cache.meetings.length?cache.meetings.map(x=>'<div class="card section"><div style="display:flex;justify-content:space-between"><strong>'+esc(x.title)+'</strong>'+badge(x.status)+'</div><div class="meta" style="margin-top:8px">'+esc(fmt(x.starts_at))+' → '+esc(fmt(x.ends_at))+'</div><p style="color:var(--muted);font-size:13px">'+esc(x.agenda||'No agenda yet.')+'</p></div>').join(''):empty('No meetings scheduled.');
}
function renderKpis(){
  $('#kpiTable').innerHTML=cache.kpis.length?'<div class="tablewrap"><table><thead><tr><th>Source</th><th>Metric</th><th>Value</th><th>Previous</th><th>Period</th><th>Date</th></tr></thead><tbody>'+cache.kpis.map(x=>'<tr><td>'+esc(x.source)+'</td><td>'+esc(x.metric)+'</td><td>'+esc(x.value)+'</td><td>'+esc(x.previous_value??'—')+'</td><td>'+esc(x.period||'—')+'</td><td>'+esc(x.snapshot_date)+'</td></tr>').join('')+'</tbody></table></div>':empty('No KPI snapshots yet.');
}
function renderCommunications(){
  const c=cache.communications||[];
  $('#commsTotal').textContent=c.length;
  $('#commsWaiting').textContent=c.filter(x=>x.status==='waiting').length;
  $('#commsFollowup').textContent=c.filter(x=>x.status==='follow_up').length;
  $('#commsClosed').textContent=c.filter(x=>x.status==='closed').length;
  $('#commsList').innerHTML=c.length?c.map(x=>{
    const who=x.direction==='inbound'?(x.from_address||'Inbound'):(x.to_addresses||[]).join(', ');
    const controls='<select style="width:auto;min-width:112px" onchange="window.setCommStatus(\''+x.id+'\',this.value)">'+
      ['new','follow_up','waiting','closed','info'].map(s=>'<option value="'+s+'" '+(s===x.status?'selected':'')+'>'+s.replaceAll('_',' ')+'</option>').join('')+
      '</select>';
    const url=safeUrl(x.display_url);const link=x.display_url?(url?'<a class="btn" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">Open email</a>':'<span>Link blocked (not https)</span>'):'';
    return '<div class="row"><div><strong>'+esc(x.subject)+'</strong><div class="meta">'+esc(x.direction)+' · '+esc(x.category)+' · '+esc(who)+' · '+esc(fmt(x.occurred_at))+'</div><div class="meta" style="margin-top:6px">'+esc(x.snippet||'')+'</div></div><div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">'+badge(x.status)+controls+link+'</div></div>';
  }).join(''):empty('No communications tracked yet.');
}
window.setCommStatus=async(id,status)=>{
  const {error}=await supabase.from('hq_communications').update({status}).eq('id',id);
  if(error)alert(error.message);else{await log('communication_status','Communication marked '+status,'communication',id);loadAll()}
};

function renderArtists(){
  const canCreate=['owner','a_and_r'].includes(staff?.role);
  if($('#newArtistBtn')) $('#newArtistBtn').style.display=canCreate?'inline-block':'none';
  if(!cache.artists.length){$('#artistsGrid').innerHTML=empty('No artists in onboarding yet.');return}
  $('#artistsGrid').innerHTML=cache.artists.map(a=>{
    const steps=cache.artistSteps.filter(s=>s.artist_id===a.id);
    const done=steps.filter(s=>s.status==='complete').length;
    const total=steps.filter(s=>s.required).length;
    const pct=total?Math.round(done/total*100):0;
    const stepHtml=steps.map(s=>{
      const action=s.status==='complete'
        ? '<button class="btn" onclick="window.setArtistStep(\''+s.id+'\',\'todo\')">Reopen</button>'
        : '<button class="btn primary" onclick="window.setArtistStep(\''+s.id+'\',\'complete\')">Complete</button>';
      return '<div class="row"><div><strong>'+esc(s.title)+'</strong><div class="meta">'+esc(s.category)+(s.notes?' · '+esc(s.notes):'')+'</div></div><div style="display:flex;gap:6px;align-items:center">'+badge(s.status)+action+'</div></div>';
    }).join('');
    return '<div class="card section"><div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start"><div><strong style="font-size:17px">'+esc(a.stage_name)+'</strong><div class="meta">'+esc(a.deal_type.replaceAll('_',' '))+' · Artist '+Number(a.artist_master_pct).toFixed(0)+'% / HLR '+Number(a.hlr_master_pct).toFixed(0)+'% master</div></div>'+badge(a.onboarding_status)+'</div><div style="height:7px;background:#242433;border-radius:999px;margin:12px 0;overflow:hidden"><div style="height:100%;width:'+pct+'%;background:linear-gradient(90deg,#9a7727,#e4c15f)"></div></div><div class="meta" style="margin-bottom:10px">'+done+' of '+total+' required steps complete · Contract '+esc(a.contract_status)+'</div><div class="list">'+stepHtml+'</div></div>';
  }).join('');
}
window.setArtistStep=async(id,status)=>{
  const {error}=await supabase.rpc('set_hq_artist_step_status',{p_step_id:id,p_status:status,p_notes:null});
  if(error)alert(error.message);else{await log('artist_onboarding_step','Artist onboarding step '+status,'artist_step',id);loadAll()}
};

function renderTeam(){
  $('#teamGrid').innerHTML=cache.team.map(x=>'<div class="card section"><div style="display:flex;justify-content:space-between;gap:8px"><div><strong>'+esc(x.name)+'</strong><div class="meta">'+esc(x.job_title)+' · '+esc(x.department)+'</div></div>'+badge(x.access_status)+'</div></div>').join('');
}

const CEO_ALLOWED_ROLES=['contributor','producer','station_manager','a_and_r','artist_relations','chairman'];
async function loadAccessRequests(){
  if(staff?.role!=='owner')return;
  const {data,error}=await supabase.from('hq_access_requests').select('*').eq('status','pending').order('created_at',{ascending:true});
  if(!staff||section!=='team'||!$('#accessRequestsBox'))return;
  const pane=$('#accessRequestsBox'),list=$('#accessRequests');
  pane.classList.remove('hidden');
  if(error){pendingHqAccessRequests=[];list.innerHTML=empty('Access requests unavailable.');return}
  pendingHqAccessRequests=data||[];

  list.innerHTML=pendingHqAccessRequests.length?pendingHqAccessRequests.map(x=>
    '<div class="row"><div><strong>'+esc(x.full_name||x.email)+'</strong>'+
    '<div class="meta">'+esc(x.email)+' · Requested '+esc(x.requested_role||'contributor')+'</div></div>'+
    '<button class="btn primary" onclick="window.reviewHqAccess(\''+x.id+'\')">Review</button></div>').join(''):empty('No pending staff access requests.');

}
window.reviewHqAccess=id=>{
  if(staff?.role!=='owner')return;
  const req=pendingHqAccessRequests.find(x=>x.id===id);
  if(!req){alert('Request is not in the pending queue. Refresh LEGION.');return}
  const options=CEO_ALLOWED_ROLES.map(r=>'<option value="'+r+'">'+r.replaceAll('_',' ')+'</option>').join('');
  openModal('Review staff account',
    '<p><strong>'+esc(req.full_name||'Applicant')+'</strong></p><p class="meta">Email: '+esc(req.email)+'</p>'+
    '<p class="meta">Requested role: '+esc(req.requested_role||'contributor')+'</p>'+
    '<div class="notice">Verify the person and email before granting access. Choose their role explicitly. Founder/owner roles cannot be granted here.</div>'+
    '<label class="meta" for="ceoAssignedRole">Approved role</label><select id="ceoAssignedRole">'+options+'</select>'+
    '<div class="toolbar" style="margin-top:12px"><button class="btn primary" id="ceoApproveAccessBtn" onclick="window.approveHqAccess(\''+req.id+'\')">Confirm access</button>'+
    '<button class="btn danger" id="ceoDenyAccessBtn" onclick="window.denyHqAccess(\''+req.id+'\')">Deny request</button></div>'+
    '<div id="modalStatus" class="statusbar"></div>');
};
window.approveHqAccess=async id=>{
  if(staff?.role!=='owner')return;
  const role=$('#ceoAssignedRole')?.value;
  if(!CEO_ALLOWED_ROLES.includes(role)||!pendingHqAccessRequests.some(x=>x.id===id))return;
  $$('#modalBody button').forEach(b=>b.disabled=true);
  const {error}=await supabase.rpc('approve_hq_access',{request_id:id,assigned_role:role});
  if(error){$('#modalStatus').textContent=error.message;$$('#modalBody button').forEach(b=>b.disabled=false);return}
  await log('access_approved','Approved HLR staff access for '+role,'access_request',id);
  closeModal();await loadAll();
};
window.denyHqAccess=async id=>{
  if(staff?.role!=='owner'||!pendingHqAccessRequests.some(x=>x.id===id))return;
  $$('#modalBody button').forEach(b=>b.disabled=true);
  const {error}=await supabase.rpc('deny_hq_access',{p_request_id:id});
  if(error){$('#modalStatus').textContent=error.message;$$('#modalBody button').forEach(b=>b.disabled=false);return}
  closeModal();await loadAll();
};
function money(v){return new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(Number(v||0))}
function renderComp(){
  const p=cache.compPolicy||{};
  $('#compTaxPct').textContent=(p.tax_reserve_pct??'—')+(p.tax_reserve_pct!=null?'%':'');
  $('#compOpsPct').textContent=(p.operating_reserve_pct??'—')+(p.operating_reserve_pct!=null?'%':'');
  $('#compTeamPct').textContent=(p.team_pool_pct??'—')+(p.team_pool_pct!=null?'%':'');
  $('#compSplitRule').textContent=p.equal_split?'Equal split':'Custom split';
  if($('#newCompBtn')) $('#newCompBtn').style.display=(staff?.role==='owner')?'inline-block':'none';

  $('#compCycles').innerHTML=cache.compCycles.length?cache.compCycles.map(x=>{
    const actions=(staff?.role==='owner')
      ? (x.status==='draft'
          ? '<button class="btn primary" onclick="window.approveComp(\''+x.id+'\')">Approve</button>'
          : x.status==='approved'
            ? '<button class="btn primary" onclick="window.payComp(\''+x.id+'\')">Mark paid</button>'
            : '')
      : '';
    return '<div class="row"><div><strong>'+esc(x.period_label)+'</strong><div class="meta">'+money(x.gross_revenue)+' gross · '+money(x.direct_costs)+' costs · '+money(x.team_pool)+' team pool</div></div><div style="display:flex;gap:6px;align-items:center">'+badge(x.status)+actions+'</div></div>'
  }).join(''):empty('No payout periods yet.');

  $('#compAllocations').innerHTML=cache.compAllocations.length?cache.compAllocations.slice(0,12).map(x=>
    rowHtml(x.member_name,money(x.amount)+' · '+Number(x.share_pct).toFixed(2)+'% of team pool',badge(x.status))
  ).join(''):empty('No team allocations yet.');
}
window.approveComp=async(id)=>{if(staff?.role!=='owner'||!confirm('Approve this payout period?'))return;const {error}=await supabase.rpc('approve_hq_comp_cycle',{p_cycle_id:id});if(error)alert(error.message);else{await log('comp_cycle_approved','Approved compensation period','comp_cycle',id);loadAll()}};
window.payComp=async(id)=>{if(staff?.role!=='owner'||!confirm('Mark this payout period as paid?'))return;const {error}=await supabase.rpc('mark_hq_comp_cycle_paid',{p_cycle_id:id});if(error)alert(error.message);else{await log('comp_cycle_paid','Marked compensation period paid','comp_cycle',id);loadAll()}};

function renderActivity(){
  $('#activityList').innerHTML=cache.activity.length?cache.activity.map(x=>rowHtml(x.summary,(x.actor_name||'System')+' · '+fmt(x.occurred_at),badge(x.department||'activity'))).join(''):empty('No recorded HQ activity yet.');
}
function renderRadio(){
  $('#radioMode').textContent=cache.station[0]?.mode||'—';$('#radioShows').textContent=cache.shows.length;$('#radioMedia').textContent=cache.media.length;$('#radioOpps').textContent=cache.radioOpps.length;
}

window.openProjectModal=()=>openModal('New project',form([
 ['title','Project title','text'],['category','Category','text'],['department','Department','text'],['priority','Priority','select',['normal','high','urgent','low']],['description','Description','textarea']
],'saveProject'));
window.openOpportunityModal=()=>openModal('New opportunity',form([
 ['title','Opportunity title','text'],['opportunity_type','Type','text'],['stage','Stage','select',['found','contacted','pitched','waiting','interested','accepted','rejected','completed']],['next_action','Next action','text'],['deadline','Deadline','datetime-local'],['source','Source','text'],['notes','Notes','textarea']
],'saveOpportunity'));
window.openRightsModal=()=>openModal('Add rights record',form([
 ['title','Song / asset title','text'],['artist','Artist','text'],['recording_version','Recording version','text'],['track_number','Track number','number'],['duration_seconds','Duration in seconds','number'],['duration_source','Duration source','text'],['lyrics_text','Lyrics','textarea'],['lyrics_source','Lyrics source','text'],['master_owner','Master owner','text'],['publisher','Publisher','text'],['writers','Writers','text'],['isrc','ISRC','text'],['iswc','ISWC','text'],['upc','UPC','text'],['one_stop_status','One-stop','select',['unknown','yes','no','conditional']],['clearance_flag','Clearance','select',['none','review','restricted']],['notes','Notes','textarea']
],'saveRights'));
window.openMeetingModal=()=>openModal('Schedule meeting',form([
 ['title','Meeting title','text'],['meeting_type','Type','text'],['starts_at','Starts','datetime-local'],['ends_at','Ends','datetime-local'],['location_type','Location','select',['video','phone','in_person','other']],['join_url','Join URL','text'],['agenda','Agenda','textarea']
],'saveMeeting'));
window.openArtistModal=()=>openModal('Start artist onboarding',form([
 ['stage_name','Artist / stage name','text'],
 ['legal_name','Legal name','text'],
 ['email','Email','email'],
 ['deal_type','Deal type','select',['artist_label','distribution','license','single_project','other']],
 ['artist_master_pct','Artist master %','number'],
 ['hlr_master_pct','HLR master %','number'],
 ['publishing_mode','Publishing','select',['creator_owned','hlr_admin','custom']],
 ['publishing_admin_pct','Publishing admin % (only if agreed)','number'],
 ['notes','Notes','textarea']
],'saveArtist'));
window.openCompModal=()=>openModal('New payout period',form([
 ['period_label','Period label (example: September 2026)','text'],['gross_revenue','Gross HLR revenue','number'],['direct_costs','Direct costs','number'],['notes','Notes','textarea']
],'saveComp'));
window.openKpiModal=()=>openModal('Add KPI snapshot',form([
 ['source','Source / platform','text'],['metric','Metric','text'],['value','Value','number'],['previous_value','Previous value','number'],['period','Period','text'],['snapshot_date','Date','date'],['notes','Notes','textarea']
],'saveKpi'));

function form(fields,fn){
 return '<form data-action="'+fn+'" id="modalForm" class="formgrid">'+fields.map(f=>{
  const [n,l,t,opts]=f;let control='';
  if(t==='select') control='<select name="'+n+'">'+opts.map(o=>'<option value="'+o+'">'+o.replaceAll('_',' ')+'</option>').join('')+'</select>';
  else if(t==='textarea') control='<textarea name="'+n+'" placeholder="'+esc(l)+'"></textarea>';
  else control='<input name="'+n+'" type="'+t+'" placeholder="'+esc(l)+'"/>';
  return '<label class="'+(t==='textarea'?'full':'')+'" style="font-size:12px;color:var(--muted)">'+esc(l)+control+'</label>'
 }).join('')+'<div class="full"><button class="btn primary" type="submit">Save</button></div></form><div id="modalStatus" class="statusbar"></div>';
}
function fdObj(fd){const o={};for(const [k,v] of fd.entries())if(v!=='')o[k]=v;return o}
async function save(table,data,action){
 const {data:rows,error}=await supabase.from(table).insert(data).select().limit(1);
 if(error){$('#modalStatus').textContent=error.message;return}
 await log(action,'Created '+(data.title||data.metric||'staff record'),table,rows?.[0]?.id||null);closeModal();loadAll();
}
window.saveTask=fd=>save('hq_tasks',{...fdObj(fd),status:'todo'},'task_created');
window.saveProject=fd=>save('hq_projects',{...fdObj(fd),status:'planned',progress_percent:0},'project_created');
window.saveOpportunity=fd=>save('hq_opportunities',fdObj(fd),'opportunity_created');
window.saveRights=fd=>save('hq_rights',fdObj(fd),'rights_created');
window.saveMeeting=fd=>save('hq_meetings',{...fdObj(fd),status:'scheduled'},'meeting_created');
window.saveArtist=async fd=>{
  const d=fdObj(fd);
  const artistPct=d.artist_master_pct===''||d.artist_master_pct===undefined?50:Number(d.artist_master_pct);
  const hlrPct=d.hlr_master_pct===''||d.hlr_master_pct===undefined?50:Number(d.hlr_master_pct);
  if(artistPct+hlrPct!==100){$('#modalStatus').textContent='Master split must total 100%.';return}
  const {data,error}=await supabase.rpc('create_hq_artist_onboarding',{
    p_stage_name:d.stage_name,
    p_legal_name:d.legal_name||null,
    p_email:d.email||null,
    p_deal_type:d.deal_type||'artist_label',
    p_artist_master_pct:artistPct,
    p_hlr_master_pct:hlrPct,
    p_publishing_mode:d.publishing_mode||'creator_owned',
    p_publishing_admin_pct:d.publishing_admin_pct?Number(d.publishing_admin_pct):null,
    p_notes:d.notes||null
  });
  if(error){$('#modalStatus').textContent=error.message;return}
  await log('artist_onboarding_created','Started onboarding for '+d.stage_name,'artist',data||null);
  closeModal();loadAll();
};
window.saveComp=async fd=>{
  const d=fdObj(fd);
  const {data,error}=await supabase.rpc('create_hq_comp_cycle',{
    p_period_label:d.period_label,
    p_gross_revenue:Number(d.gross_revenue||0),
    p_direct_costs:Number(d.direct_costs||0),
    p_notes:d.notes||null
  });
  if(error){$('#modalStatus').textContent=error.message;return}
  await log('comp_cycle_created','Created compensation period '+d.period_label,'comp_cycle',data||null);
  closeModal();loadAll();
};
window.saveKpi=fd=>{const d=fdObj(fd);d.value=Number(d.value);if(d.previous_value!==undefined)d.previous_value=Number(d.previous_value);save('hq_kpis',d,'kpi_created')};

  return {open,dispose(){
    version++;session=false;staff=null;cache={};pendingHqAccessRequests=[];
    root.replaceChildren();closeModal();
    for(const key of ['setCommStatus', 'setArtistStep', 'reviewHqAccess', 'approveHqAccess', 'denyHqAccess', 'approveComp', 'payComp', 'openProjectModal', 'openOpportunityModal', 'openRightsModal', 'openMeetingModal', 'openArtistModal', 'openCompModal', 'openKpiModal', 'saveTask', 'saveProject', 'saveOpportunity', 'saveRights', 'saveMeeting', 'saveArtist', 'saveComp', 'saveKpi'])delete window[key];
  }};
}
