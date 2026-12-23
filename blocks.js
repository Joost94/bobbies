'use strict';
// Bobbies Blokkenwereld, the game itself: the buttons, what fingers do, the camera, saved worlds, walking around and photos.
const Blocks=(()=>{
  const W=BlockWorld,S=BlockScene,L=BlockLife,B=BlockHerd,K=BlockWalk,play=BlockSound.play,{N,H,TOP,LOW,kinds,id,cube,compass,at,spot,inside}=W;
  const {min,max,abs,round,hypot,sin,cos,PI,random}=Math,ease=(dt,v)=>1-Math.exp(-dt*v),mix=(a,b,t)=>a+(b-a)*t,KEY='blokkenwereld-',MOST=12;
  const version=(document.currentScript?.src.match(/v=[^&]+/)||[''])[0],app=$('app'),run_=$('run');

  /* ---- What is in the trays -------------------------------------------------------------------- */
  // Every item: key, name, and for trees which one.
  const trays={
    blokken:['gras','hout','baksteen','steen','glas','water','bloemen','snoep','regenboog','wolk','koek','ster','zand','sneeuw'],
    dingen:['deur','raam','dak','torendak','trap','glijbaan','boom0','boom1','boom2','boom3','lamp','hek','klimrek','trampoline','mand','vlag','tafel','stoel','taart'],
    verf:[1,2,3,4,5,6,7,8,9,10,11,12,13,0],
    dieren:L.order,
    graaf:['poot','grotepoot']
  };
  const names={boom0:'Appelboom',boom1:'Dennenboom',boom2:'Bloesemboom',boom3:'Palmboom',poot:'Eén blok weg',grotepoot:'Grote hap',tover:'Toverblok',
    verf:['Schoon','Rood','Oranje','Geel','Lichtgroen','Groen','Zeegroen','Blauw','Donkerblauw','Paars','Roze','Bruin','Wit','Zwart']};
  const nameOf=(tool,key)=>tool==='verf'?names.verf[key]:tool==='dieren'?L.species[key].label:names[key]||kinds[id[key]].label;
  const tabs=[['blokken','Blokken'],['dingen','Dingen'],['verf','Verven',0],['dieren','Dieren',1],['graaf','Graven',2]];
  // The colour of crumbs.
  const crumbs={gras:['#7bd043','#b98552'],aarde:['#a5683f','#8a5232'],rots:['#8a82b5'],hout:['#d99b5c','#b57740'],baksteen:['#e8694a','#f6dcc0'],steen:['#c9c5df','#958fb9'],glas:['#d8f6ff','#ffffff'],water:['#6fd0ff','#c9f1ff'],bloemen:['#4fae44','#ff77c2','#ffd23f'],snoep:['#ff5f9e','#ffffff'],regenboog:['#ff3f52','#ffd22e','#38a8ff','#a45cf5'],wolk:['#ffffff','#dcecff'],koek:['#c98a4a','#7a4a2c'],ster:['#ffe25a','#fff3a6'],zand:['#f5d58e','#e8bd6a'],sneeuw:['#ffffff','#d6ecff'],boom:['#55bb3e','#2a8a40','#ff93bd'],dak:['#ff7a57','#c23a34']};

  /* ---- State ------------------------------------------------------------------------------------ */
  let world=null,card=null,pending=null,tool='blokken',clock=0,dark=0,walking=false,dirty=false,saveIn=0,mark=null,markAt=-9,doneAt=-9,doneWith='',last=null,lastAt=0,falls=[],used={},found=new Set(),jumpNow=false,mouse=null,ghosts=[],plan=null,fail='',busy=null,party=0,told=0,intro=false,full=false,quiet=0,later=0;
  const pick={blokken:'gras',dingen:'deur',verf:1,dieren:'konijn',graaf:'poot'},keys=new Set();
  const cam={x:N/2,y:TOP+.6,z:N/2,yaw:.6,pitch:.62,far:24,cut:0},want={...cam};let base=24,insets=[0,0,0,0];
  const store={get(k){try{return localStorage.getItem(KEY+k)}catch{return null}},set(k,v){try{localStorage.setItem(KEY+k,v);return true}catch{return false}},drop(k){try{localStorage.removeItem(KEY+k)}catch{}}};
  const parse=(t,other)=>{try{return JSON.parse(t)??other}catch{return other}};

  /* ---- Files that are only needed here ------------------------------------------------------------ */
  const parts=['three.min.js','blocks-models.js'];
  function load(){
    if(busy)return busy;
    return busy=(async()=>{
      while(parts.length){
        const file=parts[0];if(file==='three.min.js'&&typeof THREE!=='undefined'||file==='blocks-models.js'&&typeof BlockModels!=='undefined'){parts.shift();continue}
        await new Promise((done,no)=>{const s=document.createElement('script');s.src=file+(version?'?'+version:'');s.onload=()=>{parts.shift();done()};s.onerror=()=>{s.remove();no(new Error('laden mislukt: '+file))};document.head.append(s)});
      }
    })().catch(e=>{busy=null;throw e});
  }

  /* ---- Buttons ------------------------------------------------------------------------------------ */
  const icon=n=>`<svg><use href="#${n}"/></svg>`;
  document.querySelector('svg.icons defs').insertAdjacentHTML('beforeend',`
    <symbol id="b-turn" viewBox="0 0 48 48"><path d="M40 25A16.500 16.500 0 1 1 33 11" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/><path d="M29 2L44 11L30 21Z"/></symbol>
    <symbol id="b-walk" viewBox="0 0 48 48"><path d="M8 7Q17 3 20 10L23 26Q34 27 41 32Q45 36 43 41H9Q6 41 6 38Z"/><path d="M6 36H43" stroke="#fff" stroke-width="3.500" fill="none" opacity=".75"/><path d="M22 19L29 17M23 25L30 22" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/></symbol>
    <symbol id="b-loep" viewBox="0 0 48 48"><circle cx="20" cy="20" r="13.500" fill="#ffffff55" stroke="currentColor" stroke-width="6"/><path d="M31 31L42 42" stroke="currentColor" stroke-width="8" stroke-linecap="round"/><path d="M14 17Q16 13 20 13" stroke="#fff" stroke-width="3.500" stroke-linecap="round" fill="none"/></symbol>
    <symbol id="b-photo" viewBox="0 0 48 48"><path d="M7 13H14L18 7H30L34 13H41Q45 13 45 17V37Q45 41 41 41H7Q3 41 3 37V17Q3 13 7 13Z"/><circle cx="24" cy="26" r="10" fill="#15509e" stroke="#fff" stroke-width="3.500"/><circle cx="21" cy="23" r="3" fill="#bfeaff"/><circle cx="38" cy="19" r="2.200" fill="#ffe14a"/></symbol>
    <symbol id="b-moon" viewBox="0 0 48 48"><path d="M31 5A20 20 0 1 0 43 34A17 17 0 0 1 31 5Z" fill="#ffe57a" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><path d="M39 6L41 11L46 13L41 15L39 20L37 15L32 13L37 11Z" fill="#fff"/></symbol>
    <symbol id="b-sun" viewBox="0 0 48 48"><path d="M24 1L28 9L36 5L36 14L45 14L40 22L48 26L40 30L44 38L35 37L34 46L27 40L21 47L18 39L9 42L11 33L2 31L9 25L3 18L12 17L11 8L19 11Z" fill="#fff"/><circle cx="24" cy="25" r="12" fill="#ffc21a"/></symbol>
    <symbol id="b-jump" viewBox="0 0 48 48"><path d="M24 4L43 24Q45 28 40 28H32V38Q32 41 29 41H19Q16 41 16 38V28H8Q3 28 5 24Z"/></symbol>
    <symbol id="b-build" viewBox="0 0 48 48"><path d="M24 3L44 13V34L24 45L4 34V13Z" fill="#e8694a" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><path d="M24 3L44 13L24 24L4 13Z" fill="#8fe04a" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><path d="M24 24V45" stroke="#fff" stroke-width="3"/></symbol>
    <symbol id="b-book" viewBox="0 0 48 48"><path d="M5 9Q15 4 24 10Q33 4 43 9V39Q33 35 24 41Q15 35 5 39Z" fill="#8a4df0" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><path d="M24 10V41" stroke="#fff" stroke-width="2.500"/><path d="M33 13L35.500 19L41 20L36.500 24L38 30L33 26.500L28 30L29.500 24L26 20L31 19Z" fill="#ffe14a"/><path d="M10 17L18 16M10 24L18 23M10 31L17 30" stroke="#e5d4ff" stroke-width="2.500" stroke-linecap="round"/></symbol>
    <symbol id="b-tick" viewBox="0 0 48 48"><path d="M7 26L19 38L42 11" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></symbol>
    <symbol id="b-cross" viewBox="0 0 48 48"><path d="M11 11L37 37M37 11L11 37" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round"/></symbol>`);
  run_.insertAdjacentHTML('beforeend',`<div id="build">
    <div class="b-past"><button class="round" data-b="undo" aria-label="Terug" title="Terug">${icon('back')}</button><button class="round" data-b="redo" aria-label="Toch wel" title="Toch wel"><svg class="flip"><use href="#back"/></svg></button></div>
    <div class="b-tabs" role="group" aria-label="Wat ga je doen?">${tabs.map(([k,n])=>`<button data-tab="${k}" aria-pressed="false" aria-label="${n}" title="${n}"><canvas width="112" height="112"></canvas><span>${n}</span></button>`).join('')}</div>
    <div class="b-tray"><button class="b-more less" data-b="less" aria-label="Vorige" hidden>${icon('left')}</button><div class="b-items"></div><button class="b-more" data-b="more" aria-label="Meer" hidden><svg class="flip"><use href="#left"/></svg></button></div>
    <div class="b-side"><button class="round b-go" data-b="walk" aria-label="Rondlopen" title="Rondlopen">${icon('b-walk')}</button><button class="round" data-b="loep" aria-label="Dichterbij" title="Dichterbij">${icon('b-loep')}</button><button class="round" data-b="photo" aria-label="Foto maken" title="Foto maken">${icon('b-photo')}</button><button class="round" data-b="night" aria-label="Nacht" title="Nacht">${icon('b-moon')}</button><button class="round" data-b="book" aria-label="Toverboek" title="Toverboek">${icon('b-book')}</button></div>
    <button class="round b-left" data-b="left" aria-label="Eiland naar links draaien" title="Draai het eiland"><svg class="flip"><use href="#b-turn"/></svg></button><button class="round b-right" data-b="right" aria-label="Eiland naar rechts draaien" title="Draai het eiland">${icon('b-turn')}</button>
    <button class="round b-jump" data-b="jump" aria-label="Springen" title="Springen">${icon('b-jump')}</button>
    <button class="b-spin" data-b="spin" aria-label="Omdraaien" title="Omdraaien" hidden>${icon('b-turn')}</button>
    <p class="b-note" role="status"></p>
    <div class="b-wait" hidden><i></i><i></i><i></i></div>
    <div class="b-flash"></div>
    <canvas class="b-tow" width="128" height="128" hidden></canvas>
    <div class="b-photo" hidden><div class="b-print"><img alt="Jouw foto"><div><button class="secondary" data-b="keep">${icon('save')}Bewaren</button><button class="main" data-b="seen">${icon('b-tick')}Klaar</button></div></div></div>
    <div class="b-book" hidden><div class="paper"><h2>Toverboek</h2><div class="b-spells"></div><button class="main" data-b="shut">${icon('b-tick')}Klaar</button></div></div>
  </div>`);
  run_.insertAdjacentHTML('beforebegin',`<section class="screen" id="lands" aria-label="Kies een eiland" hidden><h2>Kies een eiland</h2><div class="b-shelf"><div class="b-row" id="b-mine"></div><h3>Maak het af!</h3><div class="b-row" id="b-plans"></div></div><p class="b-sorry" role="status"></p></section>`);
  app.querySelector('#world').insertAdjacentHTML('afterend','<canvas id="blocks" role="img" aria-label="Bobbies Blokkenwereld"></canvas>');
  const hud=$('build'),q=s=>hud.querySelector(s),items=q('.b-items'),tray=q('.b-tray'),noteBox=q('.b-note'),button=n=>q(`[data-b="${n}"]`);
  function note(text,time=3.2,hello=false){noteBox.textContent=text;noteBox.classList.toggle('on',!!text);told=text?time:0;intro=hello}

  function drawTabs(){
    hud.querySelectorAll('[data-tab]').forEach((b,i)=>{
      const c=b.querySelector('canvas').getContext('2d'),[key,,who]=tabs[i];c.clearRect(0,0,112,112);
      if(who===undefined)picture(c,key==='blokken'?pick.blokken:pick.dingen,56,56,112);
      else{face(c,who,56,56,108)}
    });
  }
  // One little picture of an item.
  function picture(c,key,x,y,size){BlockArt.icon(c,key,x,y,size)}
  function choose(next){
    tool=next;hud.dataset.tool=next;hud.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tab===next)));
    const list=[...(next==='blokken'&&plan&&!plan.done?['tover']:[]),...trays[next]];if(!list.includes(pick[next])){pick[next]=list[0];drawTabs()}
    items.innerHTML=list.map(k=>`<button data-item="${k}" aria-pressed="${k===pick[next]}" aria-label="${nameOf(next,k)}" title="${nameOf(next,k)}">${next==='verf'?`<i style="--ink:${W.paints[k]||'#fff'}"></i>`:'<canvas width="128" height="128"></canvas>'}</button>`).join('');
    items.querySelectorAll('canvas').forEach((el,i)=>picture(el.getContext('2d'),list[i],64,64,128));
    items.scrollLeft=0;requestAnimationFrame(ends);const on=items.querySelector('[aria-pressed=true]');on?.scrollIntoView({block:'nearest',inline:'nearest'});ghosts=[];
  }
  function select(key){
    if(tool==='verf')key=+key;pick[tool]=key;items.querySelectorAll('[data-item]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.item===String(key))));
    drawTabs();
    if(tool==='dieren')play('voice',key);
  }
  const ends=()=>{const more=items.scrollWidth-items.clientWidth>8;button('less').hidden=!more||items.scrollLeft<8;button('more').hidden=!more||items.scrollLeft>items.scrollWidth-items.clientWidth-8;tray.classList.toggle('fit',!more)};
  items.addEventListener('scroll',ends,{passive:true});
  items.addEventListener('wheel',e=>{if(items.scrollWidth>items.clientWidth&&abs(e.deltaY)>abs(e.deltaX)){items.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false});
  hud.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b||!world||screenName!=='run')return;
    if(b.dataset.tab){choose(b.dataset.tab);const who=tabs.find(t=>t[0]===b.dataset.tab)[2];if(who!==undefined){const h=B.heroes[who];h.act='wave';h.actAt=B.now;h.actFor=1.2;h.face=true;h.joy=.6;if(who===2){h.bark=1;Sound.fx('bark')}}return}
    if(b.dataset.item!==undefined)return select(b.dataset.item);
    const act={undo:()=>history(1),redo:()=>history(0),less:()=>items.scrollBy({left:-items.clientWidth*.8,behavior:'smooth'}),more:()=>items.scrollBy({left:items.clientWidth*.8,behavior:'smooth'}),
      left:()=>swing(-1),right:()=>swing(1),walk:()=>walk(!walking),loep:zoom,photo:shoot,night:()=>night(!world.night),book:()=>book(true),shut:()=>book(false),spin,jump(){},keep,seen:()=>{q('.b-photo').hidden=true}}[b.dataset.b];
    act?.();
  });
  button('jump').addEventListener('pointerdown',e=>{e.preventDefault();jumpNow=true;Sound.init()});

  /* ---- Camera -------------------------------------------------------------------------------------- */
  function measure(){
    // How far away the island must be for blocks that a small finger can hit.
    const w=app.clientWidth,h=app.clientHeight,size=min(54,max(33,min(w,h*1.5)/19));base=h/(.5735*size);
    const box=app.getBoundingClientRect(),t=tray.getBoundingClientRect();insets=walking||!t.height?[0,0]:[0,-(box.bottom-t.top)/2];
  }
  const swing=way=>{want.yaw+=way*PI/4;quiet=2.5;play('turn')};
  function zoom(){
    // Three steps: the whole island, normal and close by.
    const steps=[whole().far,base,base*.55],now=steps.reduce((a,s,i)=>abs(want.far-s)<abs(want.far-steps[a])?i:a,0);want.far=steps[(now+1)%3];if(now===1&&mark)Object.assign(want,{x:mark.x,y:mark.y,z:mark.z});if(now===2)Object.assign(want,whole());play('turn');
  }
  // A view of everything, from the grass up to the highest block.
  function whole(){
    let top=TOP;for(let i=world.kind.length;i--;)if(world.kind[i]){top=spot(i)[1]+1;break}
    if(plan)for(const i of plan.todo.keys())top=max(top,spot(i)[1]+1);
    const high=max(0,top-TOP),free=1+insets[1]*2/S.gl.h;return {x:N/2,y:TOP+high*.42,z:N/2,far:max(base*1.25,(8.5+high*.84)/(.5735*free*.88),14/(.5735*S.gl.w/S.gl.h))};
  }
  // How many lights of an example can a finger reach in this view?
  function lights(view){
    S.aim(view,insets);let n=0;const {w,h}=S.gl;
    for(const i of plan.now){const [x,y,z]=spot(i),[a,b,ok]=S.onScreen(x+.5,y+.5,z+.5);if(ok&&a>w*.11&&a<w*.89&&b>h*.13&&b<h+insets[1]*2-12&&S.hit(a,b,{ghosts:plan.now})?.ghost)n++}
    place();return n;
  }
  // Goes to the lights, and round the island if they are on the other side.
  function toLights(){
    const cells=[...plan.now].map(spot);later=0;if(!cells.length)return;const c=[0,1,2].map(k=>cells.reduce((s,q)=>s+q[k],0)/cells.length+.5),r=cells.reduce((m,q)=>max(m,hypot(q[0]+.5-c[0],q[2]+.5-c[2])),0);
    const view={x:c[0],y:c[1],z:c[2],pitch:clamp(want.pitch,.5,.8),far:clamp((2*r+6)/(.5735*min(1,S.gl.w/S.gl.h)*.72),base*.85,base*1.5)};let best=null;
    for(const k of [0,1,-1,2,-2,3,-3,4]){const v={...view,yaw:want.yaw+k*PI/4},s=lights(v)/cells.length-abs(k)*.045;if(!best||s>best[0]+1e-6)best=[s,v]}
    Object.assign(want,best[1]);
  }
  function limit(){
    want.pitch=clamp(want.pitch,walking?.10:.16,1.42);want.far=clamp(want.far,walking?4.5:base*.30,base*(walking?1:3));want.x=clamp(want.x,2,N-2);want.z=clamp(want.z,2,N-2);want.y=clamp(want.y,TOP-3,H-2);
  }
  // The camera follows the work: only when something changes near the edge of the picture does it move along.
  function follow(p){
    const [x,y]=S.onScreen(p.x,p.y,p.z),w=S.gl.w,h=S.gl.h+insets[1]*2,u=x/w*2-1,v=y/h*2-1,over=max(0,max(abs(u),abs(v))-.52);if(!over)return;
    const k=min(.85,over*1.7);want.x=mix(want.x,p.x,k);want.z=mix(want.z,p.z,k);want.y=mix(want.y,p.y,k*.8);
  }
  const occluded=h=>{const [x,y,ok]=S.onScreen(h.x,h.y+1,h.z);if(!ok)return false;const c=S.gl.camera.position,b=S.hit(x,y,{water:false});return !!b&&b.t<hypot(h.x-c.x,h.y+1-c.y,h.z-c.z)-.9};
  function camera(dt){
    quiet=max(0,quiet-dt);
    if(walking){
      const h=B.heroes[chosen],tall=chosen===2?.6:1.15;want.x=h.x;want.z=h.z;want.y=h.y+tall;
      if(h.speed>.5&&!quiet&&!hands.size){let d=(h.yaw-want.yaw)%TAU;if(d>PI)d-=TAU;if(d<-PI)d+=TAU;if(abs(d)<2.5)want.yaw+=d*ease(dt,.95)}
      cam.cut=mix(cam.cut,occluded(h)?1:0,ease(dt,7));
    }else cam.cut=mix(cam.cut,0,ease(dt,9));
    limit();const k=ease(dt,walking?6:9);for(const a of ['x','z','yaw','pitch','far'])cam[a]+=(want[a]-cam[a])*k;cam.y+=(want.y-cam.y)*ease(dt,walking?4:7);
  }
  function place(){
    // The picture moves up a little, so the tray does not cover the middle.
    S.aim(cam,insets);const u=S.gl.uniforms.cut;
    if(cam.cut>.02){const h=B.heroes[chosen],p=S.V(h.x,h.y+(chosen===2?.5:.95),h.z).applyMatrix4(S.gl.camera.matrixWorldInverse);u.value=[p.x,p.y,p.z,1.25*cam.cut]}else u.value=[0,0,-1,0];
  }
  // From which side the player looks, as a turn.
  const look=()=>{const x=-sin(cam.yaw),z=-cos(cam.yaw);return compass.reduce((a,[u,v],i)=>u*x+v*z>compass[a][0]*x+compass[a][1]*z?i:a,0)};

  /* ---- What a finger would do here ------------------------------------------------------------------ */
  const variantOf=key=>/^boom\d$/.test(key)?+key[4]:0,kindOf=key=>/^boom\d$/.test(key)?id.boom:id[key];
  // row: the finger is busy with a row, so animals and treasure do not count.
  function target(px,py,row){
    const todo=plan&&!plan.done?plan.now:null,hit=S.hit(px,py,{ghosts:tool==='blokken'||tool==='dingen'?todo:null,skip:cam.cut>.02?through:null}),ago=B.now-doneAt,being=row?null:B.touch(px,py,hit,ago<1.2&&tool===doneWith&&tool!=='verf'&&tool!=='dieren'?2:ago<2.5?1:0);
    if(being)return {being,hit};if(!hit)return null;
    const [x,y,z]=hit.cell,k=hit.kind;
    if(!hit.ghost&&!row&&kinds[k]?.found&&tool!=='graaf'&&tool!=='verf')return {open:hit,cells:[hit.cell],color:'#fff27a',big:true};
    if(tool==='blokken'||tool==='dingen'){
      const key=pick[tool];let list;
      if(key==='tover'){const i=hit.ghost?hit.i:nearest(px,py);if(i===undefined)return null;const c=plan.todo.get(i);return {put:c.whole?[...c.whole]:[[...spot(i),c.k,c.r||0,c.t||0]],key:kinds[c.k].key,cells:[spot(i)],color:'#fff27a'}}
      if(hit.ghost&&cube[kindOf(key)]||hit.ghost&&key==='water')list=[[x,y,z,kindOf(key),0]];
      else if(key==='water'&&hit.side[1]===1&&y<TOP&&cube[k]&&k!==3)list=[[x,y,z,8,0]];
      else list=W.landing(world,kindOf(key),hit,look(),variantOf(key));
      if(!list||!list.length)return {no:true,cells:[[x+hit.side[0],y+hit.side[1],z+hit.side[2]]],color:'#ff6a6a'};
      if(key==='water'&&k===8&&list[0][1]===y&&list[0][0]===x)return null;
      return {put:list,key,cells:list,color:'#ffffff',lane:lane(hit,list[0],hit.ghost?1:-1)};
    }
    if(hit.ghost)return null;
    if(tool==='verf'){const cells=world.whole(hit.i);if(k===3)return {no:true,cells:[hit.cell],color:'#ff6a6a'};return {paint:cells,kind:k,cells:cells.map(spot),color:W.paints[pick.verf]||'#ffffff',big:true}}
    if(tool==='graaf'){
      if(k===3)return {no:true,cells:[hit.cell],color:'#ff6a6a',big:true};
      return {...bite(hit.cell,hit.side),lane:lane(hit,hit.cell)};
    }
    if(tool==='dieren'){
      const c=[x+hit.side[0],y+hit.side[1],z+hit.side[2]];if(!inside(...c)||cube[world.get(...c)]||K.ground(world,c[0]+.5,c[2]+.5,c[1]+.3,B.bodies[pick.dieren],.4)<=0)return {no:true,cells:[c],color:'#ff6a6a'};
      return {live:c,cells:[c],color:'#9dff8a'};
    }
    return null;
  }
  // What a paw takes away: one block, or a big bite of 27.
  function bite([x,y,z],side){
    let cells=world.whole(at(x,y,z));
    if(pick.graaf==='grotepoot'){const all=new Set(cells);for(let b=-1;b<2;b++)for(let c=-1;c<2;c++)for(let a=-1;a<2;a++){const u=x+a,v=y+b-(side[1]===1?1:0),w=z+c;if(inside(u,v,w)&&world.get(u,v,w)&&world.get(u,v,w)!==3)for(const i of world.whole(at(u,v,w)))all.add(i)}cells=[...all]}
    return {dig:cells,cells:cells.length>12?[[x,y,z]]:cells.map(spot),color:'#ffb04a',big:true};
  }
  // A row stays in one layer: that of the first cell. The finger slides over the flat side that it touched first, so blocks never pile up towards the player.
  function lane(hit,c,axis=-1){
    if(axis<0)axis=max(0,hit.side.findIndex(Boolean));
    return {axis,value:c[axis],high:hit.point[axis],side:hit.side,into:c.every((v,k)=>v===hit.cell[k])&&!hit.ghost,last:c.join()};
  }
  function along(px,py,l){
    const {o,d}=S.ray(px,py),t=(l.high-o[l.axis])/(d[l.axis]||1e-9);if(t<=0||t>200)return null;
    const c=[0,1,2].map(k=>k===l.axis?l.value:Math.floor(o[k]+d[k]*t)),name=c.join();if(!inside(...c)||name===l.last)return null;l.last=name;
    const old=world.get(...c);if(tool==='graaf')return old&&old!==3?bite(c,l.side):null;
    const key=pick[tool],k=kindOf(key),light=cube[k]||k===8||k===33;let list;
    if(l.into&&k===8)list=cube[old]&&old!==3?[[...c,8,0]]:null;
    else if(!l.into&&(old||!light&&l.axis===1&&!world.get(c[0],c[1]-1,c[2])))return null;
    else list=W.landing(world,k,{cell:l.into?c:c.map((v,q)=>v-l.side[q]),side:l.side},look(),variantOf(key));
    return list?.length?{put:list,key,cells:list,color:'#ffffff'}:null;
  }
  const through=(k,i)=>{
    // Blocks that are cut away for the camera cannot be tapped either.
    const c=S.gl.uniforms.cut.value,p=S.V(...spot(i).map(v=>v+.5)).applyMatrix4(S.gl.camera.matrixWorldInverse),d=c[0]*c[0]+c[1]*c[1]+c[2]*c[2],t=(p.x*c[0]+p.y*c[1]+p.z*c[2])/d;
    return t<.93&&hypot(p.x-c[0]*t,p.y-c[1]*t,p.z-c[2]*t)<c[3]*(.55+.45*t);
  };
  // The unfinished block of an example that is closest to the finger.
  function nearest(px,py){let best,d=90;for(const i of plan.now){const [x,y,z]=spot(i),[a,b,ok]=S.onScreen(x+.5,y+.5,z+.5),e=hypot(a-px,b-py);if(ok&&e<d){d=e;best=i}}return best}

  /* ---- Doing it --------------------------------------------------------------------------------------- */
  const middle=c=>({x:c[0]+.5,y:c[1]+.5,z:c[2]+.5});
  function act(t,sweep){
    if(!t)return false;
    if(t.being)return meet(t.being);
    if(t.open)return open(t.open);
    if(t.no){play('no');ghosts=t.cells.map(c=>[...c,t.color,.97]);return false}
    const c=t.cells[0],p=middle(c);let done=false;
    if(t.put)done=put(t,sweep);else if(t.paint)done=paint(t,sweep);else if(t.dig)done=dig(t,sweep);else if(t.live)done=bring(t);
    if(done){mark=p;markAt=doneAt=B.now;doneWith=tool;B.focus=p;if(!walking)follow(p);button('undo').classList.remove('hint')}
    return done;
  }
  // Everything after a change: draw it, look what it does, and save it in a moment.
  function after(cells,fresh,back){
    S.change(cells,fresh);falls=S.pour();B.survey();touched();if(plan)check();BlockMagic.check(world,back?[]:cells,falls);
  }
  const merge=()=>{const s=world.past.pop(),old=world.past[world.past.length-1];if(old&&!old.beast){old.push(...s);if(s.born)(old.born||(old.born=[])).push(...s.born)}else world.past.push(s)};
  const touched=()=>{dirty=true;saveIn=1.4;buttons()};
  const wonders={found:(key,p)=>discover(key,p),known:null,
    // What magic changes belongs to the step that caused it.
    merge(cells,b){merge();if(b){const s=world.past[world.past.length-1];(s.born||(s.born=[])).push(b)}S.change(cells,true);falls=S.pour();B.survey();touched()},
    redraw(cells){S.change(cells,true);B.survey();dirty=true;saveIn=1.4}};
  const help=(who,p,what,time,more)=>B.send(who,p,what,time,more);
  function put(t,sweep){
    const cells=world.step(()=>{for(const [x,y,z,k,r,c] of t.put)world.set(at(x,y,z),k,c||0,r)});if(!cells.length)return false;if(sweep)merge();
    const k=t.put[0][3],p=middle(t.put[0]);after(cells,true);if(kinds[k].key==='regenboog')play('note',noteOf(t.put[0]));play('put',kinds[k].key);
    for(const c of t.put.slice(0,3))S.burst([c[0]+.5,c[1]+.15,c[2]+.5],kinds[k].key==='water'?5:4,{form:kinds[k].key==='water'?4:7,color:kinds[k].key==='water'?'#9fe2ff':'#ffffff',size:.24,life:.45,power:1.5,up:.5,wide:.8,alpha:.8,fall:kinds[k].key==='water'?6:0});
    last=t.put.length<=2&&kinds[k].turns?{i:at(...t.put[0]),k}:null;lastAt=B.now;
    help(chosen,p,chosen===2?'dig':'build',1.3);
    if(kinds[k].key==='taart')cheer(p);
    first('build');return true;
  }
  const noteOf=([x,y,z])=>x+z+(y-TOP)*2+100;
  function paint(t,sweep){
    const color=pick.verf,k=t.kind;let cells;
    if(k===39||k===40){
      // Paint on a tree makes it another tree.
      const root=t.paint[0],v=(world.turn[root]+1)&3;cells=world.step(()=>{for(const i of t.paint)world.set(i,world.kind[i],0,v)});
    }else cells=world.step(()=>{for(const i of t.paint)world.set(i,world.kind[i],color,world.turn[i])});
    const p=middle(spot(t.paint[0]));
    if(!cells.length){if(!sweep){play('paint');sprinkle(p,color)}return !sweep}
    if(sweep)merge();after(cells);play('paint');sprinkle(p,color);help(0,p,'paint',1.8,{dye:color});first('paint');return true;
  }
  const sprinkle=(p,color)=>S.burst([p.x,p.y,p.z],9,{form:4,color:W.paints[color]||'#c9f1ff',size:.2,life:.6,power:2.4,wide:1,fall:5});
  function dig(t,sweep){
    const kindsGone=new Map(),start=t.dig[0],p=middle(spot(start)),was=world.kind[start],find=t.dig.length<=3&&!sweep?treasure(start,was):0;
    for(const i of t.dig)kindsGone.set(kinds[world.kind[i]].key,spot(i));
    const cells=world.step(()=>{for(const i of t.dig)world.set(i,0);sink(t.dig);if(find)world.set(start,find)});if(!cells.length)return false;if(sweep)merge();
    after(cells);play('dig',kinds[was].key);if(find&&!found.has('lost'+start))after([start],true);
    for(const [key,c] of kindsGone){const list=crumbs[key==='boomtop'?'boom':key]||crumbs.hout;S.burst([c[0]+.5,c[1]+.5,c[2]+.5],10,{form:key==='boom'||key==='boomtop'?5:7,colors:list,size:.22,life:.7,power:2.6,fall:8,wide:.7})}
    help(2,p,'dig',1.4);if(find){play('pop');note(find===id.ei?'Een dino-ei! Tik er maar op.':'Een schatkist! Tik er maar op.',5)}
    first('dig');return true;
  }
  // What stands on something that is dug away comes down with it.
  const stands=new Set(['deur','torendak','hek','lamp','boom','vlag','mand','trampoline','ei','tafel','stoel','taart','schat'].map(k=>id[k]));
  function sink(list){
    for(const i of [...list].sort((a,b)=>b-a)){
      const [x,y,z]=spot(i),up=inside(x,y+1,z)?at(x,y+1,z):-1;if(up<0||!stands.has(world.kind[up])||world.kind[i])continue;
      const group=world.whole(up).map(j=>[j,world.kind[j],world.tint[j],world.turn[j]]);let d=0;while(y-d>=LOW&&!world.get(x,y-d,z)&&d<H)d++;
      for(const [j] of group)world.set(j,0);if(y-d<LOW-1)continue;for(const [j,k,t,r] of group)world.set(j-N*N*d,k,t,r);
    }
  }
  // Some of the earth hides an egg or a chest. The place depends on the island, so it is no use to dig in one spot twice.
  function treasure(i,was){
    if(was!==id.aarde)return 0;const s=Math.imul(i+1,2654435761)^Math.imul(world.seed+7,1597334677),r=((s^s>>>15)>>>0)%1000/1000;
    if(used[i])return 0;if(r<.085){used[i]=1;return id.ei}if(r<.15){used[i]=1;return id.schat}return 0;
  }
  function bring(t){
    if(world.beasts.length>=24){play('no');note('Het eiland is vol met dieren!');return false}
    const [x,y,z]=t.live,h=K.ground(world,x+.5,z+.5,y+.3,B.bodies[pick.dieren],.4),b=B.enter(pick.dieren,x+.5,h>0?h:y,z+.5,{yaw:cam.yaw+PI+(random()-.5)});
    b.home=[b.x,b.y,b.z];world.past.push({beast:b,add:true});world.future.length=0;touched();play('pop');play('voice',b.kind);S.burst([b.x,b.y+.3,b.z],8,{form:1,color:'#fff27a',size:.26,life:.7,power:2.2});help(1,middle(t.live),'reach',1.6);first('beast');return true;
  }
  // Somebody was tapped.
  function meet(b){
    if(b.id!==undefined){
      b.act='wave';b.actAt=B.now;b.actFor=1.5;b.joy=1.1;b.face=true;b.sit=0;b.napping=false;b.wait=2;if(!walking)b.away=B.now+1.7;hearts(b,3);if(b.id===2){b.bark=1;Sound.fx('bark')}else{Sound.voice?.(b.id);play('lift')}
      if(!walking&&b.id===chosen)button('walk').classList.add('hint');return false;
    }
    if(tool==='graaf'&&!walking){b.home=[b.x,b.y,b.z];B.leave(b);world.past.push({beast:b,add:false});world.future.length=0;touched();return true}
    if(tool==='verf'&&!walking){
      const from=b.tint||0,to=pick.verf,p={x:b.x,y:b.y+B.sizeOf(b).high*.6,z:b.z};if(from!==to){b.tint=to;world.past.push({beast:b,from,to});world.future.length=0;touched()}
      play('paint');sprinkle(p,to);B.glad(b);help(0,p,'paint',1.8,{dye:to});return true;
    }
    B.glad(b);play('voice',b.kind);hearts(b,4);if(walking){const h=B.heroes[chosen];h.rests=null;B.walkTo(h,{x:b.x+(h.x-b.x)*.3,y:b.y,z:b.z+(h.z-b.z)*.3})}
    return false;
  }
  const hearts=(b,n)=>S.burst([b.x,b.y+B.sizeOf(b).high+.2,b.z],n,{form:2,colors:['#ff5f8f','#ff9dbd'],size:.34,life:1.1,power:.8,up:1.4,fall:-1});
  function open(hit){
    const i=hit.i,p=middle(hit.cell);
    if(hit.kind===id.ei){
      const cells=world.step(()=>world.set(i,0));after(cells);play('hatch');S.burst([p.x,p.y,p.z],16,{form:7,colors:['#f3f7ff','#7fc7a5','#ffffff'],size:.24,life:.8,power:3,fall:9});
      const b=B.enter(['langnek','trike','rex','stego'][random()*4|0],p.x,p.y-.5,p.z,{size:.62});b.joy=2;world.past[world.past.length-1].born=[b];setTimeout(()=>world&&play('voice',b.kind),900);BlockMagic.found('ei',p);return true;
    }
    if(hit.kind===id.schat){const c=S.gl.pieces.get(i);if(c)c.held=B.now+4;play('chest');S.burst([p.x,p.y+.3,p.z],26,{form:1,colors:['#ffd22e','#fff6b0','#ff9ec9','#8fe3ff'],size:.3,life:1.3,power:3.2,up:1.5,fall:5});BlockMagic.found('schat',p);return true}
    return false;
  }
  function cheer(p,time=2.2){for(const h of B.heroes){B.send(h.id,p,null,1.4);h.party=B.now+3;h.joy=time}S.burst([p.x,p.y+.6,p.z],24,{form:1,colors:hues,size:.28,life:1.4,power:3.6,up:1.6,fall:5})}
  function history(back){
    const from=back?world.past:world.future,to=back?world.future:world.past,s=from[from.length-1];if(!s){play('no');return}
    const away=b=>{const i=world.beasts.indexOf(b);if(i>=0){b.home=[b.x,b.y,b.z];world.beasts.splice(i,1)}S.burst([b.x,b.y+.4,b.z],8,{form:7,color:'#ffffff',size:.3,life:.5,power:1.4})};
    if(s.beast){from.pop();to.push(s);if('to' in s)s.beast.tint=back?s.from:s.to;else if(s.add===!!back)away(s.beast);else B.comeBack(s.beast);touched()}
    else{const cells=back?world.undo():world.redo();for(const b of s.born||[])back?away(b):B.comeBack(b);after(cells,true,true)}
    last=null;play(back?'undo':'redo');
  }
  function buttons(){button('undo').disabled=!world.past.length;button('redo').disabled=!world.future.length}
  function spin(){
    if(!last||world.kind[last.i]!==last.k){last=null;return}
    const group=world.whole(last.i),r=(world.turn[last.i]+1)&3,cells=world.step(()=>{for(const i of group)world.set(i,world.kind[i],world.tint[i],r)});merge();after(cells);lastAt=B.now;play('turn');
  }
  // A few words the first time.
  function first(what){if(intro)note('');if(used[what]||told>0)return;used[what]=1;if(what==='build')note('Houd vast en veeg voor een hele rij.',4.5)}

  /* ---- Day and night ------------------------------------------------------------------------------------ */
  function night(on){world.night=on;dirty=true;saveIn=2;sunButton();play(on?'evening':'morning')}
  function sunButton(){const b=button('night'),on=world.night;b.querySelector('use').setAttribute('href',on?'#b-sun':'#b-moon');b.title=on?'Dag':'Nacht';b.setAttribute('aria-label',b.title)}

  /* ---- Fingers and mouse ---------------------------------------------------------------------------------- */
  const hands=new Map();let stroke=null,pinch=null;
  const at_=e=>{const r=$('blocks').getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]},free=e=>mode===11&&screenName==='run'&&world&&S.gl&&!e.target.closest('button,.b-tray,.b-photo,.b-book');
  run_.addEventListener('pointerdown',e=>{
    if(!free(e))return;e.preventDefault();Sound.init();const [x,y]=at_(e);run_.setPointerCapture(e.pointerId);
    hands.set(e.pointerId,{x,y,x0:x,y0:y,t:performance.now(),moved:e.button>0,held:false,button:e.button,touch:e.pointerType!=='mouse'});mouse=null;ghosts=[];
    if(hands.size>1)letGo();else if(!walking&&tool!=='verf')hands.get(e.pointerId).who=target(x,y)?.being;
    if(hands.size===2){const [a,b]=[...hands.values()];pinch={d:hypot(a.x-b.x,a.y-b.y),a:Math.atan2(b.y-a.y,b.x-a.x),x:(a.x+b.x)/2,y:(a.y+b.y)/2};stroke=null;for(const h of hands.values())h.moved=true;if(walking)B.heroes[chosen].way=[]}
    else if(walking&&!e.button)step(x,y);
  });
  run_.addEventListener('pointermove',e=>{
    if(mode!==11||screenName!=='run'||!world||!S.gl)return;const h=hands.get(e.pointerId),[x,y]=at_(e);
    if(!h){mouse=e.pointerType==='mouse'&&free(e)?[x,y]:null;if(!mouse)ghosts=[];return}
    const dx=x-h.x,dy=y-h.y;h.x=x;h.y=y;
    if(pinch&&hands.size>=2){
      const [a,b]=[...hands.values()],d=hypot(a.x-b.x,a.y-b.y),an=Math.atan2(b.y-a.y,b.x-a.x),mx=(a.x+b.x)/2,my=(a.y+b.y)/2;let turn=an-pinch.a;if(turn>PI)turn-=TAU;if(turn<-PI)turn+=TAU;
      want.far*=clamp(pinch.d/max(20,d),.7,1.4);want.yaw+=turn;if(walking){want.yaw-=(mx-pinch.x)*.004;want.pitch+=(my-pinch.y)*.004}else pan(mx-pinch.x,my-pinch.y);quiet=3;limit();cam.far=want.far;pinch={d,a:an,x:mx,y:my};return;
    }
    if(!h.moved&&!h.held&&hypot(x-h.x0,y-h.y0)>(h.touch?14:5)&&!walking){h.moved=true;if(h.who&&hands.size===1)lift(h)}
    if(h.lift)return;
    if(h.moved&&(!walking||h.button)){want.yaw-=dx/S.gl.w*PI*(S.gl.w>S.gl.h?1.25:.9);want.pitch+=dy/S.gl.h*2;limit();cam.yaw=mix(cam.yaw,want.yaw,.5);quiet=3}
    else if(h.held&&stroke&&!walking){const steps=min(8,Math.ceil(hypot(dx,dy)/14))||1;for(let k=1;k<=steps;k++)sweep(x-dx*(1-k/steps),y-dy*(1-k/steps))}
  });
  function pan(dx,dy){const k=cam.far*.5735/S.gl.h,c=cos(cam.yaw),s=sin(cam.yaw),f=k/max(.45,sin(cam.pitch));want.x-=(dx*c*k+dy*s*f);want.z-=(-dx*s*k+dy*c*f);cam.x=want.x;cam.z=want.z}
  function release(e){
    const h=hands.get(e.pointerId);if(!h)return;if(h.lift)drop(h);hands.delete(e.pointerId);if(hands.size<2)pinch=null;
    if(e.type==='pointerup'&&!h.moved&&!h.held&&world&&screenName==='run'&&!walking&&!h.button)act(target(h.x,h.y));
    if(!hands.size)stroke=null;if(h.touch)ghosts=[];
  }
  for(const type of ['pointerup','pointercancel','lostpointercapture'])run_.addEventListener(type,release);
  run_.addEventListener('wheel',e=>{if(!free(e))return;e.preventDefault();want.far*=Math.exp(clamp(e.deltaY,-120,120)*.0016);quiet=2;limit()},{passive:false});
  /* An animal or a hero can be picked up and put down somewhere else. It hangs just above the place under the finger. */
  const bodyOf=b=>b.id===undefined?B.bodies[b.kind]:B.who[b.id];
  function lift(h){const b=h.lift=h.who;h.moved=true;h.from=[b.x,b.y,b.z];b.held=true;ghosts=[];play('pop');if(b.id===2){b.bark=1;Sound.fx('bark')}else if(b.id===undefined)play('voice',b.kind);navigator.vibrate?.(12)}
  function carry(h){
    const b=h.lift,wide=bodyOf(b).wide+.12,hit=S.hit(h.x,h.y);let p;
    if(hit)p=[hit.point[0]+hit.side[0]*wide,hit.point[1],hit.point[2]+hit.side[2]*wide];
    else{const {o,d}=S.ray(h.x,h.y),t=(TOP+1-o[1])/(d[1]||-1e-9);if(t<=0||t>120)return;p=[o[0]+d[0]*t,TOP+1,o[2]+d[2]*t]}
    const k=.38;b.x+=(clamp(p[0],.3,N-.3)-b.x)*k;b.z+=(clamp(p[2],.3,N-.3)-b.z)*k;b.y+=(p[1]+.75-b.y)*k;
  }
  function drop(h){
    const b=h.lift,body=bodyOf(b);h.lift=null;h.who=null;b.held=false;b.vy=0;b.floor=false;
    // Beside the island there is nothing to stand on: back to where it came from.
    if(K.ground(world,b.x,b.z,b.y+.3,body,.4)<=0)[b.x,b.y,b.z]=h.from;else if(!K.fits(world,b.x,b.z,b.y,body))b.y=K.lift(world,b.x,b.z,b.y,body);
    b.home=[b.x,b.y,b.z];b.wait=1.2;b.born=b.id===undefined?-9:b.born;play('hop');dirty=true;saveIn=1.4;
  }
  function letGo(){for(const h of hands.values())if(h.lift)drop(h)}
  // A block, a colour or an animal can also be pulled out of the tray, straight to its place.
  let tow=null;const cargo=q('.b-tow');
  items.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-item]');if(b&&!e.button&&world&&!walking)tow={id:e.pointerId,item:b.dataset.item,box:b,on:false}});
  window.addEventListener('pointermove',e=>{
    if(!tow||e.pointerId!==tow.id||!world||!S.gl)return;const [x,y]=at_(e),top=tray.getBoundingClientRect().top-app.getBoundingClientRect().top;
    if(!tow.on){
      if(y>top-6)return;tow.on=true;if(String(pick[tool])!==tow.item)select(tow.item);
      const c=cargo.getContext('2d');c.clearRect(0,0,128,128);if(tool==='verf'){c.fillStyle=W.paints[+tow.item]||'#dff5ff';c.strokeStyle='#fff';c.lineWidth=9;c.beginPath();c.arc(64,64,42,0,TAU);c.fill();c.stroke()}else picture(c,tow.item,64,64,124);cargo.hidden=false;
    }
    tow.x=x;tow.y=y;tow.free=y<top;cargo.style.transform=`translate(${x}px,${y}px) translate(-50%,-122%)`;mouse=null;ghosts=tow.free?shape(target(x,y,true)):[];
  });
  for(const type of ['pointerup','pointercancel'])window.addEventListener(type,e=>{if(!tow||e.pointerId!==tow.id)return;const t=tow;tow=null;cargo.hidden=true;if(!t.on)return;ghosts=[];if(type==='pointerup'&&t.free&&world&&S.gl&&screenName==='run')act(target(t.x,t.y,tool!=='verf'))});
  // A finger that stays down starts a row: the same thing again and again, in one layer.
  function holding(){
    for(const h of hands.values()){
      if(h.lift){carry(h);continue}
      if(walking){if(!h.button&&!pinch&&performance.now()-(h.asked||0)>220&&hypot(h.x-(h.ax??-99),h.y-(h.ay??-99))>14)step(h.x,h.y,h);continue}
      if(h.moved||h.held||hands.size>1)continue;const long=performance.now()-h.t;
      if(long>70)ghosts=shape(target(h.x,h.y));
      if(long>340&&h.who){lift(h);continue}
      if(long>340){h.held=true;const t=target(h.x,h.y);if(!t||t.being||t.open||t.live){if(t&&!t.live)act(t);else if(t)act(t);h.moved=true;continue}
        const first=act(t);stroke={lane:t.lane||null,n:first?1:0,tool};ghosts=[];navigator.vibrate?.(12)}
    }
  }
  function sweep(x,y){
    const t=stroke.lane?along(x,y,stroke.lane):target(x,y,true);if(!t||t.no||t.being||t.open)return;
    if(t.paint&&t.paint.every(i=>world.tint[i]===pick.verf))return;if(t.paint&&(t.kind===39||t.kind===40))return;
    if(act(t,stroke.n>0))stroke.n++;
  }
  const shape=t=>!t||t.being?[]:t.cells.map(c=>[...c,t.color,t.big?1.05:.97]);

  /* ---- Walking around ----------------------------------------------------------------------------------------- */
  function walk(on){
    walking=on;hud.classList.toggle('walking',on);B.led=on?chosen:-1;button('walk').classList.remove('hint');const b=button('walk');b.querySelector('use').setAttribute('href',on?'#b-build':'#b-walk');b.title=on?'Bouwen':'Rondlopen';b.setAttribute('aria-label',b.title);
    ghosts=[];last=null;keys.clear();measure();const h=B.heroes[chosen];
    if(on){want.far=S.gl.w>S.gl.h?9.5:13.5;want.pitch=.40;want.yaw=h.yaw;let d=(want.yaw-cam.yaw)%TAU;if(d>PI)d-=TAU;if(d<-PI)d+=TAU;want.yaw=cam.yaw+d;h.joy=.9;play('lift');note(navigator.maxTouchPoints>0?'Tik waar je heen wilt.':'Loop met de pijltjes. Spring met de spatiebalk.',4)}
    else{want.far=base;want.pitch=.62;h.rests=null;play('lift');note('')}
  }
  // Walks to where the finger is, and does something with what is there.
  function step(px,py,h){
    if(h){h.asked=performance.now();h.ax=px;h.ay=py}
    const hit=S.hit(px,py,{water:true,skip:cam.cut>.02?through:null}),being=h?null:B.touch(px,py,hit),me=B.heroes[chosen];
    if(being){if(being!==me)meet(being);else{me.act='wave';me.actAt=B.now;me.joy=.8;if(chosen===2)Sound.fx('bark')}return}
    if(!hit)return;const [x,y,z]=hit.cell,k=hit.kind;me.rests=null;me.sit=0;me.goal=null;
    if(!h&&kinds[k]?.found){open(hit)}
    let p;if([31,30,42,43,47,48,8,41].includes(k))p={x:x+.5,y:k===31?y-1:y+.2,z:z+.5};
    else if(hit.side[1]===1){const n=S.V(...hit.point);p={x:clamp(n.x,x+.15,x+.85),y:y+1,z:clamp(n.z,z+.15,z+.85)}}
    else p={x:x+.5+hit.side[0],y:hit.point[1],z:z+.5+hit.side[2]};
    if(k===49)p={x:x+.5,y,z:z+.5};
    B.walkTo(me,p);if(!me.way.length&&hypot(p.x-me.x,p.z-me.z)<1.2)arrive(me,k,[x,y,z]);else me.goal={k,c:[x,y,z]};
    S.spark({p:[hit.point[0],hit.point[1]+.06,hit.point[2]],form:6,size:.55,color:'#ffffff',life:.45,grow:.9,alpha:.9});
  }
  function arrive(b,k,c){
    if(k===48){b.rests={sit:true};b.x=c[0]+.5;b.z=c[2]+.5;b.y=c[1]+.48;b.yaw=S.yawOf(world.turn[at(...c)]);play('hop')}
    else if(k===42){if(b.id===2)b.rests={lie:true};else b.rests={sit:true}}
    else if(k===49){b.act='reach';b.actAt=B.now;b.joy=1.6;play('munch');play('done');S.burst([c[0]+.5,c[1]+1,c[2]+.5],22,{form:1,colors:hues,size:.28,life:1.3,power:3,up:1.6,fall:5});BlockMagic.found('taart',middle(c))}
    else if(k===11){play('note',noteOf(c))}
  }
  // The steps of the hero: notes on rainbow blocks, splashes in the water, soft ticks on the ground.
  let foot=0,stepped='';
  function steps(){
    const h=B.heroes[chosen];if(h.goal&&!h.way.length){const g=h.goal;h.goal=null;if(hypot(g.c[0]+.5-h.x,g.c[2]+.5-h.z)<1.7)arrive(h,g.k,g.c)}
    if(!h.floor)return;const x=Math.floor(h.x),y=Math.floor(h.y-.05),z=Math.floor(h.z),k=world.get(x,y,z),key=x+','+y+','+z;
    if(key!==stepped){stepped=key;if(k===11){play('note',noteOf([x,y,z]));S.burst([x+.5,y+1.1,z+.5],3,{form:3,colors:hues,size:.34,life:1,power:.9,up:1.6,fall:-.5})}}
    const f=Math.floor(h.phase/PI);if(f!==foot&&h.speed>.5){foot=f;if(h.wet)play('splash');else play('step')}
  }

  /* ---- Keys ---------------------------------------------------------------------------------------------------- */
  // This listener comes before the one of the menus, so the arrows can walk and the space bar can jump.
  const moves={ArrowUp:[0,1],KeyW:[0,1],ArrowDown:[0,-1],KeyS:[0,-1],ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0]};
  let cursor=null;
  window.addEventListener('keydown',e=>{
    if(typeof mode==='undefined'||mode!==11||screenName!=='run'||!world||e.target instanceof HTMLInputElement)return;
    const key=e.code,own=()=>{e.preventDefault();e.stopImmediatePropagation()};
    if(!q('.b-photo').hidden||!q('.b-book').hidden){if(['Escape','Enter','Space'].includes(key)){own();q('.b-photo').hidden=q('.b-book').hidden=true}return}
    if((e.ctrlKey||e.metaKey)&&(key==='KeyZ'||key==='KeyY')){own();history(key==='KeyZ'&&!e.shiftKey?1:0);return}
    if(e.ctrlKey||e.altKey||e.metaKey)return;
    if(walking){
      if(moves[key]){own();keys.add(key);return}
      if(key==='Space'){own();if(!e.repeat)jumpNow=true;return}
      if(key==='Enter'||key==='NumpadEnter'){own();if(!e.repeat)walk(false);return}
    }else{
      if(moves[key]){own();const c=cursor||(cursor=[S.gl.w/2,(S.gl.h+insets[1]*2)/2]);const d=min(S.gl.w,S.gl.h)*.05;c[0]=clamp(c[0]+moves[key][0]*d,20,S.gl.w-20);c[1]=clamp(c[1]-moves[key][1]*d,20,S.gl.h-20);mouse=c;return}
      if(key==='Space'||key==='Enter'||key==='NumpadEnter'){own();if(document.activeElement?.matches?.('#build button:focus-visible')&&!cursor){document.activeElement.click();return}if(!e.repeat){const c=mouse||(cursor=[S.gl.w/2,(S.gl.h+insets[1]*2)/2]);mouse=c;act(target(...c))}return}
      if(/^Digit[1-5]$/.test(key)){own();choose(tabs[+key[5]-1][0]);play('turn');return}
      if(key==='Tab'){cursor=null;return}
      if(key==='BracketLeft'||key==='BracketRight'||key==='Comma'||key==='Period'){own();const l=[...items.children],i=l.findIndex(b=>b.getAttribute('aria-pressed')==='true'),b=l[(i+(key==='BracketLeft'||key==='Comma'?-1:1)+l.length)%l.length];select(b.dataset.item);b.scrollIntoView({block:'nearest',inline:'nearest'});return}
      if(key==='KeyR'){own();spin();return}
    }
    if(e.repeat)return;
    const act2={KeyQ:()=>swing(-1),KeyE:()=>swing(1),KeyN:()=>night(!world.night),KeyF:shoot,KeyL:()=>walk(!walking),KeyZ:zoom,Equal:()=>{want.far*=.8;limit()},NumpadAdd:()=>{want.far*=.8;limit()},Minus:()=>{want.far*=1.25;limit()},NumpadSubtract:()=>{want.far*=1.25;limit()}}[key];
    if(act2){own();act2()}
  });
  window.addEventListener('keyup',e=>keys.delete(e.code));
  function stick(){
    if(!keys.size)return null;let x=0,y=0;for(const k of keys){x+=moves[k][0];y+=moves[k][1]}const l=hypot(x,y);if(!l)return null;x/=l;y/=l;
    const s=sin(cam.yaw),c=cos(cam.yaw);return [x*c-y*s,-x*s-y*c];
  }

  /* ---- Photo ------------------------------------------------------------------------------------------------------ */
  let shot=null;
  function shoot(){
    for(const h of B.heroes){h.joy=1.2;h.face=true;if(h.id<2){h.act='wave';h.actAt=B.now;h.actFor=1.6}}
    play('photo');q('.b-flash').classList.remove('on');void q('.b-flash').offsetWidth;q('.b-flash').classList.add('on');ghosts=[];
    setTimeout(()=>{
      if(!world||!S.gl)return;const wide=S.gl.w>S.gl.h,w=wide?1600:1200,h=wide?1200:1600,view={...cam,y:cam.y-(walking?0:1.1),far:cam.far*(wide?.92:1)},img=S.picture(w,h,view,null),pad=round(w*.045),foot=round(w*.115),out=document.createElement('canvas');out.width=w+2*pad;out.height=h+pad+foot;
      const c=out.getContext('2d');c.fillStyle='#fffdf4';c.fillRect(0,0,out.width,out.height);c.drawImage(img,pad,pad);c.strokeStyle='#e4d7bd';c.lineWidth=3;c.strokeRect(pad,pad,w,h);
      const text=out.width-2*pad-foot*4.35;label(c,'Bobbies Blokkenwereld',pad+foot*2.7+text/2,h+pad+foot*.52,min(foot*.46,text/13.2),'#e0457f');for(const i of [0,1,2])BlockArt.stamp(c,i,pad+foot*(.45+i*.82),h+pad+foot*.5,foot*.74);for(const [k,color] of [[0,'#ffcf3a'],[1,'#ff8fc0'],[2,'#6fd0ff']])sparkle(c,out.width-pad-foot*(.4+k*.6),h+pad+foot*.5,foot*(.26-k*.03),color);
      place();S.render();shot=out;q('.b-print img').src=out.toDataURL('image/jpeg',.88);q('.b-photo').hidden=false;
    },260);
  }
  function keep(){
    if(!shot)return;shot.toBlob(blob=>{if(!blob)return;const a=document.createElement('a');a.download='Mijn-blokkenwereld.png';a.href=URL.createObjectURL(blob);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)});
  }

  /* ---- Magic book --------------------------------------------------------------------------------------------------- */
  function book(on){
    q('.b-book').hidden=!on;button('book').classList.remove('hint');if(!on)return;play('lift');note('');
    q('.b-spells').innerHTML=BlockMagic.list.map(s=>`<button class="b-spell${found.has(s.key)?' on':''}" data-spell="${s.key}"><canvas width="240" height="150"></canvas><span></span></button>`).join('');
    for(const el of q('.b-spells').children)page(el);
  }
  // A secret that is tapped shows what you need for it.
  function page(el,hint){
    const s=BlockMagic.list.find(o=>o.key===el.dataset.spell),known=found.has(s.key);el.classList.toggle('hint',!!hint&&!known);
    BlockArt.spell(el.firstChild.getContext('2d'),s,known,hint);el.lastChild.textContent=known?s.label:hint?s.how:'?';el.setAttribute('aria-label',known?s.label:hint?s.how:'Nog een geheim');
  }
  q('.b-spells').addEventListener('click',e=>{const el=e.target.closest('[data-spell]');if(!el)return;if(found.has(el.dataset.spell)){play('note',100+4*[...q('.b-spells').children].indexOf(el));return}play('lift');page(el,!el.classList.contains('hint'))});
  function discover(key,p){
    const s=BlockMagic.list.find(o=>o.key===key);if(!s||found.has(key))return;found.add(key);store.set('toverboek',JSON.stringify([...found]));
    play('wonder');note('Toverij! '+s.label,4.5);button('book').classList.add('hint');for(let r=0;r<3;r++)S.spark({p:[p.x,p.y,p.z],form:6,size:1.1+r*.7,color:['#fff27a','#ff9dd0','#9fe2ff'][r],life:.8+r*.2,grow:1.6});S.burst([p.x,p.y+.4,p.z],28,{form:1,colors:hues,size:.34,life:1.5,power:4,up:1.4,fall:4});for(const h of B.heroes)h.joy=max(h.joy,1.4);
  }

  /* ---- Examples to finish --------------------------------------------------------------------------------------------- */
  // plan.all: everything the example leaves open. plan.todo: what is still missing. plan.now: the part of it in the lowest layer, which is shown.
  function check(){
    let low=99;plan.todo=new Map(plan.done?[]:[...plan.all].filter(([i])=>!world.kind[i]));for(const i of plan.todo.keys())low=min(low,spot(i)[1]);
    plan.now=new Set([...plan.todo.keys()].filter(i=>spot(i)[1]===low));
    // The camera goes along to the next layer, or to the other side when no light is left on this side.
    if(plan.low!==undefined&&plan.todo.size&&!later&&(plan.low!==low||!lights(want)))later=B.now+.45;plan.low=low;
    if(!plan.todo.size&&!plan.done){plan.done=true;party=B.now+7;play('done');note('Klaar! Wat mooi gemaakt!',6);Object.assign(want,whole());for(const h of B.heroes)h.joy=5;Sound.voice?.(chosen);if(tool==='blokken')choose('blokken')}
  }
  function startPlan(p,ready){
    const todo=new Map(),put=(x,y,z,key,o={})=>{const k=kindOf(key),r=o.r??variantOf(key),t=o.t||0;if(o.todo&&!ready){if(o.todo!=='hidden')todo.set(at(x,y,z),{k,r,t,whole:o.whole})}else{world.set(at(x,y,z),k,t,r);if(k===id.deur&&o.todo)world.set(at(x,y+1,z),id.deurtop,t,r)}};
    p.build(put,world);world.past.length=world.future.length=0;return {key:p.key,all:todo,todo,now:new Set(),done:false};
  }

  /* ---- Keeping worlds ------------------------------------------------------------------------------------------------- */
  const list_=()=>parse(store.get('werelden'),[]).filter(w=>w&&w.id);
  function save(thumb){
    if(!world||!card||!S.gl)return;dirty=false;saveIn=0;
    const data={v:1,soil:world.soil,seed:world.seed,night:world.night,data:W.pack(world),beasts:world.beasts.map(b=>[b.kind,...[b.x,b.y,b.z,b.yaw,b.size].map(v=>round(v*100)/100),b.tint||0]),used:Object.keys(used).filter(k=>k>=0).map(Number),cam:[cam.yaw,cam.pitch].map(v=>round(v*100)/100),plan:plan?{key:plan.key,done:plan.done}:null};
    const all=list_(),old=all.find(w=>w.id===card.id),entry={id:card.id,soil:world.soil,plan:plan&&!plan.done?plan.key:undefined,time:Date.now()};
    if(!old&&!world.touched&&!world.past.length&&!world.beasts.length)return;world.touched=true;
    let ok=store.set(card.id,JSON.stringify(data));if(thumb&&ok)ok=store.set(card.id+'-foto',thumbnail())||ok;
    if(ok)ok=store.set('werelden',JSON.stringify([entry,...all.filter(w=>w.id!==card.id)]));if(!ok&&!full){full=true;note('Bewaren lukt niet. Gooi een oud eiland weg.',6)}else if(ok)full=false;
  }
  function thumbnail(){
    const url=S.picture(360,252,{x:N/2,y:TOP+.4+max(0,((B.spots.top?.[1]||TOP)-TOP)*.32),z:N/2,yaw:cam.yaw,pitch:.52,far:33+max(0,(B.spots.top?.[1]||TOP)-TOP-4)*1.1},'image/jpeg',.74);place();S.render();return url;
  }
  function make(p){
    // p: {id} for a saved island, {soil} for a new one, {plan} for an example.
    world=W.create();used={};plan=null;party=later=0;mark=null;last=null;const old=p.id&&parse(store.get(p.id),null);
    if(old&&old.data){
      W.unpack(world,old.data,old.seed,W.id[old.soil]?old.soil:'gras');world.night=!!old.night;world.touched=true;for(const i of old.used||[])used[i]=1;card={id:p.id};
      world.beasts=(old.beasts||[]).filter(b=>L.species[b[0]]).slice(0,30).map(([kind,x,y,z,yaw,size,tint])=>L.animal(kind,x,y,z,{yaw,size:size||1,tint:W.paints[tint]?tint:0,vy:0,floor:true,goal:null,friend:0}));
      if(old.plan){const e=BlockPlans.find(b=>b.key===old.plan.key);if(e&&!old.plan.done){const copy=world,t=W.create();world=t;t.ground(old.seed,old.soil);plan=startPlan(e);world=copy}else plan={key:old.plan.key,all:new Map(),todo:new Map(),now:new Set(),done:true}}
      if(old.cam){cam.yaw=want.yaw=old.cam[0]||.6;cam.pitch=want.pitch=clamp(old.cam[1]||.62,.3,1.1)}
    }else{
      const e=p.plan&&BlockPlans.find(b=>b.key===p.plan);world.ground(1+(random()*900|0),e?.soil||p.soil||'gras');if(e)plan=startPlan(e);card={id:'w'+Date.now().toString(36)};cam.yaw=want.yaw=e?.yaw??.6;cam.pitch=want.pitch=.62;
    }
    for(const k of ['build','paint','dig','beast'])if(store.get('tips'))used[k]=1;store.set('tips','1');
  }
  function begin(){
    measure();S.show(world);falls=S.pour();S.night=dark=world.night?1:0;L.open(world);B.open(world,hear);BlockMagic.open(world,wonders);
    Object.assign(want,{x:N/2,y:TOP+.6,z:N/2,far:base});if(plan){check();Object.assign(want,whole())}Object.assign(cam,want,{far:want.far*1.5,cut:0});later=plan&&!plan.done?B.now+2.6:0;
    walking=false;hud.classList.remove('walking');B.led=-1;button('walk').querySelector('use').setAttribute('href','#b-walk');choose(plan&&!plan.done?'blokken':tool);if(plan&&!plan.done){pick.blokken='tover';choose('blokken')}
    drawTabs();buttons();sunButton();q('.b-photo').hidden=q('.b-book').hidden=true;letGo();hands.clear();stroke=pinch=null;ghosts=[];keys.clear();
    if(plan&&!plan.done)note('Tik op de lichtjes en maak het af!',6);else if(!world.touched)note('Tik op het gras en bouw maar!',6,true);else note('');
  }
  function start(){
    // Comes back here from the choice of islands with something in `pending`, or from another game with nothing.
    if(world&&!pending&&S.gl)return resize();
    const p=pending||(list_()[0]?{id:list_()[0].id}:{soil:'gras'});pending=null;world=null;q('.b-wait').hidden=false;note('');
    load().then(async()=>{
      if(mode!==11||!['run','rest'].includes(screenName))return;
      CircuitClose();if(!S.open($('blocks'))){fail='Dit spelletje werkt hier niet: er is geen 3D.';note(fail,99);return}
      resize();make(p);begin();await L.ready;S.gl&&(S.gl.shade=true);
    }).catch(e=>{console.error(e);note('Laden lukt niet. Probeer het nog eens.',99)}).finally(()=>{q('.b-wait').hidden=true});
  }
  // Two big worlds at once is too much for a small tablet.
  function CircuitClose(){for(const other of [typeof CircuitWorld==='undefined'?null:CircuitWorld,typeof CityWorld==='undefined'?null:CityWorld])try{other?.close?.()}catch(e){console.warn(e)}}

  /* ---- Choosing an island --------------------------------------------------------------------------------------------------- */
  const soils=[['gras','Gras'],['zand','Strand'],['sneeuw','Sneeuw'],['koek','Koek']];
  function list(){
    const all=list_(),mine=$('b-mine'),plans=$('b-plans');load().catch(()=>{});
    mine.innerHTML=`<div class="b-new" role="group" aria-label="Nieuw eiland"><b>${'Nieuw'}</b><div>${soils.map(([k,n])=>`<button data-soil="${k}" aria-label="Nieuw eiland: ${n}" title="${n}"><canvas width="150" height="120"></canvas></button>`).join('')}</div></div>`+
      all.map((w,i)=>`<div class="b-land"><button data-world="${w.id}" aria-label="Eiland ${i+1}"><img alt="" src="${store.get(w.id+'-foto')||''}"></button><button class="b-bin" data-bin="${w.id}" aria-label="Eiland ${i+1} weggooien" title="Weggooien">${icon('bin')}</button></div>`).join('');
    mine.querySelectorAll('[data-soil] canvas').forEach((el,i)=>BlockArt.island(el.getContext('2d'),soils[i][0]));
    mine.querySelectorAll('img').forEach(el=>{if(!el.getAttribute('src'))el.remove()});
    if(!plans.children.length){plans.innerHTML=BlockPlans.map(p=>`<div class="b-land"><button data-plan="${p.key}" aria-label="${p.label}"><canvas width="360" height="252"></canvas><span>${p.label}</span></button></div>`).join('');plans.querySelectorAll('canvas').forEach((el,i)=>BlockArt.plan(el.getContext('2d'),BlockPlans[i].key))}
    mine.scrollLeft=0;sorry('');
  }
  const sorry=text=>{$('lands').querySelector('.b-sorry').textContent=text};
  $('lands').addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;const d=b.dataset;
    if(d.bin){const box=b.parentElement;box.insertAdjacentHTML('beforeend',`<div class="b-sure"><span>Weggooien?</span><button class="round b-yes" data-yes="${d.bin}" aria-label="Ja, weg ermee">${icon('bin')}</button><button class="round b-no" data-no aria-label="Nee, bewaren">${icon('back')}</button></div>`);return}
    if('no' in d)return b.closest('.b-sure').remove();
    if(d.yes){for(const k of [d.yes,d.yes+'-foto'])store.drop(k);store.set('werelden',JSON.stringify(list_().filter(w=>w.id!==d.yes)));if(card?.id===d.yes){world=null;card=null}list();return}
    if(d.world)pending={id:d.world};else if(d.soil||d.plan){if(list_().length>=MOST){sorry('Er passen er twaalf. Gooi eerst een oud eiland weg.');play('no');return}pending=d.soil?{soil:d.soil}:{plan:d.plan}}else return;
    world=null;go('run');
  });

  /* ---- Every moment ----------------------------------------------------------------------------------------------------------- */
  function hear(name,b,power){
    const p=[b.x,b.y,b.z];
    if(name==='zzz'){S.spark({p:[b.x,b.y+(b.id===undefined?B.sizeOf(b).high:.6)+.1,b.z],v:[.18,.45,0],form:8,size:.34,color:'#ffffff',life:1.9,alpha:.95,drag:.1});if(random()<.3)play('zzz')}
    else if(name==='firefly')S.spark({p,v:[(random()-.5)*.6,.15,(random()-.5)*.6],form:0,size:.22,color:'#ffe98a',life:3.2,drag:.05});
    else if(name==='munch'){play('munch');S.burst([b.x-sin(b.yaw)*1.1,b.y+1.6,b.z-cos(b.yaw)*1.1],2,{form:5,color:'#6cc644',size:.2,life:.8,power:.8,fall:3})}
    else if(name==='pet')hearts(b,2);
    else if(name==='bubble')play('bubble');
    else if(name==='splash'){S.burst([b.x,b.y+.25,b.z],9,{form:4,color:'#bfeaff',size:.22,life:.6,power:2.6,fall:9});if(b.id===B.led||random()<.2)play('splash')}
    else if(name==='chirp')play('chirp');
    else if(['door','shut','chest'].includes(name))play(name);
    else if(b.id!==undefined&&b.id===B.led){
      if(name==='bounce'){play('bounce');S.burst([b.x,b.y,b.z],5,{form:1,color:'#fff27a',size:.24,life:.5,power:2})}
      else if(name==='slide'){play('slide');}else if(name==='land'){play('land');S.burst(p,5,{form:7,color:'#ffffff',size:.28,life:.4,power:1.4,up:.3,alpha:.7})}else play(name);
    }else if(name==='bounce'&&random()<.3)play('bounce');
  }
  function update(dt){clock+=dt}
  let slow=0,frames=0,before=0;
  function pace(){
    // On a slow device the picture gets a little coarser, so it keeps moving smoothly.
    const t=performance.now(),d=t-before;before=t;if(d>200||d<=0)return;slow+=d;if(++frames<50)return;const mean=slow/frames;slow=frames=0;const g=S.gl;
    if(mean>27&&g.quality>.5){g.quality=max(.5,g.quality*.84);resize()}else if(mean<17.6&&g.quality<1&&!g.settled){g.quality=min(1,g.quality*1.06);g.settled=(g.tries=(g.tries||0)+1)>3;resize()}
  }
  function draw(){
    const dt=min(.05,clock);clock=0;if(!world||!S.gl)return;const live=screenName==='run'&&q('.b-photo').hidden&&q('.b-book').hidden;
    if(live&&dt){
      pace();holding();if(mouse&&!hands.size&&!walking)ghosts=shape(target(...mouse));
      B.update(dt,{dark:world.night,stick:walking?stick():null,jump:walking&&jumpNow,mark,markAt});jumpNow=false;if(walking)steps();
      BlockMagic.update(dt,world,S.gl.uniforms.time.value);
      if(later&&B.now>later&&!hands.size&&!walking){if(quiet>0)later=B.now+1;else if(plan&&!plan.done)toLights();else later=0}
      if(party>B.now&&!hands.size&&!quiet&&!walking)want.yaw+=dt*.2;camera(dt);
      if(plan&&!plan.done&&plan.now.size&&random()<dt*2.4){const c=spot([...plan.now][random()*plan.now.size|0]);S.spark({p:[c[0]+.2+random()*.6,c[1]+.6+random()*.5,c[2]+.2+random()*.6],v:[0,.7,0],form:1,size:.34,color:'#fff27a',life:1.1,spin:2,drag:.2})}
      if(told>0&&(told-=dt)<=0)note('');
      if(saveIn>0&&(saveIn-=dt)<=0&&dirty&&!hands.size)save();
      dark+=clamp((world.night?1:0)-dark,-dt/1.5,dt/1.5);S.night=dark;
      if(party>B.now&&random()<dt*2.6){const x=N/2+(random()-.5)*13,z=N/2+(random()-.5)*13,y=TOP+6+random()*5;S.burst([x,y,z],26,{form:1,colors:hues,size:.42,life:1.5,power:4.4,up:1,fall:3.4});play('pop')}
      const near_=falls.length?min(.055,.016+falls.length*.004):0;BlockSound.fall(near_);
    }
    place();
    if(live){for(const [x,y,z,color,size] of ghosts)S.ghost(x,y,z,color,size);if(plan&&!plan.done)for(const i of plan.now){const c=plan.todo.get(i),k=kinds[c.k].key,color=(c.t&&W.paints[c.t])||crumbs[k]?.[0]||'#ffe98a';for(const p of c.whole||[spot(i)])S.ghost(p[0],p[1],p[2],color,.96,1.7)}}
    if(last&&live&&!walking&&B.now-lastAt<6){const b=button('spin'),[x,y,z]=spot(last.i),[a,c]=S.onScreen(x+.5,y+(last.k===30?2.4:1.5),z+.5);b.hidden=false;b.style.transform=`translate(${round(a)}px,${round(c)}px) translate(-50%,-70%)`}else button('spin').hidden=true;
    B.draw(live?dt:0,world.night);S.frame(live?dt:0);
  }
  function resize(){
    if(!S.gl)return;const old=base;S.resize(max(1,app.clientWidth),max(1,app.clientHeight));measure();requestAnimationFrame(ends);
    // A tablet that is turned keeps blocks of the same size.
    if(old&&!walking&&abs(old-base)>.01){want.far*=base/old;cam.far*=base/old}limit();
  }
  // Leaving: keep the island with a new picture, and give the memory back in the menu.
  new MutationObserver(()=>{
    const s=app.dataset.screen;if(s!=='run'){BlockSound.fall(0);letGo();hands.clear();keys.clear();if(world&&card&&S.gl&&s==='rest'&&(dirty||world.past.length)&&!saved_){saved_=true;save(true)}}else saved_=false;
    if(['games','cover','studio'].includes(s)&&S.gl){if(dirty)save(true);S.close();world=null}
  }).observe(app,{attributes:true,attributeFilter:['data-screen']});
  let saved_=false;
  window.addEventListener('pagehide',()=>{if(dirty)save()});
  found=new Set(parse(store.get('toverboek'),[]));

  const guide=touch=>['Bouw wat je maar wilt!',touch?'Tik voor een blok. Veeg om te draaien. Houd vast voor een hele rij.':'Klik voor een blok. Sleep om te draaien. Houd vast voor een hele rij.','Arwen verft, River brengt dieren en Bobbie graaft. Zet eens water naast snoep!'];
  return {start,resize,update,draw,guide,list,lobby:'lands',hearts:false,buttons:false,scored:false,preview:(c,t)=>BlockArt.preview(c,t),tile:c=>BlockArt.tile(c),prize:c=>BlockArt.prize(c),portrait:(c,i)=>BlockArt.portrait(c,i),get stickers(){return BlockArt.stickers},result:()=>({points:0,detail:''}),
    test:{get world(){return world},get cam(){return cam},get want(){return want},get plan(){return plan},target,act,choose,select,walk,save,make:p=>{make(p);begin()},history,night,shoot,book,find:discover,get walking(){return walking},get tool(){return tool},get base(){return base},step}};
})();
