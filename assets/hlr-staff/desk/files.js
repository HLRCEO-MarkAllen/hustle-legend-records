import {field,node,button} from './work.js';
import {hash} from './audio.js';

export function fileControls(root,t,actor,db,save,makeURL){
  const file=t.details.file;
  const ctx={p_id:t.id,p_version:file.version};
  const report=node('p',null,'feedback');report.setAttribute('role','status');
  const review=node('div');
  root.append(report);
  if(file.version){
    root.append(node('p','v'+file.version+' · '+file.name+' · '+file.size+' bytes','memo'),
      button('Open review file',async()=>{
        report.textContent='Verifying file…';
        try{
          const {data,error}=await db.rpc('legion_open_file',ctx);
          if(error||!data)throw Error('File unavailable.');
          const bytes=Uint8Array.from(atob(data.data),c=>c.charCodeAt(0));
          const blob=new Blob([bytes],{type:'application/octet-stream'});
          if(await hash(blob)!==file.sha256)throw Error('Checksum mismatch. Refresh My Desk.');
          if(!root.isConnected)return;
          const a=node('a','Download verified v'+file.version,'btn');
          a.download=data.name;a.href=makeURL(blob);
          report.textContent='SHA-256 '+file.sha256;
          review.replaceChildren(a);
          if(t.requester!==actor||t.phase!=='submitted'||(t.pilot&&t.pilot.verdict!=='clear'))return;
          const note=field(review,'Review findings or rejection reason','textarea');note.required=true;
          for(const [label,p_accept] of [['Accept this version',true],['Reject and keep blocked',false]]){
            review.append(button(label,e=>{
              if(note.reportValidity())save(e.currentTarget,'legion_decide_file',
                {...ctx,p_hash:file.sha256,p_accept,p_note:note.value});
            },p_accept));
          }
        }catch(e){report.textContent=e.message}
      }),review);
  }
  if(t.owner!==actor)return;
  const f=field(root,file.version?'Replacement file':'Supply review file','file');
  let token=crypto.randomUUID();f.onchange=()=>{token=crypto.randomUUID()};
  root.append(node('p','Up to 16 MiB. New bytes require fresh review.','minor'),button(t.pilot?'Save file for clearance':'Send file to reviewer',async e=>{
    const selected=f.files[0],b=e.currentTarget,id=token;
    if(!selected?.size||selected.size>16777216){report.textContent='Select a file up to 16 MiB.';return}
    const reader=new FileReader();
    reader.onload=()=>{if(root.isConnected&&id===token)save(b,'legion_upload',
       {...ctx,p_name:selected.name,p_bytes:reader.result.split(',')[1],p_event:id})};
    reader.onerror=()=>{report.textContent='Read failed. Try again.'};
    reader.readAsDataURL(selected);
  },true));
}
