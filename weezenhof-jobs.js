'use strict';
// Politie en boefje, the second map, part 6. Where things happen: the tent of the animal doctor, animals at the kerb, homes with cheeky flames,
// thieves, cyclists and the party on the school yard. And where the camera can hang without a tree, hedge or house in front of it.
// Only lists and numbers, so this also runs in Node. The same questions are answered for the round town at the end of city-map.js.
const WeezenhofJobs=(()=>{
  const M=CityWeezenhof,N=WeezenhofTown,O=WeezenhofProps,{sin,cos,atan2,abs,min,max,hypot,floor,ceil,PI,random}=Math;

  /* ---- What stands in the way of the camera ------------------------------------------------------ */
  // Where the crown of a tree begins, as a part of its height, and how wide and high the other things are.
  const crown={linde:.30,eik:.33,esdoorn:.35,beuk:.30,waaier:.27,berk:.37,spar:.08,bloesem:.38};
  const round={bushokje:[1.9,2.6],prullenbak:[.35,1.2],zitbank:[.95,1],brievenbus:[.4,1.4],schommel:[2.4,2.5],klimtoren:[3.6,3.1],wipkip:[.6,1.1],nestschommel:[3,3],stronken:[2.2,.6],tafeltennis:[1.4,1],
    doel:[1.7,2.1],picknick:[1.2,.8],vlag:[.2,7],boomzuil:[.9,4.7],kraam:[1.8,3],fiets1:[.9,1.1],fiets2:[.9,1.1],fiets3:[.9,1.1],oma:[.4,1.7],opa:[.4,1.7],bakker:[.4,1.9],kind:[.4,1.6]};
  const ROOM=2.5;let field=null;
  function things(){
    if(field)return field;field=new M.Grid(8);
    const put=(x,z,r,y0,y1)=>{const q=r+ROOM;field.add(x-q,z-q,x+q,z+q,[x,z,r,y0,y1])};
    for(const p of O.plan()){
      const k=O.kinds[p.name];if(k.still)continue;
      if(crown[p.name]){const h=k.tall*p.sy;put(p.x,p.z,.3*p.sx,0,h*crown[p.name]);put(p.x,p.z,k.wide*p.sx*.92,h*crown[p.name],h)}
      else if(p.name.startsWith('struik'))put(p.x,p.z,p.sx,0,1.35*p.sy);
      else if(p.name.startsWith('auto'))for(const s of [-1.1,1.1])put(p.x-sin(p.turn)*s,p.z-cos(p.turn)*s,1.05,0,1.95);
      else if(p.name==='lamp'){put(p.x,p.z,.12,0,3.7);put(p.x,p.z,.5,3.6,4.5)}
      else if(round[p.name])put(p.x,p.z,round[p.name][0],0,round[p.name][1]);
    }
    // Fences, hedges and walls, and beds full of bushes.
    for(const l of M.data.fences){const high=N.tall(l)+.05,wide=[.08,.45,.33,.08,.13][l.h[0]],q=ROOM+wide;for(let i=0;i+1<l.n;i++){const x=l.p[2*i],z=l.p[2*i+1],u=l.p[2*i+2]-x,v=l.p[2*i+3]-z,s=hypot(u,v);if(s>.05)field.add(min(x,x+u)-q,min(z,z+v)-q,max(x,x+u)+q,max(z,z+v)+q,[x,z,u/s,v/s,s,high,wide])}}
    for(const s of M.data.beds){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<s.n;i++){x0=min(x0,s.p[2*i]);x1=max(x1,s.p[2*i]);z0=min(z0,s.p[2*i+1]);z1=max(z1,s.p[2*i+1])}field.add(x0-ROOM,z0-ROOM,x1+ROOM,z1+ROOM,[s,s.h[0]/10+.15])}
    return field;
  }
  // The distance to the edge of a bed, negative inside.
  function bed({p,n},x,z,least){
    let d=least;for(let i=0;i<n;i++){const j=(i+1)%n,ax=p[2*i],az=p[2*i+1],u=p[2*j]-ax,v=p[2*j+1]-az,l=u*u+v*v||1,t=max(0,min(1,((x-ax)*u+(z-az)*v)/l));d=min(d,hypot(x-ax-t*u,z-az-t*v))}return M.within(p,n,x,z)?-d:d;
  }
  // How far is the nearest thing at this height? Negative inside it. Never more than ROOM.
  function clear(x,z,y){
    let d=min(ROOM,M.open(x,z,y+.35));
    for(const q of things().at(x,z)){
      if(d<=0)break;
      if(q.length===5){if(y>=q[3]&&y<=q[4])d=min(d,hypot(x-q[0],z-q[1])-q[2])}
      else if(q.length===2){if(y<=q[1])d=min(d,bed(q[0],x,z,ROOM)-.15)}
      else if(y<=q[5]){const t=max(0,min(q[4],(x-q[0])*q[2]+(z-q[1])*q[3]));d=min(d,hypot(x-q[0]-t*q[2],z-q[1]-t*q[3])-q[6])}
    }
    return d;
  }
  // How free is the line from the camera to a point? The last bit does not count: something may stand right behind it.
  function sight(a,b,last=.9){
    const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=hypot(dx,dy,dz)||1,n=ceil(max(0,l-last)/.4);let d=ROOM;
    for(let i=1;i<=n&&d>0;i++){const k=min(1,i*.4/l);d=min(d,clear(a[0]+dx*k,a[2]+dz*k,a[1]+dy*k))}return d;
  }
  // One number for a place of the camera: above 1 is fine, below 0 something is in the way, and the more is hidden the lower it gets.
  // least: do not look any further when it cannot get better than this.
  function view(eye,see,last,least=-90){
    let d=min(1.3,clear(eye[0],eye[2],eye[1])-.15,M.open(eye[0],eye[2],eye[1]-.4)),shut=0;if(d<=0)return -99;
    for(const p of see){const s=sight(eye,p,last)*4;if(s<=0)shut++;else d=min(d,s);if((shut?-.4-shut/see.length:d)<=least)return -99}
    return shut?-.4-shut/see.length:d;
  }
  // The place nearest to the wanted one from where all these points can be seen. How good it is, is kept in .good.
  // car: [x, z, radius, bend] of the fire engine or ambulance, which is not on the map. The camera stays that far away from it and does not look over
  // it at something low. bend: the car has to be in the picture too, so nothing stands before it, and it is no more than this angle beside the rest.
  function eye(want,see,car=null,last=.9){
    const n=see.length,mx=see.reduce((s,q)=>s+q[0],0)/n,mz=see.reduce((s,q)=>s+q[2],0)/n,far=p=>min(...see.map(q=>hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]))),fine=far(want)*.78;
    const rate=(p,least)=>{
      let less=max(0,fine-far(p))*.22;const h=hypot(mx-p[0],mz-p[2])||1;
      // A flat roof right below the camera would fill half of the screen.
      for(const t of [1.5,3,4.5])if(M.open(p[0]+(mx-p[0])/h*t,p[2]+(mz-p[2])/h*t,p[1]-.5*t+.5)<0)less+=.3;
      if(car){
        const dx=car[0]-p[0],dz=car[1]-p[2];if(hypot(dx,dz)<car[2])return -99;
        for(const q of see){const u=q[0]-p[0],w=q[2]-p[2],t=(dx*u+dz*w)/(u*u+w*w||1);if(t>0&&t<1&&hypot(dx-u*t,dz-w*t)<1.8&&p[1]+(q[1]-p[1])*t<2.3)less+=1.6/n}
        if(car[3])less+=max(0,abs(M.turn(atan2(dx,dz)-atan2(mx-p[0],mz-p[2])))-car[3])*1.6+(sight(p,[car[0],2,car[1]],2.4)>0?0:.8);
      }
      return view(p,see,last,least+less)-less;
    };
    let most=rate(want,-90),best=want;
    if(most<.9)for(const r of [.7,1.4,2.2,3.1,4.2,5.4,6.8]){
      for(let i=0;i<12;i++)for(const up of [0,.7,1.6]){const a=i*PI/6,p=[want[0]+cos(a)*r,want[1]+up,want[2]+sin(a)*r],less=r*.1+up*.09,v=rate(p,most+less)-less;if(v>most){most=v;best=p}}
      if(most>.75-r*.1)break;
    }
    best.good=most;return best;
  }

  /* ---- Where the heroes start ------------------------------------------------------------------------ */
  // Lawns beside a street with room for the tent: the middle of the street and the way to the lawn. Every round another one.
  const posts=[[-274.9,-127,-.915,-.404],[-68.8,-219.7,-.933,.360],[4.8,194.1,.935,-.355]];
  // Near the school, the shops and the playgrounds: the middle of the street and the side with a free view.
  const starts=[[[-94,190,.397,-.918],[-183,346,.418,-.909],[259,-220,.930,-.369],[16,221,.936,-.352],[-234,266,-.935,.356]],[[-357,-94,.938,-.346],[-244,-200,.974,.225],[345,-288,.367,.930],[-155,-5,.360,-.933],[57,215,.558,-.830]]];
  let used=[];
  function base(hero,turn){
    // The list for the camera takes a moment, so it is made here, before the first picture.
    used=[];things();
    if(hero){const L=starts[hero-1],[x,z,nx,nz]=L[turn%L.length];return {f:{x,z,nx,nz},front:null}}
    const [x,z,u,v]=posts[turn%posts.length],q=M.locate(x,z),front={x:q.x+u*4.95,z:q.z+v*4.95,nx:-u,nz:-v};
    return {f:{x:q.x,z:q.z,nx:-u,nz:-v},front,tent:{x:front.x+u*1.6,z:front.z+v*1.6,nx:-u,nz:-v}};
  }

  /* ---- Animals at the edge of a street ------------------------------------------------------------------ */
  // A place and the way the street runs there.
  function along(l,s){let i=0;while(i<l.n-2&&l.d[i+1]<s)i++;const p=l.p,k=l.d[i+1]-l.d[i]||1,u=(p[2*i+2]-p[2*i])/k,v=(p[2*i+3]-p[2*i+1])/k,t=s-l.d[i];return [p[2*i]+u*t,p[2*i+1]+v*t,u,v]}
  // The two pictures of an animal: alone, and together with the ambulance. The same places as in pair() of city.js.
  function photo(q){
    let best=0;for(const s of [1,-1]){const e=far=>[q.x+q.nx*far+q.tx*1.3*s,1.5,q.z+q.nz*far+q.tz*1.3*s],v=min(view(e(3.4),[[q.x,.7,q.z]]),view(e(4.2),[[q.x,.7,q.z]]));if(v>best){best=v;q.way=s}}
    if(best<.5)return 0;
    const u=q.gx-q.x,w=q.gz-q.z,l=hypot(u,w),ux=u/l,uz=w/l;
    for(const [far,high,part,bends] of [[3.9,1.75,.74,[-.62,-.4,-.85,-.1,.3]],[4.29,1.9,.9,[-1.05,-1.2,-.9,-.7,-1.35]]]){
      let most=0;const cx=q.gx-u*part,cz=q.gz-w*part;for(const s of [-1,1])for(const b of bends)most=max(most,view([cx+(-uz*s*cos(b)+ux*sin(b))*far,high,cz+(ux*s*cos(b)+uz*sin(b))*far],[[q.x,.25,q.z],[q.x,.7,q.z],[q.gx,.25,q.gz],[q.gx,1.6,q.gz]]));best=min(best,most);
    }
    return best;
  }
  function spot(from,near,far,others=[],home=null){
    const L=M.net.lines.filter(l=>l.long>17&&!M.net.nodes[l.a].cost&&!M.net.nodes[l.b].cost);let best=null,least=1e9;
    for(let n=0,good=0;n<6000&&good<14;n++){
      const l=L[floor(random()*L.length)],s=8+random()*(l.long-16);if(random()*90>l.long)continue;const [x,z,u,v]=along(l,s),away=hypot(from.x-x,from.z-z);
      if(away<max(20,near*.45)||away>far||home&&hypot(home.x-x,home.z-z)>210)continue;
      const side=random()<.5?-1:1,o=l.half+.62,q={x:x+v*side*o,z:z-u*side*o,nx:-v*side,nz:u*side,tx:u,tz:v};
      if([...others,...used].some(p=>hypot(p.x-q.x,p.z-q.z)<24)||M.edge(q.x,q.z).d>-.35||clear(q.x,q.z,.5)<.75)continue;
      const g=min(.6,max(0,l.half-1.35));q.gx=x+q.nx*g;q.gz=z+q.nz*g;const w=photo(q);if(w<.45)continue;
      good++;const way=M.route(from.x,from.z,-sin(from.turn||0),-cos(from.turn||0),q.gx,q.gz).length,off=(way<near?near-way:way>far?way-far:0)+(1-w)*8;
      if(off<least){least=off;best=q}if(off<4)break;
    }
    // Nothing at a nice distance: then a little further away.
    if(!best)return far>900?null:spot(from,near*.6,far*1.6,others,far>300?null:home);
    best.tx*=best.way;best.tz*=best.way;used.push(best);return best;
  }

  /* ---- Homes with cheeky flames ------------------------------------------------------------------------------- */
  const local=(f,x,y,z)=>[f.x+x*f.nz+z*f.nx,y,f.z-x*f.nx+z*f.nz];
  // Windows upstairs, dormers, the little roof above the front door and the flat roof of a porch or shed at the front.
  function seats(h){
    const list=N.flames(h).map(q=>[q.x,q.y,q.z]),d=h.door,s=h.style;if(d&&d.e.high>2.9&&s.canopy<.8)list.push([d.e.x+d.e.dx*(d.x+d.side/2)+d.e.nx*.5,2.62,d.e.z+d.e.dz*(d.x+d.side/2)+d.e.nz*.5]);
    for(const b of h.parts)if(b.H<4)for(const e of N.sides(b))if(e.front&&e.free&&e.l>1.4)for(const k of e.l>4?[.25,.75]:[.5]){const x=e.x+e.dx*e.l*k-e.nx*.45,z=e.z+e.dz*e.l*k-e.nz*.45;list.push([x,b.top(x,z)+.12,z])}return list;
  }
  // The front of a home, the street in front of it, its door, and places for up to seven flames. The neighbours in the row help.
  function fire(h){
    if(h.fire!==undefined)return h.fire;h.fire=null;N.plan(h);
    const E=N.sides(h).filter(e=>e.front).sort((p,q)=>q.l-p.l)[0];if(!E)return null;const f={x:E.x+E.dx*E.l/2,z:E.z+E.dz*E.l/2,nx:h.nx,nz:h.nz},g=M.locate(f.x+f.nx*8,f.z+f.nz*8);if(!g)return null;
    const inside=(x,z)=>[(x-f.x)*f.nz-(z-f.z)*f.nx,(x-f.x)*f.nx+(z-f.z)*f.nz],[across,out]=inside(g.x,g.z);if(abs(across)>2.5||out<5.5||out>14.5)return null;
    const row=M.houses.filter(o=>o!==h&&o.nx*h.nx+o.nz*h.nz>.97&&hypot(o.x-h.x,o.z-h.z)<13),list=[];
    for(const q of [h,...row].flatMap(seats)){const [u,v]=inside(q[0],q[2]);if(v>-3.4&&v<3&&abs(u)<10)list.push([hypot(u,(q[1]-4.4)*.8),q])}
    list.sort((p,q)=>p[0]-q[0]);const spots=[];for(const [,q] of list)if(spots.length<7&&!spots.some(p=>hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])<1.35))spots.push(q);
    if(spots.length<4)return null;const d=h.door,door=d?inside(d.e.x+d.e.dx*d.x,d.e.z+d.e.dz*d.x):[0,0];
    // Is there a porch or a shed beside the door? Then the neighbours who come to cheer stand a little more to the other side.
    door.push([0,1.2,-1.5,2.2,-2.5].find(m=>[-1.05,.25,1.5].every(k=>{const p=local(f,door[0]+m+k,0,door[1]+1.25);return clear(p[0],p[2],.9)>.3}))||0);
    return h.fire={h,id:h.id,f,x:g.x,z:g.z,out,high:h.high,door,spots};
  }
  // How well is all of it to be seen? The pictures that city.js takes there, on a wide and on an upright screen: the flames, the fire engine at work,
  // and the people who cheer in front of the door.
  function burns(h,count=7){
    const q=fire(h);if(!q||q.spots.length<count||abs(q.door[0])>4.2||q.door[1]<-3)return -2;
    const {f,out}=q,[at,s,side]=q.door,d=at+side,tops=q.spots.slice(0,count).flatMap(([x,y,z])=>[[x,y+2,z],[x,y+.7,z],[x,y-.6,z]]),door=[local(f,d-1,1,s+1.3),local(f,d+1.4,1,s+1.3)];
    const good=(x,y,z,see,car,last)=>eye(local(f,x,y,z),see,car,last).good,both=(x,y,z,bend)=>max(good(x,y,z,tops,[q.x,q.z,2.6,bend],1.4),good(-x,y,z,tops,[q.x,q.z,2.6,bend],1.4));
    return min(good(3.6,2.5,max(8.3,out+1.5),tops,null,1.4),both(2,3.4,max(9.6,out+3.9),.5),both(5,3.3,max(8.5,out+3.6),.3),max(good(d+3.6,2.3,max(8.4,out+1.5),door,[q.x,q.z,3.4]),good(d-3.6,2.3,max(8.4,out+1.5),door,[q.x,q.z,3.4])));
  }
  function flames(c,count,burnt){
    let best=null,least=1e9;const L=M.houses.filter(h=>h.burn&&!burnt.has(h.id)&&fire(h));
    for(const h of L){
      const q=h.fire,d=hypot(c.x-q.x,c.z-q.z);if(d<28||d>260)continue;const way=M.route(c.x,c.z,-sin(c.turn),-cos(c.turn),q.x,q.z).length,off=(way<70?70-way:way>150?way-150:0)+max(0,count-h.burn)*45+random()*30;if(off<least){least=off;best=q}
    }
    best??=L[floor(random()*L.length)].fire;return {...best,spots:best.spots.slice(0,min(count,best.h.burn))};
  }

  /* ---- Thieves and the party ---------------------------------------------------------------------------------------- */
  // A crossing not too far off, never in a dead end.
  function meet(c){let node=0,least=1e9;for(const n of M.net.nodes){const d=abs(hypot(n.x-c.x,n.z-c.z)-40)+random()*9+n.cost*2+(n.next.length<3?6:0);if(d<least){least=d;node=n.id}}return node}
  // Which way the policeman can come walking, straight on if possible, and from how far.
  function come(x,z,ux,uz){
    let best=[ux,uz,2.4],most=0;for(const w of [0,.4,-.4,.8,-.8,1.3,-1.3,1.9,-1.9]){const a=ux*cos(w)-uz*sin(w),b=ux*sin(w)+uz*cos(w);let r=1.2;while(r<7&&clear(x+a*(r+.4),z+b*(r+.4),.6)>.3)r+=.4;const v=min(r,7)-abs(w)*1.2;if(v>most){most=v;best=[a,b,max(2.4,r)]}}return best;
  }
  // The ball court on the school yard. The camera hangs on the side (dx, dz) and sees the climbing tower and the school.
  const stage={x:-211,z:-199,dx:0,dz:-1,bell:'school'};

  Object.assign(M,{clear,step:-.04,base,spot,fire:flames,meet,come,eye,view,stage});
  return {clear,sight,view,eye,base,spot,fire,burns,flames,meet,stage,posts,starts,things,photo,local,along};
})();
if(typeof module!=='undefined')module.exports=WeezenhofJobs;
