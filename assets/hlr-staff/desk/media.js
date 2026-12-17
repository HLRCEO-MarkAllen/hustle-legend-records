import {node,field,button} from './work.js';
import {assemble,hash,stamp} from './audio.js';

function file(root,label){
  const f=field(root,label,'file');
  f.accept='audio/*';return f;
}
function whole(root,label,min=0){
  const f=field(root,label,'number');
  f.min=min;f.step=1;f.max=99999999;f.required=true;return f;
}
function required(input){
  if(!input.value.trim()||!input.reportValidity()){input.focus();throw Error('Complete '+input.getAttribute('aria-label'))}
  return input.type==='number'?input.valueAsNumber:input.value.trim();
}
function control(root,title,run,primary=false){
  const message=node('p',null,'feedback');message.setAttribute('role','alert');
  const b=button(title,async()=>{
    message.textContent='';b.disabled=true;
    try{await run(b,message)}
    catch(e){message.textContent=e.message||'Check your local files.'}
    finally{b.disabled=false}
  },primary);
  root.append(b,message);
}
function player(root,blob,label,makeURL){
  const url=makeURL(blob);
  const link=node('a','Save '+label,'btn');link.href=url;link.download=label;
  if(label.endsWith('.wav')){
    const audio=node('audio');audio.src=url;audio.controls=true;
    audio.setAttribute('aria-label',label);root.append(audio);
  }
  root.append(link);
}
async function pairBytes(master,copy){
  function encode(f){
    if(!f?.size||f.size>16*1024*1024)throw Error('Each review WAV must be 16 MiB or smaller.');
    return new Promise((resolve,reject)=>{
      const read=new FileReader();
      read.onerror=()=>reject(Error('Could not read the WAV.'));
      read.onload=()=>resolve(read.result.split(',')[1]);
      read.readAsDataURL(f);
    });
  }
  return {p_master_bytes:await encode(master),p_copy_bytes:await encode(copy)};
}

export function studio(root,editions,save,makeURL){
  const panel=node('details',null,'card');
  panel.append(node('summary','Private podcast and radio edits'));
  const next=node('details');
  next.append(node('summary','Start a new edition'),
    node('p','Request the episode from Ty, excerpt from Mark and radio requirements from Danie. New source or timing changes require a new edition.','minor'));
  const name=field(next,'Edition name'),due=field(next,'Review by','datetime-local');
  name.maxLength=120;
  let id=crypto.randomUUID();
  for(const f of [name,due])f.oninput=()=>{id=crypto.randomUUID()};
  control(next,'Confirm three input requests',b=>save(b,'legion_start_edit',{
    p_id:id,p_title:required(name),p_due:new Date(required(due)).toISOString()}));
  panel.append(next);
  for(const edition of editions){
    const d=node('details');
    d.append(node('summary',edition.name+' · '+(!edition.plan?'Waiting for inputs':edition.outputs?'Registered v'+edition.generation:'Ready to assemble')));
    panel.append(d);
    if(!edition.plan){d.append(node('p','Check the three input tasks below.'));continue}
    if(!edition.outputs)panel.open=d.open=true;
    const {episode,song,station}=edition.plan;
    d.append(node('p',episode.credit+' · insert at '+stamp(episode.insert_ms)+'\n'+song.credit+
      ' · '+stamp(song.in_ms)+' – '+stamp(song.out_ms)+'\nRadio window '+stamp(station.in_ms)+
      ' – '+stamp(station.out_ms)+' · '+station.peak_db+' dBFS','memo'),
      node('p','Use a desktop for long recordings. Save both cuts and cues. Registering sends both WAVs for a private server check (16 MiB each). Only their fingerprints are kept.','minor'));
    if(edition.outputs){
      const revise=node('details');
      revise.append(node('summary','Replace files for this edit'),
        node('p','Use the same cleared sources and cues. Changing either file removes the pair from the internal queue.','minor'));
      const a=file(revise,'Updated master WAV'),b=file(revise,'Updated radio copy WAV');
      const ok=field(revise,'I verified the same clearances and timecodes','checkbox');
      control(revise,'Register updated pair',async btn=>{
        if(!ok.checked)throw Error('Confirm the source clearances and cues.');
        const duration=song.out_ms-song.in_ms;
        const master=a.files[0],copy=b.files[0];
        await checkedWav(master,edition.outputs.episode_ms+duration);
        await checkedWav(copy,station.out_ms-station.in_ms+duration);
        await save(btn,'legion_put_cuts',{p_id:edition.id,p_generation:edition.generation,
          p_episode_ms:edition.outputs.episode_ms,...await pairBytes(master,copy)});
      });
      d.append(revise);
    }
    const original=file(d,'Cleared episode'),music=file(d,'Cleared song');
    const results=node('div');
    control(d,'Render private cuts',async(b,status)=>{
      results.replaceChildren();status.textContent='Checking files and assembling audio…';
      const {files,receipt}=await assemble(edition,original.files[0],music.files[0]);
      if(!d.isConnected)return;
      status.textContent='Check both cuts and the cue sheet.';
      for(const [name,blob] of Object.entries(files))player(results,blob,name,makeURL);
      if(!edition.outputs){
        const confirm=field(results,'I saved both WAVs and the cue sheet privately','checkbox');
        control(results,'Register cuts for Ty and Danie',async b=>{
          if(!confirm.checked)throw Error('Save your files before leaving this screen.');
          return save(b,'legion_put_cuts',{p_id:edition.id,p_generation:0,p_episode_ms:receipt.p_episode_ms,
            ...await pairBytes(files['podcast.wav'],files['radio.wav'])});
        },true);
      }
    },true);
    d.append(results);
  }
  root.append(panel);
}

