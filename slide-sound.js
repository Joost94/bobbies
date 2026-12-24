'use strict';
// Glijbaan, part 6. Its own sounds, calculated on the spot. They go to the effects bus of music.js,
// so the button for sound effects works on all of them.
const SlideSound=(()=>{
  let hiss=null,rush=null,last=0,chain=0,hum=null;
  const bus=()=>Sound.isOn('effects')&&Sound.effects||null,hz=n=>440*2**((n-69)/12);
  function noise(c){
    if(hiss?.sampleRate===c.sampleRate)return hiss;
    hiss=c.createBuffer(1,c.sampleRate*2,c.sampleRate);const d=hiss.getChannelData(0);let a=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;a=a*.86+w*.14;d[i]=w*.35+a*1.6}
    // The end runs into the beginning, so the loop has no tick.
    const n=2000;for(let i=0;i<n;i++){const k=i/n;d[d.length-n+i]=d[d.length-n+i]*(1-k)+d[i]*k}return hiss;
  }
  // One sound: a tone or a breath of noise that swells, fades and may slide to another pitch.
  function note({at=0,d=.3,f=440,to=f,wave='sine',vol=.08,up=.008,band=0,q=1}){
    const E=bus();if(!E)return;const c=E.audio,t=c.currentTime+at,g=c.createGain();let s,out;
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+up);g.gain.exponentialRampToValueAtTime(.0004,t+d);g.connect(E.out);
    if(band){s=c.createBufferSource();s.buffer=noise(c);s.loop=true;out=c.createBiquadFilter();out.type='bandpass';out.Q.value=q;out.frequency.setValueAtTime(f,t);out.frequency.exponentialRampToValueAtTime(Math.max(30,to),t+d);s.connect(out);out.connect(g);s.start(t,Math.random()*1.5)}
    else{s=c.createOscillator();s.type=wave;s.frequency.setValueAtTime(f,t);s.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+d);s.connect(g);s.start(t)}
    s.stop(t+d+.05);s.onended=()=>g.disconnect();
  }
  const bell=(n,at=0,vol=.07,d=.7)=>{note({f:hz(n),at,d,vol});note({f:hz(n)*2.76,at,d:d*.35,vol:vol*.22})};
  // The rush of the ring over the slide, and of the wind in the air. Without a new call it fades away by itself.
  function wind(speed,air){
    const E=bus();if(!E){rush=null;return}const c=E.audio,t=c.currentTime;
    if(rush?.c!==c){
      const s=c.createBufferSource(),low=c.createBiquadFilter(),high=c.createBiquadFilter(),a=c.createGain(),b=c.createGain();s.buffer=noise(c);s.loop=true;
      low.type='bandpass';low.Q.value=.7;high.type='bandpass';high.Q.value=.9;a.gain.value=b.gain.value=0;s.connect(low);low.connect(a);a.connect(E.out);s.connect(high);high.connect(b);b.connect(E.out);s.start();rush={c,low,high,a,b};
    }
    const k=Math.min(1.3,speed/34);
    rush.low.frequency.setTargetAtTime(170+k*k*520,t,.08);rush.high.frequency.setTargetAtTime(700+k*900+(air?500:0),t,.12);
    for(const [g,v] of [[rush.a,air?0:.062*k*k],[rush.b,(air?.070:.013)*k*k]]){g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(v,t,.06);g.gain.setTargetAtTime(0,t+.20,.07)}
  }
  function beam(power){
    const E=bus();if(!E){hum=null;return}const c=E.audio,t=c.currentTime;
    if(hum?.c!==c){const o=c.createOscillator(),w=c.createOscillator(),d=c.createGain(),g=c.createGain();o.type='triangle';o.frequency.value=330;w.frequency.value=7;d.gain.value=26;g.gain.value=0;w.connect(d);d.connect(o.frequency);o.connect(g);g.connect(E.out);o.start();w.start();hum={c,o,g}}
    hum.o.frequency.setTargetAtTime(300+power*260,t,.2);hum.g.gain.cancelScheduledValues(t);hum.g.gain.setTargetAtTime(.030*power,t,.08);hum.g.gain.setTargetAtTime(0,t+.2,.07);
  }
  const scale=[0,2,4,7,9,12,14,16,19,21,24];
  const sounds={
    // Every star of a row sounds a little higher.
    star(){const E=bus();if(!E)return;const t=E.audio.currentTime;chain=t-last<.62?Math.min(chain+1,scale.length-1):0;last=t;const n=76+scale[chain];bell(n,0,.055,.4);bell(n+7,.045,.035,.35)},
    big(){[0,4,7,12,16].forEach((n,i)=>bell(79+n,i*.06,.06,.6))},
    fast(){bell(88,0,.075,.8);bell(93,.09,.075,.9);bell(100,.18,.05,.9)},
    slow(){note({f:hz(62),to:hz(57),d:.35,vol:.05,wave:'triangle'})},
    boost(){note({f:260,to:2400,d:.55,vol:.32,up:.05,band:1,q:1.1});note({f:hz(52),to:hz(88),d:.45,vol:.09,wave:'triangle'})},
    leap(){note({f:380,to:1500,d:.8,vol:.17,up:.12,band:1,q:.8});note({f:hz(64),to:hz(83),d:.32,vol:.06})},
    land(){note({f:180,to:60,d:.22,vol:.34,band:1,q:.8});note({f:120,to:46,d:.20,vol:.15});note({f:1300,to:320,d:.20,vol:.17,band:1,q:.7})},
    loop(){note({f:300,to:2100,d:1.1,vol:.20,up:.4,band:1,q:1.4});[0,4,7,12,16,19].forEach((n,i)=>bell(67+n,.10+i*.11,.030,.35))},
    slime(){for(let i=0;i<4;i++)note({f:260+Math.random()*160,to:90,d:.11,at:i*.055,vol:.085});note({f:700,to:220,d:.3,vol:.13,band:1,q:2})},
    pop(){note({f:hz(70),to:hz(94),d:.07,vol:.14});note({f:2600,to:900,d:.08,vol:.10,band:1})},
    oops(){note({f:hz(79),to:hz(55),d:.6,vol:.09,wave:'triangle'})},
    saved(){[72,76,79,84].forEach((n,i)=>bell(n,i*.07,.05,.45))},
    cloud(){note({f:500,to:260,d:1.1,vol:.16,up:.4,band:1,q:.5})},
    splash(){note({f:1500,to:300,d:1.1,vol:.55,up:.01,band:1,q:.45});note({f:420,to:110,d:.5,vol:.35,band:1,q:.7});for(let i=0;i<9;i++)note({f:500+Math.random()*900,to:1100+Math.random()*900,d:.07+Math.random()*.06,at:.18+i*.09+Math.random()*.06,vol:.035})},
    ready(){bell(84,0,.05,.5)},
    count(n){n?bell(72,0,.075,.35):[72,76,79,84].forEach((m,i)=>bell(m,i*.03,.06,.7))},
    look(){note({f:320,to:700,d:2.4,vol:.09,up:1.2,band:1,q:.6});[64,71,76,83,88].forEach((n,i)=>bell(n,.35+i*.16,.026,1.3))},
    fair(){[72,76,79,76,84].forEach((n,i)=>bell(n,i*.12,.06,.55))}
  };
  const play=(name,x)=>{if(bus())sounds[name]?.(x)};
  return {play,wind,beam};
})();
