'use strict';
// Leren: the voice that reads everything aloud, and the sounds of the animals and things.
// The recordings are MP3 written as text in assets/leren-stem-*.js: one pack for everywhere, one for each place and
// one with sounds. A page opened from a folder may not read sound files, but it may load scripts.
const LearnVoice=(()=>{
  const stamp=(document.currentScript?.src.split('?')[1]||'')&&'?'+document.currentScript.src.split('?')[1];
  const packs={},asked={},buffers=new Map(),playing=new Set();
  let line=null;
  // Each pack file calls this.
  const pack=(name,clips)=>{packs[name]=clips};
  function load(name){
    return asked[name]??=new Promise(done=>{
      const s=document.createElement('script');s.src='assets/leren-stem-'+name+'.js'+stamp;
      s.onload=()=>done(true);s.onerror=()=>{delete asked[name];s.remove();done(false)};document.head.append(s);
    });
  }
  const code=text=>{for(const p in packs)if(p!=='geluid'&&packs[p][text])return packs[p][text]};
  // Is there anybody who can hear it now?
  const audible=()=>Sound.isOn('effects')&&Sound.effects?.audio.state==='running';
  function buffer(id,base){
    const out=Sound.effects;if(!out||!base)return null;
    let b=buffers.get(id);
    if(b){buffers.delete(id);buffers.set(id,b);return b}
    const raw=atob(base),bytes=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
    b=new Promise(ok=>out.audio.decodeAudioData(bytes.buffer,ok,()=>ok(null)));buffers.set(id,b);
    if(buffers.size>90)buffers.delete(buffers.keys().next().value);
    return b;
  }
  function start(b,{at=0,volume=1,speed=1}={}){
    const {audio,out}=Sound.effects,source=audio.createBufferSource(),gain=audio.createGain();
    source.buffer=b;source.playbackRate.value=speed;gain.gain.value=volume;source.connect(gain);gain.connect(out);source.start(audio.currentTime+at);
    playing.add(source);source.onended=()=>playing.delete(source);return source;
  }
  // How long it takes to read a text, for when there is no sound.
  const reading=t=>.55+t.length*.052;
  // Says parts one after another. A part is a text, or {say,pause,gap,speed,start,end}. done() comes when all is said.
  function say(parts,done){
    quiet();line={parts:[].concat(parts).filter(Boolean).map(p=>typeof p==='string'?{say:p}:p),i:-1,left:0,done};next();
  }
  function next(){
    const l=line,old=l.parts[l.i],part=l.parts[++l.i];l.source=null;l.wave=null;old?.end?.();if(line!==l)return;
    if(!part){line=null;l.done?.();return}
    part.start?.();if(line!==l)return;
    if(!part.say){l.left=part.pause??.3;return}
    const b=audible()?buffer(part.say,code(part.say)):null;
    if(!b){l.left=reading(part.say);return}
    l.left=4;l.wait=true;
    b.then(b=>{
      if(line!==l||l.parts[l.i]!==part)return;
      l.wait=false;if(!b||!audible()){l.left=reading(part.say);return}
      const speed=part.speed||1;l.source=start(b,{speed});l.wave=b.getChannelData(0);l.sr=b.sampleRate*speed;l.t=0;l.left=b.duration/speed+(part.gap??.14);
    });
  }
  function update(dt){
    if(!line)return;
    line.left-=dt;if(line.wave)line.t+=dt;
    if(line.left<=0){line.wait=false;next()}
  }
  // How far the mouth is open, 0 to 1.
  function mouth(){
    if(!line?.wave)return line&&line.parts[line.i]?.say&&!line.wait?.5+.5*Math.sin(line.left*21):0;
    const from=Math.floor(line.t*line.sr),w=line.wave;let s=0,n=0;for(let i=from;i<from+900&&i<w.length;i+=6){s+=w[i]*w[i];n++}
    return n?Math.min(1,Math.sqrt(s/n)*7):0;
  }
  function quiet(){const l=line;line=null;if(l?.source){try{l.source.stop()}catch{}}}
  // A sound of a thing. It knows how long it takes, so that the voice can wait for it.
  function play(name,o={}){
    if(!name||!audible())return;
    const b=buffer('*'+name,packs.geluid?.[name]);b?.then(b=>{if(b&&audible())start(b,{volume:1,...o})});
  }
  // One note of the xylophone.
  function tone(f,at=0,volume=.3){
    if(!audible())return;
    const {audio,out}=Sound.effects,t=audio.currentTime+at;
    for(const [k,v,d] of [[1,volume,.55],[3.93,volume*.32,.16],[9.4,volume*.1,.06]]){
      const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=f*k;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+d);
      o.connect(g);g.connect(out);o.start(t);o.stop(t+d+.02);playing.add(o);o.onended=()=>playing.delete(o);
    }
  }
  // Everything still at once: on pause, or when the game is left.
  function hush(){quiet();for(const s of playing){try{s.stop()}catch{}}playing.clear()}
  // What would have come after the line that is being said. For a pause in the middle of it.
  const pending=()=>line?.done||null;
  return {pack,load,say,update,mouth,quiet,play,tone,hush,pending,audible,get busy(){return !!line},get text(){return line?.parts[line.i]?.say},has:t=>!!code(t),packs};
})();
