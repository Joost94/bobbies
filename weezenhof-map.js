'use strict';
// Politie en boefje, the second map: the streets, houses, gardens and trees of a real neighbourhood. This part knows where everything is
// and how to get there, and has the same functions as the round town in city-map.js. No drawing here, so it also runs in Node.
// The shapes come from weezenhof-data.js. x runs to the east and z to the south, in metres.
const CityWeezenhof=(()=>{
  const TAU=Math.PI*2,{sin,cos,hypot,atan2,abs,min,max,floor,round,sign,sqrt,PI}=Math;
  const turn=d=>{d=(d+PI)%TAU;return (d<0?d+TAU:d)-PI},random=seed=>()=>(seed=seed*16807%2147483647)/2147483647;
  const read=s=>new Int16Array(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer),U=.05;
  const data={};
  // A list of shapes: a few numbers, the number of corners and the corners.
  function shapes(s,head){
    const a=read(s),list=[];
    for(let i=0;i<a.length;){const h=Array.from(a.subarray(i,i+head)),n=a[i+head],p=new Float32Array(2*n);i+=head+1;for(let k=0;k<2*n;k++)p[k]=a[i+k]*U;i+=2*n;list.push({h,n,p})}
    return list;
  }
  const things=['zitbank','prullenbak','brievenbus','bushokje','eenden','schommel','klimtoren','wipkip','nestschommel','stronken','tafeltennis','doel','picknick','vlag','boomzuil','fietsen','zwanen','kraam'];
  const kinds=['main','street','lane','plaza','cycle','path','trail'];

  /* ---- A map of squares, to find what is near ------------------------------------------------ */
  class Grid{
    constructor(size){this.size=size;this.cells=new Map()}
    key(i,j){return (i+512)*1024+j+512}
    add(x0,z0,x1,z1,what){const s=this.size;for(let i=floor(x0/s);i<=floor(x1/s);i++)for(let j=floor(z0/s);j<=floor(z1/s);j++){const k=this.key(i,j),c=this.cells.get(k);if(c)c.push(what);else this.cells.set(k,[what])}}
    at(x,z){return this.cells.get(this.key(floor(x/this.size),floor(z/this.size)))||none}
  }
  const none=[];

  /* ---- Streets and paths ---------------------------------------------------------------------- */
  let ways=[],nets={},net=null;
  // Two networks: streets for the cars, and the same streets with all footpaths and cycle paths for Bobbie.
  function network(list,extra){
    const N=[],index=new Map(),grid=new Grid(12),lines=[],node=(x,z)=>{const k=round(x*5)+','+round(z*5);let n=index.get(k);if(!n){n={id:N.length,x,z,next:[],ways:[]};N.push(n);index.set(k,n)}return n};
    for(const w of list){
      const p=w.p,n=w.n,d=[0];for(let i=1;i<n;i++)d.push(d[i-1]+hypot(p[2*i]-p[2*i-2],p[2*i+1]-p[2*i-1]));
      const a=node(p[0],p[1]),b=node(p[2*n-2],p[2*n-1]),half=w.half+(w.kind>3?extra:0),l={w,p,n,d,long:d[n-1],a:a.id,b:b.id,half,id:lines.length};lines.push(l);
      a.next.push([b.id,l.long,l]);b.next.push([a.id,l.long,l]);a.ways.push(l);b.ways.push(l);
      for(let i=0;i<n-1;i++){
        const x=p[2*i],z=p[2*i+1],u=p[2*i+2]-x,v=p[2*i+3]-z,s=hypot(u,v);if(s<1e-4)continue;
        const seg={x,z,ux:u/s,uz:v/s,s,half,l,i},r=half+7;grid.add(min(x,x+u)-r,min(z,z+v)-r,max(x,x+u)+r,max(z,z+v)+r,seg);
      }
    }
    // Keep the largest part that hangs together.
    const part=Array(N.length).fill(-1),size=[];for(const n of N)if(part[n.id]<0){const k=size.length,todo=[n.id];part[n.id]=k;size.push(0);while(todo.length){const q=N[todo.pop()];size[k]++;for(const [v] of q.next)if(part[v]<0){part[v]=k;todo.push(v)}}}
    const main=size.indexOf(max(...size));for(const n of N)n.off=part[n.id]!==main;
    // Dead ends: thieves do not run into them. What is left when all dead ends are gone lies on a round trip.
    const deg=N.map(n=>n.next.length),todo=N.filter(n=>n.next.length===1).map(n=>n.id);for(const n of N)n.cost=n.off?99:0;
    while(todo.length){const n=N[todo.pop()];if(n.cost)continue;n.cost=26;for(const [v] of n.next)if(!N[v].cost&&--deg[v]===1)todo.push(v)}
    return {nodes:N,lines,grid};
  }
  // Distance to the nearest edge of the street, positive inside, which way that edge pushes back and which way the street runs.
  const out={d:0,nx:0,nz:0,tx:1,tz:0,broad:false,seg:null};
  function edge(x,z,o=out){
    let d=-9,nx=0,nz=0,tx=1,tz=0,seg=null;
    for(const s of net.grid.at(x,z)){
      const u=x-s.x,v=z-s.z,t=max(0,min(s.s,u*s.ux+v*s.uz)),px=u-t*s.ux,pz=v-t*s.uz,l=hypot(px,pz),m=s.half-l;
      if(m>d){d=m;const q=l||1;nx=-px/q;nz=-pz/q;if(l<1e-4){nx=-s.uz;nz=s.ux}tx=s.ux;tz=s.uz;seg=s}
    }
    o.d=d;o.nx=nx;o.nz=nz;o.tx=tx;o.tz=tz;o.broad=false;o.seg=seg;return o;
  }
  // Lawns and gardens lie a little lower than the streets.
  const low={d:0};function height(x,z){const d=edge(x,z,low).d;return d>=0?-.018:d<-.4?-.05:-.018+d*.08}

  // How far is it to the nearest street, lane or path of any kind? Negative on it.
  let all=null;
  function path(x,z,kinds=7){
    if(!all){all=new Grid(16);for(const w of ways)for(let i=0;i+1<w.n;i++){const p=w.p,X=p[2*i],Z=p[2*i+1],u=p[2*i+2]-X,v=p[2*i+3]-Z,l=hypot(u,v),r=w.half+16;if(l)all.add(min(X,X+u)-r,min(Z,Z+v)-r,max(X,X+u)+r,max(Z,Z+v)+r,[X,Z,u/l,v/l,l,w])}}
    let d=16;for(const [X,Z,u,v,l,w] of all.at(x,z)){if(w.kind>=kinds)continue;const t=max(0,min(l,(x-X)*u+(z-Z)*v)),q=hypot(x-X-t*u,z-Z-t*v)-w.half;if(q<d)d=q}return d;
  }

  /* ---- The way to a goal ------------------------------------------------------------------------ */
  // The street a point belongs to, and how far along it.
  function locate(x,z){
    let best=1e9,at=null;
    const look=s=>{const t=max(0,min(s.s,(x-s.x)*s.ux+(z-s.z)*s.uz)),d=hypot(x-s.x-t*s.ux,z-s.z-t*s.uz)-s.half*.3;if(d<best){best=d;at={l:s.l,s:s.l.d[s.i]+t,x:s.x+t*s.ux,z:s.z+t*s.uz}}};
    for(const s of net.grid.at(x,z))if(!net.nodes[s.l.a].off)look(s);
    if(!at)for(const c of net.grid.cells.values())for(const s of c)if(!net.nodes[s.l.a].off)look(s);
    return at;
  }
  // The corners of a street between two places on it.
  function part(l,s0,s1){
    const list=[],p=l.p,at=s=>{let i=0;while(i<l.n-2&&l.d[i+1]<s)i++;const f=(s-l.d[i])/(l.d[i+1]-l.d[i]||1);return [p[2*i]+(p[2*i+2]-p[2*i])*f,p[2*i+1]+(p[2*i+3]-p[2*i+1])*f]};
    list.push(at(s0));if(s0<s1){for(let i=0;i<l.n;i++)if(l.d[i]>s0&&l.d[i]<s1)list.push([p[2*i],p[2*i+1]])}else for(let i=l.n-1;i>=0;i--)if(l.d[i]<s0&&l.d[i]>s1)list.push([p[2*i],p[2*i+1]]);
    list.push(at(s1));return list;
  }
  // Shortest ways from some crossings to all others. Nobody drives back through the street where he starts.
  function spread(start,skip=null){
    const n=net.nodes.length,dist=new Float64Array(n).fill(1e9),from=Array(n).fill(null),heap=[];
    const push=(d,id)=>{let i=heap.push([d,id])-1;while(i){const p=(i-1)>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p}};
    const pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let i=0;for(;;){const a=2*i+1;if(a>=heap.length)break;const b=a+1<heap.length&&heap[a+1][0]<heap[a][0]?a+1:a;if(heap[i][0]<=heap[b][0])break;[heap[i],heap[b]]=[heap[b],heap[i]];i=b}}return top};
    for(const [id,d] of start)if(d<dist[id]){dist[id]=d;push(d,id)}
    while(heap.length){const [d,id]=pop();if(d>dist[id])continue;for(const [v,l,line] of net.nodes[id].next)if(d+l<dist[v]&&line!==skip){dist[v]=d+l;from[v]=[id,line];push(d+l,v)}}
    return {dist,from};
  }
  // fx, fz: the way the driver looks. Turning round costs a little, so the way starts forwards if it can.
  function route(x,z,fx,fz,gx,gz){
    const a=locate(x,z),b=locate(gx,gz),raw=[[x,z]],add=list=>{for(const p of list)raw.push(p)};
    const along=(l,s0,s1)=>{const p=part(l,s0,s1<s0?max(s1,s0-4):min(s1,s0+4)),q=p[p.length-1],dx=q[0]-x,dz=q[1]-z,k=hypot(dx,dz)||1;return abs(s1-s0)>3&&(dx*fx+dz*fz)/k<-.2?24:0};
    const {dist,from}=spread([[a.l.a,a.s+along(a.l,a.s,0)],[a.l.b,a.l.long-a.s+along(a.l,a.s,a.l.long)]],a.l),viaA=dist[b.l.a]+b.s,viaB=dist[b.l.b]+b.l.long-b.s;
    const straight=a.l===b.l?abs(a.s-b.s)+along(a.l,a.s,b.s):1e9;
    if(straight<=min(viaA,viaB))add(part(a.l,a.s,b.s));
    else{
      const list=[];let id=viaA<viaB?b.l.a:b.l.b;const last=id;while(from[id]){list.unshift([id,from[id]]);id=from[id][0]}
      // Out of the first street at the crossing where the shortest way starts.
      const sa=a.s+along(a.l,a.s,0),sb=a.l.long-a.s+along(a.l,a.s,a.l.long),byA=id===a.l.a&&(id!==a.l.b||sa<=sb);
      add(part(a.l,a.s,byA?0:a.l.long));let here=id;
      for(const [to,[at,l]] of list){add(l.a===here&&(l.b===to)?part(l,0,l.long):part(l,l.long,0));here=to}
      add(part(b.l,b.l.a===last&&(b.l.b!==last||viaA<viaB)?0:b.l.long,b.s));
    }
    raw.push([gx,gz]);return net===nets.dog?soften(raw,[4,3],.85):soften(raw,[5,4],1.3);
  }
  // Points one metre apart, with round corners. room: a corner may not come closer to the kerb than this, or it would run through a hedge.
  function soften(raw,windows,room){
    const P=[raw[0]];let rest=1;
    for(let i=1;i<raw.length;i++){
      let [x0,z0]=raw[i-1];const [x1,z1]=raw[i];let l=hypot(x1-x0,z1-z0);if(l<1e-6)continue;
      while(l>=rest){const f=rest/l;x0+=(x1-x0)*f;z0+=(z1-z0)*f;P.push([x0,z0]);l=hypot(x1-x0,z1-z0);rest=1;if(l<1e-6)break}
      rest-=l;if(rest<1e-6)rest=1;
    }
    P.push(raw[raw.length-1]);let Q=P;
    for(const w of windows){
      const n=Q.length,S=Array(n);for(let i=0;i<n;i++){const k=min(w,i,n-1-i);let x=0,z=0;for(let q=-k;q<=k;q++){x+=Q[i+q][0];z+=Q[i+q][1]}S[i]=[x/(2*k+1),z/(2*k+1)]}Q=S;
    }
    const e={};for(let i=1;i<Q.length-1;i++){const [x,z]=Q[i];for(const k of [.35,.7,1]){if(edge(Q[i][0],Q[i][1],e).d>=room)break;Q[i]=[x+(P[i][0]-x)*k,z+(P[i][1]-z)*k]}}
    return Q;
  }

  /* ---- Buildings ---------------------------------------------------------------------------------- */
  // sort: house, annex, shed, flat, shops, hall, school. look: how it is built, see weezenhof-town.js. A building with roofs at several heights has a body for each.
  // Every wall has a code: 1 street side, 2 garden side, 3 a free end, 4 against a neighbour, 5 and 6 above a lower part of the same home, 7 hidden inside it,
  // 8 with a garage door, 9 with the front door, 10 against a lower neighbour.
  const sorts=['huis','aanbouw','schuur','flat','winkel','zaal','school'],bodies=[],houses=[],solid=new Grid(12),LOW=1.9;
  function build(){
    const a=read(WeezenhofData.bodies);let home=null;
    for(let i=0;i<a.length;){
      const [sort,look,wall,tint,seed,H,facing,extra,door,roof,r0,r1,r2,r3,r4,r5,n]=a.subarray(i,i+17);i+=17;const p=new Float32Array(2*n),code=new Uint8Array(n);let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;
      for(let k=0;k<n;k++){const x=p[2*k]=a[i+3*k]*U,z=p[2*k+1]=a[i+3*k+1]*U;code[k]=a[i+3*k+2];x0=min(x0,x);x1=max(x1,x);z0=min(z0,z);z1=max(z1,z)}i+=3*n;
      // burn: how many flames fit. walk: how far it is from the front door to the pavement.
      const b={sort:sorts[sort],look,wall,tint,seed,H:H/100,nx:cos(facing/1e4),nz:sin(facing/1e4),n,p,code,x:(x0+x1)/2,z:(z0+z1)/2,x0,z0,x1,z1,roof:null,burn:extra%10,walk:floor(extra/10)/10,door:null,at:door?{x:(door>>1)/100,side:door&1}:null,tops:[]};
      // Heights of the roof above a point.
      if(roof){
        const c=cos(r5/1e4),s=sin(r5/1e4),qx=r3*U,qz=r4*U,R=r0/100,t=r1/1000,u=r2/1000;
        // A gable has its ridge along (c, s) and is t steep on one side and u on the other. lean: it climbs along (c, s).
        if(roof===1){b.roof={kind:'gable',R,t,u,c,s,qx,qz};b.top=(x,z)=>{const d=(z-qz)*c-(x-qx)*s;return max(LOW,d>0?R-t*d:R+u*d)}}
        else if(roof===2){b.roof={kind:'lean',L:R,t,c,s,qx,qz};b.top=(x,z)=>max(LOW,R+t*((x-qx)*c+(z-qz)*s))}
        else{b.roof={kind:'mansard',d:R};b.top=()=>b.H}
      }else b.top=()=>b.H;
      b.high=0;for(let k=0;k<n;k++)b.high=max(b.high,b.top(p[2*k],p[2*k+1]));if(roof===1)b.high=b.roof.R;
      if(b.sort==='huis'){b.id=houses.length;b.kind='huis';b.parts=[];houses.push(b);home=b}else if(b.sort==='aanbouw'){b.home=home;home.parts.push(b)}
      bodies.push(b);
      for(let k=0;k<n;k++){const q=(k+1)%n,X0=p[2*k],Z0=p[2*k+1],X1=p[2*q],Z1=p[2*q+1];solid.add(min(X0,X1)-7,min(Z0,Z1)-7,max(X0,X1)+7,max(Z0,Z1)+7,[X0,Z0,X1-X0,Z1-Z0,b])}
    }
    // Dormers, chimneys, skylights and solar panels. h is the height of the top, or for the last two how long they are along the slope.
    const t=read(WeezenhofData.hats),names=['dormer','chimney','sky','sun'];for(let i=0;i<t.length;i+=7){const h=houses[t[i]],k=t[i+2];h.tops.push({kind:names[t[i+1]],b:k?h.parts[k-1]:h,x:t[i+3]*U,z:t[i+4]*U,w:t[i+5]/100,h:t[i+6]/100})}
  }
  // How far is the nearest building? Negative inside. y: how high the camera hangs, because it can look over a shed.
  function open(x,z,y=2.2){
    let d=7;let inside=false;const seen=[];
    for(const e of solid.at(x,z)){
      const [ax,az,ux,uz,b]=e;if(b.high<y-.5)continue;
      const l=ux*ux+uz*uz,t=l?max(0,min(1,((x-ax)*ux+(z-az)*uz)/l)):0,q=hypot(x-ax-t*ux,z-az-t*uz);if(q<d)d=q;
      if(!seen.includes(b)){seen.push(b);if(!inside&&x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1&&within(b.p,b.n,x,z))inside=true}
    }
    return inside?-d:d;
  }
  function within(p,n,x,z){let c=false;for(let i=0,j=n-1;i<n;j=i++){const zi=p[2*i+1],zj=p[2*j+1];if(zi>z!==zj>z&&x<(p[2*j]-p[2*i])*(z-zi)/(zj-zi)+p[2*i])c=!c}return c}

  /* ---- Everything is read when the map is chosen for the first time --------------------------------- */
  function load(){
    if(ways.length)return;
    ways=shapes(WeezenhofData.ways,2).map(({h:[k,half],n,p})=>({kind:k%10,name:kinds[k%10],inside:k>=10,half:half/100,n,p}));
    const mine=ways.filter(w=>w.inside);nets={car:network(mine.filter(w=>w.kind<4),0),dog:network(mine,.42)};net=nets.car;build();
    // The first number of a yard: 0 or 2 a lawn, 1 a front garden, 3 a back garden that is green, and then the number of the home. Of a fence: 0 fence,
    // 1 hedge, 2 low hedge, 3 picket fence, 4 brick wall, and then ten times its height. Of a bed: ten times the height of the plants.
    const D=WeezenhofData;for(const [k,head] of [['ground',1],['yards',2],['fences',2],['far',2],['beds',1],['lawn',2],['shore',1],['kerbs',1],['paint',1]])data[k]=shapes(D[k],head);
    // Parking places: half as wide and half as deep as they are, nose in or along the kerb, and which car stands there.
    const b=read(D.bays);data.bays=[];for(let i=0;i<b.length;i+=6)data.bays.push({x:b[i]*U,z:b[i+1]*U,nx:cos(b[i+2]/1e4),nz:sin(b[i+2]/1e4),w:b[i+3]*U,d:b[i+4]*U,deep:b[i+5]&1,car:b[i+5]>>1});
    const l=read(D.lamps);data.lamps=[];for(let i=0;i<l.length;i+=3)data.lamps.push({x:l[i]*U,z:l[i+1]*U,nx:cos(l[i+2]/1e4),nz:sin(l[i+2]/1e4)});
    const q=read(D.spots);data.spots=[];for(let i=0;i<q.length;i+=4)data.spots.push({name:things[q[i]],x:q[i+1]*U,z:q[i+2]*U,nx:cos(q[i+3]/1e4),nz:sin(q[i+3]/1e4)});
    const t=read(D.trees);data.trees=[];for(let i=0;i<t.length;i+=4)data.trees.push({x:t[i]*U,z:t[i+1]*U,h:(t[i+2]&255)/10,r:(t[i+2]>>8)/10,near:!!(t[i+3]&1),sort:t[i+3]>>1});
    M.nodes=net.nodes;
  }
  // Bobbie may also use the footpaths.
  function rider(hero){net=hero===2?nets.dog:nets.car;M.nodes=net.nodes}
  const M={name:'weezenhof',tight:true,TAU,turn,random,load,rider,edge,height,open,path,locate,route,within,LOW,houses,bodies,data,nodes:[],get ways(){return ways},get net(){return net},Grid};
  return M;
})();
if(typeof module!=='undefined')module.exports=CityWeezenhof;
