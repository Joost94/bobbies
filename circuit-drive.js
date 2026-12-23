'use strict';
// Autoracen, part 2. How the car drives, jumps, lands and finds its way back.
// Runs in fixed steps of 1/120 second and knows nothing about drawing.
const Drive=(()=>{
  const {GRAVITY:G,lim}=Tracks;
  const TOP=34,FAST=52,GRASS=17,HALF=1.05;
  const surfaces={road:{grip:9},wood:{grip:8},cloud:{grip:7},rainbow:{grip:10,hold:true},ice:{grip:2.1}};
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const add=(a,b,k)=>{a[0]+=b[0]*k;a[1]+=b[1]*k;a[2]+=b[2]*k;return a};
  const unit=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;a[0]/=l;a[1]/=l;a[2]/=l;return a};
  const glide=(rate,dt)=>1-Math.exp(-rate*dt);

  // The road under a point: P place, T forward, N up out of the road, R right.
  const at={P:[0,0,0],T:[0,0,0],U:[0,0,0],R:[0,0,0],N:[0,0,0],i:0,x:0,h:0};
  function locate(tr,p,i,reach=14){
    let a=lim(Math.floor(i),0,tr.n-2),f=0;
    const {P,T}=tr;
    for(let k=0;k<reach;k++){
      const j=3*a;
      const len=(P[j+3]-P[j])*T[j]+(P[j+4]-P[j+1])*T[j+1]+(P[j+5]-P[j+2])*T[j+2];
      f=((p[0]-P[j])*T[j]+(p[1]-P[j+1])*T[j+1]+(p[2]-P[j+2])*T[j+2])/Math.max(.2,len);
      if(f>=1&&a<tr.n-2)a++;else if(f<0&&a>0)a--;else break;
    }
    f=lim(f,0,1);
    for(let q=0;q<3;q++){
      const j=3*a+q,k=j+3;
      at.P[q]=P[j]+(P[k]-P[j])*f;at.T[q]=T[j]+(T[k]-T[j])*f;
      at.U[q]=tr.U[j]+(tr.U[k]-tr.U[j])*f;at.R[q]=tr.R[j]+(tr.R[k]-tr.R[j])*f;
    }
    unit(at.T);unit(at.U);unit(at.R);
    const d=[p[0]-at.P[0],p[1]-at.P[1],p[2]-at.P[2]],x=dot(d,at.R),tub=tr.tub[a];
    at.i=a+f;at.a=a;at.x=x;at.h=dot(d,at.U)-tub*x*x/2;
    for(let q=0;q<3;q++)at.N[q]=at.U[q]-at.R[q]*tub*x;
    unit(at.N);
    return at;
  }
  // Look over the whole course, for a car that landed somewhere else.
  function search(tr,p){
    let best=1e9,found=0;
    for(let i=0;i<tr.n;i+=2){
      if(tr.gap[i])continue;
      const j=3*i,x=p[0]-tr.P[j],y=p[1]-tr.P[j+1],z=p[2]-tr.P[j+2],d=x*x+y*y*(y<-1?9:1)+z*z;
      if(d<best){best=d;found=i}
    }
    return found;
  }
  function make(tr,help=true){
    if(!tr.leap){
      // The last metres before every jump.
      tr.leap=new Uint8Array(tr.n);
      for(let i=1;i<tr.n;i++)if(tr.gap[i]&&!tr.gap[i-1])tr.leap.fill(1,Math.max(0,i-34),i);
    }
    const c={tr,help,events:[],taken:new Set(),time:0,done:false,next:0,falls:0,tries:0};
    place(c,tr.start,0);return c;
  }
  function place(c,i,speed){
    const l=locate(c.tr,Tracks.point(c.tr,i,0,0),i);
    c.p=[...l.P];c.f=[...l.T];c.n=[...l.N];c.v=l.T.map(v=>v*speed);
    Object.assign(c,{i,x:0,h:0,mode:'road',steer:0,boost:0,slip:0,turn:0,air:0,away:0,lost:0,wrong:0,hit:0,squash:0,speed,mat:c.tr.mat[Math.floor(i)],idle:9,fixed:0,drift:false});
  }
  // Back to the last gate, already rolling. Whoever keeps falling is carried on to the next gate.
  function respawn(c){
    const {gates,start}=c.tr,stuck=++c.tries>3,last=c.next===gates.length-1;
    if(stuck){c.tries=0;if(!last)c.next++}
    place(c,stuck&&last?gates[c.next]-14:c.next?gates[c.next-1]+1:start,c.next?19:0);
    c.falls++;c.events.push('back');if(stuck)c.events.push('carried');
  }
  // Angle between the nose and a point further along the road. Positive is right.
  const goal=[0,0,0];
  function aim(c,ahead,keep){
    const {tr}=c,i=Math.min(tr.n-2,c.i+ahead),a=Math.floor(i);
    Tracks.point(tr,i,lim(c.x*keep,-tr.hw[a]+2,tr.hw[a]-2),0,goal);
    const d=[goal[0]-c.p[0],goal[1]-c.p[1],goal[2]-c.p[2]],r=cross(c.f,c.n);
    return Math.atan2(dot(d,r),dot(d,c.f));
  }
  function step(c,dt,steer=0,brake=false){
    const {tr}=c;
    c.events.length=0;
    const before=c.i;
    if(!c.done)c.time+=dt;
    for(const k of ['boost','hit','squash'])c[k]=Math.max(0,c[k]-dt);
    // Friendly steering. It follows a bend for a moment after each touch. It also takes over, little by little,
    // when a touch would send the car over the edge or turn it far away from the road. Being corrected costs speed,
    // so that good steering wins and holding one button does not.
    let want=steer,risk=0;
    c.idle=steer?0:c.idle+dt;
    if(c.help&&c.mode==='road'){
      // Just before a jump the nose has to point straight ahead.
      const a=Math.floor(c.i),e=aim(c,8+c.speed*.32,.75),jump=tr.leap[a];
      if(!steer)want=lim(e*2,-.4,.4)*(jump?1:lim(1.5-c.idle,0,1));
      else{
        const soon=c.x+(c.v[0]*tr.R[3*a]+c.v[1]*tr.R[3*a+1]+c.v[2]*tr.R[3*a+2])*.42;
        const edge=steer*soon>0?lim((Math.abs(soon)-tr.hw[a]+3.2)/2.2,0,1):0;
        risk=Math.max(edge,jump?lim((-e*steer-.03)/.12,0,1):lim((-e*steer-.16)/.4,0,1));
        want=steer*(1-risk)+lim(e*2.6,-1,1)*risk;
      }
    }
    c.fixed+=(risk-c.fixed)*glide(3,dt);
    if(c.done){want=lim(aim(c,16,.5)*3,-1,1);brake=c.speed>4}
    c.steer+=lim(want-c.steer,-dt*(want?7.5:10),dt*(want?7.5:10));
    c.brake=brake;
    if(c.mode==='air')fly(c,dt);else roll(c,dt,brake);
    c.speed=dot(c.v,c.f);
    if(!c.done)progress(c,dt,before);
  }
  function roll(c,dt,brake){
    const {tr}=c,road=c.mode==='road',kind=road?surfaces[c.mat]:{grip:5},hold=kind.hold;
    const top=road?(c.boost?FAST:TOP)*(1-.3*c.fixed):c.boost?30:GRASS;
    let go=dot(c.v,c.f);
    // The engine is always on. Braking also loosens the back wheels for tight bends.
    let push=go<top?(c.boost?46:17.5)*(1-Math.max(0,go/top)**2)+.8:-(go-top)*(road?.62+c.fixed:2.4);
    if(brake)push=go>1?-25:go>-7?-14:0;
    add(c.v,c.f,push*dt);
    if(c.n[1]<.999){
      // Gravity along the slope.
      const k=G*(hold?.16:.72)*dt,dn=c.n[1];
      add(c.v,c.n,dn*k);c.v[1]-=k;
    }
    go=dot(c.v,c.f);
    const bite=brake&&go>12;
    const rate=c.steer*Math.min(2.5,Math.abs(go)/7)*lim((bite?52:35)/Math.max(9,Math.abs(go)),0,2.5)/2.5*Math.sign(go||1);
    c.turn=rate;
    let right=cross(c.f,c.n);
    add(c.f,right,rate*dt);unit(c.f);
    right=cross(c.f,c.n);
    // Tyres turn a sideways slide back into forward speed.
    const slide=dot(c.v,right),grip=kind.grip*(bite?.36:1),keep=slide*(1-glide(grip,dt));
    add(c.v,right,keep-slide);
    add(c.v,c.f,Math.abs(slide-keep)*.42*Math.min(1,Math.abs(slide)/Math.max(6,go))*Math.sign(go||1));
    c.slip=slide;
    c.drift=Math.abs(slide)>4.6;
    const speed=Math.hypot(...c.v);
    add(c.p,c.v,dt);
    if(road)onRoad(c,dt,speed);else onGrass(c,dt);
  }
  function onRoad(c,dt,speed){
    const {tr}=c,l=locate(tr,c.p,c.i),a=l.a,hw=tr.hw[a];
    c.i=l.i;c.x=l.x;c.mat=tr.mat[a];
    if(tr.gap[a]){lift(c);return}
    const side=Math.sign(l.x),wall=tr.rail[a]&(side<0?1:2),edge=hw-HALF;
    if(wall&&Math.abs(l.x)>edge&&Math.abs(l.x)<hw+2){
      // Slide along the soft rail and turn the nose back to the road.
      add(c.p,l.R,side*edge-l.x);c.x=side*edge;
      const out=dot(c.v,l.R)*side;
      if(out>0){
        add(c.v,l.R,-side*out*1.18);
        const loss=lim(out*.016,0,.3);c.v=c.v.map(v=>v*(1-loss));
        if(out>3.4&&!c.hit){c.events.push('hit');c.hit=.3;c.bump=side*Math.min(1,out/14)}
      }
      const nose=dot(c.f,l.R)*side;
      if(nose>-.03){add(c.f,l.R,-side*(nose+.03)*glide(11,dt));unit(c.f)}
      if(dot(c.f,l.T)<.2)add(c.f,l.T,dt*3);
      // Leaning on the rail is safe but slow.
      const kind=c.help&&c.idle<1.5,rub=dot(c.v,l.T)-(kind?25:17);if(rub>0)add(c.v,l.T,-rub*glide(kind?1.1:1.7,dt));
    }else if(Math.abs(l.x)>hw+.15){
      if(l.P[1]<.75&&l.U[1]>.94){c.mode='grass';c.n=[0,1,0];c.events.push('rough')}else lift(c);
      return;
    }
    const now=Math.hypot(...c.v),kind=surfaces[c.mat];
    // Does the road bend away faster than the car can follow?
    if(!kind.hold&&tr.kn[a]*now*now+G*l.N[1]<-1.5){lift(c);return}
    locate(tr,c.p,c.i);
    add(c.p,at.N,-at.h);
    add(c.v,at.N,-dot(c.v,at.N));
    // Following a bend costs no speed.
    const flat=Math.hypot(...c.v)||1;c.v=c.v.map(v=>v*now/flat);
    c.n=[...at.N];add(c.f,c.n,-dot(c.f,c.n));unit(c.f);
    c.h=0;
    for(const pad of tr.pads){
      if(c.i<pad.i||c.i>pad.i+pad.len||pad.w&&Math.abs(c.x-pad.x)>pad.w)continue;
      if(c.boost<.9){c.events.push('boost');add(c.v,c.f,Math.max(0,Math.min(9,FAST-now)))}
      c.boost=1.25;
    }
  }
  function onGrass(c,dt){
    const {tr}=c;
    c.p[1]=0;c.v[1]=0;c.n=[0,1,0];c.f[1]=0;unit(c.f);
    let l=locate(tr,c.p,c.i);
    if(Math.abs(l.x)>tr.hw[l.a]+5||Math.abs(l.h)>3)l=locate(tr,c.p,search(tr,c.p));
    c.i=l.i;c.x=l.x;
    const near=Math.abs(l.x)<tr.hw[l.a]&&!tr.gap[l.a];
    if(near&&l.h>-.8&&l.h<.4&&l.U[1]>.9){
      c.mode='road';c.p=add([...c.p],l.N,-l.h);c.n=[...l.N];c.mat=tr.mat[l.a];c.away=0;return;
    }
    // Nothing to climb back onto nearby? Then go back to the last gate.
    c.away+=dt*(l.P[1]>1.1||Math.abs(l.x)>32?1:Math.abs(l.x)>tr.hw[l.a]+9?.34:.12);
    if(c.away>.75)respawn(c);
  }
  function lift(c){c.mode='air';c.air=0;c.events.push('air')}
  function fly(c,dt){
    const {tr}=c;
    c.air+=dt;c.boost=Math.max(0,c.boost-dt*.4);
    c.v[1]-=G*dt;
    // A touch of steering in the air.
    const right=cross(c.f,[0,1,0]);
    add(c.v,right,c.steer*7*dt);add(c.f,right,c.steer*.4*dt);
    add(c.p,c.v,dt);
    let l=locate(tr,c.p,c.i);
    // With help on, a kind breeze blows the car back above the road.
    if(c.help&&!c.done&&Math.abs(l.x)<tr.hw[l.a]+7&&l.U[1]>.8)add(c.v,l.R,(lim(-l.x*1.1,-7,7)-dot(c.v,l.R))*glide(2.6,dt));
    if(Math.abs(l.x)>tr.hw[l.a]+1.5||Math.abs(l.h)>9){
      const other=search(tr,c.p);
      if(Math.abs(other-c.i)>8){l=locate(tr,c.p,other);if(Math.abs(l.x)>tr.hw[l.a]+1||Math.abs(l.h)>9)l=locate(tr,c.p,c.i)}
    }
    c.i=l.i;c.x=l.x;c.h=l.h;
    // Turn the belly towards the road and the nose along the flight.
    const flying=unit([...c.v]);
    const up=Math.abs(l.x)<tr.hw[l.a]+3&&l.U[1]>.5?l.U:[0,1,0];
    c.n=unit(c.n.map((v,q)=>v+(up[q]-v)*glide(2.6,dt)));
    add(c.f,flying,glide(1.6,dt));add(c.f,c.n,-dot(c.f,c.n));unit(c.f);
    if(!tr.gap[l.a]&&l.U[1]>.1&&Math.abs(l.x)<tr.hw[l.a]+.35&&l.h<=0&&l.h>-1.15&&dot(c.v,l.N)<2){
      const fall=-dot(c.v,l.N),now=Math.hypot(...c.v);
      add(c.p,l.N,-l.h);add(c.v,l.N,fall);
      const flat=Math.hypot(...c.v)||1;c.v=c.v.map(v=>v*Math.max(flat,now*.96)/flat);
      c.n=[...l.N];add(c.f,c.n,-dot(c.f,c.n));unit(c.f);
      c.mode='road';c.mat=tr.mat[l.a];c.h=0;
      if(c.air>.16){c.events.push('land');c.squash=Math.min(.3,.12+fall*.012)}
      return;
    }
    if(tr.def.world===3?c.p[1]<l.P[1]-26||c.p[1]<-30:false){respawn(c);return}
    if(c.p[1]<=0&&tr.def.world!==3){
      c.p[1]=0;c.v[1]=0;c.mode='grass';c.n=[0,1,0];c.away=l.P[1]>1.1?.2:0;
      c.f[1]=0;unit(c.f);if(c.air>.16){c.events.push('land');c.squash=.25}
    }
  }
  function progress(c,dt,before){
    const {tr}=c,gate=tr.gates[c.next];
    tr.stars.forEach((s,k)=>{
      if(c.taken.has(k)||Math.abs(s.i-c.i)>5)return;
      const d=(s.pos[0]-c.p[0])**2+(s.pos[1]-c.p[1]-c.n[1]*.7)**2+(s.pos[2]-c.p[2])**2;
      if(d>5.3)return;
      c.taken.add(k);c.star=s;c.events.push('star');
      if(c.speed<FAST-4)add(c.v,c.f,1.1);
    });
    if(c.i>=gate){
      if(before<gate+3&&c.i<gate+14&&Math.abs(c.x)<tr.hw[Math.floor(c.i)]+4){
        const last=c.next===tr.gates.length-1;
        c.split=c.time-dt*lim((c.i-gate)/Math.max(.01,c.i-before),0,1);
        c.next++;c.lost=c.tries=0;
        if(last){c.done=true;c.time=c.split;c.events.push('finish')}else c.events.push('gate');
      }else if((c.lost+=dt)>.9){c.events.push('missed');respawn(c)}
    }
    // Turned around? A little help after a moment.
    const l=dot(c.f,[tr.T[3*Math.floor(c.i)],tr.T[3*Math.floor(c.i)+1],tr.T[3*Math.floor(c.i)+2]]);
    c.wrong=l<-.25&&c.mode!=='air'?c.wrong+dt:0;
    if(c.wrong>2.4)respawn(c);
  }
  // A driver that follows the middle and slows down for tight bends. Used for tests and for the demo.
  function pilot(c,skill=1){
    const {tr}=c,v=c.speed,e=aim(c,6+v*.27,.2);
    let limit=99;
    for(let d=2;d<v*1.25;d+=3){
      const j=Math.min(tr.n-1,Math.floor(c.i+d)),k=Math.abs(tr.kg[j]);
      if(k<.004)continue;
      limit=Math.min(limit,Math.sqrt((33*skill/k)+2*19*Math.max(0,d-5)));
    }
    return {steer:lim(e*3.4,-1,1),brake:v>limit+1.5};
  }
  return {make,step,respawn,locate,pilot,surfaces,TOP,FAST,at};
})();
if(typeof module==='object')module.exports=Drive;
