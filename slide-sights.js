'use strict';
// Glijbaan, part 5. What there is to see on the way down: the sun, the moon and Saturn, what floats, flies and holds the slide,
// the fields and the swimming pool on earth, and what lies in the chute: stars, fast stripes, slime and the gates of the jumps.
const SlideSights=(()=>{
  const W=SlideWorld,C=SlideCrew,{lim,ease,mix,RAD,dot,sub,plus,unit,point,WATER}=Slides,{hex,V}=W,TAU=Math.PI*2,{sin,cos,floor,round,min,max,abs,exp,hypot,PI,random}=Math,v=x=>({value:x});
  let S=null,tr=null,rnd=random;     // S: everything of the slide that is open now
  const row=(a,i)=>[a[3*i],a[3*i+1],a[3*i+2]];
  const seeded=n=>{let s=n;return ()=>(s=s*16807%2147483647)/2147483647};

  /* ---- Drawing many things ------------------------------------------------------------------------------- */
  const H={};
  function matrix(p,size,yaw=0,tilt=0,roll=0,m=H.m??=new THREE.Matrix4()){
    H.e??=new THREE.Euler();H.q??=new THREE.Quaternion();H.p??=V();H.s??=V();H.e.set(tilt,yaw,roll,'YXZ');H.q.setFromEuler(H.e);
    return m.compose(H.p.set(...p),H.q,typeof size==='number'?H.s.setScalar(size):H.s.set(...size));
  }
  // Many of one model. Only what is near is drawn, and everything may float and turn.
  class Flock{
    constructor(name,far,most,o){this.items=[];this.far=far;this.crowd=new C.Crowd(name,most,o);S.flocks.push(this)}
    put(p,o={}){this.items.push({p,size:1,yaw:0,tilt:0,roll:0,spin:0,bob:0,sway:0,phase:random()*9,...o});return this}
    draw(t,cam,dir){
      const far=this.far;
      for(const o of this.items){
        const x=o.p[0]-cam.x,y=o.p[1]-cam.y,z=o.p[2]-cam.z,d=x*x+y*y+z*z,reach=(o.far||far);if(d>reach*reach||o.off)continue;
        if(x*dir.x+y*dir.y+z*dir.z<-(o.room||12)*(typeof o.size==='number'?o.size:max(...o.size)))continue;
        if(o.m){this.crowd.add(o.m,o.dye);continue}
        const b=o.bob?sin(t*.9+o.phase)*o.bob:0;this.crowd.add(matrix([o.p[0],o.p[1]+b,o.p[2]],o.size,o.yaw+t*o.spin,o.tilt+(o.sway?sin(t*.7+o.phase)*o.sway:0),o.roll+(o.sway?cos(t*.6+o.phase)*o.sway:0)),o.dye);
      }
      this.crowd.flush();
    }
  }
  // An own shape gets the same attributes as the packed models.
  function own(name,g,color='#ffffff'){
    const n=g.attributes.position.count,c=new THREE.Color(color),a=new Uint8Array(4*n);for(let i=0;i<n;i++)a.set([c.r**(1/2.2)*255,c.g**(1/2.2)*255,c.b**(1/2.2)*255,255],4*i);
    if(!g.attributes.paint)g.setAttribute('paint',new THREE.BufferAttribute(a,4,true));g.userData.keep=true;g.userData.edge??=g;g.computeBoundingSphere();return W.gl.shape[name]=g;
  }
  const mesh=(g,m,order=0,free=true)=>{const o=new THREE.Mesh(g,m);o.renderOrder=order;o.frustumCulled=!free;W.scene.add(o);return o};
  const quad=()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);return g};

  /* ---- The sun, the moon and Saturn ---------------------------------------------------------------------- */
  const CELL=[[0,.5],[.5,.5],[0,0],[.5,0]];
  // Something at an endless distance keeps its place in the sky.
  const sky='uniform vec3 to,across,up;uniform float size;varying vec2 at;void main(){at=position.xy;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(to+(across*position.x+up*position.y)*size,1.);gl_Position=p.xyww;}';
  function frame(az,el){const a=az*RAD,e=el*RAD,to=V(sin(a)*cos(e),sin(e),-cos(a)*cos(e)),across=V(cos(a),0,sin(a)),up=V().crossVectors(across,to);return {to:v(to),across:v(across),up:v(up)}}
  function sun(az,el){
    const u={...frame(az,el),size:v(.112*3.4),faces:v(W.gl.art.faces)};
    return S.sun=mesh(quad(),W.paint(sky,`varying vec2 at;uniform sampler2D faces;uniform float time,night,fog;
      void main(){
        vec2 p=at*3.4;float r=length(p),w=fwidth(r)*1.2,a=atan(p.y,p.x)+time*.05,k=abs(fract(a/6.2831853*14.)-.5)*2.,tip=1.14+.30*(1.-pow(1.-k,1.35))+.03*sin(time*1.7+floor(a/6.2831853*14.)*2.4);
        vec3 c=mix(vec3(1.,.60,.10),vec3(1.,.32,.02),smoothstep(1.05,1.45,r)),halo=mix(vec3(1.,.93,.60),vec3(1.,.72,.30),smoothstep(1.,3.,r));
        float ray=1.-smoothstep(tip-w,tip+w,r),disc=1.-smoothstep(1.-w,1.+w,r),line=smoothstep(.045+w,.045,abs(r-1.))+smoothstep(.045+w,.03,abs(r-tip))*step(1.,r);
        vec3 face=mix(vec3(1.,.93,.42),vec3(1.,.66,.10),smoothstep(.1,1.05,length(p-vec2(-.18,.24))));face=mix(face,vec3(1.,.98,.80),smoothstep(.30,.0,length((p-vec2(-.42,.60))*vec2(1.,1.7)))*.9);
        vec2 q=p/.88*vec2(1.,1.)-vec2(0.,-.06);vec4 t=texture2D(faces,(clamp(q,-1.,1.)*.5+.5)*.5+vec2(0.,.5));face=mix(face,t.rgb,t.a*step(max(abs(q.x),abs(q.y)),1.));
        c=mix(c,face,disc);c=mix(c,vec3(.72,.27,.03),clamp(line,0.,1.)*.85);float body=max(ray,disc),glow=.62*exp(-(r-1.)*1.9)*smoothstep(3.3,2.2,r)+.12*smoothstep(3.3,1.,r);
        gl_FragColor=vec4(mix(halo,c,body),max(body,glow)*(1.-smoothstep(.004,.02,fog)));`,u,{transparent:true,depthWrite:false}),-18);
  }
  // A ball with a smile. style 0: the moon, 1: a planet with bands, 2: a planet with spots.
  function orb(p,size,{style=0,face=0,tint=['#fff3cd','#fff','#fff','#fff'],yaw=0,tilt=0,roll=0,big=.60,glow='#fff0b8',far=null,low=.0}={}){
    const g=S.ball??=new THREE.SphereGeometry(1,64,40),more=far?{transparent:true,depthWrite:false}:{};
    const m=W.paint(`varying vec3 vO,vN,vW;void main(){vO=position;vN=mat3(modelMatrix)*normal;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
      W.light+`varying vec3 vO,vN,vW;uniform sampler2D skin,faces,fluff;uniform float style,big,time,night,low;uniform vec2 cell;uniform vec3 tint[4];
      float f(vec2 p){return texture2D(fluff,p).r;}
      void main(){
        vec3 o=normalize(vO),n=normalize(vN),to=cameraPosition-vW;float d=length(to);vec3 eye=to/d,c;
        if(style<.5){
          vec2 q=o.xy/max(.2,1.+o.z),b=vec2(-o.y,o.x)/max(.2,1.-o.z);c=mix(texture2D(skin,b/2.1+.5).rgb,texture2D(skin,q/2.1+.5).rgb,smoothstep(-.05,.05,o.z));
          float k=f(o.xy*1.7+o.z*.6);c*=.93+.14*k;
        }else if(style<1.5){
          float b=o.y+.022*sin(o.x*5.+o.z*4.+time*.12)+.05*(f(vec2(atan(o.x,o.z)*.32,o.y*1.4)+vec2(time*.004,0.))-.5);
          c=mix(tint[0],tint[1],smoothstep(-.4,.6,sin(b*13.)));c=mix(c,tint[2],smoothstep(.35,.85,sin(b*23.+1.6))*.75);c=mix(c,tint[3],smoothstep(.72,.95,sin(b*41.+.4))*.7);
          vec2 s=(vec2(atan(o.x,o.z)-1.0,o.y+.30))/vec2(.34,.13);float r=length(s);c=mix(c,mix(tint[3],tint[0],smoothstep(.45,.0,r)),smoothstep(1.,.86,r));
        }else{
          float k=f(o.xy*.62+o.z*.41),q=f(o.zy*.93+o.x*.37+.3);c=mix(tint[0],tint[1],smoothstep(.44,.52,k));c=mix(c,tint[2],smoothstep(.60,.66,q));c=mix(c,tint[3],smoothstep(.55,1.,abs(o.y))*.8);
        }
        vec2 q=o.xy/(1.+max(o.z,0.))/big;vec4 t=texture2D(faces,(clamp(q,-1.,1.)*.5+.5)*.5+cell);c=mix(c,t.rgb,t.a*step(max(abs(q.x),abs(q.y)),1.)*step(0.,o.z));
        c=lit(c,n,eye,1.,style<.5?.05:.35,.45,.20);float edge=1.-max(0.,dot(n,eye));c+=tint[0]*.30*pow(edge,2.5);
        gl_FragColor=vec4(${far?'c,night':'away(c,d),1.'});`,{skin:v(W.gl.art.moon),faces:v(W.gl.art.faces),fluff:v(W.gl.art.fluff),style:v(style),big:v(big),cell:v(new THREE.Vector2(...CELL[face])),tint:v(tint.map(hex)),low:v(low)},more);
    const o=mesh(g,m,far?-25:0,false);o.position.set(...p);o.scale.setScalar(size);o.rotation.set(tilt,yaw,roll,'YXZ');
    // A soft glow around it, that always faces us.
    if(glow){const h=mesh(quad(),W.paint('uniform float size;varying vec2 at;void main(){at=position.xy*2.1;vec4 c=viewMatrix*modelMatrix*vec4(0.,0.,0.,1.);c.xy+=at*size;gl_Position=projectionMatrix*c;}','varying vec2 at;uniform vec3 tone;uniform float night,fog,near;void main(){float r=length(at);gl_FragColor=vec4(tone,near*(.55*exp(-max(0.,r-1.)*3.4)+.10)*smoothstep(2.1,1.2,r)*(1.-smoothstep(.0006,.012,fog))*(.25+.75*night));',{size:v(size),tone:v(hex(glow)),near:v(1)},{transparent:true,depthWrite:false}),far?-26:-10);h.position.copy(o.position);o.userData.glow=h}
    return o;
  }
  // A star with a face that always looks at us.
  function pal(p,size,face,tone){
    const o=mesh(quad(),W.paint('uniform float size,time,turn;varying vec2 at;void main(){at=position.xy*1.75;float a=.10*sin(time*.8+turn);vec2 q=mat2(cos(a),sin(a),-sin(a),cos(a))*at;vec4 c=viewMatrix*modelMatrix*vec4(0.,0.,0.,1.);c.xy+=q*size;gl_Position=projectionMatrix*c;}',`varying vec2 at;uniform vec3 tone;uniform vec2 cell;uniform sampler2D faces;uniform float time,turn;
      float star(vec2 p,float r,float f){const vec2 k=vec2(.809016994,-.587785252);p.x=abs(p.x);p-=2.*max(dot(k,p),0.)*k;vec2 l=vec2(-k.x,k.y);p-=2.*max(dot(l,p),0.)*l;p.x=abs(p.x);p.y-=r;vec2 b=f*vec2(-k.y,k.x)-vec2(0.,1.);float h=clamp(dot(p,b)/dot(b,b),0.,r);return length(p-b*h)*sign(p.y*b.x-p.x*b.y);}
      void main(){
        float d=star(at-vec2(0.,-.04),.80,.56)-.20,w=fwidth(d)*1.1,body=smoothstep(w,-w,d);
        vec3 c=mix(tone*.70,tone,smoothstep(.0,-.34,d));c=mix(c,mix(tone,vec3(1.),.62),smoothstep(1.15,.0,length(at-vec2(-.22,.42)))*.75);
        c=mix(c,tone*tone*.42,smoothstep(-.052-w,-.052+w,d));
        c=mix(c,vec3(1.),smoothstep(.10,.05,length((at-vec2(-.13,.72))*vec2(1.,.62)))*.85);
        vec2 q=(at-vec2(0.,-.10))/.72;vec4 t=texture2D(faces,(clamp(q,-1.,1.)*.5+.5)*.5+cell);c=mix(c,t.rgb,t.a*step(max(abs(q.x),abs(q.y)),1.));
        float glow=.50*exp(-max(0.,d)*4.2)*smoothstep(1.75,1.1,length(at))*(.85+.15*sin(time*1.9+turn));
        gl_FragColor=vec4(mix(mix(tone,vec3(1.),.45),c,body),max(body,glow));`,{size:v(size),turn:v(rnd()*6),tone:v(hex(tone)),cell:v(new THREE.Vector2(...CELL[face])),faces:v(W.gl.art.faces)},{transparent:true,depthWrite:false}),size>40?-27:-7);
    o.position.set(...p);return o;
  }
  // The rings of Saturn: flat bands of ice around a planet, with the shadow of the planet on them.
  function rings(o,inner,outer,{tilt=.42,roll=.2,colors=['#ffe6b8','#ffb98a','#ffd9f0','#c9a6ff']}={}){
    const n=120,P=[],U=[],I=[];for(let i=0;i<=n;i++){const a=i/n*TAU;for(const k of [0,1]){const r=mix(inner,outer,k);P.push(sin(a)*r,0,cos(a)*r);U.push(k,a)}if(i<n){const k=2*i;I.push(k,k+1,k+2,k+1,k+3,k+2)}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(U),2));g.setIndex(I);
    const r=mesh(g,W.paint('varying vec2 at;varying vec3 vW;void main(){at=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',`varying vec2 at;varying vec3 vW;uniform vec3 tint[4],sun,mid;uniform float size;uniform sampler2D fluff;uniform float fog,time;
      void main(){float k=at.x,b=texture2D(fluff,vec2(k*.9,.31)).r,q=texture2D(fluff,vec2(k*3.1,.71)).r;vec3 c=mix(tint[0],tint[1],smoothstep(.35,.65,b));c=mix(c,tint[2],smoothstep(.55,.75,q));c=mix(c,tint[3],smoothstep(.80,1.,k));
        float a=smoothstep(0.,.03,k)*smoothstep(1.,.97,k)*(.62+.38*smoothstep(.3,.6,q))*(1.-.85*smoothstep(.030,.012,abs(k-.62)));
        float spark=texture2D(fluff,vec2(at.y*9.,k*7.)+.2).r;c+=smoothstep(.70,.86,spark)*.35;
        vec3 p=vW-mid;float along=dot(p,sun),off=length(p-sun*along);c*=mix(1.,.34,step(along,0.)*smoothstep(1.03,.95,off/size));
        gl_FragColor=vec4(mix(vec3(.79,.92,1.),c*1.02,exp(-length(vW-cameraPosition)*fog)),a);`,{tint:v(colors.map(hex)),mid:v(o.position.clone()),size:v(o.scale.x),fluff:v(W.gl.art.fluff)},{transparent:true,side:THREE.DoubleSide,depthWrite:false}),2,false);
    r.position.copy(o.position);r.scale.setScalar(o.scale.x);r.rotation.set(tilt,0,roll);return r;
  }
  function comet(){
    const u={...frame(0,30),size:v(1),life:v(0)};S.comet={u,wait:2,o:mesh(quad(),W.paint(sky.replace('position.x+up*position.y)*size','position.x*.24+up*position.y*.012)*size'),'varying vec2 at;uniform float life,night;void main(){float k=(at.x+1.)*.5,a=pow(k,3.)*(1.-abs(at.y)*(1.2-k));a=max(a,smoothstep(.12,.0,length(vec2((k-.965)*5.,at.y*.9)))*1.4);gl_FragColor=vec4(mix(vec3(.55,.80,1.),vec3(1.),k),max(0.,a)*sin(life*3.14159)*night);',u,{transparent:true,depthWrite:false}),-24)};
  }
  function comets(dt,dir){
    const c=S.comet,u=c.u;if(u.life.value<=0||u.life.value>=1){c.o.visible=false;c.wait-=dt;if(c.wait<0){c.wait=2.5+random()*4;u.life.value=.001;const az=Math.atan2(dir.x,-dir.z)/RAD+(random()-.5)*60;c.az=az;c.el=12+random()*34;c.way=random()<.5?-1:1;c.o.visible=true}return}
    c.o.visible=true;u.life.value+=dt/.9;const k=u.life.value,f=frame(c.az+c.way*(k-.5)*34,c.el-k*13),a=-c.way*.36;
    u.to.value=f.to.value;const x=f.across.value.clone().multiplyScalar(c.way*cos(a)).addScaledVector(f.up.value,-abs(sin(a)));u.across.value=x;u.up.value=V().crossVectors(x,f.to.value).normalize();
  }

  /* ---- Looking for room ------------------------------------------------------------------------------------- */
  // How far a point is from the nearest part of the slide.
  function room(p,from=0,to=tr.n){let best=1e9;for(let i=from;i<to;i+=3){const x=tr.P[3*i]-p[0],y=tr.P[3*i+1]-p[1],z=tr.P[3*i+2]-p[2],d=x*x+y*y+z*z;if(d<best)best=d}return Math.sqrt(best)}
  const rows=(lo,hi)=>{const out=[];for(let i=20;i<tr.n-40;i++)if(tr.P[3*i+1]>=lo&&tr.P[3*i+1]<hi)out.push(i);return out};
  // A free place beside the slide, between two heights.
  function beside(list,near,far,space,up=[-.3,.9]){
    for(let k=0;k<40&&list.length;k++){
      const i=list[floor(rnd()*list.length)],side=rnd()<.5?-1:1,d=mix(near,far,rnd()),h=mix(up[0],up[1],rnd())*d,r=row(tr.R,i),p=row(tr.P,i),q=unit([r[0],0,r[2]]),at=[p[0]+q[0]*side*d,p[1]+h,p[2]+q[2]*side*d];
      if(at[1]>3&&room(at)>space)return {p:at,i,side,yaw:Math.atan2(p[0]-at[0],p[2]-at[2])};
    }
    return null;
  }

  /* ---- Holding up the slide ----------------------------------------------------------------------------------- */
  function hold(){
    const rocket=new Flock('raket',260,30),flame=new Flock('vlam',260,30,{paint:S.fire,bare:true,order:2}),cloud=new Flock('wolk0',420,40,{paint:S.soft,bare:true}),pole=new Flock('staak',420,40,{paint:S.candy}),foot=new Flock('voetje',420,40);S.flames=flame;
    for(let i=34;i<tr.n-22;i++){
      if(tr.gap[i]||tr.gap[i-6]||tr.gap[min(tr.n-1,i+6)]||tr.hold[i]||tr.U[3*i+1]<.72)continue;
      const y=tr.P[3*i+1],p=row(tr.P,i),u=row(tr.U,i),look=tr.look[i],step=y>520?46:y>175?38:30;if(S.held&&i-S.held<step)continue;
      const low=plus(p,u,look===1?-.62:-.5);
      if(y>520){if(room([low[0],low[1]-4.5,low[2]],0,max(0,i-30))<8||room([low[0],low[1]-4.5,low[2]],i+30)<8)continue;const s=1.7;rocket.put(low,{size:s,yaw:rnd()*6,bob:0,room:6});flame.put([low[0],low[1]-2.72*s,low[2]],{size:s,flick:1,room:6})}
      else if(y>175)cloud.put([p[0]-u[0]*3.1,p[1]-u[1]*3.1,p[2]-u[2]*3.1],{size:[1.25+rnd()*.5,1.1,1.3+rnd()*.4],yaw:Math.atan2(tr.R[3*i],tr.R[3*i+2])+PI/2+(rnd()-.5)*.5});
      else{
        // A pole needs a free way down to the ground.
        let free=true;for(let j=0;j<tr.n&&free;j+=2)if(abs(j-i)>12&&tr.P[3*j+1]<y+4&&hypot(tr.P[3*j]-p[0],tr.P[3*j+2]-p[2])<6.4)free=false;
        if(!free||hypot(p[0]/12,(p[2]+1)/18)<1.15)continue;const h=low[1];pole.put([low[0],0,low[2]],{size:[.42,h,.42],room:400});foot.put([low[0],0,low[2]],{size:1.5});S.poles.push([low[0],low[2]]);
      }
      S.held=i;
    }
  }

  /* ---- What floats and flies ------------------------------------------------------------------------------------ */
  function drift(){
    const few=W.gl.small?.65:1,many=(n,f)=>{for(let k=0;k<round(n*few);k++)f(k)},orbit=rows(560,9999),deep=rows(760,9999),air=rows(215,520),mid=rows(172,330),high=rows(240,470);
    const put=(f,list,near,far,space,o={},up)=>{const s=beside(list,near,far,space,up);if(s)f.put(s.p,{yaw:s.yaw,...o});return s};
    const stones=[0,1,2].map(k=>new Flock('rots'+k,520,40)),R=[34,30,30];
    many(deep.length/34,k=>{const size=1.2+rnd()**3*11;put(stones[k%3],deep,10+size*1.8,30+size*7,8+size*1.4,{size,spin:(rnd()-.5)*.30,tilt:rnd()*3,roll:rnd()*3,sway:.1,bob:.6,far:size>5?700:420})});
    const sat=new Flock('satelliet',520,8),hotel=new Flock('station',900,2);
    many(orbit.length/210,()=>put(sat,orbit,15,34,12,{size:1.7+rnd(),spin:.10,tilt:(rnd()-.5)*.8,roll:(rnd()-.5)*.8,bob:.8}));
    const list=rows(780,960);if(list.length)put(hotel,list,55,85,42,{size:6.6,spin:.10,tilt:.35,roll:.2},[-.35,.15]);
    // Small rockets that race past.
    const clouds=[0,1].map(k=>new Flock('cloud'+k,620,60,{paint:S.soft,bare:true})),bank=new Flock('wolk0',620,60,{paint:S.soft,bare:true});
    many(mid.length/7,k=>put(k%3?clouds[k%2]:bank,mid,15,120,15,{size:2+rnd()*3.4,bob:.6,yaw:rnd()*6},[-.5,.5]));
    many(air.length/16,k=>put(clouds[k%2],air,18,170,16,{size:2+rnd()*3.6,bob:.8,yaw:rnd()*6},[-.6,.4]));
    const balloon=[0,1].map(k=>new Flock('balloon'+k,620,12));
    many(high.length/62,k=>put(balloon[k%2],high,17,60,14,{size:1.1+rnd()*.5,bob:1.4,sway:.03,yaw:rnd()*6},[-.8,.4]));
    // Birds in a flying V.
    S.birds={body:new Flock('vogel',340,24),wing:new Flock('vleugel',340,48),list:[]};
    many(3,()=>{const s=beside(high,16,34,12,[0,.7]);if(s)for(let k=0;k<5;k++)S.birds.list.push({p:s.p,k,yaw:s.yaw+PI/2,phase:rnd()*6,off:[(k%2?1:-1)*ceil2(k)*2.6,-ceil2(k)*.2,ceil2(k)*2.4]})});
    beasts(orbit);
  }
  const ceil2=k=>Math.ceil(k/2);
  // Friends in soap bubbles. The heads, legs and eyes are the ones of Bouwen.
  const zoo={
    eenhoorn:{size:1.9,color:'#f1ecff',head:['eenhoornkop',0,.29,.86],eyes:[.100,.165,.300,.034,.85],legs:[.105,.19,-.29,.50,.23],tail:['eenhoornstaart',0,-.42,.74],mid:.72,r:1.02},
    rex:{size:2.0,color:'#58c04a',head:['rexkop',0,.20,1.05],eyes:[.128,.190,.262,.050,.42],legs:[.155,.02,null,.46,.46],mid:.74,r:1.0},
    langnek:{size:1.8,color:'#3fb2e2',head:['langnekkop',0,.46,.90],eyes:[.128,.255,1.055,.036,.95],legs:[.17,.24,-.34,.50,.33],mid:1.0,r:1.32},
    trike:{size:2.1,color:'#ff9a3c',head:['trikekop',0,.42,.55],eyes:[.170,.235,.062,.046,.95],legs:[.185,.20,-.34,.30,.38],mid:.52,r:.98},
    konijn:{size:4.2,color:'#f6dfc6',head:['konijnkop',0,.09,.255],eyes:[.087,.080,.095,.026,.75],feet:[[.072,.02,.075],[.040,.13,.045]],mid:.29,r:.46},
    eekhoorn:{size:4.4,color:'#d2601e',head:['eekhoornkop',0,.02,.305],eyes:[.084,.066,.076,.023,.70],tail:['eekhoornstaart',0,-.075,.075],feet:[[.055,.05,.075]],mid:.27,r:.44}
  };
  function beast(kind){
    const s=zoo[kind],root=new THREE.Group(),body=new THREE.Group(),head=new THREE.Group(),dyed=C.clay({dye:s.color}),add=(to,name,x,f,u,o={},paint)=>{const m=C.solid(name,paint);m.position.set(x,u,-f);m.rotation.set(o.tilt||0,o.yaw||0,o.roll||0,'YXZ');m.scale.set(...(o.size||[1,1,1]));to.add(m);return m};
    add(body,kind,0,0,0);head.position.set(s.head[1],s.head[3],-s.head[2]);add(head,s.head[0],0,0,0);body.add(head);
    const [ex,ey,ez,er,out]=s.eyes;for(const q of [-1,1])add(head,'oog',ex*q,ey,ez,{yaw:-q*out,size:[er,er,er]});
    const legs=[];if(s.legs){const [x,a,b,h,w]=s.legs;for(const q of [-1,1])for(const f of b===null?[a]:[a,b])legs.push(add(body,'poot',x*q,f,h,{size:[w,h,w]},dyed))}
    if(s.feet)for(const [x,y,r] of s.feet)for(const q of [-1,1])add(body,'voet',x*q,y,.018,{size:[r,r,r]},dyed);
    const tail=s.tail&&add(body,s.tail[0],s.tail[1],s.tail[2],s.tail[3]);body.scale.setScalar(s.size);root.add(body);return {root,body,head,legs,tail,s,t:random()*9,hop:0};
  }
  function beasts(orbit){
    const kinds=['eenhoorn','rex','konijn','langnek','eekhoorn','trike'],n=min(6,round(orbit.length/170));
    for(let k=0;k<n;k++){
      const part=orbit.filter((_,j)=>floor(j/orbit.length*n)===k),s=beside(part,8.6,11.5,7.4,[-.05,.35]);if(!s)continue;
      const b=beast(kinds[(k+tr.def.id.length)%6]),bubble=new THREE.Mesh(S.ball,S.glass);bubble.scale.setScalar(b.s.r*b.s.size);bubble.renderOrder=5;b.body.position.y=-b.s.mid*b.s.size;b.root.add(bubble);b.root.position.set(...s.p);b.root.rotation.y=s.yaw+PI;b.home=s.p;b.yaw=s.yaw+PI;W.scene.add(b.root);S.beasts.push(b);
    }
  }

  /* ---- Northern lights and the rainbow ------------------------------------------------------------------------------ */
  function aurora(){
    const list=rows(540,740);if(!list.length)return;const m=list.reduce((a,i)=>plus(a,row(tr.P,i)),[0,0,0]).map(q=>q/list.length);
    for(let k=0;k<4;k++){
      const n=70,P=[],U=[],I=[],a0=k*1.6+rnd(),R=230+k*75,hi=95+k*28,y=590+k*22;
      for(let i=0;i<=n;i++){const a=a0+i/n*1.75,r=R+38*sin(i*.21+k)+16*sin(i*.53+k*2);for(const q of [0,1]){P.push(m[0]+sin(a)*r,y+q*hi+14*sin(i*.13+k),m[2]+cos(a)*r);U.push(i/n,q)}if(i<n){const j=2*i;I.push(j,j+1,j+2,j+1,j+3,j+2)}}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(U),2));g.setIndex(I);
      mesh(g,W.paint('varying vec2 at;varying vec3 vW;void main(){at=uv;vW=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',`varying vec2 at;varying vec3 vW;uniform float time,shift,power;uniform sampler2D fluff;
        void main(){float a=texture2D(fluff,vec2(at.x*2.2+shift+time*.012,.2)).r,b=texture2D(fluff,vec2(at.x*7.+shift-time*.02,.6)).r,h=at.y,ray=smoothstep(.25,.8,a)*(.45+.75*b);
        ray*=smoothstep(.03,.42,abs(dot(normalize(cross(dFdx(vW),dFdy(vW))),normalize(cameraPosition-vW))));
        vec3 c=mix(vec3(.25,1.,.55),vec3(.20,.75,1.),smoothstep(.15,.55,h));c=mix(c,vec3(.80,.35,1.),smoothstep(.45,1.,h));
        gl_FragColor=vec4(c*ray*smoothstep(0.,.10,h)*pow(1.-h,1.3)*smoothstep(0.,.12,at.x)*smoothstep(1.,.88,at.x)*power,1.);`,{shift:v(k*.37),power:S.dusk,fluff:v(W.gl.art.fluff)},{transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}),-8);
    }
  }
  function rainbow(){
    // The slide goes right through it.
    const list=rows(345,430).filter(i=>!tr.gap[i]&&!tr.hold[i]);if(!list.length)return;const i=list[list.length>>1],p=row(tr.P,i),t=row(tr.T,i),n=72,R0=38,R1=52,P=[],U=[],I=[],r=unit([-t[2],0,t[0]]);
    for(let j=0;j<=n;j++){const a=mix(-.05,PI+.05,j/n);for(const q of [0,1]){const R=mix(R0,R1,q);P.push(p[0]+r[0]*cos(a)*R,p[1]-14+sin(a)*R,p[2]+r[2]*cos(a)*R);U.push(j/n,q)}if(j<n){const k=2*j;I.push(k,k+1,k+2,k+1,k+3,k+2)}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(U),2));g.setIndex(I);
    mesh(g,W.paint('varying vec2 at;varying float vD;void main(){at=uv;vec4 e=modelViewMatrix*vec4(position,1.);vD=-e.z;gl_Position=projectionMatrix*e;}',`varying vec2 at;varying float vD;uniform vec3 lane[7];uniform float time;void main(){float k=(1.-at.y)*7.,i=min(6.,floor(k)),f=fract(k),w=fwidth(k);vec3 c=lane[int(i)];if(i>0.)c=mix(lane[int(i)-1],c,smoothstep(-.18,.18,f));if(i<6.)c=mix(c,lane[int(i)+1],smoothstep(.82,1.18,f));
      gl_FragColor=vec4(mix(c,vec3(1.),.12),.80*smoothstep(0.,.05,at.y)*smoothstep(1.,.95,at.y)*smoothstep(.0,.07,at.x)*smoothstep(1.,.93,at.x)*smoothstep(4.,26.,vD)*(1.-smoothstep(420.,620.,vD)));`,{lane:v(W.rainbow.map(hex))},{transparent:true,depthWrite:false,side:THREE.DoubleSide}),1);
    const puff=S.flocks.find(f=>f.crowd.name==='wolk0'&&f.far>600);if(puff)for(const q of [-1,1])for(let k=0;k<3;k++)puff.put([p[0]+r[0]*q*45+(k-1)*5*r[0],p[1]-15+k%2*2.4,p[2]+r[2]*q*45+(k-1)*5*r[2]],{size:1.9+k%2*.7,yaw:k*2,bob:.3});
  }
  /* ---- On earth ------------------------------------------------------------------------------------------------------- */
  const POOL=[0,-2,10.5,16.5];
  function ground(){
    const u=S.wet={faces:v(W.gl.art.faces),fluff:v(W.gl.art.fluff),lane:v(W.rainbow.map(hex)),ring:v([V(0,0,99),V(0,0,99),V(0,0,99)]),pool:v(POOL),show:v(1)};
    const g=new THREE.BufferGeometry(),r=6500,n=40,P=[0,0,0],I=[];for(let i=0;i<n;i++){P.push(sin(i/n*TAU)*r,0,-cos(i/n*TAU)*r);I.push(0,1+(i+1)%n,1+i)}g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));g.setIndex(I);
    S.land=mesh(g,W.paint('varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',W.light+`varying vec3 vW;uniform sampler2D fluff;uniform vec3 lane[7];uniform vec3 ring[3];uniform vec4 pool;uniform float time,show;
      float hash(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
      float box(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
      float f(vec2 p){return texture2D(fluff,p).r;}
      // Fades a stripe pattern to its average before it gets thinner than a pixel.
      float bar(float x,float part,float w){float q=abs(fract(x)-.5)*2.;return mix(smoothstep(1.-part-w,1.-part+w,q),part,smoothstep(.35,1.1,w));}
      void main(){
        vec2 p=vW.xz;vec3 to=cameraPosition-vW;float d=length(to),w=fwidth(p.x)+fwidth(p.y);vec3 eye=to/d,c;
        // Long fields between ditches and canals, turned a little.
        vec2 g=vec2(p.x*.94+p.y*.34,p.y*.94-p.x*.34)+vec2(120.,60.);g.y+=9.*sin(g.x*.006);
        float i=floor(g.y/46.),side=floor(g.x/210.),y=fract(g.y/46.)*46.,h=hash(vec2(i,side)),h2=hash(vec2(i+31.,side)),wide=f(p/900.),fine=f(p/37.)*.5+f(p/7.3)*.5;
        c=mix(vec3(.30,.66,.16),vec3(.55,.80,.24),h2);c=mix(c,vec3(.20,.56,.18),step(h,.12));
        if(h>.42){
          // Tulips in broad stripes of one colour each.
          float s=floor(y/6.2),k=hash(vec2(s+i*7.,side*3.+2.));vec3 t=k<.17?vec3(.98,.13,.20):k<.34?vec3(1.,.80,.06):k<.50?vec3(1.,.36,.62):k<.64?vec3(.62,.26,.86):k<.80?vec3(1.,.47,.10):vec3(1.,.95,.90);
          float rows=bar(y/1.55,.36,w/1.55),gaps=bar(y/6.2,.10,w/6.2);t=mix(t,vec3(.22,.52,.17),rows*.8);t*=.90+.22*mix(f(p/2.3),.5,smoothstep(.5,3.,w));c=mix(t,vec3(.26,.56,.18),gaps);
        }else if(h>.31)c=mix(vec3(.98,.80,.30),vec3(.90,.66,.20),bar(y/3.1,.4,w/3.1));
        c*=.86+.28*mix(fine,.5,smoothstep(2.,14.,w));c=mix(c,c*vec3(1.05,1.04,.92),wide);
        float ditch=min(y,46.-y),lane1=abs(fract(g.x/420.+.5)-.5)*420.,half1=abs(fract(g.x/210.+.5)-.5)*210.,shine=.5+.5*f(p/21.+time*.01);
        vec3 water=mix(vec3(.16,.56,.92),vec3(.60,.88,1.),shine*.6);c=mix(c,vec3(.36,.70,.22),1.-smoothstep(2.,2.+w,ditch));c=mix(c,water,(1.-smoothstep(1.,1.+w,ditch))*min(1.,2.5/w));c=mix(c,water,(1.-smoothstep(1.,1.+w,half1))*min(1.,2.5/w));
        c=mix(c,vec3(.40,.74,.25),1.-smoothstep(18.,18.+w,lane1));c=mix(c,vec3(.93,.84,.70),(1.-smoothstep(2.,2.+w,abs(lane1-13.))));c=mix(c,vec3(1.,.97,.90),(1.-smoothstep(.12,.12+w,abs(lane1-13.)))*bar(g.y/5.,.5,w/5.)*min(1.,.3/w));c=mix(c,water,1.-smoothstep(8.,8.+w,lane1));
        // Shadows of clouds drift by.
        c*=1.-.20*smoothstep(.54,.68,f(p/760.+time*.0016))*smoothstep(60.,220.,length(p));
        // The garden: a mown lawn, a tiled edge and the pool.
        vec2 q=p-pool.xy;float lawn=box(p-vec2(0.,-3.),vec2(36.,42.),16.);
        if(lawn<4.){
          vec3 l=mix(vec3(.38,.76,.20),vec3(.52,.86,.27),bar(p.x/5.+p.y/13.,.5,w/5.));l*=.88+.24*mix(f(p/3.1),.5,smoothstep(.3,2.,w));
          vec2 m=floor(p/1.9),o=(vec2(hash(m),hash(m+7.))-.5)*1.1,e=(fract(p/1.9)-.5)*1.9-o;float r=length(e),a=atan(e.y,e.x);float has=step(.70,hash(m+3.))*(1.-smoothstep(.04,.10,w));vec3 bloom=mix(vec3(1.),lane[int(mod(hash(m+5.)*7.,7.))],step(.5,hash(m+9.)));
          l=mix(l,bloom,has*(1.-smoothstep(.13,.15+w,r-.05*cos(a*6.))));l=mix(l,vec3(1.,.80,.1),has*(1.-smoothstep(.05,.06+w,r)));c=mix(l,c,smoothstep(0.,w+.3,lawn));c=mix(c,vec3(.90,.80,.62),(1.-smoothstep(1.2,1.2+w,abs(lawn-1.6))));
        }
        float b=box(q,pool.zw,9.8),shade=1.;
        // The last piece of the slide keeps the sun away.
        shade-=.34*smoothstep(4.4,2.6,abs(p.x+1.2))*smoothstep(13.,16.,p.y)*smoothstep(74.,26.,p.y);
        if(b<4.){
          float a=atan(q.y,q.x);vec2 t=abs(fract(p/1.1)-.5)*1.1;float joint=(1.-smoothstep(.02,.03+w,min(.55-t.x,.55-t.y)))*(1.-smoothstep(.1,.5,w));vec3 tile=mix(vec3(1.,.95,.86),vec3(.98,.88,.76),hash(floor(p/1.1)));tile=mix(tile,vec3(.80,.70,.62),joint);
          c=mix(tile,c,smoothstep(3.4,3.4+w,b));float s=(abs(q.x)>abs(q.y)*.62?q.y:q.x)/1.5;vec3 m=lane[int(mod(floor(s),7.))];m=mix(m,vec3(1.),(1.-smoothstep(.06,.06+w,abs(fract(s)-.5)*-1.+.5)));c=mix(m,c,smoothstep(.75,.75+w,b));c=mix(vec3(1.),c,smoothstep(.12,.12+w,b));
          if(b<.2){
            vec2 z=p*.13;float one=f(z+vec2(time*.021,time*.013)),two=f(z*1.31+vec2(-time*.017,time*.019)+.4),net=1.-smoothstep(.0,.085,abs(one-two)),deep=smoothstep(0.,-7.,b);
            vec3 blue=mix(vec3(.32,.92,.95),vec3(.06,.60,.95),deep);blue=mix(blue,vec3(.85,1.,1.),net*mix(.62,.32,deep));
            float foam=0.;for(int k=0;k<3;k++){float age=ring[k].z,r=length(p-ring[k].xy),front=age*5.2;foam+=exp(-pow((r-front)/(.35+age*.22),2.))*exp(-age*1.1)*1.2+exp(-pow((r-front*.62)/(.30+age*.2),2.))*exp(-age*1.4)*.8;foam+=.8*exp(-age*1.5)*smoothstep(2.6+age,.4,r)*smoothstep(.40,.60,f(p*.21+age*.2));}
            foam+=smoothstep(-.55,-.05,b+.35*(one-.5));blue=mix(blue,vec3(1.),clamp(foam,0.,.92));
            blue+=vec3(1.)*smoothstep(.86,.93,f(p*.37+vec2(time*.05,-time*.03)))*.55;
            c=mix(blue*1.04,c,smoothstep(-.02,.02+w*.5,b));
          }
        }
        // Everything on the ground is lit evenly from above.
        c*=(below*.35+above*.42+beam*.70)*shade;gl_FragColor=vec4(away(c,d),show);`,u),-15,true);
  }
  function countryside(){
    const o=(n,far,most,more)=>new Flock(n,far,most,more),free=(x,z,r)=>S.poles.every(q=>hypot(q[0]-x,q[1]-z)>r+2)&&(abs(x)>r+9||z<-r-40||z>150||false),low=rows(0,40);
    const clearOf=(x,z,r,h)=>low.every(i=>tr.P[3*i+1]>h+6||hypot(tr.P[3*i]-x,tr.P[3*i+2]-z)>r+6);
    const trees=['apple','blossom','maple','pine'].map((n,k)=>o(n,900,46)),bush=o('bush',420,60),tulip=o('tulip',170,120),daisy=o('daisy',150,50);
    let n=W.gl.small?90:140;for(let k=0;k<900&&n>0;k++){const a=rnd()*TAU,d=44+rnd()**1.6*520,x=sin(a)*d,z=-cos(a)*d-3,s=.9+rnd()*.7;if(!clearOf(x,z,3*s,6*s)||!free(x,z,4))continue;const g=z*.94-x*.34+60+9*sin((x*.94+z*.34+120)*.006),y=((g/46)%1+1)%1*46;if(d>62&&min(y,46-y)>5)continue;trees[(rnd()*4)|0].put([x,0,z],{size:s*1.25,yaw:rnd()*6,room:9});n--}
    // A green edge around the garden with flowers in front of it.
    for(let k=0;k<64;k++){const a=k/64*TAU,x=sin(a),z=-cos(a),t=1/((abs(x/38.5)**3.4+abs(z/44.5)**3.4)**(1/3.4)),X=x*t,Z=z*t-3;if(!clearOf(X,Z,2,3)||abs(X)<8&&Z>0)continue;bush.put([X,0,Z],{size:1.15+rnd()*.35,yaw:rnd()*6});if(k%2)tulip.put([X*.93,0,Z*.93],{size:1.3,yaw:rnd()*6})}
    for(let k=0;k<70;k++){const s=k%2?1:-1,x=s*(16.5+rnd()*1.4),z=-24+k*.62;if(abs(z-20)>4||true)(k%5?tulip:daisy).put([x,0,z],{size:1.1+rnd()*.4,yaw:rnd()*6})}
    for(let k=0;k<16;k++)tulip.put([-11+k*1.46,0,-24.5+rnd()*.6],{size:1.2+rnd()*.4,yaw:rnd()*6});
    const mill=o('windmill',1400,6),sail=o('blades',1400,6);S.mills=sail;
    for(const [x,z,yaw,s] of [[-44,-62,.35,1.5],[70,-96,-.35,1.6],[-150,-190,.4,1.7],[190,-150,-.7,1.7],[-170,60,1.2,1.7],[130,140,-2.2,1.6]]){if(!clearOf(x,z,9*s,14*s))continue;mill.put([x,0,z],{size:s,yaw,room:16});sail.put([x+sin(yaw)*3.5*s,10.4*s,z+cos(yaw)*3.5*s],{size:s,yaw,turn:.7,room:16})}
    const house=o('cottage',900,8);for(const [x,z,yaw,s] of [[38,-58,-.5,1.5],[-88,-86,.6,1.5],[104,-40,-1.1,1.5],[-70,24,1.5,1.4],[-12,-116,.1,1.5],[64,60,-2.0,1.5]])if(clearOf(x,z,6*s,8*s))house.put([x,0,z],{size:s,yaw,room:10});
    const party=o('party',300,14);for(const [x,z] of [[-14.6,13],[14.6,13],[-14.6,-17],[14.6,-17],[-6,-23],[6,-23]])party.put([x,0,z],{size:1.5,yaw:rnd()*6,sway:.03});
    const shade=o('parasol',300,6);for(const [x,z] of [[-19.5,-6],[19.5,-9],[20,5]])shade.put([x,0,z],{size:1.25,yaw:rnd()*6});
    S.toys=[o('badeend',300,4),o('strandbal',300,4)];S.toys[0].put([-5.6,.0,-11],{size:1.5,yaw:2.6,bob:.09,sway:.05});S.toys[0].put([7.2,.0,4],{size:1.1,yaw:-2.2,bob:.08,sway:.05});S.toys[1].put([6.4,-.12,-13.2],{size:1.5,spin:.3,bob:.10});S.toys[1].put([-17.2,0,7],{size:1.6,dye:null});
    // Friends who came to look, on the edge of the pool.
    for(const [kind,x,z,yaw] of [['konijn',-12.8,-9.5,-PI/2],['eekhoorn',12.8,-6.5,PI/2],['eenhoorn',-13.4,-1.5,-PI/2-.2],['rex',13.4,.2,PI/2+.2]]){const b=beast(kind);b.root.position.set(x,0,z);b.root.rotation.y=yaw;b.home=[x,0,z];b.yaw=yaw;b.fan=true;W.scene.add(b.root);S.beasts.push(b)}
  }

  /* ---- In the chute ------------------------------------------------------------------------------------------------------- */
  // A piece of cloth on the surface of the chute. uv runs from 0 to 1 along it and across it.
  function patch(i,a,len,wide,high,n=12,m=8,g=new THREE.BufferGeometry()){
    const P=g.attributes.position?.array||new Float32Array(3*(n+1)*(m+1)),out=[0,0,0];let k=0;
    for(let x=0;x<=n;x++)for(let y=0;y<=m;y++){const q=lim(i+x/n*len,0,tr.n-1),r=tr.r[floor(q)];point(tr,q,a+(y/m-.5)*wide/r,high,out);P[k++]=out[0];P[k++]=out[1];P[k++]=out[2]}
    if(!g.attributes.position){
      const U=[],I=[];for(let x=0;x<=n;x++)for(let y=0;y<=m;y++){U.push(x/n,y/m);if(x<n&&y<m){const j=x*(m+1)+y;I.push(j,j+m+1,j+1,j+1,j+m+1,j+m+2)}}
      g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(U),2));g.setIndex(I);
    }
    g.attributes.position.needsUpdate=true;return g;
  }
  const flat='varying vec2 at;varying float vD;void main(){at=uv;vec4 e=modelViewMatrix*vec4(position,1.);vD=-e.z;gl_Position=projectionMatrix*e;}',cloth={transparent:true,depthWrite:false,side:THREE.DoubleSide};
  function lying(){
    S.padPaint=W.paint(flat,`varying vec2 at;varying float vD;uniform float time;uniform vec3 lane[7];
      void main(){vec2 p=vec2(at.x*7.,(at.y-.5)*3.4);float x=abs(p.y),k=p.x*.62-x*.52-time*2.4,f=fract(k),w=fwidth(k),on=smoothstep(.0,w,f)*smoothstep(.56+w,.56,f);
        vec2 b=abs(vec2(p.x-3.5,p.y))-vec2(3.3,1.55)+.7;float r=length(max(b,0.))-.7,e=fwidth(r),in1=1.-smoothstep(-e,e,r),line=smoothstep(.16+e,.16,abs(r+.12));
        vec3 c=mix(vec3(1.,.16,.52),vec3(1.,.42,.10),at.x);c=mix(c,vec3(1.,.96,.45),on*.95);c=mix(c,vec3(1.),line);
        gl_FragColor=vec4(c*1.15,in1*.96*smoothstep(190.,120.,vD));`,{lane:v(W.rainbow.map(hex))},cloth);
    S.goo=W.paint(flat,`varying vec2 at;varying float vD;uniform float time;uniform sampler2D fluff;
      void main(){vec2 p=(at-.5)*2.;float a=atan(p.y,p.x),r=length(p)*(1.+.13*sin(a*5.+time*1.3)+.09*sin(a*3.-time)+.05*sin(a*9.+2.)),w=fwidth(r),in1=1.-smoothstep(.82-w,.82+w,r);
        vec3 c=mix(vec3(.42,.92,.18),vec3(.20,.70,.14),smoothstep(.2,.85,r));float b=length(fract(p*2.3+vec2(time*.10,0.))-.5);c=mix(c,vec3(.72,1.,.40),smoothstep(.22,.18,b)*step(r,.72));c=mix(c,vec3(1.),smoothstep(.10,.06,length(p-vec2(-.3,-.32)))*.9);c=mix(c,vec3(.10,.36,.12),smoothstep(.09+w,.05,abs(r-.80)));
        gl_FragColor=vec4(c,in1*smoothstep(190.,120.,vD));`,{fluff:v(W.gl.art.fluff)},cloth);
    for(const o of tr.items){
      if(o.kind==='pad')o.mesh=mesh(patch(o.i-.6,o.a,o.len+1.4,3.4,.05,12,8),S.padPaint,4,false);
      if(o.kind==='slime')o.mesh=mesh(patch(o.i-.8,o.a,o.len+1.4,3.2,.06,10,8),S.goo,4,false);
    }
    S.star=new Flock('star',1,90,{paint:C.made.bright});S.big=new Flock('star',1,12,{paint:C.made.bright});
    // The shadow under the ring.
    S.shade=mesh(patch(7,0,3,3,.045,6,6),W.paint('varying vec2 at;void main(){at=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}','varying vec2 at;uniform float power;void main(){float r=length((at-.5)*2.);gl_FragColor=vec4(.07,.03,.22,power*(1.-smoothstep(.55,1.,r)));',{power:v(.5)},{transparent:true,depthWrite:false}),4);
  }
  // Gates over the jumps. They glow orange, and green as soon as somebody is fast enough.
  function arcTube(i,rad,q0,q1,thick){
    const b=new W.Bag(),x=W.axes(i),r=tr.r[i],mid=x.P.map((p,j)=>p+x.U[j]*r),n=40,m=10;let was=-1;
    for(let k=0;k<=n;k++){
      const q=mix(q0,q1,k/n),out=x.P.map((_,j)=>x.R[j]*sin(q)-x.U[j]*cos(q)),c=mid.map((p,j)=>p+out[j]*rad),first=b.n;
      for(let j=0;j<=m;j++){const a=j/m*TAU,d=out.map((o,z)=>o*cos(a)+x.T[z]*sin(a));b.add(c.map((p,z)=>p+d[z]*thick),d,q*rad,a,0,0)}
      if(was>=0)b.join(was,first,m+1,false);was=first;
    }
    return b.shape();
  }
  function gates(){
    const tube='attribute vec4 way;varying vec4 vWay;varying vec3 vN,vW;void main(){vWay=way;vN=normal;vW=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}';
    const glow=(a,b)=>W.paint(tube,W.light+'varying vec4 vWay;varying vec3 vN,vW;uniform vec3 one,two;uniform float time;void main(){vec3 to=cameraPosition-vW;float d=length(to),k=fract(vWay.x*.32+vWay.y*.159-time*.9),w=fwidth(k);vec3 c=mix(one,two,smoothstep(.0,w,k)*smoothstep(.5+w,.5,k));gl_FragColor=vec4(away(lit(c,normalize(vN),to/d,1.,.7,.4,.62),d),1.);',{one:v(hex(a)),two:v(hex(b))});
    S.amber=glow('#ff8a1f','#fff0b0');S.green=glow('#1fd061','#eaffb8');S.joy=W.paint(tube,W.light+'varying vec4 vWay;varying vec3 vN,vW;uniform vec3 lane[7];uniform float time;void main(){vec3 to=cameraPosition-vW;float d=length(to),k=vWay.x*.55-time*2.,i=floor(k),f=fract(k);vec3 c=mix(lane[int(mod(i,7.))],vec3(1.,.97,.85),smoothstep(.80,.84,f));gl_FragColor=vec4(away(lit(c,normalize(vN),to/d,1.,.7,.4,.45),d),1.);',{lane:v(W.rainbow.map(hex))});
    const tall=(i,rad)=>{const k=(rad+.30);return k};
    for(const j of tr.jumps){
      j.gates=[2,16].map((back,k)=>{const i=j.lip-back,rad=tr.r[i]+(k?1.25:1.7);return [S.amber,S.green].map((m,q)=>{const g=arcTube(i,rad,1.32,TAU-1.32,.30),o=mesh(g,m,0,false),l=mesh(g,W.gl.edge,0,false);o.visible=l.visible=!q;return [o,l]})});
      const i=j.lip-2,x=W.axes(i),R=tr.r[i]+1.7;j.star=x.P.map((p,k)=>p+x.U[k]*(tr.r[i]+R+.4));j.at=i;j.ok=false;
      const e=min(tr.n-2,j.land+9);const o=arcTube(e,tr.r[e]+1.5,1.75,TAU-1.75,.34);mesh(o,S.joy,0,false);mesh(o,W.gl.edge,0,false);
    }
    // Rainbow hoops around the entrance of every looping and corkscrew.
    for(const l of tr.loops){const i=max(2,l.from-3),g=arcTube(i,tr.r[i]+1.4,1.62,TAU-1.62,.30);mesh(g,S.joy,0,false);mesh(g,W.gl.edge,0,false)}
    S.lamp=new Flock('star',1,6,{paint:C.made.bright});
  }
  function ready(j,on){if(j.ok===on)return;j.ok=on;for(const g of j.gates)g.forEach((pair,q)=>pair.forEach(o=>o.visible=on?q===1:q===0))}

  /* ---- Glitter, drops and confetti ------------------------------------------------------------------------------------------ */
  // Kinds: 0 a soft light, 1 a star, 2 confetti, 3 a drop, 4 a ring.
  function sparkles(){
    const n=W.gl.small?420:700,g=new THREE.BufferGeometry(),P=new Float32Array(3*n),F=new Float32Array(4*n),K=new Float32Array(3*n);for(const [k,a,s] of [['position',P,3],['form',F,4],['tint',K,3]])g.setAttribute(k,new THREE.BufferAttribute(a,s).setUsage(THREE.DynamicDrawUsage));
    S.dots={n,g,P,F,K,next:0,list:Array.from({length:n},()=>({life:0}))};
    const o=new THREE.Points(g,W.paint('attribute vec4 form;attribute vec3 tint;uniform vec2 view;varying vec4 vF;varying vec3 vC;void main(){vF=form;vC=tint;vec4 e=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*e;gl_PointSize=clamp(form.x*view.y*projectionMatrix[1][1]*.5/-e.z,0.,view.y*.25);if(form.y<=0.)gl_Position=vec4(2.,2.,2.,1.);}',
      `varying vec4 vF;varying vec3 vC;void main(){vec2 p=(gl_PointCoord-.5)*2.;float s=sin(vF.w),c=cos(vF.w);p=mat2(c,-s,s,c)*p;float r=length(p),a=0.;vec3 o=vC;
        if(vF.z<.5){a=pow(max(0.,1.-r),1.6);o=mix(o,vec3(1.),smoothstep(.5,0.,r)*.7);}
        else if(vF.z<1.5){float k=atan(p.y,p.x),q=abs(fract(k/1.2566371)-.5)*2.;a=smoothstep(.06,-.06,r-mix(.95,.46,q));o=mix(o,vec3(1.),smoothstep(.6,.1,r)*.55);}
        else if(vF.z<2.5){a=step(abs(p.x),.62)*step(abs(p.y),.36+.30*abs(sin(vF.w*2.3)));o*=.80+.35*abs(cos(vF.w*1.7));}
        else if(vF.z<3.5){a=smoothstep(1.,.80,r)*.92;o=mix(o,vec3(1.),smoothstep(.55,.2,length(p-vec2(-.3,-.35))));}
        else a=smoothstep(.14,.05,abs(r-.82));
        gl_FragColor=vec4(o,a*vF.y);if(gl_FragColor.a<.01)discard;`,{},{transparent:true,depthWrite:false}));o.frustumCulled=false;o.renderOrder=7;W.scene.add(o);
  }
  // p place, d speed, size, life in seconds, kind, colour, drag, fall
  function spark(p,d,{size=.2,life=.7,kind=0,color=[1,.9,.5],drag=1.5,fall=0,spin=0,grow=0}={}){
    const S1=S.dots,o=S1.list[S1.next];S1.next=(S1.next+1)%S1.n;o.x=p[0];o.y=p[1];o.z=p[2];o.a=d[0];o.b=d[1];o.c=d[2];o.size=size;o.life=o.all=life;o.kind=kind;o.tint=color;o.drag=drag;o.fall=fall;o.spin=spin;o.turn=random()*6;o.grow=grow;
  }
  function burst(p,n,power,o={},base=[0,0,0]){for(let k=0;k<n;k++){const a=random()*TAU,z=random()*2-1,r=Math.sqrt(1-z*z),q=power*(.4+random()*.8);spark(p,[base[0]+cos(a)*r*q,base[1]+z*q+(o.lift||0),base[2]+sin(a)*r*q],{...o,color:o.colors?o.colors[k%o.colors.length]:o.color,size:(o.size||.2)*(.6+random()*.8),life:(o.life||.7)*(.6+random()*.7),spin:(random()-.5)*(o.spin||0)})}}
  function glitter(dt){
    const {list,P,F,K,g}=S.dots;let any=false;
    list.forEach((o,i)=>{
      if(o.life<=0){if(F[4*i+1]){F[4*i+1]=0;any=true}return}any=true;o.life-=dt;const k=max(0,o.life/o.all),q=exp(-o.drag*dt);o.a*=q;o.b=o.b*q-o.fall*dt;o.c*=q;o.x+=o.a*dt;o.y+=o.b*dt;o.z+=o.c*dt;o.turn+=o.spin*dt;
      P[3*i]=o.x;P[3*i+1]=o.y;P[3*i+2]=o.z;F[4*i]=o.size*(o.grow?1+(1-k)*o.grow:o.kind===2?1:.35+.65*min(1,k*2));F[4*i+1]=o.kind===4?k:min(1,k*2.5);F[4*i+2]=o.kind;F[4*i+3]=o.turn;K[3*i]=o.tint[0];K[3*i+1]=o.tint[1];K[3*i+2]=o.tint[2];
    });
    if(any)for(const k of ['position','form','tint'])g.attributes[k].needsUpdate=true;
  }
  // Dust, mist and wind: short lines that stay where they are while we rush past. They live in a box around the camera.
  function dust(){
    const n=W.gl.small?90:150,P=[],Q=[],I=[];for(let i=0;i<n;i++){const s=[rnd(),rnd(),rnd()];for(const [x,y] of [[-1,0],[1,0],[1,1],[-1,1]]){P.push(...s);Q.push(x,y)}const k=4*i;I.push(k,k+1,k+2,k,k+2,k+3)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(Q),2));g.setIndex(I);
    S.dust={way:v(V()),power:v(0)};
    mesh(g,W.paint(`uniform vec3 way;uniform float power,line,night;uniform vec2 view;varying vec2 at;varying float vA;
      void main(){at=uv;vec3 box=vec3(46.,34.,46.),c=cameraPosition,p=mod(position*box-c,box)-box*.5;float d=length(p);vec3 b=p-way*uv.y;vec4 e=projectionMatrix*viewMatrix*vec4(c+p,1.),f=projectionMatrix*viewMatrix*vec4(c+b,1.),g=mix(e,f,uv.y);
        vec2 s=normalize((f.xy/max(f.w,.01)-e.xy/max(e.w,.01))*view+1e-4);g.xy+=vec2(-s.y,s.x)*uv.x*line*1.1/view*g.w*(.5+fract(position.x*7.)*1.2);vA=power*smoothstep(23.,14.,d)*smoothstep(3.5,8.,d)*step(.4,e.w)*step(.4,f.w);gl_Position=vA<=0.?vec4(2.,2.,2.,1.):g;}`,
      'varying vec2 at;varying float vA;uniform float night;void main(){gl_FragColor=vec4(mix(vec3(1.),vec3(.80,.92,1.),night),vA*(1.-abs(at.x))*smoothstep(0.,.12,at.y)*smoothstep(1.,.3,at.y));',S.dust,{transparent:true,depthWrite:false}),6);
  }

  /* ---- The start ------------------------------------------------------------------------------------------------------------- */
  function start(){
    const p=row(tr.P,0),t=row(tr.T,0),f=unit([t[0],0,t[2]]),yaw=Math.atan2(-f[0],-f[2]),deck=C.solid('dek'),gate=S.gate=C.solid('poort');S.yaw=yaw;S.front=f;
    deck.position.set(p[0]-f[0]*5.0,p[1]-.05,p[2]-f[2]*5.0);deck.rotation.y=yaw;gate.position.set(...plus(row(tr.P,17),row(tr.U,17),.6));gate.rotation.y=yaw;W.scene.add(deck,gate);
    const from=tr.def.from,behind=(d,u,s=0)=>[p[0]-f[0]*d+f[2]*-s,p[1]+u,p[2]-f[2]*d+f[0]*s];S.home=from;
    if(tr.def.id==='maan')S.moon=orb(behind(300,64,4),80,{yaw:yaw+PI+.01,tilt:-.12});
    // On higher slides the moon, and even Saturn, are passed on the way.
    else{S.moon=onTheWay(1080,82,o=>orb(o.p,82,{yaw:o.yaw,tilt:-.05}));}
    const saturn=q=>{const o=orb(q.p,64,{style:1,face:1,tint:['#ffd9a0','#ffc07a','#fff0cf','#ff9f86'],yaw:q.yaw,glow:'#ffd9a0',big:.66});rings(o,1.36,2.25);return o};
    if(tr.def.id==='sterren'){
      // The highest slide starts between the stars.
      S.pals.push(pal(behind(300,74,4),92,3,'#ffd02a'),pal(behind(390,196,-150),52,0,'#ff7eb6'),pal(behind(400,60,-250),62,1,'#5cc8ff'),pal(behind(420,210,210),58,2,'#a98bff'),pal(behind(380,40,260),50,0,'#7fe07a'));
      const list=rows(1380,9999),kinds=['#ffd02a','#ff9a3c','#ff7eb6','#5cc8ff','#7fe07a','#a98bff'];for(let k=0;k<9;k++){const size=6+rnd()*12,q=beside(list,size+14,size+70,size+12,[-.2,.8]);if(q)S.pals.push(pal(q.p,size,floor(rnd()*4),kinds[k%6]))}
    }
    if(tr.def.id==='saturnus')S.saturn=saturn({p:behind(330,88,4),yaw:yaw+PI+.01});else if(tr.def.id==='sterren')S.saturn=onTheWay(1330,150,saturn);
  }
  // A big ball beside the slide at some height, where no part of the slide comes near.
  function onTheWay(y,space,make){
    let list=rows(y-60,y+60),best=null;if(!list.length)return null;
    for(let k=0;k<200;k++){const i=list[floor(rnd()*list.length)],side=k%2?1:-1,d=space+22+rnd()*70,p=row(tr.P,i),r=row(tr.R,i),t=row(tr.T,i),q=unit([r[0],0,r[2]]),at=[p[0]+q[0]*side*d+t[0]*40,p[1]+(rnd()-.4)*50,p[2]+q[2]*side*d+t[2]*40],far=room(at);if(far>space+16&&(!best||far<best.far))best={p:at,far,i}}
    if(!best)return null;const i=max(0,best.i-70);best.yaw=Math.atan2(tr.P[3*i]-best.p[0],tr.P[3*i+2]-best.p[2]);return make(best);
  }

  /* ---- Making it all, and one picture -------------------------------------------------------------------------------------------- */
  function build(def){
    tr=W.tr;rnd=seeded(def.id.charCodeAt(0)*131+tr.n);const time=W.gl.u.time;
    S={flocks:[],beasts:[],pals:[],poles:[],dusk:v(0),def};
    S.soft=C.clay({shine:0,rim:.10,glow:.13});S.fire=C.clay({glow:.95,shine:0});S.glass=C.bubble();
    S.candy=W.paint('attribute vec4 paint;varying vec3 vN,vW,vO;varying float vA;void main(){vec4 w=instanceMatrix*vec4(position,1.);vW=w.xyz;vN=mat3(instanceMatrix)*normal;vO=position;vA=atan(position.x,position.z);gl_Position=projectionMatrix*viewMatrix*w;}',W.light+`varying vec3 vN,vW,vO;varying float vA;void main(){vec3 to=cameraPosition-vW;float d=length(to),k=vW.y*.30+atan(vO.x,vO.z)/6.2831853,w=fwidth(vW.y*.30)+.01,q=abs(fract(k)-.5)*2.;vec3 c=mix(vec3(1.,.97,.90),vec3(1.,.25,.38),mix(smoothstep(.5-w,.5+w,q),.5,smoothstep(.4,1.,w)));gl_FragColor=vec4(away(lit(c,normalize(vN),to/d,1.,.5,.3,.05),d),1.);`);
    if(!W.gl.shape.vlam){
      const flame=new THREE.BufferGeometry(),n=12,P=[],N=[],I=[],K=[],rows=[[.24,0,'#fff6c0'],[.30,-.35,'#ffe04a'],[.20,-1.0,'#ff9a1f'],[.02,-1.8,'#ff4a2a']];rows.forEach(([r,y,c],j)=>{const q=hex(c);for(let i=0;i<=n;i++){const a=i/n*TAU;P.push(sin(a)*r,y,cos(a)*r);N.push(sin(a),0,cos(a));K.push(...[q.r,q.g,q.b].map(x=>x**(1/2.2)*255),255);if(j&&i<n){const k=j*(n+1)+i;I.push(k-n-1,k,k+1,k-n-1,k+1,k-n)}}});
      flame.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));flame.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(N),3));flame.setAttribute('paint',new THREE.BufferAttribute(new Uint8Array(K),4,true));flame.setIndex(I);own('vlam',flame);
      const tube=(r0,r1,n=14,cap)=>{const g=new THREE.BufferGeometry(),P=[],N=[],I=[];for(let i=0;i<=n;i++){const a=i/n*TAU;for(const [r,y] of [[r0,0],[r1,1]]){P.push(sin(a)*r,y,cos(a)*r);N.push(sin(a),0,cos(a))}if(i<n){const k=2*i;I.push(k,k+2,k+1,k+1,k+2,k+3)}}if(cap){const m=P.length/3;P.push(0,1,0);N.push(0,1,0);for(let i=0;i<=n;i++){const a=i/n*TAU;P.push(sin(a)*r1,1,cos(a)*r1);N.push(0,1,0);if(i<n)I.push(m,m+1+i,m+2+i)}}g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(N),3));g.setIndex(I);return g};
      own('staak',tube(1,1));const f=tube(1,.72,18,true);f.scale?.(1,.5,1);own('voetje',f,'#ffc31f');
    }
    ground();start();hold();drift();aurora();rainbow();countryside();lying();gates();sparkles();dust();sun(def.sun?.[0]??13,def.sun?.[1]??11.5);comet();
    S.ship=C.ufo();W.scene.add(S.ship.root);return S;
  }
  // What only shows at some heights.
  function draw(dt,c){
    if(!S)return;const cam=W.camera.position,t=W.gl.u.time.value,dir=H.d??=V();W.camera.getWorldDirection(dir);const y=cam.y;
    S.dusk.value=.85*ease((800-y)/140)*ease((y-430)/120);const show=ease((240-y)/28);S.land.visible=show>0;S.land.material.transparent=show<1;S.wet.show.value=show;for(const o of S.pals)o.visible=y>1150&&o.position.distanceTo(cam)<900;
    for(const o of [S.moon,S.saturn])if(o?.userData.glow){const d=o.position.distanceTo(cam)/o.scale.x;o.userData.glow.visible=y>420&&d>1.9;o.userData.glow.material.uniforms.near.value=ease((d-1.9)/1.6)}
    for(const f of S.flocks){
      if(f===S.star||f===S.big||f===S.lamp||f===S.birds?.body||f===S.birds?.wing)continue;
      if(f===S.flames)for(const o of f.items)o.size=[1.7*(1+.1*sin(t*31+o.phase*9)),1.7*(.85+.35*abs(sin(t*23+o.phase*5))),1.7*(1+.1*sin(t*31+o.phase*9))];
      if(f===S.mills)for(const o of f.items)o.roll=t*.7+o.phase;
      f.draw(t,cam,dir);
    }
    birds(t,cam);for(const b of S.beasts)play(b,dt,t,cam);
    if(c)treasure(c,t);
    glitter(dt);comets(dt,dir);
    for(const r of S.wet.ring.value)r.z+=dt;
  }
  function birds(t,cam){
    const {body,wing,list}=S.birds;for(const b of list){
      const a=t*.12+b.p[0],x=b.p[0]+sin(a)*16,z=b.p[2]+cos(a)*16,yaw=a+PI/2+PI,s=sin(yaw),q=cos(yaw),X=x+b.off[0]*q+b.off[2]*s,Z=z-b.off[0]*s+b.off[2]*q,Y=b.p[1]+b.off[1]+sin(t*1.3+b.phase)*.3;
      if(hypot(X-cam.x,Y-cam.y,Z-cam.z)>340)continue;const m=matrix([X,Y,Z],3.4,yaw,0,0,b.m??=new THREE.Matrix4());body.crowd.add(m);
      const flap=.15+.75*sin(t*8+b.phase);for(const k of [0,1]){(H.w??=new THREE.Matrix4()).copy(m).multiply(matrix([0,.22,-.02],1.25,0,0,(k?PI:0)+(k?-1:1)*flap,H.w2??=new THREE.Matrix4()));wing.crowd.add(H.w)}
    }
    body.crowd.flush();wing.crowd.flush();
  }
  function play(b,dt,t,cam){
    const d=hypot(b.home[0]-cam.x,b.home[1]-cam.y,b.home[2]-cam.z);b.root.visible=d<(b.fan?170:190);if(!b.root.visible)return;b.t+=dt;const k=b.t;
    if(b.fan){const hop=S.cheer?abs(sin(k*7+b.home[0])):max(0,sin(k*1.3+b.home[0])-.9)*3;b.root.position.y=hop*.7;b.head.rotation.x=-.12+sin(k*3)*.06;b.head.rotation.z=sin(k*2.2)*.08}
    else{b.root.position.y=b.home[1]+sin(k*.9)*.5;b.body.rotation.set(sin(k*.7)*.16,sin(k*.5)*.5,sin(k*.6)*.22);b.head.rotation.set(sin(k*1.7)*.12-.05,sin(k*1.1)*.4,0)}
    b.legs.forEach((o,i)=>{o.rotation.x=sin(k*(b.fan?3:4.2)+i*1.7)*(b.fan?.05:.38)});if(b.tail)b.tail.rotation.y=sin(k*6)*.3;
  }
  // Stars that turn, and the lamps of the gates.
  function treasure(c,t){
    const {items}=tr,m=H.i??=new THREE.Matrix4();
    for(let k=max(0,c.row-12);k<items.length&&items[k].i<c.i+175;k++){
      const o=items[k];if(o.kind!=='star'&&o.kind!=='big'||c.taken.has(k)||o.i<c.i-5)continue;const i=min(tr.n-1,floor(o.i)),big=o.kind==='big',s=(big?2.1:1.12)*lim(1-(c.i-2.5-o.i)/3);if(s<.2)continue;
      o.up??=o.air?[0,1,0]:unit(plus(row(tr.U,i).map(q=>q*cos(o.a||0)),row(tr.R,i),-sin(o.a||0)));frameAt(o.p,o.up,row(tr.T,i),s*(1+.05*sin(t*5+k)),t*2.4+k*.35,m);
      (big?S.big:S.star).crowd.add(m,big?(o.tone??=hex('#fff')).setHSL((t*.35+k)%1,1,.62):null);
    }
    S.star.crowd.flush();S.big.crowd.flush();
    for(const j of tr.jumps)if(abs(j.lip-c.i)<220){frameAt(j.star,row(tr.U,j.at),row(tr.T,j.at),2.3+.12*sin(t*6),sin(t*1.6)*.3,m);S.lamp.crowd.add(m,j.ok?S.go??=hex('#48f07c'):S.stop??=hex('#ffb03a'))}
    S.lamp.crowd.flush();
  }
  function frameAt(p,up,ahead,size,turn,m){
    const y=(H.y??=V()).set(...up),z=(H.z??=V()).set(-ahead[0],-ahead[1],-ahead[2]),x=(H.x??=V()).crossVectors(y,z).normalize();z.crossVectors(x,y);m.makeBasis(x,y,z);
    if(turn)m.multiply((H.t??=new THREE.Matrix4()).makeRotationY(turn));m.scale((H.s??=V()).setScalar(size));m.elements[12]=p[0];m.elements[13]=p[1];m.elements[14]=p[2];return m;
  }
  function shadow(i,a,far,size=3){const o=S.shade;o.visible=far<14;if(!o.visible)return;patch(i-size/2,a,size,size,.045,6,6,o.geometry);o.material.uniforms.power.value=.50*(1-ease(far/14))}
  function ripple(x,z){const r=S.wet.ring.value;r.unshift(r.pop());r[0].set(x,z,0)}
  function close(){S=null}
  return {build,draw,spark,burst,ready,shadow,ripple,patch,beast,room,close,frameAt,get S(){return S}};
})();
