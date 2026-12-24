'use strict';
// Glijbaan, part 7. The game itself: how high to start, the camera, words and counters, the score and the pictures.
// The 3D library, the models and most parts are large, so they are fetched when a player picks this game.
const SlideGame=(()=>{
  const version=(document.currentScript?.src||'').split('?')[1]||'',{rides,lim,ease,mix,WATER}=Slides,app=$('app');
  let a=null,at=0,quick=false,loading=null,drawn=0;

  /* ---- What the page needs --------------------------------------------------------------------- */
  const starIcon='<svg class="g-star" viewBox="0 0 32 32"><path d="M16 2.6l4 8.4 9.2 1.2-6.7 6.4 1.6 9.2-8.1-4.4-8.1 4.4 1.6-9.2-6.7-6.4L12 11z"/></svg>';
  $('circuit').insertAdjacentHTML('afterend','<canvas id="glide" role="img" aria-label="Glijbaan"></canvas>');
  $('tracks').insertAdjacentHTML('afterend',`<section class="screen" id="heights" aria-label="Hoe hoog durf je?" hidden><h2>Hoe hoog durf je?</h2><div id="g-cards"></div><p id="g-sorry" role="status"></p></section>`);
  $('controls').insertAdjacentHTML('beforebegin',`<div id="g-hud">
   <div id="g-fall" aria-hidden="true"><canvas width="96" height="96"></canvas></div>
   <div id="g-top"><p id="g-stars">${starIcon}<b>0</b></p><p id="g-far"></p></div>
   <div id="g-speed" aria-hidden="true"><svg viewBox="0 0 48 32"><path d="M3 24h9q8 0 12-9" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><path d="M36 26h9" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><circle cx="32" cy="8" r="5" fill="#ffd21c"/></svg><div><i></i><u>${starIcon}</u></div></div>
   <p id="g-tell" role="status"></p><p id="g-big" aria-hidden="true"></p>
   <div id="g-card"><strong></strong><span></span></div></div>`);
  document.querySelector('#end .actions [data-go="run"]').insertAdjacentHTML('beforebegin','<button class="main sliding" id="g-higher" type="button" hidden><svg><use href="#play"/></svg>Nog hoger!</button>');
  document.querySelector('#rest [data-go="heroes"]').insertAdjacentHTML('beforebegin','<button class="secondary sliding" data-go="run"><svg><use href="#again"/></svg>Opnieuw</button><button class="secondary sliding" data-go="heights"><svg><use href="#left"/></svg>Hoogtes</button>');
  const el=Object.fromEntries(['fall','top','stars','far','speed','tell','big','card','sorry','cards','higher'].map(k=>[k,$('g-'+k)]));

  /* ---- What is kept ------------------------------------------------------------------------------ */
  const KEY='glijbaan-v1',saved={best:{},stars:{}};
  try{const v=JSON.parse(localStorage.getItem(KEY)||'{}');for(const {id} of rides)for(const k of ['best','stars'])if(Number.isFinite(v?.[k]?.[id])&&v[k][id]>0)saved[k][id]=v[k][id]}catch{}
  const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(saved))}catch{}},done=k=>saved.best[rides[k].id]>0,open=k=>!k||done(k-1);

  /* ---- Fetching the 3D parts ----------------------------------------------------------------------- */
  const has={'three.min.js':()=>typeof THREE!=='undefined','blocks-models.js':()=>typeof BlockModels!=='undefined','circuit-models.js':()=>typeof CircuitModels!=='undefined','slide-models.js':()=>typeof SlideModels!=='undefined',
    'slide-ride.js':()=>typeof SlideRide!=='undefined','slide-world.js':()=>typeof SlideWorld!=='undefined','slide-crew.js':()=>typeof SlideCrew!=='undefined','slide-sights.js':()=>typeof SlideSights!=='undefined','slide-sound.js':()=>typeof SlideSound!=='undefined'};
  const fetchOne=file=>has[file]()?null:new Promise((ok,fail)=>{const s=document.createElement('script');s.src=file+(version?'?'+version:'');s.onload=ok;s.onerror=()=>{s.remove();fail(new Error(file))};document.head.append(s)});
  function load(){
    return loading||=(async()=>{
      // One after another, because two games may ask for the same file.
      for(const file in has)await fetchOne(file);
      if(!SlideWorld.gl){if(!SlideWorld.open($('glide')))throw new Error('webgl')}SlideCrew.open();await Promise.all(SlideWorld.gl.ready);
    })().catch(e=>{loading=null;throw e});
  }
  function close(){if(typeof SlideWorld==='undefined'||!SlideWorld.gl)return;a=null;loading=null;SlideSights.close();SlideWorld.close()}

  /* ---- Choosing how high to start -------------------------------------------------------------------- */
  const short=km=>km>=1e12?Math.round(km/1e12)+' biljoen km':km>=1e9?(km/1e9).toFixed(1).replace('.',',')+' miljard km':Math.round(km).toLocaleString('nl-NL')+' km';
  function list(){
    if(!el.cards.children.length){
      el.cards.innerHTML=rides.map((d,k)=>`<button class="g-height" data-height="${k}"><canvas width="480" height="330"></canvas><b class="g-prize"></b><span>${d.name}</span><small>${short(d.km)}</small></button>`).reverse().join('');
    }
    el.cards.querySelectorAll('canvas').forEach(c=>{const x=c.getContext('2d');x.clearRect(0,0,480,330);picture(x,'hoogte'+c.parentElement.dataset.height,240,330,330);picture(x,'voor'+chosen,338,322,206)});
    const next=rides.findIndex((_,k)=>open(k)&&!done(k));
    for(const b of el.cards.children){
      const k=+b.dataset.height,d=rides[k],free=open(k),n=saved.stars[d.id]||0;b.disabled=!free;b.classList.toggle('next',k===next);
      b.querySelector('.g-prize').innerHTML=!free?'<svg><use href="#lock"/></svg>':n?starIcon+n:'';b.setAttribute('aria-label',d.name+'. '+(free?short(d.km)+(n?`. ${n} sterren`:''):'Nog op slot'));
    }
    sorry('');load().catch(trouble);
  }
  const sorry=text=>{el.sorry.textContent=text},trouble=e=>sorry(e.message==='webgl'?'De 3D-wereld werkt niet op dit apparaat. Probeer een andere browser.':'Het laden lukte niet. Tik nog eens.');
  async function pick(k){
    at=k;quick=false;const b=el.cards.querySelector(`[data-height="${k}"]`);b?.classList.add('busy');
    // The pressed button shows before the world is built.
    try{await load();await new Promise(ok=>requestAnimationFrame(()=>setTimeout(ok,20)));if(screenName==='heights'||screenName==='end')go('run')}
    catch(e){if(screenName!=='heights')go('heights');trouble(e)}
    b?.classList.remove('busy');
  }

  /* ---- Starting a ride ------------------------------------------------------------------------------------ */
  function start(){
    const def=rides[at],W=SlideWorld;
    if(!a||a.def!==def||a.hero!==chosen||!W.scene){
      // One 3D world at a time saves memory on phones.
      for(const other of [typeof CircuitWorld==='undefined'?null:CircuitWorld,typeof CityWorld==='undefined'?null:CityWorld,typeof BlockScene==='undefined'?null:BlockScene])try{other?.close?.()}catch{}
      const tr=W.build(def),S=SlideSights.build(def),me=SlideCrew.hero(chosen),others=[0,1,2].filter(i=>i!==chosen).map(i=>SlideCrew.hero(i));
      W.scene.add(me.root);for(const o of others){W.scene.add(o.root);o.root.visible=false}
      a={def,hero:chosen,tr,S,me,others,frames:[]};
    }
    const c=SlideRide.make(a.tr,def.help);for(const j of a.tr.jumps)SlideSights.ready(j,false);
    Object.assign(a,{c,was:copy(c),phase:'look',t:0,said:-1,quick:quick||reduced,shown:{},view:null,joy:0,wave:0,bump:0,shake:0,look:[0,0],helmet:c.p[1]>560?1:0,pace:1,slow:0,emit:0,ship:{light:0,visit:14,stay:0,away:false},gate:null,fast:false,met:new Set(),points:0,spoke:-9,edge:0});
    a.S.cheer=false;for(const r of a.S.wet.ring.value)r.z=99;for(const o of a.others)o.root.visible=false;quick=true;
    for(const k of ['tell','big','card'])el[k].className='';el.speed.className='';app.classList.remove('g-hurry');el.fall.dataset.from=def.id;
    el.card.querySelector('strong').textContent=def.name;el.card.querySelector('span').innerHTML='<b>'+short(def.km)+'</b> naar beneden!';if(!a.quick)el.card.className='show';
    app.dataset.slide='look';const f=el.fall.querySelector('canvas').getContext('2d');f.clearRect(0,0,96,96);face(f,a.hero,48,48,94);
    resize();drawn=0;
  }
  const copy=c=>({p:[...c.p],n:[...c.n],f:[...c.f],i:c.i,a:c.a,spin:c.spin});

  /* ---- Playing ------------------------------------------------------------------------------------------------ */
  const down=(...names)=>{const p=[...pointers.values()];return names.some(k=>held.has(k)||taps.has(k)||p.includes(k))};
  const LOOK=5.6;
  function update(dt){
    if(!a)return;a.t+=dt;const {c}=a;
    if(a.phase==='look'){
      // Not before the first picture, because that one can take a moment.
      if(!a.quick&&a.t>.05&&!a.met.has('look')){a.met.add('look');SlideSound.play('look')}
      // Whoever has seen it before taps to go on.
      if(a.quick?a.t>.3:a.t>LOOK||a.t>.9&&taps.size){if(!a.quick&&a.t<LOOK)a.view=null;a.phase='count';a.t=0;el.card.className=''}return;
    }
    if(a.phase==='count')return count();
    const left=down('0L','ArrowLeft','KeyA'),right=down('0R','ArrowRight','KeyD'),both=left&&right,tuck=down('0F','ArrowUp','KeyW','Space')||both,brake=down('ArrowDown','KeyS');
    // A big jump goes by a little slower, so there is time to enjoy it.
    a.slow=Math.max(0,a.slow-dt);a.pace+=((a.slow>0?.55:1)-a.pace)*(1-Math.exp(-dt*(a.slow>0?14:6)));
    a.was=copy(c);SlideRide.step(c,dt*a.pace,{steer:Number(right)-Number(left),tuck,brake});
    for(const e of c.events)happen(...e);
    if(a.phase==='ride')riding(dt);else if(a.t>(reduced?2.4:5.2))go('end');
  }
  function count(){
    const step=a.quick?.46:.72,n=Math.floor(a.t/step);if(n===a.said)return;a.said=n;
    if(n<3){big(String(3-n));SlideSound.play('count',1);return}
    big('Glijden!','go');SlideSound.play('count',0);a.phase=app.dataset.slide='ride';a.t=0;a.joy=1.2;SlideRide.push(a.c);
  }
  function riding(dt){
    const {c,S}=a,y=c.p[1],j=SlideRide.ahead(c,190);
    for(const k of ['joy','wave','bump','shake','edge'])a[k]=Math.max(0,a[k]-dt*(k==='bump'?3.2:1));
    // The next jump: the gate turns green as soon as the rider is fast enough.
    if(j!==a.gate){a.gate=j;a.fast=false}
    if(j&&c.mode==='slide'){const on=c.v>=j.need-(a.fast?1.6:0);if(on!==a.fast){a.fast=on;SlideSights.ready(j,on);if(on){SlideSound.play('fast');star3(j)}}}
    // Too close to the edge.
    if(c.mode==='slide'&&!a.edge){const h=SlideRide.here(a.tr,c.i),e=c.a<0?h.left:h.right;if(e<2.6&&!h.hold&&Math.abs(c.a)>e*.9){a.edge=1.4;tell('Oei! Stuur naar het midden!','warn')}}
    if(a.helmet&&y<560){a.helmet=0;SlideSound.play('pop');SlideSights.burst([c.p[0],y+2.3,c.p[2]],14,3,{kind:4,size:.5,life:.7,color:[.8,.97,1]},c.vel);SlideSights.burst([c.p[0],y+2.3,c.p[2]],10,5,{kind:0,size:.3,life:.5,color:[.8,.97,1]},c.vel)}
    for(const [h,text,sound] of marks)if(y<h&&!a.met.has(h)&&h<a.tr.top-20){a.met.add(h);if(sound)SlideSound.play(sound);if(!j||j.lip-c.i>90)tell(text)}
    SlideSound.wind(c.v,c.mode==='fly');emit(dt);ship(dt);
  }
  const marks=[[1190,'Kijk, de maan!'],[930,'Zwaai naar het ruimtestation!'],[690,'Wauw, het noorderlicht!'],[505,'We zijn bij de lucht!'],[400,'Door de regenboog!'],[238,'Door de wolken!','cloud'],[168,'Daar is het zwembad!']];
  const star3=j=>{for(const side of [-1,1]){const p=Slides.point(a.tr,j.lip-2,side*1.3,0);SlideSights.burst(p,8,5,{kind:1,size:.7,life:.8,colors:[[.4,1,.5],[1,1,.6]]})}};
  function happen(name,x,y){
    const {c}=a,at=[c.p[0]+c.n[0]*.8,c.p[1]+c.n[1]*.8,c.p[2]+c.n[2]*.8],near=c.vel.map(v=>v*.85);
    if(name==='star'){SlideSound.play('star');SlideSights.burst(x.p,9,4.5,{kind:1,size:.5,life:.6,colors:[[1,.9,.3],[1,1,.8],[1,.7,.2]]},near);bounceStar()}
    else if(name==='big'){SlideSound.play('big');SlideSights.burst(x.p,26,8,{kind:1,size:.8,life:1,colors:tints},near);a.joy=1.4;tell('Een regenboogster!','good');bounceStar()}
    else if(name==='boost'){SlideSound.play('boost');SlideSights.burst(at,16,6,{kind:0,size:.7,life:.6,colors:[[1,.95,.4],[1,.4,.7],[1,1,1]]},near);a.joy=Math.max(a.joy,.5)}
    else if(name==='slime'){SlideSound.play('slime');SlideSights.burst(at,14,5,{kind:3,size:.45,life:.8,fall:14,colors:[[.45,.95,.2],[.6,1,.35]]},near.map(v=>v*.6));tell('Bah, slijm!','slime')}
    else if(name==='hop'){a.joy=.6}
    else if(name==='jump'){
      SlideSound.play('leap');a.joy=2;if(y)a.slow=reduced?0:.75;if(x&&!a.met.has(x)){a.met.add(x);Sound.voice(a.hero)}
    }
    else if(name==='over'){big(y?'Net gehaald!':['Hoera!','Wauw!','Super!'][c.jumped%3],'word');SlideSound.play('saved')}
    else if(name==='land'){if(x>2.5||y>.35){SlideSound.play('land');a.bump=lim(x/12,.35,1);a.shake=lim(x/14,.1,.5);const u=c.n;for(let k=0;k<14;k++){const q=k/14*TAU;SlideSights.spark(c.p,[near[0]+Math.cos(q)*5+u[0]*2,near[1]+u[1]*2,near[2]+Math.sin(q)*5+u[2]*2],{kind:0,size:.7,life:.45,color:[1,1,1],drag:3})}}}
    else if(name==='loop'||name==='screw'){a.joy=2.6;SlideSound.play('loop');if(!a.met.has(name)){a.met.add(name);big(name==='loop'?'Looping!':'Kurkentrekker!','word');Sound.voice(a.hero)}}
    else if(name==='through')SlideSights.burst(at,18,7,{kind:2,size:.55,life:1.1,spin:9,fall:3,colors:tints},near);
    else if(name==='lost'){SlideSound.play('oops');a.joy=0;tell('Oeps! De ufo komt eraan!','warn')}
    else if(name==='beam'){tell('Hup, terug op de glijbaan!')}
    else if(name==='back'){SlideSound.play('saved');a.wave=.9;Object.assign(a.ship,{light:0,side:Math.random()<.5?-1:1});SlideSights.burst(at,16,5,{kind:1,size:.5,life:.7,colors:[[.6,1,.6],[1,1,.7]]},near)}
    else if(name==='dive'){a.phase=app.dataset.slide='splash';a.t=0;a.joy=9;SlideSound.play('leap');score()}
    else if(name==='splash'){
      SlideSound.play('splash');SlideSights.ripple(c.p[0],c.p[2]);a.S.cheer=true;a.shake=.5;
      for(let k=0;k<(app.clientWidth<700?70:120);k++){const q=Math.random()*TAU,r=1+Math.random()*5,up=4+Math.random()*9;SlideSights.spark([c.p[0]+Math.cos(q)*1.4,.2,c.p[2]+Math.sin(q)*1.4],[Math.cos(q)*r+c.vel[0]*.2,up,Math.sin(q)*r+c.vel[2]*.25],{kind:3,size:.22+Math.random()*.42,life:1.1+Math.random()*.6,fall:15,drag:.4,color:[.72,.95,1]})}
      Sound.voice(a.hero);a.others.forEach((o,k)=>setTimeout(()=>{if(screenName==='run'&&a?.phase==='splash')Sound.voice(o.id)},900+k*700));SlideSound.play('fair');
      big('Plons!','word');for(let k=0;k<(reduced?2:8);k++)setTimeout(()=>{if(a?.phase!=='splash'||screenName!=='run')return;const q=k*2.4;SlideSights.burst([Math.cos(q)*9,6+k%3*1.6,-3+Math.sin(q)*11],24,6,{kind:2,size:.5,life:1.9,spin:8,fall:5,lift:3,colors:tints});SlideSound.play('pop')},500+k*330);
    }
  }
  const tints=[[1,.31,.45],[1,.6,.2],[1,.88,.29],[.44,.89,.46],[.24,.79,1],[.55,.48,1],[.95,.5,.95]];
  // Glitter from under the ring, more when it goes fast or sideways.
  function emit(dt){
    const {c}=a;a.emit-=dt;if(a.emit>0||c.mode!=='slide'||c.v<9)return;const h=SlideRide.here(a.tr,c.i),fast=lim(c.v/36),space=c.p[1]>520,push=c.boost>0;a.emit=push?.012:mix(.09,.026,fast);
    const side=c.steer?(c.steer>0?-1:1):Math.random()<.5?-1:1,q=c.a+side*.30,p=Slides.point(a.tr,Math.max(0,c.i-1.4),q,.12),r=h.R,u=c.n;
    const tint=push?tints[Math.floor(Math.random()*7)]:space?[[1,.95,.65],[.7,.9,1],[1,.75,.95]][Math.floor(Math.random()*3)]:[.9,.98,1];
    SlideSights.spark(p,c.vel.map((v,k)=>v*.42+r[k]*side*(2+Math.abs(c.steer)*4)+u[k]*(1.4+Math.random()*2)),{kind:space||push?1:0,size:push?.6:.26+Math.random()*.2,life:.45+Math.random()*.3,color:tint,drag:1.2,fall:5,spin:4});
  }

  /* ---- The green friend ------------------------------------------------------------------------------------------- */
  // While all goes well he visits now and then and waves. Whoever falls is carried back by him.
  function ship(dt){
    const s=a.ship,{c,tr}=a;let goal=null;s.light=Math.max(0,s.light-dt*2);
    if(c.mode==='lost'||c.mode==='beam'){
      const up=c.mode==='beam'?5.0:7.5,k=1-Math.exp(-dt*(c.mode==='beam'?16:4.2)),to=[c.p[0]+c.n[0]*up*.25,c.p[1]+up,c.p[2]+c.n[2]*up*.25];s.p??=[c.p[0]+12,c.p[1]+16,c.p[2]+6];if(!s.close&&Math.hypot(...s.p.map((v,q)=>v-c.p[q]))>40)s.p=[c.p[0]+9,c.p[1]+17,c.p[2]+5];s.close=true;
      s.p=s.p.map((v,q)=>v+(to[q]-v)*k);if(c.mode==='beam'){s.light=Math.min(1,s.light+dt*5);SlideSound.beam(s.light)}s.on=true;s.stay=1.4;s.away=true;return;
    }
    s.close=false;
    if(s.away){s.stay-=dt;const h=SlideRide.here(tr,c.i),k=dt*(10+34*(1.4-s.stay));s.p=s.p.map((v,q)=>v+c.vel[q]*dt+h.R[q]*s.side*k+(q===1?k*.9:0));s.on=s.stay>0;if(!s.on){s.stay=0;s.visit=16;s.away=false}return}
    // A visit: beside the slide, a little ahead.
    s.visit-=dt;const j=SlideRide.ahead(c,240);
    if(s.visit<0&&!s.stay&&c.mode==='slide'&&!j&&c.p[1]>250){s.stay=5.2;s.side=Math.random()<.5?-1:1;s.on=true}
    if(s.stay>0){s.stay-=dt;const t=5.2-s.stay,k=ease(t/1.5)*(1-ease((t-3.9)/1.3)),h=SlideRide.here(tr,Math.min(tr.n-3,c.i+mix(75,15,k))),out=[h.R[0],0,h.R[2]],l=Math.hypot(...out)||1,d=s.side*mix(34,8.6,k);
      const to=[h.P[0]+out[0]/l*d,h.P[1]+mix(16,4.6,k),h.P[2]+out[2]/l*d];s.p=s.p&&t>.1?s.p.map((v,q)=>v+(to[q]-v)*(1-Math.exp(-dt*9))):to;if(s.stay<=0){s.stay=0;s.on=false;s.visit=17+Math.random()*9}}
    else s.on=false;
  }

  /* ---- Words and counters ---------------------------------------------------------------------------------------------- */
  const timers={},pop=(k,text,cls,ms)=>{const e=el[k];e.className='';void e.offsetWidth;e.textContent=text;e.style.setProperty('--n',text.length);e.className='show '+(cls||'');if(reduced){clearTimeout(timers[k]);timers[k]=setTimeout(()=>{e.className=''},ms)}};
  const big=(text,cls)=>{if(cls==='word'){a.spoke=a.t;el.tell.className=''}pop('big',text,cls,1200)},tell=(text,cls)=>{if(a.t-a.spoke>1.3)pop('tell',text,cls,2300)};
  const put=(k,v,f)=>{if(a.shown[k]!==v){a.shown[k]=v;f(v)}};
  const bounceStar=()=>{const e=el.stars;e.classList.remove('hit');void e.offsetWidth;e.classList.add('hit')};
  // How far it still is. The numbers shrink the way they do in the real sky: slowly at the end and enormously up high.
  const steps=[[0,0],[6,.012],[40,.1],[110,1],[200,3],[300,9],[430,20],[600,100],[780,400],[1080,384400],[1330,1.3e9],[1600,4e13]];
  function distance(y){
    y=Math.max(0,y-WATER);let k=1;while(k<steps.length-1&&y>steps[k][0])k++;const [y0,a0]=steps[k-1],[y1,a1]=steps[k],u=lim((y-y0)/(y1-y0));return a0?Math.exp(mix(Math.log(a0),Math.log(a1),u)):a1*u;
  }
  function words(km){
    if(km>=1e12)return km<9.95e12?(km/1e12).toFixed(1).replace('.',',')+' biljoen km':Math.round(km/1e12)+' biljoen km';if(km>=1e9)return km<9.95e9?(km/1e9).toFixed(1).replace('.',',')+' miljard km':Math.round(km/1e9)+' miljard km';if(km>=1e6)return Math.round(km/1e6)+' miljoen km';
    if(km>=10)return Math.round(km).toLocaleString('nl-NL')+' km';return km>=1?km.toFixed(1).replace('.',',')+' km':Math.round(km*100)*10+' m';
  }
  function hud(){
    const {c,tr}=a,y=Math.max(0,c.p[1]),k=lim((y-WATER)/(tr.top-WATER)),top=((1-k)*100).toFixed(1),km=y>=tr.top-3?a.def.km:Math.min(a.def.km,distance(y*(tr.top>1330?1:tr.top>1200?1330/tr.top:1080/tr.top)));
    put('top',top,v=>{el.fall.style.setProperty('--way',v+'%')});put('km',a.phase==='splash'?'0 m':words(km),v=>{el.far.textContent=v});put('stars',c.stars+c.big*5,v=>{el.stars.lastChild.textContent=v});
    const j=a.phase==='ride'&&(c.mode==='slide'||c.mode==='beam')?a.gate:null;
    put('gate',j?a.fast?'show good':'show':'',v=>{el.speed.className=v;app.classList.toggle('g-hurry',v==='show')});
    if(j){const full=j.need*1.24;put('need',(j.need/full*100).toFixed(0),v=>{el.speed.style.setProperty('--need',v+'%')});put('v',(lim(c.v/full)*100).toFixed(0),v=>{el.speed.style.setProperty('--now',v+'%')})}
  }

  /* ---- The camera ----------------------------------------------------------------------------------------------------------- */
  const vec=(p=[0,0,0])=>new THREE.Vector3(...p);
  function state(){
    const {c,was}=a,k=a.phase==='look'||a.phase==='count'?1:lim(remainder*120),m=q=>c[q].map((v,i)=>mix(was[q][i],v,k));let spin=c.spin-was.spin;if(Math.abs(spin)>3)spin=0;
    return {p:m('p'),n:m('n'),f:m('f'),i:Math.abs(c.i-was.i)>4?c.i:mix(was.i,c.i,k),a:mix(was.a,c.a,k),spin:was.spin+spin*k};
  }
  function film(s,dt){
    const {c,tr}=a,W=SlideWorld,cam=W.camera,wide=cam.aspect,tall=wide<1,h=SlideRide.here(tr,s.i),p=vec(s.p),up0=vec(h.U),run=vec(h.T);let near=false;
    if(c.mode==='fly'||c.mode==='dive'){run.set(...c.vel).normalize();run.lerp(vec(h.T),.35).normalize();up0.lerp(vec([0,1,0]),.35)}
    else if(c.mode==='slide')up0.lerp(vec(s.n),.30).normalize();else if(c.mode==='float')run.set(0,-.1,-1);
    let v=a.view;if(!v||v.p.distanceTo(p)>45)v=a.view={dir:run.clone(),up:up0.clone(),p:p.clone(),far:0,fov:62};
    if(c.mode!=='lost'){v.dir.lerp(run,1-Math.exp(-dt*(c.mode==='beam'?3:c.mode==='fly'?4:8))).normalize();v.up.lerp(up0,1-Math.exp(-dt*(c.mode==='fly'?3:7))).normalize()}
    v.up.addScaledVector(v.dir,-v.up.dot(v.dir)).normalize();v.p.copy(p);
    const speed=a.phase==='ride'?c.v:0,rush=reduced?0:lim((speed-22)/22),fly=c.mode==='fly'&&c.leap||c.mode==='lost'||c.mode==='beam'?1:0;v.far+=(fly-v.far)*(1-Math.exp(-dt*3));
    const far=(tall?8.4:7.0)+rush*1.5+v.far*2.6,high=(tall?4.3:3.5)+v.far*1.3,eye=p.clone().addScaledVector(v.dir,-far).addScaledVector(v.up,high),look=p.clone().addScaledVector(v.dir,8).addScaledVector(v.up,1.35);
    // Look a little into the next bend.
    if(c.mode==='slide'){const q=SlideRide.here(tr,Math.min(tr.n-3,s.i+15));look.lerp(vec(q.P).addScaledVector(vec(q.U),1.5),.36)}
    let fov=62+rush*11+v.far*3;
    if(a.phase==='ride'){const d=p.clone().addScaledVector(v.up,1.1).sub(eye).normalize(),l=look.clone().sub(eye),r=l.length(),most=fov*(tall?.17:.20)/180*Math.PI,q=d.angleTo(l);if(q>most){l.normalize().lerp(d,1-most/q);look.copy(eye).addScaledVector(l.normalize(),r)}}
    if(a.phase==='look'&&!a.quick){
      // From the happy face, with the moon behind it, up and over to the back. From there the whole slide lies below.
      const f=vec(a.S.front),side=vec([-f.z,0,f.x]),y=vec([0,1,0]),t=a.t/LOOK,put=(q,[x,z,u])=>q.copy(p).addScaledVector(f,x).addScaledVector(side,z).addScaledVector(y,u),keys=tall?[[0,[7.6,.95,2.6],[0,.12,2.75],59],[.34,[6.8,.8,2.5],[0,.10,2.75],56],[.70,[-11,-4,11.5],[60,6,-32],80],[.86,[-10,-1,9.5],[70,2,-40],84],[1,null,null,0]]:[[0,[7.3,2.7,2.0],[0,1.15,2.75],47],[.34,[6.3,2.1,2.0],[0,1.0,2.7],45],[.68,[-8.5,-6,10],[60,9,-31],64],[.85,[-8,-1,8.5],[70,2,-38],66],[1,null,null,0]];
      let k=1;while(k<4&&t>keys[k][0])k++;const [t0,e0,l0,f0]=keys[k-1],[t1,e1,l1,f1]=keys[k],u=ease((t-t0)/(t1-t0)),A=vec(),B=vec(),la=vec(),lb=vec();put(A,e0);put(la,l0);if(e1){put(B,e1);put(lb,l1)}else{B.copy(eye);lb.copy(look)}
      // Looking around goes along a circle, not straight through the rider.
      const da=la.clone().sub(A),db=lb.clone().sub(B),r=mix(da.length(),db.length(),u);eye.copy(A).lerp(B,u);if(k===2){const swing=Math.sin(u*Math.PI);eye.addScaledVector(side,-swing*(tall?9:7)).addScaledVector(y,swing*1.2)}
      // On the way round the rider stays in the picture first, and then the view opens.
      if(k===2){da.copy(p).addScaledVector(y,1.7).sub(eye)}
      da.normalize();db.normalize();const turn=da.lerp(db,k===2?ease((u-.42)/.58):u);look.copy(eye).addScaledVector(turn.normalize(),r);fov=mix(f0,f1||62,u);v.up.set(0,1,0).lerp(up0,k===4?u:0).normalize();near=true;
    }else if(a.phase==='splash'){
      // Around to the front: the happy face, and behind it the slide that comes down from the sky.
      const t=lim((a.t-.35)/2.1),u=reduced?1:ease(t),q=mix(0,Math.PI*.86,u),r=mix(far,tall?9.4:6.4,u),m=vec([0,0,-1]),side=vec([1,0,0]);
      const spot=p.clone();spot.y=Math.max(0,mix(p.y,0,u));eye.copy(spot).addScaledVector(m,-Math.cos(q)*r).addScaledVector(side,Math.sin(q)*r*.9);eye.y=mix(Math.max(2.4,p.y+high),tall?4.2:2.6,u);look.copy(spot).addScaledVector(m,mix(6,-1.2,Math.min(1,u*2)));look.y=mix(p.y*.3+.8,tall?2.6:2.3,u);v.up.set(0,1,0);fov=mix(62,tall?58:50,u);near=true;
    }
    // Whoever falls: the camera waits where it was, then goes up with the ufo and back behind the rider.
    if(c.mode==='lost'||c.mode==='beam'){
      const y=vec([0,1,0]);v.hold??=(v.eye||eye).clone();v.back=0;
      if(c.mode==='beam')v.hold.lerp(p.clone().addScaledVector(v.dir,-(tall?11.5:9.5)).addScaledVector(y,2.4),1-Math.exp(-dt*(1+c.turn*9)));
      eye.copy(v.hold);look.copy(p).addScaledVector(y,mix(.8,2.3,c.mode==='beam'?ease(c.turn*2):0));v.up.lerp(y,1-Math.exp(-dt*4)).normalize();
    }else if(v.hold){v.back+=dt/.6;if(v.back>=1)v.hold=null;else{const u=ease(v.back);v.hold.add(p.clone().sub(v.last));eye.copy(v.hold.clone().lerp(eye,u))}}
    (v.last??=vec()).copy(p);
    if(!near&&!v.hold)inside(eye,s.i-far*.92);
    (v.eye??=vec()).copy(eye);
    a.shake=Math.max(0,a.shake);if(a.shake&&!reduced){const q=a.shake*a.shake*1.3,w=Math.sin(a.t*46)*q;eye.addScaledVector(v.up,w);look.addScaledVector(v.up,w*.5)}
    // Narrow screens need a taller view to see both sides of the slide.
    const least=2*Math.atan(Math.tan(Math.PI*.135)/wide)/Math.PI*180;fov=Math.min(94,Math.max(fov,near?fov:least));v.fov+=(fov-v.fov)*(near||a.phase==='count'?1-Math.exp(-dt*9):1-Math.exp(-dt*4));if(near)v.fov=fov;
    cam.fov=v.fov;cam.up.copy(v.up);cam.position.copy(eye);cam.lookAt(look);cam.updateProjectionMatrix();
  }
  // The camera never goes through the wall of the slide behind the rider.
  function inside(eye,i){
    const {tr}=a;let best=1e9,k=0;for(let q=Math.max(0,Math.floor(i)-7);q<Math.min(tr.n,i+9);q++){const d=(eye.x-tr.P[3*q])**2+(eye.y-tr.P[3*q+1])**2+(eye.z-tr.P[3*q+2])**2;if(d<best){best=d;k=q}}
    if(tr.gap[k])return;const g=SlideWorld.axes(k),d=[eye.x-g.P[0],eye.y-g.P[1],eye.z-g.P[2]],r=tr.r[k],X=Slides.dot(d,g.R),Y=Slides.dot(d,g.U)-r,l=Math.hypot(X,Y),q=Math.atan2(X,-Y),lip=(q<0?tr.left[k]:tr.right[k])+.12;
    if(Math.abs(q)<lip&&l>r-.95&&l<r+5){const m=(r-.95)/l-1;for(const [c,u] of [[X*m,g.R],[Y*m,g.U]]){eye.x+=u[0]*c;eye.y+=u[1]*c;eye.z+=u[2]*c}}
  }

  /* ---- One picture ------------------------------------------------------------------------------------------------------------ */
  function draw(){
    if(!a||!SlideWorld.scene)return;const now=performance.now(),dt=drawn?lim((now-drawn)/1000,.001,.05):1/60;adapt(drawn?now-drawn:0);drawn=now;
    const live=screenName==='run'?dt:0,{c,tr,S,me}=a,W=SlideWorld,s=state();film(s,live||1e-4);
    const seen=a.phase==='look'||a.phase==='splash'&&a.t>1.2,cam=W.camera.position;let look=[0,0];
    if(seen){const d=[cam.x-s.p[0],cam.y-s.p[1]-2.2,cam.z-s.p[2]],f=s.f,r=Slides.cross(f,s.n);look=[lim(-Math.atan2(Slides.dot(d,r),Slides.dot(d,f)),-1.15,1.15),lim(d[1]/Math.hypot(...d),-.4,.5)]}
    else if(c.mode==='slide')look=[-c.steer*.30,.05];
    const float=c.mode==='float';
    SlideCrew.pose(me,{p:s.p,n:s.n,f:s.f,steer:float||a.phase!=='ride'?0:c.steer,tuck:a.phase==='ride'?c.tuck*(a.joy>0?.2:1):0,joy:c.mode==='lost'?0:a.phase==='splash'?1:lim(a.joy*2.2),wave:a.wave>0||a.phase==='look'&&a.t>.5&&a.t<2.6||float&&c.air>1.6,fly:c.mode==='fly'||c.mode==='lost'||c.mode==='dive'?1:c.mode==='beam'?.5:0,spin:s.spin+(float?Math.sin(c.air*.7)*.22:0),speed:a.phase==='ride'||c.mode==='dive'?c.v:0,slide:c.mode==='slide'?1:0,look,helmet:a.helmet,bump:a.bump*Math.abs(Math.cos((1-a.bump)*7)),bark:a.phase==='look'&&a.t>1&&a.t<1.8?1:0},live);
    if(c.mode==='slide'||c.mode==='sit')SlideSights.shadow(s.i,s.a,0,3.8);
    else{const h=SlideRide.here(tr,s.i),d=Slides.sub(s.p,h.P);SlideSights.shadow(s.i,Math.atan2(Slides.dot(d,h.R),Math.max(1,h.r-Slides.dot(d,h.U)))*.6,h.gap||c.mode==='beam'||c.mode==='float'||c.mode==='dive'?99:Math.max(0,Slides.dot(d,h.U)),3.8)}
    friend(live,s);crowd(live);
    const dust=S.dust,fast=reduced?0:lim((c.v-9)/26)*(a.phase==='ride'?1:0);dust.way.value.set(...c.vel).multiplyScalar(.030+.022*fast);dust.power.value+=(fast*.62-dust.power.value)*Math.min(1,live*5);
    SlideSights.draw(live,c);W.draw(live);hud();
  }
  function friend(dt,s){
    const {S,ship:q,c}=a,cam=SlideWorld.camera.position,o=S.ship;let p=q.p,light=0,show=q.on;
    if(a.phase==='look'||a.phase==='count'||a.phase==='ride'&&a.t<2.5){const f=S.front,t=SlideWorld.gl.u.time.value;p=[a.tr.P[0]-f[0]*7+f[2]*6.4,a.tr.P[1]+4.6+Math.sin(t)*.3,a.tr.P[2]-f[2]*7-f[0]*6.4];show=true}
    else if(a.phase==='splash'){const t=SlideWorld.gl.u.time.value;p=[Math.sin(t*.5)*7-6,6.6+Math.sin(t*1.3)*.5,12+Math.cos(t*.5)*3];show=a.t>.8}
    else if(q.light>0){light=Math.max(.5,p[1]-c.p[1]-.8)*Math.min(1,q.light*2)}
    o.root.visible=!!(show&&p);if(o.root.visible){const to=Math.atan2(cam.x-p[0],cam.z-p[2]);SlideCrew.fly(o,p,light,to+Math.PI,dt,1.35)}
  }
  // The other two wait in the pool, and the animals beside it.
  function crowd(dt){
    const {others,c,phase}=a,y=c.p[1],near=y<130&&Math.hypot(c.p[0],c.p[2])<330,t=SlideWorld.gl.u.time.value;
    // After the splash they come floating to the winner, for the last picture.
    const tall=SlideWorld.camera.aspect<1,come=phase==='splash'?ease((a.t-(reduced?0:1.5))/1.9):0,m=(p,q)=>p+(q-p)*come;
    others.forEach((o,k)=>{o.root.visible=near;if(!near)return;const q=k?1:-1,w=q*(tall?2.0:3.8),b=tall?3.6:1.3,x=m(q*5.6,c.p[0]+w*.921-b*.389),z=m(-7.6-k*.8,c.p[2]+w*.389+b*.921),d=[m(c.p[0]-x,.39-q*.3),0,m(c.p[2]-z,-.92)],l=Math.hypot(...d)||1,bob=Math.sin(t*2+k*2)*.05+(phase==='splash'?Math.abs(Math.sin(t*5+k))*.10:0);
      SlideCrew.pose(o,{p:[x,bob,z],n:[Math.sin(t*1.4+k)*.05,1,Math.cos(t*1.1+k)*.05],f:d.map(v=>v/l),joy:phase==='splash'?1:0,wave:true,speed:2,slide:0,look:[0,.1],helmet:0},dt)});
  }
  // A slower device gets fewer pixels, never fewer frames. Sometimes fewer pixels do not help, such as on a phone that saves
  // its battery and shows 30 pictures a second anyway. Then the sharpest picture that ran just as well comes back.
  const tried=[];let floor=0;
  function adapt(ms){
    if(!ms||ms>1000||a.phase!=='ride')return;const f=a.frames,total=list=>list.reduce((x,y)=>x+y,0);f.push(ms);if(f.length<8||total(f)<(tried.length?1000:1700))return;
    // The slowest few are hiccups, not the usual pace.
    const g=SlideWorld.gl,n=Math.floor(f.length*.9),usual=total(f.sort((x,y)=>x-y).slice(0,n))/n;a.frames=[];
    if(usual<floor*.9)floor=0;if(usual<=Math.max(23,floor*1.2)){tried.length=0;return}
    tried.push([g.quality,usual]);if(g.quality>.45)g.quality=Math.max(.45,g.quality*(usual>40?.7:.81));else{floor=usual;g.quality=tried.find(([,time])=>time<usual*1.08)[0];tried.length=0}
    resize();
  }
  function resize(){const c=$('glide');if(typeof SlideWorld==='undefined'||!SlideWorld.gl)return;SlideWorld.resize(c.clientWidth||innerWidth,c.clientHeight||innerHeight);if(a)a.frames=[]}

  /* ---- After the splash --------------------------------------------------------------------------------------------------------- */
  function score(){
    const {c,def}=a,id=def.id,count=c.stars+c.big*5,first=!done(at);a.count=count;a.total=a.tr.stars+a.tr.items.filter(o=>o.kind==='big').length*5;
    a.points=Math.round((count*10+c.jumped*100+c.looped*50+(c.falls?0:200)+Math.max(0,Math.round((a.tr.length/20-c.time)*6)))*(1+at*.25)/10)*10;
    a.opened=first&&at<rides.length-1;a.record=count>(saved.stars[id]||0);saved.best[id]=Math.max(saved.best[id]||0,a.points,1);saved.stars[id]=Math.max(saved.stars[id]||0,count);keep();
  }
  function result(){
    const {c,count,total}=a,part=count/total;el.higher.hidden=at===rides.length-1||!done(at);
    const plural=(n,one,more)=>n+' '+(n===1?one:more);
    return {points:a.points,win:true,title:a.opened?'Je mag nog hoger!':part>.97?'Alle sterren!':!c.falls&&part>.8?'Superglijder!':['Wat een plons!','Knap gegleden!','Joepie, geland!'][(count+c.jumped)%3],stars:count,detail:plural(c.jumped,'sprong','sprongen')+' · '+plural(c.looped,'looping','loopings')};
  }

  /* ---- Pictures for the menus ------------------------------------------------------------------------------------------------------ */
  // Where each picture sits in assets/glijbaan.webp: x, y, width, height.
  const boxes=/*boxes*/{aarde:[473,473,400,400],achter0:[876,473,282,330],achter1:[1161,473,294,330],achter2:[0,912,300,330],badeend:[383,1578,199,164],hoogte0:[303,912,480,330],hoogte1:[786,912,480,330],hoogte2:[0,1245,480,330],maan:[483,1245,320,320],raket:[806,1245,135,320],saturnus:[0,1578,380,202],tegel:[883,0,500,452],ufo:[944,1245,320,242],voor0:[0,0,439,470],voor1:[442,0,438,470],voor2:[0,473,470,436]}/*end*/;
  function picture(c,name,x,y,h,{flip=false,turn=0}={}){
    const b=boxes[name],im=art.glijbaan;if(!b||!im)return;const [sx,sy,sw,sh]=b,w=h*sw/sh;c.save();c.translate(x,y);c.rotate(turn);if(flip)c.scale(-1,1);c.drawImage(im,sx,sy,sw,sh,-w/2,-h,w,h);c.restore();
  }
  function face(c,id,x,y,size){
    const [sx,sy,sw]=[[114,30,120],[94,452,126],[128,934,146]][id];oval(c,x,y,size*.48,size*.48,['#ffc4e5','#87dcff','#ffda79'][id],'#ffffff',size*.06);
    c.save();c.beginPath();c.arc(x,y,size*.45,0,TAU);c.clip();c.drawImage(art.poses,sx,sy,sw,sw,x-size/2,y-size/2,size,size);c.restore();
  }
  const night=(c,w,h)=>{c.fillStyle=band(c,0,0,0,h,['#1b1460','#3a2391','#7a3fb5']);c.fillRect(0,0,w,h);for(let i=0;i<34;i++)sparkle(c,i*97.7%w,i*61.3%h,2+i%4*1.6,i%3?'#fff8d0':'#cfe8ff')};
  const tile=c=>{if(!boxes.tegel)return;const [x,y,w,h]=boxes.tegel;c.drawImage(art.glijbaan,x,y,w,h,0,0,500,452);for(const [x,y,r] of [[56,60,14],[448,120,12],[300,36,9]])sparkle(c,x,y,r,'#fffbd0')};
  function portrait(c,id){
    oval(c,240,286,214,214,band(c,0,72,0,500,['#1b1460','#4a2aa5','#b65fd0']),'white',11);c.save();c.clip();for(let i=0;i<22;i++)sparkle(c,40+i*83.3%400,80+i*47.9%330,3+i%3*2.4,i%2?'#fff8d0':'#cfe8ff');
    picture(c,'aarde',240,690,330);rainbow(c,240,640,250,.95);c.restore();picture(c,'voor'+id,240,532,440);for(const [x,y,r] of [[70,150,17],[414,136,20],[398,440,13]])sparkle(c,x,y,r,'#fff27a');
  }
  const prize=c=>{picture(c,'maan',318,150,130);picture(c,'voor'+chosen,176,298,276);for(const [x,y,r] of [[40,60,13],[250,40,11],[92,24,8],[352,214,11],[24,190,8]])sparkle(c,x,y,r,'#ffd83c')};
  // The page that explains the game: the rainbow slide seen from behind, winding down to the earth in the distance.
  function preview(c,t){
    const w=400,h=540,far=292;c.save();c.beginPath();c.roundRect(4,4,w-8,h-8,34);c.clip();night(c,w,h);picture(c,'maan',318,140,118);picture(c,'aarde',136,404,236);
    const n=26,row=u=>{const z=1+u**1.7*17,k=1/z,x=200-64*(1-k)+Math.sin(z*.62-t*1.1)*250*k*(1-k);return [x,far+(h+46-far)*k,k]};
    const at=(u,s)=>{const [x,y,k]=row(u);return [x+s*232*k,y-(s*s*74+Math.abs(s)**5*40)*k]},line=(s,back)=>{for(let j=0;j<=n;j++){const u=(back?n-j:j)/n;c.lineTo(...at(u,s))}};
    c.lineJoin='round';for(let i=0;i<7;i++){c.beginPath();line(i/3.5-1);line((i+1)/3.5-1,true);c.closePath();c.fillStyle=hues[i];c.fill()}
    // The cream lines and the rims grow thinner in the distance.
    for(let i=0;i<=7;i++){const s=i/3.5-1,edge=i%7?5:17;for(const [wide,color] of i%7?[[edge,'#fff8dc']]:[[edge+7,'#2a2355'],[edge,'#fff4d6']]){c.beginPath();for(const back of [false,true])for(let j=0;j<=n;j++){const u=(back?n-j:j)/n,[x,y]=at(u,s),k=row(u)[2]*wide/2;c.lineTo(x+(back?k:-k),y)}c.closePath();c.fillStyle=color;c.fill()}}
    const swing=Math.sin(t*1.5)*.42;for(let i=4;i--;){const u=.62*(1-(i/4+t*.22)%1)+.10,[x,y]=at(u,Math.sin(i*1.9+Math.floor(i/4+t*.22))*.3),k=row(u)[2];if(k<.62)star(c,x,y-34*k,104*k)}
    const [x,y]=at(.17,swing);picture(c,'achter'+chosen,x,y+38,184,{turn:swing*-.42});c.restore();for(const [x,y,r] of [[36,40,12],[362,300,11]])sparkle(c,x,y,r,'#fffbd0');
  }
  const stickers=[['glij0','Arwen op de eenhoornband','voor0'],['glij1','River op de dinoband','voor1'],['glij2','Bobbie op de donut','voor2'],['glijufo','Groene vriend','ufo'],['glijmaan','Blije maan','maan'],['glijsaturnus','Saturnus','saturnus'],['glijraket','Raket','raket'],['glijaarde','De aarde','aarde'],['glijeend','Badeend','badeend']]
    .map(([key,label,name])=>[key,label,c=>{const [,,w,h]=boxes[name]||[0,0,1,1],size=224*Math.min(1,h/w);picture(c,name,0,size/2,size)}]);
  const guide=touch=>['Glij van de ruimte naar de aarde!',touch?'Houd links of rechts vast om te sturen. Houd de roze knop vast om sneller te gaan.':'Stuur met ← en →. Sneller met ↑, remmen met ↓.','Poort groen? Dan ben je snel genoeg voor de sprong!'];

  /* ---- Buttons, keys and leaving -------------------------------------------------------------------------------------------------------- */
  document.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b||b.disabled)return;
    if(b.dataset.game==='13')load().catch(()=>{});else if(b.dataset.height)pick(+b.dataset.height);else if(b===el.higher)pick(Math.min(rides.length-1,at+1));
  });
  window.addEventListener('keydown',e=>{
    if(mode!==13||screenName!=='run'||e.ctrlKey||e.altKey||e.metaKey)return;const key=e.code;
    if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyA','KeyD','KeyS','KeyW','Space','Enter','NumpadEnter'].includes(key)){e.preventDefault();e.stopImmediatePropagation();held.add(key);if(!e.repeat)taps.add(key)}
  });
  // Back in the menu the memory goes back too.
  new MutationObserver(()=>{if(['games','cover','studio'].includes(app.dataset.screen))close()}).observe(app,{attributes:true,attributeFilter:['data-screen']});
  return {start,resize,update,draw,guide,list,lobby:'heights',hearts:false,preview,tile,portrait,prize,result,stickers,load,pick,close,words,distance,get state(){return a},get at(){return at},set at(k){at=k},set quick(q){quick=q}};
})();
