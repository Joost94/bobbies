'use strict';
// Glijbaan, part 2. How a swimming ring slides: gravity, bends that push outwards, jumps, and the ufo that helps whoever falls.
// No drawing in here. A ride moves in steps of 1/120 second and tells in events what happened.
const SlideRide=(()=>{
  const {G,CATCH,lim,ease,mix,dot,sub,plus,cross,unit,point}=Slides,TAU=Math.PI*2;
  const STEER=23,SWING=2.1,DRAG=.0119,TUCK=.0094,BEAM=2.1;
  const at=(a,k,f)=>{const j=3*k,m=j+3;return [mix(a[j],a[m],f),mix(a[j+1],a[m+1],f),mix(a[j+2],a[m+2],f)]};
  // Everything about the chute at row i.
  function here(tr,i){
    i=lim(i,0,tr.n-1.001);const k=Math.floor(i),f=i-k,g=a=>mix(a[k],a[k+1],f);
    return {k,f,len:Math.max(.2,tr.S[k+1]-tr.S[k]),P:at(tr.P,k,f),T:unit(at(tr.T,k,f)),U:unit(at(tr.U,k,f)),R:unit(at(tr.R,k,f)),r:g(tr.r),left:g(tr.left),right:g(tr.right),kr:g(tr.kr),ku:g(tr.ku),gap:tr.gap[k],hold:tr.hold[k]};
  }
  // How far up the side reaches where the rider is.
  const lip=(h,a)=>a<0?h.left:h.right;
  // help: 0 none, 1 usual, up to 3 for whoever falls often.
  function make(tr,help=1){
    const c={tr,i:tr.start,v:0,a:0,u:0,mode:'sit',p:[0,0,0],vel:[0,0,0],n:[0,1,0],f:[0,0,-1],steer:0,tuck:0,brake:0,boost:0,slow:0,air:0,time:0,spin:0,stars:0,big:0,points:0,
      taken:new Set(),used:new Map(),events:[],falls:0,jumped:0,looped:0,row:0,top:0,help,base:help,next:0,turn:0,to:0,lost:0};
    place(c,here(tr,c.i));return c;
  }
  const say=(c,...e)=>c.events.push(e);
  function place(c,h){
    const s=Math.sin(c.a),q=Math.cos(c.a);
    c.p=plus(plus(h.P,h.R,h.r*s),h.U,h.r*(1-q));c.n=unit(plus(h.U.map(v=>v*q),h.R,-s));c.f=h.T;
    c.vel=plus(h.T.map(v=>v*c.v),plus(h.R.map(v=>v*q),h.U,s),c.u);
  }
  function push(c){c.mode='slide';c.v=Math.max(c.v,3.5);say(c,'go')}
  // The jump that comes next, if it is near.
  const ahead=(c,far=170)=>{const j=c.tr.jumps[c.next];return j&&j.lip-c.i<far?j:null};

  // On the lowest slide everybody is held inside. The higher the slide, the less.
  const daring=c=>lim((1.3-c.help)*1.25,0,.8);

  /* ---- Sliding -------------------------------------------------------------------------- */
  function slide(c,dt,steer,tuck,brake){
    const {tr}=c,h=here(tr,c.i),s=Math.sin(c.a),q=Math.cos(c.a),x=h.r*s,y=h.r*(1-q),v=c.v,edge=lip(h,c.a),share=Math.abs(c.a)/edge;
    const squeeze=lim(1-x*h.kr-y*h.ku,.45,2);
    // What pulls: the weight, and the bend that pushes outwards. On the way up in a looping the slide helps a little.
    const along=-G*h.T[1]*(h.hold&&h.T[1]>0?.34:1),fr=-G*h.R[1]-v*v*h.kr,fu=-G*h.U[1]-v*v*h.ku;
    const press=fr*s-fu*q+c.u*c.u/h.r;
    // On the lowest slide steering never throws anybody out. On the higher ones it can, in a bend.
    const bold=daring(c),outwards=steer*c.a>0,reach=edge>2.6?9:Math.min(1.05+bold*1.6,edge*(.86+bold*.55)),force=steer*STEER*(outwards?lim(1-Math.abs(c.a/reach)**(2+8*bold)):1+.3*Math.abs(c.a))*(1-.22*c.tuck);
    let side=fr*q+fu*s+force-SWING*c.u;
    if(edge<2.6&&share>.58&&!(outwards&&share>.95))side-=Math.sign(c.a)*(c.help-bold)*13*lim((share-.58)/.42);
    c.u+=side*dt;c.a+=c.u/h.r*dt;
    if(edge>3)c.a=Math.atan2(Math.sin(c.a),Math.cos(c.a));
    let pull=along-(DRAG+(TUCK-DRAG)*c.tuck)*v*v;
    if(c.boost>0){const d=Math.min(dt,c.boost);c.boost-=d;pull+=26*d/dt}
    if(c.slow>0){c.slow-=dt;if(v>15)pull-=17}
    if(brake&&v>10)pull-=10;
    const j=ahead(c,70);if(j&&c.help>1&&v<j.need+1)pull+=(c.help-1)*3.2;
    c.v=Math.max(v+pull*dt,h.hold?20:Math.min(v+7*dt,13));
    c.i+=c.v*dt/squeeze/h.len;c.time+=dt;
    if(c.i>=tr.end-1.01)return dive(c);
    const m=here(tr,c.i);
    if(m.gap||Math.abs(c.a)>lip(m,c.a)||press<-2.5&&!h.hold&&edge<2.8){place(c,m.gap?h:m);return leave(c,m)}
    place(c,m);
  }
  function leave(c,h){
    c.mode='fly';c.air=0;c.out=!h.gap&&Math.abs(c.a)>lip(h,c.a);c.leap=h.gap?c.tr.jumps[c.next]:null;
    if(c.leap)say(c,'jump',c.leap,c.v>=c.leap.need);
  }

  /* ---- Flying ---------------------------------------------------------------------------- */
  function fly(c,dt,steer){
    const {tr}=c;let h=here(tr,c.i);c.air+=dt;c.time+=dt;if(!c.out&&!c.leap&&c.air>.16&&c.air-dt<=.16)say(c,'hop');
    const x=dot(sub(c.p,h.P),h.R),vx=dot(c.vel,h.R),y=dot(sub(c.p,h.P),h.U);
    // A light push for steering and a soft wind towards the middle.
    const wind=steer*8-(c.out?.75*Math.max(0,c.help-daring(c)):1.5)*x-(c.out?.3:.8)*vx;
    c.vel=plus(c.vel,h.R,wind*dt);c.vel[1]-=G*dt;
    c.p=plus(c.p,c.vel,dt);
    const was=c.i;
    for(let k=0;k<2;k++){h=here(tr,c.i);const f=lim(1-dot(sub(c.p,h.P),h.R)*h.kr-dot(sub(c.p,h.P),h.U)*h.ku,.5,2);c.i=lim(c.i+lim(dot(sub(c.p,h.P),h.T)/f/h.len,-1,1),was,tr.end-1.01)}
    h=here(tr,c.i);const d=sub(c.p,h.P),X=dot(d,h.R),Y=dot(d,h.U),away=Math.hypot(X,Y-h.r),a=Math.atan2(X,h.r-Y);
    c.v=Math.max(0,dot(c.vel,h.T));c.a=a;c.n=unit(plus(c.n,h.U,dt*5));c.f=unit(c.vel);
    if(c.i>=tr.end-1.1)return dive(c);
    if(h.gap)return Y<-9&&lose(c);
    if(c.leap&&c.i>=c.leap.land){
      // Just too low is still good. Lower than that, the edge comes too soon.
      const j=c.leap;c.leap=null;c.next=tr.jumps.indexOf(j)+1;
      if(Y<-CATCH||Math.abs(X)>h.r+1.6)return lose(c);
      c.jumped++;say(c,'over',j,Y<0);
    }
    if(away>=h.r&&Math.abs(a)<=lip(h,a)+.12)return land(c,h,a);
    if(c.air>.3&&(Y<-2.5||Math.abs(X)>h.r+2.6&&Y<h.r*1.6||c.air>3.4))lose(c);
  }
  function land(c,h,a){
    c.a=lim(a,-h.left,h.right);const s=Math.sin(c.a),q=Math.cos(c.a),out=plus(h.R.map(v=>v*s),h.U,-q),hit=Math.max(0,dot(c.vel,out));
    c.v=Math.max(8,dot(c.vel,h.T));c.u=dot(c.vel,plus(h.R.map(v=>v*q),h.U,s))*.55;c.mode='slide';c.out=false;
    say(c,'land',hit,c.air);place(c,h);
  }

  /* ---- Falling, and the ufo ----------------------------------------------------------------- */
  function lose(c){
    c.mode='lost';c.lost=0;c.falls++;c.help=Math.min(3,c.help+.75);
    // Too low for the other side: the ring bounces back softly from the edge, so it does not end up under the slide.
    if(!c.out){const h=here(c.tr,c.i);c.vel=plus(c.vel,h.T,-1.08*Math.max(0,dot(c.vel,h.T)));c.vel[1]=Math.max(c.vel[1],2.5)}
    c.leap=null;c.out=false;say(c,'lost');
    // Back in the slide a little further on, never in front of a jump without a run-up.
    const {tr}=c;let i=Math.ceil(c.i)+6;while(i<tr.end-30&&(tr.gap[i]||tr.hold[i]||tr.gap[i+8]))i++;
    c.to=i;c.next=tr.jumps.filter(j=>j.lip<i).length;const j=tr.jumps[c.next];c.speed=j&&j.lip-i<75?j.need+4:24;
  }
  function lost(c,dt){
    c.lost+=dt;c.time+=dt;c.vel[1]-=G*.5*dt;c.vel=[c.vel[0]*(1-2.6*dt),c.vel[1]*(1-.9*dt),c.vel[2]*(1-2.6*dt)];c.p=plus(c.p,c.vel,dt);c.spin+=dt*4.2*(1-ease((c.lost-.55)/.5));
    if(c.lost>.95){c.mode='beam';c.turn=0;c.from=[...c.p];c.was=c.n;c.spin=c.spin%TAU;c.whirl=c.spin;say(c,'beam')}
  }
  function beam(c,dt){
    const {tr}=c;c.turn+=dt/BEAM;c.time+=dt;const h=here(tr,c.to),t=c.turn,k=ease(t/.82),drop=ease((t-.80)/.20),high=mix(3.4,0,drop),goal=plus(h.P,h.U,high);
    c.p=c.from.map((v,q)=>mix(v,goal[q],k)+(q===1?5*Math.sin(Math.PI*k)*(1-k*.4):0));c.n=unit(c.was.map((v,q)=>mix(v,h.U[q],k)));c.f=unit(c.f.map((v,q)=>mix(v,h.T[q],Math.min(1,dt*4))));
    c.spin=mix(c.whirl,TAU*Math.round(c.whirl/TAU),k);c.v=0;
    if(t>=1){c.i=c.to;c.a=c.u=0;c.v=c.speed;c.spin=0;c.mode='slide';place(c,h);say(c,'back')}
  }

  /* ---- Into the pool --------------------------------------------------------------------------- */
  function dive(c){c.i=c.tr.end-1.02;c.mode='dive';c.air=0;say(c,'dive')}
  function water(c,dt){
    c.air+=dt;
    if(c.mode==='dive'){c.vel[1]-=G*dt;c.p=plus(c.p,c.vel,dt);c.n=unit(plus(c.n,[0,1,0],dt*4));c.f=unit([c.vel[0],0,c.vel[2]]);if(c.p[1]<=0){c.p[1]=0;c.mode='float';c.air=0;c.sink=Math.min(9,-c.vel[1]);say(c,'splash',c.v)}return}
    const k=Math.exp(-dt*2.3);c.vel=[c.vel[0]*k,0,c.vel[2]*k];c.p=plus(c.p,c.vel,dt);c.p[1]=-.42*Math.exp(-c.air*1.7)*Math.sin(c.air*7)*Math.min(1,c.air*6)+.03*Math.sin(c.air*2.4);
    c.v=Math.hypot(...c.vel);c.n=unit([Math.sin(c.air*2.1)*.05,1,Math.cos(c.air*1.7)*.05]);
  }

  /* ---- What lies on the way ------------------------------------------------------------------- */
  function things(c){
    const {items}=c.tr;while(c.row<items.length&&items[c.row].i<c.i-12)c.row++;
    for(let k=c.row;k<items.length&&items[k].i<c.i+9;k++){
      const o=items[k];
      if(o.kind==='star'||o.kind==='big'){
        if(c.taken.has(k))continue;const p=plus(c.p,c.n,.7),d=Math.hypot(p[0]-o.p[0],p[1]-o.p[1],p[2]-o.p[2]);
        if(d<(o.kind==='big'?2.3:o.air?2.4:1.75)){c.taken.add(k);if(o.kind==='big')c.big++;else c.stars++;if(c.mode==='slide')c.v+=.18;say(c,o.kind,o)}
      }else if(c.mode==='slide'&&c.i>o.i-1&&c.i<o.i+o.len&&!(c.used.get(k)>c.time-1)){
        const h=c.tr.r[Math.floor(c.i)],off=Math.abs(c.a-o.a)*h;
        if(off<(o.kind==='pad'?1.75:1.35)){c.used.set(k,c.time);if(o.kind==='pad'){c.boost=.30;c.slow=0;say(c,'boost',o)}else{c.slow=.45;say(c,'slime',o)}}
      }
    }
    for(const l of c.tr.loops)if(!c.used.has(l)&&c.i>l.from+2){if(c.i<l.to)c.used.set(l,c.time),say(c,l.kind,l)}
    for(const l of c.tr.loops)if(c.used.has(l)&&!l.done?.has(c)&&c.i>l.to-3){(l.done??=new WeakSet).add(c);if(c.mode!=='lost'&&c.mode!=='beam'){c.looped++;say(c,'through',l)}}
  }

  function step(c,dt,{steer=0,tuck=false,brake=false}={}){
    c.events.length=0;c.steer+=(steer-c.steer)*(1-Math.exp(-dt*11));c.tuck+=((tuck&&!brake?1:0)-c.tuck)*(1-Math.exp(-dt*7));c.brake+=((brake?1:0)-c.brake)*(1-Math.exp(-dt*8));
    if(c.mode==='sit')return c;
    if(c.mode==='slide')slide(c,dt,steer,tuck,brake);else if(c.mode==='fly')fly(c,dt,steer);else if(c.mode==='lost')lost(c,dt);else if(c.mode==='beam')beam(c,dt);else water(c,dt);
    if(c.mode==='slide'||c.mode==='fly')things(c);
    c.help=Math.max(c.base,c.help-dt*.018);c.top=Math.max(c.top,c.v);return c;
  }

  /* ---- A rider without hands on the keys ------------------------------------------------------- */
  // skill 0: does nothing, 1: goes for every star and stripe. Used by the tests and by the demonstration.
  function pilot(c,skill=1){
    if(!skill||c.mode!=='slide'&&c.mode!=='fly')return {steer:0,tuck:false};
    const {tr}=c,h=here(tr,c.i),v=c.v,look=here(tr,c.i+v*.22),rest=Math.atan2(-G*look.R[1]-v*v*look.kr,G*look.U[1]+v*v*look.ku);let goal=lim(rest*.55,-.6,.6),best=1e9;
    for(let k=c.row;k<tr.items.length&&tr.items[k].i<c.i+v*.95;k++){
      const o=tr.items[k],far=o.i-c.i;if(far<v*.12||c.taken.has(k)||o.kind==='slime'||o.air)continue;
      const worth=far-(o.kind==='pad'?16:o.kind==='big'?10:0);if(worth<best){best=worth;goal=o.a}
    }
    if(c.mode==='fly')return {steer:Math.abs(c.a)>.25?-Math.sign(c.a)*.6:0,tuck:false};
    const s=Math.sin(c.a),q=Math.cos(c.a),lean=(-G*h.R[1]-v*v*h.kr)*q+(-G*h.U[1]-v*v*h.ku)*s,want=(goal-c.a)*h.r*15-c.u*4.4-lean*.9;
    return {steer:lim(want/STEER*skill,-1,1),tuck:Math.abs(c.a)<lip(h,c.a)*.55};
  }
  return {make,step,push,here,ahead,pilot,STEER};
})();
if(typeof module==='object')module.exports=SlideRide;
