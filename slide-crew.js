'use strict';
// Glijbaan, part 4. Everything that was modelled: the paint for it, Arwen, River and Bobbie on their swimming rings, and the ufo.
// The heroes are the ones of Bouwen. Only how they sit, lean and cheer is decided here.
const SlideCrew=(()=>{
  const W=SlideWorld,{lim,ease,mix,RAD}=Slides,{sin,cos,min,max,abs,exp,PI,random}=Math,TAU=PI*2;
  let made=null;     // what belongs to the stage that is open now

  /* ---- Models ----------------------------------------------------------------------------------- */
  const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
  const store=name=>[SlideModels,typeof BlockModels==='undefined'?null:BlockModels,typeof CircuitModels==='undefined'?null:CircuitModels].map(b=>b?.models[name]).find(Boolean);
  // A packed model becomes a shape, with its dark contour in userData.edge.
  function shape(name){
    const all=W.gl.shape;if(all[name])return all[name];
    const m=store(name);if(!m)throw new Error('model '+name);
    const n=m.n,p=new Uint16Array(bytes(m.p).buffer),q=new Int8Array(bytes(m.q).buffer),c=bytes(m.c),wide=c.length/n,P=new Float32Array(3*n),C=new Uint8Array(4*n),g=new THREE.BufferGeometry();
    for(let i=0;i<n;i++)for(let k=0;k<3;k++){P[3*i+k]=m.lo[k]+p[3*i+k]/65535*m.s;C[4*i+k]=c[wide*i+k]}
    const set=(k,a,size,norm)=>g.setAttribute(k,new THREE.BufferAttribute(a,size,norm));
    set('position',P,3);set('normal',q,3,true);set('paint',C,4,true);
    if(m.o)set('own',new Float32Array(bytes(m.o)).map(v=>v/2),1);
    if(m.b)set('bone',new Float32Array(bytes(m.b)).map((v,k)=>k%4<2?v:v/255),4);
    if(m.u){const u=new Uint16Array(bytes(m.u).buffer);set('uv',new Float32Array(u.length).map((_,k)=>k%2?1-u[k]/65535:u[k]/65535),2)}
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(bytes(m.i).buffer),1));g.userData.keep=true;
    const e=g.userData.edge=new THREE.BufferGeometry();for(const k of ['position','normal','bone','uv'])if(g.attributes[k])e.setAttribute(k,g.attributes[k]);
    e.setIndex(g.index);e.setDrawRange(0,m.e);e.userData.keep=true;g.computeBoundingSphere();e.boundingSphere=g.boundingSphere;return all[name]=g;
  }
  // The faces are paintings on one sheet of 2048 by 1024, and the shader pulls at the paint: lids close, eyes turn, mouths open.
  // In pixels of the sheet: both eyes, half the size of an eye, the middle of the upper lip and the colour of the lashes.
  const faces=[
    {eyes:[174.7,302.4,401.3,302.4],size:[57,42],lip:[289,470],lash:'#4a2218'},
    {eyes:[753.3,302.4,974.7,302.4],size:[55,43],lip:[867,465],lash:'#3a1c12'},
    {eyes:[1294.8,160,1586,159.1],size:[49,45],lip:[-999,-999],lash:'#0f0a0c'}
  ];
  // Hair is painted from root to tip in the upper right corner of the sheet, so its place there tells how far it may blow.
  const blowing=`uniform vec3 blow;uniform float time;
    vec3 blown(vec3 p,vec2 at){float tip=clamp((1.-at.y)*1.6-.25,0.,1.)*step(.8437,at.x)*step(.3749,at.y),w=tip*tip;return w*(blow+.045*length(blow)*vec3(sin(time*9.+p.y*11.),sin(time*11.+p.x*9.),cos(time*8.+p.x*9.)));}`;
  const alive=`uniform sampler2D sheet;uniform vec4 eyes,mood;uniform vec2 eyeSize,gaze,lip;uniform vec3 lash;
    // mood: how far the lids are closed, how much they smile, how far the mouth opens.
    vec2 lid(vec2 q,vec2 eye,inout float line){
      vec2 d=(q-eye)/eyeSize;float side=1.-smoothstep(.8,1.25,abs(d.x));
      if(side<=0.||abs(d.y)>2.)return q;
      float open=1.-mood.x*side*.96,mid=(1.-open)*mix(.42-.34*d.x*d.x,-.18+.62*d.x*d.x,mood.y),v=d.y-mid,s;
      if(abs(v)<open)s=v/open;else s=v<0.?-1.-(-v-open)/(2.+mid-open):1.+(v-open)/(2.-mid-open);
      line=max(line,smoothstep(.6,.95,mood.x)*(1.-smoothstep(.86,1.02,abs(d.x)))*(1.-smoothstep(.06,.13,abs(v)-.05*(1.-d.x*d.x))));
      vec2 e=vec2(d.x,s);e-=gaze*(1.-smoothstep(.55,1.02,length(e)));return eye+e*eyeSize;
    }
    vec2 smile(vec2 q){
      vec2 d=(q-lip)/vec2(104.,77.);float side=1.-smoothstep(.62,1.12,abs(d.x)),open=mix(1.,mood.z,side),t=d.y+.21*d.x*d.x;
      if(side<=0.||t<0.||t>1.66)return q;
      return vec2(q.x,q.y+77.*((t<open?t/open:1.+(t-open)*.66/(1.66-open))-t));
    }
    vec3 face(vec2 at){
      vec2 q=vec2(at.x*2048.,(1.-at.y)*1024.);float line=0.;
      if(q.y<640.&&q.x<1728.){q=smile(lid(lid(q,eyes.xy,line),eyes.zw,line));at=vec2(q.x/2048.,1.-q.y/1024.);}
      return mix(texture2D(sheet,at).rgb,lash,line);
    }`;
  const bending='attribute vec4 bone;uniform mat4 bones[25];',bent='mat4 joint=bones[int(bone.x+.5)]*bone.z+bones[int(bone.y+.5)]*bone.w;';
  const placed=`#ifdef USE_INSTANCING
      vec4 w=instanceMatrix*vec4(p,1.);n=mat3(instanceMatrix)*n;
      #else
      vec4 w=vec4(p,1.);
      #endif`;
  // kind: 'piece' for everything modelled, 'skin' for painted heroes, 'fur' for Bobbie. fade: how much shows, for things that come and go.
  function clay({kind='piece',shine=.45,rim=.32,glow=0,rig={},haze=1,dye=''}={}){
    const skin=kind==='skin',fur=kind==='fur';if(dye)rig={...rig,tone:{value:W.hex(dye)}};
    const m=W.paint(`attribute vec4 paint;attribute float own;varying vec3 vN,vW,vC;varying float vO;${skin?blowing+'varying vec2 vAt;':''}${fur?bending:''}
      #ifdef USE_INSTANCING
      attribute vec4 dye;
      #endif
      ${dye?'uniform vec3 tone;':''}
      void main(){
        vec3 p=position,n=normal;${skin?'p+=blown(p,uv);vAt=uv;':''}${fur?bent+'p=(joint*vec4(p,1.)).xyz;n=mat3(joint)*n;':''}
        ${placed}
        vC=pow(paint.rgb,vec3(2.2));vO=own;
        #ifdef USE_INSTANCING
        float grey=dot(vC,vec3(.3,.59,.11));vC=mix(vC,min(vec3(1.),dye.rgb*pow(max(grey,.001)/.42,.8)),step(.25,own)*step(own,.75)*dye.a);
        #endif
        ${dye?'float gray=dot(vC,vec3(.3,.59,.11));vC=mix(vC,min(vec3(1.),tone*pow(max(gray,.001)/.42,.8)),step(.25,own)*step(own,.75));':''}
        vN=mat3(modelMatrix)*n;vW=(modelMatrix*w).xyz;gl_Position=projectionMatrix*modelViewMatrix*w;
      }`,W.light+(skin?alive+'varying vec2 vAt;':'')+`varying vec3 vN,vW,vC;varying float vO;uniform float lamp;
      void main(){
        vec3 to=cameraPosition-vW;float d=length(to),burn=step(.75,vO);vec3 eye=to/d,n=normalize(vN),c=vC${skin?'*face(vAt)':''};
        vec3 o=lit(c,n,eye,1.,${shine.toFixed(2)},${rim.toFixed(2)},max(${glow.toFixed(2)},burn*(.4+.6*lamp)));
        ${skin?'o=mix(o,c*(mix(below,above,.5)+beam*.55),.45);':''}
        gl_FragColor=vec4(${haze?'away(o,d)':'o'},1.);`,{...rig,...(skin?{sheet:{value:made.sheet}}:{})});
    return m;
  }
  function ink(kind='piece',rig={},color){
    return W.paint(`uniform vec2 view;uniform float line,fog;varying float vD;${kind==='skin'?blowing:kind==='fur'?bending:''}
      void main(){
        vec3 p=position,n=normal;${kind==='skin'?'p+=blown(p,uv);':kind==='fur'?bent+'p=(joint*vec4(p,1.)).xyz;n=mat3(joint)*n;':''}
        ${placed}
        vec4 e=modelViewMatrix*w,c=projectionMatrix*e;n=normalize(normalMatrix*n);vD=exp(e.z*fog);
        c.xy+=normalize((projectionMatrix*vec4(n,0.)).xy+1e-5)*line*2./view*c.w*min(1.,60./c.w);gl_Position=c;
      }`,'uniform vec3 dark,haze;varying float vD;void main(){gl_FragColor=vec4(mix(haze,dark,vD),1.);',{...rig,...(color?{dark:{value:W.hex(color)}}:{})},{side:THREE.BackSide});
  }
  function open(){
    if(made?.gl===W.gl)return made;
    made={gl:W.gl,heroes:[]};
    const im=new Image(),t=made.sheet=new THREE.Texture(im);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=W.gl.sharp;W.gl.ready.push(new Promise(done=>{im.onload=()=>{t.needsUpdate=true;done()};im.onerror=done;im.src=BlockModels.paint}));
    made.paint=clay();made.ink=ink();made.bright=clay({glow:.55,shine:.6,rim:.5});for(const m of [made.paint,made.ink,made.bright])m.userData.keep=true;return made;
  }
  // A model with its contour. Shared shapes and paint stay when the scene goes.
  function solid(name,paint=made.paint,line=made.ink){const g=shape(name),o=new THREE.Group();o.add(new THREE.Mesh(g,paint),new THREE.Mesh(g.userData.edge,line));return o}

  /* ---- Many of the same ---------------------------------------------------------------------------- */
  class Crowd{
    constructor(name,size,{paint=made.paint,line=made.ink,bare=false,order=0}={}){
      this.name=name;      const base=shape(name),g=new THREE.BufferGeometry();for(const k in base.attributes)g.setAttribute(k,base.attributes[k]);g.setIndex(base.index);g.userData.base=base;
      this.dye=Object.assign(new THREE.BufferAttribute(new Float32Array(4*size),4),{isInstancedBufferAttribute:true,meshPerAttribute:1});
      g.setAttribute('dye',this.dye);this.mesh=new THREE.InstancedMesh(g,paint,size);this.edge=new THREE.InstancedMesh(base.userData.edge,line,size);this.edge.instanceMatrix=this.mesh.instanceMatrix;this.n=0;this.size=size;this.bare=bare;
      for(const o of [this.mesh,this.edge]){o.frustumCulled=false;o.renderOrder=order;o.count=0;W.scene.add(o)}
      this.mesh.instanceMatrix.usage=THREE.DynamicDrawUsage;
    }
    add(m,dye){if(this.n>=this.size)return;m.toArray(this.mesh.instanceMatrix.array,16*this.n);if(dye)this.dye.array.set([dye.r,dye.g,dye.b,1],4*this.n);else this.dye.array[4*this.n+3]=0;this.n++}
    flush(){this.mesh.count=this.edge.count=this.n;this.mesh.visible=this.n>0;this.edge.visible=this.n>0&&!this.bare;this.mesh.instanceMatrix.needsUpdate=this.dye.needsUpdate=this.n>0;this.n=0}
  }

  /* ---- The heroes ------------------------------------------------------------------------------------- */
  const SIZE=1.82,E=()=>new THREE.Euler(),M=()=>new THREE.Matrix4();
  const hand={e:null,q:null,p:null,s:null,m:null};
  function joint(out,from,x,f,u,tilt=0,yaw=0,roll=0,k=1){
    hand.e??=E();hand.q??=new THREE.Quaternion();hand.p??=W.V();hand.s??=W.V();hand.m??=M();
    hand.e.set(tilt,yaw,roll,'YXZ');hand.q.setFromEuler(hand.e);hand.m.compose(hand.p.set(x,u,-f),hand.q,hand.s.set(k,k,k));return out.multiplyMatrices(from,hand.m);
  }
  function dials(id){
    const f=faces[id];return {eyes:{value:f.eyes},eyeSize:{value:new THREE.Vector2(...f.size)},lip:{value:new THREE.Vector2(...f.lip)},lash:{value:W.hex(f.lash)},mood:{value:[0,0,1,0]},gaze:{value:new THREE.Vector2()},blow:{value:W.V()}};
  }
  // Glass that shows its edge and a few reflections, for the helmet and the dome of the ufo.
  const bubble=()=>W.paint('varying vec3 vN,vW;void main(){vN=mat3(modelMatrix)*normal;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    `varying vec3 vN,vW;uniform vec3 sun;uniform float time;void main(){vec3 n=normalize(vN),e=normalize(cameraPosition-vW);float f=1.-max(0.,dot(n,e)),s=smoothstep(.93,.97,dot(n,normalize(e+vec3(-.45,.75,.1)))),t=smoothstep(.975,.99,dot(n,normalize(e+vec3(.62,-.30,0.))));
      vec3 c=mix(vec3(.62,.90,1.),.5+.5*cos(6.3*(vec3(0.,.33,.67)+f*1.2+n.y*.5)),.22);gl_FragColor=vec4(mix(c,vec3(1.),max(s,t)),min(1.,.06+.80*f*f*f+s*.75+t*.4));`,{},{transparent:true,depthWrite:false});
  function hero(id){
    if(made.heroes[id])return made.heroes[id];
    const root=new THREE.Group(),body=new THREE.Group(),ring=solid('ring'+id),rig=dials(id),v={id,root,ring,rig,t:random()*9,blink:1+random()*2,joy:0,fly:0,lean:0,tuck:0,parts:{},J:Array.from({length:6},M),head:M(),look:[0,0],flap:0,bounce:0,speed:0};
    root.add(body,ring);root.matrixAutoUpdate=false;const add=(key,name,paint,line)=>{const o=solid(name,paint,line);o.matrixAutoUpdate=false;o.traverse(q=>{q.frustumCulled=false});body.add(o);return v.parts[key]=o};
    ring.traverse(q=>{q.frustumCulled=false});
    if(id<2){
      const skin=clay({kind:'skin',rig,rim:.22,shine:.06}),line=ink('skin',rig);add('body','lijf'+id,skin,line);add('head','kop'+id,skin,line);
      for(const s of 'LR')for(const [part,name] of [['leg','been'],['arm','arm']])for(const k of 'ab')add(part+s+k,name+id+k,skin,line);
    }else{
      const rigged=v.dog=BlockDog.make(BlockModels.bones),bones={bones:{value:rigged.world}},skin=clay({kind:'skin',rig,rim:.16,shine:.10}),line=ink('skin',rig);
      add('body','bobbie',clay({kind:'fur',rig:bones,rim:.30,shine:.10}),ink('fur',bones));add('head','snuit',skin,line);add('jaw','kaak',skin,line);
      const k=BlockDog.head.size;v.seat=M().makeTranslation(...BlockDog.head.at).multiply(M().makeScale(k,k,k));v.mouth=M().makeTranslation(...BlockDog.head.jaw);
    }
    if(id<2)add('pack','rugzak');add('collar','kraag');
    const glass=v.glass=new THREE.Mesh(new THREE.SphereGeometry(1,32,22),bubble());glass.matrixAutoUpdate=false;glass.frustumCulled=false;glass.renderOrder=6;body.add(glass);
    for(const o of [root])o.traverse(q=>{if(q.geometry)q.geometry.userData.keep=true;if(q.material)q.material.userData.keep=true});
    return made.heroes[id]=v;
  }
  const X=[0,0,0].map(()=>null);
  /* s: p place, n up, f ahead, steer -1..1, tuck and joy 0..1, fly in the air, spin around, speed, look [sideways, up], helmet 0..1, bump, wave, wet */
  function pose(v,s,dt){
    const {root,rig,parts,J,id}=v,toward=(key,to,w)=>v[key]+=(to-v[key])*(1-exp(-dt*w));v.t+=dt;const t=v.t;
    toward('lean',s.steer||0,9);toward('tuck',s.tuck||0,8);toward('joy',s.joy||0,9);toward('fly',s.fly||0,7);toward('speed',s.speed||0,4);v.look[0]+=((s.look?.[0]||0)-v.look[0])*(1-exp(-dt*6));v.look[1]+=((s.look?.[1]||0)-v.look[1])*(1-exp(-dt*6));
    const fast=lim(v.speed/34),rattle=(s.slide||0)*fast*(sin(t*41)*.012+sin(t*67)*.008),{lean,tuck,joy,fly}=v;
    const [z,y,x]=[X[0]??=W.V(),X[1]??=W.V(),X[2]??=W.V()];y.set(...s.n).normalize();z.set(...s.f).multiplyScalar(-1);x.crossVectors(y,z).normalize();z.crossVectors(x,y);
    root.matrix.makeBasis(x,y,z).setPosition(s.p[0],s.p[1],s.p[2]);
    joint(root.matrix,J[0].copy(root.matrix),0,0,rattle*SIZE,(s.tilt||0)+fly*.05,(s.spin||0),-lean*.30+(s.roll||0),SIZE);root.matrixWorldNeedsUpdate=true;
    // The ring squashes when it lands.
    const q=1-(s.bump||0)*.34;v.ring.scale.set(1+(1-q)*.35,q,1+(1-q)*.35);v.ring.rotation.set(0,lean*.10,0);
    const base=J[0].identity(),put=(key,m)=>{parts[key].matrix.copy(m);parts[key].matrixWorldNeedsUpdate=true};
    if(id<2)kid(v,s,base,put,t,fast);else hound(v,s,base,put,dt,fast);
    // The glass helmet of space travellers. It pops when there is air to breathe.
    const h=s.helmet??0,g=v.glass;g.visible=h>.02;parts.collar.visible=h>.5;if(parts.pack)parts.pack.visible=true;
    if(g.visible){const r=(id<2?.405:.50)*(h>1?1+(h-1)*.8:h);joint(g.matrix,v.head,0,id<2?.01:.18,id<2?.235:.30,0,0,0,r);g.matrixWorldNeedsUpdate=true;id<2?joint(parts.collar.matrix,v.head,0,.012,-.02,0,0,0,1.12):joint(parts.collar.matrix,v.head,0,-.20,.04,-.62,0,0,1.18);parts.collar.matrixWorldNeedsUpdate=true}
    face(v,s,dt);
  }
  function kid(v,s,base,put,t,fast){
    const {J,rig,id,lean,tuck,joy,fly}=v,low=-.20,sway=sin(t*2.2)*.02;
    const back=joint(J[1],base,0,-.06,low,.34-tuck*.62-joy*.10+sway,-lean*.18,lean*.16);put('body',joint(J[2],back,0,0,.0,0));
    for(const [side,q] of [['L',-1],['R',1]]){
      const kick=fly*sin(t*12+q)*.22+sin(t*2.4+q)*.03,hip=1.62-tuck*.10+kick+joy*.10,knee=-.22-tuck*.45-max(0,-kick)*.8;
      const top=joint(J[3],base,q*.095,-.05,low+.50,hip,0,q*(.24+fly*.10));put('leg'+side+'a',top);put('leg'+side+'b',joint(J[4],top,0,0,-.23,knee));
      // Hands on the ring, forward around the neck of the unicorn, or up in the air.
      const wave=s.wave&&q>0?1:0,up=max(joy,wave);let lift=mix(.30,1.18,tuck)+lean*q*.10,out=mix(.86,.10,tuck),bend=mix(.42,.42,tuck);
      lift=mix(lift,2.62+.16*sin(t*11+q*1.4),up);out=mix(out,wave?.45+.35*sin(t*10):.42,up);bend=mix(bend,.22,up);
      const arm=joint(J[3],J[2],q*.175,0,.985,lift,0,q*out);put('arm'+side+'a',arm);put('arm'+side+'b',joint(J[4],arm,0,0,-.18,bend));
    }
    const head=joint(v.head,J[2],0,.012,1.105,-.20+tuck*.40-joy*.10+v.look[1]*.7+.02*sin(t*3.1),v.look[0]*.85+lean*-.28,v.look[0]*.05+lean*.10);put('head',head);joint(v.parts.pack.matrix,J[2],0,-.105,.985,0);v.parts.pack.matrixWorldNeedsUpdate=true;
    const wind=.25+fast+fly*.3,b=(s.helmet??0)>.5?.25:1;rig.blow.value.set(.02*sin(t*2.3)+lean*.05,(id?.03:.09)*wind*b+fly*.05*b,(id?.07:.24)*wind*b);
  }
  const E1=[];
  function hound(v,s,base,put,dt,fast){
    const {dog,J,lean,tuck,joy,fly,t}=v;
    dog.pose(dt,{speed:0,turn:lean*.6,sit:true,happy:joy>.4||s.wave,bark:s.bark||0,look:[-v.look[0],v.look[1]+.05-tuck*.3]});
    // His ears stream behind him.
    const w=dog.world,at=dog.at,wind=min(1.1,fast*1.05+fly*.35)*((s.helmet??0)>.5?.35:1);
    for(const [side,q] of [['L',-1],['R',1]]){
      const p=BlockModels.bones[at['ear1'+side]],turn=E1[0]??=M(),shift=E1[1]??=M(),e=E1[2]??=E(),m=E1[3]??=M(),a=E1[4]??=W.V();
      m.fromArray(w,16*at['ear1'+side]);a.set(p[2],p[3],p[4]).applyMatrix4(m);e.set(-wind*(1.05+.18*sin(t*17+q)),0,q*wind*(.42+.22*sin(t*13+q*2)),'YXZ');turn.makeRotationFromEuler(e);
      shift.makeTranslation(a.x,a.y,a.z).multiply(turn).multiply(m.makeTranslation(-a.x,-a.y,-a.z));
      for(const k of ['ear1','ear2','ear3']){const i=16*at[k+side];m.fromArray(w,i).premultiply(shift).toArray(w,i)}
    }
    const seat=joint(J[1],base,0,-.10,.34+.03*abs(sin(t*9))*joy,.10-tuck*.34,-lean*.2,lean*.14,.92);put('body',seat);
    const head=v.head.fromArray(w,16*at.head).multiply(v.seat).premultiply(seat);put('head',head);
    put('jaw',J[3].copy(head).multiply(v.mouth).multiply(J[4].makeRotationX(-max(dog.jaw,joy*.30+fly*.25))));
  }
  function face(v,s,dt){
    const {rig,t,id}=v;v.blink-=dt;if(v.blink<-.16)v.blink=1.3+random()*2.6;
    const wink=v.blink<0?sin(min(1,-v.blink/.16)*PI):0,glad=v.joy>.5&&sin(t*2.1)>-.2?1:0,m=rig.mood.value;v.glad=(v.glad||0)+(glad-(v.glad||0))*min(1,dt*14);
    m[0]=max(wink,v.glad,s.shut||0);m[1]=max(v.glad,0);m[2]+=(((v.joy>.4||v.fly>.5)?1.24+.08*sin(t*9):.95+.10*sin(t*1.7))-m[2])*min(1,dt*10);
    rig.gaze.value.set(lim(-v.look[0]*.35+v.lean*.16+.07*sin(t*.7),-.34,.34),lim(v.look[1]*.4,-.22,.22));if(id===2)m[1]*=.8;
  }

  /* ---- The green friend in his ufo ------------------------------------------------------------------------ */
  function ufo(){
    if(made.ufo)return made.ufo;
    const root=new THREE.Group(),dish=solid('ufo'),man=solid('alien'),arms=[1,-1].map(q=>{const o=solid('alienarm');o.position.set(q*.24,1.06,0);o.rotation.order='YXZ';o.scale.x=q;return o}),dome=new THREE.Mesh(new THREE.SphereGeometry(1.02,32,14,0,TAU,0,PI*.52),bubble());
    dome.position.y=.56;dome.scale.y=1.42;dome.renderOrder=5;man.position.y=.56;root.add(dish,man,...arms,dome);root.rotation.order='YXZ';
    const beam=new THREE.Mesh(new THREE.BufferGeometry(),W.paint('varying vec2 at;void main(){at=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}','varying vec2 at;uniform float time,power;void main(){float a=(1.-at.y*.6)*(.17+.16*smoothstep(.55,1.,fract(at.y*4.+time*1.6))+.05*sin(at.x*50.+time*3.));gl_FragColor=vec4(vec3(.36,1.,.40)*a*power,1.);',{power:{value:1}},{transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}));
    const n=36,P=[],U=[],I=[];for(let i=0;i<=n;i++){const a=i/n*TAU;for(const y of [0,1]){const r=mix(.55,1.75,y);P.push(sin(a)*r,-y,cos(a)*r);U.push(i/n,y)}if(i<n){const k=2*i;I.push(k,k+1,k+2,k+1,k+3,k+2)}}
    beam.geometry.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));beam.geometry.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(U),2));beam.geometry.setIndex(I);beam.position.y=-.4;beam.frustumCulled=false;beam.renderOrder=4;root.add(beam);
    root.traverse(q=>{if(q.geometry)q.geometry.userData.keep=true;if(q.material)q.material.userData.keep=true;q.frustumCulled=false});
    return made.ufo={root,dish,man,arms,beam,t:0};
  }
  // where the saucer hangs, how long its light is (0 for none) and which way the friend looks.
  function fly(u,p,light,turn,dt,size=1.5){
    u.t+=dt;const t=u.t;u.root.position.set(p[0],p[1]+sin(t*2.1)*.12,p[2]);u.root.rotation.set(sin(t*1.7)*.06,turn,cos(t*1.3)*.07);u.root.scale.setScalar(size);u.dish.rotation.y=t*1.5;
    u.man.rotation.set(0,sin(t*1.1)*.2,sin(t*2.6)*.05);u.arms.forEach((o,k)=>{o.rotation.z=(k?-1:1)*(k?.15+.1*sin(t*3):.35+.45*sin(t*8));o.position.y=1.06});
    u.beam.visible=light>.1;u.beam.scale.set(1,light/size,1);u.beam.material.uniforms.power.value=min(1,light);
  }
  return {open,shape,solid,clay,ink,bubble,Crowd,hero,pose,ufo,fly,joint,SIZE,get made(){return made}};
})();
