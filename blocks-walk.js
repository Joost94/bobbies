'use strict';
// Bobbies Blokkenwereld, part 6: walking. How high the floor is, what is in the way, and how to get from here to there.
// Nothing is drawn in this file, so it can be tested without a screen.
const BlockWalk=(()=>{
  const {N,H,cube,compass,at,inside,roof}=BlockWorld,{floor,min,max,abs,hypot}=Math;
  const NOTHING=-99;

  // How high the inside of a cell reaches at one point of it: 0 is free, 1 a whole block. who: may open doors, floats on water.
  const round=(u,v,r,h)=>hypot(u-.5,v-.5)<r?h:0;
  function level(w,x,y,z,u,v,who){
    const k=w.get(x,y,z);if(!k)return 0;if(cube[k])return 1;
    switch(k){
      case 8:return w.get(x,y+1,z)===8?1:who.float??.30;
      case 30:case 31:return who.doors?0:1;
      case 32:case 34:return 1;
      case 33:{
        const h=roof(w,x,y,z).h,a=min(1.999,u*2),b=min(1.999,v*2),i=floor(a),j=floor(b),p=a-i,q=b-j,g=(m,n)=>h[m+3*n];
        return max(.04,(g(i,j)*(1-p)+g(i+1,j)*p)*(1-q)+(g(i,j+1)*(1-p)+g(i+1,j+1)*p)*q);
      }
      case 35:case 36:{const [dx,dz]=compass[w.turn[at(x,y,z)]&3];return max(.03,1-(dx>0?u:dx<0?1-u:dz>0?v:1-v))}
      case 37:return who.fence??1;
      case 38:return round(u,v,.20,1);
      case 39:return round(u,v,.19,1);
      case 42:return .14;
      case 43:return .36;
      case 44:return round(u,v,.38,.85);
      case 45:return 1;
      case 46:return .52;
      case 47:return .76;
      case 48:return .48;
      case 49:return round(u,v,.38,.7);
      case 50:return .72;
      default:return 0;
    }
  }
  // The highest floor under a point that is no more than `up` above y.
  function ground(w,x,z,y,who,up=who.step){
    const cx=floor(x),cz=floor(z);if(cx<0||cz<0||cx>=N||cz>=N)return NOTHING;
    for(let c=min(H-1,floor(y+up));c>=0;c--){const h=level(w,cx,c,cz,x-cx,z-cz,who);if(h&&c+h<=y+up+1e-4)return c+h}
    return NOTHING;
  }
  // Is there room for a body with its feet at y?
  function open(w,x,z,y,who){
    const cx=floor(x),cz=floor(z),low=y+who.step;if(cx<0||cz<0||cx>=N||cz>=N)return true;
    for(let c=max(0,floor(low));c<=floor(y+who.high-.01)&&c<H;c++){const h=level(w,cx,c,cz,x-cx,z-cz,who);if(h&&c+h>low+1e-4)return false}
    return true;
  }
  const ring=[[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,.7],[.7,-.7],[-.7,-.7]];
  // Room for the whole body, and an island under it.
  function fits(w,x,z,y,who){
    if(!open(w,x,z,y,who))return false;
    for(const [a,b] of ring)if(!open(w,x+a*who.wide,z+b*who.wide,y,who))return false;
    return ground(w,x,z,y,who)>NOTHING;
  }
  function floorOf(w,x,z,y,who,up){
    let best=ground(w,x,z,y,who,up);const r=who.wide*.62;for(let k=0;k<4;k++)best=max(best,ground(w,x+ring[k][0]*r,z+ring[k][1]*r,y,who,up));return best;
  }
  // The first place above y with room to stand, for somebody who was built in.
  function lift(w,x,z,y,who){
    for(let q=0;q<H-y;q+=.5){const h=ground(w,x,z,y+q,who);if(h>NOTHING&&h>=y-.6&&open(w,x,z,h,who))return h}
    return H;
  }
  const kindAt=(w,x,y,z)=>w.get(floor(x),floor(y),floor(z));

  /* A walker has a place, a speed and legs that hop up one block without being asked.
     tell(name,value) hears what happens: hop, land, splash, bounce, slide, climb, step. */
  const GRAVITY=20;
  function step(b,w,who,dt,dx,dz,speed,tell){
    const push=hypot(dx,dz);if(push>1e-3){dx/=push;dz/=push}
    // Built in or standing on nothing: get out on top.
    if(!open(w,b.x,b.z,b.y,who)){const up=lift(w,b.x,b.z,b.y,who);if(up>b.y+.2){b.y=up;b.vy=3.4;b.floor=false;tell('hop')}}
    const under=kindAt(w,b.x,b.y-.02,b.z)===36?36:kindAt(w,b.x,b.y+.02,b.z);
    let sx=dx*speed*push,sz=dz*speed*push;
    b.slide=false;
    if(under===36&&b.floor){
      // Down the slide, whatever the legs want.
      const i=at(floor(b.x),floor(kindAt(w,b.x,b.y-.02,b.z)===36?b.y-.02:b.y+.02),floor(b.z)),[ax,az]=compass[w.turn[i]&3];
      b.rush=min(6,(b.rush||1.5)+dt*7);sx=ax*b.rush;sz=az*b.rush;b.slide=true;
      if(ax)sz=(floor(b.z)+.5-b.z)*6;else sx=(floor(b.x)+.5-b.x)*6;
      if(!b.slid)tell('slide');
    }else if(b.rush>0){
      // A little speed is left at the bottom.
      b.rush=max(0,b.rush-dt*9);if(b.floor&&b.rush>.5){sx+=(b.ax||0)*b.rush;sz+=(b.az||0)*b.rush}
    }
    if(b.slide){b.ax=sx/hypot(sx,sz);b.az=sz/hypot(sx,sz)}
    b.slid=b.slide;
    const wet=kindAt(w,b.x,b.y+.05,b.z)===8||kindAt(w,b.x,b.y-.05,b.z)===8;if(wet&&who.float===undefined){sx*=.62;sz*=.62}
    let stop=false;b.climb=false;
    const goes=(nx,nz)=>{
      if(fits(w,nx,nz,b.y,who)){b.x=nx;b.z=nz;return true}
      return false;
    };
    const mx=sx*dt,mz=sz*dt;
    if((mx||mz)&&!goes(b.x+mx,b.z+mz)){
      const a=mx&&goes(b.x+mx,b.z),c=mz&&goes(b.x,b.z+mz);
      if(!(a&&abs(sx)>abs(sz)*.4)&&!(c&&abs(sz)>abs(sx)*.4)){
        // Something is in front: climb it, hop on it, or stop.
        const l=who.wide+.10,px=b.x+dx*l,pz=b.z+dz*l,front=w.get(floor(px),floor(b.y+.4),floor(pz));
        if(front===45&&who.climbs){b.climb=true;b.vy=2.4;b.floor=false;tell('climb')}
        else if(b.floor&&push>.1&&who.hop){
          for(const h of [.62,1.06])if(fits(w,b.x+dx*.3,b.z+dz*.3,b.y+h,who)&&open(w,b.x,b.z,b.y+h,who)){b.vy=Math.sqrt(2*GRAVITY*(h+.16));b.floor=false;tell('hop');break}
          if(b.floor)stop=true;
        }else if(b.floor)stop=true;
      }
    }
    // Up and down.
    if(!b.climb)b.vy=max(-9,b.vy-GRAVITY*dt);
    const y=b.y+b.vy*dt,f=floorOf(w,b.x,b.z,b.y,who);
    if(b.floor){
      if(f>=b.y-.55&&f>NOTHING){b.y+=(f-b.y)*(1-Math.exp(-dt*22));if(abs(f-b.y)<.004)b.y=f;b.vy=0}
      else{b.floor=false;b.vy=0}
    }else if(b.vy<=0&&f>NOTHING&&y<=f){
      const fast=-b.vy;b.y=f;b.vy=0;b.floor=true;
      const k=kindAt(w,b.x,f-.02,b.z)===43||kindAt(w,b.x,f+.02,b.z)===43;
      if(k&&who.bounce!==false){b.vy=min(12,max(8.2,fast*1.04));b.floor=false;tell('bounce')}
      else if(kindAt(w,b.x,f-.02,b.z)===8||kindAt(w,b.x,f+.02,b.z)===8)tell('splash');
      else if(fast>3)tell('land',fast);
    }else b.y=y;
    if(b.y<-3){const h=lift(w,N/2,N/2,10,who);b.x=b.z=N/2;b.y=h+3;b.vy=0;b.floor=false}
    b.stop=stop;b.wet=wet;return b;
  }

  /* ---- Finding the way ------------------------------------------------------------------- */
  // Goes from block to block and gives the middles on the way, or the nearest place that can be reached.
  function route(w,from,to,who,limit=4000){
    const key=(x,z,h)=>x+N*z+N*N*Math.round(h*4),start={x:floor(from.x),z:floor(from.z),h:from.y,d:0,back:null};
    const seen=new Map([[key(start.x,start.z,start.h),start]]),heap=[start];let best=start,near=1e9;
    const far=n=>hypot(n.x+.5-to.x,n.z+.5-to.z)+abs(n.h-to.y)*1.2,push=n=>{let i=heap.push(n)-1;while(i){const p=(i-1)>>1;if(heap[p].f<=n.f)break;heap[i]=heap[p];i=p}heap[i]=n};
    const pull=()=>{const top=heap[0],last=heap.pop();if(heap.length){let i=0;for(;;){let c=2*i+1;if(c>=heap.length)break;if(c+1<heap.length&&heap[c+1].f<heap[c].f)c++;if(heap[c].f>=last.f)break;heap[i]=heap[c];i=c}heap[i]=last}return top};
    start.f=far(start);
    const up=who.hop?1.08:who.step,reach=(n,a,b)=>{
      const x=n.x+a,z=n.z+b;if(x<0||z<0||x>=N||z>=N)return null;
      let h=ground(w,x+.5,z+.5,n.h,who,up);
      if(who.climbs&&w.get(x,floor(n.h+.4),z)===45){let c=floor(n.h+.4);while(w.get(x,c+1,z)===45)c++;h=c+1}
      if(h===NOTHING||n.h-h>(who.drop??5))return null;
      if(!open(w,x+.5,z+.5,h,who)||h<n.h&&!open(w,x+.5,z+.5,n.h,who)||h>n.h+who.step&&!open(w,n.x+.5,n.z+.5,h,who))return null;
      if(!who.wets&&w.get(x,floor(h-.01),z)===8)return null;
      return h;
    };
    let count=0;
    while(heap.length&&count++<limit){
      const n=pull();if(n.done)continue;n.done=true;const q=far(n);
      if(q<near-1e-6){near=q;best=n}if(q<.3)break;
      const side=compass.map(([a,b])=>reach(n,a,b));
      const add=(x,z,h,cost)=>{
        const k=key(x,z,h),old=seen.get(k),d=n.d+cost+(h>n.h+.3?.5:0)+(w.get(x,floor(h+.02),z)===8||w.get(x,floor(h-.02),z)===8?1.5:0);
        if(old&&old.d<=d)return;const m={x,z,h,d,back:n};m.f=d+far(m);seen.set(k,m);push(m);
      };
      compass.forEach(([a,b],i)=>{if(side[i]!==null)add(n.x+a,n.z+b,side[i],1)});
      // Across a corner only when both sides of it are free and level.
      for(let i=0;i<4;i++){
        const j=(i+1)&3;if(side[i]===null||side[j]===null||abs(side[i]-n.h)>.3||abs(side[j]-n.h)>.3)continue;
        const a=compass[i][0]+compass[j][0],b=compass[i][1]+compass[j][1],h=reach(n,a,b);if(h!==null&&abs(h-n.h)<.3)add(n.x+a,n.z+b,h,1.4);
      }
    }
    const list=[];for(let n=best;n&&n!==start;n=n.back)list.push({x:n.x+.5,z:n.z+.5,y:n.h});
    list.reverse();list.near=near;return list;
  }
  // Leaves out the corners of a way that can be walked in a straight line.
  function straight(w,a,b,who){
    if(abs(a.y-b.y)>.1)return false;
    const d=hypot(b.x-a.x,b.z-a.z),n=Math.ceil(d/.3);
    for(let i=1;i<n;i++){const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n;if(abs(ground(w,x,z,a.y,who)-a.y)>.1||!fits(w,x,z,a.y,who))return false}
    return true;
  }
  // Which way to push to follow a route. Gives [dx,dz,how far the end is], or null at the end.
  function follow(b,w,who,way){
    while(way.length){
      const p=way[0],d=hypot(p.x-b.x,p.z-b.z),end=way.length===1;
      if(d<(end?.10:.24)&&abs(p.y-b.y)<1.2||!end&&way[1]&&straight(w,b,way[1],who)){way.shift();continue}
      return [p.x-b.x,p.z-b.z,way.length>1?9:d];
    }
    return null;
  }

  return {level,ground,open,fits,floorOf,lift,step,route,straight,follow,kindAt,NOTHING};
})();
if(typeof module!=='undefined')module.exports=BlockWalk;
