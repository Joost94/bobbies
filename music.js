// A 32-bar game arrangement inspired by the opening motif of Unity by TheFatRat.
// Instruments, drums and effects are synthesized locally. Only the hero voices are sound files.
const Sound=(()=>{
  let audio,master,tune,effects,noise,lead,pad,tick=0,next=0,hushed=false;
  // Music and sound effects each have a switch. "ballonpret-muted" is the older switch for both.
  const on={music:true,effects:true};
  let kept={...on};
  try{
    const old=localStorage.getItem('ballonpret-muted')==='yes'?'off':'on';
    for(const kind in on)on[kind]=(localStorage.getItem('ballonpret-'+kind)||old)==='on';
  }catch{}
  const level=()=>on.music?hushed?.24:.78:0;
  const sixteenth=60/105/4;
  // Root, followed by the four upper voices.
  const harmony=[
    [40,55,59,62,64],[36,55,59,60,64],[38,54,57,62,64],[45,52,57,59,61],
    [40,55,59,62,64],[36,55,59,60,64],[43,55,59,62,67],[38,54,57,62,64],
    [36,55,59,60,64],[38,54,57,62,64],[40,55,59,62,64],[43,55,59,62,67],
    [36,55,59,60,64],[45,52,55,60,64],[38,54,57,62,64],[35,54,59,63,66]
  ];
  // Sixteenth-note position, pitch, length. Answer the descending hook with
  // new climbing phrases and switch octaves on the return.
  const hook=[[0,71,1],[1,69,2],[4,67,1],[5,64,2],[8,62,1],[9,64,4]];
  const melody=[
    hook,
    [...hook,[14,67,2]],
    [[0,69,1],[1,67,2],[4,66,1],[5,62,2],[8,64,1],[9,66,2],[12,69,3]],
    [[0,71,3],[4,69,2],[7,64,2],[10,67,2],[13,69,2]],
    hook,
    [[0,71,1],[1,69,2],[4,67,1],[5,64,2],[8,67,2],[11,72,2],[14,71,2]],
    [[0,67,1],[1,69,2],[4,71,1],[5,74,3],[9,71,1],[10,74,2],[13,76,2]],
    [[0,78,3],[4,76,2],[7,74,3],[11,69,2],[14,71,2]],
    [[0,76,4],[6,74,1],[7,72,2],[10,71,2],[13,67,2]],
    [[0,69,4],[5,71,1],[6,74,2],[10,78,2],[14,76,1]],
    [[0,71,1],[1,74,2],[4,76,3],[9,79,2],[12,76,3]],
    [[0,74,5],[6,71,2],[10,69,1],[11,67,3]],
    [[0,67,2],[3,72,2],[6,76,3],[11,74,1],[12,72,2]],
    [[0,69,3],[4,72,2],[8,71,1],[9,69,2],[12,64,2]],
    [[0,66,2],[3,69,2],[6,74,2],[10,76,2],[13,74,2]],
    [[0,71,3],[4,66,2],[7,63,3],[12,66,1],[13,69,2]]
  ];
  function init(){
    if(!audio){
      const C=window.AudioContext||window.webkitAudioContext;
      if(!C)return;
      audio=new C();
      master=audio.createGain();master.gain.value=.55;
      master.connect(audio.destination);
      tune=audio.createGain();tune.gain.value=level();tune.connect(master);
      effects=audio.createGain();effects.gain.value=on.effects?1:0;effects.connect(master);
      const wave=coeff=>audio.createPeriodicWave(new Float32Array(coeff.length),Float32Array.from(coeff));
      lead=wave([0,1,.28,.19,.085,.068,.025,.02]);
      pad=wave([0,1,.12,.17,.025,.024]);
      noise=audio.createBuffer(1,Math.ceil(audio.sampleRate*.23),audio.sampleRate);
      const data=noise.getChannelData(0);
      for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
      next=audio.currentTime+.05;setInterval(schedule,55);schedule();
      voices.forEach(prepare);
    }
    // Safari calls the state 'interrupted' after a phone call, so resume from anything but 'running'.
    if(!document.hidden&&audio.state!=='running')audio.resume().catch(()=>{});
  }
  function note(n,t,d,v,wave='sine',bus=tune,end=null,attack=.011,tail=.065){
    const env=audio.createGain(),o=audio.createOscillator();
    if(typeof wave==='string')o.type=wave;else o.setPeriodicWave(wave);
    o.frequency.setValueAtTime(440*2**((n-69)/12),t);
    if(end!==null)o.frequency.exponentialRampToValueAtTime(440*2**((end-69)/12),t+d*.75);
    env.gain.setValueAtTime(0,t);
    env.gain.linearRampToValueAtTime(v,t+attack);
    env.gain.exponentialRampToValueAtTime(v*.5,t+d*.58);
    env.gain.exponentialRampToValueAtTime(.0001,t+d+tail);
    o.connect(env);env.connect(bus);o.start(t);o.stop(t+d+tail+.01);
  }
  function percussion(t,snare,volume,bus=tune){
    const source=audio.createBufferSource(),filter=audio.createBiquadFilter(),env=audio.createGain();
    source.buffer=noise;
    filter.type=snare?'bandpass':'highpass';filter.frequency.value=snare?1850:7400;
    filter.Q.value=snare?.75:.45;
    const d=snare?.15:.074;
    env.gain.setValueAtTime(.0001,t);env.gain.linearRampToValueAtTime(volume,t+.003);
    env.gain.exponentialRampToValueAtTime(.0001,t+d);
    source.connect(filter);filter.connect(env);env.connect(bus);source.start(t);source.stop(t+d+.01);
  }
  function playTick(i,t){
    const bar=Math.floor(i/16)%32,k=bar%16,s=i%16,ch=harmony[k];
    const full=bar>=16&&bar<28,chorus=bar>=4&&bar<12||full;
    const beat=sixteenth;
    for(const [at,n,len] of melody[k]){
      if(at!==s)continue;
      const duration=beat*len*.91;
      note(n,t,duration,.112,lead);
      note(n+12,t,Math.min(.195,duration),full?.041:.026,'sine');
      if(full)note(n-.09,t+.008,duration,.047,pad);
      note(n+12,t+beat*3,.11,.015,'sine');
    }
    if(s===0||s===8){
      ch.slice(1).forEach((a,j)=>note(a,t+j*.013,beat*7.7,.032,pad,tune,null,.12,.24));
    }
    if(s===0||s===6||s===10||s===14&&chorus){
      note(ch[0]+(s===10?12:0),t,beat*(s===0?4.7:2.6),.136,'triangle');
    }
    if((s===2||s===10||s===14)&&bar>=2){
      const pick=ch[1+((bar+Math.floor(s/4))%4)];
      note(pick+12,t,.19,.028,'sine');
    }
    if(bar>=2&&bar<31){
      if(s===0||s===8||chorus&&(s===4||s===12)){
        note(48,t,.143,.152,'sine',tune,29,.003,.075);
      }
      if(s===4||s===12){
        percussion(t,true,.086);percussion(t+.024,true,.06);
        note(56,t,.072,.036,'triangle',tune,49);
      }
      if(s%4===2||full&&s%2===0)percussion(t,false,s%4===2?.045:.02);
    }
  }
  function schedule(){
    if(audio.state!=='running'||!on.music)return;
    if(next<audio.currentTime)next=audio.currentTime+.025;
    while(next<audio.currentTime+.22){
      playTick(tick,next);
      next+=sixteenth;tick=(tick+1)%512;
    }
  }
  // One continuous, quiet engine voice follows speed. Silence it on every exit.
  let engine,engineGain,lastSpeed=-1;
  function motor(speed){
    if(!audio||!engine&&!speed)return;
    if(!engine){
      engine=audio.createOscillator();engine.type='triangle';
      engineGain=audio.createGain();engineGain.gain.value=0;
      engine.connect(engineGain);engineGain.connect(effects);engine.start();
    }
    if(Math.abs(speed-lastSpeed)<.014&&!!speed===!!lastSpeed)return;
    lastSpeed=speed;
    engine.frequency.setTargetAtTime(52+speed*71,audio.currentTime,.065);
    engineGain.gain.setTargetAtTime(speed?.033+speed*.04:0,audio.currentTime,.044);
  }
  const lastFx=new Map();
  function fx(type,id=0){
    if(!audio||!on.effects)return;
    const t=audio.currentTime;
    // Cap overlapping pops and impacts in busy two-player rounds.
    if(t-(lastFx.get(type)??-1)<(type==='boing'?.13:.032))return;
    lastFx.set(type,t);
    const slide=(a,b,d,v=.08,w='sine',at=0)=>note(a,t+at,d,v,w,effects,b,.006,.035);
    switch(type){
      case 'bounce':return slide(60-id*2,73-id*3,.11,.056);
      case 'jump':return slide([65,59,56][id],[79,76,68][id],.155,.076,'triangle');
      case 'land':return slide(50+id,37,.064,.062);
      case 'pop':slide(71-id*3,90-id*4,.065,.13);return slide(84,58,.062,.07,'sine',.043);
      case 'boing':return slide(57-id*3,66-id*3,.084,.044);
      case 'beam':return slide(85-id*2,68-id*2,.1,.062,'triangle');
      case 'spring':slide(48,85,.24,.135);return slide(69,92,.18,.065,'sine',.07);
      case 'squish':return slide(74,38,.14,.12,'triangle');
      case 'impact':percussion(t,true,.148,effects);return slide(53,26,.24,.16,'triangle');
      case 'launch':percussion(t,false,.078,effects);return slide(35,69,.55,.09,'triangle');
      case 'boost':slide(44,68,.4,.1,'triangle');return slide(56,80,.47,.057);
      case 'paste':slide(69,83,.056,.09);return slide(87,79,.077,.055,'sine',.051);
      case 'peel':return slide(78,61,.118,.065);
      case 'paint':return slide(71+id,83+id,.12,.038);
      case 'brake':return slide(64,43,.17,.06,'triangle');
      case 'bark':slide(64,52,.077,.108,'triangle');return slide(67,51,.1,.091,'triangle',.11);
      case 'tick':return slide(67,67,.12,.1);
    }
    if(type==='lift')return note(64,t,.48,.086,'sine',effects,83);
    if(type==='lost')return note(76,t,.28,.103,'triangle',effects,59);
    const seq={flag:[72,76,79,84],rescue:[79,86,91,95],shield:[64,71,76,83],
      gate:[72,79,84],go:[72,76,79],tap:[71,76],star:[83,88],bonus:[79,83,86,91],moon:[76,83,88],
      record:[67,71,74,79,76,79,83,88],finish:[71,69,67,64,71,76]}[type]||[];
    const long=type==='finish'||type==='record';
    seq.forEach((n,i)=>note(n,t+i*(long?.14:.064),long?.39:.18,long?.15:.095,'sine',effects));
  }
  // What a hero calls when a child picks them. To replace one, save another MP3 under the same name.
  // The bark is cut from "Miniature Dachshund Bark - Indoors" by Ligidium (Freesound, CC0), in ESC-10 by K. J. Piczak (CC BY 3.0).
  const voices=['arwen','river','bobbie'],clips=[];
  function prepare(name,id){
    const src='assets/'+name+'.mp3';
    // A page opened from a folder may not read files, but it may play them.
    const plain=()=>{
      const file=new Audio(src);file.preload='auto';file.volume=.55;
      clips[id]=()=>{file.currentTime=0;file.play().catch(()=>{})};
    };
    if(location.protocol==='file:')return plain();
    fetch(src).then(r=>r.ok?r.arrayBuffer():Promise.reject())
      .then(data=>new Promise((done,fail)=>audio.decodeAudioData(data,done,fail)))
      .then(buffer=>{clips[id]=()=>{
        const source=audio.createBufferSource();source.buffer=buffer;source.connect(effects);source.start();
      }}).catch(plain);
  }
  function voice(id){
    if(!audio||!on.effects)return;
    if(clips[id])clips[id]();else fx('tap');
  }
  // toggle('music') or toggle('effects'). Without a kind it silences both, or brings back what was on.
  function toggle(kind){
    if(kind)on[kind]=!on[kind];
    else if(on.music||on.effects){kept={...on};on.music=on.effects=false}
    else Object.assign(on,kept);
    try{for(const k in on)localStorage.setItem('ballonpret-'+k,on[k]?'on':'off')}catch{}
    init();
    if(audio){
      tune.gain.setTargetAtTime(level(),audio.currentTime,.015);
      effects.gain.setTargetAtTime(on.effects?1:0,audio.currentTime,.015);
    }
    fx('tap');
  }
  return {init,fx,voice,motor,toggle,isOn:kind=>on[kind],
  // For a sound that a game makes itself: connect it to out, so the sound effects button works for it too.
  get effects(){return audio?{audio,out:effects}:null},
  quiet(q){hushed=q;if(audio)tune.gain.setTargetAtTime(level(),audio.currentTime,.1)},
  visibility(){if(!audio)return;if(document.hidden)audio.suspend().catch(()=>{});else init()}};
})();
