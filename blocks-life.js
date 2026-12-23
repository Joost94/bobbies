'use strict';
// Bobbies Blokkenwereld, part 5: who lives there. The animals, the three heroes and how they find their way over the blocks.
const BlockLife=(()=>{
  const {N,H,TOP,cube,at,spot,inside,compass}=BlockWorld,{clamp,mix,smooth}=BlockScene;
  const TAU=Math.PI*2,ease=(dt,speed)=>1-Math.exp(-dt*speed);
  let world=null,hand=null;

  /* ---- The animals ------------------------------------------------------------------------ */
  // Places are [sideways, forwards, up] from the point where the animal stands. legs: x, front and back, height of the hip, width.
  // eyes: place on the head, size and how far they look outwards.
  const species={
    langnek:{size:1.5,label:'Langnek',long:1,speed:.55,step:4.2,color:'#3fb2e2',body:'langnek',head:['langnekkop',0,.46,.90],eyes:[.128,.255,1.055,.036,.95],legs:[.17,.24,-.34,.50,.33],high:2.1,voice:[110,.5]},
    trike:{size:1.35,label:'Triceratops',long:1,speed:.7,step:6,color:'#ff9a3c',body:'trike',head:['trikekop',0,.42,.55],eyes:[.170,.235,.062,.046,.95],legs:[.185,.20,-.34,.30,.38],high:1.05,voice:[165,.35]},
    rex:{size:1.45,label:'T-rex',long:1,speed:.95,step:7,color:'#58c04a',body:'rex',head:['rexkop',0,.20,1.05],eyes:[.128,.190,.262,.050,.42],legs:[.155,.02,null,.46,.46],high:1.45,voice:[130,.45]},
    stego:{size:1.3,label:'Stegosaurus',long:1,speed:.6,step:5.4,color:'#9a78f0',body:'stego',head:['stegokop',0,.54,.38],eyes:[.098,.200,.058,.031,.85],legs:[.155,.20,-.26,.33,.33],high:1.05,voice:[196,.35]},
    konijn:{size:1.4,label:'Konijn',speed:1.15,hop:.26,step:7.5,color:'#f6dfc6',body:'konijn',head:['konijnkop',0,.09,.255],eyes:[.087,.080,.095,.026,.75],feet:[[.072,.02,.075],[.040,.13,.045]],high:.62,voice:[660,.12]},
    eekhoorn:{size:1.4,label:'Eekhoorn',speed:1.3,hop:.16,step:9,color:'#d2601e',body:'eekhoorn',head:['eekhoornkop',0,.02,.305],eyes:[.084,.066,.076,.023,.70],tail:['eekhoornstaart',0,-.075,.075],feet:[[.055,.05,.075]],high:.55,voice:[784,.1]},
    slak:{size:1.25,label:'Slak',speed:.16,step:2.2,body:'slak',high:.6,voice:[330,.3]},
    beestje:{label:'Lieveheersbeestje',speed:.45,step:14,body:'beestje',size:1.7,eyes:[.040,.200,.112,.022,.25],wings:true,flies:true,high:.3,voice:[880,.08]},
    eend:{label:'Eend',speed:.55,step:9,color:'#ff8a24',body:'eend',size:1.55,head:['eendkop',0,.115,.235],eyes:[.076,.072,.095,.020,.70],feet:[[.055,.0,.062]],swims:true,high:.5,voice:[520,.14]},
    kikker:{label:'Kikker',speed:1.2,hop:.42,step:4.6,body:'kikker',size:1.6,eyes:[.064,.100,.222,.031,.35],frog:true,swims:true,high:.4,voice:[240,.14]},
    egel:{label:'Egel',speed:.4,step:10,color:'#d9a878',body:'egel',size:1.6,eyes:[.047,.172,.138,.019,.55],feet:[[.055,.07,.05],[.055,-.08,.05]],high:.42,voice:[587,.1]},
    eenhoorn:{size:1.3,label:'Sterre',long:1,speed:.95,step:6.5,color:'#f1ecff',body:'eenhoorn',head:['eenhoornkop',0,.29,.86],eyes:[.100,.165,.300,.034,.85],legs:[.105,.19,-.29,.50,.23],tail:['eenhoornstaart',0,-.42,.74],high:1.45,voice:[784,.3]},
    // Not in the tray: he comes to life when somebody stacks three blocks of snow.
    sneeuwpop:{size:1.35,label:'Sneeuwpop',speed:.75,hop:.20,step:6.5,color:'#ffffff',body:'sneeuwpop',head:['sneeuwkop',0,0,1.10],eyes:[.085,.206,.262,.036,.42],stiff:true,high:1.72,voice:[440,.2]}
  };
  const order=['langnek','trike','rex','stego','konijn','eekhoorn','slak','beestje','eend','kikker','egel','eenhoorn'];

  /* ---- Drawing an animal ------------------------------------------------------------------- */
  // hand.base holds where the animal is; every part is placed from there.
  function base(x,y,z,yaw,size,tilt=0,roll=0,sx=1,sy=1,sz=1){
    hand.bent.set(tilt,yaw,roll,'YXZ');hand.q.setFromEuler(hand.bent);hand.base.compose(hand.p.set(x,y,z),hand.q,hand.s.set(size*sx,size*sy,size*sz));
  }
  const still={cast:false},bare={cast:false,bare:true};
  function add(name,x,f,u,{tilt=0,yaw=0,roll=0,size=1,sx=1,sy=1,sz=1}={},dye=0,lamp=0,from=hand.base,keep,how=still){
    hand.bent.set(tilt,yaw,roll,'YXZ');hand.q.setFromEuler(hand.bent);hand.part.compose(hand.p.set(x,u,-f),hand.q,hand.s.set(size*sx,size*sy,size*sz));hand.m.multiplyMatrices(from,hand.part);
    if(keep)keep.copy(hand.m);
    if(name)BlockScene.crowd(name,how).add(hand.m,dye,lamp);
  }
  const dyes={};
  const dye=c=>c?dyes[c]||(dyes[c]=(q=>[q.r,q.g,q.b,1])(BlockScene.hex(c))):0;
  function pose(b,now,lamp){
    const s=species[b.kind],size=(s.size||1)*(b.size||1)*b.pop,f=b.phase,go=b.go,sleep=b.sleep,happy=b.joy>0?Math.abs(Math.sin(now*9)):0;
    const swing=Math.sin(f),beat=Math.sin(2*f),breath=1+.018*Math.sin(now*2.4+b.seed*9)*(1+sleep),low=sleep*.8;
    const lid=sleep>.5||b.blink>0?.10:1,coat=b.tint?dye(BlockWorld.paints[b.tint]):0,d=coat||dye(s.color);
    let up=b.air+happy*.16*(s.long?1:.6),tilt=b.tilt||0;
    const hip=s.legs?s.legs[3]*(1-low*.62):0,drop=s.legs?s.legs[3]*low*.62:0;
    if(s.hop)tilt+=clamp(-(b.rise||0)*.12,-.4,.4);
    base(b.x,b.y+up+(s.legs?go*Math.abs(beat)*.025:0),b.z,b.yaw,size,tilt,s.legs?go*swing*.03:0,1/Math.sqrt(breath),breath,1);
    const squash=s.body==='slak'?1+.10*go*Math.sin(f*2):1;
    add(s.body,0,0,-drop,{sz:squash,sy:1/Math.sqrt(squash),tilt:s.legs&&s.legs[2]===null?go*swing*.04:0},coat,lamp);
    let from=hand.base;
    if(s.head){
      const nod=b.nod*.55+go*beat*.05-sleep*(s.long?.55:.35)+.04*Math.sin(now*1.3+b.seed*7);
      add(s.head[0],s.head[1],s.head[2],s.head[3]-drop,{tilt:nod,yaw:b.look*(1-sleep)+(s.body==='langnek'?.10*Math.sin(now*.8+b.seed*5):0),roll:.05*Math.sin(now*.9+b.seed)+b.cock*.3},coat,lamp,hand.base,hand.head);from=hand.head;
    }
    if(s.eyes){const [x,y,z,r,out]=s.eyes;for(const q of [-1,1])add('oog',x*q,y,z-(s.head?0:drop),{yaw:-q*out,size:r,sy:lid},0,lamp,from)}
    if(s.legs){
      const [x,front,back,h,w]=s.legs,spread=low*.5;
      for(const q of [-1,1]){
        const a=q>0?swing:-swing;
        add('poot',x*q*(1+spread*.5),front+spread*.12,hip,{tilt:a*.5*go+spread*.9,size:1,sx:w,sz:w,sy:h*(1-low*.45)},d,lamp);
        if(back!==null)add('poot',x*q*(1+spread*.5),back-spread*.05,hip,{tilt:-a*.5*go+spread*.7,sx:w,sz:w,sy:h*(1-low*.45)},d,lamp);
      }
    }
    if(s.feet)s.feet.forEach(([x,y,r],k)=>{for(const q of [-1,1]){const a=s.hop?0:q*(k?-1:1)*swing*go;add('voet',x*q,y+a*r*.8,.018+Math.max(0,a)*r*.4,{size:r},d,lamp)}});
    if(s.tail)add(s.tail[0],s.tail[1],s.tail[2],s.tail[3]-drop,{yaw:Math.sin(now*(b.joy>0?11:2.6)+b.seed*4)*(b.joy>0?.5:.18),tilt:-sleep*.4+go*.1},coat,lamp);
    if(s.wings){const open=b.fly;for(const [name,q] of [['schild',1],['schildL',-1]])add(name,0,.14,.055,{yaw:-q*open*.95,tilt:open*.55,roll:q*open*.25},coat,lamp);
      if(open>.05)for(const q of [0,1])add('vleugel',0,.04,.14,{roll:(q?Math.PI:0)+(q?-1:1)*(.3+Math.sin(now*60)*.7),sx:.9,sy:.9,sz:.9*open},0,lamp)}
    if(s.frog)for(const [name,q] of [['kikkerpoot',1],['kikkerpootL',-1]])add(name,0,-.02-b.stretch*.10,b.stretch*-.02,{tilt:b.stretch*1.1},coat,lamp);
  }
  // A round shadow on the block below, because the sun only draws the shadows of things that stand still.
  function shadow(x,y,z,r){BlockScene.shadow(x,y,z,r)}

  function animal(kind,x,y,z,more={}){
    return {kind,x,y,z,yaw:Math.random()*TAU,phase:Math.random()*6,seed:Math.random(),go:0,look:0,nod:0,cock:0,sleep:0,joy:0,blink:0,air:0,rise:0,fly:0,stretch:0,pop:1,size:1,tint:0,wait:Math.random()*2,...more};
  }
  /* ---- Arwen and River --------------------------------------------------------------------- */
  // A hero is a small tree of parts: hips, legs with knees, arms with elbows and a head that looks around.
  const heads=[],blank=()=>({x:0,y:0,z:0,yaw:0,phase:0,seed:Math.random(),go:0,run:0,look:0,nod:0,air:0,rise:0,sit:0,joy:0,arms:[0,0],act:null,actAt:0,blink:0,sleep:0,pop:1,size:1});
  function dress(id){
    if(heads[id])return heads[id];
    const rig=BlockMesh.dials(id),sheet=hand.sheet,o={paint:BlockMesh.clay({mode:'skin',map:sheet,vertexColors:true,rig,rim:.22,shine:.06}),ink:BlockMesh.ink('skin',rig),cast:false,size:4};
    return heads[id]={rig,o};
  }
  const joint=(m,from,x,f,u,tilt=0,yaw=0,roll=0)=>{hand.bent.set(tilt,yaw,roll,'YXZ');hand.q.setFromEuler(hand.bent);hand.part.compose(hand.p.set(x,u,-f),hand.q,hand.s.set(1,1,1));return m.multiplyMatrices(from,hand.part)};
  // go and run: how much he walks or runs. fly: in the air. low: sits, seat: on a chair. up: climbs. ride: goes down a slide.
  function kid(b,id,now,lamp){
    const {rig,o}=dress(id),put=(name,m)=>BlockScene.crowd(name,o,'hero-'+name).add(m,0,lamp),J=hand.joints;
    const {phase:f,go,run}=b,s=Math.sin(f),c=Math.cos(f),fly=b.fly||0,ride=b.ride||0,up=b.up||0,low=Math.max(b.low||0,ride),step=go*(1-up)*(1-fly),joy=b.joy>0?Math.abs(Math.sin(now*8)):0,breath=Math.sin(now*2.2+b.seed*9);
    base(b.x,b.y+(ride<.5?joy*.14*(1-low):0)+step*Math.abs(c)*(.02+.035*run)-low*.36,b.z,b.yaw,(b.size||1)*b.pop,-step*run*.10+ride*.42-low*.02+fly*clamp(b.vy*.02,-.12,.12),step*s*.03);
    const body=joint(J[0],hand.base,0,0,0,-run*step*.10-ride*.12,step*s*.10,0);put('lijf'+id,body);
    // Legs: swing from the hip, the knee bends while the leg comes forwards.
    for(const q of [-1,1]){
      const a=q*s,lift=Math.max(0,q*c),hip=mix(step*a*(.55+.45*run),1.45,low)+fly*(q>0?.75:-.35)+up*(.75+.65*a),knee=-mix(step*lift*(.55+1.0*run)+step*Math.max(0,-a)*run*.7,b.seat?1.35:.10,low)-fly*(q>0?1.0:.5)-up*(1.1+.5*a);
      const top=joint(J[1],hand.base,q*.085,0,.50,hip,0,q*(.02+.10*low));put(`been${id}a`,top);put(`been${id}b`,joint(J[2],top,0,0,-.23,knee));
    }
    // Arms: they swing against the legs, or do what the hero is busy with.
    const act=b.act,wide=Math.max(fly*(b.vy<-3||b.joy>0?1:.45),ride);
    for(const q of [-1,1]){
      let lift=-step*q*s*(.55+.5*run)+.04*breath,out=.13+.03*breath,bend=.25+step*(.35+1.0*run);
      lift=mix(mix(lift,.55,low),2.25,wide);out=mix(out,.70,wide);bend=mix(mix(bend,.5,low),.3,wide);
      if(up>.02){lift=mix(lift,2.3-.55*q*s,up);out=mix(out,.12,up);bend=mix(bend,.7+.4*q*s,up)}
      if(b.joy>0&&ride<.5&&!act){lift=2.75+.25*Math.sin(now*13+q);out=.35;bend=.35}
      if(act==='wave'&&q>0){lift=2.7;out=.35;bend=.5+.45*Math.sin(now*11)}
      if(act==='paint'&&q>0){lift=1.45+.45*Math.sin(now*9);out=.15+.35*Math.cos(now*9);bend=.35}
      if(act==='reach'||act==='build'){lift=1.3+.25*Math.sin(now*7+(act==='build'?q*1.5:0));out=.05;bend=.45}
      if(act==='photo'){lift=1.55;out=-.30;bend=1.25}
      const arm=joint(J[1],body,q*.175,0,.985,lift,0,q*out);put(`arm${id}a`,arm);const hold=joint(J[2],arm,0,0,-.18,bend);put(`arm${id}b`,hold);
      if(act==='paint'&&q>0)BlockScene.crowd('kwast',{cast:false}).add(joint(J[3],hold,0,.045,-.20,-1.2),b.dye||0,lamp);
    }
    const nod=b.nod+run*step*.12+fly*.10-ride*.25+.03*Math.sin(now*1.1+b.seed*5),look=clamp(b.look,-1.1,1.1);
    put('kop'+id,joint(J[1],body,0,.012,1.105,nod-(b.joy>0?.12:0),look*.8,look*.06+.03*Math.sin(now*.9+b.seed*3)));
    // The face: blinking, looking and laughing.
    const closed=Math.max(b.sleep,b.blink>0?Math.sin(clamp(b.blink/.16,0,1)*Math.PI):0),laugh=b.joy>0||fly>.5||ride>.5?1:0;
    rig.mood.value[0]=closed;rig.mood.value[1]=b.sleep>.5?0:laugh*.6;rig.mood.value[2]=mix(rig.mood.value[2],b.sleep>.5?.25:laugh?1.05:.72+.12*Math.sin(now*.7+b.seed*9),.2);
    rig.gaze.value.set(clamp(-look*.35+.10*Math.sin(now*.6+b.seed*4),-.34,.34),clamp(b.nod*.4,-.25,.25));
    const wind=Math.max(go*run,ride);rig.blow.value.set(.03*Math.sin(now*1.7),id?.02*wind+fly*.08:.05*wind+fly*.18,id?.02+go*.03+.06*wind:.05+go*.08+.22*wind);
  }

  /* ---- Bobbie ------------------------------------------------------------------------------ */
  // One soft mesh that bends around 25 bones, with the painted head of the other games on its neck.
  const DOG=.74;let dog=null;
  function kennel(){
    const rig=BlockDog.make(BlockModels.bones),face=BlockMesh.dials(2),bones={bones:{value:rig.world}},k=BlockDog.head.size,M=()=>new THREE.Matrix4();
    const fur={paint:BlockMesh.clay({mode:'fur',vertexColors:true,rig:bones,rim:.30,shine:.10}),ink:BlockMesh.ink('fur',bones),cast:false,size:1},skin={paint:BlockMesh.clay({mode:'skin',map:hand.sheet,vertexColors:true,rig:face,rim:.16,shine:.10}),ink:BlockMesh.ink('skin',face),cast:false,size:1};
    face.lip.value.set(-999,-999);
    return dog={rig,face,fur,skin,seat:M().makeTranslation(...BlockDog.head.at).multiply(M().makeScale(k,k,k)),bone:M(),head:M(),jaw:M(),turn:M(),mouth:M().makeTranslation(...BlockDog.head.jaw)};
  }
  function hound(b,now,dt,lamp){
    const d=dog||kennel(),{rig,face}=d,joy=b.joy>0?1:0;
    rig.pose(dt,{speed:(b.speed||0)/DOG,turn:b.lean||0,sit:(b.low||0)>.5&&b.sleep<.5,air:(b.fly||0)>.5||b.up>.5||b.ride>.5,dig:b.act==='dig',lie:b.sleep>.5,happy:joy||b.happy,bark:b.bark||0,look:[-clamp(b.look,-1,1)*.8,clamp(b.nod,-.4,.5)]});
    base(b.x,b.y+joy*.10*Math.abs(Math.sin(now*9)),b.z,b.yaw,DOG*(b.size||1)*b.pop,(b.up||0)*1.0-(b.ride||0)*.45);
    BlockScene.crowd('bobbie',d.fur,'hero-bobbie').add(hand.base,0,lamp);
    d.head.fromArray(rig.world,16*rig.at.head).multiply(d.seat).premultiply(hand.base);BlockScene.crowd('snuit',d.skin,'hero-snuit').add(d.head,0,lamp);
    d.jaw.copy(d.head).multiply(d.mouth).multiply(d.turn.makeRotationX(-rig.jaw));BlockScene.crowd('kaak',d.skin,'hero-kaak').add(d.jaw,0,lamp);
    const closed=Math.max(b.sleep,b.blink>0?Math.sin(clamp(b.blink/.16,0,1)*Math.PI):0);
    face.mood.value[0]=closed;face.mood.value[1]=b.sleep>.5?0:joy*.7;face.gaze.value.set(clamp(-b.look*.3+.10*Math.sin(now*.7),-.3,.3),clamp(b.nod*.4,-.2,.2));
  }

  /* ---- Small guests ------------------------------------------------------------------------ */
  function butterfly(b,now){
    const flap=.25+Math.abs(Math.sin(now*11+b.seed*9))*1.15,z=1.15*b.size,l=0;base(b.x,b.y,b.z,b.yaw,z,.25);add('vlinderlijf',0,0,0,{},0,l,hand.base,null,bare);
    for(const q of [0,1])add('vlinder',0,0,.01,{roll:q?Math.PI-flap:flap},dye(b.color),l,hand.base,null,bare);
  }
  function bird(b,now){
    const fly=b.flap;base(b.x,b.y,b.z,b.yaw,1.75,fly*-.12+(1-fly)*.12*Math.sin(now*5)*(Math.sin(now*.7)>.4?1:0));add('vogel',0,0,0);
    for(const q of [0,1]){const a=fly*Math.sin(now*13)*.75-(1-fly)*1.15;add('vleugel',q?-.055:.055,.0,.14,{roll:q?Math.PI-a:a,sx:mix(.75,1,fly)})}
  }
  // The soap bubble in which an animal floats away.
  function bubble(b,high,k){
    if(!hand.foam){
      const g=new THREE.SphereGeometry(1,28,18),m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec3 n,e;void main(){vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);n=normalize(normalMatrix*mat3(instanceMatrix)*normal);e=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
        fragmentShader:'varying vec3 n,e;void main(){float f=1.-max(0.,dot(normalize(n),e)),s=smoothstep(.90,.97,dot(normalize(n),normalize(vec3(-.45,.65,.6))));vec3 c=mix(vec3(.55,.85,1.),.5+.5*cos(6.3*(vec3(0.,.33,.67)+f*1.4+n.y*.5)),.45);gl_FragColor=vec4(mix(c,vec3(1.),s),.10+.62*f*f+s*.8);\n#include <colorspace_fragment>\n}'});
      hand.foam=new THREE.InstancedMesh(g,m,24);hand.foam.frustumCulled=false;hand.foam.renderOrder=5;BlockScene.gl.scene.add(hand.foam);hand.foams=0;
    }
    if(hand.foams>=24)return;const r=(high*.72+.12)*k;hand.m.makeScale(r,r,r).setPosition(b.x,b.y+high*.5,b.z);hand.foam.setMatrixAt(hand.foams++,hand.m);
  }
  function done(){if(hand?.foam){hand.foam.count=hand.foams;hand.foam.instanceMatrix.needsUpdate=true;hand.foams=0}}

  function open(w){
    dog=null;heads.length=0;
    world=w;hand={p:BlockScene.V(),s:BlockScene.V(),q:new THREE.Quaternion(),bent:new THREE.Euler(),base:new THREE.Matrix4(),part:new THREE.Matrix4(),m:new THREE.Matrix4(),head:new THREE.Matrix4(),joints:Array.from({length:6},()=>new THREE.Matrix4())};
    if(BlockModels.paint){
      const picture=new Image(),art=hand.sheet=new THREE.Texture(picture);art.colorSpace=THREE.SRGBColorSpace;art.anisotropy=BlockScene.gl.sharp;hand.ready=new Promise(done=>{picture.onload=()=>{art.needsUpdate=true;done()};picture.onerror=done});picture.src=BlockModels.paint;
    }
  }
  return {species,order,animal,pose,open,kid,hound,butterfly,bird,bubble,done,blank,get ready(){return hand?.ready}};
})();
