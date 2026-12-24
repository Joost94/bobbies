'use strict';
// Politie en boefje, part 1. The plan of the town: streets, canals, bridges, houses and the way to a goal.
// The town is round, like a small Amsterdam: a church in the middle, canals around it and twelve streets
// that run outwards. No drawing here, so this file also runs in Node.
const CityMap=(()=>{
  const TAU=Math.PI*2,{sin,cos,hypot,atan2,abs,min,max,floor,round,sign,sqrt}=Math;
  // Distances from the church in metres. A quay has houses on one side and trees on the other.
  // lo and hi: where you can drive. LANE is half the width of the road in a street that runs outwards.
  const TOWER=8.6,SQUARE=31,HALF=5,LANE=3.9;
  const rings=[
    {a:49,b:59.5,lo:50.5,hi:57.4},{a:73.5,b:84,lo:75.6,hi:82.5},{a:103,b:113.5,lo:104.5,hi:111.4},
    {a:129.5,b:140,lo:131.6,hi:138.5},{a:158,b:169,lo:159.5,hi:166.9}
  ];
  const canals=[{a:59.5,b:73.5,top:1.3},{a:113.5,b:129.5,top:1.5},{a:169,b:187,top:0}];
  const blocks=[{a:31,b:49,n:6},{a:84,b:103,n:12},{a:140,b:158,n:12}];
  // On the square, stalls and little terraces stand in front of the houses.
  const square={lo:TOWER+.4,hi:25,mid:17};
  for(const r of rings)r.mid=(r.lo+r.hi)/2;
  // Streets outwards. Six start at the square, the other six at the first canal.
  const spokes=Array.from({length:12},(_,j)=>({j,t:j*TAU/12,x:sin(j*TAU/12),z:-cos(j*TAU/12),from:j%2?rings[1].mid:square.mid,to:rings[4].mid}));
  const at=(r,t)=>[r*sin(t),-r*cos(t)];
  const angle=(x,z)=>{const t=atan2(x,-z);return t<0?t+TAU:t};
  const turn=d=>{d=(d+Math.PI)%TAU;return (d<0?d+TAU:d)-Math.PI};

  /* ---- Where can you drive? --------------------------------------------------------------- */
  // Distance to the nearest edge of the street, positive inside. Also tells which street this is, which way it runs (tx, tz)
  // and which way the edge pushes back (nx, nz). broad: the square, where a car may go anywhere.
  const out={d:0,nx:0,nz:0,tx:1,tz:0,broad:false,street:null,k:0};
  function edge(x,z,o=out){
    const r=hypot(x,z)||1e-6,ux=x/r,uz=z/r;
    let d=-1e9,nx=0,nz=0,street='ring',k=0;
    const ring=(lo,hi,i)=>{
      const p=r-lo,q=hi-r,m=min(p,q);
      if(m>d){d=m;const s=p<q?1:-1;nx=ux*s;nz=uz*s;street='ring';k=i}
    };
    ring(square.lo,square.hi,-1);
    for(let i=0;i<5;i++)ring(rings[i].lo,rings[i].hi,i);
    const j0=round(angle(x,z)/TAU*12);
    for(let q=j0-1;q<=j0+1;q++){
      const s=spokes[(q+12)%12],along=x*s.x+z*s.z,side=x*-s.z+z*s.x;
      const m=min(LANE-abs(side),along-s.from,s.to-along);
      if(m>d){d=m;const e=side>0?-1:1;nx=-s.z*e;nz=s.x*e;street='spoke';k=s.j}
    }
    const s=street==='ring'?null:spokes[k];o.tx=s?s.x:-uz;o.tz=s?s.z:ux;o.broad=!s&&k<0;
    o.d=d;o.nx=nx;o.nz=nz;o.street=street;o.k=k;return o;
  }
  // The street surface. Only bridges are higher than the rest.
  function height(x,z){
    const r=hypot(x,z);
    for(const c of canals){
      if(!c.top||r<c.a-1||r>c.b+1)continue;
      const s=spokes[round(angle(x,z)/TAU*12)%12],along=x*s.x+z*s.z,side=abs(x*-s.z+z*s.x);
      if(s.j%2&&c===canals[0]||side>HALF+1||along<c.a||along>c.b)return 0;
      return c.top*.5*(1-cos(TAU*(along-c.a)/(c.b-c.a)));
    }
    return 0;
  }
  // The camera may hang above streets and water, but never inside a row of houses.
  function open(x,z){
    const r=hypot(x,z);let d=1e9;
    for(const b of blocks){
      if(r<b.a-9||r>b.b+9)continue;
      const inside=min(r-b.a,b.b-r),s=spokes[round(angle(x,z)/TAU*12)%12],side=abs(x*-s.z+z*s.x);
      const street=(b.n===6&&s.j%2)?-1e9:HALF-side;
      // Beside the row, in front of a side street, in that side street, or in a house.
      d=min(d,inside<0?street>0?hypot(inside,street):-inside:street>0?street:-min(inside,-street));
    }
    return min(d,r-TOWER+1.4);
  }

  /* ---- The way to a goal ------------------------------------------------------------------ */
  // Crossings are numbered spoke by spoke, from the square outwards.
  const nodes=[],byRing=[[],[],[],[],[],[]];
  for(const s of spokes){
    let last=null;
    for(let i=-1;i<5;i++){
      if(s.j%2&&i<1)continue;
      const r=i<0?square.mid:rings[i].mid,[x,z]=at(r,s.t),n={id:nodes.length,ring:i,j:s.j,r,x,z,next:[],cost:i<0?6:i>2?9:0};
      nodes.push(n);byRing[i+1].push(n);
      if(last){const d=r-last.r;last.next.push([n.id,d]);n.next.push([last.id,d])}
      last=n;
    }
  }
  byRing.forEach(list=>list.forEach((n,k)=>{
    const m=list[(k+1)%list.length],d=n.r*TAU/list.length;n.next.push([m.id,d]);m.next.push([n.id,d]);
  }));
  // The street a point belongs to, with its neighbouring crossings and the distances to them.
  const spot={d:0,nx:0,nz:0,street:null,k:0};
  function locate(x,z){
    const e=edge(x,z,spot),r=hypot(x,z),t=angle(x,z);
    if(e.street==='ring'){
      const list=byRing[e.k+1],n=list.length,mid=e.k<0?square.mid:rings[e.k].mid,u=t/TAU*n,k=floor(u)%n,f=u-floor(u),step=mid*TAU/n;
      return {street:'ring',k:e.k,r:mid,t,ends:[[list[k].id,f*step],[list[(k+1)%n].id,(1-f)*step]]};
    }
    const s=spokes[e.k],along=min(s.to,max(s.from,x*s.x+z*s.z)),list=nodes.filter(n=>n.j===s.j);
    let k=0;while(k<list.length-2&&list[k+1].r<along)k++;
    return {street:'spoke',k:e.k,r:along,t:s.t,ends:[[list[k].id,along-list[k].r],[list[k+1].id,list[k+1].r-along]]};
  }
  // fx, fz: the way the driver looks. Turning round costs a little, so the way starts forwards if it can.
  function route(x,z,fx,fz,gx,gz){
    const a=locate(x,z),b=locate(gx,gz),N=nodes.length,dist=Array(N).fill(1e9),from=Array(N).fill(-1),seen=Array(N).fill(false);
    const back=id=>{const n=nodes[id],dx=n.x-x,dz=n.z-z,l=hypot(dx,dz)||1;return (dx*fx+dz*fz)/l<-.2&&l>3?34:0};
    for(const [id,d] of a.ends)dist[id]=min(dist[id],d+back(id));
    for(let q=0;q<N;q++){
      let u=-1;for(let i=0;i<N;i++)if(!seen[i]&&(u<0||dist[i]<dist[u]))u=i;
      if(u<0||dist[u]>=1e9)break;seen[u]=true;
      for(const [v,d] of nodes[u].next)if(dist[u]+d<dist[v]){dist[v]=dist[u]+d;from[v]=u}
    }
    let best=1e9,end=-1;for(const [id,d] of b.ends)if(dist[id]+d<best){best=dist[id]+d;end=id}
    // Straight on in the same street, without a crossing in between?
    let straight=1e9;
    if(a.street===b.street&&a.k===b.k){
      straight=a.street==='ring'?abs(turn(b.t-a.t))*a.r:abs(b.r-a.r);
      const dx=gx-x,dz=gz-z,l=hypot(dx,dz)||1;if((dx*fx+dz*fz)/l<-.2&&l>6)straight+=34;
    }
    const raw=[[x,z]],arc=(r,t0,t1)=>{const d=turn(t1-t0),n=max(1,Math.ceil(abs(d)*r));for(let i=0;i<=n;i++)raw.push(at(r,t0+d*i/n))};
    const line=(s,r0,r1)=>{const n=max(1,Math.ceil(abs(r1-r0)));for(let i=0;i<=n;i++){const q=r0+(r1-r0)*i/n;raw.push([s.x*q,s.z*q])}};
    const leg=(p,q)=>{
      if(p.street==='ring')arc(p.r,p.t,q.t);else line(spokes[p.k],p.r,q.r);
    };
    if(straight<=best)leg(a,b);
    else{
      const list=[];for(let i=end;i>=0;i=from[i])list.unshift(i);
      const first=nodes[list[0]],last=nodes[end];
      leg(a,{t:first.j*TAU/12,r:first.r});
      for(let i=1;i<list.length;i++){
        const p=nodes[list[i-1]],q=nodes[list[i]];
        if(p.ring===q.ring)arc(p.r,p.j*TAU/12,q.j*TAU/12);else line(spokes[p.j],p.r,q.r);
      }
      if(b.street==='ring')arc(b.r,last.j*TAU/12,b.t);else line(spokes[b.k],last.r,b.r);
    }
    raw.push([gx,gz]);
    return soften(raw);
  }
  // Points one metre apart, with round corners.
  function soften(raw){
    const P=[raw[0]];let rest=1;
    for(let i=1;i<raw.length;i++){
      let [x0,z0]=raw[i-1];const [x1,z1]=raw[i];let l=hypot(x1-x0,z1-z0);if(l<1e-6)continue;
      while(l>=rest){const f=rest/l;x0+=(x1-x0)*f;z0+=(z1-z0)*f;P.push([x0,z0]);l=hypot(x1-x0,z1-z0);rest=1;if(l<1e-6)break}
      rest-=l;if(rest<1e-6)rest=1;
    }
    P.push(raw[raw.length-1]);
    let Q=P;
    for(const w of [5,4]){
      const n=Q.length,S=Array(n);
      for(let i=0;i<n;i++){
        const k=min(w,i,n-1-i);let x=0,z=0;for(let q=-k;q<=k;q++){x+=Q[i+q][0];z+=Q[i+q][1]}
        S[i]=[x/(2*k+1),z/(2*k+1)];
      }
      Q=S;
    }
    return Q;
  }

  /* ---- Houses ----------------------------------------------------------------------------- */
  const random=seed=>()=>(seed=seed*16807%2147483647)/2147483647;
  const gables=['step','neck','bell','spout','flat','raised','point'];
  // Buildings with a job: which block ring, which block, which side, how wide.
  const special=[
    {kind:'politie',b:0,m:3,side:-1,w:11},
    {kind:'dokter',b:1,m:1,side:-1,w:15},
    {kind:'brandweer',b:1,m:7,side:1,w:16}
  ];
  const parks=[[1,4],[1,10]];
  const shops=['kaas','bakker','bloemen','speelgoed','ijs','boeken','groente','wafels'];
  const houses=[];
  function plan(){
    const rnd=random(1642);let shopAt=0,lastHue=-1,lastGable='';
    blocks.forEach((block,b)=>{
      for(let m=0;m<block.n;m++){
        if(parks.some(([p,q])=>p===b&&q===m))continue;
        const t0=m*TAU/block.n,t1=(m+1)*TAU/block.n;
        for(const side of [-1,1]){
          const r=side<0?block.a:block.b,pad=Math.asin((HALF+.05)/r),room=(t1-t0-2*pad)*r,job=special.find(s=>s.b===b&&s.m===m&&s.side===side);
          const parts=[],fill=(length)=>{
            const n=max(1,round(length/6.5)),w=Array.from({length:n},()=>.84+rnd()*.32),sum=w.reduce((p,q)=>p+q,0);
            return w.map(v=>({w:v/sum*length}));
          };
          if(job){const half=(room-job.w)/2;parts.push(...fill(half),{w:job.w,kind:job.kind},...fill(half))}
          else parts.push(...fill(room));
          let s=0;
          parts.forEach((p,i)=>{
            // Houses run clockwise round the church.
            const t=t0+pad+(s+p.w/2)/r;s+=p.w;
            let hue;do hue=floor(rnd()*13);while(hue===lastHue);lastHue=hue;
            let gable;do gable=gables[floor(rnd()*7)];while(gable===lastGable);lastGable=gable;
            const floors=2+(rnd()<.62?1:0)+(rnd()<.22&&b<2?1:0);
            const h={id:houses.length,b,m,side,t,r,w:p.w,d:8.8,floors,gable,hue,kind:p.kind||'huis',seed:1+floor(rnd()*1e6),
              first:i===0,last:i===parts.length-1,shop:null};
            if(!p.kind&&rnd()<(b===0?.55:.24)&&!h.shop)h.shop=shops[shopAt++%shops.length];
            houses.push(h);
          });
        }
      }
    });
  }
  plan();
  // The middle of a front door and the way it looks, seen from above.
  function front(h,away=0){
    const n=h.side,x=sin(h.t)*n,z=-cos(h.t)*n,[px,pz]=at(h.r+n*away,h.t);return {x:px,z:pz,nx:x,nz:z};
  }
  const find=kind=>houses.find(h=>h.kind===kind);

  /* ---- Where things happen -------------------------------------------------------------------- */
  // Everyone starts in front of the building where they work. front: the wall behind them, f: where the car stands.
  function base(hero){const h=find(['dokter','brandweer','politie'][hero]);return {f:front(h,hero===2?5:4.95),front:front(h)}}
  // A place for an animal at the edge of a street, at a nice distance from where we are. tx, tz: the way the street runs.
  function edgeOf(from,near,far,others=[]){
    let best=null,least=1e9;
    for(let q=0;q<70;q++){
      const i=[0,0,1,1,1,2,2,3][floor(Math.random()*8)],g=rings[i],t=Math.random()*TAU,side=Math.random()<.5?-1:1,r=side<0?g.lo+.75:g.hi-.75;
      if(spokes.some(s=>abs(turn(s.t-t))*r<9))continue;
      const [x,z]=at(r,t),[gx,gz]=at(g.mid-side*.6,t);if(others.some(o=>hypot(o.x-x,o.z-z)<24)||hypot(from.x-x,from.z-z)<20)continue;
      const l=route(from.x,from.z,-sin(from.turn||0),-cos(from.turn||0),gx,gz).length,off=l<near?near-l:l>far?l-far:0;
      if(off<least){least=off;best={x,z,gx,gz,tx:cos(t),tz:sin(t),nx:-sin(t)*side,nz:cos(t)*side};if(!off)break}
    }
    return best;
  }
  const local=(f,x,y,z)=>[f.x+x*f.nz+z*f.nx,y,f.z-x*f.nx+z*f.nz];
  // A house with enough windows upstairs, at a nice distance. Its neighbour helps when there are many flames. c: the fire engine.
  function fire(c,count,burnt){
    let best=null,least=1e9;const up=h=>h.windows.filter(w=>w[1]>3.2&&w[1]<10.2&&!(abs(w[0]-h.plate)<1.2&&w[1]<5.9));
    for(let q=0;q<90;q++){
      const h=houses[floor(Math.random()*houses.length)];if(h.kind!=='huis'||h.b===0&&h.side<0||h.b===2&&h.side>0||burnt.has(h.id))continue;
      const next=[h.id+1,h.id-1].map(i=>houses[i]).find(o=>o&&o.b===h.b&&o.m===h.m&&o.side===h.side&&o.kind==='huis'),n=up(h).length+(count>4&&next?up(next).length:0);if(n<count||up(h).length<2)continue;
      const f=front(h),g=rings[h.b===0?0:h.b===1?h.side<0?1:2:3],[x,z]=at(g.mid,h.t),l=route(c.x,c.z,-sin(c.turn),-cos(c.turn),x,z).length,off=l<70?70-l:l>150?l-150:0;if(hypot(c.x-x,c.z-z)<25)continue;
      if(off<least){least=off;best={h,next:count>4?next:null,f,x,z};if(!off)break}
    }
    const {h,f}=best,windows=[h,best.next].filter(Boolean).flatMap(o=>{const g=front(o);return up(o).map(w=>local(g,w[0],w[1]+.05,.42))}),mean=local(f,0,6,0),away=p=>hypot(p[0]-mean[0],p[1]-mean[1],p[2]-mean[2]);
    for(let i=windows.length-1;i>0;i--){const j=floor(Math.random()*(i+1));[windows[i],windows[j]]=[windows[j],windows[i]]}
    // The ones closest together, so that they all fit on the screen.
    return {id:h.id,f,x:best.x,z:best.z,out:4.9,high:h.H,door:[h.door?.[0]||0,0],spots:windows.sort((p,q)=>away(p)-away(q)).slice(0,count)};
  }
  // A thief starts at a crossing, not too far off.
  function meet(c){let node=0,least=1e9;nodes.forEach((p,i)=>{const d=abs(hypot(p.x-c.x,p.z-c.z)-40)+Math.random()*8+(p.ring>3?20:0);if(d<least){least=d;node=i}});return node}
  // How free is a place for the camera? Above 1 is fine, below 0 something is in the way. The other town can also look for a better place.
  const view=([x,,z])=>min(edge(x,z).d+.4,open(x,z)-.5,1.3),eye=want=>want;
  // Which way somebody can come walking, and from how far.
  const come=(x,z,ux,uz)=>[ux,uz,7];
  // The party: on the square, the camera hangs on the side (dx, dz) and sees the church.
  const stage={x:0,z:17,dx:0,dz:1};

  /* ---- More than one town ------------------------------------------------------------------- */
  // The other files ask CityMap where everything is. use() puts another town in its place.
  const amsterdam={name:'amsterdam',TAU,TOWER,SQUARE,HALF,LANE,rings,canals,blocks,square,spokes,nodes,parks,houses,shops,at,angle,turn,edge,height,open,locate,route,front,find,random,base,spot:edgeOf,fire,meet,view,eye,come,stage,step:.09};
  const M={...amsterdam,plans:{amsterdam}};
  M.use=name=>{const p=M.plans[name]||amsterdam;if(M.name===p.name)return;for(const k of Object.keys(M))if(k!=='plans'&&k!=='use')delete M[k];p.load?.();Object.assign(M,p);if(p.rider)M.rider=hero=>{p.rider(hero);M.nodes=p.nodes}};
  return M;
})();
if(typeof module!=='undefined')module.exports=CityMap;
