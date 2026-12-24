'use strict';
// Politie en boefje, the second map, part 3. Puts the neighbourhood on the stage: squares that are built when somebody comes near, and the ponds.
const WeezenhofWorld=(()=>{
  const N=WeezenhofTown,M=CityWeezenhof,{hypot,min,max,floor}=Math;
  // shade: half the width of the area that has shadows. far: squares are drawn up to here, further away the mist hides everything.
  const S={shade:140,fresh:false,build:open,detail,close,rush};
  const FAR=372;let W,gl,world,list=[],busy=null,foam=null,last=null;
  function open(w){
    W=CityWorld;gl=W.gl;world=w;list=[...N.pieces().values()];foam={P:[],S:[],I:[]};busy=null;last=null;S.fresh=true;
    for(const t of list){t.plain=t.rich=t.edge=null;t.state=0;t.o=null}
    // A lawn below everything, so that no seam ever shows the sky.
    const T=CityTown,o=new T.Mesh(16);o.quad([-2600,-1.3,2600],[2600,-1.3,2600],[2600,-1.3,-2600],[-2600,-1.3,-2600],[0,1,0],'#79bf52');const g=new THREE.Mesh(W.geometry(o.done()),gl.town);g.frustumCulled=false;world.add(g);
    water();
  }
  const run=g=>{let r;while(!(r=g.next()).done);return r.value};
  // Everything around a place, at once: before the picture is shown for the first time.
  function rush(x,z,far=150,near=0){for(const t of list){const d=hypot(t.x-x,t.z-z)-42;if(d<far&&!t.plain)put(t,run(N.build(t,false,foam)),false);if(d<near&&!t.rich)put(t,run(N.build(t,true)),true)}}
  function put(t,q,near){
    const g=W.geometry(q.mesh);if(near){t.rich=g;if(q.edge){t.edge=new THREE.Mesh(W.geometry(q.edge),gl.ink);t.edge.visible=false;world.add(t.edge)}}
    else{t.plain=g;t.o=new THREE.Mesh(g,gl.town);t.o.castShadow=t.o.receiveShadow=true;world.add(t.o);if(gl.lit&&hypot(t.x-gl.lit[0],t.z-gl.lit[1])<S.shade+40)S.fresh=true}
  }
  // Which squares are close enough to be drawn, and which one has to be built next? A few thousandths of a second for every picture.
  function detail(eye){
    const close=gl.small?30:46,ready=performance.now();let next=null,least=1e9;
    for(const t of list){
      const d=hypot(t.x-eye.x,t.z-eye.z)-42;t.d=d;
      if(t.o){t.o.visible=d<FAR;const n=t.rich&&d<close;if(t.o.geometry!==(n?t.rich:t.plain))t.o.geometry=n?t.rich:t.plain;if(t.edge)t.edge.visible=d<74&&!!t.rich}
      if(d<FAR&&!t.plain&&d+60<least){least=d+60;next=[t,false]}
      if(d<close+26&&t.plain&&!t.rich&&d<least){least=d;next=[t,true]}
      // Give the memory of details back when nobody is there any more.
      if(t.rich&&d>210&&!(busy&&busy.t===t)){t.rich.dispose();t.rich=null;if(t.edge){world.remove(t.edge);t.edge.geometry.dispose();t.edge=null}}
    }
    if(!busy&&next)busy={t:next[0],near:next[1],g:N.build(next[0],next[1],foam)};
    while(busy){const r=busy.g.next();if(r.done){put(busy.t,r.value,busy.near);busy=null;break}if(performance.now()-ready>(gl.small?3:4))break}
  }
  // Ponds and the canal: flat water with soft ripples, sun glitter and a pale edge.
  function water(){
    const g=new THREE.BufferGeometry(),P=[],A=[],I=[];
    for(const t of list)if(t.wet){const k=P.length/3,x=t.i*N.TILE,z=t.j*N.TILE,q=N.TILE;P.push(x,N.Y.water,z,x+q,N.Y.water,z,x+q,N.Y.water,z+q,x,N.Y.water,z+q);A.push(9,9,9,9);I.push(k,k+2,k+1,k,k+3,k+2)}
    // The foam is known as soon as the shores are: they are few, so they are made at once.
    for(const t of list)for(const l of t.shore)edge(l,P,A,I);
    g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));g.setAttribute('shore',new THREE.BufferAttribute(new Float32Array(A),1));g.setIndex(I);
    const c=q=>({value:new THREE.Color(q)}),m=new THREE.ShaderMaterial({uniforms:{...gl.shared,deep:c('#1f86c9'),shallow:c('#46c3e6'),foam:c('#ffffff'),light:c('#ffffff'),sunny:{value:new THREE.Vector3(0,1,0)}},
      vertexShader:'attribute float shore;varying vec3 at;varying float deepness,rim;void main(){at=position;rim=shore;vec4 e=modelViewMatrix*vec4(position,1.);deepness=-e.z;gl_Position=projectionMatrix*e;}',
      fragmentShader:`uniform vec3 deep,shallow,foam,light,sunny,haze,sky;uniform vec2 far;uniform float time,dark,snow;varying vec3 at;varying float deepness,rim;
        float hash(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
        float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
        void main(){
          vec2 p=at.xz;float t=time,a=noise(p*.42+vec2(t*.22,-t*.14)),b=noise(p*1.1+vec2(-t*.34,t*.3)),c=noise(p*2.7+vec2(t*.5,t*.45));
          vec2 slope=vec2(a-.5,b-.5)*.9+vec2(b-.5,c-.5)*.5;vec3 eye=normalize(at-cameraPosition),n=normalize(vec3(slope.x*.14,1.,slope.y*.14)),ray=reflect(eye,n);float glance=1.-clamp(-eye.y,0.,1.);
          vec3 base=mix(shallow,deep,.45+.35*a),seen=mix(sky,haze,smoothstep(.55,.12,ray.y));
          // The dark line of trees on the other side.
          float trees=smoothstep(.26,.10,ray.y+.07*sin(atan(ray.x,ray.z)*23.)+.05*sin(atan(ray.x,ray.z)*61.));seen=mix(seen,mix(vec3(.20,.46,.26),vec3(.10,.14,.34),dark),trees*.75);
          vec3 col=mix(base,seen,mix(.30,.78,pow(glance,1.6)));
          col+=foam*smoothstep(.60,.66,b*.6+c*.4)*.10;vec3 h=normalize(sunny-eye);col+=light*smoothstep(.25,.7,pow(max(0.,dot(normalize(vec3(slope.x*.7,1.,slope.y*.7)),h)),160.));
          float edge=rim+.22*sin(p.x*1.3+p.y*1.7+t*1.3)+.2*(b-.5);col=mix(col,foam,smoothstep(.62,.30,edge)*.62);
          col=mix(col,vec3(.90,.95,1.),snow*.5*smoothstep(.46,.60,noise(p*.5)));
          gl_FragColor=vec4(mix(col,haze,smoothstep(far.x,far.y,deepness)),1.);
          #include <colorspace_fragment>
        }`});
    const o=gl.water=new THREE.Mesh(g,m);o.frustumCulled=false;world.add(o);
  }
  function edge(l,P,A,I){
    const {p,n}=l,shut=hypot(p[0]-p[2*n-2],p[1]-p[2*n-1])<.1,m=shut?n-1:n,out=[];
    for(let i=0;i<m;i++){const a=shut?(i+m-1)%m:max(0,i-1),b=shut?(i+1)%m:min(m-1,i+1),u=p[2*b]-p[2*a],v=p[2*b+1]-p[2*a+1],q=hypot(u,v)||1;out.push([-v/q,u/q])}
    const k=P.length/3,c=shut?m:m-1;for(let i=0;i<=c;i++){const j=i%m;for(const [d,s] of [[.45,0],[2.4,2]]){P.push(p[2*j]+out[j][0]*d,N.Y.water+.015,p[2*j+1]+out[j][1]*d);A.push(s)}}
    for(let i=0;i<c;i++){const q=k+2*i;I.push(q,q+1,q+3,q,q+3,q+2)}
  }
  function close(){for(const t of list){t.plain?.dispose();t.rich?.dispose();t.edge?.geometry.dispose();t.plain=t.rich=t.edge=t.o=null}list=[];busy=null}
  S.props=WeezenhofProps;M.scenery=S;if(typeof CityMap!=='undefined'&&CityMap.plans)CityMap.plans.weezenhof=M;
  return S;
})();
