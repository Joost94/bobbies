'use strict';
// Autoracen, part 4. The game itself: choosing a course, countdown, camera, clock, hare and cups.
// The 3D library and the models are large, so they are fetched when a player picks this game.
const Circuit=(()=>{
  const {levels,point}=Tracks,W=CircuitWorld,cupNames=['Bronzen beker!','Zilveren beker!','Gouden beker!'];
  const cupColors=[['#ffc48a','#d97f3c','#8f4718'],['#ffffff','#b9c6dc','#64748f'],['#fff28a','#ffbe1a','#b86a00']];
  const lerp=(a,b,k)=>a+(b-a)*k,version=(document.currentScript?.src||'').split('?')[1]||'';
  let a=null,at=0,quick=false,loading=null,drawn=0;

  /* ---- Best times and settings ---------------------------------------------------------- */
  const KEY='racepret-v1';
  let saved={help:true,best:{},stars:{}};
  try{
    const v=JSON.parse(localStorage.getItem(KEY)||'{}');
    if(v&&typeof v==='object'){
      saved.help=v.help!==false;
      for(const {id} of levels){
        if(Number.isFinite(v.best?.[id])&&v.best[id]>0)saved.best[id]=v.best[id];
        if(Number.isFinite(v.stars?.[id]))saved.stars[id]=v.stars[id];
      }
    }
  }catch{}
  const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(saved))}catch{}};
  const best=k=>saved.best[levels[k].id]||0;
  // 0 no cup yet, 1 bronze, 2 silver, 3 gold.
  const cup=(k,ms=best(k))=>ms?levels[k].time.filter(s=>ms<=s*1000).length:0;
  const open=k=>k===0||cup(k-1)>0;
  function ghostOf(k){
    try{
      const g=JSON.parse(localStorage.getItem('racepret-ghost-'+levels[k].id)||'null');
      if(Array.isArray(g?.path)&&g.path.length%3===0&&g.path.every(Number.isFinite)&&[0,1,2].includes(g.hero))return g;
    }catch{}
    return null;
  }
  function clock(ms,digits=2){
    const unit=10**(3-digits),n=Math.floor(ms/unit+1e-6),per=10**digits,s=Math.floor(n/per);
    return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')+(digits?','+String(n%per).padStart(digits,'0'):'');
  }

  /* ---- Fetching the 3D parts ------------------------------------------------------------ */
  const parts=['three.min.js','circuit-models.js'];
  function load(){
    return loading||=(async()=>{
      while(parts.length){
        const file=parts[0];
        // Another 3D game may have fetched these already.
        if(file==='three.min.js'?typeof THREE!=='undefined':typeof CircuitModels!=='undefined'){parts.shift();continue}
        await new Promise((done,fail)=>{
          const s=document.createElement('script');s.src=file+(version?'?'+version:'');s.onload=()=>{parts.shift();done()};
          s.onerror=()=>{s.remove();fail(new Error(file))};document.head.append(s);
        });
      }
      if(!W.open($('circuit')))throw new Error('webgl');
      await Promise.all(W.gl.ready);
    })().catch(e=>{if(e.message!=='webgl')loading=null;throw e});
  }

  /* ---- The course map ------------------------------------------------------------------- */
  // One sheet with an aerial picture of every course, four in a row.
  const views=new Image();
  const cupIcon=n=>`<svg class="beker n${n}"><use href="#cup"/></svg>`;
  function list(){
    const box=$('worlds');
    if(!box.children.length){
      W.themes.forEach((theme,w)=>{
        const part=document.createElement('div');part.className='realm r'+w;part.innerHTML='<h3>'+theme.name+'</h3>';
        levels.forEach((def,k)=>{
          if(def.world!==w)return;
          const b=document.createElement('button');b.className='course';b.dataset.course=k;
          b.innerHTML=`<canvas width="400" height="225"></canvas><b class="nr">${k+1}</b><span class="goal"></span><span class="title">${def.name}</span>`;part.append(b);
        });
        box.append(part);
      });
      views.src='assets/racebanen.webp'+(version?'?'+version:'');
      views.decode().then(()=>box.querySelectorAll('canvas').forEach((c,k)=>c.getContext('2d').drawImage(views,k%4*400,Math.floor(k/4)*225,400,225,0,0,400,225))).catch(()=>{});
    }
    const next=levels.findIndex((_,k)=>open(k)&&!cup(k));
    box.querySelectorAll('.course').forEach((b,k)=>{
      const def=levels[k],free=open(k),n=cup(k),goal=clock(def.time[0]*1000,0);
      b.disabled=!free;b.classList.toggle('next',k===next);
      b.querySelector('.goal').innerHTML=!free?'<svg><use href="#lock"/></svg>':n?cupIcon(n)+clock(best(k)):'<svg><use href="#timer"/></svg>'+goal;
      b.setAttribute('aria-label',`Baan ${k+1}, ${def.name}. `+(!free?'Nog op slot':n?`${cupNames[n-1]} Beste tijd ${clock(best(k))}`:`Haal ${goal}`));
    });
    assist();notice('');load().catch(sorry);
  }
  const notice=text=>{$('courseNote').textContent=text};
  function sorry(e){
    notice(e.message==='webgl'?'De 3D-wereld werkt niet op dit apparaat. Probeer een andere browser.':'Het laden lukte niet. Tik nog eens op een baan.');
  }
  function assist(){
    $('assist').setAttribute('aria-pressed',String(saved.help));$('assist').querySelector('span').textContent='Stuurhulp '+(saved.help?'aan':'uit');
  }
  async function pick(k){
    at=k;quick=false;
    const b=$('worlds').querySelector(`[data-course="${k}"]`);b?.classList.add('busy');
    try{
      await load();
      // Let the pressed button show before the world is built.
      await new Promise(done=>requestAnimationFrame(()=>setTimeout(done,20)));
      if(screenName==='tracks'||screenName==='end')go('run');
    }catch(e){if(screenName!=='tracks')go('tracks');sorry(e)}
    b?.classList.remove('busy');
  }

  /* ---- Starting a run ------------------------------------------------------------------- */
  function start(){
    const def=levels[at],same=a&&a.def===def&&a.hero===chosen&&W.scene;
    if(!same){
      // One 3D world at a time saves memory on phones.
      if(typeof CityWorld!=='undefined')CityWorld.close?.();
      if(typeof SlideWorld!=='undefined')SlideWorld.close?.();
      W.hero=chosen;a={def,hero:chosen,tr:W.build(def),car:W.racer(chosen),hare:W.hare()};
      W.scene.add(a.car.car,a.car.parts.shadow,a.hare.car,a.hare.parts.shadow);
      a.pace=practice(a.tr);
    }
    if(a.ghost){W.scene.remove(a.ghost.v.car);a.ghost=null}
    const g=ghostOf(at);
    if(g){a.ghost={path:g.path,v:W.racer(g.hero,true)};W.scene.add(a.ghost.v.car)}
    const c=Drive.make(a.tr,saved.help),n=cup(at);
    Object.assign(a,{at,c,was:copy(c),phase:'count',t:0,said:-1,quick:quick||reduced,goal:Math.min(2,n),before:best(at),path:[],
      shown:{},smoke:0,shake:0,note:0,late:false,side:1,lane:a.tr.hw[a.tr.start]*.5,orbit:0,joy:false,opened:false,frames:[],view:null,drift:false});
    a.limit=def.time[a.goal]*1000;quick=true;
    for(let k=0;k<a.tr.gates.length;k++)W.passed(k,false);
    wipe();
    $('race').hidden=false;$('race').dataset.phase='count';
    $('aim').innerHTML=cupIcon(a.goal+1)+clock(a.limit,0);
    $('big').textContent='';$('intro').className=a.quick?'':'show';
    $('introName').textContent=def.name;$('introNr').textContent='Baan '+(at+1);
    $('introGoal').innerHTML=n<3?`Wees er vóór de haas: <b>${clock(a.limit,0)}</b>`:`Versla je eigen tijd: <b>${clock(best(at))}</b>`;
    if(!a.quick)$('intro').querySelector('i').innerHTML=cupIcon(a.goal+1);
    marks();resize();drawn=0;
  }
  const copy=c=>({p:[...c.p],f:[...c.f],n:[...c.n]});
  function again(){if(screenName!=='run')return;quick=true;start();lastFrame=performance.now();remainder=0;draw()}
  // The hare follows the line of a practised driver, stretched to the time of the cup.
  function practice(tr){
    const c=Drive.make(tr,true),path=[];let t=0;
    while(!c.done&&t<150){
      if(Math.round(t*120)%12===0)path.push(c.i);
      const q=Drive.pilot(c);Drive.step(c,1/120,q.steer,q.brake);t+=1/120;
    }
    path.push(tr.finish);return {path,time:c.time};
  }
  function hareAt(ms){
    const {path,time}=a.pace,u=ms/a.limit*time*10,k=Math.floor(u);
    if(k>=path.length-1)return Math.min(a.tr.finish+15,a.tr.finish+(u-path.length+1)*2.2);
    return lerp(path[k],path[k+1],u-k);
  }

  /* ---- Playing -------------------------------------------------------------------------- */
  const down=(...names)=>{const p=[...pointers.values()];return names.some(k=>held.has(k)||taps.has(k)||p.includes(k))};
  function update(dt){
    if(!a)return;
    a.t+=dt;
    const {c}=a;
    if(a.phase==='count')return countdown();
    const left=down('0L','ArrowLeft','KeyA'),right=down('0R','ArrowRight','KeyD'),brake=down('0F','ArrowDown','KeyS','Space')||left&&right;
    a.was=copy(c);
    if(a.phase==='race'&&Math.floor(c.time*10)>=a.path.length/3)a.path.push(Math.round(c.i*10),Math.round(c.x*20),Math.round(c.h*20));
    Drive.step(c,dt,Number(right)-Number(left),brake);
    for(const e of c.events)happen(e);
    trail(dt);
    Sound.motor(a.phase==='race'?Math.min(1.5,Math.abs(c.speed)/34+(c.mode==='air'?.25:0)):Math.max(0,c.speed/34));
    if(a.phase==='race'){
      if(!a.late&&c.time*1000>a.limit){a.late=true;if(a.goal===0)toast('De haas is er al. Rij lekker door!')}
      if(c.wrong>1&&!a.turned){a.turned=true;toast('Draai om!')}else if(!c.wrong)a.turned=false;
      if(c.brake&&c.speed>16&&!a.braked)Sound.fx('brake');a.braked=c.brake;
    }else if(a.t>(reduced?1.4:3.1))go('end');
  }
  function countdown(){
    const from=a.quick?.35:1.15,step=a.quick?.42:.72,n=Math.floor((a.t-from)/step);
    if(a.t<from||n===a.said)return;
    a.said=n;
    if(n<3){big(String(3-n));Sound.fx('tick');return}
    big('Start!','go');Sound.fx('go');$('intro').className='';a.phase=$('race').dataset.phase='race';a.t=0;
  }
  function happen(e){
    const {c}=a,rear=()=>[c.p[0]-c.f[0]*1.2,c.p[1]-c.f[1]*1.2+.2,c.p[2]-c.f[2]*1.2];
    if(e==='boost'){Sound.fx('boost');W.burst(rear(),12,{colors:['#fff27a','#1de9d6','#ffffff'],speed:5,size:.6,life:.6,up:1})}
    else if(e==='star'){Sound.fx('star');W.burst(c.star.pos,12,{colors:['#ffe14a','#fff7c0','#ffb21f'],speed:5,size:.62,life:.7,fall:5})}
    else if(e==='air')Sound.fx('jump',a.hero);
    else if(e==='land'){Sound.fx('land',a.hero);a.shake=.3;for(let k=0;k<12;k++)W.spark(rear(),[Math.cos(k)*5,1.2,Math.sin(k)*5],'#ffffff',.9,.5,0,2,0)}
    else if(e==='hit'){Sound.fx('boing',a.hero);a.shake=.22;const s=Math.sign(c.bump);W.burst(point(a.tr,c.i,c.x+s*1.1,.6),9,{colors:['#ffffff','#ffe14a','#ff8fb0'],speed:4,size:.45,life:.45,up:1})}
    else if(e==='gate'){
      Sound.fx('gate');const k=c.next-1,i=a.tr.gates[k],lead=when(i)*a.limit/a.pace.time/1e6-c.split;W.passed(k);
      for(const s of [-1,1])W.burst(point(a.tr,i,s*(a.tr.hw[i]+.6),4.4),14,{colors:['#ff5679','#ffe355','#42ceff','#74e779'],speed:5,size:.5,life:1.1,kind:2,up:2,fall:7});
      split(lead);
    }
    else if(e==='back'){Sound.fx('lift');a.was=copy(c);a.view=null;flash();for(let k=0;k<a.tr.gates.length;k++)W.passed(k,k<c.next)}
    else if(e==='missed')toast('Oeps, de poort gemist!');
    else if(e==='carried')toast('Hop! We tillen je een stukje verder.');
    else if(e==='finish')finish();
  }
  // Time in milliseconds at which the practised driver reached this spot.
  function when(i){
    const {path}=a.pace;let k=path.findIndex(v=>v>=i);
    if(k<1)return a.pace.time*1000;
    return (k-1+(i-path[k-1])/Math.max(.01,path[k]-path[k-1]))*100;
  }
  function finish(){
    const {c}=a,ms=Math.max(1,Math.round(c.time*1000)),was=a.before,had=cup(at);
    a.ms=ms;a.phase=$('race').dataset.phase='done';a.t=0;a.joy=true;a.cup=cup(at,ms);a.record=!was||ms<was;
    a.opened=!had&&a.cup>0;
    if(a.record){
      saved.best[a.def.id]=ms;
      try{localStorage.setItem('racepret-ghost-'+a.def.id,JSON.stringify({hero:a.hero,path:a.path}))}catch{}
    }
    saved.stars[a.def.id]=Math.max(saved.stars[a.def.id]||0,c.taken.size);keep();
    big(a.cup?cupNames[a.cup-1]:'Finish!','wide');Sound.fx('flag');
    for(let k=0;k<(reduced?2:7);k++)setTimeout(()=>{
      if(a?.phase==='done'&&screenName==='run')W.burst(point(a.tr,a.tr.finish+8+k*3,(k%2?1:-1)*4.5,7),22,{speed:7,size:.6,life:1.7,kind:2,up:2,fall:5});
    },k*190);
  }
  function trail(dt){
    const {c}=a;
    if(c.mode==='air'||c.speed<5)return;
    a.smoke-=dt;if(a.smoke>0)return;
    const wheel=s=>{const r=cross(c.f,c.n);return c.p.map((v,q)=>v-c.f[q]*1.2+r[q]*s*.8+c.n[q]*.15)},drift=c.drift||c.fixed>.5||c.brake&&c.speed>14;
    if(c.mode==='grass'){for(const s of [-1,1])W.spark(wheel(s),[-c.f[0]*3+Math.random()*3-1.5,3+Math.random()*2,-c.f[2]*3+Math.random()*3-1.5],W.themes[a.def.world].grass[1],.45,.5,2,0,12);a.smoke=.05}
    else if(drift){for(const s of [-1,1])W.spark(wheel(s),[c.v[0]*.25,.8,c.v[2]*.25],c.mat==='ice'?'#dffaff':'#ffffff',.85,.55,0,1,-1);a.smoke=.035}
    else if(c.boost>0){W.spark(wheel(Math.random()*2-1),[c.v[0]*.2,1+Math.random()*2,c.v[2]*.2],['#fff27a','#1de9d6','#ff8fd0'][Math.floor(Math.random()*3)],.5,.55,1,0,4);a.smoke=.022}
    else if(c.mat==='rainbow'){W.spark(wheel(Math.random()*2-1),[c.v[0]*.15,.8,c.v[2]*.15],['#ff9ab0','#ffe355','#8ff0a0','#8fdcff','#d9a2ff'][Math.floor(Math.random()*5)],.42,.6,1,0,1);a.smoke=.05}
    else a.smoke=.03;
  }
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];

  /* ---- Words on the screen -------------------------------------------------------------- */
  const timers={};
  const pop=(id,text,cls='')=>{
    const el=$(id);el.className='';void el.offsetWidth;el.textContent=text;el.className='show '+cls;
    // Without animations nothing fades out by itself.
    if(reduced){clearTimeout(timers[id]);timers[id]=setTimeout(()=>{el.className=''},id==='big'?1100:2400)}
  };
  const big=(text,cls='')=>pop('big',text,cls);
  const toast=text=>pop('toast',text);
  function split(lead){
    const s=Math.abs(lead).toFixed(1).replace('.',',');
    pop('split',lead>=0?s+' s voor op de haas':s+' s achter de haas',lead>=0?'good':'late');
  }
  function flash(){if(!reduced)pop('blink','')}
  const wipe=()=>{for(const id of ['big','split','toast','blink'])$(id).className=''};
  function text(id,value){if(a.shown[id]!==value){a.shown[id]=value;$(id).textContent=value}}
  function hud(hare){
    const {c,tr}=a,ms=a.phase==='done'?a.ms:c.time*1000,part=i=>clamp((i-tr.start)/(tr.finish-tr.start),0,1);
    text('time',clock(ms,a.phase==='done'?2:1));text('speed',String(Math.round(Math.max(0,c.speed)*3.6)));
    const late=ms>a.limit;if(a.shown.late!==late){a.shown.late=late;$('clock').classList.toggle('late',late)}
    const mine=(part(c.i)*100).toFixed(1),its=(part(hare)*100).toFixed(1);
    if(a.shown.mine!==mine){a.shown.mine=mine;$('heroMark').style.left=mine+'%';$('done').style.width=mine+'%'}
    if(a.shown.its!==its){a.shown.its=its;$('hareMark').style.left=its+'%'}
  }
  function marks(){
    const box=$('ticks');box.replaceChildren();
    for(const g of a.tr.gates.slice(0,-1)){const i=document.createElement('i');i.style.left=((g-a.tr.start)/(a.tr.finish-a.tr.start)*100).toFixed(1)+'%';box.append(i)}
    const c=$('heroMark').getContext('2d');c.clearRect(0,0,96,96);face(c,a.hero,48,48,94);
    const h=$('hareMark').getContext('2d');h.clearRect(0,0,96,96);hareFace(h,48,48,94);
  }

  /* ---- Camera and drawing --------------------------------------------------------------- */
  const vec=()=>new THREE.Vector3();
  function state(){
    const {c,was}=a,k=a.phase==='count'?1:clamp(remainder*120,0,1),mixed=q=>c[q].map((v,i)=>lerp(was[q][i],v,k));
    return {p:mixed('p'),f:mixed('f'),n:mixed('n')};
  }
  function film(s,dt){
    const cam=W.camera,wide=cam.aspect,tall=wide<1,p=vec().set(...s.p),f=vec().set(...s.f).normalize(),n=vec().set(...s.n).normalize(),{c}=a;
    // Follow the direction of travel, so a drift shows the side of the car.
    const run=vec().set(...c.v),speed=run.length();
    if(speed>7&&run.dot(f)>0)run.normalize().lerp(f,.45).normalize();else run.copy(f);
    let v=a.view;
    if(!v||v.p.distanceTo(p)>60)v=a.view={dir:run.clone(),up:n.clone(),p:p.clone(),fov:62,dip:0,lift:0};
    v.dir.lerp(run,1-Math.exp(-dt*6.5)).normalize();v.up.lerp(n,1-Math.exp(-dt*(c.mode==='air'?2.4:7))).normalize();
    // The camera may trail a little behind the road, but never looks along its own up direction.
    v.up.addScaledVector(v.dir,-v.up.dot(v.dir)).normalize();v.p.copy(p);
    const far=(tall?8.8:7.5)+(reduced?0:clamp(speed-30,0,22)*.035),high=tall?4.3:3.35;
    const eye=p.clone().addScaledVector(v.dir,-far).addScaledVector(v.up,high),look=p.clone().addScaledVector(v.dir,8).addScaledVector(v.up,1.15);
    let fov=62+(reduced?0:clamp(speed-24,0,28)*.5);
    const side=vec().crossVectors(v.dir,v.up);
    if(a.phase==='count'&&!a.quick){
      // Swing from the driver's happy face to the back of the car.
      const u=smooth((a.t-.75)/2.35),turn=lerp(.40,Math.PI,u),r=lerp(tall?4.2:3.7,far,u),h=lerp(1.95,high,u);
      eye.copy(p).addScaledVector(v.dir,Math.cos(turn)*r).addScaledVector(side,Math.sin(turn)*r).addScaledVector(v.up,h);
      look.copy(p).addScaledVector(v.dir,lerp(.1,8,u*u)).addScaledVector(v.up,lerp(1.42,1.15,u));fov=lerp(tall?52:46,62,u);
    }else if(a.phase==='done'&&!reduced){
      const u=smooth(a.t/2.2),turn=lerp(Math.PI,.55,u),r=lerp(far,tall?5:4.7,u),h=lerp(high,2.0,u);
      eye.copy(p).addScaledVector(v.dir,Math.cos(turn)*r).addScaledVector(side,Math.sin(turn)*r).addScaledVector(v.up,h);
      look.copy(p).addScaledVector(v.dir,lerp(8,.2,Math.min(1,u*3.2))).addScaledVector(v.up,lerp(1.2,1.72,u));fov=lerp(62,48,u);
    }
    if(a.phase!=='count'||a.quick){
      // Stay above the road that curves up behind the car in a looping.
      const l=Drive.locate(a.tr,[eye.x,eye.y,eye.z],Math.max(0,c.i-7)),need=1.35-l.h;
      if(need>0&&need<6&&Math.abs(l.x)<a.tr.hw[l.a]+1&&!a.tr.gap[l.a])eye.addScaledVector(vec().set(...l.N),need);
      if(a.def.world!==3&&eye.y<1)eye.y=1;
    }
    a.shake=Math.max(0,a.shake-dt);
    if(a.shake&&!reduced){const q=a.shake*a.shake*2.2;eye.addScaledVector(v.up,-Math.sin(a.shake*34)*q);look.addScaledVector(v.up,-Math.sin(a.shake*34)*q*.6)}
    // Narrow screens need a taller view to see the road on both sides.
    const least=2*Math.atan(Math.tan(Math.PI*.13)/wide)*180/Math.PI;
    v.fov+=(Math.min(92,Math.max(fov,least))-v.fov)*(a.phase==='race'?1-Math.exp(-dt*4):1);
    cam.fov=v.fov;cam.up.copy(v.up);cam.position.copy(eye);cam.lookAt(look);cam.updateProjectionMatrix();
  }
  function draw(){
    if(!a||!W.scene)return;
    const now=performance.now(),dt=drawn?clamp((now-drawn)/1000,.001,.05):1/60;adapt(drawn?now-drawn:0);drawn=now;
    const {c,tr}=a,s=state(),t=now/1000,ms=a.phase==='done'?a.ms+a.t*1000:c.time*1000;
    W.pose(a.car,{...s,steer:c.steer,speed:a.phase==='count'?0:c.speed,slip:c.slip,boost:c.boost,squash:c.squash,mode:c.mode,brake:c.brake,cheer:a.joy,see:a.phase==='race'?null:W.camera.position},dt);
    const l=Drive.locate(tr,s.p,c.i),under=Math.abs(l.x)<tr.hw[l.a]&&!tr.gap[l.a]&&l.h>-.5?[point(tr,l.i,l.x),[...l.N],Math.max(0,l.h)]:a.def.world===3?null:[[s.p[0],0,s.p[2]],[0,1,0],Math.max(0,s.p[1])];
    if(under)W.shade(a.car,under[0],under[1],s.f,under[2]);else a.car.parts.shadow.visible=false;
    const hare=hop(ms,dt);haunt(ms,dt);
    film(s,dt);W.draw(t,dt,c.taken);hud(hare);
  }
  // The hare keeps to the side where the car is not.
  const spot={p:[0,0,0],f:[0,0,0],n:[0,0,0],speed:0};
  function hop(ms,dt){
    const {tr,c}=a,i=a.phase==='count'?tr.start+3:hareAt(ms)+3,k=Math.min(tr.n-2,Math.floor(i));
    if(Math.abs(c.i-i)<16&&Math.abs(c.x)>1)a.side=c.x>0?-1:1;
    a.lane+=(a.side*(tr.hw[k]*.56)-a.lane)*(1-Math.exp(-dt*3));
    point(tr,i,a.lane,0,spot.p);
    for(let q=0;q<3;q++){spot.f[q]=tr.T[3*k+q];spot.n[q]=tr.U[3*k+q]}
    spot.speed=a.phase==='count'||i>tr.finish+14?0:28;
    W.leap(a.hare,spot,dt);
    W.shade(a.hare,tr.gap[k]?[0,-99,0]:spot.p,spot.n,spot.f,tr.gap[k]?99:a.hare.hop.position.y*2);
    return i;
  }
  // The best run so far drives along as a pale car.
  function haunt(ms,dt){
    const g=a.ghost;if(!g)return;
    const {tr}=a,u=ms/100,k=Math.floor(u),last=g.path.length/3-1;
    g.v.car.visible=a.phase==='race'&&k<last&&u>.5;if(!g.v.car.visible)return;
    const get=(j,q)=>g.path[3*j+q],i=lerp(get(k,0),get(k+1,0),u-k)/10,x=lerp(get(k,1),get(k+1,1),u-k)/20,h=lerp(get(k,2),get(k+1,2),u-k)/20;
    const p=point(tr,i,x,h),j=3*Math.min(tr.n-1,Math.floor(i)),q=point(tr,Math.min(tr.n-1,i+2.4),x,h);
    const f=[0,1,2].map(m=>q[m]-p[m]),n=[tr.U[j],tr.U[j+1],tr.U[j+2]],d=f[0]*n[0]+f[1]*n[1]+f[2]*n[2],size=Math.hypot(...f)||1;
    // Fade when it would hide the player.
    const gap=Math.hypot(p[0]-a.c.p[0],p[1]-a.c.p[1],p[2]-a.c.p[2]);g.v.car.visible=gap>2.4;
    W.pose(g.v,{p,f:f.map((v,m)=>(v-n[m]*d)/size),n,speed:30,steer:0,mode:'road'},dt);
  }
  // A slower device gets fewer pixels, never fewer frames. Sometimes fewer pixels do not help, such as on a phone that saves
  // its battery and shows 30 pictures a second anyway. Then the sharpest picture that ran just as well comes back.
  const tried=[];let floor=0;
  function adapt(ms){
    if(!ms||ms>1000||a.phase!=='race')return;
    const f=a.frames,total=list=>list.reduce((x,y)=>x+y,0);f.push(ms);
    if(f.length<8||total(f)<(tried.length?1000:1700))return;
    // The slowest few are hiccups, not the usual pace.
    const g=W.gl,n=Math.floor(f.length*.9),usual=total(f.sort((x,y)=>x-y).slice(0,n))/n;a.frames=[];
    if(usual<floor*.9)floor=0;
    if(usual<=Math.max(23,floor*1.2)){tried.length=0;return}
    tried.push([g.quality,usual]);
    if(g.quality>.45)g.quality=Math.max(.45,g.quality*(usual>40?.7:.81));
    else{floor=usual;g.quality=tried.find(([,time])=>time<usual*1.08)[0];tried.length=0}
    resize();
  }
  function resize(){
    const c=$('circuit');if(!W.gl)return;
    W.resize(c.clientWidth||innerWidth,c.clientHeight||innerHeight);
    // A frozen first frame, for example after turning the device, needs a fresh camera.
    if(a)a.frames=[];
  }

  /* ---- After the finish ----------------------------------------------------------------- */
  function result(){
    const k=a.at,last=k===levels.length-1,n=a.cup,all=levels.every((_,i)=>cup(i));
    const title=!n?a.ms<a.def.time[0]*1150?'Bijna!':'Goed gereden!':a.opened&&all?'Alle banen gehaald!':a.opened?'Nieuwe baan open!':a.record?'Nieuw record!':cupNames[n-1];
    $('nextCourse').hidden=!n||last;
    $('cups').innerHTML=a.def.time.map((s,i)=>`<span class="${n>i?'won':''}">${cupIcon(i+1)}${clock(s*1000,0)}</span>`).join('');
    return {points:a.ms,table:'7-'+a.def.id,title,win:n>0,detail:n?'':'Haal '+clock(a.def.time[0]*1000,0)+' voor de volgende baan!',stars:a.c.taken.size,labels:['Jouw tijd','Beste tijd']};
  }

  /* ---- Pictures for the menus ----------------------------------------------------------- */
  // Where each picture sits in assets/racepret.webp: x, y, width, height.
  const boxes={car0:[4,4,451,470],car1:[463,4,451,470],car2:[922,4,451,470],hare:[1381,4,360,400],scene:[4,482,619,560],back0:[631,482,337,330],back1:[976,482,337,330],back2:[1321,482,337,330],mill:[1666,482,245,330],loop:[4,1050,506,420],arch:[518,1050,485,420],balloon:[1011,1050,226,420],snail:[1245,1050,452,360],castle:[1705,1050,289,420]};
  function picture(c,name,x,y,h,flip=false){
    const b=boxes[name],im=art.racepret;if(!b||!im)return;
    const [sx,sy,sw,sh]=b,w=h*sw/sh;c.save();c.translate(x,y);if(flip)c.scale(-1,1);c.drawImage(im,sx,sy,sw,sh,-w/2,-h,w,h);c.restore();
  }
  function face(c,id,x,y,size){
    const [sx,sy,sw]=[[114,30,120],[94,452,126],[128,934,146]][id];
    oval(c,x,y,size*.48,size*.48,['#ffc4e5','#87dcff','#ffda79'][id],'#ffffff',size*.06);
    c.save();c.beginPath();c.arc(x,y,size*.45,0,TAU);c.clip();c.drawImage(art.poses,sx,sy,sw,sw,x-size/2,y-size/2,size,size);c.restore();
  }
  function hareFace(c,x,y,size){
    oval(c,x,y,size*.48,size*.48,'#c8f08a','#ffffff',size*.06);
    c.save();c.beginPath();c.arc(x,y,size*.45,0,TAU);c.clip();const [f,iw,,sx,sy,sw]=atlas.rabbit,r=art[f].width/iw;
    c.drawImage(art[f],sx*r,sy*r,sw*r,sw*r,x-size*.52,y-size*.5,size*1.04,size*1.04);c.restore();
  }
  function trophy(c,x,y,h,n){
    const [light,mid,dark]=cupColors[n-1];
    c.save();c.translate(x,y);c.scale(h/100,h/100);
    const g=band(c,-30,0,30,0,[mid,light,mid,dark]);
    for(const s of [-1,1]){c.save();c.scale(s,1);shape(c,'M24 -88 C52 -92 52 -52 18 -48 L20 -56 C40 -60 40 -82 25 -79Z',g,'#263260',3.5);c.restore()}
    shape(c,'M-30 -96 H30 C30 -62 20 -48 7 -43 V-26 H-7 V-43 C-20 -48 -30 -62 -30 -96Z',g,'#263260',3.5);
    shape(c,'M-14 -27 H14 L19 -14 H-19Z',g,'#263260',3.5);panel(c,-25,-15,50,15,4,'#7a3fc7','#263260',3.5);
    shape(c,'M0 -88 L5.6 -76 L18 -74.5 L9 -66 L11.4 -53.5 L0 -59.6 L-11.4 -53.5 L-9 -66 L-18 -74.5 L-5.6 -76Z','#ffffffd8',null);
    c.restore();
  }
  function prize(c){
    const n=a?.cup||0;
    picture(c,'car'+chosen,n?142:190,290,n?256:268);if(n)trophy(c,312,286,200,n);
    for(const [x,y,r] of [[40,60,13],[344,40,11],[96,30,8],[250,24,9],[20,170,8]])sparkle(c,x,y,r,'#ffd83c');
  }
  function tile(c){
    const [sx,sy,sw,sh]=boxes.scene;c.drawImage(art.racepret,sx,sy,sw,sh,0,0,500,452);
    for(const [x,y,r] of [[52,66,15],[452,58,13],[196,40,9],[466,232,12]])sparkle(c,x,y,r,'#fffbd0');
  }
  function portrait(c,id){
    oval(c,240,286,214,214,band(c,0,72,0,500,['#2f9bff','#a8e6ff','#fff3c4']),'white',11);
    c.save();c.clip();rainbow(c,240,430,246,.75);
    shape(c,'M20 400 Q240 330 460 400 V560 H20Z','#7ad046',null);shape(c,'M150 560 L222 372 H262 L372 560Z','#59658a','#fffbe6',9);c.restore();
    picture(c,'car'+id,240,536,462);
    for(const [x,y,r] of [[70,150,17],[414,136,20],[398,420,13]])sparkle(c,x,y,r,'#fff27a');
  }
  // A small endless road for the page that explains the game.
  function preview(c,t){
    const w=400,h=540,far=214,sway=Math.sin(t*1.15),bend=Math.sin(t*.58)*46;
    c.save();c.beginPath();c.roundRect(4,4,w-8,h-8,34);c.clip();
    c.fillStyle=band(c,0,0,0,far+20,['#2f9bff','#8fd8ff','#e6f8ff']);c.fillRect(0,0,w,far+20);
    rainbow(c,250,far+34,170,.8);
    for(let i=0;i<4;i++)puff(c,(i*151+t*9)%560-80,52+i%3*38,120+i*17,.85);
    c.fillStyle=band(c,0,far,0,h,['#a8e66c','#5fb93a']);c.fillRect(0,far,w,h-far);
    // Strips of ground, near ones large, give the feeling of speed.
    const x=(y,s)=>{const k=(y-far)/(h-far);return w/2+bend*(1-k)**2+s*(10+k*205)};
    const depth=k=>far+(h-far)*k*k,strip=(a,b,s0,s1,color)=>{c.fillStyle=color;c.beginPath();c.moveTo(x(a,s0),a);c.lineTo(x(a,s1),a);c.lineTo(x(b,s1),b);c.lineTo(x(b,s0),b);c.fill()};
    for(let i=0;i<30;i++){
      const u=(i+(t*7)%2)/28-1/28,a=depth(clamp(u,0,1)),b=depth(clamp(u+1.05/28,0,1)),odd=i%2;if(b<=a)continue;
      if(odd){c.fillStyle='#ffffff20';c.fillRect(0,a,w,b-a)}
      strip(a,b,-1,1,'#5b6685');strip(a,b,-1.13,-1,odd?'#ff4660':'#fffbea');strip(a,b,1,1.13,odd?'#ff4660':'#fffbea');
      if(odd){strip(a,b,-.36,-.31,'#eef2ff');strip(a,b,.31,.36,'#eef2ff')}
    }
    const leap=Math.abs(Math.sin(t*5.2));
    picture(c,'hare',x(372,.62),384-leap*26,92,true);
    c.save();c.translate(188+sway*46,510);c.rotate(Math.cos(t*1.15)*.05);picture(c,'back'+chosen,0,0,176);c.restore();
    c.restore();
    for(const [a,b,r] of [[36,40,12],[362,60,10],[372,300,11]])sparkle(c,a,b,r,'#fffbd0');
  }
  // Key, label and drawing for the sticker album.
  const stickers=[['racer0','Arwen in de raceauto','car0'],['racer1','River in de raceauto','car1'],['racer2','Bobbie in de raceauto','car2'],
    ['racehare','Racende haas','hare'],['raceloop','Looping','loop'],['racearch','Finish','arch'],['racesnail','Reuzenslak','snail'],['raceballoon','Luchtballon','balloon']]
    .map(([key,label,name])=>[key,label,c=>{const [,,w,h]=boxes[name],size=224*Math.min(1,h/w);picture(c,name,0,size/2,size)}]);
  stickers.push(['racecup','Gouden beker',c=>trophy(c,0,105,212,3)]);
  const table=()=>'7-'+levels[at].id;
  const guide=touch=>['Race naar de finish en versla de haas!',
    touch?'Houd links of rechts vast om te sturen. Allebei tegelijk is remmen.':'Stuur met ← en →. Rem met ↓.\nGas geven gaat vanzelf!',
    'Op tijd binnen? Dan gaat de volgende baan open!'];

  /* ---- Buttons and keys ----------------------------------------------------------------- */
  document.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b||b.disabled)return;
    if(b.dataset.game==='7')load().catch(()=>{});
    else if(b.dataset.course)pick(+b.dataset.course);
    else if(b.id==='assist'){saved.help=!saved.help;keep();assist()}
    else if(b.id==='nextCourse')pick(Math.min(levels.length-1,at+1));
    else if(b.id==='redo')again();
  });
  window.addEventListener('keydown',e=>{
    if(mode!==7||screenName!=='run'||e.ctrlKey||e.altKey||e.metaKey)return;
    const key=e.code;
    if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyA','KeyD','KeyS','KeyW','Space'].includes(key)){
      e.preventDefault();e.stopImmediatePropagation();held.add(key);if(!e.repeat)taps.add(key);
    }else if(['KeyR','Backspace','Delete','Enter','NumpadEnter'].includes(key)){
      e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;
      if(['KeyR','Backspace'].includes(key)){if(a?.phase==='race'){Drive.respawn(a.c);happen('back')}}else again();
    }
  });
  return {start,resize,update,draw,guide,preview,tile,portrait,prize,result,list,load,clock,table,levels,stickers,hearts:false,
    get state(){return a},get at(){return at},set at(k){at=k}};
})();
