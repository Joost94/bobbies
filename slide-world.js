'use strict';
// Glijbaan, part 3. The picture: space, the earth that grows while you fall towards it, and the chute itself.
const SlideWorld=(()=>{
  const {lim,ease,mix,RAD}=Slides,TAU=Math.PI*2,{sin,cos,floor,round,min,max,abs,exp,hypot,PI}=Math;
  const hex=c=>new THREE.Color(c),V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const rainbow=['#ff4f74','#ff9a33','#ffe04a','#6fe376','#3cc9ff','#7470fd','#d877f4'];
  let gl=null,scene=null,tr=null;

  /* ---- Light ----------------------------------------------------------------------------- */
  // Every surface uses the same light: a broad lit side, coloured shade, a pale rim and a hard white shine.
  const light=`uniform vec3 sun,beam,above,below,haze;uniform float fog;
    vec3 lit(vec3 paint,vec3 n,vec3 eye,float open,float shine,float rim,float glow){
      float d=smoothstep(-.05,.72,dot(n,sun)),edge=1.-max(0.,dot(n,eye));
      vec3 c=paint*(mix(below,above,n.y*.5+.5)+beam*d)*mix(vec3(.46,.40,.68),vec3(1.),open)+paint*rim*edge*edge*edge;
      c+=vec3(1.,.98,.92)*smoothstep(.25,.75,pow(max(0.,dot(n,normalize(eye+sun))),70.))*shine;
      return mix(c,paint*1.15,glow);
    }
    vec3 away(vec3 c,float d){return mix(haze,c,exp(-d*fog));}`;
  const finish='\n#include <colorspace_fragment>\n}';

  /* ---- Opening and closing ---------------------------------------------------------------- */
  const LINEAR=1006;
  function open(canvas){
    if(gl)return true;
    if(typeof THREE==='undefined')return false;
    let renderer;
    try{renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})}catch{return false}
    const v=x=>({value:x});
    gl={renderer,quality:1,w:1,h:1,shape:{},ready:[],small:min(screen.width,screen.height)<700,sharp:min(8,renderer.capabilities.getMaxAnisotropy()),
      u:{view:v(new THREE.Vector2(1,1)),line:v(2),dark:v(hex('#2a2355')),time:v(0),sun:v(V(.64,.74,.12).normalize()),beam:v(hex('#fff')),above:v(hex('#fff')),below:v(hex('#fff')),haze:v(hex('#bfe6ff')),fog:v(0),night:v(1),lamp:v(1)}};
    renderer.autoClear=true;
    const picture=(url,o={})=>{
      const im=new Image(),t=new THREE.Texture(im);t.colorSpace=THREE.SRGBColorSpace;Object.assign(t,o);
      gl.ready.push(new Promise(done=>{im.onload=()=>{t.needsUpdate=true;done()};im.onerror=done;im.src=url}));return t;
    };
    const soft={generateMipmaps:false,minFilter:LINEAR,wrapS:THREE.RepeatWrapping},sharp={anisotropy:gl.sharp};
    gl.art={space:picture(SlideModels.art.space,soft),world:picture(SlideModels.art.world,sharp),europe:picture(SlideModels.art.europe,sharp),home:picture(SlideModels.art.home,sharp),clouds:picture(SlideModels.art.clouds,{wrapS:THREE.RepeatWrapping,colorSpace:''}),moon:picture(SlideModels.art.moon,sharp),faces:picture(SlideModels.art.faces,sharp),fluff:fluff()};
    gl.camera=new THREE.PerspectiveCamera(62,1,.25,7000);
    return true;
  }
  function close(){
    if(!gl)return;
    clear(true);for(const o of [...Object.values(gl.shape),...Object.values(gl.art),gl.chute,gl.glass,gl.edge])o?.dispose?.();gl.renderer.dispose();
    // The next renderer gets the same canvas, and expects these two switches off.
    const c=gl.renderer.getContext();c.pixelStorei(c.UNPACK_FLIP_Y_WEBGL,false);c.pixelStorei(c.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl=scene=tr=null;
  }
  // Shapes that several scenes share stay, until everything goes. A crowd only throws away what is its own.
  function clear(all=false){
    if(!scene)return;
    scene.traverse(o=>{
      const g=o.geometry,m=o.material;if(o.isInstancedMesh)o.dispose();
      if(g&&(all||!g.userData.keep)){if(g.userData.base&&!all){for(const k in g.userData.base.attributes)g.deleteAttribute(k);g.setIndex(null)}g.dispose()}
      if(m&&(all||!m.userData.keep)){if(all)for(const u of Object.values(m.uniforms||{}))if(u.value?.isTexture)u.value.dispose();m.dispose()}
    });scene=null;
  }
  const canvas=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);return c};
  // Cloudy noise that repeats without a seam, for clouds, water and fields.
  function fluff(){
    const N=256,all=new Float32Array(N*N);let amp=1,seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
    for(let cells=6;cells<=96;cells*=2,amp*=.55){
      const g=Float32Array.from({length:cells*cells},rnd);
      for(let y=0;y<N;y++)for(let x=0;x<N;x++){
        const X=x/N*cells,Y=y/N*cells,a=floor(X),b=floor(Y),s=ease(X-a),t=ease(Y-b),A=(a+1)%cells,B=(b+1)%cells*cells,b0=b*cells;
        all[y*N+x]+=amp*mix(mix(g[b0+a],g[b0+A],s),mix(g[B+a],g[B+A],s),t);
      }
    }
    let lo=1e9,hi=-1e9;for(const v of all){lo=min(lo,v);hi=max(hi,v)}
    const t=new THREE.CanvasTexture(canvas(N,N,c=>{const im=c.createImageData(N,N);all.forEach((v,i)=>{const q=255*(v-lo)/(hi-lo);im.data[4*i]=im.data[4*i+1]=im.data[4*i+2]=q;im.data[4*i+3]=255});c.putImageData(im,0,0)}));
    t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;
  }
  const paint=(vertexShader,fragmentShader,uniforms={},more={})=>new THREE.ShaderMaterial({vertexShader,fragmentShader:fragmentShader+finish,uniforms:{...gl.u,...uniforms},...more});

  /* ---- Space, stars and the earth ---------------------------------------------------------- */
  // Home on the globe. The slide ends there, and north lies ahead.
  const HOME=[52.1*RAD,5.2*RAD],small=900;
  // The earth is drawn as a ball whose top is the garden. It grows while we come closer, until the horizon is flat.
  const ball=y=>small*exp(7.67*max(0,1-y/1000)**2.2);
  const dome='varying vec3 way;void main(){way=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}';
  function heavens(){
    const back={side:THREE.BackSide,depthWrite:false},ballShape=new THREE.SphereGeometry(100,24,16),add=(m,order)=>{const o=new THREE.Mesh(ballShape,m);o.frustumCulled=false;o.renderOrder=order;scene.add(o);return o};
    add(paint(dome,`varying vec3 way;uniform sampler2D space;uniform float night;
      void main(){vec3 d=normalize(way);vec3 c=texture2D(space,vec2(atan(d.x,-d.z)/6.2831853+.5,asin(d.y)/3.14159265+.5)).rgb;gl_FragColor=vec4(c*1.25*night,1.);`,{space:{value:gl.art.space}},back),-30);
    stars();
    const v=x=>({value:x}),[la,lo]=HOME,up=[cos(la)*cos(lo),cos(la)*sin(lo),sin(la)],east=[-sin(lo),cos(lo),0],north=[-sin(la)*cos(lo),-sin(la)*sin(lo),cos(la)];
    const e=scene.userData.earth={centre:v(V()),size:v(small),c2:v(1),edge:v(0),halo:v(.02),sky:v(0),cover:v(0),near:v(0),land:v(0),
      globe:v([...east,...up,...north.map(x=>-x)]),world:v(gl.art.world),europe:v(gl.art.europe),home:v(gl.art.home),clouds:v(gl.art.clouds),fluff:v(gl.art.fluff)};
    add(paint(dome,`varying vec3 way;uniform vec3 centre,sun,haze;uniform float size,c2,edge,halo,sky,cover,near,land,time,fog,night;uniform mat3 globe;uniform sampler2D world,europe,home,clouds,fluff;
      float inside(vec2 p){vec2 q=smoothstep(vec2(0.),vec2(.10),p)*smoothstep(vec2(0.),vec2(.10),1.-p);return q.x*q.y;}
      float puff(vec2 g,vec2 uv){return texture2D(clouds,uv).r*.95+(texture2D(fluff,g/52.).r-.5)*.34+(texture2D(fluff,g/13.+.3).r-.5)*.34+(texture2D(fluff,g/3.1+.6).r-.5)*.27+(texture2D(fluff,g/.8+.1).r-.5)*.20;}
      void main(){
        vec3 d=normalize(way);float l=length(centre),b=dot(d,centre),disc=b*b-c2,up=acos(clamp(b/l,-1.,1.))-edge,w=fwidth(up);
        // The sky: pale at the horizon, blue above, and only a thin glowing rim when seen from space.
        vec3 blue=mix(haze,vec3(.13,.55,1.),smoothstep(0.,.42,up));blue=mix(blue,vec3(.015,.20,.82),smoothstep(.25,1.35,up));
        vec3 rim=mix(vec3(.62,.93,1.),vec3(.03,.32,1.),smoothstep(0.,halo*1.7,up));
        float a=max(sky*(1.-(1.-sky)*.85*smoothstep(0.,1.1,up)),.95*exp(-max(up,0.)/halo));vec3 air=mix(rim,blue,sky);
        float hit=clamp(.5-up/w,0.,1.)*step(0.,b);
        // Where this ray meets the ball, and which place on earth that is.
        float t=c2/max(1e-3,b+sqrt(max(0.,disc)));vec3 n=normalize(d*(t/size)-centre/size),e=globe*n;
        vec2 at=vec2(atan(e.y,e.x),asin(clamp(e.z,-1.,1.)))*57.29578,uv=at/vec2(360.,180.)+.5,g=vec2((at.x-5.2)*.614,at.y-52.1);
        vec3 c=texture2D(world,uv).rgb;vec2 q=(at-vec2(-13.,37.))/vec2(46.,26.);c=mix(c,texture2D(europe,q).rgb,inside(q)*near);q=(at-vec2(2.2,50.3))/vec2(6.,3.8);c=mix(c,texture2D(home,q).rgb,inside(q)*smoothstep(.3,.8,near));
        float water=smoothstep(.10,.35,c.b-c.r),day=smoothstep(-.32,.42,dot(n,sun)),front=max(0.,dot(n,-d));
        vec2 drift=vec2(time*.0005,0.);float k=puff(g,uv+drift)+cover,k2=puff(g+sun.xz*vec2(1.,-1.)*mix(1.6,.10,near),uv+drift+vec2(.004,.004))+cover;
        c+=vec3(1.,.93,.75)*water*.75*smoothstep(.90,1.,dot(n,normalize(sun-d)));
        float cloud=smoothstep(.55,.70,k),shade=clamp(.5+(k-k2)*2.6,0.,1.);
        c=mix(c*mix(vec3(1.),vec3(.62,.66,.84),smoothstep(.55,.72,k2)*.6),mix(vec3(.60,.72,.95),vec3(1.),.35+.65*shade),cloud);
        c*=mix(vec3(.055,.07,.24),vec3(1.10,1.08,1.04),day);
        c=mix(c,mix(vec3(.10,.42,1.),vec3(.55,.88,1.),day)*mix(.45,1.,day),pow(1.-front,2.6)*(1.-.35*sky));
        c=mix(haze,c,exp(-t*fog));c=mix(c,haze,land);
        gl_FragColor=vec4(mix(air,c,hit),mix(a,1.,hit));`,e,{...back,transparent:true}),-20);
  }
  function stars(){
    const n=gl.small?900:1500,P=new Float32Array(3*n),S=new Float32Array(3*n),C=new Float32Array(3*n),g=new THREE.BufferGeometry(),tints=['#ffffff','#fff3c4','#cfe6ff','#ffd3ee','#c9fff1'].map(hex);let seed=11;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
    for(let i=0;i<n;i++){
      const y=rnd()*2-1,a=rnd()*TAU,r=Math.sqrt(1-y*y),big=i<60;P.set([r*cos(a)*90,y*90,r*sin(a)*90],3*i);S.set([big?15+rnd()*17:2.2+rnd()**4*6.5,rnd()*TAU,big?1:0],3*i);const c=tints[floor(rnd()*5)];C.set([c.r,c.g,c.b],3*i);
    }
    for(const [k,a] of [['position',P],['form',S],['tint',C]])g.setAttribute(k,new THREE.BufferAttribute(a,3));
    const o=new THREE.Points(g,paint('attribute vec3 form,tint;uniform float time,line;varying vec3 vC;varying float vB,vT;void main(){vC=tint;vB=form.z;vT=.72+.28*sin(time*(1.2+form.y*.4)+form.y*9.);vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;gl_PointSize=form.x*line*.62*(form.z>.5?.75+.25*vT:1.);}',
      `varying vec3 vC;varying float vB,vT;uniform float night;void main(){vec2 p=abs(gl_PointCoord-.5)*2.;float d=length(p),a=vB>.5?smoothstep(.34,.0,d)+.9*smoothstep(.09,.0,p.x*p.y*3.+max(p.x,p.y)*.055)*smoothstep(1.,.2,d):smoothstep(1.,.35,d);
      gl_FragColor=vec4(mix(vC,vec3(1.),smoothstep(.5,.0,d)*.8),min(1.,a)*vT*night*night);if(gl_FragColor.a<.01)discard;`,{},{transparent:true,depthWrite:false}));
    o.frustumCulled=false;o.renderOrder=-28;scene.add(o);
  }
  // What the air looks like at some height: light, haze and how much of space is still visible.
  function mood(y){
    const u=gl.u,air=ease((620-y)/300),set=(k,a,b)=>u[k].value.copy(hex(a)).lerp(hex(b),air);
    set('beam','#fff0d2','#fff2d6').multiplyScalar(mix(.98,.92,air));set('above','#a9a2ff','#e6f3ff').multiplyScalar(mix(.52,.60,air));set('below','#6f8dff','#c8d8a8').multiplyScalar(mix(.50,.52,air));
    u.haze.value.set('#c9ecff');u.fog.value=air*mix(.00035,.0011,ease((330-y)/160));u.night.value=1-ease((600-y)/230);u.lamp.value=mix(1,.35,air);
  }
  function globe(){
    // High up the earth stands further away, so the whole ball is in sight. On the way down it slides under the garden.
    const e=scene.userData.earth,c=gl.camera.position,y=max(1,c.y),R=ball(y),k=ease((y-640)/420),far=1+1.5*k,X=-c.x*far,Y=(c.y+R)*(1-.22*k),Z=-(c.z+260*k)*far,l=hypot(X,Y,Z);
    e.centre.value.set(X,-Y,Z);e.size.value=R;e.c2.value=(l-R)*(l+R);e.edge.value=Math.asin(min(1,R/l));
    e.halo.value=.016+.030*ease((1400-y)/900)+.42*ease((700-y)/330)**2;e.sky.value=ease((610-y)/290);e.cover.value=.20*ease((520-y)/240);e.near.value=ease((900-y)/380);e.land.value=y<205?1:0;
  }

  /* ---- The chute ------------------------------------------------------------------------------ */
  const THICK=.30,RAIL=.27,CHUNK=40;
  // Kinds of surface on the chute: 0 inside, 1 rail, 2 outside, 3 band.
  const chuteFront=`attribute vec4 way;varying vec4 vWay;varying vec3 vN,vW;void main(){vWay=way;vN=normal;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
  const lanes=`uniform vec3 lane[7];
    const float WIDE=.329;
    vec3 pick(float i){return lane[int(mod(i,7.))];}
    // Seven stripes that melt together when they are thinner than a pixel, with cream lines in between.
    vec3 stripes(float l,float wide){float w=min(1.,fwidth(l)+1e-4),i=floor(l),f=l-i,e=min(f,1.-f);vec3 c=mix(pick(i),pick(f<.5?i-1.:i+1.),max(0.,.5-e/w));return mix(c,vec3(1.,.95,.82),(1.-smoothstep(wide,wide+w,e))*min(1.,2.*wide/w));}`;
  function chutePaint(){
    const v=x=>({value:x}),l=v(rainbow.map(c=>hex(c)));gl.lanes=l;
    gl.chute=paint(chuteFront,light+lanes+`varying vec4 vWay;varying vec3 vN,vW;uniform float time,lamp;
      void main(){
        float s=vWay.x,k=vWay.y,part=vWay.z,ds=fwidth(s);vec3 n=normalize(vN)*(gl_FrontFacing?1.:-1.),to=cameraPosition-vW;float d=length(to);vec3 eye=to/d,c;float shine=.55,glow=0.,open=1.,rim=.30;
        if(part<.5){
          c=stripes(k/WIDE+3.5,.04);open=.84+.16*min(1.,k*k);shine=.6;
          // Polish: a long white streak high on the left side.
          float g=abs(k+.86+.03*sin(s*.21));c=mix(c,vec3(1.),(.42*smoothstep(.030,.022,g)+.30*smoothstep(.012,.006,abs(k+.77+.03*sin(s*.21))))*min(1.,.5/ds));
          float q=abs(fract(s/8.+.5)-.5)*8.,seam=(1.-smoothstep(.035,.035+ds,q))*min(1.,.12/ds);c=mix(c,c*.62,seam);
          // Pulses of light run ahead, down to the earth.
          float p=fract((s-time*52.)/78.);glow=lamp*.34*(smoothstep(.90,1.,p)+smoothstep(.10,.0,p)*.0)+.10*lamp;
        }else if(part<1.5){
          c=vec3(1.,.93,.78);float q=(fract(s/3.2)-.5)*3.2,r=length(vec2(q,vWay.y*.27)),w=fwidth(r)+.002,i=floor(s/3.2);
          float bulb=(1.-smoothstep(.17,.17+w,r))*min(1.,.5/ds);vec3 b=pick(mod(i,7.));float on=.45+.55*step(.5,fract((i-floor(time*7.))/4.));
          c=mix(c,mix(b,vec3(1.),.25*on),bulb);glow=bulb*(.35+.65*on)*max(.5,lamp);
        }else if(part<2.5){
          c=mix(vec3(.115,.055,.62),vec3(.23,.12,.86),smoothstep(-1.,1.,cos(s*.7854)));open=.85;shine=.35;
          vec2 g=vec2(s/2.6,k*2.4);vec2 f=fract(g)-.5;float h=fract(sin(dot(floor(g),vec2(12.9,78.2)))*43758.5);f-=(vec2(h,fract(h*7.3))-.5)*.5;
          c=mix(c,vec3(1.,.86,.30),(1.-smoothstep(.0,.05,abs(f.x)*abs(f.y)*9.+max(abs(f.x),abs(f.y))*.24-.03-.03*h))*step(.35,h)*min(1.,.25/ds));
        }else{c=vec3(1.,.62,.10);glow=.12*lamp;rim=.5;shine=.8;}
        gl_FragColor=vec4(away(lit(c,n,eye,open,shine,rim,glow),d),1.);`,{lane:l});
    gl.glass=paint(chuteFront,light+lanes+`varying vec4 vWay;varying vec3 vN,vW;uniform float time;
      void main(){
        float s=vWay.x,k=vWay.y,ds=fwidth(s);vec3 to=cameraPosition-vW;float d=length(to);vec3 eye=to/d,n=normalize(vN);if(dot(n,eye)<0.)n=-n;
        float edge=1.-max(0.,dot(n,eye)),l=k/WIDE+3.5,w=min(1.,fwidth(l)+1e-4),f=fract(l),e=min(f,1.-f);
        float line=(1.-smoothstep(.05,.05+w,e))*min(1.,.1/w),q=abs(fract(s/4.+.5)-.5)*4.,rib=(1.-smoothstep(.05,.05+ds,q))*min(1.,.16/ds);
        vec3 c=mix(vec3(.35,.80,1.),stripes(l,.05),.55);float a=.13+.34*edge*edge+.10*lamp0();
        c=mix(c,vec3(1.),max(line*.7,rib*.8));a=max(a,max(line*.42,rib*.62));
        float shine=smoothstep(.25,.75,pow(max(0.,dot(n,normalize(eye+sun))),60.));c=mix(c,vec3(1.),shine);a=max(a,shine*.9);
        gl_FragColor=vec4(away(c,d),a);`.replace('.10*lamp0()','0.'),{lane:l},{transparent:true,depthWrite:false,side:THREE.DoubleSide});
    // The dark contour: the same shape inside out and a little larger. Further away it gets thinner.
    gl.edge=paint(`uniform vec2 view;uniform float line,fog;varying float vD;void main(){vec4 e=modelViewMatrix*vec4(position,1.),c=projectionMatrix*e;vec3 n=normalize(normalMatrix*normal);vD=exp(e.z*fog);
      c.xy+=normalize((projectionMatrix*vec4(n,0.)).xy+1e-5)*line*2./view*c.w*min(1.,70./c.w);gl_Position=c;}`,'uniform vec3 dark,haze;varying float vD;void main(){gl_FragColor=vec4(mix(haze,dark,vD),1.);',{},{side:THREE.BackSide});
    for(const m of [gl.chute,gl.glass,gl.edge])m.userData.keep=true;
  }
  // A growing list of points with their triangles.
  class Bag{
    constructor(){this.P=[];this.N=[];this.W=[];this.I=[]}
    get n(){return this.P.length/3}
    add(p,n,...w){this.P.push(...p);this.N.push(...n);this.W.push(...w);return this.P.length/3-1}
    // Joins two rows of m points that start at a and b.
    join(a,b,m,flip){for(let j=0;j<m-1;j++)!flip?this.I.push(a+j,b+j+1,b+j,a+j,a+j+1,b+j+1):this.I.push(a+j,b+j,b+j+1,a+j,b+j+1,a+j+1)}
    shape(){
      const g=new THREE.BufferGeometry(),n=this.n;g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(this.P),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(this.N),3));g.setAttribute('way',new THREE.BufferAttribute(new Float32Array(this.W),4));
      g.setIndex(new THREE.BufferAttribute(n>65535?new Uint32Array(this.I):new Uint16Array(this.I),1));g.computeBoundingSphere();return g;
    }
  }
  // Looks: 0 a painted chute, 1 a glass chute between rails, 2 a painted floor under a glass roof.
  const sides=(x,i,look)=>{const cut=look===2?80*RAD:9;x.r=tr.r[i];x.s=tr.S[i];x.a=-min(cut,tr.left[i]);x.b=min(cut,tr.right[i]);x.A=-tr.left[i];x.B=tr.right[i];return x};
  function axes(i){const g=a=>[a[3*i],a[3*i+1],a[3*i+2]];return {P:g(tr.P),R:g(tr.R),U:g(tr.U),T:g(tr.T)}}
  // One piece of chute from row a to row b, around the point mid. fine: near the camera.
  function piece(a,b,mid,fine){
    const solid=new Bag(),glass=new Bag(),step=fine?1:4,inner=fine?19:8,outer=fine?9:5,rail=fine?8:4,rows=[];for(let i=a;i<b;i+=step)rows.push(i);rows.push(b);
    const look=tr.look[a],spot=(x,q,rad)=>{const s=sin(q),c=cos(q);return [0,1,2].map(j=>x.P[j]-mid[j]+x.R[j]*rad*s+x.U[j]*(x.r-rad*c))},out=(x,q,m=1)=>[0,1,2].map(j=>m*(x.R[j]*sin(q)-x.U[j]*cos(q)));
    const strip=(bag,rows,m,point,flip)=>{let was=-1;for(const i of rows){const x=sides(axes(i),i,look),first=bag.n;for(let j=0;j<m;j++)point(x,j/(m-1),bag);if(was>=0)bag.join(was,first,m,flip);was=first}};
    if(look!==1){
      strip(solid,rows,inner,(x,u,o)=>{const q=mix(x.a,x.b,u);o.add(spot(x,q,x.r),out(x,q,-1),x.s,q,0,0)},false);
      strip(solid,rows,outer,(x,u,o)=>{const q=mix(x.a,x.b,u);o.add(spot(x,q,x.r+THICK),out(x,q),x.s,q,2,0)},true);
    }
    if(look===1)strip(glass,rows,inner,(x,u,o)=>{const q=mix(x.a,x.b,u);o.add(spot(x,q,x.r+.08),out(x,q,-1),x.s,q,0,0)},false);
    // The glass sides close like a roof where the slide becomes a tube.
    if(look===2)for(const side of [-1,1])strip(glass,rows,max(4,round(inner*.5)),(x,u,o)=>{const q=side<0?mix(x.a,x.A,u):mix(x.b,x.B,u);o.add(spot(x,q,x.r+.08),out(x,q,-1),x.s,q,0,0)},side<0);
    // Round rails on both edges.
    for(const side of [-1,1])strip(solid,rows,rail+1,(x,u,o)=>{
      const e=side<0?x.a:x.b,c=spot(x,e,x.r+THICK/2),a=u*TAU,n=out(x,e),t=[0,1,2].map(j=>x.R[j]*cos(e)+x.U[j]*sin(e)).map(v=>v*side),d=[0,1,2].map(j=>t[j]*cos(a)+n[j]*sin(a));
      let turn=a;if(turn>PI)turn-=TAU;o.add(c.map((v,j)=>v+d[j]*RAIL),d,x.s,turn,1,0);
    },side<0);
    // Bands around the outside every sixteen metres and at every end.
    const band=(i,wide)=>{
      const rows=[i-wide,i+wide].map(v=>lim(v,a,b)),m=inner,x0=[];
      for(const f of rows){const k=min(tr.n-2,floor(f)),t=f-k,p=axes(k),q=axes(k+1),x={};for(const key of ['P','R','U','T'])x[key]=p[key].map((v,j)=>mix(v,q[key][j],t));sides(x,k,look);x.s=f;x0.push(x)}
      if(rows[1]-rows[0]<.05)return;
      const [p,q]=x0,ring=(x,rad,normal)=>{const first=solid.n;for(let j=0;j<m;j++){const u=j/(m-1),g=mix(x.a,x.b,u);solid.add(spot(x,g,rad),normal(x,g),x.s,u,3,0)}return first};
      const face=(x,m)=>()=>x.T.map(v=>v*m),A=ring(p,p.r+THICK+.20,out),B=ring(q,q.r+THICK+.20,out);solid.join(A,B,m,true);
      const C=ring(p,p.r+THICK+.20,face(p,-1)),D=ring(p,p.r+(look===1?-.02:.15),face(p,-1)),E=ring(q,q.r+THICK+.20,face(q,1)),F=ring(q,q.r+(look===1?-.02:.15),face(q,1));solid.join(C,D,m,true);solid.join(E,F,m,false);
      if(look===1){const G=ring(p,p.r-.02,(x,g)=>out(x,g,-1)),H=ring(q,q.r-.02,(x,g)=>out(x,g,-1));solid.join(G,H,m,false)}
    };
    if(fine||look===1)for(let i=Math.ceil(a/16)*16;i<=b;i+=16)if(i>a||tr.S)band(i,.42);
    if(a===0||tr.gap[a-1])band(a,.7);if(b>=tr.n-1||tr.gap[b+1])band(b,.7);
    return {solid,glass};
  }
  function chute(){
    if(!gl.chute)chutePaint();
    const parts=scene.userData.parts=[];let a=0;
    while(a<tr.n-1){
      if(tr.gap[a]){a++;continue}
      let b=a+1;while(b<tr.n-1&&b-a<CHUNK&&!tr.gap[b+1]&&tr.look[b]===tr.look[a])b++;
      const m=axes((a+b)>>1).P,o={a,b,mid:m,near:null,far:null,group:new THREE.Group()};o.group.position.set(...m);scene.add(o.group);
      for(const fine of [true,false]){
        const {solid,glass}=piece(a,b,m,fine),list=[];
        const g=solid.shape(),face=new THREE.Mesh(g,gl.chute),line=new THREE.Mesh(g,gl.edge);list.push(face,line);
        if(glass.n){const o=new THREE.Mesh(glass.shape(),gl.glass);o.renderOrder=3;list.push(o)}
        for(const q of list){q.visible=false;o.group.add(q)}o[fine?'near':'far']=list;
      }
      parts.push(o);a=b;if(tr.gap[b+1])a=b+1;
    }
  }
  function detail(){
    const p=gl.camera.position;
    for(const o of scene.userData.parts){const d=hypot(p.x-o.mid[0],p.y-o.mid[1],p.z-o.mid[2]),fine=d<(o.fine?270:240);if(fine!==o.fine){o.fine=fine;for(const q of o.near)q.visible=fine;for(const q of o.far)q.visible=!fine}}
  }

  /* ---- One picture ---------------------------------------------------------------------------- */
  function build(def){
    clear();tr=Slides.build(def);scene=new THREE.Scene();scene.matrixWorldAutoUpdate=true;
    heavens();chute();return tr;
  }
  function resize(w,h,ratio=min(2,devicePixelRatio||1,Math.sqrt((gl?.small?1.9e6:3.4e6)/(w*h)))){
    if(!gl)return;gl.w=w;gl.h=h;gl.ratio=ratio*gl.quality;gl.renderer.setPixelRatio(gl.ratio);gl.renderer.setSize(w,h,false);gl.camera.aspect=w/h;gl.camera.updateProjectionMatrix();
  }
  function draw(dt=0){
    const u=gl.u;u.time.value+=dt;u.view.value.set(gl.w*gl.ratio,gl.h*gl.ratio);u.line.value=lim(gl.h/330,1.45,2.4)*gl.ratio;
    gl.camera.updateMatrixWorld();mood(gl.camera.position.y);globe();detail();gl.renderer.render(scene,gl.camera);
  }
  return {open,close,build,resize,draw,hex,V,rainbow,light,paint,canvas,Bag,axes,get gl(){return gl},get scene(){return scene},get tr(){return tr},get camera(){return gl?.camera}};
})();
