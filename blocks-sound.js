'use strict';
// Bobbies Blokkenwereld, part 8: its own sounds, made on the spot. They go to Sound.effects.out, so the button for sound effects works on them.
const BlockSound=(()=>{
  const last=new Map();let hiss=null,stream=null,combo=0,comboAt=0;
  const engine=()=>{const e=typeof Sound==='undefined'?null:Sound.effects;return e&&e.audio.state==='running'&&(Sound.isOn?.('effects')??true)?e:null};
  const midi=n=>440*2**((n-69)/12);
  // One tone: from f to g in d seconds, v loud. wobble: [how often, how much].
  function tone(e,f,d,v,{at=0,to=f,wave='sine',rise=.006,low=0,wobble}={}){
    const {audio,out}=e,t=audio.currentTime+at,o=audio.createOscillator(),g=audio.createGain();
    o.type=wave;o.frequency.setValueAtTime(f,t);if(Array.isArray(to))to.forEach((q,i)=>o.frequency.exponentialRampToValueAtTime(q,t+d*(i+1)/to.length));else if(to!==f)o.frequency.exponentialRampToValueAtTime(to,t+d*.85);
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+rise);g.gain.exponentialRampToValueAtTime(v*.45,t+rise+(d-rise)*.5);g.gain.exponentialRampToValueAtTime(.0001,t+d);
    let end=g;if(low){end=audio.createBiquadFilter();end.type='lowpass';end.frequency.value=low;g.connect(end)}
    if(wobble){const m=audio.createOscillator(),a=audio.createGain();m.frequency.value=wobble[0];a.gain.value=wobble[1];m.connect(a);a.connect(o.frequency);m.start(t);m.stop(t+d)}
    o.connect(g);end.connect(out);o.start(t);o.stop(t+d+.02);
  }
  function noise(e,d,v,{at=0,type='bandpass',f=1200,to=f,q=.8,rise=.004}={}){
    const {audio,out}=e,t=audio.currentTime+at;
    if(!hiss){hiss=audio.createBuffer(1,audio.sampleRate,audio.sampleRate);const a=hiss.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}
    const s=audio.createBufferSource(),b=audio.createBiquadFilter(),g=audio.createGain();s.buffer=hiss;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,t);if(to!==f)b.frequency.exponentialRampToValueAtTime(to,t+d);
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+rise);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(b);b.connect(g);g.connect(out);s.start(t,Math.random()*.6);s.stop(t+d+.02);
  }
  const bell=(e,n,v=.07,at=0,d=.55)=>{tone(e,midi(n),d,v,{at,rise:.003});tone(e,midi(n)*2.76,d*.4,v*.22,{at,rise:.002})};
  // Building goes up the scale as long as the blocks keep coming, in the key of the song.
  const scale=[67,69,71,74,76,79,81,83,86,88,91];
  const materials={
    hout:e=>{noise(e,.05,.16,{f:950,q:2.2});tone(e,230,.07,.11,{to:150,wave:'triangle'})},
    steen:e=>{noise(e,.045,.13,{f:2100,q:1.4});tone(e,170,.08,.12,{to:95,wave:'triangle'})},
    zacht:e=>{noise(e,.09,.13,{type:'lowpass',f:1300,to:500});tone(e,150,.07,.08,{to:100})},
    glas:e=>{bell(e,96,.045,0,.3);noise(e,.03,.05,{f:5200,q:2})},
    water:e=>{tone(e,310,.11,.11,{to:760});tone(e,420,.09,.07,{at:.06,to:980})},
    snoep:e=>{tone(e,620,.07,.08,{to:1050});noise(e,.05,.05,{f:4200})},
    wolk:e=>{noise(e,.16,.07,{type:'lowpass',f:900,to:350,rise:.03});tone(e,480,.16,.04,{to:760,rise:.03})},
    ster:e=>{[79,83,86].forEach((n,i)=>bell(e,n,.045,i*.045,.4))}
  };
  const stuff={hout:'hout',deur:'hout',trap:'hout',hek:'hout',klimrek:'hout',tafel:'hout',stoel:'hout',mand:'hout',schat:'hout',boom:'zacht',baksteen:'steen',steen:'steen',rots:'steen',dak:'steen',torendak:'steen',koek:'steen',ei:'steen',glas:'glas',raam:'glas',water:'water',snoep:'snoep',taart:'snoep',trampoline:'snoep',wolk:'wolk',sneeuw:'zacht',ster:'ster',lamp:'ster',regenboog:'ster'};
  const cues={
    put(e,key){
      materials[stuff[key]||'zacht'](e);const t=e.audio.currentTime;combo=t-comboAt<2.2?Math.min(scale.length-1,combo+1):0;comboAt=t;if(key!=='ster'&&key!=='regenboog')tone(e,midi(scale[combo]),.16,.040,{at:.015,rise:.004});
    },
    note(e,n){bell(e,scale[((n%scale.length)+scale.length)%scale.length],.085,0,.7)},
    dig(e,key){noise(e,.10,.17,{type:'lowpass',f:1500,to:420});noise(e,.06,.10,{at:.05,type:'lowpass',f:1100,to:500});tone(e,140,.09,.10,{to:70,wave:'triangle'})},
    paint(e){noise(e,.17,.075,{f:900,to:2900,q:1.1,rise:.03});tone(e,midi(74+Math.random()*8|0),.14,.035,{at:.05})},
    no(e){tone(e,170,.10,.10,{to:130,wave:'triangle'});tone(e,150,.13,.10,{at:.12,to:105,wave:'triangle'})},
    undo(e){tone(e,midi(76),.09,.06,{to:midi(69)})},redo(e){tone(e,midi(69),.09,.06,{to:midi(76)})},turn(e){noise(e,.05,.07,{f:1500,q:2});tone(e,midi(74),.07,.05,{to:midi(79)})},
    pop(e){tone(e,midi(72),.09,.10,{to:midi(88)})},bubble(e){[0,.09,.17].forEach((at,i)=>tone(e,360+i*130,.12,.075,{at,to:760+i*160}))},
    door(e){noise(e,.05,.07,{f:1300,q:3});tone(e,240,.16,.045,{to:330,wave:'triangle'})},shut(e){noise(e,.06,.11,{f:600,q:1.2});tone(e,190,.07,.07,{to:120,wave:'triangle'})},
    chest(e){tone(e,200,.2,.05,{to:300,wave:'triangle'});[76,79,83,88].forEach((n,i)=>bell(e,n,.05,.12+i*.07))},
    bounce(e){tone(e,170,.30,.13,{to:[430,260],wave:'triangle'})},hop(e){tone(e,300,.09,.035,{to:430})},jump(e){tone(e,330,.16,.065,{to:640})},land(e){noise(e,.06,.08,{type:'lowpass',f:700,to:300})},
    splash(e){noise(e,.32,.13,{type:'lowpass',f:2400,to:500,rise:.01});tone(e,420,.1,.05,{at:.05,to:820})},slide(e){tone(e,620,.55,.055,{to:[1250,520],rise:.04});noise(e,.5,.035,{f:1600,to:700,rise:.1})},
    step(e){noise(e,.035,.028,{type:'lowpass',f:900+Math.random()*500})},munch(e){noise(e,.05,.06,{f:1500+Math.random()*800,q:1.5})},
    photo(e){noise(e,.03,.16,{f:3400,q:1.2});noise(e,.05,.13,{at:.09,f:2000,q:1.2})},
    lift(e){[60,64,67,72].forEach((n,i)=>tone(e,midi(n),.12,.045,{at:i*.03}))},
    hatch(e){[0,.14,.3].forEach(at=>noise(e,.035,.14,{at,f:2600,q:2}));tone(e,500,.12,.09,{at:.44,to:1100});tone(e,900,.10,.06,{at:.62,to:1300});tone(e,900,.10,.06,{at:.76,to:1400})},
    wonder(e){[67,71,74,79,83,86,91,95].forEach((n,i)=>bell(e,n,.052,i*.055,.7))},
    done(e){[[67,0],[71,.13],[74,.26],[79,.39],[76,.58],[79,.71],[83,.84],[86,1.0]].forEach(([n,at])=>{bell(e,n,.085,at,.8);tone(e,midi(n-12),.24,.05,{at,wave:'triangle'})})},
    evening(e){[79,76,74,71].forEach((n,i)=>bell(e,n,.05,i*.13,.9));tone(e,392,.30,.045,{at:.8,to:370,rise:.05});tone(e,392,.55,.045,{at:1.22,to:330,rise:.06})},
    morning(e){[71,74,76,79,83].forEach((n,i)=>bell(e,n,.05,i*.09,.7));cues.chirp(e)},
    chirp(e){for(const [at,f] of [[0,2300],[.10,2700],[.20,2400],[.42,2600],[.5,3000]])tone(e,f,.07,.018,{at,to:f*1.25})},
    zzz(e){tone(e,110,.7,.018,{to:[150,95],rise:.2,low:500})},
    voice(e,who){(voices[who]||voices.konijn)(e)}
  };
  // What the animals say, friendly and short.
  const voices={
    langnek(e){tone(e,150,.75,.13,{to:[230,205,150],wave:'triangle',rise:.08,wobble:[5,6]});tone(e,300,.7,.03,{to:[460,410,300],rise:.09})},
    trike(e){tone(e,190,.42,.13,{to:[290,170],wave:'sawtooth',low:900,rise:.03,wobble:[11,14]});tone(e,175,.3,.10,{at:.44,to:[240,150],wave:'sawtooth',low:800,rise:.03})},
    rex(e){tone(e,120,.62,.17,{to:[215,185,90],wave:'sawtooth',low:760,rise:.05,wobble:[26,24]});noise(e,.6,.07,{type:'lowpass',f:900,to:300,rise:.08});tone(e,520,.16,.05,{at:.68,to:760})},
    stego(e){tone(e,260,.30,.12,{to:[330,240],wave:'triangle',rise:.04,wobble:[8,9]});tone(e,330,.34,.10,{at:.32,to:[410,280],wave:'triangle',rise:.04})},
    konijn(e){[0,.12].forEach((at,i)=>tone(e,900+i*150,.08,.075,{at,to:1350+i*180}))},
    eekhoorn(e){[0,.075,.15,.225].forEach((at,i)=>tone(e,1250+(i%2)*260,.055,.06,{at,to:980}))},
    slak(e){tone(e,250,.55,.08,{to:[520,300],rise:.12,wobble:[6,14]})},
    beestje(e){tone(e,235,.6,.06,{to:[330,260],wave:'sawtooth',low:1500,rise:.06,wobble:[34,30]});tone(e,1500,.07,.04,{at:.62,to:1900})},
    eend(e){for(const at of [0,.2,.38])tone(e,430,.13,.12,{at,to:[540,330],wave:'sawtooth',low:1700,rise:.01,wobble:[40,30]})},
    kikker(e){for(const at of [0,.24])tone(e,190,.19,.13,{at,to:[300,215],wave:'sawtooth',low:1000,rise:.02,wobble:[32,55]})},
    egel(e){for(const at of [0,.11,.24,.34])noise(e,.07,.09,{at,f:2300,to:1500,q:1.5,rise:.02});tone(e,760,.09,.05,{at:.46,to:980})},
    eenhoorn(e){tone(e,760,.55,.055,{to:[1020,700],wave:'triangle',rise:.03,wobble:[13,60]});[86,91,95,98].forEach((n,i)=>bell(e,n,.04,.25+i*.07,.7))},
    sneeuwpop(e){for(const at of [0,.24,.48])tone(e,235,.19,.12,{at,to:[250,175],wave:'triangle',rise:.03});[88,93,88,95].forEach((n,i)=>bell(e,n,.045,.1+i*.13,.5))}
  };
  const gaps={step:.16,hop:.15,munch:.16,zzz:1.4,chirp:3,dig:.05,paint:.06,put:.03,door:.25,shut:.25,voice:.1};
  function play(name,value){
    const e=engine();if(!e||!cues[name])return;const t=e.audio.currentTime;if(t-(last.get(name)??-9)<(gaps[name]??.04))return;last.set(name,t);
    try{cues[name](e,value)}catch(error){console.warn(error)}
  }
  // The soft rushing of the waterfalls, louder when there are more of them.
  function fall(loud){
    const e=typeof Sound==='undefined'?null:Sound.effects;if(!e)return;
    if(!stream){
      if(!loud)return;const {audio,out}=e,b=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate),a=b.getChannelData(0);let q=0;for(let i=0;i<a.length;i++){q+=(Math.random()*2-1-q)*.09;a[i]=q*2.4*Math.min(1,i/2000,(a.length-i)/2000)}
      const s=audio.createBufferSource(),f=audio.createBiquadFilter(),g=audio.createGain();s.buffer=b;s.loop=true;f.type='bandpass';f.frequency.value=900;f.Q.value=.35;g.gain.value=0;s.connect(f);f.connect(g);g.connect(out);s.start();stream={g,loud:0};
    }
    if(Math.abs(stream.loud-loud)<.004)return;stream.loud=loud;stream.g.gain.setTargetAtTime(loud,e.audio.currentTime,.25);
  }
  return {play,fall};
})();
