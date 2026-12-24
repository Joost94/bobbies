'use strict';
// Fietsen: the game around the ride: the map with the rides, camera, sounds, saving and the finish.
const Bike=(()=>{
  const {worlds}=BikeLevels,V=BikeView,R=BikeRide,{lim,ease}=R,version=(document.currentScript?.src||'').split('?')[1]||'';
  let a=null,world=0,level=0;

  /* ---- What has been done so far ---------------------------------------------------------- */
  // A ride is saved under its world and its number, such as 'bloemen-3'. So never rename a world or change the order of its rides.
  const KEY='stuntfietsen-v1',key=(w,l)=>worlds[w].id+'-'+(l+1);
  const saved={help:true,last:[0,0],done:{},stars:{},crown:{},best:{}};
  try{
    const v=JSON.parse(localStorage.getItem(KEY)||'{}');
    if(v&&typeof v==='object'){
      saved.help=v.help!==false;
      worlds.forEach((q,w)=>q.levels.forEach((_,l)=>{
        const k=key(w,l);
        if(v.done?.[k])saved.done[k]=1;
        if(v.crown?.[k])saved.crown[k]=1;
        if(Number.isInteger(v.stars?.[k]))saved.stars[k]=v.stars[k]&7;
        if(Number.isFinite(v.best?.[k]))saved.best[k]=v.best[k];
      }));
      const [w,l]=Array.isArray(v.last)?v.last:[];if(worlds[w]?.levels[l])saved.last=[w,l];
    }
  }catch{}
  const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(saved))}catch{}};
  // Which of the three stars of a ride were ever caught: one bit each.
  const stars=(w,l)=>saved.stars[key(w,l)]||0,many=n=>(n&1)+(n>>1&1)+(n>>2&1),done=(w,l)=>!!saved.done[key(w,l)];
  // The first ride of every world is always open. The next one opens when a ride is finished.
  const open=(w,l)=>!l||done(w,l-1)||done(w,l);
  const caught=w=>worlds[w].levels.reduce((n,_,l)=>n+many(stars(w,l)),0);

  /* ---- The pictures of a world ------------------------------------------------------------ */
  // They are large, so only the last three worlds stay in memory.
  const recent=[];
  async function fetchWorld(w){
    const name=worlds[w].id,s=await V.load(name),old=recent.indexOf(name);
    if(old>=0)recent.splice(old,1);
    recent.push(name);
    for(let i=0;recent.length>3&&i<recent.length;){if(a&&worlds[a.world].id===recent[i])i++;else V.drop(recent.splice(i,1)[0])}
    return s;
  }

  /* ---- The map: a winding road with six rides for every world ------------------------------- */
  const roads={bloemen:['#8a5a2a','#ecd2a0','#fff6dc'],herfst:['#6b3a1a','#d9a066','#ffe9c4'],strand:['#8a6a3a','#e2b478','#fff3d4'],stad:['#3a4152','#8b97ab','#ffffff'],
    sneeuw:['#4a78b8','#c4e2fb','#ffffff'],dino:['#5a3414','#b87f4a','#ffe2b0'],snoep:['#8a1f52','#ff7db4','#ffffff'],tover:['#2f1c5e','#8d6ae0','#ffe27a'],
    speelkamer:['#8a3a08','#ff9a35','#fff1cf'],ruimte:['#231a4a','#6f7fd8','#bff3ff']};
  const spots={wide:[[.1,.8],[.262,.635],[.425,.8],[.588,.635],[.75,.8],[.905,.635]],tall:[[.2,.47],[.5,.53],[.8,.47],[.8,.79],[.5,.85],[.2,.79]]};
  let turned=0,moving=false,walked=0;
  const icon=(name,cls='')=>'<svg'+(cls?' class="'+cls+'"':'')+'><use href="#'+name+'"/></svg>';
  const three=n=>'<span class="s-three">'+[0,1,2].map(i=>'<i'+(n>>i&1?' class="on"':'')+'></i>').join('')+'</span>';
  const isTall=box=>box.clientWidth<box.clientHeight*1.2;
  function list(){
    const rides=$('stuntRides');
    if(!rides.children.length){
      for(let l=0;l<6;l++){const b=document.createElement('button');b.type='button';b.className='s-ride';b.dataset.ride=l;rides.append(b)}
      worlds.forEach((q,w)=>{
        const b=document.createElement('button');b.type='button';b.dataset.world=w;b.title=q.name;b.innerHTML='<canvas width="132" height="132"></canvas>';
        b.querySelector('canvas').getContext('2d').drawImage(art.fietskaart,508+w%5*164,(w/5|0)*164,160,160,0,0,132,132);$('stuntWorlds').append(b);
      });
      roles.forEach((name,i)=>{
        const b=document.createElement('button');b.type='button';b.dataset.rider=i;b.title=name;b.innerHTML='<canvas width="132" height="132"></canvas>';
        face(b.querySelector('canvas').getContext('2d'),i,66,66,130);$('stuntTeam').append(b);
      });
    }
    show(saved.last[0]);
  }
  // Where the rider waits: at the first ride that is not finished yet, or else at the last one that was played.
  function nextRide(w){
    const l=worlds[w].levels.findIndex((_,l)=>open(w,l)&&!done(w,l));
    if(l>=0)return l;
    const s=worlds[w].levels.findIndex((_,l)=>stars(w,l)!==7);return s;
  }
  function show(w){
    world=(w+worlds.length)%worlds.length;
    const q=worlds[world],next=nextRide(world),n=caught(world);
    $('stunts').style.setProperty('--tint',q.color);$('worldName').textContent=q.name;
    $('stuntCount').lastElementChild.textContent=n+' / 18';$('stuntCount').setAttribute('aria-label',n+' van de 18 sterren');
    [...$('stuntRides').children].forEach((b,l)=>{
      const free=open(world,l),s=stars(world,l),name=q.levels[l].name;
      b.disabled=!free;b.className='s-ride'+(l===next?' next':'')+(done(world,l)?' done':'');
      b.innerHTML=(saved.crown[key(world,l)]?'<svg class="s-crown" viewBox="0 0 48 34"><path d="M4 30L1 8L14 17L24 2L34 17L47 8L44 30Z" fill="#ffd23f" stroke="#a85a00" stroke-width="3" stroke-linejoin="round"/><circle cx="24" cy="22" r="3.6" fill="#ff4f86"/></svg>':'')+'<b>'+(free?l+1:icon('lock'))+'</b>'+(free?three(s):'');
      b.title=name;b.setAttribute('aria-label','Rit '+(l+1)+', '+name+'. '+(free?many(s)+' van de 3 sterren':'Nog op slot'));
    });
    [...$('stuntWorlds').children].forEach((b,i)=>{
      const n=caught(i);b.setAttribute('aria-pressed',String(i===world));b.classList.toggle('full',n===18);b.setAttribute('aria-label',worlds[i].name+', '+n+' van de 18 sterren');
    });
    team();training();note('');
    place(next>=0?next:saved.last[0]===world?saved.last[1]:0,true);paint();
    $('stuntMap').classList.add('waiting');
    const mine=world;fetchWorld(world).then(()=>{if(mine===world){$('stuntMap').classList.remove('waiting');if(screenName==='stunts')paint()}}).catch(()=>{if(mine===world)note('Het plaatje komt niet. Probeer het nog eens.')});
    wake();
  }
  const wake=()=>{if(!moving){moving=true;requestAnimationFrame(stroll)}};
  const note=text=>{$('stuntNote').textContent=text};
  function team(){[...$('stuntTeam').children].forEach((b,i)=>{b.setAttribute('aria-pressed',String(i===chosen));b.setAttribute('aria-label',roles[i]+' rijdt'+(i===chosen?', gekozen':''))})}
  function training(){$('training').setAttribute('aria-pressed',String(saved.help));$('training').querySelector('span').textContent='Zijwieltjes '+(saved.help?'aan':'uit')}
  let at=0;
  function place(l,jump){
    const box=$('stuntMap'),p=spots[isTall(box)?'tall':'wide'],put=(el,[x,y])=>{el.style.left=x*100+'%';el.style.top=y*100+'%'};
    [...$('stuntRides').children].forEach((b,i)=>put(b,p[i]));
    const m=$('stuntRider');if(l!==undefined){m.classList.toggle('jump',!!jump);m.classList.toggle('back',!jump&&p[l][0]<p[at][0]);if(!jump&&l!==at)walked=performance.now();at=l}
    put(m,p[at]);
  }
  function paint(){
    const box=$('stuntMap'),W=box.clientWidth,H=box.clientHeight,c=$('stuntArt'),q=worlds[world];if(!W||!H)return;
    const px=Math.min(devicePixelRatio||1,2,2200/W),x=c.getContext('2d'),tall=isTall(box),s=V.sheets[q.id];
    c.width=Math.round(W*px);c.height=Math.round(H*px);x.scale(px,px);
    if(!s?.ready){const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#8fd6ff');g.addColorStop(.5,'#e8f8ff');g.addColorStop(.52,q.color);g.addColorStop(1,q.color);x.fillStyle=g;x.fillRect(0,0,W,H)}
    else{s.look=q.look;V.backdrop(x,s,{x:900,y:0,z:1,base:0,line:H*(tall?.33:.5)},W,H,0,true)}
    // The road goes on past both sides. On an upright screen it comes back below.
    const dots=spots[tall?'tall':'wide'].map(([u,v])=>[u*W,v*H]),node=$('stuntRides').firstElementChild.offsetWidth||60,line=[];
    const way=tall?[[-.12*W,.44*H],...dots.slice(0,3),[W*.96,.63*H],...dots.slice(3),[-.12*W,.83*H]]:[[-.08*W,.66*H],...dots,[W*1.08,.8*H]];
    for(let i=0;i<way.length-1;i++){
      const p=way[Math.max(0,i-1)],m=way[i],n=way[i+1],e=way[Math.min(way.length-1,i+2)];
      for(let j=0;j<18;j++){const u=j/18,f=k=>.5*(2*m[k]+(n[k]-p[k])*u+(2*p[k]-5*m[k]+4*n[k]-e[k])*u*u+(3*m[k]-p[k]-3*n[k]+e[k])*u*u*u);line.push([f(0),f(1)])}
    }
    const [ink,fill,mark]=roads[q.id],stroke=(w,col,dash=[])=>{x.beginPath();line.forEach(([u,v],i)=>i?x.lineTo(u,v):x.moveTo(u,v));x.setLineDash(dash);x.lineWidth=w;x.strokeStyle=col;x.stroke()};
    x.save();x.lineCap=x.lineJoin='round';
    x.translate(0,node*.09);stroke(node*.86,'#1c0f3344');x.translate(0,-node*.09);
    stroke(node*.82,ink);stroke(node*.7,fill);x.lineCap='butt';stroke(node*.07,mark,[node*.26,node*.2]);x.restore();
    if(!s?.ready)return;
    // Trees and plants of this world stand along the road, always in the same places.
    let n=(world+3)*48271%2147483647;const rnd=()=>(n=n*48271%2147483647)/2147483647,k=Math.min(H/1250,W/(tall?900:1500)),all=[];
    const clear=(u,v,w)=>line.every(([p,m])=>Math.abs(p-u)>node*.5+w||v<m-node*.42||v>m+node*1.15)&&dots.every(([p,m])=>Math.abs(p-u)>node*.62+w||v<m-node*.75||v>m+node*1.75);
    for(const d of q.look.decor)for(let i=0;i<(d.back===2?9:7);i++){
      const u=rnd()*W,low=tall?.36:.52,v=(d.back===2?low+rnd()*.5:low+.02+rnd()*.46)*H,big=k*(d.size[0]+rnd()*(d.size[1]-d.size[0]))*(d.back===2?1:1.12),flip=d.turn===false||rnd()<.5?1:-1;
      const w=(s.tab[d.name][6]*big)*.42,h=s.tab[d.name][5]*big;
      // A tall tree may not hide a button behind it.
      if(clear(u,v,w*.7)&&dots.every(([p,m])=>Math.abs(p-u)>node*.5+w||v<m-node*.4||v-h>m+node*.9)&&all.every(o=>Math.abs(o[1]-u)>w*.8+o[5]*.8||Math.abs(o[2]-v)>H*.12))all.push([d.name,u,v,big,flip,w]);
    }
    all.sort((o,p)=>o[2]-p[2]).forEach(([name,u,v,big,flip])=>V.put(x,s,name,u,v,big,0,flip));
  }
  // The rider on the map bobs along, and turns the wheels on the way to another ride.
  function stroll(now){
    if(screenName!=='stunts'){moving=false;return}
    const m=$('stuntRider'),c=m.getContext('2d'),t=now/1000,go=now-walked<460;
    c.clearRect(0,0,320,300);c.save();c.translate(160,286);
    if(m.classList.contains('back')&&go)c.scale(-1,1);
    c.scale(1.42,1.42);V.rider(c,chosen,{t,crank:go?t*13:0,wheel:go?t*16:0,help:saved.help,v:go?500:0,cheer:!go&&t%6<1.1,squash:Math.sin(t*3.1)*.16});c.restore();
    if(reduced){moving=false;return}
    requestAnimationFrame(stroll);
  }
  async function pick(w,l){
    world=w;level=l;saved.last=[w,l];keep();
    const b=$('stuntRides').children[l],here=screenName==='stunts';
    if(here){b?.classList.add('busy');place(l)}
    try{
      await Promise.all([fetchWorld(w),new Promise(ok=>setTimeout(ok,here&&!reduced?470:30))]);
      if(world===w&&level===l&&['stunts','end'].includes(screenName))go('run');
    }catch{if(screenName!=='stunts')go('stunts');note('Het laden lukte niet. Tik nog eens op een rit.')}
    b?.classList.remove('busy');
  }

  /* ---- Sounds of its own -------------------------------------------------------------------- */
  let grain=null,rolling=null;
  const speaker=()=>Sound.isOn('effects')?Sound.effects:null;
  function hum(e,t,v,attack,d,out){const g=e.audio.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+d);g.connect(out);return g}
  function tone(from,to,d,v,o={}){
    const e=speaker();if(!e)return;
    const t=e.audio.currentTime+(o.at||0),s=e.audio.createOscillator();s.type=o.wave||'sine';
    s.frequency.setValueAtTime(from,t);s.frequency.exponentialRampToValueAtTime(to,t+d*.9);
    let out=e.out;if(o.dull){out=e.audio.createBiquadFilter();out.type='lowpass';out.frequency.value=o.dull;out.connect(e.out)}
    s.connect(hum(e,t,v,o.attack||.008,d,out));s.start(t);s.stop(t+d+.03);
  }
  function rustle(e){
    if(grain)return grain;
    const n=e.audio.sampleRate*1.5|0;grain=e.audio.createBuffer(1,n,e.audio.sampleRate);const d=grain.getChannelData(0);
    for(let i=0;i<n;i++)d[i]=Math.random()*2-1;return grain;
  }
  function hiss(from,to,d,v,o={}){
    const e=speaker();if(!e)return;
    const t=e.audio.currentTime+(o.at||0),s=e.audio.createBufferSource(),f=e.audio.createBiquadFilter();s.buffer=rustle(e);s.loop=true;
    f.type=o.type||'bandpass';f.Q.value=o.q||.8;f.frequency.setValueAtTime(from,t);f.frequency.exponentialRampToValueAtTime(to,t+d*.9);
    s.connect(f);f.connect(hum(e,t,v,o.attack||.01,d,e.out));s.start(t,Math.random());s.stop(t+d+.03);
  }
  // The wheels: a soft noise that follows the speed. It fades by itself as soon as the ride stands still, also behind the pause.
  function wheels(){
    const e=speaker(),{r,who}=a;if(!e)return;
    if(!rolling||rolling.audio!==e.audio){
      const s=e.audio.createBufferSource(),f=e.audio.createBiquadFilter(),g=e.audio.createGain(),low=e.audio.createBiquadFilter(),deep=e.audio.createGain();
      s.buffer=rustle(e);s.loop=true;f.type='bandpass';f.Q.value=.7;g.gain.value=0;low.type='lowpass';low.frequency.value=170;deep.gain.value=0;
      s.connect(f);f.connect(g);g.connect(e.out);s.connect(low);low.connect(deep);deep.connect(e.out);s.start();rolling={audio:e.audio,f,g,deep};
    }
    const now=e.audio.currentTime,q=a.t.chase,on=r.path&&!r.path.moves&&r.state==='ride'&&!r.done,v=on?lim(r.v/900,0,1):0;
    const near=q?.on&&!q.gone?lim(1-Math.abs((r.path?r.s:r.cx)-q.s)/1100,.12,1):0;
    rolling.f.frequency.setTargetAtTime([900,560,330][who]*(1+v*1.5),now,.06);
    for(const [g,to] of [[rolling.g,v*[.045,.05,.085][who]],[rolling.deep,near*.5]]){g.gain.cancelScheduledValues(now);g.gain.setTargetAtTime(to,now,.05);g.gain.setTargetAtTime(0,now+.16,.05)}
  }
  const roar=(k=1)=>{for(const [f,v] of [[1,.075],[1.5,.04],[.5,.05]]){tone(150*f*k,235*f*k,.2,v,{wave:'sawtooth',dull:900});tone(230*f*k,92*f*k,.5,v,{wave:'sawtooth',dull:760,at:.17})}hiss(420,190,.55,.09,{at:.1})};
  const bell=()=>{for(const at of [0,.17])for(const [f,v] of [[2093,.05],[2794,.028],[4186,.014]])tone(f,f*.997,.42,v,{at,wave:'triangle',attack:.003})};
  const hello=()=>[bell,()=>roar(1.25),()=>Sound.fx('bark')][a.who]();
  const scale=[0,2,4,7,9,12,14,16,19,21,24];
  const engines={trein:()=>{for(const f of [740,932])for(const at of [0,.28])tone(f,f*1.02,at?.42:.2,.05,{at,wave:'triangle',attack:.03});hiss(2600,1800,.5,.04)},dino:()=>roar(.8),
    gondel:()=>{tone(1568,1560,.5,.06,{wave:'triangle'})},kraan:()=>{tone(90,150,.7,.09,{wave:'triangle'});hiss(500,900,.6,.05)},bak:()=>{tone(90,150,.7,.09,{wave:'triangle'});hiss(500,900,.6,.05)},
    tapijt:()=>[0,1,2,3].forEach(i=>tone(660*2**(i*4/12),700*2**(i*4/12),.3,.04,{at:i*.08}))};
  const horn=()=>{for(const f of [262,330])tone(f,f*.99,.42,.07,{wave:'triangle',attack:.04,dull:1400})};
  const saucer=()=>{tone(420,980,.5,.055);tone(980,560,.5,.05,{at:.42})};
  const knocks={hooi:0,bladeren:0,kasteel:0,sneeuwpop:0,nest:0,dozen:1,toren:2,donuts:3,pompoenen:1,meteoren:2};
  function smash(kind){
    const n=knocks[kind]??1;
    if(!n)return hiss(2300,500,.34,.2,{q:.6});
    hiss(1200,300,.2,.12);for(let i=0;i<5;i++){const f=[0,210,520,300][n]*(1+Math.random()*.6);tone(f,f*.7,.09,.07,{at:i*.045+Math.random()*.03,wave:'triangle'})}
  }
  function plons(kind){
    if(kind==='schuim'||kind==='ballen'){for(let i=0;i<7;i++){const f=300+Math.random()*420;tone(f*1.5,f,.09,.06,{at:i*.04})}return hiss(900,400,.25,.1)}
    hiss(1300,350,.5,.2,{q:.5});hiss(4200,1700,.32,.07,{at:.04});for(let i=0;i<3;i++)tone(380+i*90,760+i*130,.1,.05,{at:.2+i*.1});
  }

  /* ---- A ride ------------------------------------------------------------------------------- */
  function start(){
    const q=worlds[world],def=q.levels[level],look=q.look,s=V.sheets[q.id];s.look=look;
    const t=R.track({...def,look},world*6+level);
    a={world,level,def,look,s,t,r:R.ride(t,{help:saved.help,wait:1.35}),plants:V.dress(t,s,look),cam:{x:0,y:0,z:1,base:0,line:0},time:0,bits:[],who:chosen,
      had:stars(world,level),got:0,pops:0,popAt:-9,shake:0,axis:0,taps:0,dust:0,rain:0,goal:t.things.find(o=>o.type==='finish'),first:!done(world,level),shown:{}};
    const row=[...t.stars].sort((p,m)=>p.x-m.x);a.order=new Map(row.map((o,i)=>[o.id,i]));
    fitArcade();sharp();camera(0,true);
    // The bar at the top: how far it still is, and where the stars hang.
    $('wayStars').replaceChildren(...row.map(o=>{const i=document.createElement('i');i.style.left=lim(o.x/t.finish,0,1)*100+'%';return i}));
    const m=$('wayMark').getContext('2d');m.clearRect(0,0,96,96);face(m,chosen,48,48,94);
    $('rideNr').textContent=level+1;$('rideWorld').textContent=q.name;$('rideName').textContent=def.name;
    pop('rideCard');$('hurray').className='';$('nudge').hidden=true;hud();
  }
  // Shows something from the start of its animation.
  function pop(id,cls=''){const el=$(id);el.className='';void el.offsetWidth;el.className='show '+cls;if(reduced){clearTimeout(pop[id]);pop[id]=setTimeout(()=>{el.className=''},1900)}}
  function hurray(text,cls=''){$('rideCard').className='';$('hurray').textContent=text;pop('hurray',cls)}
  function camera(dt,snap){
    const {r,cam}=a,W=arcade.w,H=arcade.h,v=r.path?r.v:Math.abs(r.vx);
    let z=lim(W/1250,.72,1);z*=1-.1*lim((v-420)/480,0,1);if(r.done)z*=1.07;
    cam.z=snap?z:mix(cam.z,z,1-Math.exp(-1.8*dt));
    cam.line=Math.min(H*.7,arcade.floor-10);
    const line=cam.line/cam.z,P={};
    let base=cam.want??0;
    if(r.path&&!r.loop){R.at(r.path,r.s+190,P);base=(P.y+r.y)/2}
    else if(!r.path&&r.state==='ride'){
      let best=null;for(const p of a.t.paths){if(p.gone)continue;const h=R.above(p,r.cx+140);if(h!==null&&h>r.cy&&(best===null||h<best))best=h}
      if(best!==null&&best-r.cy<900)base=best;
    }else if(r.state==='carry')base=mix(r.cy,r.move.y1,lim(r.move.t/r.move.T*1.6-.1,0,1))+R.BODY;
    cam.want=base;
    const head=(r.path?r.y-R.BODY:r.cy)-150;
    base=Math.min(base,head+line-40);if(!r.path&&r.state==='ride')base=Math.max(base,r.cy+R.BODY-(H/cam.z-line)*.55);
    // Straight up out of a cannon the camera has to hurry, or the rider leaves the picture.
    const up=cam.base-base,rate=up>60?4+8*lim((up-60)/170,0,1):up<-260?5:3.4;
    cam.base=snap?base:mix(cam.base,base,1-Math.exp(-rate*dt));
    const x=(r.path?r.x:r.cx)-W/cam.z*mix(.32,.27,lim((v-320)/500,0,1));
    cam.x=snap||r.warp===r.time?x:mix(cam.x,x,1-Math.exp(-9*dt));
    cam.y=cam.base-line+(a.shake>0&&!reduced?Math.sin(a.time*70)*a.shake*16:0);
  }
  function update(dt,[input]){
    const {r}=a;a.time+=dt;a.axis=input.axis;
    // A new tap counts as well while another finger still rests on the screen.
    if(input.fire&&a.fire&&['0F','Space','ArrowUp','KeyW','Enter','NumpadEnter'].some(k=>taps.has(k)))a.fire=r.fire=false;
    if(input.fire&&!a.fire){a.taps++;if(r.done&&r.after>1)a.skip=true}
    a.fire=input.fire;R.step(r,dt,input.axis,input.fire&&!r.done);
    for(const e of r.out)happen(e);r.out.length=0;
    trail(dt);a.shake=Math.max(0,a.shake-dt*2.4);camera(dt);
    if(r.done&&(r.after>3.6||a.skip))go('end');
  }

  /* ---- Dust, drops and confetti ---------------------------------------------------------------- */
  const rnd=(p=1,m=0)=>m+Math.random()*(p-m),some=list=>list[Math.random()*list.length|0];
  function bit(kind,x,y,o){if(a.bits.length<(reduced?90:280))a.bits.push({kind,x,y,vx:0,vy:0,g:0,r:8,life:.5,rot:rnd(6),spin:rnd(9,-9),...o,max:o.life||.5})}
  function dust(x,y,n,k=1){for(let i=0;i<n;i++)bit('puff',x+rnd(26,-26)*k,y-5,{vx:rnd(100,-100)*k,vy:-rnd(70)*k,g:-30,life:rnd(.6,.3),r:rnd(19,9)*k,color:a.look.dust||'#e8dcc8',alpha:.72,front:true})}
  function burst(x,y,n,colors,o={}){for(let i=0;i<n;i++){const d=rnd(TAU),v=rnd(o.v||330,60);bit(o.kind||'spark',x+Math.cos(d)*(o.wide||12),y+Math.sin(d)*(o.high||o.wide||12),{vx:Math.cos(d)*v+(o.vx||0),vy:Math.sin(d)*v-(o.up||90),g:o.g??620,life:rnd(o.life||.8,.35),r:rnd(o.r||16,(o.r||16)*.45),color:some(colors),front:true})}}
  const debris={hooi:['#f2cf55','#d9a92e','#ffe88a'],bladeren:['#e8562a','#ffb52e','#c23a1e','#ffd84a'],kasteel:['#f2d68e','#dcb566','#fff0c0'],dozen:['#d9a566','#b98446','#f0c892'],sneeuwpop:['#ffffff','#dff0ff','#ff9a35'],
    nest:['#a8743f','#d9a566','#fff4dc','#7f5a20'],donuts:['#ff8fc0','#7a4324','#ffd23f','#8fe0ff'],pompoenen:['#ff9a2e','#e8721a','#6fae3a'],toren:['#f0555a','#ffd23f','#4fb8ee','#6fc65a','#b98af0'],meteoren:['#8a6a5a','#6a4a4a','#b98a70']};
  const pits={schuim:['#4fb8ee','#ffb52e','#ff7aa8','#8fd45a','#b98af0'],ballen:['#f0555a','#ffd23f','#4fb8ee','#6fc65a','#ff8fc0']};
  const party=['#ff527e','#ff9629','#ffde3d','#4ddd83','#46cbff','#7568ff','#eb6ff3'],toys=['#ff8a1c','#ffc81e','#3fbf4e','#2f8ff0','#9a5cf0','#ff6fae','#f0413f'];
  function trail(dt){
    const {r}=a;
    if(r.path&&!r.loop&&!r.path.moves&&r.state==='ride'&&!r.done&&(a.dust-=dt*r.v)<0){
      a.dust=r.boost>0?70:r.zone?90:r.v>430?120:260;const x=r.x-Math.cos(r.a)*58,y=r.y-Math.sin(r.a)*58;
      if(r.zone?.kind==='ice')bit('spark',x,y-6,{vx:-90,vy:-60,g:200,life:.4,r:9,color:'#ffffff',front:true});
      else if(r.zone)bit('drop',x,y-8,{vx:rnd(40,-140),vy:-rnd(210,90),g:900,life:.5,r:7,color:V.liquids[a.look.mud||'modder'][1],front:true});
      else bit('puff',x,y-5,{vx:-60,vy:-26,g:-20,life:rnd(.5,.3),r:rnd(13,6)+(r.v>430?4:0),color:a.look.dust||'#e8dcc8',alpha:.6});
    }
    if((r.boost>0||!r.path&&r.vx>620)&&!r.done&&Math.random()<dt*46){const y=(r.path?r.y:r.cy+R.BODY)-rnd(190,10);bit('line',(r.path?r.x:r.cx)-rnd(150,70),y,{vx:-240,life:.26,r:rnd(7,3),len:rnd(150,60),color:'#ffffff',alpha:.75})}
    if(r.done&&r.after<2.2&&(a.rain-=dt)<0){a.rain=.045;const c=a.cam;bit('slip',c.x+rnd(arcade.w/c.z),c.y-20,{vx:rnd(60,-60),vy:rnd(260,120),g:60,life:rnd(4,2.4),r:rnd(12,7),color:some(party),front:Math.random()<.5})}
    for(const b of a.bits){b.life-=dt;b.vy+=b.g*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.kind==='slip')b.vx+=Math.sin(b.life*7+b.rot)*90*dt}
    a.bits=a.bits.filter(b=>b.life>0);
  }
  function happen(e){
    const {r,t,who}=a,{x,y}=e,small=text=>bit('text',x,y-190,{vy:-70,life:1,r:44,text,color:'#e0336b',front:true});
    switch(e.type){
      case 'go':hello();return dust(x-50,y,5);
      case 'jump':
        Sound.fx('jump',who);
        if(e.n===2){hiss(500,1900,.28,.07);burst(r.cx,r.cy+50,7,['#ffffff','#fff3a0','#a8f0ff'],{v:170,g:180,up:-60})}else dust(x,y,4,.8);return;
      case 'land':{const k=lim(e.power/900,.15,1);Sound.fx('land',who);dust(x-20,y,Math.round(3+k*7),.7+k*.6);if(e.power>820){a.shake=.32;Sound.fx('bounce',who)}return}
      case 'kick':return hiss(700,1500,.16,.05);
      case 'splash':{
        const kind=t.pools.find(q=>x>q.x0-90&&x<q.x1+90)?.kind;plons(kind);const l=V.liquids[kind];
        if(pits[kind])return burst(x,e.y??y,15,pits[kind],{kind:kind==='schuim'?'bit':'puff',v:480,up:330,g:1500,life:1,r:21});
        for(let i=0;i<22;i++)bit('drop',x+rnd(46,-46),(e.y??y)-4,{vx:rnd(300,-300),vy:-rnd(640,180),g:1500,life:rnd(.9,.5),r:rnd(13,5),color:some([l?.[0]||'#fff',l?.[1]||'#bff',l?.[1]||'#bff']),front:true});return;
      }
      case 'crash':smash(e.kind);a.shake=.2;return burst(x,y-52,20,debris[e.kind]||debris.dozen,{kind:'bit',v:430,up:240,g:1300,wide:46,life:1,r:18});
      case 'bump':Sound.fx('boing',who);tone(190,560,.26,.09,{wave:'triangle'});return dust(x,y,6);
      case 'spring':Sound.fx('spring');return burst(x,y-20,6,['#ffffff','#fff3a0'],{v:210,g:300,up:120});
      case 'boost':Sound.fx('boost');hiss(500,3200,.6,.12);return;
      case 'crest':case 'off':return;
      case 'star':{
        a.got|=1<<a.order.get(e.id);Sound.fx('bonus');burst(x,y,20,['#ffd23f','#fff3a0','#ffffff','#ffb01e'],{v:420,g:240,up:40,life:1,r:24});
        if(r.stars===3)hurray('Alle drie!','gold');return;
      }
      case 'balloon':{
        a.pops=a.time-a.popAt<1.6?a.pops+1:0;a.popAt=a.time;const f=523*2**(scale[Math.min(a.pops,scale.length-1)]/12);
        hiss(3200,900,.05,.13);tone(f,f*1.01,.2,.075,{wave:'triangle'});return burst(x,y,8,[toys[e.id%7],toys[e.id%7],'#ffffff'],{kind:'slip',v:260,g:700,up:40,life:.55,r:10});
      }
      case 'trick':Sound.fx('gate');hurray(e.n>2?'Superstunt!':e.n===2?'Dubbele salto!':'Salto!');return burst(r.path?r.x:r.cx,r.path?r.y-70:r.cy,9,party,{v:260,g:200,up:30});
      case 'wobble':Sound.fx('boing',who);return small('Oei!');
      case 'tumble':tone(620,170,.5,.09,{wave:'triangle'});Sound.fx('boing',who);dust(x,y,12,1.3);return small('Oeps!');
      case 'up':return Sound.fx('jump',who);
      case 'wall':return Sound.fx('bounce',who);
      case 'magnet':for(let i=0;i<3;i++)tone(330*2**(i*.5),660*2**(i*.5),.16,.07,{at:i*.05,wave:'triangle'});return burst(x,y-10,9,['#ff5a6a','#4fb8ee','#ffffff'],{v:300,g:160});
      case 'carry':Sound.fx('lift');return;
      case 'pop':Sound.fx('pop',who);return burst(x,y-R.BODY,10,['#ffffff','#c8f4ff'],{v:260,g:120,up:20});
      case 'lift':return Sound.fx('lift');
      case 'barrel':for(let i=0;i<4;i++)tone(180+i*50,170+i*50,.07,.09,{at:.15+i*.22,wave:'square',dull:900});return;
      case 'shot':hiss(900,60,.7,.32,{type:'lowpass',q:.5});tone(130,34,.6,.28);a.shake=.6;for(let i=0;i<13;i++)bit('puff',r.cx+rnd(70),r.cy+rnd(40,-40),{vx:rnd(330,40),vy:rnd(60,-160),g:-30,life:rnd(1,.5),r:rnd(38,16),color:some(['#ffffff','#e8e4f4','#d4cfe8']),alpha:.85,front:true});return hurray('Boem!');
      case 'door':for(let i=0;i<6;i++)tone(523*2**(scale[i]/12),540*2**(scale[i]/12),.24,.05,{at:i*.045});return burst(x,y-120,18,['#ffe27a','#ffffff','#d88bff'],{v:380,g:0,up:0});
      case 'door2':return burst(x,y-120,22,['#ffe27a','#ffffff','#d88bff'],{v:420,g:60,up:0});
      case 'depart':return (engines[e.kind]||(worlds[a.world].id==='ruimte'?saucer:e.kind==='lift'?engines.gondel:horn))();
      case 'arrive':return Sound.fx('gate');
      case 'plank':Sound.fx('land',2);return dust(x+60,y+20,5);
      case 'chase':roar(.55);hurray('Snel weg!');a.shake=.3;return;
      case 'rolled':tone(300,900,.3,.08,{wave:'triangle'});tone(900,300,.5,.07,{at:.3,wave:'triangle'});return small('Hoehoe!');
      case 'burst':smash(e.kind==='sneeuwbal'?'sneeuwpop':'toren');a.shake=.35;return burst(x,y,26,{sneeuwbal:['#ffffff','#dff0ff'],rotsblok:['#9a8a80','#6a5a54','#c2b4a8'],snoepbal:['#ff8fc0','#ffffff','#8fe0ff']}[e.kind]||['#ffffff'],{kind:'bit',v:520,up:200,g:1200,wide:60,life:1.1,r:26});
      case 'finish':return finish(x,y);
    }
  }
  function finish(x,y){
    const {r}=a,k=key(a.world,a.level),all=r.stars===3;
    a.crown=all&&!saved.crown[k];saved.done[k]=1;saved.stars[k]=a.had|a.got;if(all)saved.crown[k]=1;saved.best[k]=Math.max(saved.best[k]||0,r.points);keep();
    Sound.fx('rescue');for(let i=0;i<5;i++)tone([523,659,784,1047,1319][i],[523,659,784,1047,1319][i],.5,.06,{at:.12+i*.1,wave:'triangle'});
    hurray(all?'Alle drie de sterren!':'Joepie!',all?'gold wide':'');
    for(let i=0;i<(reduced?18:54);i++)bit('slip',a.goal.x+rnd(130,-130),a.goal.y-255+rnd(20,-20),{vx:rnd(330,-150),vy:-rnd(420,60),g:360,life:rnd(2.6,1.3),r:rnd(12,6),color:some(party),front:Math.random()<.6});
  }

  /* ---- Drawing ------------------------------------------------------------------------------------ */
  // The two others wave at the start and cheer behind the finish, together with an animal of this world.
  function crowd(c){
    const {r,t,who,goal,time}=a,others=[0,1,2].filter(i=>i!==who);
    if(r.x<700)others.forEach((id,i)=>{const p=t.paths[0];actor(c,id,-240-i*128,p.Y[0]+5,164,1,time+i*.7,0,r.time<4?'cheer':'ground')});
    if(Math.abs(r.x-goal.x)<2400){
      others.forEach((id,i)=>actor(c,id,goal.x+452+i*142,goal.y+5,170,-1,time+i*.7,0,r.x>goal.x-900?'cheer':'ground'));
      const f=a.look.friend;V.put(c,a.s,f.kind,goal.x+745,goal.y+5-Math.abs(Math.sin(time*(r.done?6:3)))*(r.done?42:6),f.k||1);
    }
  }
  function draw(){
    if(!a)return;
    pace();wheels();hint();hud();
    V.draw(ctx,{track:a.t,ride:a.r,s:a.s,cam:a.cam,time:a.time,plants:a.plants,bits:a.bits,who:a.who,axis:a.axis,behind:crowd},arcade.w,arcade.h);
  }
  function hud(){
    const {r,t,shown}=a,n=lim((r.path?r.x:r.cx)/t.finish*100,0,100).toFixed(1),state=[0,1,2].map(i=>a.got>>i&1?'on':a.had>>i&1?'was':'').join();
    if(shown.n!==n){shown.n=n;$('wayMark').style.left=n+'%';$('wayDone').style.width=n+'%'}
    if(shown.points!==r.points){shown.points=r.points;$('stuntPoints').textContent=r.points.toLocaleString('nl-NL')}
    if(shown.state!==state){
      shown.state=state;[...$('catch').children].forEach((i,k)=>i.className=state.split(',')[k]);[...$('wayStars').children].forEach((i,k)=>i.classList.toggle('on',!!(a.got>>k&1)));
      $('catch').setAttribute('aria-label',r.stars+' van de 3 sterren');
    }
  }
  // Whoever has not jumped yet in the first ride sees how, just before the first jump that is worth it.
  function hint(){
    const {r,t}=a;let on=false;
    if(a.world===0&&a.level<2&&!a.taps&&a.first&&r.state==='ride'&&r.path&&!r.done)on=t.things.some(q=>(q.type==='star'||q.type==='sign'||q.type==='crash')&&q.x-r.x>40&&q.x-r.x<620);
    if(a.shown.hint!==on){a.shown.hint=on;$('nudge').hidden=!on;$('controls').querySelector('.fire')?.classList.toggle('call',on)}
  }
  // A slower device gets fewer pixels, so that the ride stays smooth.
  let quality=1,last=0,frames=[];
  function sharp(){if(quality>=1)return;field.width=Math.round(field.width*quality);field.height=Math.round(field.height*quality);ctx.setTransform(field.width/arcade.w,0,0,field.height/arcade.h,0,0)}
  function pace(){
    const now=performance.now(),ms=now-last;last=now;if(ms>400||pace.stop)return;
    frames.push(ms);if(frames.length<70)return;
    frames.sort((p,q)=>p-q);const usual=frames[44];frames=[];
    if(usual<=23)return;
    // A phone that saves its battery shows 30 pictures a second whatever is drawn. When fewer pixels do not help, the sharp picture comes back.
    if(pace.was&&usual>pace.was*.93){pace.stop=true;quality=pace.old}
    else if(quality>.5){pace.was=usual;pace.old=quality;quality*=.8}
    fitArcade();sharp()
  }
  function resize(){fitArcade();sharp();frames=[];if(a)camera(0,true)}

  /* ---- Afterwards, and pictures for the menus -------------------------------------------------------- */
  const after=()=>a.level<5?[a.world,a.level+1]:a.world<worlds.length-1?[a.world+1,0]:null;
  function result(){
    const {r}=a,n=r.stars,to=after();
    $('nextRide').hidden=!to;$('nextRide').lastChild.textContent=to&&!to[1]?'Volgende wereld':'Volgende rit';
    return {points:r.points,stars:n,detail:worlds[a.world].name+' '+(a.level+1),title:n===3?'Alle sterren!':undefined,win:n===3};
  }
  function prize(c){
    const n=a?.r.stars||0,full=n===3;
    [[78,84,82,-.2],[190,56,98,0],[302,84,82,.2]].forEach(([x,y,size,turn],i)=>{c.save();if(i>=n){c.globalAlpha=.3;c.filter='grayscale(1)'}star(c,x,y,size,turn);c.restore()});
    c.save();c.translate(196,290);c.scale(1.02,1.02);V.rider(c,chosen,{cheer:true,t:.21,help:saved.help});c.restore();
    if(full)V.put(c,null,'kroon',190,38,.62);
  }
  const tile=c=>c.drawImage(art.fietskaart,0,0,500,452,0,0,500,452);
  function portrait(c,id){
    c.save();c.beginPath();c.arc(240,288,214,0,TAU);c.clip();c.drawImage(art.fietskaart,id*424,460,420,420,26,74,428,428);c.restore();
    oval(c,240,288,214,214,null,'white',11);
    c.save();c.translate([236,236,240][id],520);c.scale(2.42,2.42);V.rider(c,id,{t:.4,help:true});c.restore();
    for(const [x,y,r] of [[70,150,17],[414,136,20],[398,420,13]])sparkle(c,x,y,r,'#fff27a');
  }
  // The page that explains the game: a robot rides a piece of track and shows when to jump.
  const film={};
  function preview(c,t){
    const w=saved.last[0],q=worlds[w],s=V.sheets[q.id];
    if(!s?.ready){
      c.save();scenery(c,art.garden,400,540);c.translate(200,430);c.scale(1.5,1.5);V.rider(c,chosen,{t,crank:t*5,wheel:t*6,help:saved.help,v:320});c.restore();return;
    }
    s.look=q.look;
    if(film.w!==w||film.r.done&&film.r.after>1.6||film.who!==chosen){
      const def={look:q.look,build:b=>b.flat(430).hop(1).flat(640).gap(170,{sign:false}).flat(420).crash().flat(520).arc2().flat(560)},m=R.track(def,90+w);
      Object.assign(film,{w,who:chosen,t:m,r:R.ride(m,{wait:.5}),plants:V.dress(m,s,q.look),last:t,tap:-9,taps:[m.stars[0].x-138,m.gaps[0].x0-70,m.stars[1].x-262,m.stars[1].x-126],done:0});
    }
    const {r,taps}=film,steps=Math.round(lim(t-film.last,0,.05)*120);film.last=t;
    for(let i=0;i<steps;i++){const x=r.path?r.x:r.cx,fire=film.done<taps.length&&x>=taps[film.done];if(fire){film.done++;film.tap=t}R.step(r,1/120,0,fire);r.out.length=0}
    const z=.6,x=r.path?r.x:r.cx,base=film.base=mix(film.base??0,0,.1);
    V.draw(c,{track:film.t,ride:r,s,cam:{x:x-400/z*.36,y:base-540/z*.63,z,base,line:540*.63},time:t,plants:film.plants,bits:[],who:chosen},400,540);
    finger(c,318,468,t-film.tap);
  }
  const palm=new Path2D('M17 25V8A4.2 4.2 0 0 1 25.4 8V20L36 22.4Q42 24 41 30L39 40Q38 45 33 45H23Q19 45 17 42L8 31Q6 27 9 25.5Q12 24 14 26.5L17 30Z');
  // A hand that taps, or the space bar that goes down.
  function finger(c,x,y,since){
    const down=since>=0&&since<.28?Math.sin(since/.28*Math.PI):0,u=since>=0&&since<.55?since/.55:1;
    c.save();c.translate(x,y);
    if(navigator.maxTouchPoints>0){
      if(u<1){c.globalAlpha=1-u;c.strokeStyle='#fff';c.lineWidth=7;c.beginPath();c.arc(-6,-32,16+u*46,0,TAU);c.stroke();c.globalAlpha=1}
      c.translate(0,down*13);c.scale(1.95-down*.18,1.95-down*.18);c.translate(-24,-24);c.fillStyle='#fff';c.strokeStyle='#c2185b';c.lineWidth=3;c.lineJoin='round';c.fill(palm);c.stroke(palm);
    }else{
      c.translate(-46,down*8);panel(c,-104,-26+9-down*8,208,54,15,'#0b3f86',null);panel(c,-104,-26,208,54,15,band(c,0,-26,0,28,down?['#ffd84a','#ff9d14']:['#58e0ff','#1277ea']),'#fffef2',5);
      c.textAlign='center';c.textBaseline='middle';c.font='900 25px "Comic Sans MS","Chalkboard SE",system-ui,sans-serif';c.fillStyle='#fff';c.fillText('spatiebalk',0,1);
    }
    c.restore();
  }
  const guide=touch=>{fetchWorld(saved.last[0]).catch(()=>{});return ['Rij naar de finish en pak de drie sterren!',
    touch?'Tik op het scherm om te springen.\nTik nog eens in de lucht!':'Spring met de spatiebalk.\nNog eens in de lucht kan ook!',
    touch?'Met de pijltjes ga je harder of zachter. In de lucht maak je er een salto mee!':'Met → ga je harder, met ← zachter. In de lucht maak je er een salto mee!']};
  // Key, label and drawing for the sticker album. (0,0) is the middle of a square of 256.
  const thing=(name,k=1,up=0)=>c=>{const q=BikeArt.things[name];V.put(c,null,name,(q[4]-q[6]/2)*k,(q[5]-q[7]/2)*k+up,k)};
  const stickers=[['fiets0','Arwen op de fiets',0],['fiets1','River op de dinofiets',1],['fiets2','Bobbie op het skateboard',2]].map(([k,name,id])=>[k,name,c=>{c.translate([4,0,-2][id],104);c.scale(1.16,1.16);V.rider(c,id,{t:.4})}]);
  stickers.push(['fietsster','Gouden ster',thing('ster',2.35)],['fietskroon','Kroon',thing('kroon',2.1)],['fietsfinish','Finish',thing('finish',.84)],
    ['fietskanon','Kanon',c=>{V.put(c,null,'loop',-18,2,.98,-.55);V.put(c,null,'onderstel',-26,82,1.05)}],['fietsveer','Trampoline',thing('trampoline',1.2)],['fietsballon','Ballonnen',c=>{for(const [i,x,y,r] of [[0,-58,8,-.2],[3,0,-30,0],[5,58,8,.2]])V.put(c,null,'ballon'+i,x,y,1.75,r)}]);

  /* ---- Buttons ------------------------------------------------------------------------------------------ */
  document.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b||b.disabled||turned&&performance.now()-turned<350&&b.closest('#stuntMap'))return;
    if(b.dataset.game==='14')fetchWorld(saved.last[0]).catch(()=>{});
    else if(b.dataset.ride)pick(world,+b.dataset.ride);
    else if(b.dataset.world)show(+b.dataset.world);
    else if(b.id==='prevWorld')show(world-1);
    else if(b.id==='nextWorld')show(world+1);
    else if(b.dataset.rider){
      // The hero answers with a voice, without the tap that all other buttons have.
      e.stopImmediatePropagation();Sound.init();chosen=+b.dataset.rider;Sound.voice(chosen);team();wake();
    }else if(b.id==='training'){saved.help=!saved.help;keep();training();wake()}
    else if(b.id==='nextRide'&&a){const to=after();if(to)pick(...to)}
  });
  // With keys the map starts at the ride where the rider waits.
  window.addEventListener('keydown',e=>{
    const pick=/^(Space|Enter|NumpadEnter)$/.test(e.code);
    if(screenName!=='stunts'||!pick&&!e.code.startsWith('Arrow')||e.repeat||e.ctrlKey||e.altKey||e.metaKey||document.activeElement.matches('button:focus-visible'))return;
    const b=$('stuntRides').children[at];e.preventDefault();e.stopImmediatePropagation();
    if(pick)b.click();else b.focus({preventScroll:true});
  });
  // A sideways swipe over the map goes to the next world.
  {
    let from=null;const box=$('stuntMap');
    box.addEventListener('pointerdown',e=>{from=e.isPrimary?[e.clientX,e.clientY]:null});
    box.addEventListener('pointerup',e=>{
      if(!from||!e.isPrimary)return;
      const dx=e.clientX-from[0],dy=e.clientY-from[1];from=null;
      if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5){turned=performance.now();Sound.fx('tap');show(world-Math.sign(dx))}
    });
    window.addEventListener('resize',()=>{if(screenName==='stunts'){place();paint()}});
  }
  return {start,resize,update,draw,guide,preview,tile,portrait,prize,result,list,lobby:'stunts',stickers,hearts:false,pick,show,open,saved,fetchWorld,
    get state(){return a},go(w,l){world=w;level=l}};
})();
