(()=> {
  const $=(s)=>document.querySelector(s);
  const $$=(s)=>[...document.querySelectorAll(s)];
  const esc=(s)=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]));

  $$('[data-open]').forEach(btn=>btn.addEventListener('click',()=>{
    const key=btn.dataset.open;
    $$('.workspace').forEach(x=>x.classList.toggle('active',x.id==='ws-'+key));
    $('#ws-'+key)?.scrollIntoView({behavior:'smooth',block:'start'});
  }));

  function db(v){
    if(!Number.isFinite(v)||v<=0)return '-∞ dBFS';
    return (20*Math.log10(v)).toFixed(1)+' dBFS';
  }
  function metric(label,value){
    return '<div class="metric"><strong>'+esc(value)+'</strong><span>'+esc(label)+'</span></div>';
  }

  $('#audioFile')?.addEventListener('change',async e=>{
    const file=e.target.files?.[0];
    if(!file)return;
    const status=$('#audioStatus'),out=$('#audioMetrics');
    status.textContent='Decoding '+file.name+' locally…';
    out.innerHTML='';
    try{
      const buf=await file.arrayBuffer();
      const ctx=new (window.AudioContext||window.webkitAudioContext)();
      const audio=await ctx.decodeAudioData(buf.slice(0));
      let peak=0,sumSq=0,count=0,nearClip=0;
      let firstSignal=null,lastSignal=null;
      const threshold=Math.pow(10,-60/20);
      for(let ch=0;ch<audio.numberOfChannels;ch++){
        const data=audio.getChannelData(ch);
        for(let i=0;i<data.length;i++){
          const a=Math.abs(data[i]);
          if(a>peak)peak=a;
          sumSq+=data[i]*data[i];
          count++;
          if(a>=0.999)nearClip++;
          if(a>threshold){ if(firstSignal===null||i<firstSignal)firstSignal=i; if(lastSignal===null||i>lastSignal)lastSignal=i; }
        }
      }
      const rms=Math.sqrt(sumSq/Math.max(1,count));
      const head=firstSignal===null?audio.duration:firstSignal/audio.sampleRate;
      const tail=lastSignal===null?audio.duration:Math.max(0,audio.duration-(lastSignal/audio.sampleRate));
      const clipPct=(nearClip/Math.max(1,count))*100;
      out.innerHTML=[
        metric('duration',audio.duration.toFixed(2)+' s'),
        metric('sample rate',audio.sampleRate+' Hz'),
        metric('channels',audio.numberOfChannels),
        metric('peak',db(peak)),
        metric('approx. RMS',db(rms)),
        metric('samples ≥ 0.999',nearClip+' ('+clipPct.toFixed(4)+'%)'),
        metric('head below ~-60 dBFS',head.toFixed(3)+' s'),
        metric('tail below ~-60 dBFS',tail.toFixed(3)+' s'),
        metric('file size',(file.size/1024/1024).toFixed(2)+' MB')
      ].join('');
      let verdict='Preflight complete. ';
      if(nearClip>0)verdict+='Potential clipping detected. ';
      else verdict+='No full-scale clipping samples detected. ';
      if(peak<0.5)verdict+='Peak level is relatively low; verify gain/mastering intentionally. ';
      status.textContent=verdict+'This is a technical screen, not a loudness/mastering certification.';
      await ctx.close();
    }catch(err){
      status.textContent='Could not decode this file in the browser. Try WAV, MP3, M4A or another browser-supported format.';
    }
  });

  const relIds=['relArtist','relTitle','relUpc','relDate','relTracks','relCredits'];
  function releaseData(){
    const data={};
    relIds.forEach(id=>data[id]=$('#'+id)?.value||'');
    data.checks={};
    $$('[data-relcheck]').forEach(x=>data.checks[x.dataset.relcheck]=x.checked);
    data.saved_at=new Date().toISOString();
    return data;
  }
  function fillRelease(data){
    if(!data)return;
    relIds.forEach(id=>{if($('#'+id))$('#'+id).value=data[id]||''});
    $$('[data-relcheck]').forEach(x=>x.checked=!!data.checks?.[x.dataset.relcheck]);
  }
  function releaseSummary(data){
    const checks=Object.values(data.checks||{});
    const done=checks.filter(Boolean).length;
    return 'Local release record: '+(data.relArtist||'Unknown artist')+' — '+(data.relTitle||'Untitled')+'\nReadiness checks: '+done+'/'+checks.length+' complete\nLast saved: '+new Date(data.saved_at).toLocaleString();
  }
  try{
    const saved=JSON.parse(localStorage.getItem('hlrCreatorSuite.release')||'null');
    if(saved){fillRelease(saved);$('#releaseStatus').textContent=releaseSummary(saved);}
  }catch{}

  $('#saveRelease')?.addEventListener('click',()=>{
    const data=releaseData();
    localStorage.setItem('hlrCreatorSuite.release',JSON.stringify(data));
    $('#releaseStatus').textContent=releaseSummary(data);
  });
  $('#exportRelease')?.addEventListener('click',()=>{
    const data=releaseData();
    const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
    const a=document.createElement('a');
    a.href=URL.createObjectURL(blob);
    a.download=((data.relArtist||'artist')+'-'+(data.relTitle||'release')+'-hlr-release.json').toLowerCase().replace(/[^a-z0-9.-]+/g,'-');
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  });
  $('#clearRelease')?.addEventListener('click',()=>{
    localStorage.removeItem('hlrCreatorSuite.release');
    relIds.forEach(id=>{if($('#'+id))$('#'+id).value=''});
    $$('[data-relcheck]').forEach(x=>x.checked=false);
    $('#releaseStatus').textContent='Local release record cleared.';
  });

  function syllables(word){
    let w=String(word).toLowerCase().replace(/[^a-z']/g,'');
    if(!w)return 0;
    if(w.length<=3)return 1;
    w=w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/,'').replace(/^y/,'');
    const groups=w.match(/[aeiouy]{1,2}/g);
    return Math.max(1,groups?groups.length:1);
  }
  function endKey(line){
    const words=line.toLowerCase().match(/[a-z']+/g)||[];
    const w=words.at(-1)||'';
    if(!w)return '';
    const m=w.match(/[aeiouy][a-z']{0,4}$/);
    return m?m[0]:w.slice(-3);
  }
  $('#lyricsInput')?.addEventListener('input',e=>{
    const text=e.target.value;
    const words=text.match(/[A-Za-z']+/g)||[];
    const lines=text.split(/\n/).map(x=>x.trim()).filter(Boolean);
    $('#wordCount').textContent=words.length;
    $('#lineCount').textContent=lines.length;
    $('#syllableCount').textContent=words.reduce((n,w)=>n+syllables(w),0);
    const fam={};
    lines.forEach(line=>{
      const k=endKey(line);
      if(!k)return;
      (fam[k]??=[]).push((line.match(/[A-Za-z']+/g)||[]).at(-1));
    });
    const groups=Object.entries(fam).filter(([,v])=>v.length>1).sort((a,b)=>b[1].length-a[1].length);
    $('#rhymeResult').textContent=groups.length
      ? 'Repeated end-rhyme families (approx.):\n'+groups.slice(0,10).map(([k,v])=>'• '+k+': '+v.join(', ')).join('\n')
      : 'No repeated end-rhyme families detected yet.';
  });

  const angleCopy={
    story:(a,t,c)=>[
      t+' is more than a record—it comes from '+c+'.',
      'Behind '+t+': '+c+'.',
      'Every record has a reason. '+t+' started with '+c+'.'
    ],
    energy:(a,t,c)=>[
      'Turn '+t+' up. '+c+'.',
      t+' was built for volume. '+c+'.',
      'No quiet entrance on this one. '+t+' — '+c+'.'
    ],
    proof:(a,t,c)=>[
      'The movement keeps growing around '+t+'. '+c+'.',
      t+' keeps finding new ears. '+c+'.',
      'Another chapter for '+a+': '+t+'. '+c+'.'
    ],
    direct:(a,t,c)=>[
      t+' is out now. '+c+'.',
      'Press play on '+t+'. '+c+'.',
      'If you have not heard '+t+' yet, start here. '+c+'.'
    ]
  };
  $('#buildPromo')?.addEventListener('click',()=>{
    const a=$('#promoArtist').value.trim()||'HLR Artist';
    const t=$('#promoTitle').value.trim()||'the new release';
    const c=$('#promoContext').value.trim()||'independent music built on ownership and creative control';
    const link=$('#promoLink').value.trim();
    const angle=$('#promoAngle').value;
    const options=(angleCopy[angle]||angleCopy.direct)(a,t,c).map((x,i)=>
      'OPTION '+(i+1)+'\n'+x+'\n\n'+(link?link+'\n\n':'')+'#HustleLegendRecords #IndependentMusic #'+a.replace(/[^A-Za-z0-9]/g,'')
    );
    $('#promoResult').textContent=options.join('\n\n────────────\n\n');
  });
})();