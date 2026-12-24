'use strict';
// Politie en boefje, part 4. What stands in the streets and floats in the canals: trees, lamps, bikes, stalls, boats, name boards
// and the people who live here. plan() only makes lists of places, so it also runs in Node.
const CityProps=(()=>{
  const M=CityMap,{TAU,HALF,rings,canals,blocks,spokes}=M,{sin,cos,atan2,abs,min,max,hypot,floor,PI}=Math,WATER=-1.45;
  // How far to turn a model so that it looks along (nx, nz).
  const face=(nx,nz)=>atan2(-nx,-nz);
  let places=null;
  function plan(){
    if(places)return places;
    const P=places={},rnd=M.random(77),pick=a=>a[floor(rnd()*a.length)];
    const put=(name,x,y,z,turn=0,size=1,more)=>{const p={x,y,z,turn,size,...more};(P[name]??=[]).push(p);return p};
    // Around the church: OUT looks away from it, IN towards it, ALONG clockwise.
    const OUT=0,IN=PI,ALONG=-PI/2,round=(name,r,t,look=0,y=.05,size=1,more)=>{const [x,z]=M.at(r,t);return put(name,x,y,z,-t+look,size,more)};
    const clear=(t,r,list,room)=>list.every(q=>abs(M.turn(t-q))*r>room),all=spokes.map(s=>s.t),even=all.filter((_,j)=>j%2===0);
    // The church, and pots with tulips around it.
    put('toren',0,0,0);for(let k=0;k<12;k++)round(k%2?'tulpen1':'tulpen2',8.75,(k+.5)*TAU/12,OUT,0,1.1);
    // Along the water.
    rings.forEach((g,i)=>{
      const inner=i%2===0,water=inner?g.b:g.a,home=inner?g.a:g.b,s=inner?1:-1,line=water-s*1.2,look=inner?IN:OUT,tree=['boom1','boom2','boom1','boom3','boom2'][i],bridges=i===4?[]:i<2?even:all;
      const n=floor(line*TAU/4.7);
      for(let k=0;k<n;k++){
        const t=(k+.5)*TAU/n,q=k%8;if(!clear(t,line,bridges,HALF+1.7))continue;
        if(q===0||q===3||q===6)round(tree,line,t,rnd()*TAU,.05,.84+rnd()*.26);
        else if(q===1||q===5)round('lantaarn',line,t,ALONG);
        else if(q===2)round('bank',line,t,look);
        else if(q===4)for(const d of [-1,1])round(pick(['fiets1','fiets2','fiets3']),line+d*.34,t+d*.5/line,ALONG+(d>0?PI:0)+(rnd()-.5)*.12);
        else round(pick(['tulpen1','tulpen2']),line,t,0,.05,1.15);
      }
      // Little posts between street and pavement, but not in front of the doors of the fire engine.
      const post=home+s*1.2,m=floor(post*TAU/3.3),joins=i===0?even:all;
      for(let k=0;k<m;k++){
        const t=(k+.5)*TAU/m;if(!clear(t,post,joins,HALF+.9))continue;
        const [x,z]=M.at(post,t);if(M.houses.some(h=>h.kind!=='huis'&&hypot(M.front(h).x-x,M.front(h).z-z)<h.w/2+.6))continue;
        round('paaltje',post,t,look);
      }
    });
    // The houses: flowers on the sills, pots beside the door, a bike against the wall.
    const person=[];
    for(const h of M.houses){
      const f=M.front(h),turn=face(f.nx,f.nz),spot=(name,x,y,z,size=1,more)=>put(name,f.x+x*f.nz+z*f.nx,y,f.z-x*f.nx+z*f.nz,turn+(more?.look||0),size,more);
      for(const [x,y,w] of h.boxes||[])spot('bloembak',x,y,0,1,{wide:w});
      if(h.sign)spot('bord-'+h.kind,h.sign[0],h.sign[1],h.sign[2],1.25);
      const k=h.seed%11,dx=h.door?h.door[0]:0;
      if(h.kind==='huis'&&k<4)for(const s of k<2?[-1,1]:[1])spot(k%2?'tulpen1':'tulpen2',dx+s*(h.shop?1.0:1.35),.09,.42,.92);
      if(h.kind==='huis'&&!h.shop&&k>7&&abs(dx)>.6)spot(pick(['fiets1','fiets2','fiets3']),-Math.sign(dx)*h.w*.2,.09,.34,1,{look:PI/2});
      if(k===6&&h.last)spot('brievenbus',h.w*.36,.09,.75);
      if(h.shop&&(h.shop==='bloemen'||h.shop==='groente'))for(const s of [-1,1])spot('tulpen1',s*h.w*.34,.09,.7,1.05);
      if(h.b===0&&h.side<0&&h.shop)person.push([h.shop==='bakker'||h.shop==='kaas'?'bakker':pick(['oma','opa','kind']),f.x+f.nx*1.05+h.w*.28*f.nz,.09,f.z+f.nz*1.05-h.w*.28*f.nx,turn]);
      else if(h.kind==='huis'&&h.id%9===4){const s=h.id%2?1:-1;person.push([pick(['oma','opa','kind','bakker']),f.x+f.nx*.85+s*h.w*.25*f.nz,.09,f.z+f.nz*.85-s*h.w*.25*f.nx,turn+s*.5])}
      if(h.kind==='dokter'||h.kind==='politie')spot(h.kind==='dokter'?'dierendokter':'agent',h.kind==='dokter'?2.9:2.4,h.kind==='dokter'?.09:.09,1.0);
      if(h.kind==='brandweer'||h.kind==='politie')for(const s of [-1,1])spot('tulpen1',s*(h.w/2-.7),.09,.6,1.1);
    }
    // The square: a market with flowers, little tables and trees.
    for(let m=0;m<6;m++){
      const mid=(m+.5)*TAU/6,r=27.6,at=(name,d,look=IN,y=0,size=1,dr=0)=>round(name,r+dr,mid+d/r,look,y,size);
      for(const s of [-1,1]){at('boom3',s*8.5,rnd()*TAU,0,.9);at('lantaarn',s*6.7,ALONG)}
      if(m===3){for(const s of [-1,1])at('bank',s*3.6)}
      else if(m%2===0){for(const s of [-1,1])at('kraam',s*2.9);person.push(['oma',...M.at(r-1.5,mid+1.4/r),-mid+.4],['bakker',...M.at(r-1.4,mid-4.4/r),-mid-.3])}
      else{for(const d of [-4.4,-1.5,1.5,4.4])at('terras',d,ALONG,0,1,(abs(d)>2?.2:-.4));person.push(['kind',...M.at(r-1.3,mid+3/r),-mid+PI],['opa',...M.at(r-1.2,mid-3.0/r),-mid+PI])}
    }
    // The parks: a fountain, flowers, benches, hedges and trees beside the path.
    for(const [b,m] of M.parks){
      const B=blocks[b],mid=(m+.5)*TAU/B.n,r0=(B.a+B.b)/2,[cx,cz]=M.at(r0,mid),t0=m*TAU/B.n+(HALF+.35)/B.a,t1=(m+1)*TAU/B.n-(HALF+.35)/B.b,path=t=>r0+3.9*sin((t-t0)/(t1-t0)*TAU*1.5+.6)*sin((t-t0)/(t1-t0)*PI),busy=[];
      put('fontein',cx,.095,cz,0,1.15);
      for(let k=0;k<8;k++){const a=(k+.5)*TAU/8;put(k%2?'tulpen1':'tulpen2',cx+3.55*sin(a),.095,cz+3.55*cos(a),0,1)}
      for(const [r,s,look] of [[B.a+.45,-1,IN],[B.b-.45,1,OUT]])for(let q=(t0+t1)/2-(t1-t0)/2+1.4/r;q<t1-1.2/r;q+=2.08/r)if(abs(q-mid)*r>2.3)round('haag',r,q,look,.05,1.03);
      for(let tries=0;tries<400&&busy.length<11;tries++){
        const r=B.a+2.2+rnd()*(B.b-B.a-4.4),t=t0+.03+rnd()*(t1-t0-.06),[x,z]=M.at(r,t);
        if(abs(r-path(t))<2.4||abs(t-mid)*r<2.2||hypot(x-cx,z-cz)<6.2||busy.some(q=>hypot(q[0]-x,q[1]-z)<4.1))continue;
        busy.push([x,z]);round(pick(['boom1','boom2','boom3','boom3']),r,t,rnd()*TAU,.05,.95+rnd()*.3);
      }
      for(let tries=0,n=0;tries<300&&n<9;tries++){const r=B.a+1.7+rnd()*(B.b-B.a-3.4),t=t0+.03+rnd()*(t1-t0-.06),[x,z]=M.at(r,t);if(abs(r-path(t))<2.1||abs(t-mid)*r<2||hypot(x-cx,z-cz)<5.6||busy.some(q=>hypot(q[0]-x,q[1]-z)<2))continue;busy.push([x,z]);n++;round('struik',r,t,rnd()*TAU,.05,.85+rnd()*.4)}
      for(const f of [.2,.8]){const t=t0+(t1-t0)*f;round('bank',path(t)+1.75,t,IN,.05);round('lantaarn',path(t)-1.6,t+.03,ALONG,.05)}
      person.push(['kind',cx+2.4,.1,cz+1.2,face(-2,-1)],['oma',cx-2.6,.1,cz+.9,face(2,-.6)]);
    }
    // The canals: houseboats, small boats, swans and ducks. The middle stays free for the tour boats.
    canals.forEach((c,i)=>{
      const arcs=i===0?6:12;
      for(let k=0;k<arcs;k++){
        const t=f=>(k+f)*TAU/arcs,flip=k%2?PI:0;
        round('woonboot',c.a+1.75,t(i?.34:.28),ALONG+flip,WATER,1);if(i!==1)round('woonboot',c.b-1.75,t(i?.7:.72),ALONG+PI+flip,WATER,1);
        round(k%2?'bootje1':'bootje2',c.a+1.3,t(i?.64:.55),ALONG,WATER,1.05);round(k%2?'bootje2':'bootje1',c.b-1.3,t(i?.36:.40),ALONG+PI,WATER,1.05);
        for(let q=0;q<2;q++){
          const [x,z]=M.at(c.a+4.6+q*(c.b-c.a-9.2),t(q?.52:.48)),swan=(k+q)%2===0,spin=q?1:-1,R=swan?1.5:1.1,n=swan?1:3;
          for(let d=0;d<n;d++){const w=(swan?.22:.35)*spin,o=k*1.7+d*.62*spin;put(swan?'zwaan':'woerd',x,WATER,z,0,swan?1.25:1.35,{move:(p,time)=>{const a=o-time*w;p.x=x+cos(a)*R;p.z=z+sin(a)*R;p.y=WATER+.02*sin(time*2+o);p.turn=face(sin(a)*spin,-cos(a)*spin)}})}
        }
      }
      const boats=i===0?2:3,r=(c.a+c.b)/2,way=i===1?-1:1;
      for(let k=0;k<boats;k++)put('rondvaart',0,WATER,0,0,1.08,{move:(p,time)=>{const t=(k+.1)*TAU/boats+way*time*2.1/r;[p.x,p.z]=M.at(r,t);p.y=WATER+.03*sin(time*1.3+k);p.turn=-t+(way>0?ALONG:ALONG+PI)}});
    });
    // Windmills between the tulips.
    for(let k=0;k<6;k++){
      const t=(k+.45)*TAU/6,r=228+k%2*16,size=2.1,p=round('molen',r,t,IN,.2,size);
      put('wieken',p.x+sin(p.turn+PI)*1.95*size,.2+7.0*size,p.z+cos(p.turn+PI)*1.95*size,p.turn,size,{roll:0,move:(q,time)=>{q.roll=time*(.5+.06*k)+k}});
    }
    for(const a of person){const [name,x]=a;if(a.length===4)put(name,x,0,a[2],a[3]);else put(name,x,a[2],a[3],a[4])}
    return P;
  }

  /* ---- Drawing ----------------------------------------------------------------------------- */
  // far: how far away it is still drawn. line: the same for its dark contour. near: closer than this it would only be in the way of the camera.
  const kinds={
    boom1:{far:230,line:80,leaf:1,size:3},boom2:{far:230,line:80,leaf:1,size:3},boom3:{far:230,line:80,leaf:1,size:3},haag:{far:120,line:40,leaf:1},struik:{far:110,line:40,leaf:1},
    lantaarn:{far:120,line:60,near:1.6},paaltje:{far:46,line:26},bank:{far:80,line:36},fiets1:{far:62,line:30},fiets2:{far:62,line:30},fiets3:{far:62,line:30},tulpen1:{far:62,line:28},tulpen2:{far:62,line:28},
    kraam:{far:130,line:60,size:2},brievenbus:{far:70,line:40},rondvaart:{far:190,line:80,size:5,still:1},bootje1:{far:130,line:50,size:3,still:1},bootje2:{far:130,line:50,size:3,still:1},woonboot:{far:190,line:80,size:5,still:1},
    molen:{far:700,line:0,size:20},wieken:{far:700,line:0,size:12},toren:{far:700,line:200,size:18},bloembak:{far:75,line:36},terras:{far:100,line:45,size:2},zwaan:{far:90,line:45,still:1},woerd:{far:60,line:30,still:1},fontein:{far:110,line:50,size:2},
    'bord-dokter':{far:220,line:90},'bord-brandweer':{far:220,line:90},'bord-politie':{far:220,line:90},
    oma:{far:85,line:45,folk:1},opa:{far:85,line:45,folk:1},bakker:{far:85,line:45,folk:1},dierendokter:{far:100,line:55,folk:1},agent:{far:100,line:55,folk:1},kind:{far:85,line:45,folk:1}
  };
  let sets=[],last=null,folk={};
  function matrix(p,a,i){
    const c=cos(p.turn),s=sin(p.turn),q=p.size,w=q*(p.wide||1);
    if(p.roll!==undefined){const u=cos(p.roll),v=sin(p.roll);a[i]=c*u*q;a[i+1]=v*q;a[i+2]=-s*u*q;a[i+4]=-c*v*q;a[i+5]=u*q;a[i+6]=s*v*q}
    else{a[i]=c*w;a[i+1]=0;a[i+2]=-s*w;a[i+4]=0;a[i+5]=q;a[i+6]=0}
    a[i+3]=a[i+7]=a[i+11]=0;a[i+8]=s*q;a[i+9]=0;a[i+10]=c*q;a[i+12]=p.x;a[i+13]=p.y;a[i+14]=p.z;a[i+15]=1;
  }
  function build(world){
    const W=CityWorld,gl=W.gl,P=plan();sets=[];folk={};last=null;
    gl.leaf??=W.soft({snowy:true,rim:.2,fade:true});gl.leafInk??=W.inkMaterial(0,null,null,true);
    for(const name in P){
      const list=P[name],k=kinds[name]||{far:80,line:30},shape=W.shape(name),n=list.length;let paint=k.leaf?gl.leaf:k.snow===0?gl.matte:gl.plain,ink=k.leaf?gl.leafInk:gl.ink;
      if(k.folk){
        // Everyone of one kind waves at the same moment.
        const rig=BobbieRig.make(shape.userData.bones);paint=W.soft({bones:11,rim:.24});ink=W.inkMaterial(11);
        paint.userData.own.bones.value=ink.userData.own.bones.value=rig.world;folk[name]=rig;rig.solve();
      }
      const body=new THREE.InstancedMesh(shape,paint,n),edge=k.line?new THREE.InstancedMesh(shape.userData.edge,ink,n):null,data=new Float32Array(16*n);
      list.forEach((p,i)=>{p.move?.(p,0);matrix(p,data,16*i)});
      for(const o of [body,edge])if(o){o.frustumCulled=false;o.instanceMatrix.setUsage(THREE.DynamicDrawUsage);world.add(o)}
      body.castShadow=!k.still&&!k.folk&&name!=='bloembak'&&name!=='wieken';body.receiveShadow=true;
      sets.push({name,list,k,body,edge,data,moving:list.some(p=>p.move)});
    }
    boards(world);
  }
  // Which things are near enough and in view? all: everything, for the shadows that are drawn once.
  function show(time,all=false){
    const gl=CityWorld.gl,cam=gl.camera,e=cam.matrixWorld.elements,fx=-e[8],fz=-e[10],l=hypot(fx,fz)||1,ux=fx/l,uz=fz/l,x=cam.position.x,z=cam.position.z;
    const k=Math.tan(cam.fov*PI/360)*max(1,cam.aspect)*1.12+.1,q=gl.small?.8:1;
    const still=last&&!all&&hypot(last.x-x,last.z-z)<.5&&last.ux*ux+last.uz*uz>.9996&&last.k===k;
    for(const s of sets){
      const swim=s.moving;if(still&&!swim)continue;
      const {list,data,body,edge}=s,A=body.instanceMatrix.array,B=edge?.instanceMatrix.array,R=(s.k.size||1)+1.5,near=s.k.near||0,far=s.k.far*(s.k.far>150?1:q),line=s.k.line*q;let n=0,m=0;
      for(let i=0;i<list.length;i++){
        const p=list[i],dx=p.x-x,dz=p.z-z,ahead=dx*ux+dz*uz,d=hypot(dx,dz);
        if(!all&&(d>far||d<near||ahead<-R||abs(dx*uz-dz*ux)>ahead*k+R*1.6))continue;
        if(p.move){p.move(p,time);matrix(p,data,16*i)}
        for(let j=0;j<16;j++)A[16*n+j]=data[16*i+j];n++;
        if(edge&&d<line&&!all){for(let j=0;j<16;j++)B[16*m+j]=data[16*i+j];m++}
      }
      body.count=n;body.visible=n>0;body.instanceMatrix.needsUpdate=true;if(edge){edge.count=m;edge.visible=m>0;edge.instanceMatrix.needsUpdate=true}
    }
    if(!still)last=all?null:{x,z,ux,uz,k};
  }

  /* ---- Name boards and hanging signs -------------------------------------------------------- */
  const words={kaas:'KAAS',bakker:'BAKKER',bloemen:'BLOEMEN',speelgoed:'SPEELGOED',ijs:'IJSJES',boeken:'BOEKEN',groente:'GROENTE',wafels:'WAFELS',brandweer:'BRANDWEER',dokter:'DIERENDOKTER',politie:'POLITIE'};
  const signs={
    kaas(c){c.fillStyle='#ffc52e';c.beginPath();c.moveTo(-38,14);c.lineTo(34,-24);c.quadraticCurveTo(44,-4,42,14);c.closePath();c.fill();c.stroke();c.fillStyle='#ffb00f';c.fillRect(-38,14,80,22);c.strokeRect(-38,14,80,22);c.fillStyle='#e88d00';for(const [x,y,r] of [[-14,24,6],[12,27,5],[28,20,4],[12,0,5],[28,-8,4]]){c.beginPath();c.arc(x,y,r,0,7);c.fill()}},
    bakker(c){c.fillStyle='#e29a4a';c.beginPath();c.ellipse(0,4,42,25,-.25,0,7);c.fill();c.stroke();c.strokeStyle='#fff0cc';c.lineWidth=6;for(const x of [-20,0,20]){c.beginPath();c.moveTo(x-7,12-x*.25);c.lineTo(x+7,-6-x*.25);c.stroke()}},
    bloemen(c){c.fillStyle='#ff5a8a';for(let k=0;k<6;k++){const a=k*PI/3;c.beginPath();c.ellipse(cos(a)*21,sin(a)*21,16,13,a,0,7);c.fill();c.stroke()}c.fillStyle='#ffd23f';c.beginPath();c.arc(0,0,14,0,7);c.fill();c.stroke()},
    speelgoed(c){c.fillStyle='#c98245';for(const s of [-1,1]){c.beginPath();c.arc(s*24,-24,14,0,7);c.fill();c.stroke()}c.beginPath();c.arc(0,2,35,0,7);c.fill();c.stroke();c.fillStyle='#ffe2b8';c.beginPath();c.ellipse(0,14,17,13,0,0,7);c.fill();c.fillStyle='#2a1a2e';for(const s of [-1,1]){c.beginPath();c.arc(s*13,-6,4.6,0,7);c.fill()}c.beginPath();c.ellipse(0,8,6,4.4,0,0,7);c.fill()},
    ijs(c){c.fillStyle='#e8a85a';c.beginPath();c.moveTo(-18,4);c.lineTo(18,4);c.lineTo(0,46);c.closePath();c.fill();c.stroke();for(const [x,y,f] of [[-13,-6,'#ff9ac4'],[13,-6,'#fff3c4'],[0,-26,'#a8e6ff']]){c.fillStyle=f;c.beginPath();c.arc(x,y,17,0,7);c.fill();c.stroke()}},
    boeken(c){c.fillStyle='#fffdf4';for(const s of [-1,1]){c.beginPath();c.moveTo(0,-20);c.quadraticCurveTo(s*22,-34,s*42,-22);c.lineTo(s*42,24);c.quadraticCurveTo(s*22,12,0,28);c.closePath();c.fill();c.stroke()}c.strokeStyle='#7ab4f0';c.lineWidth=5;for(const s of [-1,1])for(const y of [-10,3]){c.beginPath();c.moveTo(s*10,y);c.lineTo(s*32,y-5);c.stroke()}},
    groente(c){c.fillStyle='#ff8a2a';c.beginPath();c.moveTo(-34,30);c.quadraticCurveTo(-24,-8,8,-20);c.quadraticCurveTo(24,-10,18,6);c.quadraticCurveTo(-6,30,-34,30);c.fill();c.stroke();c.fillStyle='#4fb548';for(const a of [-1.5,-.85,-.2]){c.beginPath();c.ellipse(16+cos(a)*18,-16+sin(a)*18,16,7,a,0,7);c.fill();c.stroke()}},
    wafels(c){c.fillStyle='#d98f45';c.beginPath();c.arc(0,0,38,0,7);c.fill();c.stroke();c.save();c.clip();c.strokeStyle='#a8612a';c.lineWidth=5;for(let k=-3;k<4;k++)for(const s of [-1,1]){c.beginPath();c.moveTo(k*15-40,s*-40);c.lineTo(k*15+40,s*40);c.stroke()}c.restore();c.beginPath();c.arc(0,0,38,0,7);c.stroke()}
  };
  // The picture with all names (two columns) and all round signs below them.
  function picture(c){
    c.clearRect(0,0,1024,1024);c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
    Object.entries(words).forEach(([k,w],i)=>{
      const x=256+512*(i%2),y=40+80*floor(i/2);c.font='900 62px "Comic Sans MS","Chalkboard SE","Trebuchet MS",system-ui,sans-serif';const wide=min(1,480/c.measureText(w).width);
      c.save();c.translate(x,y+4);c.scale(wide,1);c.lineWidth=12;c.strokeStyle=k==='dokter'?'#c2286b':'#2a1f55';c.strokeText(w,0,0);c.fillStyle=k==='dokter'?'#fff':'#fff6d8';c.fillText(w,0,0);c.restore();
    });
    Object.entries(signs).forEach(([k,draw],i)=>{
      const x=64+128*i,y=576;c.save();c.translate(x,y);c.fillStyle='#2a1f55';c.beginPath();c.arc(0,0,63,0,7);c.fill();c.fillStyle='#ffc93a';c.beginPath();c.arc(0,0,59,0,7);c.fill();c.fillStyle='#fff9ea';c.beginPath();c.arc(0,0,51,0,7);c.fill();
      c.strokeStyle='#2a1f55';c.lineWidth=4;c.lineCap=c.lineJoin='round';draw(c);c.restore();
    });
  }
  // The picture on the drawing card is given back when the town closes.
  let paint=null;const close=()=>{paint?.map.dispose();paint?.dispose();paint=null};
  function boards(world){
    const W=CityWorld,T=CityTown,P=[],N=[],U=[],I=[],arm=new T.Mesh(600),names=Object.keys(words),icons=Object.keys(signs);
    // A rectangle with its middle at (x, y, z) that looks along (nx, nz).
    const quad=(x,y,z,nx,nz,w,h,u0,v0,u1,v1)=>{const k=P.length/3,rx=nz,rz=-nx;for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){P.push(x+rx*a*w/2,y+b*h/2,z+rz*a*w/2);N.push(nx,0,nz);U.push(a<0?u0:u1,1-(b<0?v1:v0))}I.push(k,k+1,k+2,k,k+2,k+3)};
    for(const h of M.houses){
      const key=h.shop||h.kind,i=names.indexOf(key);if(i<0)continue;
      const f=M.front(h),b=h.board||[0,3.45,.17,min(3.3,h.w-.9)],u=(i%2)/2,v=floor(i/2)*80/1024;
      const put=(x,y,z)=>[f.x+x*f.nz+z*f.nx,y,f.z-x*f.nx+z*f.nz];
      quad(...put(b[0],b[1]+(h.board?.23:0),b[2]+.012),f.nx,f.nz,b[3],b[3]*80/512,u,v,u+.5,v+80/1024);
      const j=icons.indexOf(key);if(j<0)continue;
      const side=h.seed%2?1:-1,x=h.plate=side*(h.w/2-.75),y=4.55,c=put(x,y,.98),u0=j/8,v0=.5;
      for(const s of [-1,1])quad(c[0],y,c[2],f.nz*s,-f.nx*s,1.15,1.15,u0,v0,u0+.125,v0+.125);
      arm.frame(...put(x,0,0),f.nx,f.nz);arm.box(-.03,.03,y+.6,y+.68,0,1.5,T.INK,0,'flrtu');
    }
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(N),3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(U),2));g.setIndex(I);g.computeBoundingSphere();
    paint=new THREE.MeshLambertMaterial({map:W.sheet(1024,1024,picture,false),alphaTest:.4});
    world.add(new THREE.Mesh(g,paint),new THREE.Mesh(W.geometry(arm.done()),W.gl.town));
  }
  return {plan,build,show,face,folk:()=>folk,matrix,close};
})();
if(typeof module!=='undefined')module.exports=CityProps;
