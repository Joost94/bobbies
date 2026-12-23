'use strict';
// A small rigid-body world for stacks of toy blocks: boxes, roofs and balls.
// Distances are world units and y grows downward. There is no drawing and there are
// no game rules in here, so the same file also runs outside the browser.
const Tumble=(()=>{
  const SLOP=.4, MARGIN=1.5, ROUNDS=9, PUSH=.2, BOUNCE=70;
  const box=(w,h)=>[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]];
  // The points of a roof are given around its center of mass.
  const roof=(w,h)=>[[0,-h*2/3],[w/2,h/3],[-w/2,h/3]];
  function world(gravity){
    return {gravity,bodies:[],contacts:new Map(),serial:1,calm:0,
      touch:()=>false,      // return true to let two bodies pass through each other
      hit:()=>{}};          // called with the impulse of a contact after each step
  }
  function add(w,o){
    const b={x:0,y:0,a:0,vx:0,vy:0,w:0,ex:0,ey:0,ew:0,r:0,pts:null,mass:1,grip:.55,bounce:.06,fixed:false,rest:false,id:w.serial++,...o};
    if(b.pts){
      const n=b.pts.length;
      b.normals=b.pts.map(([x,y],i)=>{
        const [u,v]=b.pts[(i+1)%n],l=Math.hypot(u-x,v-y);return [(v-y)/l,(x-u)/l];
      });
      b.wx=new Float64Array(n);b.wy=new Float64Array(n);b.nx=new Float64Array(n);b.ny=new Float64Array(n);
      b.reach=Math.max(...b.pts.map(p=>Math.hypot(...p)));
      let area=0,moment=0;
      b.pts.forEach(([x,y],i)=>{
        const [u,v]=b.pts[(i+1)%n],cross=x*v-u*y;
        area+=cross/2;moment+=cross*(x*x+x*u+u*u+y*y+y*v+v*v)/12;
      });
      b.inertia=b.mass*Math.abs(moment/area);
    }else{b.reach=b.r;b.inertia=b.mass*b.r*b.r/2}
    b.im=b.fixed?0:1/b.mass;b.ii=b.fixed?0:1/b.inertia;
    place(b);w.bodies.push(b);return b;
  }
  function remove(w,b){
    const i=w.bodies.indexOf(b);
    if(i>=0)w.bodies.splice(i,1);
    b.gone=true;
    for(const [key,m] of w.contacts)if(m.a===b||m.b===b)w.contacts.delete(key);
  }
  function wake(w){for(const b of w.bodies)b.rest=false;w.calm=0}
  function sleep(w){for(const b of w.bodies)if(!b.fixed&&!b.lively){b.rest=true;b.vx=b.vy=b.w=0}w.contacts.clear()}
  // World corners, normals and bounds follow the position.
  function place(b){
    if(!b.pts){b.x0=b.x-b.r;b.x1=b.x+b.r;b.y0=b.y-b.r;b.y1=b.y+b.r;return}
    const c=Math.cos(b.a),s=Math.sin(b.a);
    b.x0=b.y0=Infinity;b.x1=b.y1=-Infinity;
    for(let i=0;i<b.pts.length;i++){
      const [x,y]=b.pts[i],[u,v]=b.normals[i];
      const px=b.wx[i]=b.x+x*c-y*s,py=b.wy[i]=b.y+x*s+y*c;
      b.nx[i]=u*c-v*s;b.ny[i]=u*s+v*c;
      if(px<b.x0)b.x0=px;if(px>b.x1)b.x1=px;if(py<b.y0)b.y0=py;if(py>b.y1)b.y1=py;
    }
  }
  // Deepest gap along the normals of a. Positive means the shapes are apart.
  let edge=0;
  function gap(a,b){
    let best=-Infinity;edge=0;
    for(let i=0;i<a.wx.length;i++){
      let low=Infinity;const nx=a.nx[i],ny=a.ny[i],d=a.wx[i]*nx+a.wy[i]*ny;
      for(let j=0;j<b.wx.length;j++){const s=b.wx[j]*nx+b.wy[j]*ny-d;if(s<low)low=s}
      if(low>best){best=low;edge=i}
    }
    return best;
  }
  function polygons(a,b){
    const ga=gap(a,b),ea=edge;if(ga>MARGIN)return null;
    const gb=gap(b,a),eb=edge;if(gb>MARGIN)return null;
    const flip=gb>ga+.3,r=flip?b:a,q=flip?a:b,i=flip?eb:ea;
    const nx=r.nx[i],ny=r.ny[i],i2=(i+1)%r.wx.length;
    // The side of the other shape that faces this one most.
    let j=0,low=Infinity;
    for(let k=0;k<q.wx.length;k++){const d=q.nx[k]*nx+q.ny[k]*ny;if(d<low){low=d;j=k}}
    const j2=(j+1)%q.wx.length;
    const tx=-ny,ty=nx,from=r.wx[i]*tx+r.wy[i]*ty,to=r.wx[i2]*tx+r.wy[i2]*ty;
    const lo=Math.min(from,to),hi=Math.max(from,to);
    let x1=q.wx[j],y1=q.wy[j],x2=q.wx[j2],y2=q.wy[j2];
    let s1=x1*tx+y1*ty,s2=x2*tx+y2*ty;
    if(Math.max(s1,s2)<lo||Math.min(s1,s2)>hi)return null;
    const cut=(limit,above)=>{
      const o1=above?s1-limit:limit-s1,o2=above?s2-limit:limit-s2;
      if(o1>0&&o2<=0){const f=o1/(o1-o2);x1+=(x2-x1)*f;y1+=(y2-y1)*f;s1=limit}
      else if(o2>0&&o1<=0){const f=o2/(o2-o1);x2+=(x1-x2)*f;y2+=(y1-y2)*f;s2=limit}
    };
    cut(lo,false);cut(hi,true);
    const d=r.wx[i]*nx+r.wy[i]*ny,points=[];
    for(const [x,y,k] of [[x1,y1,0],[x2,y2,1]]){
      const s=x*nx+y*ny-d;
      if(s<=MARGIN)points.push({x:x-nx*s/2,y:y-ny*s/2,s,key:(flip?1e4:0)+i*400+j*20+k});
    }
    return points.length?{nx:flip?-nx:nx,ny:flip?-ny:ny,points}:null;
  }
  function polygonBall(a,b){
    let best=-Infinity,i=0;
    for(let k=0;k<a.wx.length;k++){
      const s=(b.x-a.wx[k])*a.nx[k]+(b.y-a.wy[k])*a.ny[k];
      if(s>best){best=s;i=k}
    }
    if(best>b.r+MARGIN)return null;
    const i2=(i+1)%a.wx.length,x1=a.wx[i],y1=a.wy[i],x2=a.wx[i2],y2=a.wy[i2];
    const f=((b.x-x1)*(x2-x1)+(b.y-y1)*(y2-y1))/((x2-x1)**2+(y2-y1)**2);
    let nx=a.nx[i],ny=a.ny[i],s=best-b.r,key=i;
    if(best>0&&(f<0||f>1)){
      const cx=f<0?x1:x2,cy=f<0?y1:y2,l=Math.hypot(b.x-cx,b.y-cy);
      if(l>b.r+MARGIN||l<1e-6)return null;
      nx=(b.x-cx)/l;ny=(b.y-cy)/l;s=l-b.r;key=100+(f<0?i:i2);
    }
    return {nx,ny,points:[{x:b.x-nx*(b.r+s/2),y:b.y-ny*(b.r+s/2),s,key}]};
  }
  function balls(a,b){
    const dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy),s=l-a.r-b.r;
    if(s>MARGIN)return null;
    const nx=l>1e-6?dx/l:0,ny=l>1e-6?dy/l:-1;
    return {nx,ny,points:[{x:a.x+nx*(a.r+s/2),y:a.y+ny*(a.r+s/2),s,key:0}]};
  }
  function meet(a,b){
    if(a.pts&&b.pts)return polygons(a,b);
    if(a.pts)return polygonBall(a,b);
    if(!b.pts)return balls(a,b);
    const m=polygonBall(b,a);
    if(m){m.nx*=-1;m.ny*=-1}
    return m;
  }
  function collect(w){
    const old=w.contacts,list=w.bodies.slice().sort((p,q)=>p.x0-q.x0);
    w.contacts=new Map();
    for(let i=0;i<list.length;i++){
      const p=list[i];
      for(let j=i+1;j<list.length;j++){
        const q=list[j];
        if(q.x0>p.x1+MARGIN)break;
        if(q.y0>p.y1+MARGIN||q.y1<p.y0-MARGIN)continue;
        if((p.fixed||p.rest)&&(q.fixed||q.rest))continue;
        const [a,b]=p.id<q.id?[p,q]:[q,p],m=meet(a,b);
        if(!m||a.gone||b.gone||w.touch(a,b,m))continue;
        // Someone bumped into a sleeping stack.
        if(a.rest||b.rest)return false;
        const key=a.id*1e5+b.id,before=old.get(key);
        m.a=a;m.b=b;
        for(const c of m.points){
          const same=before?.points.find(o=>o.key===c.key);
          c.pn=same?same.pn:0;c.pt=same?same.pt:0;c.pb=0;
        }
        w.contacts.set(key,m);
      }
    }
    return true;
  }
  function step(w,dt){
    for(const b of w.bodies){
      if(b.fixed||b.rest)continue;
      b.vy+=(b.float??1)*w.gravity*dt;
      b.w*=1-dt*.35;
    }
    if(!collect(w)){wake(w);w.contacts.clear();collect(w)}
    const list=[...w.contacts.values()].filter(m=>!m.a.gone&&!m.b.gone);
    for(const b of w.bodies){b.ox=b.vx;b.oy=b.vy;b.ex=b.ey=b.ew=0}
    // Lower contacts first, so the weight of a tower travels up in one round.
    list.sort((p,q)=>q.points[0].y-p.points[0].y);
    for(const m of list){
      const {a,b,nx,ny}=m,tx=-ny,ty=nx;
      m.grip=Math.sqrt(a.grip*b.grip);m.bounce=Math.max(a.bounce,b.bounce);
      for(const c of m.points){
        const ax=c.ax=c.x-a.x,ay=c.ay=c.y-a.y,bx=c.bx=c.x-b.x,by=c.by=c.y-b.y;
        const an=ax*ny-ay*nx,bn=bx*ny-by*nx,at=ax*ty-ay*tx,bt=bx*ty-by*tx;
        c.kn=1/(a.im+b.im+a.ii*an*an+b.ii*bn*bn);c.kt=1/(a.im+b.im+a.ii*at*at+b.ii*bt*bt);
        const vn=(b.vx-b.w*by-a.vx+a.w*ay)*nx+(b.vy+b.w*bx-a.vy-a.w*ax)*ny;
        c.aim=c.s>0?-c.s/dt:vn<-BOUNCE?-vn*m.bounce:0;
        c.lift=c.s<-SLOP?Math.min(PUSH*(-c.s-SLOP)/dt,260):0;
      }
    }
    // Start from the impulses of the previous step. Only after every contact has read
    // its own approach speed, or a tall tower would bounce on its own weight.
    for(const {a,b,nx,ny,points} of list)for(const {ax,ay,bx,by,pn,pt} of points){
      const jx=pn*nx-pt*ny,jy=pn*ny+pt*nx;
      a.vx-=a.im*jx;a.vy-=a.im*jy;a.w-=a.ii*(ax*jy-ay*jx);
      b.vx+=b.im*jx;b.vy+=b.im*jy;b.w+=b.ii*(bx*jy-by*jx);
    }
    for(let round=0;round<ROUNDS;round++)for(const m of list){
      const {a,b,nx,ny}=m,tx=-ny,ty=nx;
      for(const c of m.points){
        const {ax,ay,bx,by}=c;
        // Friction, limited by how hard the two are pressed together.
        const vt=(b.vx-b.w*by-a.vx+a.w*ay)*tx+(b.vy+b.w*bx-a.vy-a.w*ax)*ty;
        const limit=m.grip*c.pn,pt=Math.max(-limit,Math.min(limit,c.pt-vt*c.kt)),dt_=pt-c.pt;c.pt=pt;
        a.vx-=a.im*dt_*tx;a.vy-=a.im*dt_*ty;a.w-=a.ii*dt_*(ax*ty-ay*tx);
        b.vx+=b.im*dt_*tx;b.vy+=b.im*dt_*ty;b.w+=b.ii*dt_*(bx*ty-by*tx);
        const vn=(b.vx-b.w*by-a.vx+a.w*ay)*nx+(b.vy+b.w*bx-a.vy-a.w*ax)*ny;
        const pn=Math.max(0,c.pn+(c.aim-vn)*c.kn),dn=pn-c.pn;c.pn=pn;
        a.vx-=a.im*dn*nx;a.vy-=a.im*dn*ny;a.w-=a.ii*dn*(ax*ny-ay*nx);
        b.vx+=b.im*dn*nx;b.vy+=b.im*dn*ny;b.w+=b.ii*dn*(bx*ny-by*nx);
        // Overlap is pushed out with a separate velocity that is forgotten afterwards.
        if(c.lift||c.pb){
          const vb=(b.ex-b.ew*by-a.ex+a.ew*ay)*nx+(b.ey+b.ew*bx-a.ey-a.ew*ax)*ny;
          const pb=Math.max(0,c.pb+(c.lift-vb)*c.kn),db=pb-c.pb;c.pb=pb;
          a.ex-=a.im*db*nx;a.ey-=a.im*db*ny;a.ew-=a.ii*db*(ax*ny-ay*nx);
          b.ex+=b.im*db*nx;b.ey+=b.im*db*ny;b.ew+=b.ii*db*(bx*ny-by*nx);
        }
      }
    }
    let busy=false;
    for(const b of w.bodies){
      if(b.rest)continue;
      if(b.fixed){if(b.vx||b.vy){b.x+=b.vx*dt;b.y+=b.vy*dt;place(b)}continue}
      b.x+=(b.vx+b.ex)*dt;b.y+=(b.vy+b.ey)*dt;b.a+=(b.w+b.ew)*dt;place(b);
      if(!b.lively&&(b.vx*b.vx+b.vy*b.vy>45||Math.abs(b.w)>.09))busy=true;
    }
    for(const m of list){
      let force=0,x=0,y=0;
      for(const c of m.points){force+=c.pn;x+=c.x;y+=c.y}
      if(force>25&&!m.a.gone&&!m.b.gone)w.hit(m.a,m.b,force,x/m.points.length,y/m.points.length,m);
      // Balls lose their roll while they touch something.
      if(force>0)for(const b of [m.a,m.b])if(!b.pts&&!b.fixed)b.w*=1-dt*(b.drag??2.2);
    }
    w.calm=busy?0:w.calm+dt;
    if(w.calm>.45)sleep(w);
  }
  return {world,add,remove,wake,sleep,step,place,box,roof};
})();
if(typeof module!=='undefined')module.exports=Tumble;
