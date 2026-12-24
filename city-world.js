'use strict';
// Politie en boefje, part 3. Everything you see in 3D: light, water, sky, town, cars, animals and sparks.
const CityWorld=(()=>{
  const M=CityMap,T=CityTown,{TAU,rings,canals}=M,{sin,cos,min,max,abs,hypot,floor,random:_r}=Math;
  const rainbowColors=['#ff5679','#ff9d37','#ffe355','#74e779','#42ceff','#7875fd','#db7df5'];
  // The moments of the day. Every round of the game starts with another one.
  const themes=[
    {id:'dag',sky:['#2090ff','#6cc9ff','#dcf5ff'],haze:'#cbe9fb',sun:'#fff0cf',power:2.7,from:[-.52,.74,.44],air:['#e4f0ff','#d9b49c'],fill:1.72,water:['#1f86c9','#46c3e6','#c9f4ff'],night:0,snow:0},
    {id:'avond',sky:['#5a6fe6','#ff9db0','#ffe0a2'],haze:'#ffcfae',sun:'#ffcf8e',power:3.0,from:[-.80,.40,.44],air:['#ffe2ea','#c98a78'],fill:1.6,water:['#5a5fc0','#f08fa8','#ffe2b0'],night:.35,snow:0},
    {id:'nacht',sky:['#0b1240','#2a2f86','#8a5fc8'],haze:'#4a469a',sun:'#c3ceff',power:1.7,from:[.46,.76,.46],air:['#9fa4ff','#5a4490'],fill:2.05,water:['#101c58','#2f3f9a','#8f7fe0'],night:1,snow:0},
    {id:'winter',sky:['#4f9df0','#a9d6fb','#fbeef4'],haze:'#e2eefb',sun:'#fff2dc',power:2.35,from:[-.60,.56,.56],air:['#f1f6ff','#b9b6dc'],fill:1.95,water:['#3f8fc4','#8fd3ea','#f2fdff'],night:.25,snow:1}
  ];
  let gl=null;
  const hex=c=>new THREE.Color(c),X=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);

  /* ---- Surfaces ------------------------------------------------------------------------- */
  function geometry(m){
    const g=new THREE.BufferGeometry(),set=(k,a,n,norm)=>g.setAttribute(k,new THREE.BufferAttribute(a,n,norm));
    set('position',m.P,3,false);set('normal',m.N,4,true);if(m.C)set('color',m.C,4,true);if(m.U)set('uv',m.U,2,false);
    g.setIndex(new THREE.BufferAttribute(m.I,1));g.computeBoundingSphere();return g;
  }
  // Models made in Blender, see stadshelden-bron and racepret-bron. Those of the racing game have no surface codes or bones.
  function unpack(m){
    const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),raw=bytes(m.p),p=new Uint16Array(raw.buffer),n=m.n,P=new Float32Array(3*n),q=new Int8Array(bytes(m.q).buffer),N=new Int8Array(4*n),c=bytes(m.c),wide=c.length===4*n,C=new Uint8Array(4*n);
    for(let i=0;i<n;i++)for(let k=0;k<3;k++){P[3*i+k]=m.lo[k]+p[3*i+k]/65535*m.s;N[4*i+k]=q[3*i+k];C[4*i+k]=c[(wide?4:3)*i+k];if(wide)C[4*i+3]=c[4*i+3]}
    const g=new THREE.BufferGeometry(),set=(k,a,w,norm)=>g.setAttribute(k,new THREE.BufferAttribute(a,w,norm));
    set('position',P,3,false);set('normal',N,4,true);set('color',C,4,true);
    if(m.u){
      const u=bytes(m.u);if(u.length===2*n)set('uv',u,2,true);
      // A place on the painted sheet of the racing drivers.
      else{const v=new Uint16Array(u.buffer);set('uv',new Float32Array(v.length).map((_,k)=>k%2?1-v[k]/65535:v[k]/65535),2,false)}
    }else set('uv',new Uint8Array(2*n),2,true);
    if(m.b){const b=bytes(m.b);set('bone',new Float32Array(b.length).map((_,k)=>k%4<2?b[k]:b[k]/255),4,false)}
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(bytes(m.i).buffer),1));g.computeBoundingSphere();
    // The same points again for the dark contour.
    const e=g.userData.edge=new THREE.BufferGeometry();for(const k of ['position','normal','bone','uv'])if(g.attributes[k])e.setAttribute(k,g.attributes[k]);
    e.setIndex(g.index);e.setDrawRange(0,m.e);e.boundingSphere=g.boundingSphere;g.userData.bones=m.bones;return g;
  }
  function sheet(w,h,draw,repeat=true,colour=true){
    const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
    const t=new THREE.CanvasTexture(c);if(colour)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=gl.sharp;
    if(repeat)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;
  }
  // Patterns in grey: 128 leaves a colour as it is. Three patterns share one picture, in red, green and blue.
  function patterns(list,size=256){
    const layers=list.map(draw=>{const c=document.createElement('canvas');c.width=c.height=size;const x=c.getContext('2d',{willReadFrequently:true});x.fillStyle='#808080';x.fillRect(0,0,size,size);draw(x,size);return x.getImageData(0,0,size,size).data});
    return sheet(size,size,c=>{
      const im=c.createImageData(size,size);
      for(let i=0;i<size*size;i++){for(let k=0;k<3;k++)im.data[4*i+k]=layers[k][4*i];im.data[4*i+3]=255}
      c.putImageData(im,0,0);
    },true,false);
  }
  const grey=v=>{v=max(0,min(255,Math.round(v)));return `rgb(${v},${v},${v})`};
  function blocks(c,S,rows,perRow,gap,{base=134,spread=20,line=92,shift=.5,round=3,shine=18,seed=3}={}){
    const rnd=M.random(seed),h=S/rows,w=S/perRow;c.fillStyle=grey(line);c.fillRect(0,0,S,S);
    for(let r=0;r<rows;r++)for(let k=-1;k<=perRow;k++){
      const x=(k+(r%2)*shift)*w,tone=base+(M.random(1+r*37+((k+perRow)%perRow)*11+seed)()-.5)*2*spread;
      c.fillStyle=grey(tone);c.beginPath();c.roundRect(x+gap/2,r*h+gap/2,w-gap,h-gap,round);c.fill();
      c.fillStyle=grey(tone+shine);c.beginPath();c.roundRect(x+gap/2+2,r*h+gap/2+1.5,w-gap-4,max(2,h*.16),round);c.fill();
    }
    for(let i=0;i<260;i++){c.globalAlpha=.10;c.fillStyle=i%2?'#fff':'#000';c.beginPath();c.ellipse(rnd()*S,rnd()*S,3+rnd()*9,2+rnd()*5,rnd()*3,0,7);c.fill()}c.globalAlpha=1;
  }
  function detailSheets(){
    const brick=(c,S)=>blocks(c,S,12,6,3.4,{spread:15,line:104,shine:12});
    const tile=(c,S)=>{
      const n=8,m=8,w=S/m,h=S/n;c.fillStyle=grey(80);c.fillRect(0,0,S,S);
      for(let r=0;r<n;r++)for(let k=0;k<m;k++){
        const v=134+(M.random(5+r*31+k*17)()-.5)*28,g=c.createLinearGradient(k*w,0,(k+1)*w,0);
        g.addColorStop(0,grey(v-44));g.addColorStop(.35,grey(v+22));g.addColorStop(.75,grey(v));g.addColorStop(1,grey(v-36));c.fillStyle=g;c.fillRect(k*w,S-(r+1)*h,w,h-5);
      }
    };
    // Street bricks in a zigzag.
    const clinker=(c,S)=>{
      c.fillStyle=grey(98);c.fillRect(0,0,S,S);const u=S/8;
      for(let y=-1;y<9;y++)for(let x=-1;x<9;x++){
        const q=((x-y)%4+4)%4,put=(a,b,w,h)=>{const v=130+(M.random(9+(((x%8)+8)%8)*41+(((y%8)+8)%8)*13+q)()-.5)*32;c.fillStyle=grey(v);c.beginPath();c.roundRect(a+1.6,b+1.6,w-3.2,h-3.2,3);c.fill();c.fillStyle=grey(v+14);c.fillRect(a+4,b+3,w-8,2.4)};
        if(q===0)put(x*u,y*u,2*u,u);else if(q===2)put(x*u,y*u,u,2*u);
      }
    };
    const slab=(c,S)=>blocks(c,S,4,4,4,{spread:9,line:100,shine:8,round:5,seed:7});
    const wood=(c,S)=>{
      const n=6,w=S/n;for(let k=0;k<n;k++){
        const v=132+(M.random(21+k*7)()-.5)*22;c.fillStyle=grey(v);c.fillRect(k*w,0,w,S);c.strokeStyle=grey(v-14);c.lineWidth=1.5;
        for(let i=0;i<4;i++){const x=k*w+5+i*(w-8)/4;c.beginPath();c.moveTo(x,0);c.bezierCurveTo(x+4,S*.3,x-4,S*.6,x,S);c.stroke()}
        c.fillStyle=grey(84);c.fillRect(k*w,0,2.6,S);
      }
    };
    const grass=(c,S)=>{
      const r=M.random(4);for(let i=0;i<60;i++){c.globalAlpha=.16;c.fillStyle=i%2?grey(170):grey(92);const x=r()*S,y=r()*S,s=16+r()*30;for(const a of [-S,0,S])for(const b of [-S,0,S]){c.beginPath();c.arc(x+a,y+b,s,0,7);c.fill()}}
      c.lineCap='round';for(let i=0;i<520;i++){const x=r()*S,y=r()*S,l=6+r()*9;c.globalAlpha=.5;c.lineWidth=1.6+r()*1.4;c.strokeStyle=grey(i%3?168:88);c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+r()*4-2,y-l*.6,x+r()*8-4,y-l);c.stroke()}c.globalAlpha=1;
    };
    // Pen strokes along the hair (upwards in the picture), a weave for clothes and leaves for trees.
    const wrap=(S,x,y,r,f)=>{for(const a of [-S,0,S])for(const b of [-S,0,S])if(x+a>-r&&x+a<S+r&&y+b>-r&&y+b<S+r)f(x+a,y+b)};
    const fur=(c,S)=>{
      const r=M.random(8);c.lineCap='round';
      for(let i=0;i<1500;i++){
        const x=r()*S,y=r()*S,l=20+r()*42,b=(r()-.5)*9,w=1+r()*1.9,v=i%5<2?70+r()*30:i%5<4?160+r()*50:205+r()*40;c.globalAlpha=.32+r()*.4;c.strokeStyle=grey(v);c.lineWidth=w;
        wrap(S,x,y,70,(u,q)=>{c.beginPath();c.moveTo(u,q);c.quadraticCurveTo(u+b,q-l*.5,u+b*.4,q-l);c.stroke()});
      }c.globalAlpha=1;
    };
    const weave=(c,S)=>{
      const r=M.random(12);for(let i=0;i<70;i++){const x=r()*S,y=r()*S,l=30+r()*60,a=r()*3;c.globalAlpha=.20;c.strokeStyle=grey(i%2?86:176);c.lineWidth=3+r()*7;wrap(S,x,y,100,(u,q)=>{c.beginPath();c.moveTo(u,q);c.quadraticCurveTo(u+cos(a)*l*.5+8,q+sin(a)*l*.5-8,u+cos(a)*l,q+sin(a)*l);c.stroke()})}
      c.globalAlpha=.10;for(let i=0;i<S;i+=4){c.fillStyle=i%8?'#fff':'#000';c.fillRect(i,0,1.6,S);c.fillRect(0,i,S,1.6)}c.globalAlpha=1;
    };
    const leaves=(c,S)=>{
      const r=M.random(5);for(let i=0;i<620;i++){
        const x=r()*S,y=r()*S,z=7+r()*9,a=r()*6.3,v=i%3?100+r()*70:186+r()*50;c.globalAlpha=.75;
        wrap(S,x,y,24,(u,q)=>{c.save();c.translate(u,q);c.rotate(a);c.fillStyle=grey(v);c.beginPath();c.moveTo(-z,0);c.quadraticCurveTo(0,-z*.7,z,0);c.quadraticCurveTo(0,z*.7,-z,0);c.fill();c.strokeStyle=grey(v-46);c.lineWidth=1.2;c.stroke();c.restore()});
      }c.globalAlpha=1;
    };
    return [patterns([brick,tile,clinker]),patterns([slab,wood,grass]),patterns([fur,weave,leaves])];
  }
  const light=`smoothstep( -.02, .62, dot( geometryNormal, directLight.direction ) )`;
  // One soft storybook light for everything, as in the racing game: a broad lit side, coloured shade and a pale rim.
  // look 'town' reads the pattern of a wall or street, 'model' that of fur, cloth and leaves, 'face' the painted sheet of the drivers.
  // The surface code (see CityTown.K) sits in the fourth colour value of every point.
  const town=`
    float k=floor(stuff+.5),far=length(vViewPosition);
    vec3 a=texture2D(detailA,vMapUv).rgb,b=texture2D(detailB,vMapUv).rgb;
    float p=k==1.?a.r:k==2.?a.g:k==3.?a.b:k==4.?b.r:k==5.?b.g:k==6.||k==11.?b.b:k==10.?texture2D(detailC,vMapUv).b:.502;
    p=(p-.502)*mix(1.,.45,smoothstep(20.,90.,far));
    diffuseColor.rgb*=1.+p*(k==1.?1.05:k==2.?1.35:1.15);
    // Large soft patches, like paint that dried unevenly.
    if(k<6.5||k>9.5)diffuseColor.rgb*=1.+.07*sin(place.x*.31+place.y*.23+sin(place.z*.27)*1.7)*sin(place.z*.37-place.y*.41);
    // Daisies and buttercups on a lawn.
    if(k==11.&&far<42.){vec2 g=place.xz*1.7,c=floor(g),u=fract(g)-.5;float h=fract(sin(dot(c,vec2(12.99,78.23)))*4375.85),q=fract(h*57.);u+=vec2(fract(h*13.),fract(h*29.))*.6-.3;
      float bloom=step(.86,h+.10*sin(place.x*.13)*sin(place.z*.17))*smoothstep(42.,24.,far)*(1.-snow);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.98,.98,1.),vec3(1.,.78,.06),max(step(.6,q),smoothstep(.05,.035,length(u)))),bloom*smoothstep(.115,.095,length(u)));}
    if(k==7.||k==9.){
      float hour=fract(sin(dot(floor(place.xz*.35),vec2(12.99,78.23)))*4375.85);
      selfLit=k==9.?smoothstep(.12,.5,dark):smoothstep(.12,.5,dark)*step(.72,hour);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.66,.20),selfLit);
    }
    if(k==8.)selfLit=dark;
    float white=snow*smoothstep(.45,.72,way.y)*(k==3.||k==12.?(.55+.35*smoothstep(-.2,.5,sin(place.x*.7)*sin(place.z*.6)))*tread:1.);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.96,1.),white);`;
  const model=snowy=>`
    float k=floor(stuff+.5);
    if(k>9.5&&k<14.5){
      // Seen from the side, from above and from the front. Hair runs backwards or down.
      vec3 w=abs(normalize(restWay));w*=w*w;w/=w.x+w.y+w.z;vec3 r=rest*grain;float p;
      if(k==12.)p=texture2D(detailC,vec2(vMapUv.x*.21+rest.x*.7,vMapUv.y*.55+rest.y*.3)).r;
      else if(k==10.)p=texture2D(detailC,r.yz).r*w.x+texture2D(detailC,r.xz).r*w.y+texture2D(detailC,r.xy).r*w.z;
      else if(k==11.)p=texture2D(detailC,r.zy).r*w.x+texture2D(detailC,r.xz).r*w.y+texture2D(detailC,r.xy).r*w.z;
      else if(k==13.)p=texture2D(detailC,r.zy*.8).g*w.x+texture2D(detailC,r.xz*.8).g*w.y+texture2D(detailC,r.xy*.8).g*w.z;
      else p=texture2D(detailC,r.zy*.42).b*w.x+texture2D(detailC,r.xz*.42).b*w.y+texture2D(detailC,r.xy*.42).b*w.z;
      p=(p-.502)*mix(1.,.5,smoothstep(12.,60.,length(vViewPosition)));
      diffuseColor.rgb=diffuseColor.rgb*(1.+p*(k<12.5?1.15:.9))+max(0.,p)*(k<12.5?vec3(.13,.085,.06):vec3(.03));
    }
    if(k==8.||k==9.)selfLit=k==9.?1.:dark;
    ${snowy?'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.96,1.),snow*smoothstep(.40,.75,way.y+.25*sin(place.x*5.+place.z*4.)));':''}`;
  // The faces are paintings on one sheet (2048 x 1024), made for Autoracen, and so is this way to bring them to life:
  // the shader pulls at the paint, so lids close, eyes turn and mouths open further.
  const faces=[
    {eyes:[174.7,302.4,401.3,302.4],size:[57,42],lip:[289,470],lash:'#4a2218'},
    {eyes:[753.3,302.4,974.7,302.4],size:[55,43],lip:[867,465],lash:'#3a1c12'},
    {eyes:[1294.8,160,1586,159.1],size:[49,45],lip:[-999,-999],lash:'#0f0a0c'}
  ];
  const blowing=`uniform vec3 wind;
    vec3 blown(vec3 p,vec2 at){
      float tip=clamp((1.-at.y)*1.6,0.,1.)*step(.8437,at.x)*step(.375,at.y),w=tip*tip*wind.x,t=wind.y;
      return w*vec3(sin(t-tip*4.+p.y*5.)+.5*sin(t*1.7+p.x*7.-tip*3.),1.25*cos(t*.9-tip*4.5+p.x*5.),.6*sin(t*1.3+p.y*6.))+vec3(tip*tip*wind.z,0.,0.);
    }`;
  const alive=`uniform vec4 eyes,mood;uniform vec2 eyeSize,gaze,lip;uniform vec3 lash;uniform float lamp;
    // mood: how far the lids are closed, how much they smile, how far the mouth opens.
    vec2 lid(vec2 q,vec2 eye,inout float line){
      vec2 d=(q-eye)/eyeSize;float side=1.-smoothstep(.8,1.25,abs(d.x));
      if(side<=0.||abs(d.y)>2.)return q;
      float open=1.-mood.x*side*.96,mid=(1.-open)*mix(.42-.34*d.x*d.x,-.18+.62*d.x*d.x,mood.y),v=d.y-mid,s;
      if(abs(v)<open)s=v/open;
      else s=v<0.?-1.-(-v-open)/(2.+mid-open):1.+(v-open)/(2.-mid-open);
      line=max(line,smoothstep(.6,.95,mood.x)*(1.-smoothstep(.86,1.02,abs(d.x)))*(1.-smoothstep(.06,.13,abs(v)-.05*(1.-d.x*d.x))));
      vec2 e=vec2(d.x,s);e-=gaze*(1.-smoothstep(.55,1.02,length(e)));
      return eye+e*eyeSize;
    }
    vec2 smile(vec2 q){
      vec2 d=(q-lip)/vec2(104.,77.);float side=1.-smoothstep(.62,1.12,abs(d.x)),open=mix(1.,mood.z,side),t=d.y+.21*d.x*d.x;
      if(side<=0.||t<0.||t>1.66)return q;
      return vec2(q.x,q.y+77.*((t<open?t/open:1.+(t-open)*.66/(1.66-open))-t));
    }
    vec4 face(vec2 at){
      vec2 q=vec2(at.x*2048.,(1.-at.y)*1024.);float line=0.;
      if(q.y<640.&&q.x<1728.){q=smile(lid(lid(q,eyes.xy,line),eyes.zw,line));at=vec2(q.x/2048.,1.-q.y/1024.);}
      vec4 c=texture2D(map,at);c.rgb=mix(c.rgb,lash,line);return c;
    }`;
  // Trees that stand between the camera and the hero fade away in fine dots.
  const dissolve=d=>`if(${d}<5.8&&fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))>smoothstep(2.6,5.8,${d}))discard;`;
  function soft({look='model',shine=0,rim=.34,glow=0,bones=0,grain=2.4,snowy=false,rig=null,wind=null,fade=false,...rest}={}){
    const m=new THREE.MeshLambertMaterial({vertexColors:true,...rest}),own={...gl.shared,...rig,...wind&&{wind},bones:{value:bones?new Float32Array(bones*16):null},shift:{value:hex('#ffffff')},flash:{value:0}};
    m.userData.own=own;if(look!=='face')m.map=gl.shared.detailA.value;
    m.onBeforeCompile=s=>{
      Object.assign(s.uniforms,own);
      s.vertexShader=s.vertexShader
        .replace('#include <common>',`#include <common>
          varying vec3 place,way,rest,restWay;varying float stuff;
          ${bones?`attribute vec4 bone;uniform mat4 bones[${bones}];`:''}${wind?blowing:''}`)
        .replace('#include <color_vertex>',`vColor=vec4(pow(color.rgb,vec3(2.2)),1.);stuff=color.a*255./16.;rest=position;restWay=normal;
          #ifdef USE_INSTANCING_COLOR
          if(stuff>13.5)vColor.rgb*=instanceColor.rgb; // only leaves and lacquer
          #endif`)
        .replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
          ${bones?'mat4 skin=bones[int(bone.x+.5)]*bone.z+bones[int(bone.y+.5)]*bone.w;objectNormal=mat3(skin)*objectNormal;':''}`)
        .replace('#include <begin_vertex>',`#include <begin_vertex>
          ${wind?'transformed+=blown(position,uv);':''}${bones?'transformed=(skin*vec4(transformed,1.)).xyz;':''}`)
        .replace('#include <project_vertex>',`#include <project_vertex>
          {vec4 q=vec4(transformed,1.);vec3 n=objectNormal;
          #ifdef USE_INSTANCING
          q=instanceMatrix*q;n=mat3(instanceMatrix)*n;
          #endif
          place=(modelMatrix*q).xyz;way=normalize(mat3(modelMatrix)*n);}`);
      s.fragmentShader=s.fragmentShader
        .replace('#include <common>',`#include <common>
          varying vec3 place,way,rest,restWay;varying float stuff;uniform sampler2D detailA,detailB,detailC;uniform float dark,snow,tread,time,flash;uniform vec3 shift,sky;const float grain=${grain.toFixed(2)};`)
        .replace('#include <map_pars_fragment>','#include <map_pars_fragment>\n'+(look==='face'?alive:''))
        .replace('#include <lights_lambert_pars_fragment>',THREE.ShaderChunk.lights_lambert_pars_fragment.replace('saturate( dot( geometryNormal, directLight.direction ) )',light))
        .replace('#include <map_fragment>',look==='face'?'diffuseColor*=face(vMapUv);':'')
        .replace('#include <color_fragment>',`#include <color_fragment>
          float selfLit=0.;diffuseColor.rgb*=shift;
          ${fade?dissolve('length(vViewPosition)'):''}
          ${look==='town'?town:look==='model'?model(snowy):''}`)
        .replace('#include <opaque_fragment>',`
          vec3 eye=normalize(vViewPosition);
          ${look==='face'?'outgoingLight=mix(outgoingLight,diffuseColor.rgb*lamp,.55);':''}
          outgoingLight+=diffuseColor.rgb*(${glow.toFixed(2)}+selfLit*1.35+${rim.toFixed(2)}*pow(1.-saturate(dot(normal,eye)),3.));
          ${look==='model'?`float polish=k==15.?.62:k==7.?.8:${shine.toFixed(2)};`:`float polish=${shine.toFixed(2)};`}
          if(polish>0.){
            vec3 halfway=normalize(eye+normalize((viewMatrix*vec4(-.42,.78,.46,0.)).xyz));
            outgoingLight+=vec3(1.,.98,.92)*smoothstep(.25,.75,pow(saturate(dot(normal,halfway)),60.))*polish;
            ${look==='model'?'outgoingLight=mix(outgoingLight,sky,polish*.42*pow(1.-saturate(dot(normal,eye)),2.));':''}
          }
          ${look==='town'?`if(k==7.||k==9.){float q=pow(1.-saturate(dot(normal,eye)),2.);outgoingLight=mix(outgoingLight,sky*1.05,q*.55*(1.-selfLit));}`:''}
          outgoingLight=mix(outgoingLight,vec3(1.),flash);
          #include <opaque_fragment>`);
    };
    m.customProgramCacheKey=()=>['town',look,shine,rim,glow,bones,grain,snowy,!!wind,fade].join();
    return m;
  }
  // Leave out the triangles whose corners all fail a test.
  function trim(g,keep){
    const I=g.index.array,P=g.attributes.position.array,J=[],n=g.userData.edge.drawRange.count;let e=0;
    for(let i=0;i<I.length;i+=3)if([0,1,2].some(q=>keep(...P.subarray(3*I[i+q],3*I[i+q]+3)))){J.push(I[i],I[i+1],I[i+2]);if(i<n)e+=3}
    g.setIndex(J);g.userData.edge.setIndex(g.index);g.userData.edge.setDrawRange(0,e);return g;
  }
  // The paints of one hero, with the dials that move the face and the hair.
  function outfit(hero){
    const f=faces[hero],wind={value:new THREE.Vector3(.02,0,0)};
    const rig={eyes:{value:f.eyes},eyeSize:{value:new THREE.Vector2(...f.size)},lip:{value:new THREE.Vector2(...f.lip)},lash:{value:hex(f.lash)},mood:{value:[0,0,1,0]},gaze:{value:new THREE.Vector2()},lamp:gl.lamp};
    const dress=o=>soft({look:'face',rim:.2,map:gl.faces,rig,...o});
    return {rig,wind,face:dress(),hair:dress({wind}),line:inkMaterial(0,wind)};
  }
  // The dark comic contour: the same shape again, inside out and two pixels larger.
  function inkMaterial(bones=0,wind=null,ink=null,fade=false){
    const own={...gl.shared,...ink&&{ink:{value:hex(ink)}},bones:{value:bones?new Float32Array(bones*16):null},...wind&&{wind}};
    const m=new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:own,
      vertexShader:`uniform vec2 view;uniform float line;uniform vec2 far;varying float mist,near;
        ${bones?`attribute vec4 bone;uniform mat4 bones[${bones}];`:''}${wind?blowing:''}
        void main(){
          vec4 p=vec4(position,1.);vec3 n=normal;${wind?'p.xyz+=blown(p.xyz,uv);':''}
          ${bones?'mat4 skin=bones[int(bone.x+.5)]*bone.z+bones[int(bone.y+.5)]*bone.w;p=skin*p;n=mat3(skin)*n;':''}
          #ifdef USE_INSTANCING
          p=instanceMatrix*p;n=mat3(instanceMatrix)*n;
          #endif
          vec4 e=modelViewMatrix*p,c=projectionMatrix*e;
          n=normalize(normalMatrix*n);
          c.xy+=normalize((projectionMatrix*vec4(n,0.)).xy+1e-5)*line*2./view*c.w*min(1.,15./c.w);
          mist=smoothstep(far.x,far.y,-e.z);near=-e.z;gl_Position=c;
        }`,
      fragmentShader:`uniform vec3 ink,haze;varying float mist,near;
        void main(){${fade?'if(near<8.5)discard;':''}gl_FragColor=vec4(mix(ink,haze,mist),1.);
        #include <colorspace_fragment>
        }`});
    m.userData.own=own;return m;
  }

  /* ---- The stage ------------------------------------------------------------------------ */
  function open(canvas){
    if(gl)return true;
    if(typeof THREE==='undefined')return false;
    let renderer;
    try{renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})}catch{return false}
    const small=min(screen.width,screen.height)<700||renderer.capabilities.maxTextureSize<8192;
    // A computer without a working graphics card starts with a coarser picture.
    const card=renderer.getContext(),more=card.getExtension('WEBGL_debug_renderer_info'),name=String(card.getParameter(more?more.UNMASKED_RENDERER_WEBGL:card.RENDERER));
    gl={renderer,small,sharp:min(8,renderer.capabilities.getMaxAnisotropy()),shape:{},w:1,h:1,quality:/swiftshader|llvmpipe|software|basic render/i.test(name)?.45:1,theme:-1,
      shared:{view:{value:new THREE.Vector2(1,1)},line:{value:2},far:{value:new THREE.Vector2(90,340)},ink:{value:hex('#2a2355')},haze:{value:hex('#ffffff')},sky:{value:hex('#ffffff')},time:{value:0},dark:{value:0},snow:{value:0},tread:{value:1},ratio:{value:1},detailA:{value:null},detailB:{value:null},detailC:{value:null}},lamp:{value:1},ready:[]};
    [gl.shared.detailA.value,gl.shared.detailB.value,gl.shared.detailC.value]=detailSheets();
    renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;renderer.shadowMap.autoUpdate=false;
    gl.camera=new THREE.PerspectiveCamera(60,1,.3,1500);gl.shut=new THREE.PerspectiveCamera(1,1,.1,.2);gl.shut.position.y=-900;
    canvas.addEventListener('webglcontextlost',e=>e.preventDefault());
    canvas.addEventListener('webglcontextrestored',()=>{renderer.shadowMap.needsUpdate=true});
    gl.town=soft({look:'town',rim:.10});gl.ink=inkMaterial();gl.matte=soft();gl.plain=soft({snowy:true});gl.paint=soft();
    gl.faces=painting(CircuitModels.drivers);gl.friends=painting(CircuitModels.friends);
    return true;
  }
  // One of the models in city-models.js, unpacked when it is first needed.
  const shape=name=>gl.shape[name]??=unpack(CityModels[name]||CircuitModels.models[name]);
  function painting(src){
    const picture=new Image(),art=new THREE.Texture(picture);picture.src=src;art.colorSpace=THREE.SRGBColorSpace;art.anisotropy=gl.sharp;
    gl.ready.push(picture.decode().then(()=>{art.needsUpdate=true}).catch(()=>{}));return art;
  }
  function resize(w,h){
    if(!gl||!w||!h)return;
    const {renderer,camera}=gl,ratio=min(devicePixelRatio||1,2,Math.sqrt((gl.small?1.9e6:3.4e6)/(w*h)))*gl.quality;
    gl.w=w;gl.h=h;renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);
    gl.shared.view.value.set(w,h);gl.shared.ratio.value=ratio;camera.aspect=w/h;camera.updateProjectionMatrix();
  }

  /* ---- The town ------------------------------------------------------------------------- */
  function build(){
    if(gl.scene&&gl.map===M.name)return;close();gl.map=M.name;
    const world=gl.scene=new THREE.Scene(),own=gl.own=M.scenery||null;gl.pieces=[];gl.moving=[];gl.heart=X();
    world.fog=new THREE.Fog('#ffffff',90,340);
    if(own)own.build(world);else for(const p of T.pieces()){
      const a=T.build(p,true),b=T.build(p,false),near=geometry(a.mesh),far=geometry(b.mesh);
      const o=new THREE.Mesh(near,gl.town);o.castShadow=o.receiveShadow=true;world.add(o);
      let edge=null;if(a.edge.n){edge=new THREE.Mesh(geometry(a.edge),gl.ink);world.add(edge)}
      gl.pieces.push({o,edge,near,far,ball:near.boundingSphere,p});
    }
    if(!own){water(world);country(world)}sky(world);sparksOn(world);gl.pure??=hex('#ffffff');
    const sun=gl.sun=new THREE.DirectionalLight('#ffffff',2.6);sun.castShadow=true;const size=gl.small?2048:4096;sun.shadow.mapSize.set(size,size);
    const wide=own?own.shade:196;Object.assign(sun.shadow.camera,{left:-wide,right:wide,top:wide,bottom:-wide,near:60,far:900});gl.lit=null;sun.shadow.normalBias=.32;sun.shadow.bias=-.0004;sun.shadow.radius=2;
    gl.fill=new THREE.HemisphereLight('#ffffff','#ffffff',1.7);world.add(sun,sun.target,gl.fill);
    gl.props=own?own.props:typeof CityProps!=='undefined'?CityProps:null;gl.props?.build(world);
  }
  function setTheme(k){
    const th=themes[k],s=gl.shared,world=gl.scene;if(gl.theme===k)return;gl.theme=k;
    s.haze.value.set(th.haze);s.sky.value.set(th.sky[1]);s.dark.value=th.night;s.snow.value=th.snow;s.tread.value=gl.own?.62:1;s.ink.value.set(th.night===1?'#120d38':'#2a2355');
    s.far.value.set(th.night===1?70:95,th.night===1?300:350);world.fog.color.set(th.haze);world.fog.near=s.far.value.x;world.fog.far=s.far.value.y;
    gl.sun.color.set(th.sun);gl.sun.intensity=th.power;gl.sun.position.set(...th.from).normalize().multiplyScalar(420);gl.sun.target.position.set(0,0,0);gl.lit=null;
    gl.fill.color.set(th.air[0]);gl.fill.groundColor.set(th.air[1]);gl.fill.intensity=th.fill;
    const u=gl.dome.material.uniforms;['top','middle','low'].forEach((n,i)=>u[n].value.set(th.sky[i]));u.sun.value.set(...th.from).normalize();u.glow.value.set(th.sun);u.night.value=th.night;
    const w=gl.water.material.uniforms;['deep','shallow','foam'].forEach((n,i)=>w[n].value.set(th.water[i]));w.light.value.set(th.sun);w.sunny.value.set(...th.from).normalize();
    // Sun, moon, rainbow and snow.
    const cell=th.night===1?7:6,uv=gl.face.geometry.attributes.uv;[[0,1],[1,1],[0,0],[1,0]].forEach(([a,b],i)=>uv.setXY(i,(cell%4+a)/4,(b+1-floor(cell/4))/2));uv.needsUpdate=true;
    gl.way.set(th.from[0],.34,th.from[2]).normalize().multiplyScalar(1000);gl.face.scale.setScalar(th.night===1?170:200);
    gl.arc.visible=!th.night;gl.arc.position.set(-th.from[0]*900,0,-th.from[2]*900);gl.arc.lookAt(0,60,0);gl.arc.userData.at=gl.arc.position.clone();gl.flakes.visible=!!th.snow;
    gl.white.userData.own.shift.value.set(th.night===1?'#7f86d8':th.id==='avond'?'#ffd9cf':'#ffffff');gl.lamp.value=[1,.96,.80,1][k];
    gl.renderer.shadowMap.needsUpdate=true;
  }
  // The rows of houses as seen from the canals, painted small. The water mirrors them.
  function mirrorSheet(){
    const rows=[[0,1],[1,-1],[1,1],[2,-1]];
    return sheet(gl.small?2048:4096,256,(c,w,h)=>{
      c.clearRect(0,0,w,h);
      rows.forEach(([b,side],k)=>{
        const y1=(k+1)*64,px=v=>y1-v*3.2;
        for(const q of M.houses){
          if(q.b!==b||q.side!==side||!q.H)continue;
          const a=q.w/q.r/TAU*w,x=q.t/TAU*w;c.fillStyle=q.color;c.fillRect(x-a/2,px(q.H),a+.6,q.H*3.2);
          c.beginPath();c.moveTo(x-a/2,px(q.H));c.lineTo(x,px(q.top));c.lineTo(x+a/2,px(q.H));c.fill();c.fillStyle='#fffaf0';c.fillRect(x-a*.3,px(q.H+.2),a*.6,2);
          for(const v of q.windows){const u=x+v[0]/q.r/TAU*w*side,g=v[2]/q.r/TAU*w;c.fillStyle='#fffaf0';c.fillRect(u-g*.6,px(v[1]+v[3]+.2),g*1.2,v[3]*3.2+1.4);c.fillStyle='#8fc6ea';c.fillRect(u-g*.42,px(v[1]+v[3]),g*.84,v[3]*3.2)}
        }
      });
    },true);
  }
  function water(world){
    // One round sheet. The shader knows where the canals are.
    const P=[],I=[],seg=160;let n=0;
    for(const [a,b] of [[59.2,73.8],[113.2,129.8],[168.7,187.4]]){
      const k=n;for(let i=0;i<=seg;i++){const t=i/seg*TAU;for(const r of [a,(a+b)/2,b]){P.push(sin(t)*r,T.WATER,-cos(t)*r);n++}}
      for(let i=0;i<seg;i++)for(const q of [0,1]){const p=k+3*i+q;I.push(p,p+4,p+1,p,p+3,p+4)}
    }
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));g.setIndex(I);
    const mirror=mirrorSheet();mirror.wrapT=THREE.ClampToEdgeWrapping;
    const m=new THREE.ShaderMaterial({uniforms:{...gl.shared,deep:{value:hex('#1f86c9')},shallow:{value:hex('#46c3e6')},foam:{value:hex('#ffffff')},light:{value:hex('#ffffff')},sunny:{value:X(0,1,0)},mirror:{value:mirror}},
      vertexShader:'varying vec3 at;varying float deepness;void main(){at=position;vec4 e=modelViewMatrix*vec4(position,1.);deepness=-e.z;gl_Position=projectionMatrix*e;}',
      fragmentShader:`uniform vec3 deep,shallow,foam,light,sunny,haze,sky;uniform vec2 far;uniform float time,dark,snow;uniform sampler2D mirror;varying vec3 at;varying float deepness;
        float hash(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
        float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
        void main(){
          float r=length(at.xz),angle=atan(at.x,-at.z);
          vec2 p=at.xz;float t=time;
          float a=noise(p*.55+vec2(t*.35,-t*.22)),b=noise(p*1.3+vec2(-t*.5,t*.42)),c=noise(p*3.1+vec2(t*.7,t*.6));
          vec2 slope=vec2(a-.5,b-.5)*.9+vec2(b-.5,c-.5)*.5;
          vec3 eye=normalize(at-cameraPosition);
          vec3 n=normalize(vec3(slope.x*.16,1.,slope.y*.16)),ray=reflect(eye,n);
          float k=r<100.?0.:r<150.?1.:2.,inner=k==0.?59.5:k==1.?113.5:169.,outer=k==0.?73.5:k==1.?129.5:187.;
          float edge=min(r-inner,outer-r),glance=1.-clamp(-eye.y,0.,1.);
          vec3 base=mix(shallow,deep,smoothstep(.0,3.6,edge)*.75+.25*a);
          // Follow the mirrored ray to the wall of houses on the other side.
          vec3 seen=mix(sky,haze,smoothstep(.5,.05,ray.y));float solid=0.;
          if(k<1.5){
            vec2 d=ray.xz;float A=dot(d,d),B=dot(p,d),hit=0.,row=0.;
            float ri=k==0.?49.:103.,ro=k==0.?84.:140.,D=B*B-A*(r*r-ri*ri);
            if(B<0.&&D>0.){hit=(-B-sqrt(D))/A;row=k*2.;}
            else{hit=(-B+sqrt(max(0.,B*B-A*(r*r-ro*ro))))/A;row=k*2.+1.;}
            vec2 q=p+d*hit;float high=hit*max(.02,ray.y)-1.4,where=atan(q.x,-q.y)/6.2831853+slope.x*.0016;
            if(high<19.5&&high>0.){
              vec4 house=texture2D(mirror,vec2(where,1.-(row+1.-high/20.)/4.));
              solid=smoothstep(.35,.7,house.a);
              vec3 h=house.rgb/max(.01,house.a);
              h=mix(h*mix(vec3(1.),light,.35)*.92,h*vec3(.30,.32,.62)+vec3(1.,.62,.2)*step(.6,h.b)*step(h.r,.72)*.55*step(.5,hash(floor(vec2(where*900.,high*.4)))),dark*.85);
              seen=mix(seen,h,solid);
            }
          }
          float strength=mix(.34,.80,pow(glance,1.6));
          vec3 col=mix(base,seen,strength);
          // Soft painted ripples, sun glitter and a pale line along the walls.
          float lines=smoothstep(.60,.66,noise(p*vec2(1.1,1.1)+vec2(t*.5,t*.3))*.6+c*.4);
          col+=foam*lines*.10;
          vec3 h=normalize(sunny-eye);float spark=pow(max(0.,dot(normalize(vec3(slope.x*.7,1.,slope.y*.7)),h)),160.);
          col+=light*smoothstep(.25,.7,spark)*1.1;
          float shore=edge+.16*sin(angle*r*1.7+t*1.6)+.12*(b-.5);
          col=mix(col,foam,smoothstep(.42,.24,shore)*.72);
          col=mix(col,vec3(.90,.95,1.),snow*.55*smoothstep(.50,.62,noise(floor(p*.55)+.5+noise(p*1.5)*.4))*.8);
          gl_FragColor=vec4(mix(col,haze,smoothstep(far.x,far.y,deepness)),1.);
          #include <colorspace_fragment>
        }`});
    const o=gl.water=new THREE.Mesh(g,m);o.frustumCulled=false;world.add(o);
  }
  // Fields outside the last canal.
  function country(world){
    const o=new T.Mesh(9000),n=96,green=['#86d455','#98dd62','#7ccb4c'],K=T.K;
    T.bend(o,187,0,TAU,T.DEEP,.25,-1,'#7a9a52',0,'#96cf62');
    for(let q=0;q<24;q++)T.sector(o,186.9,215,q*TAU/24,(q+1)*TAU/24,.25,green[q%3],K.grass,{s:7,step:5});
    const tulips=['#ff5470','#ffd23f','#ff8f3f','#c86bff','#ff7fc0','#fff4e6'];
    for(let q=0;q<24;q++){
      const t0=q*TAU/24,t1=(q+1)*TAU/24;
      if(q%3===1){for(let k=0;k<12;k++){const r=216+k*5;T.sector(o,r,r+3.4,t0+.012,t1-.012,.62,T.blend(tulips[k%6],'#3a8a3a',.22),0,{top:tulips[k%6],step:6});T.sector(o,r+3.4,r+5,t0,t1,.2,'#5f9f3f',K.grass,{step:6});T.bend(o,r,t0+.012,t1-.012,.2,.62,-1,'#4f9f3f',0)}T.sector(o,276,420,t0,t1,.25,green[q%3],K.grass,{s:7,step:9})}
      else T.sector(o,215,420,t0,t1,.25,green[(q+1)%3],K.grass,{s:7,step:9});
    }
    const land=new THREE.Mesh(geometry(o.done()),gl.town);land.receiveShadow=false;world.add(land);
  }
  function sky(world){
    const dome=gl.dome=new THREE.Mesh(new THREE.SphereGeometry(1200,24,14),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
      uniforms:{top:{value:hex('#ffffff')},middle:{value:hex('#ffffff')},low:{value:hex('#ffffff')},haze:gl.shared.haze,sun:{value:X(0,1,0)},glow:{value:hex('#ffffff')},night:{value:0}},
      vertexShader:'varying vec3 way;void main(){way=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`varying vec3 way;uniform vec3 top,middle,low,haze,sun,glow;uniform float night;
        float hash(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
        void main(){
          float y=way.y;
          vec3 c=mix(haze,low,smoothstep(-.02,.10,y));c=mix(c,middle,smoothstep(.06,.34,y));c=mix(c,top,smoothstep(.28,.95,y));
          vec3 s=normalize(vec3(sun.x,.32,sun.z));c+=glow*(.34-.2*night)*pow(max(0.,dot(way,s)),14.);
          if(night>.5)for(int k=0;k<2;k++){
            float n=k==0?110.:46.;vec3 cell=floor(way*n),f=fract(way*n)-.5;float h=hash(cell+float(k)*7.),size=k==0?.42:.36,r=length(f)/size;
            c+=mix(vec3(1.,.96,.82),vec3(.75,.92,1.),fract(h*91.))*step(k==0?.972:.988,h)*(smoothstep(1.,.35,r)*.95+smoothstep(1.,.0,r)*.3)*smoothstep(.02,.16,y);
          }
          gl_FragColor=vec4(c,1.);
          #include <colorspace_fragment>
        }`}));
    dome.renderOrder=-10;dome.frustumCulled=false;world.add(dome);
    // The smiling sun or moon from Autoracen, a rainbow opposite and clouds that drift by.
    const face=gl.face=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:gl.friends,transparent:true,fog:false,depthWrite:false}));face.renderOrder=-9;face.frustumCulled=false;gl.way=X();world.add(face);
    const P=[],C=[],I=[],seg=48;let n=0;
    rainbowColors.forEach((c,k)=>{
      const r=330-9*k,q=hex(c);
      for(let i=0;i<=seg;i++)for(const d of [0,9.2]){const a=Math.PI*i/seg;P.push(cos(a)*(r-d),sin(a)*(r-d)-40,0);C.push(q.r,q.g,q.b);n++;if(i<seg&&d){const b=n-2;I.push(b,b+1,b+2,b+1,b+3,b+2)}}
    });
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(C),3));g.setIndex(I);
    const arc=gl.arc=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.6,fog:false,side:THREE.DoubleSide,depthWrite:false}));arc.renderOrder=-8;arc.frustumCulled=false;world.add(arc);
    const r=M.random(31),white=gl.white=soft({rim:.25,glow:gl.own?.34:.20,fog:!gl.own}),m=new THREE.Matrix4(),turn=new THREE.Quaternion(),e=new THREE.Euler();
    gl.clouds=['cloud0','cloud1'].map((name,k)=>{
      const o=new THREE.InstancedMesh(shape(name),white,13);o.frustumCulled=false;
      for(let i=0;i<13;i++){const a=(i+k*.5)/13*TAU+r()*.3,d=300+r()*260,z=10+r()*13;o.setMatrixAt(i,m.compose(X(cos(a)*d,66+r()*100,sin(a)*d),turn.setFromEuler(e.set(0,r()*6,0)),X(z,z*.8,z)))}
      world.add(o);return o;
    });
    // Hot-air balloons above the roofs.
    gl.balloons=[0,1,2,3].map(k=>{const o=new THREE.Group(),name='balloon'+k%2;o.add(new THREE.Mesh(shape(name),gl.matte),new THREE.Mesh(shape(name).userData.edge,gl.ink));o.userData={a:k*1.7+.6,r:95+k*22,y:44+k*9};o.scale.setScalar(1.5);world.add(o);return o});
    gl.moving.push(t=>{
      face.position.copy(gl.camera.position).add(gl.way);face.quaternion.copy(gl.camera.quaternion);if(gl.own&&gl.arc.userData.at)gl.arc.position.copy(gl.arc.userData.at).add(X(gl.camera.position.x,0,gl.camera.position.z));
      // In a large neighbourhood the sky drifts along with whoever drives there.
      const h=gl.heart,c=gl.camera.position;if(gl.own){const dx=c.x-h.x,dz=c.z-h.z,l=hypot(dx,dz);if(l>220)h.set(c.x,0,c.z);else if(l>1){h.x+=dx/l*min(l,.02);h.z+=dz/l*min(l,.02)}}
      for(const o of gl.clouds){o.rotation.y=t*.004;o.position.set(h.x,0,h.z)}
      for(const o of gl.balloons){const q=o.userData,a=q.a+t*.006;o.position.set(h.x+sin(a)*q.r,q.y+sin(t*.5+q.a)*1.6,h.z-cos(a)*q.r);o.rotation.y=t*.05}
    });
    // Snowflakes in a box that travels along with the camera.
    const F=new Float32Array(3*420).map(()=>_r()*30),flakes=gl.flakes=new THREE.Points(new THREE.BufferGeometry(),new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:gl.shared,
      vertexShader:`uniform float time,ratio;uniform vec2 view;varying float soft;void main(){vec3 q=position+vec3(sin(time*.6+position.y)*.7,-time*1.5,cos(time*.5+position.x)*.7);q=mod(q-cameraPosition+15.,30.)-15.+cameraPosition;vec4 e=viewMatrix*vec4(q,1.);soft=smoothstep(1.,3.,-e.z)*smoothstep(15.,11.,-e.z);gl_Position=projectionMatrix*e;gl_PointSize=.15*projectionMatrix[1][1]*view.y*.5/max(.5,-e.z)*ratio;}`,
      fragmentShader:'varying float soft;void main(){float a=smoothstep(1.,.3,length(gl_PointCoord*2.-1.));gl_FragColor=vec4(1.,1.,1.,a*soft*.95);}'}));
    flakes.geometry.setAttribute('position',new THREE.BufferAttribute(F,3));flakes.frustumCulled=false;flakes.renderOrder=6;world.add(flakes);
  }

  /* ---- Sparks, lights and soft shadows ---------------------------------------------------- */
  const bits=[],lights=[],most=380;
  const PUFF=0,STAR=1,PAPER=2,HEART=3,DROP=4,RING=5;
  function sparksOn(world){
    const g=new THREE.BufferGeometry();for(const k of ['position','color','look'])g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(most*3),3).setUsage(THREE.DynamicDrawUsage));
    // look: size in metres, opacity and one of the kinds above
    gl.sparks=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,vertexColors:true,uniforms:gl.shared,
      vertexShader:`attribute vec3 look;uniform vec2 view;uniform float ratio;varying vec3 tone,kind;
        void main(){vec4 e=modelViewMatrix*vec4(position,1.);tone=color;kind=look;gl_Position=projectionMatrix*e;gl_PointSize=min(260.,look.x*projectionMatrix[1][1]*view.y*.5/max(.5,-e.z)*ratio);}`,
      fragmentShader:`varying vec3 tone,kind;
        void main(){
          vec2 q=gl_PointCoord*2.-1.;float a,k=kind.z;vec3 c=tone;
          if(k<.5)a=smoothstep(1.,.1,length(q));
          else if(k<1.5){q=abs(q);a=smoothstep(.10,.0,q.x*q.y*2.2+.018/(1.02-min(1.,max(q.x,q.y)))-.03)*step(length(q),1.);}
          else if(k<2.5)a=step(max(abs(q.x)*1.5,abs(q.y)),.8);
          else if(k<3.5){vec2 p=vec2(q.x,-q.y)*1.28+vec2(0.,.18);float m=dot(p,p)-1.,h=m*m*m-p.x*p.x*p.y*p.y*p.y;a=smoothstep(.03,-.03,h);c=mix(vec3(1.),c,smoothstep(-.10,-.02,-h-.62)*0.+smoothstep(.12,.22,length(p-vec2(-.45,.48))));}
          else if(k<4.5){float r=length(q);a=smoothstep(1.,.82,r);c=mix(vec3(1.),c,smoothstep(.16,.30,length(q-vec2(-.32,-.36))));}
          else{float r=length(q);a=smoothstep(.72,.84,r)*smoothstep(1.,.90,r);}
          if(a<.02)discard;gl_FragColor=vec4(c,a*kind.y);
          #include <colorspace_fragment>
        }`}));
    gl.sparks.frustumCulled=false;gl.sparks.renderOrder=5;bits.length=lights.length=0;world.add(gl.sparks);
    // Soft shadows under everything that moves.
    const blob=sheet(128,128,(c,S)=>{const q=c.createRadialGradient(S/2,S/2,S*.10,S/2,S/2,S*.5);q.addColorStop(0,'rgba(30,26,58,.44)');q.addColorStop(.5,'rgba(30,26,58,.32)');q.addColorStop(.78,'rgba(30,26,58,.10)');q.addColorStop(1,'rgba(30,26,58,0)');c.fillStyle=q;c.fillRect(0,0,S,S)},false);
    const flat=new THREE.PlaneGeometry(1,1),o=gl.blobs=new THREE.InstancedMesh(flat,new THREE.MeshBasicMaterial({map:blob,transparent:true,depthWrite:false}),48);o.frustumCulled=false;o.renderOrder=1;o.count=0;world.add(o);
  }
  function spark(p,v,color,size,life,kind=STAR,drag=0,fall=6){
    if(bits.length>=most-24)bits.shift();
    bits.push({p:[...p],v:[...v],c:hex(color),size,life,age:0,kind,drag,fall});
  }
  function burst(p,n,{colors=rainbowColors,speed=6,size=.5,life=.8,kind=STAR,up=3,fall=9}={}){
    for(let i=0;i<n;i++){
      const a=_r()*TAU,b=_r()*2-1,q=Math.sqrt(1-b*b)*speed*(.4+_r()*.7);
      spark(p,[cos(a)*q,b*speed*.6+up,sin(a)*q],colors[i%colors.length],size*(.6+_r()*.8),life*(.6+_r()*.7),kind,.6,fall);
    }
  }
  // A light that shines for one frame, for the lamps on the cars.
  const glow=(p,color,size,power=1)=>{if(lights.length<20)lights.push({p,c:hex(color),size,power})};
  // A shadow for one frame: middle, width, length, and the way it lies.
  const lies=[];const shadow=(x,z,w,l,turn=0,y=null,power=1)=>{if(lies.length<48)lies.push([x,z,w,l,turn,y,power])};
  function moveSparks(dt){
    const g=gl.sparks.geometry,P=g.attributes.position.array,C=g.attributes.color.array,L=g.attributes.look.array;let n=0;
    const put=(p,c,a,b,k)=>{P[3*n]=p[0];P[3*n+1]=p[1];P[3*n+2]=p[2];C[3*n]=c.r;C[3*n+1]=c.g;C[3*n+2]=c.b;L[3*n]=a;L[3*n+1]=b;L[3*n+2]=k;n++};
    for(const q of lights){put(q.p,q.c,q.size,.55*q.power,PUFF);put(q.p,gl.pure,q.size*.34,.85*q.power,PUFF)}lights.length=0;
    for(let i=bits.length-1;i>=0;i--){
      const b=bits[i];b.age+=dt;if(b.age>b.life){bits.splice(i,1);continue}
      const k=Math.exp(-b.drag*dt);b.v[1]-=b.fall*dt;for(let q=0;q<3;q++){b.v[q]*=k;b.p[q]+=b.v[q]*dt}
      const u=b.age/b.life,grow=b.kind===PUFF?.7+u*1.6:b.kind===RING?.3+u*1.7:1-u*.45;
      put(b.p,b.c,b.size*grow,(b.kind===PUFF?.55:1)*(1-u)**(b.kind===PUFF||b.kind===RING?1.2:.5),b.kind);
    }
    g.setDrawRange(0,n);for(const k of ['position','color','look'])g.attributes[k].needsUpdate=true;
    const A=gl.blobs.instanceMatrix.array;
    lies.forEach(([x,z,w,l,turn,y,k],i)=>{
      const e=.5,h=y??M.height(x,z),fx=-sin(turn),fz=-cos(turn),up=(M.height(x+fx*e,z+fz*e)-M.height(x-fx*e,z-fz*e))/(2*e),q=1/hypot(1,up),j=16*i;
      // Sideways, forwards (up or down the bridge) and the way up.
      A[j]=cos(turn)*w*k;A[j+1]=0;A[j+2]=-sin(turn)*w*k;A[j+3]=0;A[j+4]=fx*q*l*k;A[j+5]=up*q*l*k;A[j+6]=fz*q*l*k;A[j+7]=0;A[j+8]=-fx*up*q;A[j+9]=q;A[j+10]=-fz*up*q;A[j+11]=0;A[j+12]=x;A[j+13]=h+.055;A[j+14]=z;A[j+15]=1;
    });
    gl.blobs.count=lies.length;gl.blobs.visible=lies.length>0;gl.blobs.instanceMatrix.needsUpdate=true;lies.length=0;
  }

  // Give the memory of the town back, when another game needs it.
  function close(){
    if(!gl?.scene)return;
    gl.scene.traverse(o=>{o.geometry?.userData.edge?.dispose();o.geometry?.dispose();if(o.isInstancedMesh)o.dispose()});
    for(const p of gl.pieces){p.near.dispose();p.far.dispose();p.edge?.geometry.dispose()}
    gl.own?.close();gl.props?.close?.();gl.sun.shadow.map?.dispose();gl.sun.shadow.map=null;gl.water?.material.uniforms.mirror?.value.dispose();gl.water=null;gl.blobs.material.map.dispose();
    gl.renderer.renderLists?.dispose();gl.scene=gl.from=null;gl.theme=-1;gl.pieces=[];gl.moving=[];bits.length=lights.length=lies.length=0;gl.renderer.setSize(1,1,false);
  }

  /* ---- A frame -------------------------------------------------------------------------- */
  // In a neighbourhood that is too large for one picture of all shadows, that picture moves along. It jumps by whole pixels, so nothing shimmers.
  function follow(){
    const c=gl.camera,e=c.matrixWorld.elements,l=hypot(e[8],e[10])||1,far=gl.own.shade*.42,x=c.position.x-e[8]/l*far,z=c.position.z-e[10]/l*far;
    // New houses in the distance ask for a new picture too, but not more than twice a second.
    const now=performance.now(),still=gl.lit&&hypot(gl.lit[0]-x,gl.lit[1]-z)<gl.own.shade*.22;if(still&&!(gl.own.fresh&&now-gl.drawn>500))return;gl.own.fresh=false;gl.lit=[x,z];gl.drawn=now;
    const {sun}=gl,way=sun.position.clone().sub(sun.target.position).normalize(),side=X(0,1,0).cross(way).normalize(),up=way.clone().cross(side),px=2*gl.own.shade/sun.shadow.mapSize.x,p=X(x,0,z),u=Math.round(p.dot(side)/px)*px,v=Math.round(p.dot(up)/px)*px;
    p.copy(side).multiplyScalar(u).addScaledVector(up,v);sun.target.position.copy(p);sun.position.copy(p).addScaledVector(way,420);sun.target.updateMatrixWorld();sun.updateMatrixWorld();gl.renderer.shadowMap.needsUpdate=true;
  }
  function detail(){
    const eye=gl.camera.position;
    if(gl.own){
      // After a jump to another place everything around it is built at once, behind the closed curtain.
      if(!gl.from||hypot(gl.from.x-eye.x,gl.from.z-eye.z)>36)gl.own.rush(eye.x,eye.z,gl.small?130:190,gl.small?14:26);
      (gl.from??=X()).copy(eye);gl.own.detail(eye);follow();return;
    }
    for(const s of gl.pieces){const d=s.ball.center.distanceTo(eye)-s.ball.radius,close=d<(gl.small?26:44);s.o.geometry=close?s.near:s.far;if(s.edge)s.edge.visible=d<70}
  }
  function draw(t,dt){
    const {scene,camera,shared,renderer}=gl;shared.time.value=t;shared.ratio.value=renderer.getPixelRatio();gl.dome.position.copy(camera.position);
    camera.updateMatrixWorld();for(const f of gl.moving)f(t,dt);
    detail();moveSparks(dt);
    if(gl.props){
      // Shadows of the town are drawn once for every theme, with everything in it.
      // For that one time the picture itself is looked at with closed eyes, because only its shadows matter.
      if(renderer.shadowMap.needsUpdate){gl.props.show(t,true);renderer.render(scene,gl.shut)}
      gl.props.show(t);
    }
    renderer.render(scene,camera);
  }
  return {open,close,resize,build,setTheme,draw,spark,burst,glow,shadow,PUFF,STAR,PAPER,HEART,DROP,RING,rainbowColors,themes,soft,inkMaterial,outfit,unpack,trim,geometry,sheet,shape,get gl(){return gl},get scene(){return gl?.scene},get camera(){return gl?.camera}};
})();
