'use strict';
// Politie en boefje, part 7. Every sound is calculated on the spot: animals, sirens, water, bells, children who cheer.
// They go to the effects bus of music.js, so the button for sound effects works on all of them.
// Only Bobbie's bark is a recording: the one that he also gives in the menu.
const CitySound=(()=>{
  const {max,min,random,sin,cos,tan,floor,round,exp,hypot,PI}=Math,RATE=24000;let hiss=null,tap=null,next=0,turn=0;
  const bus=()=>Sound.isOn('effects')&&Sound.effects||null;

  /* ---- The voice maker: a buzzing throat, breath, and a mouth that changes shape while it sounds ---- */
  // A path is a list of [part of the length, value]. A number alone stays the same.
  const at=(p,k)=>{if(!p.length)return p;let i=1;while(i<p.length-1&&k>p[i][0])i++;const [a,u]=p[i-1],[b,v]=p[i],x=max(0,min(1,(k-a)/(b-a)));return u+(v-u)*x*x*(3-2*x)};
  // d: seconds, f: pitch, loud: loudness, mouth: [resonance, width, strength] of every hollow, tilt: how soft the high tones are,
  // breath: how much air, rough: trembling, wob and speed: singing up and down.
  function call({d,f,loud,mouth,tilt=1,breath=.1,rough=.01,wob=0,speed=6,seed=7}){
    const n=round(d*RATE),o=new Float32Array(n),step=96,now=new Float32Array(64),was=new Float32Array(64),state=mouth.map(()=>[0,0]);
    // The trembling is the same every time, because the numbers below were chosen with it.
    const tremble=()=>(seed=seed*16807%2147483647)/2147483647;let phase=0,walk=0,gain=at(loud,0);
    for(let i=0;i<n;i+=step){
      const k=i/n,shape=mouth.map(m=>m.map(v=>at(v,k)));walk+=(tremble()*2-1-walk)*.35;
      const hz=at(f,k)*(1+rough*walk*2+wob*sin(2*PI*speed*i/RATE)),tones=min(63,9000/hz|0),aim=at(loud,min(1,(i+step)/n)),wave=2*PI*hz/RATE;
      const sieve=shape.map(([F,W,G])=>{const g=tan(PI*min(F,RATE*.45)/RATE),q=W/F,a=1/(1+g*(g+q));return [g,a,g*a,q*G]});
      for(let h=1;h<64;h++){let s=0;if(h<=tones)for(const [F,W,G] of shape)s+=G/hypot(1,(h*hz-F)/(W*.5));now[h]=s*h**-tilt}
      for(let j=0;j<step&&i+j<n;j++){
        const p=j/step;phase+=wave;let a=0,b=sin(phase),v=0;const c=2*cos(phase);
        for(let h=1;h<=tones;h++){v+=(was[h]+(now[h]-was[h])*p)*b;const t=c*b-a;a=b;b=t}
        const air=(random()*2-1)*breath*1.225;
        for(let m=0;m<state.length;m++){const y=state[m],[g,a1,a2,G]=sieve[m],e=air-y[1],band=a1*y[0]+a2*e,low=y[1]+g*band;y[0]=2*band-y[0];y[1]=2*low-y[1];v+=band*G}
        o[i+j]=v*(gain+(aim-gain)*p);
      }
      was.set(now);gain=aim;
    }
    return o;
  }
  // Metal that is struck: tones: [times the pitch, loudness, seconds until it is gone].
  function ring({long,hz,tones}){
    const n=round(long*RATE),o=new Float32Array(n),edge=round(RATE*.05);
    for(const [k,g,s] of tones){const w=2*PI*hz*k/RATE,c=2*cos(w),fade=exp(-5/(s*RATE));let a=0,b=sin(w),e=g;for(let i=0;i<n;i++){o[i]+=a*e;e*=fade;const t=c*b-a;a=b;b=t}}
    for(let i=0;i<48;i++)o[i]*=i/48;for(let i=1;i<=edge;i++)o[n-i]*=i/edge;return o;
  }
  const even=o=>{let top=0;for(const v of o)top=max(top,v<0?-v:v);for(let i=0;i<o.length;i++)o[i]/=top||1;return o};
  // Several calls behind each other or together: [start, recipe, loudness, pace].
  function join(list){
    const done=new Map(),o=new Float32Array(round(max(...list.map(([t,r,,pace=1])=>t+(r.d||r.long)/pace))*RATE)+1);
    for(const [t,r,g=1,pace=1] of list){
      if(!done.has(r))done.set(r,even((r.d?call:ring)(r)));
      const c=done.get(r),s=round(t*RATE),n=min(c.length/pace|0,o.length-s);for(let i=0;i<n;i++){const x=i*pace,j=x|0;o[s+i]+=(c[j]+((c[j+1]||0)-c[j])*(x-j))*g}
    }
    return even(o);
  }

  /* ---- The recipes. Their numbers were tuned until a program that names sounds heard the right animal ---- */
  const luck=i=>{const x=sin(i*127.1+3.7)*43758.5453;return x-floor(x)};
  const tone=(d,hz)=>[[0,{d,f:hz,loud:[[0,0],[.05,1],[.92,.95],[1,0]],mouth:[[1120,314,1],[2090,2020,.055]],tilt:.315,breath:.5,rough:.003,wob:.0044,speed:4}]];
  const recipes={
    poes:()=>[[0,{d:.85,f:[[0,456],[.271,710],[.65,741],[1,488]],loud:[[0,0],[.22,.8],[.5,1],[.78,.55],[1,0]],
      mouth:[[[[0,988],[.25,2000],[1,962]],200,1],[[[0,1980],[.25,3500],[1,1410]],300,1.3],[[[0,4730],[1,5000]],914,.05]],tilt:.103,breath:.436,rough:.0153,wob:0,speed:10.1}]],
    hond:()=>{
      const yip=k=>({d:.145,f:[[0,372*k],[.468,917*k],[1,539*k]],loud:[[0,0],[.07,1],[.45,.791],[1,0]],
        mouth:[[[[0,978],[.35,1290],[1,566]],211,1],[[[0,1560],[.35,2520],[1,1560]],300,.599],[5200,600,.509]],tilt:1.17,breath:.5,rough:.0348});
      return [[0,yip(1)],[.346,yip(1.05),.92]];
    },
    eend:()=>{
      const quack=k=>({d:.249,f:[[0,196*k],[.5,311*k],[1,203*k]],loud:[[0,0],[.1,1],[.55,.4],[1,0]],
        mouth:[[[[0,684],[.4,1900],[1,966]],150,1],[2040,252,1.01],[4220,500,.43]],tilt:.19,breath:.75,rough:.096,wob:.012,speed:48});
      return [[0,quack(1.05)],[.337,quack(1),.9],[.657,quack(.93),.75]];
    },
    uil:()=>{
      const hoo=(d,k)=>({d,f:[[0,267*k],[.25,352*k],[.7,355*k],[1,283*k]],loud:[[0,0],[.22,1],[.6,.9],[1,0]],mouth:[[589,100,1],[1540,941,.005]],tilt:3.5,breath:.14,rough:.02});
      return [[0,hoo(.325,1),.9],[.72,hoo(.268,1.06),.6],[1.104,hoo(.48,1.02)]];
    },
    konijn:()=>{
      const squeak=(d,k)=>({d,f:[[0,1060*k],[.335,2720*k],[1,1680*k]],loud:[[0,0],[.15,1],[.6,.72],[1,0]],mouth:[[3170,300,1],[5850,1430,1.04]],tilt:.046,breath:.01,rough:.025,wob:.0056,speed:7.8});
      return [[0,squeak(.078,1),.8],[.321,squeak(.221,.917)]];
    },
    eekhoorn:()=>{
      const chip=k=>({d:.059,f:[[0,2890*k],[.124,3260*k],[1,1410*k]],loud:[[0,0],[.12,1],[.5,.27],[1,0]],mouth:[[1800,1010,1],[5430,2670,.64]],tilt:0,breath:.36,rough:.039});
      return [[0,chip(1),.9],[.12,chip(1.15)],[.24,chip(1),.9],[.402,chip(1.05)],[.522,chip(1.15),.8]];
    },
    egel:()=>{
      const sniff={d:.197,f:[[0,101],[1,106]],loud:[[0,0],[.527,1],[.7,.407],[1,0]],mouth:[[[[0,1730],[1,1810]],250,1],[[[0,3370],[1,2500]],658,.954],[6550,2680,.242]],tilt:1.96,breath:43.5,rough:.0173};
      return [[0,sniff,.8],[.182,sniff],[.363,sniff,.9],[.6,sniff]];
    },
    // Nobody knows what a turtle says. This one hums two notes.
    schildpad:()=>{
      const hum=(d,k)=>({d,f:[[0,215*k],[.4,300*k],[1,285*k]],loud:[[0,0],[.2,1],[.6,.8],[1,0]],mouth:[[430,140,1],[980,260,.2]],tilt:1.4,breath:.25,rough:.008,wob:.01,speed:7});
      return [[0,hum(.2,1),.85],[.27,hum(.34,1.26)]];
    },
    // The two tones of a siren: low and high, for the ambulance (0) and the fire engine (1).
    toet00:()=>tone(.39,523.3),toet01:()=>tone(.39,697.7),toet10:()=>tone(.51,454),toet11:()=>tone(.51,605.3),
    steam:()=>[[0,{d:.85,f:70,loud:[[0,0],[.03,1],[.58,.76],[1,0]],mouth:[[[[0,4580],[1,2830]],1180,1],[[[0,7150],[1,5480]],3130,.77]],tilt:4,breath:30,rough:0}]],
    // Two bells, G and B, which fit the song. Every tone is a pair, slightly out of tune, so that the bell sings.
    church:()=>{
      const tones=[[.5,.806,4.77],[1,.121,2.39],[1.2,.1,1.92],[1.5,.02,1.44],[2,1.37,3.5],[2.52,.477,2.45],[2.67,.382,2.1],[3.01,.866,1.93],[4.17,.779,1.4],[5.43,.569,.98],[6.8,.455,.7],[8.2,.341,.49],[9.7,0,.512],[11.3,0,.41],[13.1,0,.307]]
        .flatMap(([k,g,s])=>[[k,g*.6,s],[k*1.0051,g*.4,s*.9]]),low={long:2.4,hz:392,tones},high={long:2.4,hz:493.9,tones};
      return [[0,low],[.948,high,.9],[1.9,low],[2.84,high,.9]];
    },
    // The bell of a school, shaken by hand: many quick strokes that grow and fade.
    school:()=>{
      const ding={long:.62,hz:1318.5,tones:[[1,1,.55],[1.006,.5,.5],[2.02,.34,.34],[2.76,.42,.26],[3.9,.16,.17],[5.4,.22,.11]]};
      return Array.from({length:22},(_,i)=>[.105*i+.012*luck(i+400),ding,(.45+.55*sin(PI*(i+1.5)/24))*(i%2?.74:1),i%2?.985:1]);
    },
    // Ten children shout "Hoera!", all in their own voice, and some of them clap.
    children:()=>{
      const list=[],kids=[0,1,2,3,4,5].map(i=>{
        const hz=560*(1+.747*(luck(i)-.5)),a=1+.16*(luck(i+20)-.5);
        return {d:.918*(.8+.4*luck(i+40)),f:[[0,hz*.985],[.25,hz*1.45],[.6,hz*1.35],[1,hz*.935]],loud:[[0,0],[.1,1],[.7,.8],[1,0]],
          mouth:[[[[0,477*a],[.3,894*a],[1,699*a]],185,1],[[[0,2120*a],[.3,1550*a],[1,1930*a]],200,.6],[3720*a,760,.13]],tilt:.567,breath:1.89,rough:.0073,wob:.0017,speed:4.33*(.8+.4*luck(i+60)),seed:11+i*97};
      }),clap={d:.035,f:140,loud:[[0,0],[.05,1],[.3,.4],[1,0]],mouth:[[1020,900,1],[2142,1800,.5]],tilt:3.5,breath:20,rough:0};
      for(let i=0;i<10;i++)list.push([luck(i+100)*.7,kids[i%6],.5+.5*luck(i+130),.84+.4*luck(i+160)]);
      for(let i=0;i<22;i++)list.push([.1+luck(i+200)*1.2,clap,.078*(.5+.5*luck(i+260)),.8+.5*luck(i+320)]);
      return list;
    }
  };
  const ready={},make=name=>ready[name]||=join(recipes[name]());
  function play(name,vol,when=0){
    const E=bus();if(!E)return;const {audio:c,out}=E,d=make(name),s=c.createBufferSource(),g=c.createGain();
    if(!d.clip){d.clip=c.createBuffer(1,d.length,RATE);d.clip.getChannelData(0).set(d)}
    s.buffer=d.clip;g.gain.value=vol;s.connect(g);g.connect(out);s.start(when);
  }

  /* ---- Small cartoon sounds: one tone, or noise without a pitch, through a filter -------------------- */
  function noise(c){
    if(hiss?.sampleRate===c.sampleRate)return hiss;
    hiss=c.createBuffer(1,c.sampleRate*2,c.sampleRate);const d=hiss.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=random()*2-1;return hiss;
  }
  const walk=(p,path,t,d)=>path.forEach(([k,v],i)=>i?p.linearRampToValueAtTime(v,t+k*d):p.setValueAtTime(v,t));
  function note(E,{at=0,d,f=null,wave='sine',vol=.08,band=null,up=.012,down=.06,wob=0,rate=6}){
    const {audio:c,out}=E,t=c.currentTime+at+.006,g=c.createGain();let s;
    if(f){
      s=c.createOscillator();s.type=wave;walk(s.frequency,f,t,d);
      if(wob){const l=c.createOscillator(),m=c.createGain();l.frequency.value=rate;m.gain.value=wob;l.connect(m);m.connect(s.frequency);l.start(t);l.stop(t+d+.05)}
    }else{s=c.createBufferSource();s.buffer=noise(c);s.loop=true}
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+up);g.gain.setValueAtTime(vol,t+max(up,d-down));g.gain.linearRampToValueAtTime(0,t+d);
    if(band){const b=c.createBiquadFilter();b.type='bandpass';b.Q.value=band[1];walk(b.frequency,band[0],t,d);s.connect(b);b.connect(g)}else s.connect(g);
    g.connect(out);if(f)s.start(t);else s.start(t,random()*1.5);s.stop(t+d+.03);
  }
  const say=list=>{const E=bus();if(E)for(const q of list)note(E,q)};

  /* ---- Loops that stop by themselves when the game stops asking for them ------------------------------ */
  function siren(hero){
    const E=bus();if(!E)return;
    const t=E.audio.currentTime,d=hero?.5:.38;if(next-t>.05&&next-t<1)return;
    if(t>next+.3||next-t>=1){turn=0;next=t}
    play(`toet${hero}${turn}`,.075,next);turn^=1;next=max(t,next)+d;
  }
  function water(){
    const E=bus();if(!E)return;const c=E.audio,t=c.currentTime;
    if(!tap||tap.c!==c){
      const s=c.createBufferSource(),a=c.createBiquadFilter(),b=c.createBiquadFilter(),g=c.createGain();s.buffer=noise(c);s.loop=true;a.type='highpass';a.frequency.value=900;b.type='lowpass';b.frequency.value=4200;g.gain.value=0;
      s.connect(a);a.connect(b);b.connect(g);g.connect(E.out);s.start();tap={c,g,t:-9};
    }
    if(t-tap.t<.1)return;tap.t=t;const p=tap.g.gain;p.cancelScheduledValues(t);p.setTargetAtTime(.09,t,.05);p.setTargetAtTime(0,t+.24,.07);
  }

  // Their loudness, measured next to the other sounds of the game.
  const pets={poes:.21,hond:.36,eend:.46,uil:.24,konijn:.25,eekhoorn:.27,egel:.26,schildpad:.22};
  return {
    siren,water,
    // The longest ones are made while the loading picture is there.
    prepare(hero,bell='church'){for(const name of ['children',bell,...hero===0?Object.keys(pets):[],...hero<2?['toet'+hero+0,'toet'+hero+1]:[]])make(name)},
    pet:name=>play(name,pets[name]),
    bark:()=>Sound.voice(2),
    steam:()=>play('steam',.135),
    church:()=>play('church',.19),school:()=>play('school',.13),
    crowd:()=>play('children',.26),
    bell:()=>say([0,.21].flatMap(at=>[0,.045,.09].flatMap((k,i)=>[[2350,.042],[3140,.027],[4700,.012]].map(([f,vol])=>({at:at+k,d:.17,f:[[0,f],[1,f]],vol:vol*(1-i*.2),up:.003,down:.15}))))),
    rip:()=>say([{d:.24,vol:.13,down:.03,band:[[[0,1500],[1,3300]],1.6]},{at:.16,d:.42,f:[[0,1250],[1,420]],vol:.06,down:.12,wob:22,rate:13}]),
    yelp:()=>say([{d:.26,wave:'triangle',f:[[0,520],[.35,980],[1,760]],vol:.10,wob:30,rate:17,down:.1}]),
    step:k=>say([{d:.035,vol:.3,band:[[[0,k?900:1200],[1,500]],1.1]}])
  };
})();
