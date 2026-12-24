'use strict';
// Politie en boefje, part 5. Everyone who moves: Arwen in her ambulance, River in his fire engine, Bobbie, the thieves, the animals,
// the flames and the people. Each make-function returns an object with a root to put in the scene and a function that moves it.
const CityCrew=(()=>{
  const W=CityWorld,M=CityMap,{sin,cos,min,max,abs,hypot,atan2,sign,exp,PI,random}=Math,TAU=PI*2;
  const X=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),clamp=(v,a=-1,b=1)=>max(a,min(b,v));
  // A shape with its dark contour.
  function solid(shape,paint,line=W.gl.ink){
    const o=new THREE.Group(),m=new THREE.Mesh(shape,paint);m.receiveShadow=true;o.add(m,new THREE.Mesh(shape.userData.edge,line));return o;
  }
  // The same shape in a mirror, for left arms.
  function mirror(g){
    if(g.userData.mirror)return g.userData.mirror;
    const turn=(a,n)=>{const v=a.array.slice();for(let i=0;i<v.length;i+=n)v[i]=-v[i];return new THREE.BufferAttribute(v,n,a.normalized)},o=new THREE.BufferGeometry(),A=g.attributes;
    o.setAttribute('position',turn(A.position,3));o.setAttribute('normal',turn(A.normal,4));o.setAttribute('color',A.color);o.setAttribute('uv',A.uv);
    const I=g.index.array.slice();for(let i=0;i<I.length;i+=3){const t=I[i+1];I[i+1]=I[i+2];I[i+2]=t}o.setIndex(new THREE.BufferAttribute(I,1));o.computeBoundingSphere();
    const e=o.userData.edge=new THREE.BufferGeometry();for(const k of ['position','normal','uv'])e.setAttribute(k,o.attributes[k]);e.setIndex(o.index);e.setDrawRange(0,g.userData.edge.drawRange.count);e.boundingSphere=o.boundingSphere;
    return g.userData.mirror=o;
  }
  // A model with bones and its own paint. Never culled by its resting shape, because it moves out of it.
  function skinned(name,{ink=null,...more}={}){
    const g=W.shape(name),n=g.userData.bones.length,rig=BobbieRig.make(g.userData.bones),paint=W.soft({bones:n,rim:.28,...more}),line=W.inkMaterial(n,null,ink),o=solid(g,paint,line);
    paint.userData.own.bones.value=line.userData.own.bones.value=rig.world;for(const m of o.children)m.frustumCulled=false;rig.solve();
    return {o,rig,paint,line,own:paint.userData.own};
  }

  /* ---- Arwen and River -------------------------------------------------------------------- */
  // Front and back wheels, the seat, the blue lamps. Sizes come from stadshelden-bron/models/vehicles.py.
  const cars=[
    {body:'ambulance',wheel:'wheelA',r:.44,front:[.80,-1.28],back:[.86,1.32],seat:[0,.16,-.40],lamps:[.80,1.84,.58],size:[2.5,5.0]},
    {body:'firetruck',wheel:'wheelB',r:.50,front:[.84,-1.52],back:[.88,1.62],seat:[0,.34,-.54],lamps:[.82,1.90,.50],size:[2.6,6.0]}
  ];
  const hold={wheel:{y:1.115,z:-.13},neck:{y:1.30,z:.40},lean:58*PI/180};
  function car(hero){
    const c=cars[hero],gl=W.gl,root=new THREE.Group(),tilt=new THREE.Group(),seat=new THREE.Group(),look=W.outfit(hero),parts={},S=W.shape,R=name=>S(name+hero);
    root.rotation.order='YXZ';root.add(tilt);tilt.add(solid(S(c.body),gl.paint),seat);seat.position.set(...c.seat);
    parts.wheels=[[-1,c.front],[1,c.front],[-1,c.back],[1,c.back]].map(([s,[x,z]])=>{const w=solid(S(c.wheel),gl.paint);w.position.set(s*x,c.r,z);w.rotation.order='YXZ';root.add(w);return w});
    seat.add(solid(R('body'),look.face));
    parts.steer=solid(S('steer'),gl.paint);parts.steer.position.set(0,hold.wheel.y,hold.wheel.z);parts.steer.rotation.x=hold.lean;seat.add(parts.steer);
    parts.arms=[1,-1].map(s=>{const o=solid(s>0?R('arm'):mirror(R('arm')),look.face);o.position.set(s*.215,1.225,.41);o.userData.side=s;seat.add(o);return o});
    const head=parts.head=new THREE.Group();head.position.set(0,hold.neck.y,hold.neck.z);head.rotation.order='YXZ';seat.add(head);head.add(solid(R('face'),look.face));
    if(hero===0){head.add(solid(S('hairA'),look.face));parts.hair=solid(S('hair0'),look.hair,look.line);parts.hair.position.set(0,.25,.20);head.add(parts.hair)}
    else{
      head.add(solid(S('hairR'),look.face),solid(S('helmet'),gl.paint));
      parts.bell=solid(S('bell'),gl.paint);parts.bell.position.set(0,1.60,-1.32);tilt.add(parts.bell);
      parts.cannon=solid(S('cannon'),gl.paint);parts.cannon.position.set(.30,1.80,1.10);parts.cannon.rotation.order='YXZ';tilt.add(parts.cannon);
    }
    const v={kind:'car',hero,c,root,tilt,seat,parts,rig:look.rig,wind:look.wind,t:random()*9,spin:0,lean:0,joy:0,turn:0,nod:0,blink:1+random()*2,glad:0,dip:0,ring:0,siren:0,aim:[0,.25]};
    v.pose=(s,dt)=>drive(v,s,dt);return v;
  }
  const S0={};
  // s: x, y, z, turn, pitch, speed, steer, brake, siren, cheer, see (where the driver may look), bump
  function drive(v,s,dt){
    const {root,tilt,parts,c,rig}=v,k=1-exp(-dt*8),fast=min(1,abs(s.speed||0)/16);v.t+=dt;
    root.position.set(s.x,s.y,s.z);root.rotation.set(s.pitch||0,s.turn,0);
    v.lean+=((s.steer||0)*min(1,abs(s.speed||0)/6)-v.lean)*k;v.spin+=(s.speed||0)*dt;v.dip+=((s.brake?-.045:s.boost?.035:0)-v.dip)*k;
    const wobble=sin(v.t*34)*.0045*(.5+fast)+(s.bump||0)*sin(v.t*30)*.05;
    tilt.position.y=wobble;tilt.rotation.set(v.dip,0,v.lean*.065);
    parts.wheels.forEach((w,i)=>w.rotation.set(-v.spin/c.r,i<2?-v.lean*.42:0,0));
    // The driver: hands on the wheel or up in the air, a head that looks around, wind in the hair.
    v.joy+=((s.cheer?1:0)-v.joy)*min(1,dt*7);const joy=v.joy,h=parts.head;
    let yaw=0,nod=0;
    if(s.see){
      const dx=s.see.x-s.x,dy=s.see.y-s.y-2,dz=s.see.z-s.z,q=cos(-s.turn),p=sin(-s.turn),lx=dx*q+dz*p,lz=-dx*p+dz*q;yaw=atan2(-lx,-lz);nod=atan2(dy,hypot(lx,lz));
      const w=1-min(1,max(0,(abs(yaw)-1.7)/.7));yaw=clamp(yaw,-1.2,1.2)*w;nod*=w;
    }
    const slow=1-exp(-dt*6);v.turn+=(yaw-v.turn)*slow;v.nod+=(nod-v.nod)*slow;
    h.rotation.set(-.03+v.nod*.5+sin(v.t*2.6)*.03,-v.lean*.42+v.turn*.72,v.lean*.14+sin(v.t*1.7)*.025+joy*sin(v.t*7)*.10);
    h.position.y=hold.neck.y+sin(v.t*(6+fast*9))*.010+abs(sin(v.t*7))*joy*.08;
    const wheel=-clamp(v.lean)*.62*(1-joy);parts.steer.rotation.y=wheel;
    const from=S0.a??=X(),to=S0.b??=X(),q1=S0.q??=new THREE.Quaternion();
    for(const o of parts.arms){
      const q=o.userData.side,place=(u,a)=>u.set(.225*cos(a)*q-q*.215,.225*sin(a)*cos(hold.lean)+hold.wheel.y-1.225,-.225*sin(a)*sin(hold.lean)+hold.wheel.z-.41).normalize();
      place(from,.244);place(to,.244+wheel*q);o.quaternion.setFromUnitVectors(from,to);
      if(joy>.01){to.set(q*(1.02+.16*sin(v.t*7+q)),1,-.30).normalize();o.quaternion.slerp(q1.setFromUnitVectors(from,to),joy)}
    }
    const breeze=max(fast*.8,.36);v.wind.value.set(.018+breeze*.026,v.wind.value.y+dt*(5+breeze*11),v.lean*.3);
    if(parts.hair)parts.hair.rotation.set(.34-breeze*.40+sin(v.t*(3+fast*5))*.04,sin(v.t*2.3)*.04,0);
    face(v,joy,dt,s.see?0:-v.lean*.5+sin(v.t*.7)*.4);
    if(parts.bell){v.ring=s.siren?1:max(0,v.ring-dt*1.6);parts.bell.rotation.z=sin(v.t*15)*.55*v.ring}
    if(parts.cannon){parts.cannon.rotation.y+=clamp(M.turn(v.aim[0]-parts.cannon.rotation.y),-1,1)*min(1,dt*9);parts.cannon.rotation.x+=(v.aim[1]-parts.cannon.rotation.x)*min(1,dt*9)}
    // The lamps take turns, with a pool of light on the street.
    v.siren+=((s.siren?1:0)-v.siren)*min(1,dt*6);
    if(v.siren>.05){
      const beat=sin(v.t*11),cs=cos(s.turn),sn=sin(s.turn),[lx,ly,lz]=c.lamps;
      for(const q of [-1,1]){const on=max(0,beat*q)*v.siren;if(on>.04)W.glow([s.x+cs*lx*q+sn*lz,s.y+ly+.05,s.z-sn*lx*q+cs*lz],v.hero?'#3f7bff':'#4f8dff',1.3+on*.7,on*.72)}
    }
    W.shadow(s.x,s.z,...c.size,s.turn);
  }
  // Blink now and then, squeeze the eyes with joy, smile and gasp.
  function face(v,joy,dt,look,open){
    const {rig}=v;v.blink-=dt;if(v.blink<-.2)v.blink=1.4+random()*2.8;
    const wink=v.blink<0?min(1,min(-v.blink,.2+v.blink)*16):0,glad=joy>.5&&sin(v.t*2.1)>-.35?1:0;v.glad+=(glad-v.glad)*min(1,dt*16);
    const m=rig.mood.value;m[0]=max(wink,v.glad);m[1]=v.glad;m[2]+=((open??(joy>.5?1.22+.10*sin(v.t*9):.92+.08*sin(v.t*1.9)))-m[2])*min(1,dt*10);
    rig.gaze.value.set(clamp((v.turn||0)*.38+look)*.22,-clamp((v.nod||0)*.8)*.13);
  }
  // A point on the car, seen from above and turned along with it.
  const local=(v,x,y,z)=>v.tilt.localToWorld((S0.p??=X()).set(x,y,z));

  /* ---- Bobbie ----------------------------------------------------------------------------- */
  function bobbie(){
    const {o,rig}=skinned('bobbie',{ink:'#1d1420',rim:.34}),root=new THREE.Group(),head=new THREE.Group(),look=W.outfit(2),ink=W.inkMaterial(0,null,'#1d1420'),k=BobbieRig.head.size,S=W.shape;
    if(!S('face2').userData.trimmed){W.trim(S('face2'),(x,y,z)=>y>.27||z<-.16);S('face2').userData.trimmed=true}
    const jaw=solid(S('jaw2'),look.face,ink);jaw.position.set(...BobbieRig.head.jaw);head.add(solid(S('face2'),look.face,ink),jaw);head.matrixAutoUpdate=false;for(const q of [head,jaw])q.traverse(m=>m.frustumCulled=false);
    root.rotation.order='YXZ';root.add(o,head);
    const place=new THREE.Matrix4().makeTranslation(...BobbieRig.head.at).multiply(new THREE.Matrix4().makeScale(k,k,k));
    const v={kind:'dog',hero:2,root,rig:look.rig,dog:rig,wind:look.wind,t:random()*9,blink:1,glad:0,turn:0,nod:0,bark:0,air:0};
    // s: as for a car, plus sit, happy, air (height of a leap) and look
    v.pose=(s,dt)=>{
      v.t+=dt;v.bark=max(0,v.bark-dt*3.4);const lift=s.air||0;
      root.position.set(s.x,s.y+lift,s.z);root.rotation.set((s.pitch||0),s.turn,0);root.scale.setScalar(s.size||1);
      let side=0,up=0;
      if(s.see){const dx=s.see.x-s.x,dy=s.see.y-s.y-.9,dz=s.see.z-s.z,q=cos(-s.turn),p=sin(-s.turn),lx=dx*q+dz*p,lz=-dx*p+dz*q,yaw=atan2(-lx,-lz),w=1-min(1,max(0,(abs(yaw)-1.7)/.7));side=clamp(yaw,-1.1,1.1)*w;up=clamp(atan2(dy,hypot(lx,lz)),-.5,.5)*w}
      const slow=1-exp(-dt*6);v.turn+=(side-v.turn)*slow;v.nod+=(up-v.nod)*slow;
      rig.pose(dt,{speed:abs(s.speed||0),turn:s.steer||0,sit:s.sit,happy:s.happy||s.cheer,air:lift>.12,bark:sin(min(1,v.bark)*PI),look:[v.turn,v.nod*.6]});
      head.matrix.fromArray(rig.world,16*rig.at.head).multiply(place);head.matrixWorldNeedsUpdate=true;jaw.rotation.x=-rig.jaw;
      face(v,s.cheer?1:0,dt,0,1);
      W.shadow(s.x,s.z,1.15*(1-lift*.2),2.3*(1-lift*.2),s.turn);
    };
    return v;
  }
  function hero(k){return k===2?bobbie():car(k)}

  /* ---- People ----------------------------------------------------------------------------- */
  // Thieves and townspeople share one skeleton. This moves it. s: speed, arms ('swing', 'up', 'wave', 'cheer', 'bike', 'sorry'), sit, hop, lean, dizzy
  function poser(rig){
    const aim=new Float32Array(33),at=rig.at,v={t:random()*9,step:random()*6,run:0,low:0};
    const set=(k,x,y=0,z=0)=>{const i=3*at[k];aim[i]=x;aim[i+1]=y;aim[i+2]=z};
    return (s,dt)=>{
      v.t+=dt;const t=v.t,speed=abs(s.speed||0);v.run+=(min(1,speed/3.2)-v.run)*(1-exp(-dt*9));const A=v.run,f=v.step+=dt*(speed>.05?4.4+speed*1.55:0),q=sin(f),arms=s.arms||(A>.1?'swing':'');
      const sit=s.sit?1:0,hop=s.hop?abs(sin(t*8)):0;v.low+=(sit-v.low)*(1-exp(-dt*9));
      rig.move[1]=A*(.03+.07*abs(cos(f)))-v.low*.50+hop*.16+(s.up||0);rig.move[2]=s.back||0;
      set('hips',-A*.06,A*.16*q);set('chest',-A*(.12+(s.lean||0))+sin(t*2)*.012-v.low*.08,-A*.30*q,s.dizzy?sin(t*3.4)*.14:0);
      set('head',A*.10+(s.bow?-.42:0)+sin(t*1.4)*.03+v.low*.08,s.dizzy?sin(t*3.4)*.35:(s.look||0)+sin(t*.8)*.12*(1-A),s.dizzy?cos(t*3.4)*.22:sin(t*1.1)*.04);
      for(const [k,p] of [['L',-1],['R',1]]){
        const g=q*p*-1,b=cos(f)*p*-1;
        set('leg1'+k,A*(.14+.98*g)*(1-v.low)+v.low*1.42,0,p*v.low*.22);set('leg2'+k,-A*(.22+1.2*max(0,b))*(1-v.low)-v.low*.12);
        if(arms==='up')set('arm1'+k,2.62+.10*sin(t*9+p),0,p*-.34);
        else if(arms==='cheer')set('arm1'+k,2.55+.35*sin(t*10+p*1.4),0,p*(.10+.18*sin(t*10)));
        else if(arms==='wave'&&p>0)set('arm1'+k,2.72,0,.25+.42*sin(t*9));
        else if(arms==='bike')set('arm1'+k,1.02,0,p*.02);
        else if(arms==='sorry')set('arm1'+k,1.15,0,p*-.52);
        else set('arm1'+k,-A*.95*g+v.low*.55+sin(t*1.6+p)*.03,0,p*(.08+A*.10));
        set('arm2'+k,arms==='up'?.20:arms==='cheer'||arms==='wave'&&p>0?.20:arms==='bike'?.30:arms==='sorry'?.95:A*1.25+v.low*.35+.10);
        if(arms==='bike'){set('leg1'+k,.95+.42*sin(t*5.2+(p>0?PI:0)));set('leg2'+k,-1.12-.38*cos(t*5.2+(p>0?PI:0)))}
      }
      const w=1-exp(-dt*(A>.3?26:12)),T=rig.turn;for(let i=0;i<33;i++)T[i]+=(aim[i]-T[i])*w;rig.solve();
    };
  }
  function person(name){
    const {o,rig,paint,line,own}=skinned(name),root=new THREE.Group(),at=rig.at;root.rotation.order='YXZ';root.add(o);
    const v={kind:'person',name,root,own,rig,clothes:{},move:poser(rig)};
    // Trousers over the underpants of a thief.
    if(name.startsWith('boef')){
      for(const [key,piece] of [['broek','broek'+name[4]],['onder','onder'+name[4]]]){const q=solid(W.shape(piece),paint,line);for(const m of q.children)m.frustumCulled=false;root.add(q);v.clothes[key]=q}
      v.dress=on=>{v.clothes.broek.visible=on;v.clothes.onder.visible=!on};v.dress(true);
    }
    // Put it somewhere: x, y, z and the way it looks. Things in hands or on the head follow the bones.
    v.put=(x,y,z,turn,size=1)=>{root.position.set(x,y,z);root.rotation.y=turn;root.scale.setScalar(size);if(root.visible)W.shadow(x,z,.95*size,.95*size,turn,y)};
    v.carry=(o,bone,x,y,z)=>{const m=S0.m??=new THREE.Matrix4();o.matrixAutoUpdate=false;o.matrix.fromArray(rig.world,16*at[bone]).multiply(m.makeTranslation(x,y,z));o.matrixWorldNeedsUpdate=true};
    return v;
  }
  function loot(name){const o=solid(W.shape(name),W.gl.paint);for(const m of o.children)m.frustumCulled=false;return o}

  /* ---- Animals and flames ------------------------------------------------------------------- */
  // Lay the plaster flat on the forehead, a little askew.
  function flat([,,,x,y,z]){
    const n=X(x,y,z).normalize(),up=X(0,1,0).addScaledVector(n,-n.y).normalize(),side=X().crossVectors(up,n.clone().negate());
    return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(side,up,n.clone().negate())).multiply(new THREE.Quaternion().setFromAxisAngle(X(0,0,1),.35));
  }
  // Where the plaster sits on the forehead, which way it faces there, and how large the animal is in the game.
  const pets={
    poes:{plaster:[.037,.688,-.149,.12,.80,-.58],size:1.25,name:'de poes'},konijn:{plaster:[.035,.652,-.130,.17,.82,-.54],size:1.15,name:'het konijn'},eekhoorn:{plaster:[.035,.636,-.130,.14,.84,-.52],size:1.15,name:'de eekhoorn'},egel:{plaster:[.030,.405,-.202,.18,.88,-.44],size:1.35,name:'de egel'},
    eend:{plaster:[.032,.601,-.159,.19,.82,-.53],size:1.3,name:'de eend'},hond:{plaster:[.042,.649,-.163,.17,.68,-.71],size:1.25,name:'het hondje'},schildpad:{plaster:[.025,.428,-.308,.20,.90,-.38],size:1.4,name:'de schildpad'},uil:{plaster:[.030,.580,-.122,.08,.74,-.66],size:1.3,name:'de uil'}
  };
  function animal(name){
    const {o,rig,own}=skinned(name),root=new THREE.Group(),p=pets[name],plaster=solid(W.shape('pleister'),W.gl.paint);root.rotation.order='YXZ';root.add(o,plaster);plaster.matrixAutoUpdate=false;for(const m of plaster.children)m.frustumCulled=false;
    const v={kind:'animal',name,root,own,rig,size:p.size,t:random()*9,happy:0,m:new THREE.Matrix4(),q:flat(p.plaster)};
    // s: happy, shake (cold and sad), hop, look
    v.move=(s,dt)=>{
      v.t+=dt;const t=v.t,T=rig.turn,set=(k,x,y=0,z=0)=>{const i=3*rig.at[k],w=1-exp(-dt*14);T[i]+=(x-T[i])*w;T[i+1]+=(y-T[i+1])*w;T[i+2]+=(z-T[i+2])*w};
      v.happy+=((s.happy?1:0)-v.happy)*min(1,dt*6);const j=v.happy,hop=s.hop?abs(sin(t*7.5)):0;
      rig.move[1]=hop*.30+j*abs(sin(t*7))*.03;rig.move[0]=(s.shake||0)*sin(t*38)*.006;
      set('body',hop*.10,0,j*sin(t*7)*.06+(s.shake||0)*sin(t*1.4)*.04);set('head',s.shake?-.20+sin(t*1.7)*.05:.05+sin(t*2.2)*.04,(s.look||0)+sin(t*.9)*.16*(1-j),j*sin(t*7+.6)*.12+sin(t*1.2)*.05);
      set('tail',j*sin(t*9)*.15,j*sin(t*15)*.55+sin(t*2)*.08,0);rig.solve();
      plaster.visible=!s.healed;plaster.matrix.fromArray(rig.world,16*rig.at.head).multiply(v.m.compose(X(p.plaster[0],p.plaster[1],p.plaster[2]).addScaledVector(X(p.plaster[3],p.plaster[4],p.plaster[5]),.012),v.q,X(1.25,1.25,1.25)));plaster.matrixWorldNeedsUpdate=true;
    };
    v.put=(x,y,z,turn,size=1,shade=true)=>{const k=size*v.size;root.position.set(x,y,z);root.rotation.set(0,turn,0);root.scale.setScalar(k);if(shade&&root.visible)W.shadow(x,z,.95*k,.95*k,turn,y)};
    return v;
  }
  function flame(){
    const {o,rig,own}=skinned('vlam',{glow:.42,rim:.5,ink:'#8a2b12'}),root=new THREE.Group();root.add(o);
    const v={kind:'flame',root,own,rig,t:random()*9,life:1,wet:0,pop:0};
    v.move=(dt)=>{
      v.t+=dt;v.wet=max(0,v.wet-dt*2.5);const t=v.t,T=rig.turn,s=1+v.wet*1.2,i=3*rig.at.buik,j=3*rig.at.punt;
      T[i]=sin(t*5.1)*.10;T[i+2]=sin(t*4.3)*.20*s;T[j]=sin(t*6.7+1)*.16;T[j+2]=sin(t*5.6-.9)*.34*s;rig.move[1]=abs(sin(t*4.3))*.07;rig.solve();own.flash.value=v.wet*.35;
    };
    return v;
  }

  /* ---- Water from the fire engine ------------------------------------------------------------ */
  function jet(world){
    const n=110,g=new THREE.SphereGeometry(1,8,6),k=g.attributes.position.count,c=new Uint8Array(4*k);for(let i=0;i<k;i++)c.set([138,214,255,0],4*i);g.setAttribute('color',new THREE.BufferAttribute(c,4,true));
    const o=new THREE.InstancedMesh(g,W.soft({shine:.8,rim:.6,glow:.12}),n),drops=[],A=o.instanceMatrix.array;o.frustumCulled=false;o.count=0;world.add(o);
    return {
      o,drops,
      shoot(p,v){if(drops.length>=n)drops.shift();drops.push({p:[p.x,p.y,p.z],v:[...v],age:0,s:.13+random()*.10})},
      // hit(drop) returns true when the drop lands on something.
      step(dt,hit){
        for(let i=drops.length-1;i>=0;i--){
          const d=drops[i];d.age+=dt;d.v[1]-=11*dt;for(let q=0;q<3;q++)d.p[q]+=d.v[q]*dt;
          if(hit(d)||d.age>1.7||d.p[1]<.05){if(random()<.5)W.spark(d.p,[random()*3-1.5,1.6+random()*1.6,random()*3-1.5],'#bfeaff',.24,.45,W.DROP,0,9);drops.splice(i,1)}
        }
        drops.forEach((d,i)=>{const s=d.s*(.8+min(1.3,d.age*2.2)),j=16*i;A.fill(0,j,j+16);A[j]=A[j+5]=A[j+10]=s;A[j+12]=d.p[0];A[j+13]=d.p[1];A[j+14]=d.p[2];A[j+15]=1});
        o.count=drops.length;o.visible=drops.length>0;o.instanceMatrix.needsUpdate=true;
      }
    };
  }

  /* ---- Signs that show the way ----------------------------------------------------------------- */
  // A row of stars along the way, an arrow above the hero and a column of light above the goal.
  function signs(world){
    const gl=W.gl,most=46,gold=gl.gold??=W.soft({glow:.42,shine:.5,rim:.5}),star=W.shape('star'),make=(g,m)=>{const o=new THREE.InstancedMesh(g,m,most);o.frustumCulled=false;o.count=0;world.add(o);return o};
    const rows=[make(star,gold),make(star.userData.edge,gl.ink)],arrow=solid(W.shape('pijl'),gold),drop=solid(W.shape('pijl'),gold);
    for(const o of [arrow,drop]){o.rotation.order='YXZ';o.visible=false;world.add(o);o.traverse(m=>m.frustumCulled=false)}
    const beam=new THREE.Mesh(tube(1,1),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{time:gl.shared.time,tint:{value:new THREE.Color('#ff6aa8')},power:{value:1}},
      vertexShader:'varying vec2 at;void main(){at=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'varying vec2 at;uniform float time,power;uniform vec3 tint;void main(){float a=pow(1.-at.y,1.7)*(.42+.16*sin(at.x*37.7+time*1.4)+.18*smoothstep(.86,1.,fract(at.y*3.-time*.7)));gl_FragColor=vec4(tint*a*power,1.);\n#include <colorspace_fragment>\n}'}));
    beam.frustumCulled=false;beam.renderOrder=4;beam.visible=false;world.add(beam);
    const ring=new THREE.Mesh(tube(0,1),beam.material.clone());ring.visible=false;
    const A=rows.map(o=>o.instanceMatrix.array);
    return {
      arrow,drop,beam,
      // list: [x, y, z, size] of every star
      stars(list,t){
        list.forEach(([x,y,z,s],i)=>{const a=t*2.4+i*.45,c=cos(a)*s,n=sin(a)*s,j=16*i;for(const q of A){q[j]=c;q[j+1]=0;q[j+2]=-n;q[j+3]=0;q[j+4]=0;q[j+5]=s;q[j+6]=q[j+7]=0;q[j+8]=n;q[j+9]=0;q[j+10]=c;q[j+11]=0;q[j+12]=x;q[j+13]=y+sin(t*3+i)*.09;q[j+14]=z;q[j+15]=1}});
        for(const o of rows){o.count=list.length;o.visible=list.length>0;o.instanceMatrix.needsUpdate=true}
      },
      most
    };
  }
  // An open tube of height 1 around the y-axis.
  function tube(){
    const n=36,P=[],U=[],I=[];for(let i=0;i<=n;i++){const a=i/n*TAU;for(const y of [0,1]){P.push(sin(a),y,cos(a));U.push(i/n,y)}if(i<n){const k=2*i;I.push(k,k+2,k+1,k+1,k+2,k+3)}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(U),2));g.setIndex(I);return g;
  }
  // A small rainbow that grows over a house.
  function rainbow(){
    const P=[],C=[],I=[],seg=36;let n=0;
    W.rainbowColors.forEach((c,k)=>{const r=4.6-.26*k,q=new THREE.Color(c);for(let i=0;i<=seg;i++)for(const d of [0,.27]){const a=PI*i/seg;P.push(cos(a)*(r-d),sin(a)*(r-d),0);C.push(q.r,q.g,q.b);n++;if(i<seg&&d){const b=n-2;I.push(b,b+1,b+2,b+1,b+3,b+2)}}});
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(C),3));g.setIndex(I);
    const o=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false,fog:false}));o.renderOrder=3;return o;
  }

  /* ---- Cyclists ---------------------------------------------------------------------------- */
  // They ride along the canals and make room for whoever is in a hurry.
  function cyclists(world){
    if(!M.rings)return wanderers(world);
    const who=[['oma','fiets2',1,.4,1],['kind','fiets1',2,2.2,-1],['bakker','fiets2',3,3.6,1],['opa','fiets3',2,5.0,1],['kind','fiets3',1,3.4,-1],['oma','fiets1',4,1.3,1],['bakker','fiets3',0,2.6,-1]];
    const list=who.map(([name,bike,ring,t,way])=>{const v=person(name),b=solid(W.shape(bike),W.gl.paint);v.root.add(b);world.add(v.root);return {v,ring,t,way,off:0,rung:0,speed:2.6+random()*.8}});
    return {
      list,
      // me: where the hero is. Returns the cyclist who just rang the bell.
      step(dt,me){
        let ringing=null;const eye=W.camera.position;
        for(const c of list){
          const g=M.rings[c.ring],side=c.way>0?-1:1,base=g.mid+side*2.1,r=base+c.off,[x,z]=M.at(r,c.t),d=me?hypot(x-me.x,z-me.z):99,near=d<9;
          c.t+=c.way*c.speed*dt/r;c.rung=max(0,c.rung-dt);
          // Step aside towards the edge of the street.
          const room=side<0?-(base-g.lo)+.15:g.hi-base-.15,want=near?room:0;c.off+=(want-c.off)*min(1,dt*(near?4.5:1));
          if(d<7&&!c.rung){c.rung=6;ringing=c}
          const far=hypot(x-eye.x,z-eye.z);c.v.root.visible=far<95;if(far>=95)continue;
          const turn=-c.t+(c.way>0?-PI/2:PI/2);c.v.move({arms:near&&d<8?'wave':'bike',up:.34,back:.24},dt);
          // A wave with one hand; the legs keep turning.
          c.v.put(x,0,z,turn,1);
        }
        return ringing;
      }
    };
  }
  // On a map with real streets everyone has a way of their own, from one crossing to another. They come into sight at the end of a street,
  // and whoever is far behind the hero starts again somewhere else.
  function wanderers(world){
    const who=[['oma','fiets2'],['kind','fiets1'],['bakker','fiets2'],['opa','fiets3'],['kind','fiets3'],['oma','fiets1']];
    const list=who.map(([name,bike],i)=>{const v=person(name);v.root.add(solid(W.shape(bike),W.gl.paint));v.root.visible=false;world.add(v.root);return {v,path:null,s:0,off:0,turn:0,rung:0,rest:i*.7,speed:2.7+random()*.9}});
    const begin=(c,me,first)=>{
      const N=M.nodes,eye=W.camera,ax=-eye.matrixWorld.elements[8],az=-eye.matrixWorld.elements[10];
      for(let q=0;q<24;q++){
        const a=N[random()*N.length|0],dx=a.x-me.x,dz=a.z-me.z,d=hypot(dx,dz);if(a.off||d>(first?95:118)||d<(first?22:62)||!first&&dx*ax+dz*az>0&&d<85)continue;
        const b=N[random()*N.length|0];if(b.off||hypot(b.x-a.x,b.z-a.z)<60||hypot(b.x-a.x,b.z-a.z)>260||hypot(b.x-me.x,b.z-me.z)>d+40)continue;
        c.path=M.route(a.x,a.z,0,0,b.x,b.z);c.s=0;c.off=0;c.turn=NaN;return;
      }
    };
    let late=0;
    return {
      list,
      step(dt,me){
        let ringing=null;late-=dt;
        for(const c of list){
          const p=c.path;
          if(!p||c.s>p.length-3){c.v.root.visible=false;c.path=null;if(me&&(c.rest-=dt)<0&&late<0){begin(c,me,!c.seen);c.rest=.6;late=.12}continue}
          c.s+=c.speed*dt;c.rung=max(0,c.rung-dt);const i=Math.min(p.length-2,c.s|0),f=c.s-i,[x0,z0]=p[i],[x1,z1]=p[i+1],dx=x1-x0,dz=z1-z0,l=hypot(dx,dz)||1;let x=x0+dx*f,z=z0+dz*f;
          const d=me?hypot(x-me.x,z-me.z):99,near=d<10,room=M.edge(x,z).d;if(d>132){c.path=null;c.seen=true;c.v.root.visible=false;continue}
          // On the right-hand side, and closer to the edge when the hero comes by.
          const want=max(.1,near?room-.35:Math.min(room-.6,1.25));c.off+=(want-c.off)*Math.min(1,dt*(near?4.5:1.6));x-=dz/l*c.off;z+=dx/l*c.off;
          const to=Math.atan2(-dx,-dz);c.turn=c.turn!==c.turn?to:c.turn+M.turn(to-c.turn)*Math.min(1,dt*7);
          if(d<7&&!c.rung){c.rung=6;ringing=c}
          c.seen=true;c.v.root.visible=d<120;if(!c.v.root.visible)continue;
          c.v.move({arms:near&&d<8?'wave':'bike',up:.34,back:.24},dt);c.v.put(x,M.height(x,z),z,c.turn,1);
        }
        return ringing;
      }
    };
  }
  return {solid,skinned,hero,car,bobbie,poser,person,loot,animal,pets,flame,jet,signs,rainbow,cyclists,local};
})();
