'use strict';
// Politie en boefje, the second map, part 5. What stands in the streets and gardens: trees, lamps, parked cars, things to play with,
// ducks, neighbours, the shops' names and the tent of the animal doctor. plan() only makes lists of places, so it also runs in Node.
const WeezenhofProps=(()=>{
  const M=CityWeezenhof,N=WeezenhofTown,{sin,cos,abs,min,max,hypot,floor,atan2,PI}=Math,CELL=60;
  const face=(nx,nz)=>atan2(-nx,-nz),frac=v=>v-floor(v),hash=(a,b=0)=>frac(sin(a*12.9898+b*78.233)*43758.5453);

  /* ---- Which kinds there are ------------------------------------------------------------------ */
  // near: up to here the fine model, further away the rough one (the same name with a 0). far: up to here it is drawn. line: the same for the dark contour.
  // tall and wide: the size of the model. leaf: hides nothing when it stands between the camera and the hero.
  const tree=(tall,wide,more)=>({near:78,far:345,line:58,leaf:1,tall,wide,size:6,...more}),bush={near:26,far:104,line:30,leaf:1,size:1.5};
  const kinds={
    linde:tree(9.9,3.6),eik:tree(11.8,4.6),esdoorn:tree(8.6,2.9),beuk:tree(8.4,2.9),waaier:tree(14,3.4),berk:tree(10.3,2.2),spar:tree(12.2,2.5),bloesem:tree(4.5,1.7,{near:46,far:190,line:44,size:3}),
    struik1:{...bush,tall:1.25,wide:1.05},struik2:{...bush,tall:1.2,wide:1},struik3:{...bush,tall:1.15,wide:.95},bloempot:{far:34,line:22},
    auto1:{near:52,far:185,line:46,size:3,tint:1},auto2:{near:52,far:185,line:46,size:3,tint:1},auto3:{near:52,far:185,line:46,size:3,tint:1},
    lamp:{far:170,line:56,size:2.5},zitbank:{far:80,line:36},prullenbak:{far:70,line:32},brievenbus:{far:80,line:40},bushokje:{far:170,line:70,size:3},
    schommel:{far:150,line:70,size:3},klimtoren:{far:190,line:80,size:5},wipkip:{far:90,line:45},nestschommel:{far:150,line:70,size:4},stronken:{far:90,line:45,size:3},tafeltennis:{far:100,line:45,size:2},
    doel:{far:130,line:50,size:3},picknick:{far:100,line:45,size:2},vlag:{far:260,line:80,size:4},boomzuil:{far:190,line:80,size:3},kraam:{far:150,line:60,size:2},
    fiets1:{far:62,line:30},fiets2:{far:62,line:30},fiets3:{far:62,line:30},zwaan:{far:110,line:45,still:1},woerd:{far:70,line:30,still:1},tent:{far:260,line:90,size:4},'bord-dokter':{far:240,line:90},
    oma:{far:90,line:45,folk:1},opa:{far:90,line:45,folk:1},bakker:{far:90,line:45,folk:1},dierendokter:{far:110,line:55,folk:1},agent:{far:100,line:55,folk:1},kind:{far:90,line:45,folk:1}
  };
  const lacquer=['#f3f5f9','#d5dae4','#aab2c2','#6d7690','#4b5574','#3f7fd0','#7cc4ec','#d94a4a','#f2b83a','#4fb08c','#f08a4a','#f3f5f9','#c9d0dc','#8f6fd0'];
  const greens=['#ffffff','#f1ffe6','#fff7dc','#e6f7ea','#fffbe6','#eef6e2'];

  /* ---- Where everything stands -------------------------------------------------------------------- */
  let places=null;
  function plan(){
    if(places)return places;const P=places=[],D=M.data;
    const put=(name,x,z,turn=0,more)=>{const p={name,x,y:0,z,turn,sx:1,sy:1,...more};P.push(p);return p};
    // Trees: how high and how wide they are was measured from the air, and which ones have blossom or stay green in winter. The other kinds are chosen here:
    // neighbours are often of the same kind.
    const parks=D.spots.filter(s=>s.name==='klimtoren');
    for(const [i,t] of D.trees.entries()){
      const r=hash(t.x,t.z),zone=hash(floor(t.x/75),floor(t.z/75)),v=r<.62?zone:hash(t.z,t.x),fan=parks.some(p=>hypot(p.x-t.x,p.z-t.z)<62);
      // The tallest are a little lower than outside, so that children can still see the sky.
      const h=t.h<10?t.h:10+(t.h-10)*.65,y=-.08;let name;
      if(t.h<3.4)name=t.sort===1&&t.h>2?'bloesem':v<.5?'struik1':v<.93?'struik2':'struik3';
      else if(t.sort===1)name='bloesem';else if(t.sort===2)name='spar';
      else if(t.h<6.2)name=v<.08?'bloesem':v<.20?'beuk':v<.45?'berk':v<.8?'esdoorn':'linde';
      else if(t.h<12)name=v<.36?'esdoorn':v<.66?'linde':v<.90?'berk':'beuk';
      else name=fan&&r<.7?'waaier':v<.42?'eik':v<.74?'linde':v<.88?'esdoorn':'waaier';
      const k=kinds[name],s=h/k.tall,w=t.r/k.wide*(t.h<10?1:.85);
      put(name,t.x,t.z,r*6.28,{y:name[0]==='s'&&name[1]==='t'?y-.13*s:y,sy:s,sx:max(s*.72,min(s*1.42,w)),tint:greens[i%6]});
    }
    for(const l of D.lamps)put('lamp',l.x,l.z,face(l.nx,l.nz),{y:-.05});
    // Parked cars, nose in or nose out, or along the kerb.
    const car=(x,z,t,q)=>put('auto'+(1+q%3),x,z,t+(hash(x)-.5)*.05,{y:-.03,tint:lacquer[q%14]});
    for(const b of D.bays)if(b.car)car(b.x+(b.deep?b.nx*.12:0),b.z+(b.deep?b.nz*.12:0),(b.deep?face(b.nx,b.nz):face(-b.nz,b.nx))+(b.car%2?PI:0),b.car);
    // And in front of a garage, where the driveway is long enough.
    const lines=new M.Grid(8);for(const l of D.fences)for(let i=0;i+1<l.n;i++){const x=l.p[2*i],z=l.p[2*i+1],u=l.p[2*i+2]-x,v=l.p[2*i+3]-z,s=hypot(u,v);if(s>.05)lines.add(min(x,x+u)-2,min(z,z+v)-2,max(x,x+u)+2,max(z,z+v)+2,[x,z,u/s,v/s,s])}
    const free=(x,z,d)=>lines.at(x,z).every(([a,b,u,v,s])=>{const t=max(0,min(s,(x-a)*u+(z-b)*v));return hypot(x-a-t*u,z-b-t*v)>d});
    for(const h of M.houses){
      if(h.seed%2)continue;const g=N.plan(h).find(q=>q.garage);if(!g)continue;const e=g.e,x=e.x+e.dx*g.x+e.nx*2.9,z=e.z+e.dz*g.x+e.nz*2.9;if([-2.2,0,2.4].every(k=>free(x+e.nx*k,z+e.nz*k,1.05)&&M.open(x+e.nx*k,z+e.nz*k,0)>(k<0?.55:.95)&&M.path(x+e.nx*k,z+e.nz*k)>.1))car(x,z,face(e.nx,e.nz)+(h.seed%5<3?PI:0),h.seed)
    }

    let bikes=0;
    for(const s of D.spots){
      const turn=face(s.nx,s.nz),at=(x,z)=>[s.x+x*s.nz+z*s.nx,s.z-x*s.nx+z*s.nz];
      if(s.name==='eenden'||s.name==='zwanen'){
        const swan=s.name==='zwanen',spin=hash(s.x)<.5?-1:1,R=swan?1.6:1.2;
        for(let d=0;d<(swan?1+(hash(s.z)<.4):3);d++){const w=(swan?.20:.34)*spin,o=hash(s.x,s.z)*6+d*(swan?1:.62)*spin;put(swan?'zwaan':'woerd',s.x,s.z,0,{y:N.Y.water,sx:swan?1.25:1.35,sy:swan?1.25:1.35,move:(p,time)=>{const a=o-time*w;p.x=s.x+cos(a)*R;p.z=s.z+sin(a)*R;p.y=N.Y.water+.02*sin(time*2+o);p.turn=face(sin(a)*spin,-cos(a)*spin)}})}
      }else if(s.name==='fietsen')for(let k=0;k<7;k++){if(hash(s.x,k)<.2)continue;const [x,z]=at((k-3)*.72,0);put('fiets'+(1+bikes++%3),x,z,turn+(k%2?PI:0)+(hash(k)-.5)*.1,{y:-.07})}
      else{put(s.name,s.x,s.z,turn,{y:s.name==='klimtoren'||s.name==='wipkip'||s.name==='nestschommel'||s.name==='stronken'?-.09:-.07});
        // Neighbours: children where there is something to play with, somebody who waits for the bus.
        if(s.name==='klimtoren')for(const [x,z,a] of [[-3.9,2.6,.4],[3.6,3.2,-.5]])put('kind',...at(x,z),turn+a,{y:-.08});
        if(s.name==='schommel')put('oma',...at(4.3,1.0),turn+.5,{y:-.08});if(s.name==='tafeltennis')put('kind',...at(0,-2.3),turn+PI,{y:-.08});
        if(s.name==='bushokje')put(hash(s.x)<.5?'opa':'oma',...at(.4,.9),turn+.2,{y:-.06});if(s.name==='kraam')put('bakker',...at(-.6,-1.1),turn,{y:-.06});if(s.name==='stronken')put('kind',...at(.6,.2),turn-1,{y:-.08});
      }
    }
    // Shrubs that stand out of the planted beds.
    for(const [i,s] of D.beds.entries()){
      const [x0,z0,x1,z1]=frame(s),high=.3+.06*s.h[0],many=min(34,floor(size(s)/12+hash(i)*.9)),mine=[];for(let k=0,n=0;k<many*5&&n<many;k++){
        const x=x0+hash(i,k)*(x1-x0),z=z0+hash(k,i+.5)*(z1-z0);if(!M.within(s.p,s.n,x,z)||rim(s,x,z)<.5||M.path(x,z)<.5||mine.some(q=>hypot(q[0]-x,q[1]-z)<1.4))continue;
        n++;mine.push([x,z]);const q=.8+hash(x,z)*.65;put(['struik1','struik2','struik1','struik2','struik1','struik3'][k%6],x,z,k*2.1,{y:high*.42-.1,sx:q*1.05,sy:q,tint:greens[k%6]});
      }
    }
    // Shrubs in the front gardens, flower pots beside front doors, and here and there somebody who waves.
    for(const g of D.yards)if(g.h[0]===1){
      const h=M.houses[g.h[1]],rnd=M.random(h.seed*13+3);rnd();const [x0,z0,x1,z1]=frame(g),area=size(g),earth=N.bed(h)===2,many=min(earth?9:4,floor(area/(earth?4.5:15))+(rnd()<.7?1:0)),mine=[],d=door(h);
      for(let k=0,n=0;k<(earth?30:14)&&n<many;k++){
        const x=x0+rnd()*(x1-x0),z=z0+rnd()*(z1-z0);if(!M.within(g.p,g.n,x,z)||rim(g,x,z)<.5||M.open(x,z,0)<.75||mine.some(q=>hypot(q[0]-x,q[1]-z)<1.15)||!free(x,z,.75))continue;
        // The way to the front door and the driveway stay free.
        if(d){const u=(x-d.x)*d.nz-(z-d.z)*d.nx,v=(x-d.x)*d.nx+(z-d.z)*d.nz;if(abs(u)<1.35&&v>-.5)continue}
        if(N.plan(h).some(q=>{if(!q.garage)return false;const e=q.e,u=(x-e.x)*e.dx+(z-e.z)*e.dz-q.x,v=(x-e.x)*e.nx+(z-e.z)*e.nz;return abs(u)<1.9&&v>-.5}))continue;
        n++;mine.push([x,z]);const s=.55+rnd()*.5;put(rnd()<.10&&area>30?'bloesem':['struik1','struik3','struik2','struik1'][floor(rnd()*4)],x,z,rnd()*6,{y:-.08,sx:s*(1+rnd()*.25),sy:s,tint:greens[k%6]});if(P[P.length-1].name==='bloesem'){const q=P[P.length-1];q.sx=q.sy=.7+rnd()*.3}
      }
      if(!d)continue;const beside=(u,v,room)=>[1,-1].map(s=>[d.x+s*d.nz*u+d.nx*v,d.z-s*d.nx*u+d.nz*v,s]).find(([x,z])=>M.open(x,z,0)>room);
      if(h.id%3===0){const q=beside(d.w+.42,.36,.22);if(q)put('bloempot',q[0],q[1],0,{y:-.04})}
      if(h.id%19===4){const q=beside(.9,1.2,.45);if(q)put(['oma','opa','kind','bakker'][h.id%4],q[0],q[1],face(d.nx,d.nz)+q[2]*.3,{y:-.05})}
    }
    // The beds of the school yard.
    for(const [i,s] of D.paint.filter(s=>s.h[0]===8).entries()){
      const [x0,z0,x1,z1]=frame(s),many=floor(size(s)/2.4),mine=[];for(let k=0,n=0;k<many*4&&n<many;k++){const x=x0+hash(k,i)*(x1-x0),z=z0+hash(i+.3,k)*(z1-z0);if(!M.within(s.p,s.n,x,z)||rim(s,x,z)<.35||M.open(x,z,0)<.7||mine.some(q=>hypot(q[0]-x,q[1]-z)<1))continue;
        n++;mine.push([x,z]);const q=.5+.35*hash(z,x);put(['struik1','struik3','struik1','struik2'][k%4],x,z,k*2.1,{y:-.09,sx:q,sy:q,tint:greens[k%6]})}
    }
    // Around the school and the shops.
    for(const [name,x,z,a] of [['kind',-216.2,-187.2,2.4],['kind',-204.6,-190.6,-1.2],['opa',-198,-176.5,1.9],['oma',-126.5,-198.6,1.2],['opa',-126.2,-183.4,1.6],['kind',-124.6,-201,.9]])put(name,x,z,a,{y:-.07});
    return P;
  }
  // The front door of a home: its place, the way it looks and half its width.
  function door(h){N.plan(h);const d=h.door;if(!d)return null;const e=d.e;return {x:e.x+e.dx*(d.x+d.side/2),z:e.z+e.dz*(d.x+d.side/2),nx:e.nx,nz:e.nz,w:d.w/2+d.side/2}}
  const frame=s=>{let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<s.n;i++){x0=min(x0,s.p[2*i]);x1=max(x1,s.p[2*i]);z0=min(z0,s.p[2*i+1]);z1=max(z1,s.p[2*i+1])}return [x0,z0,x1,z1]},size=s=>abs(N.surface(N.points(s.p,s.n)));
  // How far is the edge of a shape?
  function rim(g,x,z){let d=99;const p=g.p;for(let i=0;i<g.n;i++){const j=(i+1)%g.n,ax=p[2*i],az=p[2*i+1],ux=p[2*j]-ax,uz=p[2*j+1]-az,l=ux*ux+uz*uz||1,t=max(0,min(1,((x-ax)*ux+(z-az)*uz)/l));d=min(d,hypot(x-ax-t*ux,z-az-t*uz))}return d}

  /* ---- Drawing -------------------------------------------------------------------------------------- */
  let sets={},cells=[],swim=[],last=null,folk={},tent=null,pools=null;
  function matrix(p,a,i){
    const c=cos(p.turn),s=sin(p.turn);a[i]=c*p.sx;a[i+1]=0;a[i+2]=-s*p.sx;a[i+3]=0;a[i+4]=0;a[i+5]=p.sy;a[i+6]=0;a[i+7]=0;a[i+8]=s*p.sx;a[i+9]=0;a[i+10]=c*p.sx;a[i+11]=0;a[i+12]=p.x;a[i+13]=p.y;a[i+14]=p.z;a[i+15]=1;
  }
  function build(world){
    const W=CityWorld,gl=W.gl,P=plan(),count={},room=new Map();sets={};cells=[];swim=[];folk={};last=null;
    gl.leaf??=W.soft({snowy:true,rim:.2,fade:true});gl.leafInk??=W.inkMaterial(0,null,null,true);
    for(const p of P)count[p.name]=(count[p.name]||0)+1;for(const name of ['tent','bord-dokter','dierendokter'])count[name]=1;
    for(const name in count){
      const k=kinds[name],n=count[name],shape=W.shape(name);let paint=k.leaf?gl.leaf:gl.plain,ink=k.leaf?gl.leafInk:gl.ink;
      if(k.folk){
        const rig=BobbieRig.make(shape.userData.bones);paint=W.soft({bones:11,rim:.24});ink=W.inkMaterial(11);
        paint.userData.own.bones.value=ink.userData.own.bones.value=rig.world;folk[name]=rig;rig.solve();
      }
      const make=(g,m,shadow)=>{const o=new THREE.InstancedMesh(g,m,n);o.frustumCulled=false;o.count=0;o.instanceMatrix.setUsage(THREE.DynamicDrawUsage);o.castShadow=shadow&&!k.still&&!k.folk;o.receiveShadow=true;
        if((k.leaf||k.tint)&&m!==ink){o.setColorAt(0,new THREE.Color('#ffffff'));o.instanceColor.setUsage(THREE.DynamicDrawUsage)}world.add(o);return o};
      sets[name]={k,n:[0,0,0],fine:make(shape,paint,true),edge:k.line?make(shape.userData.edge,ink,false):null,rough:k.near?make(W.shape(name+'0'),paint,true):null};
    }
    for(const p of P){
      const s=sets[p.name],q={s,x:p.x,z:p.z,r:(s.k.size||1)*max(1,p.sx)+1,A:new Float32Array(16),c:null,p};matrix(p,q.A,0);if(p.tint){const c=new THREE.Color(p.tint);q.c=[c.r,c.g,c.b]}
      if(p.move){swim.push(q);p.move(p,0)}
      const i=floor(p.x/CELL),j=floor(p.z/CELL),key=i*4096+j;let c=room.get(key);if(!c){room.set(key,c={x:(i+.5)*CELL,z:(j+.5)*CELL,list:[]});cells.push(c)}c.list.push(q);
    }
    // The tent of the animal doctor moves to another lawn for every round.
    const c={x:0,z:0,list:[]};cells.push(c);tent={cell:c,parts:[['tent',0,0,0,0],['bord-dokter',0,3.06,1.62,0],['dierendokter',1.15,-.03,2.15,.05]].map(([name,x,y,z,turn])=>{const s=sets[name],q={s,x:0,z:0,r:6,A:new Float32Array(16),c:null,o:[x,y,z,turn],p:{sx:1,sy:1}};c.list.push(q);return q}),board:board(world)};
    // At night every lamp throws a warm round of light on the ground.
    const disc=new THREE.BufferGeometry();disc.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,0,1,1,0,1,1,0,-1,-1,0,-1]),3));disc.setIndex([0,1,2,0,2,3]);
    pools=new THREE.InstancedMesh(disc,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{dark:gl.shared.dark,far:gl.shared.far},
      vertexShader:'varying vec2 at;varying float deep;void main(){at=position.xz;vec4 e=viewMatrix*modelMatrix*instanceMatrix*vec4(position.x*5.6,.13,position.z*5.6,1.);deep=-e.z;gl_Position=projectionMatrix*e;}',
      fragmentShader:'uniform float dark;uniform vec2 far;varying vec2 at;varying float deep;void main(){float r=length(at),k=1.-smoothstep(0.,1.,r);gl_FragColor=vec4(vec3(1.,.70,.32)*k*k*.55*smoothstep(.2,1.,dark)*(1.-smoothstep(far.x*.7,far.y*.6,deep)),1.);}'}),count.lamp);
    pools.frustumCulled=false;pools.count=0;pools.instanceMatrix=sets.lamp.fine.instanceMatrix;pools.renderOrder=2;world.add(pools);
    names(world);place(null);
  }
  // Put the tent somewhere: its middle and the way it looks. Without a place it is gone.
  function place(at){
    const {cell,parts,board}=tent;last=null;board.visible=!!at;if(!at){cell.x=1e6;for(const q of parts)q.x=1e6;return}
    cell.x=at.x;cell.z=at.z;for(const q of parts){const [x,y,z,turn]=q.o;Object.assign(q.p,{x:at.x+x*at.nz+z*at.nx,y,z:at.z-x*at.nx+z*at.nz,turn:face(at.nx,at.nz)+turn});q.x=q.p.x;q.z=q.p.z;matrix(q.p,q.A,0)}
    board.position.set(at.x+1.63*at.nx,0,at.z+1.63*at.nz);board.rotation.y=atan2(at.nx,at.nz);
  }
  function show(time,all=false){
    const gl=CityWorld.gl,cam=gl.camera,e=cam.matrixWorld.elements,fx=-e[8],fz=-e[10],l=hypot(fx,fz)||1,ux=fx/l,uz=fz/l,x=cam.position.x,z=cam.position.z,k=Math.tan(cam.fov*PI/360)*max(1,cam.aspect)*1.12+.1,q=gl.small?.72:1;
    const still=last&&!all&&hypot(last.x-x,last.z-z)<.4&&last.ux*ux+last.uz*uz>.9997&&last.k===k;
    for(const s of swim)if(hypot(s.x-x,s.z-z)<120){s.p.move(s.p,time);matrix(s.p,s.A,0)}
    if(still&&!swim.some(s=>hypot(s.x-x,s.z-z)<112))return;
    for(const name in sets)sets[name].n.fill(0);
    // The shadows are drawn for a square around lit, also for what stands behind the camera.
    const [lx,lz]=all&&gl.lit||[x,z],reach=CityWeezenhof.scenery.shade*1.25;
    const copy=(o,i,s)=>{const A=o.instanceMatrix.array,B=s.A;for(let j=0;j<16;j++)A[16*i+j]=B[j];if(s.c&&o.instanceColor){const C=o.instanceColor.array;C[3*i]=s.c[0];C[3*i+1]=s.c[1];C[3*i+2]=s.c[2]}};
    for(const c of cells){
      const cx=c.x-x,cz=c.z-z,cd=hypot(cx,cz);if(all?hypot(c.x-lx,c.z-lz)>reach+44:cd>390||cx*ux+cz*uz<-52)continue;
      for(const s of c.list){
        const dx=s.x-x,dz=s.z-z,d=hypot(dx,dz),t=s.s,K=t.k;
        if(all){if(K.still||K.folk||d>K.far)continue}else{const ahead=dx*ux+dz*uz;if(d>(K.far>150?K.far:K.far*q)||ahead<-s.r||abs(dx*uz-dz*ux)>ahead*k+s.r*1.7)continue}
        if(t.rough&&d>K.near*q)copy(t.rough,t.n[2]++,s);else{copy(t.fine,t.n[0]++,s);if(t.edge&&!all&&d<K.line*q)copy(t.edge,t.n[1]++,s)}
      }
    }
    for(const name in sets){const s=sets[name];[s.fine,s.edge,s.rough].forEach((o,i)=>{if(!o)return;o.count=s.n[i];o.visible=s.n[i]>0;if(!s.n[i])return;const set=(a,w)=>{a.clearUpdateRanges?.();a.addUpdateRange?.(0,w*s.n[i]);a.needsUpdate=true};set(o.instanceMatrix,16);if(o.instanceColor)set(o.instanceColor,3)})}
    pools.count=sets.lamp.fine.count;pools.visible=gl.shared.dark.value>.3&&!all;
    last=all?null:{x,z,ux,uz,k};
  }

  /* ---- Words ------------------------------------------------------------------------------------------- */
  // Ordinary names only, no real shops.
  const words=['DIERENDOKTER','SUPERMARKT','BAKKER','BLOEMEN','SNACKBAR','KAPPER','APOTHEEK','BOEKEN','SPORTHAL','SCHOOL'],paper=['#ff4f8f','#ff7a2f','#d9822b','#e0457b','#e8b321','#8a5fd0','#2f9e6a','#2c8fd8','#2f7dd9','#3f9b57'];
  function sheet(){
    return CityWorld.sheet(1024,640,c=>{
      c.clearRect(0,0,1024,640);c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
      words.forEach((w,i)=>{
        const x=256+512*(i%2),y=64+128*floor(i/2);c.fillStyle='#2a1f55';c.beginPath();c.roundRect(x-252,y-60,504,120,26);c.fill();c.fillStyle=paper[i];c.beginPath();c.roundRect(x-244,y-52,488,104,20);c.fill();c.fillStyle='#ffffff40';c.beginPath();c.roundRect(x-236,y-46,472,30,14);c.fill();
        c.font='900 72px "Comic Sans MS","Chalkboard SE","Trebuchet MS",system-ui,sans-serif';const k=min(1,440/c.measureText(w).width);c.save();c.translate(x,y+4);c.scale(k,1);c.lineWidth=12;c.strokeStyle='#2a1f55';c.strokeText(w,0,0);c.fillStyle='#fff9ea';c.fillText(w,0,0);c.restore();
      });
    },false);
  }
  // A board w metres wide with word i. It looks along +z of its own group, or along (nx, nz) in the world.
  function sign(P,N0,U,I,i,x,y,z,nx,nz,w){const k=P.length/3,h=w*120/504,u=(i%2)/2+4/1024,v=1-(floor(i/2)*128+4)/640,du=504/1024,dv=120/640;for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){P.push(x+nz*a*w/2,y+b*h/2,z-nx*a*w/2);N0.push(nx,0,nz);U.push(a<0?u:u+du,b<0?v-dv:v)}I.push(k,k+1,k+2,k,k+2,k+3)}
  function plate(list){const P=[],Q=[],U=[],I=[];for(const a of list)sign(P,Q,U,I,...a);const g=new THREE.BufferGeometry(),set=(k,a,n)=>g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(a),n));set('position',P,3);set('normal',Q,3);set('uv',U,2);g.setIndex(I);g.computeBoundingSphere();return g}
  let paint=null;
  const cloth=()=>paint??=new THREE.MeshLambertMaterial({map:sheet(),alphaTest:.4});
  function board(world){const o=new THREE.Mesh(plate([[0,0,2.02,.05,0,1,2.5]]),cloth());world.add(o);return o}
  function names(world){
    const list=[];let k=0;for(const b of M.bodies)if(b.sort==='winkel')for(const f of N.fronts(b))if(f.w>3){list.push([1+k++%7,f.x+f.nx*.42,f.y,f.z+f.nz*.42,f.nx,f.nz,min(3.4,f.w-.8)])}
    for(const [i,sort] of [[8,'zaal'],[9,'school']])for(const f of N.titles(sort))list.push([i,f.x+f.nx*.2,f.y,f.z+f.nz*.2,f.nx,f.nz,f.w]);
    if(list.length){const o=new THREE.Mesh(plate(list),cloth());world.add(o)}
  }
  function close(){paint?.map.dispose();paint?.dispose();paint=null;sets={};cells=[];swim=[];last=pools=null}
  return {plan,build,show,place,face,close,folk:()=>folk,kinds};
})();
if(typeof module!=='undefined')module.exports=WeezenhofProps;
