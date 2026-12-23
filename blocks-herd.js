'use strict';
// Bobbies Blokkenwereld, part 7: what everybody is up to. The animals stroll, eat and sleep, the heroes help with building,
// and butterflies, fireflies and a bird come by themselves.
const BlockHerd=(()=>{
  const {N,H,TOP,cube,at,spot,inside,compass}=BlockWorld,K=BlockWalk,{species}=BlockLife,{clamp,mix,jump}=BlockScene;
  const TAU=Math.PI*2,{sin,cos,abs,floor,min,max,hypot,random,PI}=Math,ease=(dt,v)=>1-Math.exp(-dt*v);
  let world=null,now=0,heroes=[],gone=[],tell=()=>{},spots={flowers:[],trees:[],beds:[],water:[]},small={wings:[],bird:null,glow:0},focus=null,led=-1;
  const turnTo=(b,yaw,dt,v=9)=>{let d=(yaw-b.yaw)%TAU;if(d>PI)d-=TAU;if(d<-PI)d+=TAU;b.yaw+=d*ease(dt,v);return abs(d)},heading=(dx,dz)=>Math.atan2(-dx,-dz);
  const kindAt=(x,y,z)=>world.get(floor(x),floor(y),floor(z)),wet=(x,h,z)=>kindAt(x,h-.02,z)===8||kindAt(x,h+.02,z)===8;
  const lamp=b=>{const x=floor(b.x),y=floor(b.y+.5),z=floor(b.z);return inside(x,y,z)?BlockScene.gl.lamps[at(x,y,z)]/15:0};

  /* ---- Bodies ---------------------------------------------------------------------------- */
  const bodies={};
  for(const kind in species){
    const s=species[kind],z=s.size||1,slow=kind==='slak';
    bodies[kind]={wide:(s.long?.30:.17)*z,high:s.high*z,step:slow?1.06:.34,hop:!slow,doors:false,fence:1.6,float:s.swims?.80:undefined,wets:!!s.swims,bounce:true,drop:3};
  }
  // How tall and wide somebody is for the finger, and where the middle is.
  const sizeOf=b=>b.id===undefined?{high:bodies[b.kind].high*(b.size||1),wide:species[b.kind].long?.62:.40}:b.id===2?{high:.95,wide:.55}:{high:1.7,wide:.42};
  const kid={wide:.24,high:1.5,step:.34,hop:true,doors:true,climbs:true,wets:true},who=[kid,kid,{...kid,wide:.28,high:.85}],pace=[[1.9,4.1],[2,4.3],[2,4.8]];

  /* ---- Animals ----------------------------------------------------------------------------- */
  function enter(kind,x,y,z,more={}){
    const b=BlockLife.animal(kind,x,y,z,{vy:0,floor:true,born:now,size:.92+random()*.16,goal:null,friend:0,...more});world.beasts.push(b);return b;
  }
  // An animal that has to go floats away in a soap bubble.
  function leave(b){const i=world.beasts.indexOf(b);if(i>=0)world.beasts.splice(i,1);gone.push(b);b.left=now;b.goal=null;tell('bubble',b)}
  function comeBack(b){gone=gone.filter(o=>o!==b);if(b.left!==undefined){b.x=b.home?.[0]??b.x;b.y=b.home?.[1]??b.y;b.z=b.home?.[2]??b.z}delete b.left;b.born=now;b.tilt=0;if(!world.beasts.includes(b))world.beasts.push(b)}
  function stroll(b,w,dist){
    for(let t=0;t<7;t++){
      const a=b.yaw+(random()-.5)*(t<3?2.2:TAU),dx=-sin(a),dz=-cos(a);let x=b.x,z=b.z,y=b.y,far=0;
      for(let q=.4;q<=dist;q+=.4){
        const nx=b.x+dx*q,nz=b.z+dz*q,h=K.ground(world,nx,nz,y,w,w.hop?1.08:w.step);
        if(h<0||y-h>1.1||!K.fits(world,nx,nz,h,w)||!w.wets&&!b.wet&&wet(nx,h,nz))break;
        if([1,-1].some(s=>K.ground(world,nx+s*w.wide*1.5,nz,h,w)<0||K.ground(world,nx,nz+s*w.wide*1.5,h,w)<0))break;
        x=nx;z=nz;y=h;far=q;
      }
      if(far>.7)return {x,z,y};
    }
    return null;
  }
  function near(list,b,reach){let best=null,d=reach;for(const p of list){const q=hypot(p[0]+.5-b.x,p[2]+.5-b.z)+abs(p[1]-b.y)*.8;if(q<d){d=q;best=p}}return best}
  function beast(b,dt,dark){
    const s=species[b.kind],w=bodies[b.kind];
    b.wait-=dt;b.joy=max(0,b.joy-dt);b.friend=max(0,b.friend-dt);b.awake=max(0,(b.awake||0)-dt);
    b.blink=b.blink>0?b.blink-dt:random()<dt*.28?.16:0;
    if(b.held){b.goal=null;b.wait=1;b.drowsy=0;b.sleep=mix(b.sleep,0,ease(dt,8));b.go=mix(b.go,1,ease(dt,10));b.phase+=dt*11;b.air=b.stretch=0;b.joy=.4;b.wet=false;b.flying=0;return}
    const tired=dark&&!b.awake&&b.joy<=0&&!(b.friend>0)&&b.floor!==false&&(!b.wet||w.wets);
    b.drowsy=tired?(b.drowsy||0)+dt:0;const nap=b.drowsy>1+b.seed*5?1:0;b.sleep=mix(b.sleep,nap,ease(dt,3));if(nap&&b.sleep>.97)b.sleep=1;
    if(nap&&b.sleep>.9&&random()<dt*.55)tell('zzz',b);
    let dx=0,dz=0,v=0;
    if(!nap){
      const h=led>=0?heroes[led]:null;
      if(b.friend>0&&h){const d=hypot(h.x-b.x,h.z-b.z);b.goal=d>1.5?{x:h.x,z:h.z,y:h.y}:null;if(!b.goal){b.wait=.3;turnTo(b,heading(h.x-b.x,h.z-b.z),dt,5)}}
      else if(!b.goal&&b.wait<0){
        const r=random(),pond=s.swims&&!b.wet&&near(spots.water,b,7),tree=b.kind==='langnek'&&r<.4&&near(spots.trees,b,6);
        if(pond&&r<.6)b.goal={x:pond[0]+.3+random()*.4,z:pond[2]+.3+random()*.4,y:pond[1]+.8};
        else if(tree){const a=random()*TAU;b.goal={x:tree[0]+.5+cos(a)*1.25,z:tree[2]+.5+sin(a)*1.25,y:tree[1],eat:tree}}
        else if(r<.72)b.goal=stroll(b,w,s.long?4.5:3.2);
        b.wait=b.goal?0:1+random()*2.5;b.mood=random();b.since=now;
      }
      if(b.goal){
        dx=b.goal.x-b.x;dz=b.goal.z-b.z;const d=hypot(dx,dz);
        if(d<(b.friend>0?1.4:.16)||b.stop&&now-b.since>.4||now-b.since>9){
          if(b.goal.eat&&d<.8){b.munch=2.4;b.meal=b.goal.eat}
          b.goal=null;b.wait=1.2+random()*3.6;b.stop=false;dx=dz=0;
        }else{const off=turnTo(b,heading(dx,dz),dt,s.long?4:8);v=(s.speed*(b.friend>0?1.9:1))*clamp(1.25-off,0,1)*min(1,.4+d)}
      }
    }
    if(b.munch>0){b.munch-=dt;turnTo(b,heading(b.meal[0]+.5-b.x,b.meal[2]+.5-b.z),dt,4);if(random()<dt*3)tell('munch',b);b.goal=null}
    const y=b.y;K.step(b,world,w,dt,dx,dz,v,(name,power)=>{if(name==='bounce'||name==='splash')tell(name,b,power);if(name==='hop'&&b.stop)b.stop=false});
    const moves=v>.05&&!b.stop;b.go=mix(b.go,moves?1:0,ease(dt,8));b.phase+=dt*s.step*(moves?.6+.4*v/s.speed:0);
    b.rise=mix(b.rise,(b.y-y)/max(dt,.001),.3);
    b.air=s.hop&&b.floor?s.hop*abs(sin(b.phase))*b.go:0;b.stretch=s.frog?(b.floor?abs(sin(b.phase))*b.go:.9):0;
    if(b.kind==='beestje'){const f=b.floor&&!b.flying?0:1;b.fly=mix(b.fly,f,ease(dt,8));if(b.flying>0)b.flying-=dt;b.air=(b.flying>0?sin(min(1,b.flying)*PI/2)*.8:0)*b.fly+.02*sin(now*7)*b.fly}
    b.look=mix(b.look,moves?0:.6*sin(now*.5+b.seed*20)*(b.mood>.4?1:0),ease(dt,3));
    b.nod=mix(b.nod,b.munch>0?.45+.25*sin(now*9):!moves&&b.mood<.3&&b.wait>.5?-.55-.18*sin(now*8):0,ease(dt,4));
    b.cock=mix(b.cock,b.joy>0?sin(now*7):0,ease(dt,6));
  }
  function glad(b,time=1.4){
    b.joy=time;b.awake=6;b.goal=null;b.wait=time;if(b.kind==='beestje')b.flying=time+1;
    if(led>=0)b.friend=22;
  }

  /* ---- Heroes ------------------------------------------------------------------------------ */
  function settle(){
    // Somewhere near the middle, on the grass.
    heroes=[0,1,2].map(id=>{
      const b={...BlockLife.blank(),id,vy:0,floor:true,way:[],task:null,wait:1+id*1.7,fly:0,born:now};let best=null;
      for(let q=0;q<60;q++){
        const a=random()*TAU,r=2+random()*6,x=N/2+cos(a)*r,z=N/2+sin(a)*r,y=K.ground(world,x,z,TOP+.2,who[id]);if(y<0||!K.fits(world,x,z,y,who[id])||wet(x,y,z))continue;
        const e=abs(y-TOP)*2+heroes.reduce((s,h)=>s+max(0,2-hypot(h.x-x,h.z-z)),0)+random();if(!best||e<best[0])best=[e,x,y,z];
      }
      if(best)[,b.x,b.y,b.z]=best;else{b.x=N/2;b.z=N/2;b.y=K.lift(world,N/2,N/2,TOP,who[id])}
      b.yaw=random()*TAU;return b;
    });
  }
  const walkTo=(b,p)=>{b.way=K.route(world,b,p,who[b.id]);b.since=now;return b.way};
  // Left or right of a point as the player sees it, a little to the back, so nobody stands in front of the work.
  function beside(b,p,d){
    const c=BlockScene.gl.camera.position,l=hypot(c.x-p.x,c.z-p.z)||1,u=(c.x-p.x)/l,v=(c.z-p.z)/l,s=(b.x-p.x)*v-(b.z-p.z)*u<0?-1:1;
    return {x:clamp(p.x+v*s*d-u*.4,.6,N-.6),y:p.y,z:clamp(p.z-u*s*d-v*.4,.6,N-.6)};
  }
  // Somebody comes to help: goes there and does something for a while.
  function send(id,p,act,time=1.6,more={}){
    const b=heroes[id];if(!b||led>=0||b.napping)return;
    if(b.task&&b.task.act===act&&hypot(b.task.p.x-p.x,b.task.p.z-p.z)<1.6&&abs(b.task.p.y-p.y)<2){b.task.p=p;b.task.time=max(b.task.time,time);Object.assign(b,more);return}
    if(now-(b.asked||-9)<.45)return;
    b.asked=now;b.task={p,act,time,here:false};Object.assign(b,more);b.sit=0;b.rest=0;b.wave=0;b.away=0;walkTo(b,beside(b,p,1.3));
  }
  function idle(b,dt,dark){
    b.wait-=dt;
    if(b.task){
      const t=b.task;
      if(!b.way.length||t.here){
        if(!t.here){t.here=true;b.actAt=now}
        turnTo(b,heading(t.p.x-b.x,t.p.z-b.z),dt,10);b.nod=mix(b.nod,clamp((t.p.y-b.y-(b.id===2?.4:1))*.35,-.55,.6),ease(dt,8));b.act=t.act;t.time-=dt;
        if(t.time<0){b.task=null;b.act=null;b.wait=1.5+random()*3;if(t.act==='paint'||t.act==='dig')b.joy=random()<.35?.9:0}
      }
      return;
    }
    if(b.act&&now-b.actAt>(b.actFor||1.6))b.act=null;
    // After saying hello a hero goes and stands somewhere else, so the player can reach the blocks behind.
    if(b.away&&now>b.away){b.away=0;b.wait=2;walkTo(b,beside(b,{x:b.x,y:b.y,z:b.z},3.2))}
    if(dark&&b.id===2){
      // Bobbie sleeps in his basket, or just on the grass.
      if(!b.napping&&b.wait<0){
        const bed=near(spots.beds,b,40);if(bed&&hypot(bed[0]+.5-b.x,bed[2]+.5-b.z)>.3&&(b.tried||0)<3){b.tried=(b.tried||0)+1;walkTo(b,{x:bed[0]+.5,y:bed[1]+.14,z:bed[2]+.5});b.wait=6}
        else if(!b.way.length)b.napping=true;
      }
    }else if(b.napping){b.napping=false;b.tried=0;b.wait=1}
    if(b.napping){b.sleep=mix(b.sleep,1,ease(dt,2));if(random()<dt*.5)tell('zzz',b);const bed=near(spots.beds,b,.6);if(bed)turnTo(b,BlockScene.yawOf(world.turn[at(...bed)]),dt,3);return}
    b.sleep=mix(b.sleep,0,ease(dt,4));if(!dark)b.tried=0;
    if(b.way.length||b.wait>0)return;
    const r=random();b.sit=0;
    if(r<.42||b.rest>2){
      // A walk, not too far from where the work is.
      const f=focus&&random()<.7?focus:{x:N/2,z:N/2,y:TOP},a=random()*TAU,d=2.4+random()*3.2,x=clamp(f.x+cos(a)*d,1,N-1),z=clamp(f.z+sin(a)*d,1,N-1),y=K.ground(world,x,z,TOP+1,who[b.id]);
      if(y>0&&!wet(x,y,z)&&!heroes.some(h=>h!==b&&hypot(h.x-x,h.z-z)<1.3))walkTo(b,{x,y,z});b.rest=0;b.wait=1;
    }else if(r<.60){b.act='wave';b.actAt=now;b.actFor=1.6;b.face=true;b.wait=2.6;b.rest=(b.rest||0)+1;if(b.id===2)b.happy=now+1.6}
    else if(r<.74){b.sit=1;b.wait=4+random()*4;b.face=random()<.6;b.rest=3}
    else if(r<.88&&b.id<2){
      const pal=world.beasts.filter(o=>hypot(o.x-b.x,o.z-b.z)<9&&o.sleep<.3).sort((p,q)=>hypot(p.x-b.x,p.z-b.z)-hypot(q.x-b.x,q.z-b.z))[0];
      if(pal){b.pal=pal;pal.wait=5;pal.goal=null;const d=hypot(pal.x-b.x,pal.z-b.z)||1,k=species[pal.kind].long?1.15:.75;walkTo(b,{x:pal.x+(b.x-pal.x)/d*k,z:pal.z+(b.z-pal.z)/d*k,y:pal.y})}b.wait=1.5;b.rest=(b.rest||0)+1;
    }else if(b.id===2&&r<.95){b.act='dig';b.actAt=now;b.actFor=1.1;b.wait=2;b.rest=(b.rest||0)+1}
    else{b.wait=1.5+random()*2;b.rest=(b.rest||0)+1}
  }
  function hero(b,dt,dark,o){
    const w=who[b.id],mine=b.id===led,[slow,fast]=pace[b.id];let dx=0,dz=0,v=0;
    b.joy=max(0,b.joy-dt);b.blink=b.blink>0?b.blink-dt:random()<dt*.30?.16:0;b.bark=max(0,(b.bark||0)-dt*3.2);
    if(b.held){
      // Between two fingers: arms up, and nothing else to do.
      Object.assign(b,{way:[],task:null,act:null,rests:null,napping:false,slide:null,sit:0,speed:0,climb:false,floor:false,vy:0,wait:1.6,joy:.5,away:0});b.sleep=mix(b.sleep,0,ease(dt,8));b.go=mix(b.go,0,ease(dt,8));b.fly=mix(b.fly,1,ease(dt,12));b.low=mix(b.low||0,0,ease(dt,8));b.phase+=dt*9;b.look=.5*sin(now*5);return;
    }
    if(!mine){idle(b,dt,dark);if(b.joy<=0&&!b.act&&b.napping!==true)b.nod=mix(b.nod,0,ease(dt,4))}
    else{b.sleep=mix(b.sleep,b.rests?.lie?1:0,ease(dt,3));b.nod=mix(b.nod,0,ease(dt,5));if(b.act&&now-b.actAt>(b.actFor||1.4))b.act=null}
    if(mine&&o.stick&&(o.stick[0]||o.stick[1])){b.way=[];b.rests=null;dx=o.stick[0];dz=o.stick[1];v=fast*min(1,hypot(dx,dz))}
    else if(b.way.length){
      const d=K.follow(b,world,w,b.way);
      if(d){dx=d[0];dz=d[1];const far=b.way.reduce((s,p,i)=>s+hypot(p.x-(i?b.way[i-1].x:b.x),p.z-(i?b.way[i-1].z:b.z)),0);v=mine||b.task?(far>1.6?fast:slow):slow;if(d[2]<.5)v*=max(.35,d[2]*2)}
      if(b.stop&&now-b.since>.6||now-b.since>18){b.way=[];b.stop=false}
    }
    if(v){b.sit=0;b.napping=false}
    if(mine&&o.jump&&b.floor&&!b.slide){b.vy=7.7;b.floor=false;b.rests=null;tell('jump',b)}
    const y=b.y,fell=b.floor;K.step(b,world,w,dt,dx,dz,v,(name,power)=>{
      if(name==='hop')tell('hop',b);else tell(name,b,power);if(name==='bounce'){b.joy=max(b.joy,.5);const i=at(floor(b.x),floor(b.y-.02),floor(b.z)),p=BlockScene.gl.pieces.get(i)||BlockScene.gl.pieces.get(at(floor(b.x),floor(b.y+.02),floor(b.z)));if(p)p.dip=1}
    });
    b.speed=hypot(dx,dz)>.01&&!b.stop?v:0;if(b.slide)b.speed=0;
    if(b.speed)b.moved=hypot(dx,dz)>.05?turnTo(b,heading(dx,dz),dt,11):0;else if(b.slide)turnTo(b,heading(b.ax||0,b.az||1),dt,12);
    else if(b.face&&!b.task){const c=BlockScene.gl.camera.position;if(turnTo(b,heading(c.x-b.x,c.z-b.z),dt,5)<.05&&!b.sit&&!b.act)b.face=false}
    if(b.speed)b.face=false;
    b.go=mix(b.go,b.speed||b.climb?1:0,ease(dt,10));b.run=mix(b.run,b.speed>slow*1.35?1:0,ease(dt,7));
    b.phase+=dt*(b.climb?9:b.speed?(b.run>.5?10.5:5.2+b.speed*1.3):0);
    const up=!b.floor&&!b.climb&&(b.vy>1||b.vy<-3.2)?1:0;b.fly=mix(b.fly,up,ease(dt,14));b.up=mix(b.up||0,b.climb?1:0,ease(dt,14));
    b.ride=mix(b.ride||0,b.slide?1:0,ease(dt,14));
    b.low=mix(b.low||0,b.sit||b.rests?.sit?1:0,ease(dt,8));b.seat=b.rests?.sit?1:0;
    // Look at the nearest animal, at what is being built, or just around.
    let look=.35*sin(now*.55+b.seed*20);
    if(!b.speed&&!b.napping){const p=b.pal&&hypot(b.pal.x-b.x,b.pal.z-b.z)<2.4?b.pal:o.mark&&random()<.99&&now-(o.markAt||-9)<4?o.mark:null;
      if(p){let a=(heading(p.x-b.x,p.z-b.z)-b.yaw)%TAU;if(a>PI)a-=TAU;if(a<-PI)a+=TAU;if(abs(a)<1.7)look=-a;if(b.pal===p&&!b.way.length&&!b.act&&now-(b.petted||-9)>4){b.petted=now;b.act='reach';b.actAt=now;b.actFor=1.8;turnTo(b,b.yaw+a,1,20);glad(p,1.2);tell('pet',p);b.pal=null}}}
    b.look=mix(b.look,clamp(look,-1,1),ease(dt,4));
    if(b.id===2&&b.happy>now)b.joy=max(b.joy,.05);
    if(!fell&&b.floor&&b.y<y)b.squash=1;
  }

  /* ---- Doors, chests and the like -------------------------------------------------------------- */
  function gates(){
    for(const p of BlockScene.gl.pieces.values()){
      if(p.k!==30&&p.k!==50)continue;
      const r=p.k===30?1.25:1.5,open=heroes.some(h=>abs(h.y-p.y)<1.2&&hypot(h.x-p.x-.5,h.z-p.z-.5)<r)||now<(p.held||0);
      if(open!==!!p.wish){p.wish=open?1:0;tell(p.k===30?(open?'door':'shut'):(open?'chest':'shut'),{x:p.x+.5,y:p.y,z:p.z+.5})}
    }
  }

  /* ---- Butterflies, fireflies and a bird ------------------------------------------------------- */
  const wingColors=['#ff77c2','#ffb52e','#7fd6ff','#b58cff','#ff7a5c','#8be36a'];
  function smallLife(dt,dark){
    const want=dark?0:min(7,Math.ceil(spots.flowers.length*.6));
    while(small.wings.length<want){const p=spots.flowers[floor(random()*spots.flowers.length)];small.wings.push({x:p[0]+.5,y:p[1]+4,z:p[2]+.5,yaw:random()*TAU,seed:random(),home:p,next:now+3+random()*5,color:wingColors[small.wings.length%6],size:0})}
    small.wings=small.wings.filter((b,i)=>{
      b.size=mix(b.size,i<want?1:0,ease(dt,2));if(b.size<.03&&i>=want)return false;
      if(now>b.next||world.get(...b.home)!==9){b.home=spots.flowers.length?spots.flowers[floor(random()*spots.flowers.length)]:b.home;b.next=now+4+random()*6}
      const t=now*1.3+b.seed*20,x=b.home[0]+.5+sin(t)*.9,y=b.home[1]+1.45+.35*sin(t*1.7)+.12*sin(now*9+b.seed*9),z=b.home[2]+.5+cos(t*.8)*.9,dx=x-b.x,dz=z-b.z,k=ease(dt,1.6);
      if(hypot(dx,dz)>.05)turnTo(b,heading(dx,dz),dt,4);b.x+=dx*k;b.y+=(y-b.y)*k;b.z+=dz*k;BlockLife.butterfly(b,now);return true;
    });
    if(dark){small.glow+=dt*min(9,2+spots.flowers.length*.5+spots.trees.length);while(small.glow>1){small.glow--;const l=[...spots.flowers,...spots.trees],p=l.length&&random()<.75?l[floor(random()*l.length)]:[random()*N|0,TOP-1,random()*N|0];if(world.get(p[0],TOP-1,p[2])||l.length)tell('firefly',{x:p[0]+.5+(random()-.5)*3,y:max(p[1],TOP)+.6+random()*1.6,z:p[2]+.5+(random()-.5)*3})}}
    // The bird circles around and rests on the highest point, if there is something high enough.
    const b=small.bird||(small.bird={x:N/2,y:TOP+9,z:-6,yaw:0,seed:random(),rest:0,next:now+7,flap:0});
    const top=spots.top,sit=!dark&&top&&top[1]>=TOP+4&&b.rest;
    if(now>b.next){b.rest=b.rest?0:1;b.next=now+(b.rest?14:12)+random()*8;if(b.rest&&top&&top[1]>=TOP+4)b.chirp=now+4}
    const a=now*.42,tx=sit?top[0]+.5:N/2+cos(a)*14,tz=sit?top[2]+.5:N/2+sin(a)*14,ty=sit?top[1]:TOP+8+(top?max(0,top[1]-TOP)*.6:0)+sin(now*.5);
    const dx=tx-b.x,dy=ty-b.y,dz=tz-b.z,d=hypot(dx,dy,dz),v=min(6.5,d*2.2+.2);if(d>.03){b.x+=dx/d*min(d,v*dt);b.y+=dy/d*min(d,v*dt);b.z+=dz/d*min(d,v*dt)}
    if(hypot(dx,dz)>.3)turnTo(b,heading(dx,dz),dt,5);b.flap=mix(b.flap,sit&&d<.15?0:1,ease(dt,8));if(b.chirp&&now>b.chirp&&sit&&d<.2){b.chirp=now+5+random()*6;tell('chirp',b)}
    if(!dark)BlockLife.bird(b,now);
  }

  /* ---- All together ----------------------------------------------------------------------------- */
  // What is where, looked up again after every change.
  function survey(){
    const s=spots={flowers:[],trees:[],beds:[],water:[],top:null};
    for(let y=6;y<H;y++)for(let z=0;z<N;z++)for(let x=0;x<N;x++){
      const k=world.kind[at(x,y,z)];if(!k)continue;
      if(k===9&&!world.get(x,y+1,z))s.flowers.push([x,y,z]);else if(k===39)s.trees.push([x,y,z]);else if(k===42)s.beds.push([x,y,z]);else if(k===8&&!world.get(x,y+1,z))s.water.push([x,y,z]);
      if(k!==40&&k!==31&&(!s.top||y+1>s.top[1]))s.top=[x,y+1,z,k];
    }
    if(s.top){const k=s.top[3];s.top[1]+=k===34?.02:k===39?2.1:k===41?.35:k===33?-.1:0}
    return s;
  }
  function open(w,hear){world=w;tell=hear;now=0;gone=[];led=-1;focus=null;small={wings:[],bird:null,glow:0};for(const b of w.beasts)b.born=-9;survey();settle()}
  function apart(){
    // Nobody stands inside somebody else.
    const all=[...world.beasts,...heroes];
    for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){
      const a=all[i],b=all[j];if(abs(a.y-b.y)>1||a.held||b.held)continue;const dx=b.x-a.x,dz=b.z-a.z,d=hypot(dx,dz)||.01,r=(sizeOf(a).wide+sizeOf(b).wide)*.62;
      if(d>=r)continue;const p=(r-d)*.08,w=o=>o.id===undefined?bodies[o.kind]:who[o.id];
      for(const [o,s] of [[a,-1],[b,1]]){if(o.id===led||o.napping||o.sleep>.5&&o.id===undefined)continue;const x=o.x+dx/d*p*s,z=o.z+dz/d*p*s;if(K.fits(world,x,z,o.y,w(o))){o.x=x;o.z=z}}
    }
  }
  // o: dark, stick, jump, mark (where was built), markAt
  function update(dt,o){
    now+=dt;const dark=o.dark;
    for(const b of world.beasts)beast(b,dt,dark);
    for(const b of heroes)hero(b,dt,dark,o);
    apart();gates();
    gone=gone.filter(b=>{const t=now-b.left;b.y+=dt*(.6+t*1.6);b.x+=sin(now*1.6+b.seed*9)*dt*.35;b.joy=.4;return t<4});
  }
  function draw(dt,dark){
    for(const b of world.beasts){const t=now-b.born;b.pop=t<.34?max(.02,jump(t/.34)):1;BlockLife.pose(b,now,lamp(b));if(b.floor!==false||b.air)BlockScene.shadow(b.x,b.y,b.z,sizeOf(b).wide*.95*b.pop)}
    for(const b of gone){const t=now-b.left;b.pop=1-.35*clamp(t,0,1);BlockLife.pose(b,now,0);BlockLife.bubble(b,sizeOf(b).high,clamp(t*3,0,1))}
    for(const b of heroes){const l=lamp(b);if(b.id===2)BlockLife.hound(b,now,dt,l);else BlockLife.kid(b,b.id,now,l);const y=b.floor?b.y:K.ground(world,b.x,b.z,b.y,who[b.id]);if(y>0)BlockScene.shadow(b.x,y,b.z,(b.id===2?.46:.34)*clamp(1-(b.y-y)*.12,.4,1))}
    smallLife(dt,dark);BlockLife.done();
  }
  // Who is under the finger, nearer than the block that was hit? In the middle of the work nobody is in the way: busy 1 leaves out the heroes, 2 the animals too.
  function touch(px,py,hit,busy=0){
    const c=BlockScene.gl.camera.position,h=BlockScene.gl.h,f=h/2/Math.tan(BlockScene.gl.camera.fov*PI/360);let best=null;
    for(const b of [...busy>1?[]:world.beasts,...busy?[]:heroes]){
      const {high,wide}=sizeOf(b),y=b.y+high*.5+(b.air||0),[sx,sy,front]=BlockScene.onScreen(b.x,y,b.z);if(!front)continue;
      const d=hypot(b.x-c.x,y-c.y,b.z-c.z),rx=max(15,wide*f/d*1.02),ry=max(15,high*.55*f/d),e=((px-sx)/rx)**2+((py-sy)/ry)**2;
      if(e<1&&(!hit||d-wide<hit.t+.35)&&(!best||d<best.d))best={b,d};
    }
    return best?.b||null;
  }
  return {open,update,draw,survey,enter,leave,comeBack,glad,send,touch,sizeOf,walkTo,bodies,who,
    get heroes(){return heroes},get spots(){return spots},get now(){return now},get gone(){return gone},
    set focus(p){focus=p},get led(){return led},set led(v){led=v;for(const b of heroes){b.task=null;b.act=null;b.way=[];b.napping=false;b.sit=0;b.rests=null;b.wait=random()*2}}};
})();
