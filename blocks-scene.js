'use strict';
// Bobbies Blokkenwereld, part 4: the stage. Renderer, light, sky, water falls, sparks, the camera and what is under a finger.
const BlockScene=(()=>{
  const {N,H,CELLS,LOW,TOP,kinds,id,cube,compass,at,spot,inside}=BlockWorld,{tools}=BlockMesh;
  const MIDDLE=N/2,PART=8,SPLIT=16;
  let gl=null,world=null;
  const hex=c=>new THREE.Color(c),V=(...p)=>new THREE.Vector3(...p);
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,smooth=t=>t*t*(3-2*t);

  /* ---- Models --------------------------------------------------------------------------- */
  const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
  // A packed model becomes a shape, with its dark contour in userData.edge. own tells what a hero may paint and what glows at night.
  function unpack(m){
    const n=m.n,p=new Uint16Array(bytes(m.p).buffer),q=new Int8Array(bytes(m.q).buffer),c=bytes(m.c),wide=c.length/n,P=new Float32Array(3*n),C=new Float32Array(3*n),g=new THREE.BufferGeometry();
    for(let i=0;i<n;i++)for(let k=0;k<3;k++){const v=c[wide*i+k]/255;P[3*i+k]=m.lo[k]+p[3*i+k]/65535*m.s;C[3*i+k]=v<=.04045?v/12.92:((v+.055)/1.055)**2.4}
    const set=(name,a,size,norm)=>g.setAttribute(name,new THREE.BufferAttribute(a,size,norm));
    set('position',P,3);set('normal',q,3,true);set('color',C,3);
    set('own',m.o?new Float32Array(bytes(m.o)).map(v=>v/2):new Float32Array(n),1);
    if(m.b)set('bone',new Float32Array(bytes(m.b)).map((v,k)=>k%4<2?v:v/255),4);
    if(m.u){const u=new Uint16Array(bytes(m.u).buffer);set('uv',new Float32Array(u.length).map((_,k)=>k%2?1-u[k]/65535:u[k]/65535),2)}
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(bytes(m.i).buffer),1));
    return edged(g,m.e);
  }
  function edged(g,count){
    const e=g.userData.edge=new THREE.BufferGeometry();for(const k of ['position','normal','bone','uv'])if(g.attributes[k])e.setAttribute(k,g.attributes[k]);
    e.setIndex(g.index);e.setDrawRange(0,count);return g;
  }
  // A bare box of one block, for what is not there yet.
  function box(){
    const g=new THREE.BufferGeometry(),p=[],q=[],t=[];
    for(let a=0;a<3;a++)for(const s of [1,-1]){const n=p.length/3;for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const c=[0,0,0],d=[0,0,0];c[a]=s*.5;c[(a+1)%3]=u*s*.5;c[(a+2)%3]=v*.5;c[1]+=.5;d[a]=s;p.push(...c);q.push(...d)}t.push(n,n+1,n+2,n,n+2,n+3)}
    g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(p),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(q),3));g.setIndex(new THREE.BufferAttribute(new Uint16Array(t),1));return edged(g,0);
  }
  // Many copies of one model. Every frame the list is filled again, so doors, flags and animals can move freely.
  class Crowd{
    constructor(name,{size=32,paint=gl.paint,ink=gl.ink,cast=true,order=0,bare=false}={}){Object.assign(this,{name,n:0,paint,ink,cast,order,bare});this.make(size)}
    make(size){
      const base=gl.shape[this.name],old=this.mesh&&[this.mesh.instanceMatrix.array,this.dye.array,this.lamp.array];
      this.size=size;this.dye=new THREE.BufferAttribute(new Float32Array(4*size),4);this.lamp=new THREE.BufferAttribute(new Float32Array(size),1);
      const extra=a=>{a.isInstancedBufferAttribute=true;a.meshPerAttribute=1;return a};
      const g=new THREE.BufferGeometry();for(const k in base.attributes)g.setAttribute(k,base.attributes[k]);g.setIndex(base.index);g.setAttribute('dye',extra(this.dye));g.setAttribute('lamp',extra(this.lamp));
      this.remove();
      this.mesh=new THREE.InstancedMesh(g,this.paint,size);this.edge=new THREE.InstancedMesh(base.userData.edge,this.ink,size);this.edge.instanceMatrix=this.mesh.instanceMatrix;
      if(old){this.mesh.instanceMatrix.array.set(old[0]);this.dye.array.set(old[1]);this.lamp.array.set(old[2])}
      for(const o of [this.mesh,this.edge]){o.frustumCulled=false;o.count=0;o.renderOrder=this.order;gl.scene.add(o)}
      this.mesh.castShadow=this.cast;this.mesh.receiveShadow=true;for(const a of [this.mesh.instanceMatrix,this.dye,this.lamp])a.usage=THREE.DynamicDrawUsage;
    }
    remove(){if(this.mesh)for(const o of [this.mesh,this.edge]){gl.scene.remove(o);o.dispose()}}
    add(matrix,dye=0,lamp=0){
      if(this.n===this.size)this.make(this.size*2);
      matrix.toArray(this.mesh.instanceMatrix.array,16*this.n);
      const p=gl.dyes[dye]||dye||gl.dyes[0];for(let k=0;k<4;k++)this.dye.array[4*this.n+k]=p[k];
      this.lamp.array[this.n++]=lamp;
    }
    flush(){
      const n=this.n;this.mesh.count=this.edge.count=n;this.mesh.visible=n>0;this.edge.visible=n>0&&!this.bare;this.n=0;
      if(n)for(const a of [this.mesh.instanceMatrix,this.dye,this.lamp])a.needsUpdate=true;
    }
  }
  // Things that move get a round shadow of their own instead of one from the sun, so the sun only works after a change.
  const crowd=(name,o,key=name)=>gl.crowds[key]||(gl.crowds[key]=new Crowd(name,o));
  function put(c,x,y,z,yaw=0,size=1,dye=0,lamp=0,tilt=0,roll=0,high=size,deep=size){
    const h=gl.hand;h.bent.set(tilt,yaw,roll,'YXZ');h.q.setFromEuler(h.bent);h.m.compose(h.p.set(x,y,z),h.q,h.s.set(size,high,deep));(typeof c==='string'?crowd(c):c).add(h.m,dye,lamp);
  }
  const yawOf=t=>Math.atan2(-compass[t&3][0],-compass[t&3][1]);

  /* ---- Opening and closing --------------------------------------------------------------- */
  function open(canvas){
    if(gl)return true;
    if(typeof THREE==='undefined')return false;
    let renderer;
    try{renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})}catch{return false}
    const small=Math.min(screen.width,screen.height)<700||renderer.capabilities.maxTextureSize<8192,u={
      view:{value:new THREE.Vector2(1,1)},line:{value:2},dark:{value:hex('#2a2355')},time:{value:0},night:{value:0},beam:{value:hex('#ffb257').multiplyScalar(1.25)},
      eyeSun:{value:V(0,1,0)},sunlit:{value:hex('#ffffff')},cut:{value:[0,0,-1,0]},low:{value:hex('#ffffff')}
    };
    tools.uniforms=u;
    gl={renderer,small,uniforms:u,shape:{},crowds:{},parts:[],pops:[],falls:[],w:1,h:1,quality:1,slow:0,hand:{p:V(),s:V(),q:new THREE.Quaternion(),m:new THREE.Matrix4(),bent:new THREE.Euler()},sharp:Math.min(8,renderer.capabilities.getMaxAnisotropy())};
    renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;renderer.shadowMap.autoUpdate=false;
    gl.dyes=BlockWorld.paints.map(p=>{if(!p)return [1,1,1,0];const c=hex(p);return [c.r,c.g,c.b,1]});
    const {canvas:sheet,mean}=BlockPaint.sheet();tools.mean=mean;for(const k in BlockMesh.slots)delete BlockMesh.slots[k];
    gl.sheet=texture(sheet);
    gl.block=BlockMesh.clay({mode:'block',map:gl.sheet});gl.glass=BlockMesh.clay({mode:'glass',map:gl.sheet,transparent:true,depthWrite:false});
    gl.paint=BlockMesh.clay({vertexColors:true,shine:.45});gl.ink=BlockMesh.ink();gl.water=BlockMesh.waves(false);gl.stream=BlockMesh.waves(true);
    if(typeof BlockModels!=='undefined')for(const [k,m] of Object.entries(BlockModels.models))gl.shape[k]=unpack(m);
    gl.shape.spook=box();
    gl.scene=new THREE.Scene();gl.camera=new THREE.PerspectiveCamera(32,1,.3,900);
    const sun=gl.sun=new THREE.DirectionalLight('#fff0cf',2.7);sun.castShadow=true;sun.shadow.mapSize.set(small?1024:2048,small?1024:2048);
    Object.assign(sun.shadow.camera,{left:-17,right:17,top:17,bottom:-17,near:1,far:90});sun.shadow.normalBias=.05;sun.shadow.bias=-.0006;sun.shadow.radius=2.2;sun.target.position.set(MIDDLE,TOP,MIDDLE);
    gl.air=new THREE.HemisphereLight('#e3f0ff','#b9c98c',1.75);gl.scene.add(sun,sun.target,gl.air);
    sky();sparks();
    gl.bags={solid:new BlockMesh.Bag(16384),clear:new BlockMesh.Bag(512),line:new BlockMesh.Bag(4096),wet:new BlockMesh.Bag(512)};
    return true;
  }
  function close(){
    if(!gl)return;
    clearParts();for(const c of Object.values(gl.crowds))c.remove();
    gl.scene.traverse(o=>{o.geometry?.dispose();const m=o.material;if(m){m.map?.dispose();m.dispose()}});
    for(const g of Object.values(gl.shape)){g.dispose();g.userData.edge?.dispose()}
    gl.sheet.dispose();gl.sun.shadow.map?.dispose();gl.renderer.dispose();
    // The next renderer gets the same canvas, and expects these two switches off.
    const c=gl.renderer.getContext();c.pixelStorei(c.UNPACK_FLIP_Y_WEBGL,false);c.pixelStorei(c.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl=null;world=null;
  }
  function texture(canvas){const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=gl.sharp;return t}
  function drawn(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);return texture(c)}

  /* ---- Sky ------------------------------------------------------------------------------ */
  function sky(){
    const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,depthTest:false,uniforms:{night:gl.uniforms.night,time:gl.uniforms.time},
      vertexShader:'varying vec3 way;void main(){way=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
      fragmentShader:`varying vec3 way;uniform float night,time;
        float hash(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
        void main(){
          vec3 d=normalize(way);float h=d.y;
          vec3 day=mix(vec3(.62,.90,1.),vec3(.12,.52,.98),smoothstep(-.06,.42,h));day=mix(day,vec3(.014,.25,.90),smoothstep(.30,.95,h));day=mix(vec3(.10,.50,.96),day,smoothstep(-1.,-.06,h));
          vec3 dark=mix(vec3(.105,.062,.32),vec3(.045,.045,.23),smoothstep(-.30,.16,h));dark=mix(dark,vec3(.012,.013,.105),smoothstep(.08,.8,h));dark=mix(vec3(.050,.034,.20),dark,smoothstep(-.9,-.15,h));
          vec3 c=mix(day,dark,night);
          vec3 q=d*34.;vec3 cell=floor(q);float r=hash(cell),s=length(fract(q)-.5-.28*(vec3(hash(cell+3.),hash(cell+7.),hash(cell+11.))-.5));
          c+=night*step(.80,r)*smoothstep(.16*fract(r*37.)+.05,.0,s)*(.65+.35*sin(time*2.+r*90.))*vec3(1.,.95,.8);
          gl_FragColor=vec4(c,1.);
          #include <colorspace_fragment>
        }`});
    const dome=new THREE.Mesh(new THREE.SphereGeometry(300,32,20),m);dome.frustumCulled=false;dome.renderOrder=-10;gl.scene.add(dome);
    // The smiling sun and moon.
    gl.faces=[0,1].map(i=>{
      const o=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,map:null}));o.visible=false;o.renderOrder=-9;gl.scene.add(o);
      if(typeof BlockModels!=='undefined'&&BlockModels.faces){
        const picture=new Image(),art=new THREE.Texture(picture);art.colorSpace=THREE.SRGBColorSpace;art.repeat.set(.5,1);art.offset.set(i*.5,0);
        picture.onload=()=>{art.needsUpdate=true;o.material.map=art;o.material.needsUpdate=true;o.visible=true;gl.fresh=true};picture.src=BlockModels.faces;
      }
      return o;
    });
  }

  /* ---- Blocks --------------------------------------------------------------------------- */
  // The rock is one part. Above it the world is cut in 18 parts, so that one new block does not mean drawing everything again.
  function clearParts(){for(const p of gl.parts)for(const o of Object.values(p.mesh)){gl.scene.remove(o);o.geometry.dispose()}gl.parts=[]}
  const partOf=(x,y,z)=>y<LOW?0:1+(x/PART|0)+3*(z/PART|0)+9*(y<SPLIT?0:1);
  function show(w){
    world=w;clearParts();for(const p of gl.pops)drop(p);gl.pops=[];
    gl.seen=new Uint8Array(w.kind);gl.lamps=BlockWorld.glow(w);
    for(let p=0;p<19;p++){
      const cells=[];
      if(!p)for(let i=0;i<at(0,LOW,0);i++)cells.push(i);
      else{const q=p-1,x0=q%3*PART,z0=(q/3|0)%3*PART,high=q>8;for(let y=high?SPLIT:LOW;y<(high?H:SPLIT);y++)for(let z=z0;z<z0+PART;z++)for(let x=x0;x<x0+PART;x++)cells.push(at(x,y,z))}
      gl.parts.push({cells:Int32Array.from(cells),mesh:{},dirty:true});
    }
    gl.pieces=new Map();for(let i=0;i<CELLS;i++)note(i);
    refresh();
  }
  const isPiece=k=>k>=30&&k!==33&&k!==31&&k!==40;
  function note(i){
    const k=world.kind[i];
    if(isPiece(k)){const [x,y,z]=spot(i),old=gl.pieces.get(i);gl.pieces.set(i,{i,k,x,y,z,turn:world.turn[i],tint:world.tint[i],born:old&&old.k===k?old.born:-9,move:old?.move||0})}
    else gl.pieces.delete(i);
  }
  // Tells the stage which cells changed. fresh: these pop up with a little jump.
  function change(cells,fresh){
    if(!world||!gl)return;
    const now=gl.uniforms.time.value,cubes=[];
    for(const i of cells){
      const k=world.kind[i],isNew=fresh&&k&&gl.seen[i]!==k;
      note(i);
      if(isNew&&isPiece(k))gl.pieces.get(i).born=now;
      if(isNew&&(cube[k]||k===8||k===33)){cubes.push(i);gl.seen[i]=0}else gl.seen[i]=k;
      touch(i);
    }
    if(cubes.length)pop(cubes,now);
    const lamps=BlockWorld.glow(world),old=gl.lamps;gl.lamps=lamps;
    for(let i=0;i<CELLS;i++)if(lamps[i]!==old[i])touch(i);
    gl.shade=true;
  }
  function touch(i){
    const [x,y,z]=spot(i);
    for(let c=-1;c<2;c++)for(let b=-1;b<2;b++)for(let a=-1;a<2;a++)if(inside(x+a,y+b,z+c))gl.parts[partOf(x+a,y+b,z+c)].dirty=true;
  }
  const surfaces=()=>[['solid',gl.block],['clear',gl.glass],['wet',gl.water],['line',gl.ink]];
  function build(cells,seen,tint,lamps,into,parent){
    const b=gl.bags;for(const k in b)b[k].clear();
    BlockMesh.build(cells,seen,tint,lamps,b);
    for(const [k,m] of surfaces()){
      const old=into[k];
      if(!b[k].n){if(old){parent.remove(old);old.geometry.dispose();delete into[k]}continue}
      const g=b[k].geometry();g.computeBoundingSphere();
      if(old){old.geometry.dispose();old.geometry=g}
      else{const o=into[k]=new THREE.Mesh(g,m);o.castShadow=k==='solid';o.receiveShadow=k==='solid'||k==='clear';o.renderOrder=k==='wet'?2:k==='clear'?3:0;parent.add(o)}
    }
  }
  function refresh(){
    let any=false;
    for(const p of gl.parts)if(p.dirty){p.dirty=false;any=true;build(p.cells,gl.seen,world.tint,gl.lamps,p.mesh,gl.scene)}
    if(any)gl.shade=true;
  }
  // New blocks pop up on their own for a moment, then they join the rest.
  function pop(cells,now){
    const seen=new Uint8Array(CELLS),mid=[0,0,0],group=new THREE.Group(),mesh={};
    for(const i of cells){seen[i]=world.kind[i];const p=spot(i);for(let k=0;k<3;k++)mid[k]+=(p[k]+.5)/cells.length}
    build(cells,seen,world.tint,gl.lamps,mesh,group);
    for(const o of Object.values(mesh)){o.position.set(-mid[0],-mid[1],-mid[2]);o.castShadow=false}
    group.position.set(...mid);group.scale.setScalar(.01);gl.scene.add(group);gl.pops.push({cells,group,mesh,born:now});
  }
  function drop(p){gl.scene.remove(p.group);for(const o of Object.values(p.mesh))o.geometry.dispose()}
  const POP=.26,jump=t=>t>=1?1:1+2.2*(t-1)**3+1.2*(t-1)**2;
  function popping(now){
    gl.pops=gl.pops.filter(p=>{
      const t=(now-p.born)/POP;
      if(t<1){p.group.scale.setScalar(Math.max(.01,jump(t)));return true}
      drop(p);for(const i of p.cells){gl.seen[i]=world.kind[i];touch(i)}return false;
    });
  }

  /* ---- Pieces: doors, trees, lamps and so on ---------------------------------------------- */
  // Doors and windows look for the wall they stand in, whatever way they were put down.
  function wallTurn(p){
    const full=(a,b)=>{const k=world.get(p.x+a,p.y,p.z+b);return cube[k]||k===30||k===32||k===31?1:0},x=full(1,0)+full(-1,0),z=full(0,1)+full(0,-1);
    return x>z?p.turn&1?0:p.turn&3:z>x?p.turn&1?p.turn&3:1:p.turn&3;
  }
  function arrange(dt,now){
    const night=gl.uniforms.night.value;
    for(const p of gl.pieces.values()){
      const born=(now-p.born)/POP,s=Math.max(.01,jump(clamp(born,0,1))),x=p.x+.5,y=p.y,z=p.z+.5,d=p.tint,l=gl.lamps[p.i]/15,yaw=yawOf(p.turn),[dx,dz]=compass[p.turn&3];
      p.move=mix(p.move,p.wish||0,1-Math.exp(-dt*7));
      if(born>1&&born<1+dt/POP*1.5)gl.shade=true;
      switch(p.k){
        case 30:{
          const q=yawOf(wallTurn(p)),c=Math.cos(q),e=Math.sin(q),open=smooth(p.move);
          put('deur',x,y,z,q,s,0,l);put('deurblad',x-.38*s*c,y,z+.38*s*e,q+open*1.75,s,d,l);break;
        }
        case 32:put('raam',x,y,z,yawOf(wallTurn(p)),s,d,Math.max(l,.3));break;
        case 34:put('torendak',x,y,z,0,s,d,l);break;
        case 35:put('trap',x,y,z,yaw,s,d,l);break;
        case 36:{
          const same=(q)=>{const a=p.x+dx*q,b=p.y-q,c=p.z+dz*q;return world.get(a,b,c)===36&&world.turn[at(a,b,c)]===p.turn},end=!same(1);
          put(end?'glijeind':same(-1)?'glij':'glijtop',x,y,z,yaw,s,d,l);
          // Poles down to the floor.
          let low=p.y;while(low>0&&!world.get(p.x,low-1,p.z))low--;
          if(low<p.y||!end)for(const q of [-1,1])put('paal',x+dz*.40*q,low,z-dx*.40*q,0,s,0,l,0,0,(p.y-low+.50)*s);
          break;
        }
        case 37:{
          const to=compass.map(([a,b])=>{const k=world.get(p.x+a,p.y,p.z+b);return k===37||cube[k]||k===30||k===32||k===45}),some=to.some(Boolean);
          put('hekpaal',x,y,z,0,s,d,l);to.forEach((v,q)=>{if(v||!some&&q&1)put('heklat',x,y,z,yawOf(q),s,d,l)});break;
        }
        case 38:put('lamp',x,y,z,0,s,d,.4);break;
        case 39:{
          const v=p.turn&3,sway=Math.sin(now*1.1+p.x*1.7+p.z)*.012+(p.shake?Math.sin(now*26)*.05*p.shake:0);p.shake=Math.max(0,(p.shake||0)-dt*1.6);
          const a=(p.x*7+p.z*3)%6;put('boom'+v,x,y,z,a,s,0,l,sway,sway);if(p.turn&4)put('lampjes',x,y,z,a+Math.sin(now*3)*.02,s,0,.5,sway,sway);break;
        }
        case 41:{
          const w=Math.sin(now*2.3+p.x);put('vlag',x,y,z,0,s,0,l);put('vlagdoek',x,y,z,-.55+w*.16+Math.sin(now*5.1+p.z)*.05,s*(.95+.05*Math.sin(now*4+p.x)),d,l,0,Math.sin(now*3.4)*.03,s);break;
        }
        case 42:put('mand',x,y,z,yaw,s,d,l);break;
        case 43:p.dip=mix(p.dip||0,0,1-Math.exp(-dt*5));put('trampoline',x,y,z,0,s,0,l);put('springdoek',x,y+.335*s-.18*(p.dip||0)*Math.cos(now*18),z,0,s,d,l);break;
        case 44:{const w=Math.max(0,Math.sin(now*1.3+p.x))**8;put('ei',x,y,z,p.x,s,0,l,Math.sin(now*22)*.09*w,Math.cos(now*19)*.09*w);break}
        case 45:put('klimrek',x,y,z,0,s,d,l);if(world.get(p.x,p.y+1,p.z)!==45)put('klimdek',x,y+s,z,0,s,d,l);break;
        case 47:put('tafel',x,y,z,0,s,d,l);break;
        case 48:put('stoel',x,y,z,yaw,s,d,l);break;
        case 49:put('taart',x,y,z,0,s,d,Math.max(l,.35));break;
        case 50:{const open=smooth(p.move);put('schat',x,y,z,yaw,s,0,l+open*.4);put('schatdeksel',x-dx*.28*s,y+.41*s,z-dz*.28*s,yaw,s,0,l,open*1.9);break}
      }
    }
  }

  /* ---- Water falls ---------------------------------------------------------------------- */
  function pour(){
    for(const f of gl.falls){gl.scene.remove(f.mesh);f.mesh.geometry.dispose()}gl.falls=[];
    const list=BlockWorld.falls(world);if(!list.length)return list;
    const bag=new BlockMesh.Bag(1024),key=f=>[f.x,f.y,f.z,f.d].join(),all=new Set(list.map(key));
    for(const f of list){
      const [dx,dz]=compass[f.d],[sx,sz]=[-dz,dx],deep=f.end==='air'?f.low-3.5:f.end==='water'?f.low-1+BlockMesh.LEVEL:f.low,tint=f.sweet?[255,143,190,255]:f.tint?BlockMesh.paintBytes[f.tint]:[255,255,255,0];
      const beside=s=>all.has(key({...f,x:f.x+sx*s,z:f.z+sz*s})),turned=s=>all.has(key({...f,d:compass.findIndex(([a,b])=>a===sx*s&&b===sz*s)})),top=f.y+BlockMesh.LEVEL,cx=f.x+.5+dx*.5,cz=f.z+.5+dz*.5;
      const path=[[-.10,0],[.02,0],[.14,-.05],[.23,-.18],[.27,-.40]],length=top-deep;for(let q=1;q<=Math.ceil(length);q++)path.push([.27+.05*Math.min(1,q*.2),-.40-(length-.40)*q/Math.ceil(length)]);
      const ends=[-1,1].map(s=>beside(s)?0:turned(s)?1:-.20),across=[[-.5,ends[0]],[-.40,0],[0,.03],[.40,0],[.5,ends[1]]];let row=null,run=0,last=path[0];
      for(const [out,down] of path){
        run+=Math.hypot(out-last[0],down-last[1]);last=[out,down];bag.room(5,24);
        const next=across.map(([w,o],j)=>{const q=out+(out>.1&&o<1?o:0),y=top+down,s=o===1?w+Math.sign(w)*Math.max(0,out):w;return bag.point(cx+dx*q+sx*s,y,cz+dz*q+sz*s,dx+sx*s*.6,.3,dz+sz*s*.6,j/4,run,tint,1,0,Math.min(1,(y-deep)/8),f.end==='air'?clamp(1-(y-deep)/5,0,1):0)});
        if(row)for(let j=0;j<4;j++)bag.quad(row[j],next[j],next[j+1],row[j+1]);row=next;
      }
      f.at=[cx+dx*.3,deep,cz+dz*.3];
    }
    const mesh=new THREE.Mesh(bag.geometry(),gl.stream);mesh.frustumCulled=false;mesh.renderOrder=4;gl.scene.add(mesh);gl.falls=[{mesh}];return list;
  }

  // Round shadows of whoever walks around.
  function shadow(x,y,z,r,dark=.42){
    if(!gl.blob){
      const art=drawn(128,128,c=>{const g=c.createRadialGradient(64,64,6,64,64,62);g.addColorStop(0,'#1b1747ff');g.addColorStop(.55,'#1b1747aa');g.addColorStop(1,'#1b174700');c.fillStyle=g;c.fillRect(0,0,128,128)});
      const g=new THREE.PlaneGeometry(2,2);g.rotateX(-Math.PI/2);gl.blob=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({map:art,transparent:true,depthWrite:false,opacity:dark,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),160);
      gl.blob.frustumCulled=false;gl.blob.renderOrder=1;gl.blob.count=0;gl.blobs=0;gl.scene.add(gl.blob);
    }
    if(gl.blobs>=160)return;
    const h=gl.hand;h.q.set(0,0,0,1);h.m.compose(h.p.set(x,y+.015,z),h.q,h.s.set(r,1,r));gl.blob.setMatrixAt(gl.blobs++,h.m);
  }

  /* ---- Sparks, drops, hearts and notes ---------------------------------------------------- */
  const MANY=420,forms=['dot','star','heart','note','drop','leaf','ring','puff','sleep'];
  function sparks(){
    const art=drawn(512,384,c=>{
      const cell=(i,draw)=>{c.save();c.translate(i%4*128+64,(i>>2)*128+64);draw();c.restore()},path=(p,color)=>{c.fillStyle=color;c.fill(new Path2D(p))};
      cell(0,()=>{const g=c.createRadialGradient(0,0,4,0,0,56);g.addColorStop(0,'#ffffff');g.addColorStop(.35,'#ffffffcc');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(-60,-60,120,120)});
      cell(1,()=>{BlockPaint.star(c,0,4,56,'#ffffff');});
      cell(2,()=>path('M0 46C-16 32-50 10-50-16C-50-46-14-50 0-24C14-50 50-46 50-16C50 10 16 32 0 46Z','#ffffff'));
      cell(3,()=>{path('M-12-46L38-56V22A20 15 0 1 1 26 10V-30L0-24V34A20 15 0 1 1-12 22Z','#ffffff')});
      cell(4,()=>path('M0-50C10-26 32-6 32 16A32 32 0 0 1-32 16C-32-6-10-26 0-50Z','#ffffff'));
      cell(5,()=>path('M-44 30C-50-20-10-50 44-44C46 8 16 46-44 30Z','#ffffff'));
      cell(6,()=>{c.strokeStyle='#ffffff';c.lineWidth=10;c.beginPath();c.arc(0,0,44,0,7);c.stroke();c.lineWidth=9;c.lineCap='round';c.beginPath();c.arc(0,0,28,3.4,4.4);c.stroke()});
      cell(7,()=>{c.fillStyle='#ffffff';for(const [x,y,r] of [[-24,10,26],[22,12,28],[0,-14,32],[0,20,26]]){c.beginPath();c.arc(x,y,r,0,7);c.fill()}});
      cell(8,()=>{const p=new Path2D('M-30-34H30L-30 34H30');c.lineCap=c.lineJoin='round';c.strokeStyle='#5b6fc4';c.lineWidth=30;c.stroke(p);c.strokeStyle='#ffffff';c.lineWidth=17;c.stroke(p)});
    });
    const P=new Float32Array(MANY*3),C=new Float32Array(MANY*4),S=new Float32Array(MANY*3),g=new THREE.BufferGeometry();
    for(const [k,a,n] of [['position',P,3],['shade',C,4],['form',S,3]]){const b=new THREE.BufferAttribute(a,n);b.usage=THREE.DynamicDrawUsage;g.setAttribute(k,b)}
    const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{art:{value:art},high:{value:600}},
      vertexShader:'attribute vec4 shade;attribute vec3 form;uniform float high;varying vec4 vC;varying vec2 vF;void main(){vC=shade;vF=form.yz;vec4 e=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*e;gl_PointSize=min(220.,form.x*high*projectionMatrix[1][1]/gl_Position.w);}',
      fragmentShader:`uniform sampler2D art;varying vec4 vC;varying vec2 vF;void main(){vec2 p=gl_PointCoord-.5;float s=sin(vF.y),c=cos(vF.y);p=mat2(c,s,-s,c)*p;if(max(abs(p.x),abs(p.y))>.5)discard;
        vec4 t=texture2D(art,vec2((mod(vF.x,4.)+p.x+.5)/4.,1.-(floor(vF.x/4.)+p.y+.5)/3.));gl_FragColor=vec4(vC.rgb*t.rgb,vC.a*t.a);if(gl_FragColor.a<.01)discard;
        #include <colorspace_fragment>
      }`});
    const o=new THREE.Points(g,m);o.frustumCulled=false;o.renderOrder=6;gl.scene.add(o);gl.dust={P,C,S,g,m,list:[]};
  }
  // o: form, place, speed, size, color, life, gravity, drag, spin, grow
  function spark(o){const d=gl.dust;if(d.list.length>=MANY)d.list.shift();const c=typeof o.color==='string'?hex(o.color):o.color||hex('#ffffff');d.list.push({t:0,life:1,size:.2,fall:0,drag:.4,spin:0,grow:0,a:Math.random()*6,form:0,alpha:1,v:[0,0,0],...o,p:[...o.p],c})}
  function burst(p,n,o={}){
    for(let k=0;k<n;k++){
      const a=Math.random()*6.283,u=Math.random(),s=(o.power??2)*(.5+Math.random()*.7),color=Array.isArray(o.colors)?o.colors[k%o.colors.length]:o.color;
      spark({...o,color,p:p.map(v=>v+(Math.random()-.5)*(o.wide??.5)),v:[Math.cos(a)*s*Math.sqrt(1-u*u*.6),s*(.35+u)*(o.up??1),Math.sin(a)*s*Math.sqrt(1-u*u*.6)],size:(o.size??.2)*(.7+Math.random()*.6),life:(o.life??.8)*(.7+Math.random()*.6)});
    }
  }
  function sparking(dt){
    const d=gl.dust;d.list=d.list.filter(o=>(o.t+=dt)<o.life);
    d.list.forEach((o,i)=>{
      const k=1-o.drag*dt;for(let q=0;q<3;q++){o.v[q]*=k;o.p[q]+=o.v[q]*dt}o.v[1]-=o.fall*dt;o.a+=o.spin*dt;
      const u=o.t/o.life,s=o.size*Math.min(1,o.t*12)*(o.grow?1+o.grow*u:Math.min(1,(1-u)*3));
      d.P.set(o.p,3*i);d.C[4*i]=o.c.r;d.C[4*i+1]=o.c.g;d.C[4*i+2]=o.c.b;d.C[4*i+3]=o.alpha*Math.min(1,(1-u)*2.6);d.S[3*i]=s;d.S[3*i+1]=o.form;d.S[3*i+2]=o.a;
    });
    d.g.setDrawRange(0,d.list.length);for(const k of ['position','shade','form'])d.g.attributes[k].needsUpdate=true;
  }

  /* ---- Camera and light ------------------------------------------------------------------ */
  function resize(w,h,ratio=Math.min(2,devicePixelRatio||1)){
    if(!gl)return;
    gl.w=w;gl.h=h;gl.ratio=ratio*gl.quality;gl.renderer.setPixelRatio(gl.ratio);gl.renderer.setSize(w,h,false);
  }
  const eye=()=>gl.camera.position;
  // look: where the camera looks at, from which side and how far; shift moves the middle of the picture, in pixels.
  function aim({x,y,z,yaw,pitch,far,fov=32},shift=[0,0]){
    const c=gl.camera,q=Math.cos(pitch)*far;
    c.position.set(x+Math.sin(yaw)*q,y+Math.sin(pitch)*far,z+Math.cos(yaw)*q);c.up.set(0,1,0);c.lookAt(x,y,z);
    c.fov=fov;c.aspect=gl.w/gl.h;c.setViewOffset(gl.w,gl.h,-shift[0],-shift[1],gl.w,gl.h);c.updateProjectionMatrix();c.updateMatrixWorld();
  }
  function light(){
    const n=gl.uniforms.night.value,k=smooth(n),dir=V(-.48,.80,.36).normalize();if(n>.5)dir.set(.42,.82,.38).normalize();
    const dim=Math.abs(n-.5)*2;     // the shadows change side in the middle of dusk
    gl.sun.position.set(MIDDLE,TOP,MIDDLE).addScaledVector(dir,42);gl.sun.intensity=mix(2.75,1.05,k)*(.25+.75*dim);gl.sun.color.set('#fff0cf').lerp(hex('#a9bcff'),k);
    gl.air.intensity=mix(1.75,.95,k);gl.air.color.set('#e6f2ff').lerp(hex('#8f94ff'),k);gl.air.groundColor.set('#c4b48c').lerp(hex('#4a3a8c'),k);
    gl.uniforms.eyeSun.value.copy(dir).transformDirection(gl.camera.matrixWorldInverse);
    if(gl.half!==n>.5){gl.half=n>.5;gl.shade=true}
    // The faces of the sun and the moon stand far behind the island, on opposite sides.
    const high=(o,a,h,size,on)=>{o.position.copy(gl.camera.position).add(V(Math.sin(a)*Math.cos(h),Math.sin(h),Math.cos(a)*Math.cos(h)).multiplyScalar(260));o.quaternion.copy(gl.camera.quaternion);o.scale.setScalar(size);o.material.opacity=on;if(o.material.map)o.visible=on>.02};
    const yaw=Math.atan2(gl.camera.position.x-MIDDLE,gl.camera.position.z-MIDDLE);
    high(gl.faces[0],yaw+Math.PI+.42,mix(.24,-.3,k)+(gl.lift||0),44,1-k);high(gl.faces[1],yaw+Math.PI-.42,mix(-.3,.24,k)+(gl.lift||0),38,k);
  }

  /* ---- What is under the finger ----------------------------------------------------------- */
  // Boxes of pieces that do not fill their cell: from x, y, z to x, y, z.
  const boxes={8:[0,0,0,1,.86,1],30:[.02,0,.02,.98,1,.98],31:[.02,0,.02,.98,1,.98],37:[.1,0,.1,.9,1,.9],38:[.2,0,.2,.8,1,.8],39:[.25,0,.25,.75,1,.75],40:[.25,0,.25,.75,1,.75],41:[.25,0,.25,.75,1,.75],42:[0,0,0,1,.4,1],43:[0,0,0,1,.45,1],44:[.15,0,.15,.85,.9,.85],46:[0,0,0,1,.6,1],47:[0,0,0,1,.75,1],48:[.1,0,.1,.9,.9,.9],49:[.1,0,.1,.9,.8,.9],50:[.05,0,.1,.95,.8,.9],36:[0,0,0,1,.7,1],35:[0,0,0,1,.8,1]};
  function ray(px,py){
    const c=gl.camera,p=V(px/gl.w*2-1,1-py/gl.h*2,.5).unproject(c);return {o:c.position.toArray(),d:p.sub(c.position).normalize().toArray()};
  }
  function hitBox(o,d,b){
    let near=-1e9,far=1e9,side=0,sign=1;
    for(let k=0;k<3;k++){
      if(Math.abs(d[k])<1e-9){if(o[k]<b[k]||o[k]>b[k+3])return null;continue}
      let a=(b[k]-o[k])/d[k],c=(b[k+3]-o[k])/d[k],s=-1;if(a>c){[a,c]=[c,a];s=1}
      if(a>near){near=a;side=k;sign=s}if(c<far)far=c;
    }
    return near<=far&&far>0&&near>0?{t:near,side:[0,1,2].map(k=>k===side?sign:0)}:null;
  }
  // The first cell on the way of the finger: {cell, side, point, t}.
  function hit(px,py,{water=true,skip,ghosts}={}){
    if(!world)return null;
    const {o,d}=ray(px,py);let best=null;
    // Walk through the grid cell by cell.
    const box=hitBox(o,d,[0,0,0,N,H,N]),start=box?box.t+1e-4:inside(...o.map(Math.floor))?0:null;
    if(start!==null){
      const p=o.map((v,k)=>v+d[k]*start),c=p.map(Math.floor),step=d.map(Math.sign),delta=d.map(v=>Math.abs(1/(v||1e-9))),next=d.map((v,k)=>start+(v>0?c[k]+1-p[k]:p[k]-c[k])*delta[k]);let side=box?box.side:[0,1,0],t=start;
      for(let q=0;q<110&&inside(...c);q++){
        const i=at(...c),k=world.kind[i];
        if(!k&&ghosts?.has(i)){best={cell:[...c],side,t,ghost:true};break}
        if(k&&(water||k!==8)&&!skip?.(k,i)){
          const b=boxes[k];
          if(!b){best={cell:[...c],side,t};break}
          const h=hitBox(o,d,[c[0]+b[0],c[1]+b[1],c[2]+b[2],c[0]+b[3],c[1]+b[4],c[2]+b[5]]);
          if(h){best={cell:[...c],side:h.side,t:h.t};break}
        }
        const a=next[0]<next[1]?next[0]<next[2]?0:2:next[1]<next[2]?1:2;
        c[a]+=step[a];t=next[a];next[a]+=delta[a];side=[0,1,2].map(k=>k===a?-step[a]:0);
      }
    }
    // The crown of a tree is wider than its cells.
    for(const p of gl.pieces.values())if(p.k===39&&!skip?.(39,p.i)){
      const m=[p.x+.5,p.y+2.15,p.z+.5],r=.98,v=m.map((q,k)=>q-o[k]),b=v[0]*d[0]+v[1]*d[1]+v[2]*d[2],e=v[0]**2+v[1]**2+v[2]**2-b*b;
      if(e<r*r){const t=b-Math.sqrt(r*r-e);if(t>0&&(!best||t<best.t)){const n=o.map((q,k)=>(q+d[k]*t-m[k])/r),a=[0,1,2].sort((x,y)=>Math.abs(n[y])-Math.abs(n[x]))[0];best={cell:[p.x,p.y+2,p.z],side:[0,1,2].map(k=>k===a?Math.sign(n[k])||1:0),t}}}
    }
    if(best){best.point=o.map((v,k)=>v+d[k]*best.t);best.i=at(...best.cell);best.kind=world.kind[best.i]}
    return best;
  }
  // Where something would land, or what is about to change: a soft box with bright edges that breathes.
  function ghost(x,y,z,color='#ffffff',size=.97,strong=1){
    const u=gl.uniforms,o=gl.boxes||(gl.boxes={bare:true,cast:false,order:7,paint:new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time:u.time},
      vertexShader:'attribute vec4 dye;varying vec3 vP;varying vec4 vD;void main(){vP=position-vec3(0.,.5,0.);vD=dye;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
      fragmentShader:`uniform float time;varying vec3 vP;varying vec4 vD;void main(){
        vec3 d=.5-abs(vP);float a=min(d.x,min(d.y,d.z)),c=max(d.x,max(d.y,d.z)),e=d.x+d.y+d.z-a-c,line=1.-smoothstep(.045,.075,e),beat=.5+.5*sin(time*5.);
        gl_FragColor=vec4(mix(vD.rgb,vec3(1.),line*.75),vD.a*mix(.20+.14*beat,.80+.2*beat,line));
        #include <colorspace_fragment>
      }`})}),c=tone(color);
    put(crowd('spook',o,'ghost'),x+.5,y+.5-size/2,z+.5,0,size,[c[0],c[1],c[2],strong]);
  }
  const tones={},tone=c=>tones[c]||(tones[c]=(q=>[q.r,q.g,q.b])(hex(c)));
  // Where a point of the world is on the screen.
  function onScreen(x,y,z){const p=V(x,y,z).project(gl.camera);return [(p.x+1)/2*gl.w,(1-p.y)/2*gl.h,p.z<1]}

  /* ---- One picture ----------------------------------------------------------------------- */
  function frame(dt){
    const u=gl.uniforms;u.time.value+=dt;popping(u.time.value);
    if(world){arrange(dt,u.time.value);refresh()}
    sparking(dt);for(const c of Object.values(gl.crowds))c.flush();
    if(gl.blob){gl.blob.count=gl.blobs;gl.blobs=0;gl.blob.instanceMatrix.needsUpdate=true}
    light();u.low.value.set('#ffffff');u.sunlit.value.set('#ffffff');
    render();
  }
  function render(){
    const u=gl.uniforms;u.view.value.set(gl.w*gl.ratio,gl.h*gl.ratio);u.line.value=(gl.thick||clamp(gl.h/330,1.45,2.4))*gl.ratio;gl.dust.m.uniforms.high.value=gl.h*gl.ratio*.5;
    if(gl.shade){gl.renderer.shadowMap.needsUpdate=true;gl.shade=false}
    gl.renderer.render(gl.scene,gl.camera);
  }
  // A picture of another size, for the photo and the small pictures of saved worlds.
  function picture(w,h,view,type='image/jpeg',quality=.86){
    const {w:a,h:b,ratio}=gl,line=gl.uniforms.line.value;gl.w=w;gl.h=h;gl.ratio=1;gl.renderer.setPixelRatio(1);gl.renderer.setSize(w,h,false);
    if(view)aim(view);else{const c=gl.camera;c.aspect=w/h;c.clearViewOffset();c.updateProjectionMatrix()}
    light();render();const out=document.createElement('canvas');out.width=w;out.height=h;out.getContext('2d').drawImage(gl.renderer.domElement,0,0);
    gl.w=a;gl.h=b;gl.ratio=ratio;gl.renderer.setPixelRatio(ratio);gl.renderer.setSize(a,b,false);gl.uniforms.line.value=line;
    return type?out.toDataURL(type,quality):out;
  }

  return {open,close,show,change,pour,crowd,put,shadow,yawOf,wallTurn,frame,render,resize,aim,ray,hit,ghost,onScreen,picture,spark,burst,forms,unpack,edged,texture,drawn,V,hex,clamp,mix,smooth,jump,
    get gl(){return gl},get world(){return world},set night(v){if(gl)gl.uniforms.night.value=v},get night(){return gl?gl.uniforms.night.value:0}};
})();
