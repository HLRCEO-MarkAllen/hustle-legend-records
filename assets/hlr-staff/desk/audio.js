// Local private preview. Frame positions are integer milliseconds at 48 samples/ms.
export const stamp=ms=>[Math.floor(ms/3600000),Math.floor(ms/60000)%60,Math.floor(ms/1000)%60]
  .map(n=>String(n).padStart(2,'0')).join(':')+'.'+String(ms%1000).padStart(3,'0');

export async function hash(blob){
  if(!blob?.size)throw Error('Select a nonempty local file.');
  const digest=await crypto.subtle.digest('SHA-256',await blob.arrayBuffer());
  return Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('');
}

function encode(parts,db){
  const frames=parts.reduce((n,p)=>n+p.frames,0);
  if(frames*4>0xffffffff-36)throw Error('Cut exceeds RIFF size.');
  const buffer=new ArrayBuffer(44+4*frames);
  const view=new DataView(buffer);
  const write=(i,s)=>[...s].forEach((c,k)=>view.setUint8(i+k,c.charCodeAt(0)));
  const u16=(i,n)=>view.setUint16(i,n,true), u32=(i,n)=>view.setUint32(i,n,true);
  write(0,'RIFF');u32(4,36+4*frames);write(8,'WAVEfmt ');u32(16,16);
  u16(20,1);u16(22,2);u32(24,48000);u32(28,192000);u16(32,4);u16(34,16);
  write(36,'data');u32(40,4*frames);
  // Normalize each complete cut to the approved sample peak. Never boost quiet audio by > 6 dB.
  let peak=0;
  for(const {channels,offset,frames:n} of parts){
    let sourcePeak=0;
    for(const ch of channels)for(let i=offset;i<offset+n;i++)sourcePeak=Math.max(sourcePeak,Math.abs(ch[i]));
    if(!Number.isFinite(sourcePeak)||sourcePeak<1e-6)throw Error('A segment is silent or invalid. Check the cut.');
    peak=Math.max(sourcePeak,peak);
  }
  const gain=Math.min(10**(db/20)/peak,10**(6/20))*32767;
  let cursor=44;
  for(const {channels:[l,r],offset,frames:n} of parts){
    for(let i=0;i<n;i++){
      // 5 ms edge fades avoid clicks without changing the approved time range.
      const mul=gain*Math.min(1,i/240,(n-1-i)/240);
      view.setInt16(cursor,Math.round(l[offset+i]*mul),true);
      view.setInt16(cursor+2,Math.round(r[offset+i]*mul),true);
      cursor+=4;
    }
  }
  return new Blob([buffer],{type:'audio/wav'});
}
function segment(audio,start,end){
  if(start<0||start>=end||end*48>audio.length||audio.sampleRate!==48000||audio.numberOfChannels>2)
    throw Error('Check source duration and timecodes. Only mono or stereo audio is supported.');
  return {channels:[audio.getChannelData(0),audio.getChannelData(audio.numberOfChannels-1)],
    offset:start*48,frames:(end-start)*48};
}

export async function assemble(edition,episodeFile,songFile){
  const {episode,song,station}=edition.plan;
  if(await hash(episodeFile)!==episode.sha256||await hash(songFile)!==song.sha256)
    throw Error('File does not match the approved source. Ask its owner for the cleared copy.');
  const ctx=new OfflineAudioContext(2,1,48000);
  const spoken=await ctx.decodeAudioData(await episodeFile.arrayBuffer());
  const track=await ctx.decodeAudioData(await songFile.arrayBuffer());
  const ms=Math.floor(spoken.length/48);
  const {in_ms:a,out_ms:b,peak_db:db}=station;
  const at=episode.insert_ms,duration=song.out_ms-song.in_ms;
  if(a>=at||b<=at||b>ms||(a===0&&b===ms))
    throw Error('The shorter radio window must contain the song insertion. Ask Danie and Ty for revised times.');
  const music=segment(track,song.in_ms,song.out_ms);
  const sheet=['PRIVATE REVIEW ONLY — no broadcast or publication',edition.name,edition.id,
    station.format+' · sample peak limit '+db+' dBFS','End times exclusive.'];
  const files={},receipt={p_id:edition.id,p_episode_ms:ms};
  for(const [kind,start,end] of [['podcast',0,ms],['radio',a,b]]){
    const wav=encode([segment(spoken,start,at),music,segment(spoken,at,end)],db);
    const digest=await hash(wav);
    if(edition.outputs&&edition.outputs[kind]!==digest)
      throw Error('Re-render differs from the registered cut. Retrieve the original or start another edition.');
    receipt['p_'+kind]=digest;
    files[kind+'.wav']=wav;
    const t=at-start;
    sheet.push('',kind+'.wav · SHA-256 '+digest);
    for(const [from,to,source,until,credit] of [
      [0,t,start,at,episode.credit],[t,t+duration,song.in_ms,song.out_ms,song.credit],
      [t+duration,end-start+duration,at,end,episode.credit]]){
      sheet.push(stamp(from)+' – '+stamp(to)+'  |  '+credit.replace(/[\r\n]/g,' ')+
        '  |  source '+stamp(source)+' – '+stamp(until));
    }
  }
  files['cues.txt']=new Blob([sheet.join('\n')+'\n'],{type:'text/plain;charset=utf-8'});
  return {files,receipt};
}