function inputControls(action,t,save){
  const part=t.details.part,isRadio=part==='station',isSong=part==='song';
  if(isRadio)action.append(node('p','Specify the shorter clean window on the original episode around the insert. 48 kHz stereo 16-bit PCM WAV. Block if the station requires another profile.','minor'));
  const source=isRadio?null:file(action,'Authorized '+part+' file');
  const credit=isRadio?null:field(action,'Credit for '+part);
  const ref=field(action,'Clearance or station brief reference');
  const insert=part==='episode'?whole(action,'Insert at episode millisecond',1):null;
  const from=!insert?whole(action,(isSong?'Song':'Radio')+' in (ms)'):null;
  const to=!insert?whole(action,(isSong?'Song':'Radio')+' out (ms)',1):null;
  const peak=isRadio?whole(action,'Maximum sample peak dBFS (−6 to −1)',-6):null;
  if(peak)peak.max=-1;
  const note=field(action,'Handoff note or missing item','textarea');
  const consent=field(action,isRadio?'I confirm this format and require a clean cut':'I authorize this source for both private edits','checkbox');
  const send=(b,p_data)=>save(b,'legion_edit_input',{p_id:t.id,p_revision:t.revision,p_data,p_note:required(note)});
  control(action,'Confirm private input',async b=>{
    if(!consent.checked)throw Error('Confirm permission first or mark this blocked.');
    const data={consent:true,reference:required(ref)};
    if(isRadio)Object.assign(data,{format:'WAV PCM 16 stereo 48000',clean:true,peak_db:required(peak)});
    else Object.assign(data,{credit:required(credit),sha256:await hash(source.files[0])});
    if(insert)data.insert_ms=required(insert);
    else Object.assign(data,{in_ms:required(from),out_ms:required(to)});
    return send(b,data);
  },true);
  control(action,'Report missing or uncleared input',b=>send(b,null));
}

