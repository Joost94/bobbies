'use strict';
// Politie en boefje, part 8. The game itself: rounds of five jobs, the camera, the words on the screen and the pictures for the menus.
// The 3D town is large, so its parts are fetched when a player picks this game.
const City=(()=>{
  const {sin,cos,min,max,abs,hypot,atan2,exp,PI,random,floor}=Math,mid=(v,a=0,b=1)=>max(a,min(b,v)),lerp=(a,b,k)=>a+(b-a)*k,ease=u=>(u=mid(u))*u*(3-2*u);
  const version=(document.currentScript?.src||'').split('?')[1]||'',KEY='stadshelden-v1',jobs=5;
  let M,D,W,C,V,a=null,town=null,drawn=0;

  // Every round starts at another moment of the day: day, snow, evening, night.
  const moments=[0,3,1,2];let saved={round:0,map:'amsterdam'};
  try{const v=JSON.parse(localStorage.getItem(KEY)||'{}');if(Number.isSafeInteger(v?.round)&&v.round>0)saved.round=v.round;if(v?.map==='weezenhof')saved.map=v.map}catch{}
  const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(saved))}catch{}};

  /* ---- Fetching the parts ------------------------------------------------------------------- */
  // The first three do not need each other, and another 3D game may have fetched them already. The others go in this order.
  const large={'three.min.js':()=>typeof THREE!=='undefined','circuit-models.js':()=>typeof CircuitModels!=='undefined','city-models.js':()=>typeof CityModels!=='undefined'};
  const small=['city-map.js','city-town.js','city-dog.js','city-world.js','city-props.js','city-crew.js','city-drive.js','city-sound.js'];
  // The second map is only fetched when somebody wants to go there.
  const more=['weezenhof-data.js','weezenhof-map.js','weezenhof-town.js','weezenhof-models.js','weezenhof-props.js','weezenhof-jobs.js','weezenhof-world.js'];
  let loading=null,going=null;
  const progress=()=>{const far=saved.map==='weezenhof',all=far?18:11,n=all-small.length-(far?more.length:0)-Object.values(large).filter(f=>!f()).length;$('townLoad').style.setProperty('--part',(100*n/all).toFixed(0)+'%')};
  const script=file=>new Promise((done,fail)=>{
    const s=document.createElement('script');s.src=file+(version?'?'+version:'');s.onload=()=>{progress();done()};s.onerror=()=>{s.remove();fail(new Error(file))};document.head.append(s);
  });
  function load(){
    return loading||=(async()=>{
      await Promise.all(Object.keys(large).filter(f=>!large[f]()).map(script));
      while(small.length){await script(small[0]);small.shift()}
      progress();M=CityMap;D=CityDrive;W=CityWorld;C=CityCrew;V=CitySound;
    })().catch(e=>{loading=null;throw e});
  }
  const loadMap=map=>map!=='weezenhof'?load():going||=(async()=>{await load();while(more.length){await script(more[0]);more.shift()}progress()})().catch(e=>{going=null;throw e});

  /* ---- Where to go ----------------------------------------------------------------------------- */
  // Two towns to choose from: the round one with its canals, and a real neighbourhood. "Nog eens" stays in the same one.
  const towns=[['amsterdam','Amsterdam'],['weezenhof','Weezenhof']];
  $('tracks').insertAdjacentHTML('afterend',`<section class="screen" id="towns" aria-label="Waar gaan we heen?" hidden><h2>Waar gaan we heen?</h2><div id="townCards">${towns.map(([id,name])=>`<button type="button" class="t-card" data-town="${id}"><i></i><canvas width="420" height="300"></canvas><span>${name}</span></button>`).join('')}</div>
   <p id="credits">Kaart van Weezenhof naar gegevens van ©&nbsp;OpenStreetMap contributors (openstreetmap.org/copyright), Overture Maps Foundation · ©&nbsp;Kadaster (3D&nbsp;Basisvoorziening), ©&nbsp;3DBAG by tudelft3d and 3DGI, ©&nbsp;Beeldmateriaal Nederland (luchtfoto 2026): alle drie CC&nbsp;BY&nbsp;4.0, bewerkt</p></section>`);
  // The way back to this choice, on the pause page and after a round.
  for(const page of ['rest','end'])$(page).querySelector('[data-go="heroes"]').insertAdjacentHTML('beforebegin','<button class="secondary touring" data-go="towns"><svg><use href="#left"/></svg>Kaarten</button>');
  function list(){
    for(const b of $('townCards').children){
      const c=b.querySelector('canvas').getContext('2d');c.clearRect(0,0,420,300);stands(c,'car'+chosen,210,292,chosen===2?238:262,false,chosen===2?84:140);
      b.classList.toggle('last',b.dataset.town===saved.map&&saved.round>0);
    }
    load().then(()=>loadMap('weezenhof')).catch(()=>{});
  }
  $('townCards').addEventListener('click',e=>{const b=e.target.closest('[data-town]');if(!b||screenName!=='towns')return;saved.map=b.dataset.town;keep();go('run')});

  /* ---- Starting a round ----------------------------------------------------------------------- */
  function start(){
    const me=a={hero:chosen,map:saved.map,phase:'load',points:0,stars:0,turns:0,saved:0,at:0,script:null,wait:null,shot:null,snap:true,animals:0,live:new Set(),view:{},trail:[],frames:[],siren:0,shake:0,pressed:false};
    wipe();pads();$('town').dataset.phase='load';$('townLoad').className='';$('townNote').textContent=a.map==='weezenhof'?'De wijk wordt wakker…':'De stad wordt wakker…';poster();hud();
    if(W?.scene&&W.gl.map===a.map&&town?.world===W.scene)return begin();
    progress();
    (async()=>{
      await loadMap(a.map);
      if(typeof CircuitWorld!=='undefined')CircuitWorld.close?.();
      if(!W.open($('city')))throw new Error('webgl');
      await Promise.all(W.gl.ready);
      // Let the picture show before the town is built.
      await new Promise(done=>requestAnimationFrame(()=>setTimeout(done,30)));
      if(a===me&&mode===10&&isField(screenName))begin();
    })().catch(e=>{
      console.error(e);if(a!==me)return;$('townLoad').className='sorry';
      $('townNote').textContent=e.message==='webgl'?'De 3D-stad werkt niet op dit apparaat. Probeer een andere browser.':'Het laden lukte niet. Probeer het nog eens.';
    });
  }
  function begin(){
    M.use(a.map);M.rider?.(a.hero);W.build();if(town?.world!==W.scene)town=cast();V.prepare(a.hero,M.stage.bell);
    a.phase=$('town').dataset.phase='scene';W.setTheme(moments[saved.round%4]);resize();
    for(const v of town.everyone)v.root.visible=false;for(const f of town.flames)f.root.visible=false;town.jet.drops.length=0;town.arc.material.opacity=0;
    a.v=town.heroes[a.hero]??=hire(C.hero(a.hero));a.v.root.visible=true;
    a.level=min(2,saved.round);a.order=mix(Object.keys(C.pets));
    // Everyone starts in front of the building where they work, or in a street with a lot of room around it.
    const {f,tent}=a.base=M.base(a.hero,saved.round);W.gl.props.place?.(tent||null);
    a.c=D.make(a.hero,f.x,f.z,D.look(-f.nz,f.nx));a.was=copy(a.c);a.script=round();a.wait=null;drawn=0;
  }
  const copy=c=>({x:c.x,y:c.y,z:c.z,turn:c.turn,pitch:c.pitch});
  const mix=list=>{const l=[...list];for(let i=l.length-1;i>0;i--){const j=floor(random()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l};
  // Everyone who can play a part. They are made when they are needed for the first time.
  function cast(){
    const world=W.scene,t={world,everyone:[],heroes:[],actors:{},puppets:[],jet:C.jet(world),signs:C.signs(world),arc:C.rainbow(),bikes:C.cyclists(world)};
    world.add(t.arc);t.flames=Array.from({length:9},()=>{const f=C.flame();f.root.visible=false;world.add(f.root);return f});
    t.puppets=Object.entries(W.gl.props.folk()).map(([name,rig])=>({name,move:C.poser(rig),t:random()*20}));return t;
  }
  function hire(v){town.world.add(v.root);town.everyone.push(v);return v}
  const actor=(kind,name,nr='')=>{const v=town.actors[kind+name+nr]??=hire(C[kind](name));if(v.root.parent!==town.world)town.world.add(v.root);v.root.visible=true;return v};
  const things=name=>{const o=town.actors['loot'+name]??=C.loot(name),g=o.children[0].geometry;if(!g.boundingBox)g.computeBoundingBox();o.low=-g.boundingBox.min.y;town.world.add(o);o.visible=true;return o};

  /* ---- Telling a story, step by step ------------------------------------------------------------ */
  // A job is a generator. It yields a function that says, at every step, whether the story may go on.
  const wait=(s,skip=false)=>dt=>(s-=dt)<=0||skip&&a.pressed&&(s-=9)<=0;
  function tell(dt){
    for(let n=0;n<20&&a.script&&(!a.wait||a.wait(dt));n++){const r=a.script.next();a.wait=r.value||null;if(r.done){a.script=null;return}dt=0}
  }
  // A round curtain closes, something changes, and it opens again.
  function* iris(change){
    const el=$('iris');if(!reduced){el.className='shut';yield wait(.30)}
    change();a.snap=true;yield wait(.05);el.className='';if(!reduced)yield wait(.12);
  }
  // Show where help is needed, then go back to the hero.
  function* news(shot,icon,text,sound){
    yield* iris(()=>{a.shot=shot;say(icon,text)});sound?.();
    yield wait(1.5);yield wait(1.1,true);yield* iris(()=>{a.shot=null});
  }
  function* round(){
    const {hero,base}=a,f=base.f;
    // Hello! From the happy face of the driver to the back of the car.
    a.cheer=true;a.siren=hero<2?2.2:0;say(['ster','ster','ster'][hero],['Arwen redt de dieren!','River blust het vuur!','Bobbie vangt boeven!'][hero]);
    const c=a.c,fx=-sin(c.turn),fz=-cos(c.turn),near=hero===2?3.0:4.6,tall=W.camera.aspect<1?1.25:1;let u=0;
    a.shot=()=>{const k=ease((u-.9)/1.9),w=lerp(.62,PI,k),r=lerp(near*tall,hero===2?4.7:7.4,k),q=[cos(w)*fx+sin(w)*f.nx,cos(w)*fz+sin(w)*f.nz];return {eye:[c.x+q[0]*r,lerp(hero===2?1.35:2.1,hero===2?2.4:3.7,k),c.z+q[1]*r],look:[c.x+fx*5*k,lerp(hero===2?.85:1.45,1.4,k),c.z+fz*5*k],fov:52}};
    if(hero===2)yield* later(.4,()=>{a.v.bark=1;V.bark()});
    yield dt=>{u+=dt;return u>2.9||a.pressed&&u>.7};
    a.cheer=false;a.shot=null;
    for(a.at=0;a.at<jobs;a.at++){hud();yield* [help,douse,chase][hero](a.at);a.saved++;hud()}
    yield* party();saved.round++;keep();go('end');
  }
  function* later(s,f){yield wait(s);f()}

  /* ---- Driving to a goal --------------------------------------------------------------------------- */
  function* ride(x,z,icon,text){
    D.aim(a.c,x,z);a.goal=[x,z];a.busy=0;a.here=false;a.way=a.c.path.length;trail();count(a.trail.length+1,a.c.turns.length);a.phase=$('town').dataset.phase='drive';say(icon,text);
    yield ()=>a.here;
    // Whoever is quick gets a little extra.
    if(a.busy<a.way/11+1.5)score(15,'Snel!');
    a.goal=null;a.trail=[];a.phase=$('town').dataset.phase='scene';hint(0);
  }
  // Every ride has a number of stars and turns that count for the points. Whoever wanders about still sees stars, but does not get more points.
  const count=(stars,turns)=>{a.stock=stars;a.bends=turns};
  // Stars along the way, now on the left and now on the right.
  function trail(){
    const p=a.c.path;a.trail=[];
    for(let i=9,n=0;i<p.length-7;i+=5,n++){const [x,z]=p[i],[u,v]=p[i+1],l=hypot(u-x,v-z)||1,s=sin(n*.9)*.85;a.trail.push({x:x-(v-z)/l*s,z:z+(u-x)/l*s,got:false})}
  }
  function pick(c){
    for(const s of a.trail)if(!s.got&&abs(s.x-c.x)<1.9&&abs(s.z-c.z)<1.9&&hypot(s.x-c.x,s.z-c.z)<1.9){
      s.got=true;if(a.stock-->0){a.stars++;a.points+=2}Sound.fx('star');W.burst([s.x,M.height(s.x,s.z)+.9,s.z],7,{colors:['#ffe14a','#fff7c0','#ffb21f'],speed:3.4,size:.42,life:.6,up:2,fall:6});hud();
    }
  }
  function drive(dt,left,right,brake,action){
    const {c}=a,k=c.k;a.busy+=dt;a.was=copy(c);a.siren=max(0,a.siren-dt);let hold=false;
    if(a.goal){const d=hypot(a.goal[0]-c.x,a.goal[1]-c.z);hold=d<c.speed*c.speed/(2*k.stop)+3.6;a.here=hold&&abs(c.speed)<.1}
    a.brake=brake||hold;if(action&&!c.rest&&!hold)hurry();
    D.step(c,{left,right,brake,hold,guide:mid((a.busy-(a.goal?a.way/8:9)-6)/16)},dt);
    for(const [what,x,z] of c.events){
      if(what==='turn'&&x){if(a.bends-->0){a.turns++;score(10,'+10')}}
      else if(what==='route')trail();
      else if(what==='bump'){Sound.fx('boing',a.hero);a.shake=.25;W.burst([x,c.y+.7,z],8,{colors:['#ffffff','#ffe14a','#ff8fb0'],speed:3.5,size:.42,life:.45,up:1})}
    }
    pick(c);
    const t=c.hint;hint(!hold&&t&&t.far<13?t.side:0);
    if(a.siren>.3&&a.hero<2)V.siren(a.hero);
    smoke(c,dt);
    if(a.hero<2)Sound.motor(.12+min(1.1,abs(c.speed)/16));
    else if(c.odo-(a.paw||0)>.62){a.paw=c.odo;a.foot=!a.foot;V.step(a.foot)}
  }
  // Siren and extra speed, or a bark and a sprint.
  function hurry(){
    const {c,hero}=a;c.boost=[2.4,2.4,1.3][hero];c.rest=[5,5,2.8][hero];
    if(hero<2){a.siren=2.9;Sound.fx('boost');return}
    a.v.bark=1;V.bark();W.burst([c.x-sin(c.turn)*1.1,c.y+1.2,c.z-cos(c.turn)*1.1],1,{colors:['#ffffff'],speed:0,size:2.6,life:.45,kind:W.RING,up:0,fall:0});
    const t=a.thief?.t;if(t&&hypot(t.x-c.x,t.z-c.z)<12){t.scare=1.1;a.thief.jump=.5;V.yelp()}
  }
  function smoke(c,dt){
    a.puff=(a.puff||0)-dt;if(a.puff>0||abs(c.speed)<4)return;
    const back=a.hero===2?.7:2.0,p=[c.x+sin(c.turn)*back,c.y+.2,c.z+cos(c.turn)*back];
    if(c.boost>0){W.spark([p[0]+random()-.5,p[1]+.2,p[2]+random()-.5],[random()-.5,1+random(),random()-.5],W.rainbowColors[floor(random()*7)],.5,.7,W.STAR,0,2);a.puff=.03}
    else{W.spark(p,[random()*.6-.3,.5,random()*.6-.3],W.gl.shared.snow.value?'#ffffff':'#fff1dc',.55,.5,W.PUFF,0,-.4);a.puff=a.hero===2?.12:.09}
  }

  /* ---- Arwen: animals with a plaster ------------------------------------------------------------------ */
  const big=s=>s[0].toUpperCase()+s.slice(1);
  function* help(n){
    const count=[1,1,2,2,2][n],list=[];
    for(let i=0;i<count;i++){
      const p=M.spot(list[i-1]||a.c,i?40:70,i?95:120,list,a.base.f),kind=a.order[a.animals++],v=actor('animal',kind);
      const q={...p,kind,v,name:C.pets[kind].name,turn:D.look(p.nx,p.nz),state:'sad',glad:0,y:0,hop:0,size:1};list.push(q);a.live.add(q.show=dt=>pet(q,dt));
    }
    for(const [i,q] of list.entries()){
      const far=W.camera.aspect<1?4.2:3.4;
      yield* news({eye:[q.x+q.nx*far+q.tx*1.3,1.5,q.z+q.nz*far+q.tz*1.3],look:[q.x,.78,q.z],fov:42,push:1},q.kind,big(q.name)+' heeft au!',()=>V.pet(q.kind));
      yield* ride(q.gx,q.gz,q.kind,'Naar '+q.name+'!');
      yield* comfort(q,i);
    }
    const {f}=a.base;yield* ride(f.x,f.z,'dokter','Naar de dierendokter!');
    yield* heal(list);
  }
  function pet(q,dt){
    const {v}=q;q.glad=max(0,q.glad-dt);
    v.move({happy:q.state!=='sad'||q.glad>0,shake:q.state==='sad'&&!q.glad?1:0,healed:q.healed,hop:q.glad>.2||q.dance,look:q.look||0},dt);
    if(q.state==='ride')return;
    if(q.state==='fly')v.put(q.x,q.y,q.z,q.turn,q.size,false),W.shadow(q.x,q.z,.8*q.size,.8*q.size,q.turn);
    else v.put(q.x,M.height(q.x,q.z)+(q.y||0),q.z,q.turn,q.size);
  }
  // Two characters from the side, with no house or tree in between.
  function pair(p,q,{far=4.8,high=1.9,part=.6,bends=[0,.4,-.4,.8,-.8]}={}){
    const dx=q.x-p.x,dz=q.z-p.z,l=hypot(dx,dz)||1,ux=dx/l,uz=dz/l,cx=lerp(q.x,p.x,part),cz=lerp(q.z,p.z,part);let best=null,most=-9;if(W.camera.aspect<1)far*=1.3;
    // Is there a hedge in between everywhere? Then look over it from higher up.
    for(const up of [0,.9,1.8]){
      for(const s of [-1,1])for(const [i,b] of bends.entries()){
        const x=cx+(-uz*s*cos(b)+ux*sin(b))*far,z=cz+(ux*s*cos(b)+uz*sin(b))*far,m=M.view([x,high+up,z],[[p.x,.25,p.z],[p.x,.8,p.z],[q.x,.25,q.z],[q.x,1.6,q.z]])-i*.12-up*.2;if(m>most){most=m;best=[x,high+up,z]}
      }
      if(most>.2)break;
    }
    return {eye:[best[0],best[1]+M.height(best[0],best[2]),best[2]],look:[cx,.95+M.height(cx,cz),cz]};
  }
  function* comfort(q,seat){
    const {c}=a,tall=W.camera.aspect<1,at=pair(q,c,tall?{far:3.3,high:1.9,part:.9,bends:[-1.05,-1.2,-.9,-.7,-1.35]}:{far:3.9,high:1.75,part:.74,bends:[-.62,-.4,-.85,-.1,.3]});a.see=P(q.x,.7,q.z);
    a.shot={...at,fov:42,push:.5,fit:[[q.x,1.5,q.z],[q.x,-.1,q.z],[c.x,2.5,c.z]]};
    // The animal looks between the ambulance and the child who plays.
    q.turn=D.look(lerp(c.x,at.eye[0],tall?.96:.6)-q.x,lerp(c.z,at.eye[2],tall?.96:.6)-q.z);say('hart','Aai '+q.name+'!');action('heart');
    yield wait(.55);let pats=0,idle=0;a.tip=()=>[q.x,.24*q.v.size,q.z];
    yield dt=>{
      idle+=dt;if(!a.pressed&&idle<(pats?1.2:3.2))return false;
      if(idle<.16)return false;pats++;idle=0;q.glad=.55;Sound.fx(['gate','shield','bonus'][pats-1]);if(pats%2)V.pet(q.kind);
      W.burst([q.x,1.0,q.z],7,{colors:['#ff5b8f','#ff8fb8','#ff3d74'],speed:2.4,size:.52,life:.95,kind:W.HEART,up:1.6,fall:.5});
      return pats>2;
    };
    a.tip=null;q.state='happy';yield wait(.5);
    // Hop, into the back of the ambulance.
    const to=C.local(a.v,seat?.42:-.42,1.30,1.12).clone();Sound.fx('spring');yield* leap(q,[to.x,to.y,to.z],1.5,.8,.82);
    q.state='ride';a.v.tilt.add(q.v.root);q.v.root.position.set(seat?.42:-.42,1.30,1.12);q.v.root.rotation.set(0,seat?.45:-.45,0);q.v.root.scale.setScalar(.82*q.v.size);
    Sound.fx('rescue');cheer('Hop!');a.cheer=true;score(25);yield wait(.75);a.cheer=false;a.see=null;a.shot=null;action();
  }
  function* leap(q,to,high,time,size=q.size){
    const from=[q.x,q.y+(q.state==='ride'?0:M.height(q.x,q.z)),q.z],s0=q.size,t0=q.turn;q.state='fly';let u=0;
    yield dt=>{u=min(1,u+dt/time);q.x=lerp(from[0],to[0],u);q.z=lerp(from[2],to[2],u);q.y=lerp(from[1],to[1],u)+4*high*u*(1-u);q.size=lerp(s0,size,u);q.turn=t0+PI*2*ease(u);return u===1};
    q.turn=t0;
  }
  // The doctor stands beside the door. Everyone who is better stays there to wave.
  const seats=[-1.1,-2.5,-3.9,-5.3,4.7,6.1,-6.6,7.3];
  function* heal(list){
    const {front}=a.base,put=(x,z,y=M.step)=>local(front,x,y,z),{c}=a,s=(c.x-front.x)*front.nz-(c.z-front.z)*front.nx>0?-1:1,fit=[put(-3.4,1.2),put(4.4,1.2),put(0,1.2,3)];
    a.shot={eye:M.eye(put(s*3.4+.4,7.6,2.6),fit,[c.x,c.z,2.4]),look:put(-.2,.6,1.35),fov:50,fit};
    say('dokter','De dokter helpt!');town.doctor='cheer';a.better??=0;yield wait(.7);
    for(const q of list){
      const p=q.v.root.getWorldPosition(P(0,0,0));town.world.add(q.v.root);Object.assign(q,{x:p.x,y:p.y,z:p.z,turn:D.look(front.nx,front.nz)});
      const to=put(seats[a.better++%8],1.15);Sound.fx('spring');yield* leap(q,to,1.4,.75,1);q.state='happy';q.y=to[1]-M.height(to[0],to[2]);q.x=to[0];q.z=to[2];
      yield wait(.25);q.healed=true;q.glad=1.4;Sound.fx('rescue');V.pet(q.kind);score(100,'+100');
      W.burst([q.x,1.1,q.z],16,{colors:['#ffffff','#ffe14a','#ff8fb8'],speed:3.6,size:.5,life:.9,up:2,fall:4});W.burst([q.x,1.2,q.z],5,{colors:['#ff5b8f','#ff8fb8'],speed:1.6,size:.6,life:1.2,kind:W.HEART,up:1.6,fall:0});
      cheer('Beter!');yield wait(.9);
    }
    a.cheer=true;for(const q of list)q.dance=true;yield wait(1.1,true);for(const q of list)q.dance=false;a.cheer=false;town.doctor='';a.shot=null;
  }

  /* ---- River: cheeky flames ---------------------------------------------------------------------------- */
  const local=(f,x,y,z)=>[f.x+x*f.nz+z*f.nx,y,f.z-x*f.nx+z*f.nz];
  function* douse(n){
    a.burnt??=new Set();const fire=M.fire(a.c,[3,4,5,6,7][n],a.burnt),{f}=fire,count=fire.spots.length;a.burnt.add(fire.id);
    const turn=D.look(f.nx,f.nz),list=fire.spots.map(([x,y,z],i)=>{const v=town.flames[i];v.root.visible=true;v.root.position.set(x,y,z);v.root.rotation.y=turn;return {v,x,y,z,life:1,out:false,show:0,t:i*.12}});
    const burn=dt=>{for(const q of list){q.show=min(1,q.show+dt*3);const s=q.out?max(0,q.gone-=dt*3.4):.62+.38*q.life;q.v.root.visible=s>.01;q.v.root.scale.setScalar(2.1*q.show*s*(1+.05*sin((q.t+=dt)*5)));if(q.v.root.visible){q.v.move(dt);if(!q.out&&random()<dt*2.2)W.spark([q.x+random()*.6-.3,q.y+1.6,q.z],[random()*.4-.2,1.3,random()*.4-.2],random()<.5?'#ffd34a':'#ff9a3c',.24,.8,W.PUFF,0,-.6)}}};a.live.add(burn);
    const mean=[0,1,2].map(k=>list.reduce((s,q)=>s+[q.x,q.y+.8,q.z][k],0)/count),tops=list.flatMap(q=>[[q.x,q.y+2,q.z],[q.x,q.y+.7,q.z],[q.x,q.y-.6,q.z]]),wide=[...tops,...list.flatMap(q=>[-1,1].map(s=>[q.x+s*f.nz,q.y+.6,q.z-s*f.nx]))];
    // On an upright phone all flames only fit from further away.
    const across=W.camera.aspect<1?max(...list.map(q=>abs((q.x-f.x)*f.nz-(q.z-f.z)*f.nx)))+1:0;
    yield* news({eye:M.eye(local(f,3.6,2.5,max(8.3,fire.out+1.5,across*2.2)),tops,null,1.4),look:mean,fov:46,fit:wide,push:.5},'vlam','Ondeugende vlammetjes!',()=>Sound.fx('launch'));
    yield* ride(fire.x,fire.z,'vlam','Naar de vlammetjes!');
    yield* spray(list,fire,mean,tops,wide);
    // Everybody comes out to cheer, below a rainbow.
    a.live.delete(burn);for(const q of list)q.v.root.visible=false;a.fires=(a.fires||0)+count;say('ster','Het vuur is uit!',true);cheer('Hoera!');score(150,'+150');V.crowd();a.cheer=true;
    const arc=town.arc,top=local(f,0,fire.high*.62,.7);arc.position.set(...top);arc.rotation.y=turn+PI;let u=0;const grow=dt=>{u=min(1,u+dt*1.3);arc.material.opacity=.92*ease(u);arc.scale.setScalar(.3+.7*ease(u))};a.live.add(grow);
    const [out,step,side=0]=fire.door,door=out+side,folk=[[pickOne(['oma','opa']),-1.05],['kind',.25],['bakker',1.5]].map(([name,x],i)=>{const v=actor('person',name),from=local(f,out,M.step,step+.15),to=local(f,door+x,M.step,step+1.25);let k=-.18*i;const show=dt=>{k=min(1,k+dt*1.7);const e=mid(k);v.root.visible=k>0;v.move(e<1?{speed:2.4}:{arms:'cheer',hop:i!==0},dt);v.put(lerp(from[0],to[0],e),M.step,lerp(from[2],to[2],e),D.look(f.nx,f.nz),name==='kind'?.86:1)};a.live.add(show);return {v,show}});
    // Seen from the side where the fire engine is not in the way. River cheers along, but there is no room for that on an upright phone.
    const {c}=a,far=(c.x-f.x)*f.nz-(c.z-f.z)*f.nx>door?-3.6:3.6,[p,q]=[far,-far].map(x=>M.eye(local(f,door+x,2.3,max(8.4,fire.out+1.5)),[local(f,door-1,1,step+1.3),local(f,door+1.4,1,step+1.3)],[c.x,c.z,3.4]));
    a.see=P(...local(f,door,1.2,step+1.2));a.shot={eye:(q.good||0)>(p.good||0)+.2?q:p,look:local(f,door*.5,3.1,0),fov:56,push:.5,fit:[top.map((v,i)=>i===1?v+4.6:v),local(f,door-1.6,0,step+1.2),local(f,door+2,0,step+1.2),...(W.camera.aspect<.65?[]:[[c.x,1.9,c.z]])]};
    for(let i=0;i<4;i++){W.burst(local(f,(i-1.5)*1.6,5.5,1.6),16,{speed:4,size:.26,life:1.7,kind:W.PAPER,up:2.4,fall:3.4});yield wait(.75,true)}
    a.cheer=false;a.see=null;
    yield* iris(()=>{a.shot=null;a.live.delete(grow);arc.material.opacity=0;for(const q of folk){a.live.delete(q.show);q.v.root.visible=false}});
  }
  const pickOne=list=>list[floor(random()*list.length)];
  function* spray(list,{f,out},mean,tops,wide){
    const {c,v}=a,side=((c.x-f.x)*f.nz-(c.z-f.z)*f.nx)+(sin(c.turn)*f.nz-cos(c.turn)*f.nx)*4>0?1:-1;
    // From the side of the cannon, or from the other side if something stands in the way there.
    const from=(x,y,z,bend)=>{const [p,q]=[side,-side].map(s=>M.eye(local(f,s*x,y,z),tops,[c.x,c.z,2.6,bend],1.4));return (q.good||0)>(p.good||0)+.4?q:p};
    a.phase=$('town').dataset.phase='spray';action('drop');say('water','Spuiten maar!',true);a.shot=W.camera.aspect<1?{eye:from(5.0,3.3,max(8.5,out+3.6),.3),look:[lerp(mean[0],c.x,.2),lerp(mean[1],1.8,.2),lerp(mean[2],c.z,.2)],fov:48,fit:[...wide,[c.x,2.1,c.z]]}
      // On a wide screen the fire engine stands beside the pink button, so that River can be seen as well.
      :{eye:from(2.0,3.4,max(9.6,out+3.9),.5),look:mean,fov:48,fit:[...wide,[c.x,1.9,c.z]],room:[.72,.62,.9]};
    let at=null,idle=0,on=0,flow=0,splash=0;const left=()=>list.filter(q=>!q.out);
    const screen=q=>{const p=P(q.x,q.y+.8,q.z).project(W.camera);return [(p.x+1)/2*innerWidth,(1-p.y)/2*innerHeight]};
    const closest=(x,y)=>left().map(q=>{const [u,w]=screen(q);return [hypot(u-x,w-y),q]}).sort((p,q)=>p[0]-q[0])[0]?.[1];
    yield wait(.5);
    yield dt=>{
      const rest=left();if(!rest.length)return true;
      if(!at||at.out)at=closest(...(at?screen(at):[innerWidth/2,innerHeight*.6]));
      const finger=[...fingers.values()].at(-1);let work=false;idle+=dt;splash=max(0,splash-dt);
      // A finger points at a flame. The arrows go to the next one. Whatever a child presses, there is always a splash of water.
      if(finger){at=closest(finger.x,finger.y);work=true}
      else{
        const way=Number(edge('ArrowRight','KeyD'))-Number(edge('ArrowLeft','KeyA'));
        if(way){const [x]=screen(at),next=rest.map(q=>[(screen(q)[0]-x)*way,q]).filter(p=>p[0]>12).sort((p,q)=>p[0]-q[0])[0];if(next)at=next[1];splash=.9}
        if(a.pressed)splash=max(splash,.8);
        work=splash>0||down('0F','Space','ArrowUp','KeyW','Enter','NumpadEnter');
      }
      if(work)idle=0;a.tip=idle>1?()=>[at.x,at.y+.8,at.z]:null;
      // Nobody at the pump? Then River helps a little.
      const flowing=work||idle>4.2;on+=((flowing?1:0)-on)*min(1,dt*9);
      const m=v.parts.cannon.localToWorld(P(0,.10,-.92)),dx=at.x-m.x,dy=at.y+.75-m.y,dz=at.z-m.z,l=hypot(dx,dy,dz),t=mid(l/16,.38,.95),u=[dx/t,dy/t+5.5*t,dz/t];
      v.aim=[M.turn(atan2(-dx,-dz)-c.turn),atan2(u[1],hypot(u[0],u[2]))];a.see=P(at.x,at.y,at.z);
      if(flowing&&on>.4){V.water();flow+=dt*(work?105:60);while(flow>1){flow--;const w=.32;town.jet.shoot(m,u.map(q=>q+(random()*2-1)*w))}}
      a.wash=d=>{for(const q of list)if(!q.out&&abs(d.p[0]-q.x)<.95&&abs(d.p[1]-q.y-.75)<1.0&&abs(d.p[2]-q.z)<.95){
        q.life-=.0125;q.v.wet=1;if(random()<.12)W.spark(d.p,[random()-.5,1.5,random()-.5],'#ffffff',.6,.5,W.PUFF,0,-1);
        if(q.life<=0){q.out=true;q.gone=1;V.steam();Sound.fx('pop',1);a.points+=25;hud();plus('+25',[q.x,q.y+1.2,q.z]);for(let i=0;i<9;i++)W.spark([q.x,q.y+.7,q.z],[random()*2-1,1+random()*1.6,random()*2-1],'#ffffff',1.1,.9,W.PUFF,0,-1.2);W.burst([q.x,q.y+1,q.z],8,{colors:['#ffe14a','#8fdcff','#ffffff'],speed:3,size:.45,life:.7})}
        return true;
      }return false};
      return false;
    };
    a.tip=null;a.wash=null;action();a.phase=$('town').dataset.phase='scene';yield wait(.35);v.aim=[0,.25];
  }

  /* ---- Bobbie: thieves in heart-shaped underpants ---------------------------------------------------------- */
  const loots={kaas:'de kaas',worst:'de worst',beer:'de knuffelbeer',taart:'de taart',stroopwafel:'de stroopwafel'};
  function* chase(n){
    a.loot??=mix(Object.keys(loots));const need=[1,1,2,2,2][n],level=min(2,floor(n/2)+min(1,a.level)),{c}=a,name=a.loot[n],who='boef'+(1+n%3);
    // He starts at a crossing, not too far off.
    const t=D.thief(M.meet(c),random,level),v=actor('person',who),l=things(name),q=a.thief={t,v,l,mood:'laugh',jump:0,crumbs:0,carry:true,was:{x:t.x,z:t.z,turn:0}};v.dress(true);
    t.turn=D.look(c.x-t.x,c.z-t.z);a.live.add(q.show=dt=>crook(q,dt));
    const w=t.turn,far=W.camera.aspect<1?6.6:5.4;
    yield* news({eye:M.eye([t.x-sin(w+.5)*far,1.9,t.z-cos(w+.5)*far],[[t.x,1.3,t.z]]),look:[t.x,1.25,t.z],fov:44,push:.8},who,'Een boef heeft '+loots[name]+'!',()=>V.yelp());
    q.mood='run';a.busy=0;a.trail=[];count(18,3);a.phase=$('town').dataset.phase='drive';say(who,'Erachteraan!');D.aim(c,t.x,t.z,true);
    for(let bites=1;;bites++){
      yield ()=>hypot(t.x-c.x,t.z-c.z)<1.9&&!t.free;
      V.rip();Sound.fx('boing',2);v.dress(false);a.v.bark=.6;a.shake=.2;W.burst([t.x,.9,t.z],10,{colors:['#ffffff','#ffe14a','#ff8fb0'],speed:3.4,size:.5,life:.6,up:1.5});cheer('Hap!');
      if(bites>=need){if(a.busy<12+10*need)score(30,'Snel!');break}
      score(50,'+50');V.yelp();t.free=2.2;t.dash=1.3;q.jump=.5;say(who,'Nog een keer!');
    }
    yield* caught(q,name,who);a.thief=null;
  }
  function crook(q,dt){
    const {t,v,l}=q,k=mid(remainder*120),x=lerp(q.was.x,t.x,k),z=lerp(q.was.z,t.z,k);q.jump=max(0,q.jump-dt);
    if(q.mood==='run'){
      const tease=t.mood==='tease';v.move(tease?{arms:'up',hop:true}:t.mood==='scare'?{arms:'up',speed:2.4,lean:-.25}:{arms:'up',speed:t.speed},dt);
      v.put(x,M.height(x,z)+sin(PI*min(1,q.jump*2))*.7,z,t.turn);
    }else if(q.mood==='laugh'){v.move({arms:'up',hop:true},dt);v.put(x,M.height(x,z),z,t.turn)}
    else{v.move(q.mood==='sorry'?{sit:true,arms:'sorry',bow:true}:{sit:true,dizzy:true},dt);v.put(x,M.height(x,z),z,q.turn??t.turn)}
    if(q.carry){if(l.parent!==v.root)v.root.add(l);v.carry(l,'head',0,1.78,.04)}
  }
  function* caught(q,name,who){
    const {c}=a,{t,l}=q;c.speed=0;const lx=t.x-c.x,lz=t.z-c.z,d=hypot(lx,lz)||1;a.phase=$('town').dataset.phase='scene';$('quest').className='';hint(0);a.trail=[];a.stop=true;
    // Leave a little room between the two.
    q.t.x=q.was.x=c.x+lx/d*2.5;q.t.z=q.was.z=c.z+lz/d*2.5;const e=M.edge(t.x,t.z);if(e.d<.8){q.t.x=q.was.x=t.x+e.nx*(.8-e.d);q.t.z=q.was.z=t.z+e.nz*(.8-e.d)}
    q.mood='dizzy';const at=pair(t,c,{far:4.6,high:1.7,part:.5});q.turn=D.look(lerp(c.x,at.eye[0],.62)-t.x,lerp(c.z,at.eye[2],.62)-t.z);a.face=D.look(lerp(t.x,at.eye[0],.55)-c.x,lerp(t.z,at.eye[2],.55)-c.z);
    a.shot={...at,fov:44,push:.5,fit:[[t.x,2.1,t.z],[t.x,0,t.z],[c.x,1.5,c.z],[c.x-lx/d*.6,0,c.z-lz/d*.6]]};a.see=P(t.x,.9,t.z);
    // The loot falls down beside him.
    const y=M.height(t.x,t.z),px=t.x+(at.eye[0]-t.x)*.24,pz=t.z+(at.eye[2]-t.z)*.24;q.carry=false;town.world.add(l);let u=0;l.matrixAutoUpdate=true;l.position.set(t.x,y+1.8,t.z);l.rotation.set(0,q.turn,0);
    const drop=dt=>{u=min(1,u+dt*2.2);l.position.set(lerp(t.x,px,u),lerp(y+1.5,y+l.low+.01,u)+2.4*u*(1-u),lerp(t.z,pz,u));l.updateMatrix()};a.live.add(drop);
    a.dizzy=()=>[t.x,y+1.28,t.z];score(250,'+250');Sound.fx('rescue');yield wait(.5);cheer('Gepakt!','high');yield wait(1.0,true);
    // The policeman comes to say thank you.
    const s=hypot(t.x-c.x,t.z-c.z)||1,[ax,az,room]=M.come(t.x,t.z,(t.x-c.x)/s,(t.z-c.z)/s),agent=actor('person','agent'),to=[t.x+ax*1.55,t.z+az*1.55],from=[t.x+ax*room,t.z+az*room];let k=0,yes=false;
    const walk=dt=>{k=min(1,k+dt/1.5);agent.move(k<1?{speed:3.4}:yes?{arms:'cheer'}:{arms:'wave'},dt);const x=lerp(from[0],to[0],k),z=lerp(from[1],to[1],k);agent.put(x,M.height(x,z),z,k<1?D.look(-ax,-az):D.look(lerp(c.x,at.eye[0],.5)-x,lerp(c.z,at.eye[2],.5)-z))};a.live.add(walk);
    a.shot={...a.shot,fit:[[to[0],2.2,to[1]],[t.x,0,t.z],[c.x,1.5,c.z],[c.x,0,c.z]]};yield wait(1.35,true);
    q.mood='sorry';a.dizzy=null;say(who,'Sorry!');yield wait(1.3,true);yes=true;a.v.bark=1;V.bark();V.crowd();say('agent','Goed zo, Bobbie!');a.joy=true;
    W.burst([(c.x+t.x)/2,2.2,(c.z+t.z)/2],22,{speed:3.4,size:.17,life:1.4,kind:W.PAPER,up:2.4,fall:3.6});yield wait(1.7,true);
    yield* iris(()=>{a.shot=null;a.see=null;a.joy=false;a.stop=false;a.face=null;for(const f of [q.show,drop,walk])a.live.delete(f);q.v.root.visible=agent.root.visible=l.visible=false});
  }

  /* ---- The party on the square ---------------------------------------------------------------------------------- */
  function* party(){
    // Everything here is counted from the middle of the stage: x to the right, z towards the camera, which starts at 17.
    const {x:sx,z:sz,dx,dz}=M.stage,spin=atan2(dx,dz),on=(x,y,z)=>[sx+x*dz+(z-17)*dx,y+(y?0:M.height(sx,sz)),sz-x*dx+(z-17)*dz];
    const {hero,c}=a,guests=[],tall=W.camera.aspect<1;a.goal=null;a.trail=[];
    const guest=(name,x,z,pose,nr='',size=1)=>{const v=actor('person',name,nr);if(tall&&abs(x)>2.8){x*=.56;z+=guests.length%2?1.2:-.3}guests.push(dt=>{v.move(pose,dt);v.put(...on(x,0,z),D.look(-x*.3,30-z)+spin,size)});return v};
    yield* iris(()=>{
      a.live.clear();for(const v of town.everyone)if(v!==a.v)v.root.visible=false;
      const [hx,,hz]=on(0,0,hero===2?17.4:15.6);Object.assign(c,{x:hx,z:hz,turn:(hero===2?PI+.25:PI-.62)+spin,speed:0,steer:0,y:0,pitch:0});a.was=copy(c);a.face=null;a.stop=true;a.cheer=a.joy=true;a.partying=true;a.siren=hero<2?9:0;
      if(hero===0){
        a.order.forEach((kind,i)=>{const v=actor('animal',kind),[x,z]=tall?[(i%4-1.5)*1.5,i<4?21.6:19.7]:[(i-3.5)*1.42,19.9-abs(i-3.5)*.40],[px,,pz]=on(x,0,z),q={kind,v,x:px,z:pz,y:0,turn:D.look(-x*.25,8)+spin,state:'happy',glad:0,healed:true,dance:i%2===0,size:1.1};guests.push(dt=>pet(q,dt))});
        guest('dierendokter',-3.9,15.6,{arms:'cheer'});guest('kind',3.7,16.2,{arms:'cheer',hop:true},'',.86);guest('oma',5.2,15.0,{arms:'wave'});guest('opa',-5.4,14.8,{arms:'wave'});
      }else if(hero===1){
        [['oma',-3.6,17.6],['kind',-2.6,19.6],['bakker',-5.0,16.4],['opa',3.9,16.6],['agent',5.3,15.6],['dierendokter',-6.3,14.6]].forEach(([n,x,z],i)=>guest(n,x,z,{arms:i%2?'cheer':'wave',hop:i%2===1},'',n==='kind'?.86:1));guest('kind',2.7,19.4,{arms:'cheer',hop:true},2,.86);
        const arc=town.arc;arc.position.set(...on(0,-1.5,-9.5));arc.rotation.y=spin;arc.scale.setScalar(3.5);arc.material.opacity=.95;
      }else{
        [['agent',-3.0,16.2],['oma',3.2,16.0],['kind',4.7,17.6],['bakker',-4.4,15.4],['opa',5.6,14.6]].forEach(([n,x,z],i)=>guest(n,x,z,{arms:i%2?'cheer':'wave',hop:i===2},'',n==='kind'?.86:1));
        for(let i=0;i<3;i++){const v=guest('boef'+(i+1),...(tall?[[-2.7,20.1],[2.7,20.1],[-2.8,17.9]][i]:[-4.1-i*1.15,18.7-i*1.1]),{sit:true,arms:'sorry',bow:true});v.dress(false)}
        a.loot.forEach((name,i)=>{const o=things(name);o.matrixAutoUpdate=true;o.position.set(...on((i-2)*(tall?1.12:1.35),0,(tall?21.9:20.4)-abs(i-2)*.3));o.position.y+=o.low+.01;o.rotation.set(0,PI+spin,0);o.updateMatrix()});
      }
      a.shot=tall?{eye:on(-1.6,4.4,30),look:on(0,1.4,17),fov:46,push:1,fit:[on(-2.9,0,21.8),on(2.9,0,21.8),on(0,3.7,15)]}:{eye:on(-2.8,2.5,26.6),look:on(0,2.1,15),fov:46,push:1.2,fit:[on(-5.2,0,19),on(5.2,0,19),on(0,3.6,15)]};for(const f of guests)a.live.add(f);$('quest').className='';$('town').dataset.phase='party';
    });
    cheer(['Dierenheld!','Brandweerheld!','Superhond!'][hero],'long');Sound.fx('record');V.crowd();V[M.stage.bell||'church']();
    const dark=W.gl.shared.dark.value>.3;
    for(let i=0;i<9;i++){
      W.burst(on((i%3-1)*5+random()*2,5.5+random()*2,16+random()*3),24,{speed:4.2,size:.26,life:2.3,kind:W.PAPER,up:2.2,fall:2.6});
      if(dark||i%3===0){const p=on((i%2?1:-1)*(5+random()*5),13+random()*5,2);W.burst(p,34,{colors:[W.rainbowColors[i%7],'#ffffff',W.rainbowColors[(i+3)%7]],speed:9,size:1.1,life:1.5,up:1,fall:3});W.glow(p,W.rainbowColors[i%7],9,1);Sound.fx('pop',i%3)}
      if(i===4){V.crowd();if(hero===2){a.v.bark=1;V.bark()}}
      yield wait(.62);if(i>3&&a.pressed)break;
    }
    a.siren=0;
  }

  /* ---- Every step -------------------------------------------------------------------------------------------------- */
  const fingers=new Map();
  const down=(...names)=>{const p=[...pointers.values()];return names.some(k=>held.has(k)||taps.has(k)||p.includes(k))},edge=(...names)=>names.some(k=>taps.has(k));
  function update(dt){
    if(!a||a.phase==='load')return;
    const left=down('0L','ArrowLeft','KeyA'),right=down('0R','ArrowRight','KeyD'),go=down('0F','ArrowUp','KeyW','Space','Enter','NumpadEnter'),brake=down('ArrowDown','KeyS')||left&&right;
    a.pressed=taps.size>0;a.shake=max(0,a.shake-dt);
    if(a.phase==='drive')drive(dt,left&&!right,right&&!left,brake,go);
    else{
      const {c}=a;a.was=copy(c);a.brake=true;D.step(c,{hold:true},dt);a.siren=max(0,a.siren-dt);if(!reduced&&a.siren>.3&&!a.partying&&a.hero<2)V.siren(a.hero);Sound.motor(a.hero<2&&!a.partying?.10:0);
      if(a.face!=null)c.turn+=M.turn(a.face-c.turn)*min(1,dt*7);
    }
    const q=a.thief;
    if(q&&q.mood==='run'&&a.phase==='drive'){
      q.was={x:q.t.x,z:q.t.z};D.flee(q.t,a.c,dt);a.think=(a.think||0)-dt;if(a.think<0){a.think=.4;D.aim(a.c,q.t.x,q.t.z,true)}
      // He loses the stars that he stole as well.
      const last=a.trail.at(-1);if(!last||hypot(last.x-q.t.x,last.z-q.t.z)>4.2){a.trail.push({x:q.t.x,z:q.t.z,got:false,new:0});if(a.trail.length>40)a.trail.shift()}
    }
    tell(dt);
  }

  /* ---- Camera ------------------------------------------------------------------------------------------------------------ */
  const P=(x,y,z)=>new THREE.Vector3(x,y,z);
  function state(){const {c,was}=a,k=mid(remainder*120);return {x:lerp(was.x,c.x,k),y:lerp(was.y,c.y,k),z:lerp(was.z,c.z,k),turn:was.turn+M.turn(c.turn-was.turn)*k,pitch:lerp(was.pitch,c.pitch,k)}}
  function follow(s,dt){
    const v=a.view,{c}=a,tall=W.camera.aspect<1,dog=a.hero===2,fast=reduced?0:mid((abs(c.speed)-c.k.top)/5);
    const far=(dog?tall?5.6:4.9:tall?8.8:7.6)+fast*.8,high=dog?tall?3.0:2.55:tall?4.7:3.8,first=a.snap||v.turn===undefined;
    // Behind the hero, but never in a house: then the camera swings to the side where the street is, or it comes closer.
    let best=-9,aside=0,room=1;
    for(const d of [0,.14,-.14,.28,-.28,.42,-.42,.58,-.58,.76,-.76,.95,-.95]){
      const x=sin(s.turn+d),z=cos(s.turn+d);let r=1;for(let q=2;q<=8;q++)if(M.open(s.x+x*far*q/8,s.z+z*far*q/8,lerp(1.4,high,q/8))<.45){r=(q-1)/8;break}
      const m=r-abs(d)*.32-abs(d-(v.aside||0))*.08;if(m>best){best=m;aside=d;room=r}
    }
    v.aside=aside;v.turn=first?s.turn+aside:v.turn+M.turn(s.turn+aside-v.turn)*(1-exp(-dt*3.8));
    v.room=first?room:v.room+(room-v.room)*(1-exp(-dt*(room<v.room?6:2.2)));
    const fx=-sin(v.turn),fz=-cos(v.turn),r=max(far*.5,far*v.room),ex=s.x-fx*r,ez=s.z-fz*r,ground=max(M.height(ex,ez),s.y*.7);
    v.high=a.snap||v.high===undefined?ground:v.high+(ground-v.high)*(1-exp(-dt*5));
    return {eye:P(ex,v.high+high+(1-v.room)*1.8,ez),look:P(s.x+fx*(dog?3.2:5.5),s.y+(dog?.9:1.35),s.z+fz*(dog?3.2:5.5)),fov:(dog?58:60)+fast*8};
  }
  function film(s,dt){
    const cam=W.camera,v=a.view,shot=typeof a.shot==='function'?a.shot():a.shot;let eye,look,fov;
    if(shot){
      v.still=a.snap||a.shot!==v.shot?0:v.still+dt;eye=P(...shot.eye);look=P(...shot.look);if(shot.push&&!reduced)eye.lerp(look,shot.push*.09*ease(v.still/3.2));fov=shot.fov||48;
      if(shot.fit){
        // On a tall screen the words at the top and the buttons at the bottom take their part, so what matters goes in between.
        const tall=cam.aspect<1,[over,under,aside]=shot.room||(tall?[.70,.64,.76]:[.91,.91,.91]);let most=0;
        for(let round=tall||shot.room?0:1;round<2;round++){
          cam.position.copy(eye);cam.lookAt(look);cam.updateMatrixWorld();let top=-9,low=9,left=9,right=-9;
          for(const p of shot.fit){const q=P(...p).applyMatrix4(cam.matrixWorldInverse);if(q.z<-.4){const x=-q.x/q.z,y=-q.y/q.z;top=max(top,y);low=min(low,y);left=min(left,x);right=max(right,x);most=max(most,y/over,-y/under,abs(x)/cam.aspect/aside)}}
          if(round||top<low)continue;
          const l=look.distanceTo(eye),half=(top-low)/(over+under);look.add(P((left+right)/2,top-over*half,0).applyQuaternion(cam.quaternion).multiplyScalar(l));most=0;
        }
        fov=mid(2*Math.atan(most)*180/PI,shot.fov*.8,88);
      }
    }else({eye,look,fov}=follow(s,dt));
    // From one place to the next in a smooth line, unless there is a curtain or a house in between.
    if(a.snap||!v.eye)v.time=1;else if(a.shot!==v.shot){
      v.from={eye:v.eye,look:v.look,fov:v.fov};v.time=0;
      const shut=(x,z,y)=>M.clear?M.clear(x,z,y)<.3:M.open(x,z)<.4,n=M.clear?24:8;for(let i=1;i<n;i++)if(shut(lerp(v.eye.x,eye.x,i/n),lerp(v.eye.z,eye.z,i/n),lerp(v.eye.y,eye.y,i/n)))v.time=1;
    }
    v.shot=a.shot;a.snap=false;
    if(v.time<1){v.time=min(1,v.time+dt/1.0);const k=ease(v.time);eye=v.from.eye.clone().lerp(eye,k);look=v.from.look.clone().lerp(look,k);fov=lerp(v.from.fov,fov,k)}
    v.eye=eye.clone();v.look=look.clone();v.fov=fov;
    if(a.shake&&!reduced){const q=a.shake*a.shake*1.6*sin(a.shake*40);eye.y+=q;look.y+=q*.6}
    // Narrow screens need a taller view to see both sides of the street.
    if(!shot)fov=min(88,max(fov,2*Math.atan(Math.tan(PI*.128)/cam.aspect)*180/PI));
    cam.fov=fov;cam.position.copy(eye);cam.lookAt(look);cam.updateProjectionMatrix();cam.updateMatrixWorld();
  }

  /* ---- Drawing -------------------------------------------------------------------------------------------------------------- */
  function draw(){
    if(!a||a.phase==='load'||!W?.scene)return;
    const now=performance.now(),dt=drawn?mid((now-drawn)/1000,.001,.05):1/60,t=now/1000,{c,v}=a;adapt(drawn?now-drawn:0);drawn=now;a.t=(a.t||0)+dt;
    const s=state(),moving=a.phase==='drive';
    v.pose({...s,speed:c.speed,steer:c.steer,brake:a.brake&&abs(c.speed)>.5,boost:c.boost>0,siren:a.siren>0,cheer:a.cheer,happy:a.joy,sit:a.hero===2&&a.stop&&!a.cheer,size:a.partying&&a.hero===2?1.45:1,see:a.see||(a.partying?W.camera.position:null),bump:a.shake*2},dt);
    for(const f of a.live)f(dt);
    town.jet.step(dt,d=>a.wash?.(d)||false);
    // The people in the street wave when the hero comes by.
    for(const p of town.puppets){p.t+=dt;const on=p.name==='dierendokter'?town.doctor||'wave':(p.t%7)<3.6?'wave':'';p.move({arms:on,hop:on==='cheer'},dt)}
    if(!a.partying){const ring=town.bikes.step(dt,s);if(ring&&moving)V.bell()}else for(const b of town.bikes.list)b.v.root.visible=false;
    film(s,dt);show(s,t);W.draw(t,dt);words(dt);
  }
  // Stars on the way, an arrow above the hero and a beam of light at the goal.
  function show(s,t){
    const {signs}=town,list=[],eye=W.camera.position;
    if(a.dizzy){const [x,y,z]=a.dizzy();for(let i=0;i<5;i++){const w=t*3.4+i*PI*.4;list.push([x+cos(w)*.52,y+.14*sin(w*2),z+sin(w)*.52,.20])}}
    for(const q of a.trail||[])if(!q.got&&list.length<signs.most){const d=hypot(q.x-eye.x,q.z-eye.z);if(d<75)list.push([q.x,M.height(q.x,q.z)+.95,q.z,.50*mid((75-d)/12)])}
    signs.stars(list,t);
    const on=a.phase==='drive'&&(a.goal||a.thief),{arrow,drop,beam}=signs;arrow.visible=!!on;drop.visible=beam.visible=!!(on&&a.goal);
    if(!on)return;const down=(x,y,z,k)=>{drop.visible=k>.02;drop.position.set(x,y+abs(sin(t*4))*.5,z);drop.rotation.set(-PI/2,t*1.6,0);drop.scale.setScalar(k)};
    const {c}=a,q=a.thief?.t,p=c.path,far=q?hypot(q.x-c.x,q.z-c.z):0,to=q&&far<16?[q.x,q.z]:p[min(p.length-1,c.at+11)],turn=D.look(to[0]-s.x,to[1]-s.z);
    a.point=a.point===undefined?turn:a.point+M.turn(turn-a.point)*.16;arrow.position.set(s.x,s.y+(a.hero===2?2.05:3.25)+sin(t*4)*.09,s.z);arrow.rotation.set(.62,a.point,0);arrow.scale.setScalar(a.hero===2?.62:.85);
    if(q){arrow.visible=far>=17;if(far<17)down(q.x,q.y+3.5,q.z,.95);return}
    const [gx,gz]=a.goal,d=hypot(gx-s.x,gz-s.z),y=M.height(gx,gz),k=mid((d-7)/9);
    beam.position.set(gx,y,gz);beam.scale.set(1.7,16,1.7);beam.material.uniforms.power.value=.55*k*(W.gl.shared.dark.value>.3?.7:1);beam.material.uniforms.tint.value.set(['#ff4f96','#ff8a2a','#ffd23c'][a.hero]);beam.visible=k>.02;
    down(gx,y+4.4,gz,1.35*mid((d-4)/5));
  }
  // A slower device gets fewer pixels, never fewer frames. Where that does not help, such as a phone that saves
  // its battery and shows 30 pictures a second, the sharp picture comes back.
  function adapt(ms){
    const g=W.gl,f=a.frames;if(!ms||ms>3000||g.settled)return;
    f.push(ms);if(f.length<50&&!(f.length>7&&f.reduce((x,y)=>x+y)>2500))return;
    const usual=f.sort((x,y)=>x-y)[f.length>>1];f.length=0;
    if(g.before)g.gain=(g.gain||1)*usual/g.before;g.before=0;
    if(usual>23&&g.quality>.45){g.before=usual;g.quality=max(.45,g.quality*(usual>30?.7:.85));resize()}
    else if(g.quality<=.45){g.settled=true;if(g.gain>.92){g.quality=1;resize()}}
  }
  function resize(){
    if(!$('controls').children.length)pads();
    const c=$('city');if(!W?.gl||a?.phase==='load')return;
    W.resize(c.clientWidth||innerWidth,c.clientHeight||innerHeight);if(a)a.frames=[];
  }

  /* ---- Words and pictures on the screen ------------------------------------------------------------------------------------------ */
  function hud(){
    const box=$('jobs');if(!box.children.length)box.innerHTML='<i><svg><use href="#shoot"/></svg></i>'.repeat(jobs);
    [...box.children].forEach((el,i)=>{el.className=i<a.saved?'done':i===a.at&&a.phase!=='load'?'now':''});box.setAttribute('aria-label',a.saved+' van de '+jobs+' klusjes gedaan');
    $('townPoints').textContent=a.points.toLocaleString('nl-NL');
  }
  function score(n,text=''){a.points+=n;hud();if(text)plus(text)}
  const pop=(el,cls)=>{el.className='';void el.offsetWidth;el.className=cls};
  // up: on a wide screen the words stand at the very top, beside the stars.
  function say(icon,text,up){
    const c=$('questArt').getContext('2d');c.clearRect(0,0,160,160);picture(c,icon,80,80,150);$('questText').textContent=text;pop($('quest'),up?'show up':'show');
  }
  function cheer(text,cls=''){const el=$('hooray');el.textContent=text;pop(el,'show '+cls);if(reduced){clearTimeout(cheer.t);cheer.t=setTimeout(()=>{el.className=''},1500)}}
  // A small number that floats up, from the hero or from a place in the town.
  function plus(text,at=null){
    const box=$('plus'),el=document.createElement('b'),p=at?P(...at):P(a.c.x,a.c.y+(a.hero===2?1.6:2.6),a.c.z);p.project(W.camera);
    el.textContent=text;el.style.left=mid((p.x+1)*50,8,92)+'%';el.style.top=mid((1-p.y)*50,14,80)+'%';box.append(el);setTimeout(()=>el.remove(),1100);
  }
  function hint(side){
    if(a.side===side)return;a.side=side;$('town').dataset.turn=side<0?'left':side>0?'right':'';
    for(const [key,s] of [['0L',-1],['0R',1]])$('controls').querySelector(`[data-key="${key}"]`)?.classList.toggle('lit',side===s);
  }
  function words(){
    const el=$('tip'),at=a.tip?.();
    if(!at){if(!el.hidden)el.hidden=true}else{
      const p=P(...at).project(W.camera);el.hidden=false;el.style.left=((p.x+1)*50).toFixed(2)+'%';el.style.top=((1-p.y)*50).toFixed(2)+'%';
    }
    const c=a.c;if(a.phase==='drive')actionReady(1-c.rest/[5,5,2.8][a.hero]);
  }
  function wipe(){for(const id of ['quest','hooray','iris'])$(id).className='';$('tip').hidden=true;$('plus').replaceChildren();$('town').dataset.turn=''}
  // The big buttons: left, the siren or the bark, right.
  function pads(){
    const pack=document.createElement('div');pack.className='pack';
    for(const [key,icon,name,cls] of [['0L','left','Links',''],['0F',chosen===2?'bark':'siren',chosen===2?'Blaffen':'Sirene','fire'],['0R','left','Rechts','right']]){
      const b=document.createElement('button');b.type='button';b.className='round '+cls;b.dataset.key=key;b.setAttribute('aria-label',name);b.innerHTML='<svg'+(cls==='right'?' class="flip"':'')+'><use href="#'+icon+'"/></svg>';pack.append(b);
    }
    $('controls').replaceChildren(pack);if(a?.icon)action(a.icon);
  }
  // In a scene the middle button does something else.
  function action(icon=''){
    if(a)a.icon=icon;const b=$('controls').querySelector('.fire');if(!b)return;
    b.querySelector('use').setAttribute('href','#'+(icon||(chosen===2?'bark':'siren')));b.setAttribute('aria-label',{heart:'Aaien',drop:'Spuiten'}[icon]||(chosen===2?'Blaffen':'Sirene'));b.classList.toggle('lit',!!icon);actionReady(1);
  }

  /* ---- Pictures for the menus and the words ------------------------------------------------------------------------------------------ */
  // Where each picture sits in assets/stad.webp: x, y, width, height.
  const boxes={agent:[935,1441,164,190],beer:[778,1666,119,166],boef1:[1107,1441,146,190],boef2:[1261,1441,163,190],boef3:[1432,1441,137,190],buit:[1522,642,126,360],car0:[448,642,527,400],car1:[983,642,531,400],car2:[4,1086,345,347],dog:[4,1666,391,180],dokter:[1577,1441,184,190],eekhoorn:[728,1086,124,240],eend:[540,1666,110,178],egel:[905,1666,167,147],hart:[1655,1086,233,218],hond:[1769,1441,140,186],kaas:[1433,1666,165,113],konijn:[860,1086,109,240],molen:[357,1086,218,330],poes:[437,1441,157,214],road0:[4,4,700,630],road1:[1280,4,436,436],road2:[4,642,436,436],rondvaart:[602,1441,325,213],schildpad:[1262,1666,163,122],side0:[1222,1086,425,230],side1:[4,1441,425,217],ster:[977,1086,237,240],stroopwafel:[1606,1666,152,103],taart:[1080,1666,174,135],tile:[712,4,560,506],toren:[1656,642,196,360],uil:[403,1666,129,179],vlam:[658,1666,112,175],worst:[1766,1666,181,91],zit:[583,1086,137,250]};
  // A picture of the given height, with its middle at (x, y).
  function picture(c,name,x,y,h,flip=false){
    if(name==='water')return drops(c,x,y,h);
    const b=boxes[name],im=art.stad;if(!b||!im)return;
    const [sx,sy,sw,sh]=b,k=min(h/sh,h/sw);c.save();c.translate(x,y);if(flip)c.scale(-1,1);c.drawImage(im,sx,sy,sw,sh,-sw*k/2,-sh*k/2,sw*k,sh*k);c.restore();
  }
  // A picture of exactly this height that stands on y. A shadow keeps it on the street.
  function stands(c,name,x,y,h,flip,shadow=0){
    const b=boxes[name],k=b[3]>b[2]?1:b[2]/b[3];
    if(shadow)oval(c,x,y-h*.02,shadow,shadow*.16,'#4a1f3a55');
    picture(c,name,x,y-h/2,h*k,flip);
  }
  function drops(c,x,y,h){
    for(const [dx,dy,k] of [[-.24,.12,.62],[.25,.20,.5],[.05,-.14,.86]]){
      c.save();c.translate(x+dx*h,y+dy*h);c.scale(h*k/100,h*k/100);
      shape(c,'M0 -48C16 -22 32 -4 32 16A32 32 0 0 1 -32 16C-32 -4 -16 -22 0 -48Z',band(c,-20,-40,20,48,['#c4f3ff','#4cc3ff','#1385e6']),'#17498f',6);oval(c,-12,14,6,12,'#ffffffd0');c.restore();
    }
  }
  function tile(c){
    const b=boxes.tile;if(!art.stad)return;c.drawImage(art.stad,...b,0,0,500,452);
    for(const [x,y,r] of [[40,150,12],[262,52,11],[462,196,13]])sparkle(c,x,y,r,'#fffbd0');
  }
  function portrait(c,id){
    const [x,y,w]=[[134,96,440],boxes.road1,boxes.road2][id];if(!art.stad)return;
    c.save();c.beginPath();c.arc(240,286,214,0,TAU);c.clip();c.drawImage(art.stad,x,y,w,w,26,72,428,428);c.restore();oval(c,240,286,214,214,null,'white',11);
    if(id===2)stands(c,'buit',392,392,212,false,30);
    stands(c,'car'+id,id===2?214:234,540,[354,350,372][id],false,[190,190,120][id]);
    if(id<2)stands(c,['poes','vlam'][id],408,548,[132,146][id],true,44);
    for(const [a,b,r] of [[70,150,17],[id===2?300:414,136,20],[44,400,13]])sparkle(c,a,b,r,'#fff27a');
  }
  // A small film of the task, for the page that explains the game.
  function preview(c,t){
    const im=art.stad,y=478,[bx,by]=boxes.road0;if(!im)return;
    c.save();c.beginPath();c.roundRect(4,4,392,532,34);c.clip();c.drawImage(im,bx+117,by,467,630,0,0,400,540);
    [rescued,quenched,nabbed][chosen](c,t+.9,y);c.restore();
    for(const [a,b,r] of [[36,40,12],[362,60,10],[372,300,11]])sparkle(c,a,b,r,'#fffbd0');
  }
  const ramp=(t,a,b)=>ease((t-a)/(b-a)),wobble=(c,x,y,k,draw)=>{c.save();c.translate(x,y);c.rotate(k);draw();c.restore()};
  // The car comes in from the left, stops and drives on.
  function visit(c,u,y,name,stop){
    const x=lerp(-140,stop,ramp(u,0,1.7))+ramp(u,4.6,6.4)*460,busy=u<1.6||u>4.7;
    return [x,()=>stands(c,name,x,y-(busy?abs(sin(u*15))*2.5:0),132,false,112)];
  }
  function rescued(c,t,y){
    const u=t%6.8,pet=['poes','konijn','hond','eend'][floor(t/6.8)%4],[x,car]=visit(c,u,y,'side0',134),j=mid((u-3.4)/.75,0,1),to=[x-64,y-52],from=[318,y+2],size=lerp(104,82,j);
    if(j===1)stands(c,pet,to[0],to[1],size,true);car();
    if(j<1){
      const px=lerp(from[0],to[0],j)+(u<1.7?sin(t*42)*1.6:0),py=lerp(from[1],to[1],j)-sin(j*PI)*118-(u>2.2&&!j?abs(sin(t*8))*9:0);
      stands(c,pet,px,py,size,true,j?0:42);
    }
    if(u>1.9&&u<5.6)for(let i=0;i<4;i++){const k=(u-1.9-i*.42)/1.3;if(k>0&&k<1){c.globalAlpha=min(1,(1-k)*2.4);picture(c,'hart',304+(i%2?26:-20)+sin(k*5+i)*8,y-112-k*96,34+i%3*7);c.globalAlpha=1}}
  }
  function quenched(c,t,y){
    const u=t%6.8,[x,car]=visit(c,u,y,'side1',112),out=ramp(u,2.3,3.9),from=[x-16,y-106];
    if(u>3.9){c.globalAlpha=min(1,(u-3.9)*2.2,(6.6-u)*3);rainbow(c,250,y-20,150,.9);c.globalAlpha=1}
    for(const [i,fx,h] of [[0,306,140],[1,358,98]]){
      const k=1-mid(out*1.25-i*.2,0,1);if(k>.05){oval(c,fx,y-2,h*.3*k,7*k,'#4a1f3a55');wobble(c,fx,y,sin(t*7+i*2)*.055,()=>{c.scale(1+sin(t*11+i)*.04,1-sin(t*11+i)*.05);picture(c,'vlam',0,-h*k/2,h*k)})}
      if(u>2.5&&u<4.7){const q=mid((u-2.5-i*.2)/1.9,0,1);puff(c,fx-10+sin(t*3+i)*7,y-46-q*96,58+q*34,.85*sin(q*PI))}
    }
    car();
    if(u>1.8&&u<4)for(let i=0;i<34;i++){
      const p=(t*1.5+i*.618)%1,r=4+i*7%5*1.5;if((u-1.8)*1.5<p||(u>3.65&&(u-3.65)*3>p))continue;
      oval(c,lerp(from[0],322,p)+sin(i*7)*(3+p*13),lerp(from[1],y-44,p)-4*66*p*(1-p)+cos(i*5)*(3+p*11),r,r*1.12,i%3?'#53c4ff':'#a5e6ff',i%3?'#e9fbff':null,2);
    }
    if(u>4&&u<5.8)picture(c,'ster',306,y-104-ramp(u,4,4.6)*40,64*ramp(u,4,4.35));
  }
  function nabbed(c,t,y){
    const u=t%6.4,hit=2.9,got=u>hit,run=min(u,hit)/hit,x=lerp(-50,306,run),bx=lerp(-300,176,run**.9);
    if(!got){
      wobble(c,x,y-abs(sin(t*10))*11,sin(t*10)*.05,()=>stands(c,'buit',0,0,212));
      wobble(c,bx,y+8-abs(sin(t*8.5))*16,sin(t*8.5)*.07,()=>stands(c,'dog',0,0,112));
    }else{
      const k=u-hit,hop=k<.7?sin(k/.7*PI)*46:abs(sin(k*6))*5;
      stands(c,'zit',318,y-hop,154,false,k<.7?0:52);stands(c,'kaas',244,y+34,42,false,34);
      stands(c,'car2',128,y+12-abs(sin(k*7))*7,172,true,62);
      for(let i=0;i<5;i++){const q=i*TAU/5+t*2.6;picture(c,'ster',326+cos(q)*54,y-164-hop+sin(q)*14,26*min(1,k*4))}
      if(k<.5){c.globalAlpha=1-k*2;for(let i=0;i<9;i++)sparkle(c,262+cos(i*.7)*k*190,y-84+sin(i*.7)*k*170,15,'#fff27a');c.globalAlpha=1}
    }
    const fade=max(0,(u-6.05)/.35,1-u/.3);if(fade>0){c.fillStyle=`rgb(255 253 241/${min(1,fade)})`;c.fillRect(0,0,400,540)}
  }
  // On the page after the game.
  function prize(c){
    rainbow(c,190,262,146,.85);stands(c,'car'+chosen,182,292,chosen===2?212:206,false,chosen===2?72:112);
    picture(c,'ster',318,86,104);
    if(chosen===0){stands(c,'poes',58,294,84,false,28);stands(c,'hond',336,294,80,true,28)}else if(chosen===1)drops(c,56,232,92);else stands(c,'zit',328,296,126,false,40);
    for(const [x,y,r] of [[40,60,13],[250,34,11],[96,30,8],[362,176,9],[20,150,8]])sparkle(c,x,y,r,'#ffd83c');
  }
  function poster(){const c=$('townArt').getContext('2d');c.clearRect(0,0,520,400);c.save();c.translate(68,-46);c.scale(.8,.8);portrait(c,chosen);c.restore()}
  // Key, label and drawing for the sticker album.
  const stickers=[['cityambulance','Dierenambulance','car0'],['citytruck','Brandweerauto','car1'],['citydog','Bobbie de speurhond','car2'],
    ['citythief','Boef met kaas','buit'],['cityflame','Ondeugend vlammetje','vlam'],['citychurch','Kerktoren','toren'],['citymill','Molen','molen'],['cityboat','Rondvaartboot','rondvaart'],['citypants','Boef in onderbroek','zit'],
    ['citycat','Poes met pleister','poes'],['cityrabbit','Konijn met pleister','konijn'],['citysquirrel','Eekhoorn met pleister','eekhoorn'],['cityhedgehog','Egel met pleister','egel'],['cityduck','Eend met pleister','eend'],['citypup','Hondje met pleister','hond'],
    ['cityturtle','Schildpad met pleister','schildpad'],['cityowl','Uil met pleister','uil'],['citybear','Knuffelbeer','beer']].map(([key,name,from])=>[key,name,c=>picture(c,from,0,0,222)]);
  const guide=touch=>[['Red de dieren met de ambulance!','Blus de vlammetjes met de brandweer!','Vang de boeven met Bobbie!'][chosen],
    (touch?'Stuur met de pijltjes.\nDe roze knop is ':'Stuur met ← en →.\nDe spatiebalk is ')+(chosen===2?'blaffen en rennen!':'de sirene!'),
    'Volg de sterren. Loslaten mag: '+(chosen===2?'Bobbie rent vanzelf!':'de auto rijdt vanzelf!')];
  function result(){
    const n=a?.saved||0;
    return {points:a?.points||0,stars:a?.stars||0,win:n===jobs,title:['Dierenheld!','Brandweerheld!','Superhond!'][chosen],detail:[(a?.animals||0)+' dieren gered',(a?.fires||0)+' vlammen geblust',n+' boeven gepakt'][chosen]};
  }

  /* ---- Fingers and keys ------------------------------------------------------------------------------------------------------------------ */
  const mine=()=>mode===10&&screenName==='run';
  $('run').addEventListener('pointerdown',e=>{if(mine()&&!e.target.closest('[data-key]'))fingers.set(e.pointerId,{x:e.clientX,y:e.clientY})});
  $('run').addEventListener('pointermove',e=>{const f=fingers.get(e.pointerId);if(f){f.x=e.clientX;f.y=e.clientY}});
  for(const type of ['pointerup','pointercancel','lostpointercapture'])$('run').addEventListener(type,e=>fingers.delete(e.pointerId));
  window.addEventListener('blur',()=>fingers.clear());
  window.addEventListener('keydown',e=>{
    if(!mine()||e.ctrlKey||e.altKey||e.metaKey||!['ArrowDown','KeyS'].includes(e.code))return;
    e.preventDefault();e.stopImmediatePropagation();held.add(e.code);if(!e.repeat)taps.add(e.code);
  });
  // Fetch the town while the child is still choosing.
  document.addEventListener('click',e=>{if(e.target.closest('button')?.dataset.game==='10')load().catch(()=>{})});
  return {lobby:'towns',list,start,resize,update,draw,guide,preview,tile,portrait,prize,result,stickers,picture,hearts:false,buttons:false,get state(){return a},get town(){return town}};
})();