export function mediaControls(action,t,actor,save,makeURL){
  if(t.kind==='input'){
    if(actor===t.owner&&t.phase!=='accepted')inputControls(action,t,save);
    return;
  }
  const d=t.details;
  action.append(node('p',d.episode_credit+' · '+stamp(d.duration_ms)+'\n'+d.song_credit+' · '+
    stamp(d.feature_ms)+' – '+stamp(d.resume_ms)+'\n'+d.format+' · '+d.peak_db+' dBFS','memo'),
    node('p','Private review only. Publishing and rotation are locked.','minor'));
  if(t.phase==='changes'){action.append(node('p','Ty must prepare a revised edition.','urgent'));return}
  if(actor!==t.owner||t.phase==='accepted')return;
  let verifiedMaster=null;
  if(t.kind==='radio'){
    action.append(node('p','Pair v'+d.generation+' · Check both files. Ty accepts the master first.','minor'));
    const m=file(action,'Matching podcast master'),msg=node('p',null,'minor');
    action.append(msg);
    m.onchange=async()=>{
      verifiedMaster=null;checked.checked=false;
      const f=m.files[0];msg.textContent='Checking master…';
      try{
        const result=await hash(f);
        if(m.files[0]!==f)return;
        if(result!==d.master)throw Error('Wrong master. Select the registered file.');
        verifiedMaster=result;msg.textContent='Master matches · '+result;
      }catch(e){msg.textContent=e.message}
    };
  }
  const selected=file(action,'Private '+t.kind+' WAV'),preview=node('div');
  action.append(preview);
  let digest=null;
  selected.onchange=async()=>{
    digest=null;checked.checked=false;
    const f=selected.files[0];
    preview.replaceChildren(node('p','Verifying cut…'));
    try{
      if(await hash(f)!==d.sha256)throw Error('Wrong cut. Get the registered WAV from Ty.');
      if(!action.isConnected||selected.files[0]!==f)return;
      digest=d.sha256;
      preview.replaceChildren(node('p','File matches. Listen before deciding.'));
      player(preview,f,t.kind+'.wav',makeURL);
    }catch(e){preview.replaceChildren(node('p',e.message,'urgent'))}
  };
  const note=field(action,'Review note','textarea');
  const checked=field(action,'I listened and checked timing, credits and clean content','checkbox');
  for(const [label,p_choice] of [['Accept private cut','accepted'],['Request another edition','changes'],['Missing file or clearance','blocked']]){
    control(action,label,b=>{
      if(p_choice!=='blocked'&&(!digest||!checked.checked))throw Error('Verify and listen to the registered file first.');
      if(p_choice==='accepted'&&t.kind==='radio'){
        if(!verifiedMaster)throw Error('Verify the corresponding master before accepting.');
        return save(b,'legion_accept_pair',{p_id:t.id,p_revision:t.revision,p_generation:d.generation,
          p_master:verifiedMaster,p_copy:digest,p_note:required(note)});
      }
      return save(b,'legion_review_edit',{p_id:t.id,p_revision:t.revision,p_hash:digest,p_choice,p_note:required(note)});
    },p_choice==='accepted');
  }
}

async function checkedWav(f,ms){
  if(!f||f.size!==44+ms*192)throw Error('Expected the same duration and 48 kHz stereo PCM16 WAV.');
  const v=new DataView(await f.slice(0,44).arrayBuffer());
  if(v.getUint32(0)!==0x52494646||v.getUint32(8)!==0x57415645||v.getUint16(20,true)!==1||
     v.getUint16(22,true)!==2||v.getUint32(24,true)!==48000||v.getUint16(34,true)!==16||
     v.getUint32(36)!==0x64617461||v.getUint32(40,true)!==ms*192)throw Error('Check the WAV format and timing.');
  return hash(f);
}

export function readyQueue(root,rows){
  root.append(node('p','Internal review only. This list cannot start playback or change rotation.','minor'));
  if(!rows.length)root.append(node('p','No fully reviewed pairs.'));
  for(const r of rows){
    const card=node('div',null,'memo');
    card.append(node('strong',r.title+' · v'+r.generation),node('p',new Date(r.approved_at).toLocaleString(),'minor'),
      node('p','Master SHA-256 · '+r.master+'\nRadio SHA-256 · '+r.copy_hash,'minor'));
    root.append(card);
  }
}
