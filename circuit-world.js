'use strict';
// Autoracen, part 3. Everything in 3D: the road, the four worlds, the cars and the sparks.
// Textures are drawn here in code, because pages opened from a folder may not hand image files to WebGL.
const CircuitWorld=(()=>{
  const {ease,point}=Tracks;
  const paints=['#ff3883','#1889fa','#ff8316'];
  const rainbowColors=['#ff5679','#ff9d37','#ffe355','#74e779','#42ceff','#7875fd','#db7df5'];
  const themes=[
    {name:'De bloementuin',sky:['#1f8ffb','#69c8ff','#d8f4ff'],haze:'#c3e9ff',sun:'#fff0cf',power:2.75,from:[-.46,.78,.42],air:['#e3f0ff','#a9d48c'],fill:1.7,
      grass:['#74cf45','#8edb57','#5db63a'],petals:['#ffffff','#fff3a8','#ffb8dc'],road:['#5b6685','#6a7595'],mark:'#eef2ff',edge:'#fffbe6',curb:['#ff4660','#fffbea'],rail:['#ff5f86','#fffdf2'],forest:130,body:['#fff0cf','#ffb62e','#c9a57a'],pillar:'#fff3da',
      trees:[['apple',5],['blossom',4]],low:[['bush',4],['daisy',7],['tulip',6],['toadstool',1],['rock',1]],face:6,friends:[3,4]},
    {name:'Het herfstbos',sky:['#5f7df2','#ff9fb4','#ffe3a6'],haze:'#ffd2a6',sun:'#ffe0a8',power:2.9,from:[-.74,.48,.40],air:['#ffe4e0','#c98f5a'],fill:1.65,
      grass:['#e2a63c','#f0bb50','#c98a2e'],petals:['#e4572e','#fff0c0','#c8451f'],road:['#6a5a78','#7a6a8a'],mark:'#fff0dc',edge:'#fff4d6',curb:['#ff7a2e','#fff4d6'],rail:['#ff8a3a','#fff4d6'],forest:230,body:['#ffe0b0','#e4572e','#a8683c'],pillar:'#c98a55',
      trees:[['autumn',5],['maple',4],['pine',3]],low:[['pumpkin',2],['hay',1.4],['toadstool',2],['bush',1.5],['rock',1]],face:6,friends:[4,3]},
    {name:'Het toverbos',sky:['#0d0c40','#3a2a92','#a866d8'],haze:'#5a3fae',sun:'#cfd6ff',power:2.15,from:[.42,.80,.40],air:['#a9a4ff','#5a3f9a'],fill:2.15,night:true,
      grass:['#2a8a8c','#3fae9f','#1f6a7c'],petals:['#8df0ff','#ff9fe6','#d9ccff'],road:['#33306e','#403c82'],mark:'#8df0ff',edge:'#8df0ff',curb:['#ffd23f','#7a5cf0'],rail:['#8a5cff','#ffd23f'],forest:170,body:['#7a63d8','#48e0f0','#4a3a9a'],pillar:'#8a72e0',
      trees:[['magic',6],['pine',2]],low:[['crystal',3],['glowcap',4],['glow',6],['rock',1]],face:7,friends:[5,3]},
    {name:'Het wolkenrijk',sky:['#3d7bf2','#8fc7ff','#ffd9ee'],haze:'#e4e0ff',sun:'#fff4dc',power:2.6,from:[-.40,.80,.44],air:['#f4f2ff','#cdb6f2'],fill:1.95,clouds:true,
      grass:['#8edb57','#a5e66a','#6cc644'],petals:['#ffffff','#ffb8dc','#fff3a8'],road:['#7a8fd8','#8a9fe4'],mark:'#ffffff',edge:'#ffffff',curb:['#ff8fc4','#ffffff'],rail:['#ff9fd0','#8fdcff'],body:['#ffffff','#ff9fd0','#b9a8ee'],pillar:'#ffffff',
      trees:[['candy',5],['lolly',4]],low:[['tulip',4],['daisy',4],['bush',2],['crystal',1]],face:6,friends:[5,4]}
  ];

  let gl=null;
  /* ---- Surfaces ------------------------------------------------------------------------- */
  const hex=c=>new THREE.Color(c);
  function unpack(m){
    const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
    const p=new Uint16Array(bytes(m.p).buffer),q=new Int8Array(bytes(m.q).buffer),c=bytes(m.c),n=m.n*3;
    const P=new Float32Array(n),N=new Float32Array(n),C=new Float32Array(n);
    for(let k=0;k<n;k++){
      const v=c[k]/255;P[k]=m.lo[k%3]+p[k]/65535*m.s;N[k]=q[k]/127;C[k]=v<=.04045?v/12.92:((v+.055)/1.055)**2.4;
    }
    const g=mesh({position:P,normal:N,color:C},new Uint16Array(bytes(m.i).buffer));
    // Where a point of a driver sits on the painted sheet.
    if(m.u){const u=new Uint16Array(bytes(m.u).buffer);g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(u.length).map((_,k)=>k%2?1-u[k]/65535:u[k]/65535),2))}
    return edged(g,m.e);
  }
  // The same points again for the dark contour.
  function edged(g,count){
    const {position,normal,uv}=g.attributes;g.userData.edge=mesh({position,normal,...uv&&{uv}},g.index);g.userData.edge.setDrawRange(0,count);return g;
  }
  // The other arm.
  function mirrored(g){
    const flip=a=>a.array.map((v,k)=>k%3?v:-v),{position,normal,color,uv}=g.attributes;
    return edged(mesh({position:flip(position),normal:flip(normal),color,uv},g.index.array.map((v,k,all)=>all[k%3?k+(k%3===1?1:-1):k])),g.userData.edge.drawRange.count);
  }
  function mesh(attributes,index){
    const g=new THREE.BufferGeometry(),sizes={uv:2,spot:2,cell:2,phase:1};
    for(const [k,v] of Object.entries(attributes))g.setAttribute(k,v.isBufferAttribute?v:new THREE.BufferAttribute(v,sizes[k]||3));
    g.setIndex(index.isBufferAttribute?index:new THREE.BufferAttribute(index,1));return g;
  }
  // A coarse copy for far away: points that share a small cube melt together.
  function coarse(g,cells){
    const {position,normal,color}=g.attributes,P=position.array,b=new THREE.Vector3(),index=g.index.array;
    g.computeBoundingBox();const {min}=g.boundingBox;g.boundingBox.getSize(b);
    const size=Math.max(b.x,b.y,b.z)/cells,seen=new Map(),at=[],sum=[],I=[];
    for(let i=0;i<position.count;i++){
      const key=[0,1,2].map(q=>Math.round((P[3*i+q]-[min.x,min.y,min.z][q])/size)).join();
      if(!seen.has(key)){seen.set(key,sum.length);sum.push([0,0,0,0,0,0,0,0,0,0])}
      const k=at[i]=seen.get(key),v=sum[k];v[9]++;
      for(let q=0;q<3;q++){v[q]+=P[3*i+q];v[3+q]+=normal.array[3*i+q];v[6+q]+=color.array[3*i+q]}
    }
    for(let i=0;i<index.length;i+=3){const [a,c,d]=[at[index[i]],at[index[i+1]],at[index[i+2]]];if(a!==c&&c!==d&&d!==a)I.push(a,c,d)}
    const part=o=>new Float32Array(sum.flatMap(v=>[v[o]/v[9],v[o+1]/v[9],v[o+2]/v[9]]));
    return mesh({position:part(0),normal:part(3),color:part(6)},new Uint16Array(I));
  }
  // A plain round leg of one metre, which is stretched to size. Darker near the ground and below the road.
  function column(sides=12){
    const P=[],N=[],C=[],I=[];
    for(const [y,shade] of [[0,.62],[.12,.95],[.86,1],[1,.55]])for(let k=0;k<=sides;k++){
      const a=k/sides*Math.PI*2,x=Math.cos(a),z=Math.sin(a);P.push(x*.5,y,z*.5);N.push(x,0,z);C.push(shade,shade,shade*1.04);
    }
    for(let r=0;r<3;r++)for(let k=0;k<sides;k++){const a=r*(sides+1)+k,b=a+sides+1;I.push(a,b,a+1,a+1,b,b+1)}
    const g=mesh({position:new Float32Array(P),normal:new Float32Array(N),color:new Float32Array(C)},new Uint16Array(I));
    g.userData.edge=mesh({position:g.attributes.position,normal:g.attributes.normal},g.index);return g;
  }
  // A cartoon flame that points backwards.
  function flame(sides=10){
    const P=[],N=[],C=[],I=[],line=[[.35,0,'#fffbd6'],[.92,.10,'#fff08a'],[1,.24,'#ffd83c'],[.80,.46,'#ffae28'],[.46,.72,'#ff7a2a'],[.02,1,'#ff4a3a']];
    line.forEach(([r,z,color])=>{const c=hex(color);for(let k=0;k<=sides;k++){const a=k/sides*Math.PI*2;P.push(Math.cos(a)*r,Math.sin(a)*r,z);N.push(Math.cos(a),Math.sin(a),z-.4);C.push(c.r,c.g,c.b)}});
    for(let r=0;r<line.length-1;r++)for(let k=0;k<sides;k++){const a=r*(sides+1)+k,b=a+sides+1;I.push(a,a+1,b,a+1,b+1,b)}
    const g=mesh({position:new Float32Array(P),normal:new Float32Array(N),color:new Float32Array(C)},new Uint16Array(I));
    g.userData.edge=mesh({position:g.attributes.position,normal:g.attributes.normal},g.index);return g;
  }
  // Soft storybook light: a broad lit side, coloured shade and a pale rim.
  function soft({shine=0,rim=.4,glow=0,lawn=false,...rest}={}){
    const m=new THREE.MeshLambertMaterial({vertexColors:true,...rest});
    m.onBeforeCompile=s=>{
      s.fragmentShader=s.fragmentShader
        .replace('#include <lights_lambert_pars_fragment>',THREE.ShaderChunk.lights_lambert_pars_fragment.replace(
          'saturate( dot( geometryNormal, directLight.direction ) )','smoothstep( -.02, .62, dot( geometryNormal, directLight.direction ) )'))
        .replace('#include <map_fragment>',lawn?`
          float away=length(vViewPosition);
          vec4 blades=mix(texture2D(map,vMapUv),texture2D(map,vMapUv*.143+.31),smoothstep(26.,120.,away)*.85);
          diffuseColor*=blades;
          float mow=abs(fract(vMapUv.x*.25)-.5)*4.-1.;
          diffuseColor.rgb*=1.+.055*clamp(mow*14.,-1.,1.);`:'#include <map_fragment>')
        .replace('#include <opaque_fragment>',`
          vec3 eye=normalize(vViewPosition);
          outgoingLight+=diffuseColor.rgb*(${glow.toFixed(2)}+${rim.toFixed(2)}*pow(1.-saturate(dot(normal,eye)),3.));
          ${shine?`vec3 halfway=normalize(eye+normalize((viewMatrix*vec4(-.42,.78,.46,0.)).xyz));
          outgoingLight+=vec3(1.,.98,.92)*smoothstep(.25,.75,pow(saturate(dot(normal,halfway)),60.))*${shine.toFixed(2)};`:''}
          #include <opaque_fragment>`);
    };
    m.customProgramCacheKey=()=>['soft',shine,rim,glow,lawn].join();
    return m;
  }
  // A dark comic contour: the same shape again, inside out and two pixels larger.
  function inkMaterial(wind){
    return new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:wind?{...gl.shared,wind}:gl.shared,
      vertexShader:`uniform vec2 view;uniform float line;uniform vec2 far;varying float mist;${wind?blowing:''}
        void main(){
          vec4 p=vec4(position,1.);vec3 n=normal;${wind?'p.xyz+=blown(p.xyz,uv);':''}
          #ifdef USE_INSTANCING
          p=instanceMatrix*p;n=mat3(instanceMatrix)*n;
          #endif
          vec4 e=modelViewMatrix*p,c=projectionMatrix*e;
          n=normalize(normalMatrix*n);
          c.xy+=normalize((projectionMatrix*vec4(n,0.)).xy+1e-5)*line*2./view*c.w*min(1.,13./c.w);
          mist=smoothstep(far.x,far.y,-e.z);gl_Position=c;
        }`,
      fragmentShader:`uniform vec3 ink,haze;varying float mist;
        void main(){gl_FragColor=vec4(mix(ink,haze,mist),1.);
        #include <colorspace_fragment>
        }`});
  }

  /* ---- Drivers -------------------------------------------------------------------------- */
  // The faces are paintings on one sheet (2048 x 1024). The shader pulls at the paint: lids close, eyes turn, mouths open further.
  // In pixels of the sheet: both eyes, half the size of an eye, the middle of the upper lip and the colour of the lashes.
  const faces=[
    {eyes:[174.7,302.4,401.3,302.4],size:[57,42],lip:[289,470],lash:'#4a2218'},
    {eyes:[753.3,302.4,974.7,302.4],size:[55,43],lip:[867,465],lash:'#3a1c12'},
    {eyes:[1294.8,160,1586,159.1],size:[49,45],lip:[-999,-999],lash:'#0f0a0c'}
  ];
  // Hair is painted from root to tip in the upper right corner of the sheet, so its place there tells how far it may blow.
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
  function skin(rig,wind,shine=0){
    const m=soft({shine,rim:.2,map:gl.sheet}),first=m.onBeforeCompile;
    m.onBeforeCompile=s=>{
      first(s);Object.assign(s.uniforms,rig,{wind});
      s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+blowing).replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed+=blown(position,uv);');
      s.fragmentShader=s.fragmentShader.replace('#include <map_pars_fragment>','#include <map_pars_fragment>\n'+alive).replace('#include <map_fragment>','diffuseColor*=face(vMapUv);')
        // Paint already has its own light and shade, so half of the light is even.
        .replace('vec3 eye=normalize(vViewPosition);','vec3 eye=normalize(vViewPosition);outgoingLight=mix(outgoingLight,diffuseColor.rgb*lamp,.55);');
    };
    m.customProgramCacheKey=()=>'driver'+shine;m.userData.keep=true;
    return m;
  }
  // The paints of one driver, with the dials that move the face and the hair.
  function outfit(hero){
    const f=faces[hero],calm={value:new THREE.Vector3()},wind={value:new THREE.Vector3(.02,0,0)};
    const rig={eyes:{value:f.eyes},eyeSize:{value:new THREE.Vector2(...f.size)},lip:{value:new THREE.Vector2(...f.lip)},lash:{value:hex(f.lash)},
      mood:{value:[0,0,1,0]},gaze:{value:new THREE.Vector2()},lamp:gl.lamp};
    return {rig,wind,paint:skin(rig,calm),gloss:skin(rig,calm,.5),hair:skin(rig,wind),line:inkMaterial(wind)};
  }

  /* ---- Drawn textures ------------------------------------------------------------------- */
  function sheet(w,h,draw,repeat=true){
    const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=gl.sharp;
    if(repeat)t.wrapS=t.wrapT=THREE.RepeatWrapping;
    return t;
  }
  const random=seed=>()=>(seed=seed*16807%2147483647)/2147483647;
  function speckle(c,w,h,n,colors,size,seed=7){
    const r=random(seed);
    for(let i=0;i<n;i++){
      c.globalAlpha=.05+r()*.12;c.fillStyle=colors[i%colors.length];
      c.beginPath();c.ellipse(r()*w,r()*h,size*(.4+r()),size*(.3+r()*.5),r()*3,0,7);c.fill();
    }
    c.globalAlpha=1;
  }
  // Wide, soft patches of another tone.
  function smudge(c,w,h,n,colors,size,alpha,seed=3){
    const r=random(seed);
    for(let i=0;i<n;i++){
      const s=size*(.5+r()),x=r()*w,y=r()*h,color=colors[i%colors.length];
      for(const dy of [-h,0,h]){
        const g=c.createRadialGradient(x,y+dy,0,x,y+dy,s);g.addColorStop(0,color+Math.round(alpha*255).toString(16).padStart(2,'0'));g.addColorStop(1,color+'00');
        c.fillStyle=g;c.fillRect(x-s,y+dy-s,2*s,2*s);
      }
    }
  }
  const twinkle=(c,x,y,r,color)=>{
    c.fillStyle=color;c.beginPath();
    for(let i=0;i<8;i++){const a=i*Math.PI/4,q=i%2?r*.22:r;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}
    c.closePath();c.fill();
  };
  // One texture spans the road from edge to edge and repeats every 16 metres.
  function roadSheet(kind,th){
    return sheet(512,1024,(c,w,h)=>{
      const stripes=(list)=>list.forEach((v,i)=>{c.fillStyle=v;c.fillRect(w*(.045+.91*i/list.length),0,w*.91/list.length+1,h)});
      if(kind==='rainbow'){
        stripes(rainbowColors);
        const shade=c.createLinearGradient(0,0,w,0);shade.addColorStop(0,'#ffffff55');shade.addColorStop(.5,'#ffffff00');shade.addColorStop(1,'#ffffff55');
        c.fillStyle=shade;c.fillRect(0,0,w,h);const r=random(5);
        for(let i=0;i<26;i++)twinkle(c,w*(.08+.84*r()),h*r(),7+r()*13,'#ffffffcc');
      }else if(kind==='ice'){
        c.fillStyle='#a5e6ff';c.fillRect(0,0,w,h);speckle(c,w,h,200,['#ffffff','#6fc8f5'],70,3);
        c.strokeStyle='#ffffffb0';c.lineCap='round';const r=random(11);
        for(let i=0;i<34;i++){const x=r()*w,y=r()*h,l=40+r()*90;c.lineWidth=2+r()*4;c.beginPath();c.moveTo(x,y);c.lineTo(x+l*.35,y-l);c.stroke()}
        for(let i=0;i<14;i++)twinkle(c,w*r(),h*r(),8+r()*14,'#ffffff');
      }else if(kind==='wood'){
        for(let i=0;i<16;i++){
          c.fillStyle=['#c98a55','#d69a63','#bd7d49','#cf9159'][i*5%4];c.fillRect(0,i*64,w,64);
          c.fillStyle='#7a4a2a';c.fillRect(0,i*64,w,5);c.fillStyle='#ffe6bd66';c.fillRect(0,i*64+6,w,4);
          c.fillStyle='#6b3f27';for(const x of [.09,.91]){c.beginPath();c.arc(w*x,i*64+33,6,0,7);c.fill()}
        }
        speckle(c,w,h,260,['#8a5a34','#f2c48a'],26,9);
      }else if(kind==='cloud'){
        c.fillStyle='#b9a6f2';c.fillRect(0,0,w,h);smudge(c,w,h,40,['#ffffff','#ffb3dc','#9fc4ff'],150,.42,13);
        const r=random(17);for(let i=0;i<26;i++){const x=r()*w,y=40+r()*(h-80);c.globalAlpha=.34;c.fillStyle='#ffffff';for(const [a,b,q] of [[-26,4,17],[0,-6,25],[27,3,19]]){c.beginPath();c.arc(x+a,y+b,q,0,7);c.fill()}}c.globalAlpha=1;
        c.fillStyle='#ffffff';for(let i=0;i<4;i++)for(const x of [.35,.65]){c.beginPath();c.roundRect(w*x-6,i*256+40,12,110,6);c.fill()}
      }else{
        c.fillStyle=th.road[0];c.fillRect(0,0,w,h);
        smudge(c,w,h,46,[th.road[1],'#20264a','#ffffff'],170,.13);speckle(c,w,h,1500,[th.road[1],'#ffffff','#20264a'],4);
        c.fillStyle=th.mark;for(let i=0;i<2;i++)for(const x of [.35,.65]){c.beginPath();c.roundRect(w*x-5,i*512+90,10,200,5);c.fill()}
      }
      // Kerbs on both sides, with a pale line inside.
      for(const left of [true,false]){
        const x=left?0:w*.95;
        for(let i=0;i<8;i++){c.fillStyle=kind==='rainbow'||kind==='ice'?'#ffffff':th.curb[i%2];c.fillRect(x,i*128,w*.05,128)}
        c.fillStyle=th.edge;c.fillRect(left?w*.05:w*.934,0,w*.016,h);
      }
    });
  }
  function lawnSheet(th){
    return sheet(512,512,(c,w,h)=>{
      c.fillStyle=th.grass[0];c.fillRect(0,0,w,h);smudge(c,w,h,40,[th.grass[1],th.grass[2]],120,.38);
      const r=random(21);c.lineCap='round';
      for(let i=0;i<1100;i++){
        const x=r()*w,y=r()*h,l=5+r()*9;c.globalAlpha=.16+r()*.3;c.lineWidth=1.4+r()*1.8;c.strokeStyle=th.grass[1+i%2];
        c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+r()*4-2,y-l*.6,x+r()*8-4,y-l);c.stroke();
      }
      c.globalAlpha=1;
      // Tiny flowers in small groups.
      for(let i=0;i<9;i++){
        const x=40+r()*(w-80),y=40+r()*(h-80),color=th.petals[i%th.petals.length];
        for(let k=0;k<3+r()*4;k++){
          const a=x+(r()-.5)*70,b=y+(r()-.5)*70;c.fillStyle=color;
          for(let q=0;q<5;q++){c.beginPath();c.arc(a+Math.cos(q*1.257)*4.2,b+Math.sin(q*1.257)*4.2,3.4,0,7);c.fill()}
          c.fillStyle='#ffd23f';c.beginPath();c.arc(a,b,2.6,0,7);c.fill();
        }
      }
    });
  }
  const lettering=(c,text,x,y,size,fill,rim,width)=>{
    c.textAlign='center';c.textBaseline='middle';c.font='900 '+size+'px "Comic Sans MS","Chalkboard SE",system-ui,sans-serif';
    c.lineJoin='round';c.lineWidth=width;c.strokeStyle=rim;c.strokeText(text,x,y);c.fillStyle=fill;c.fillText(text,x,y);
  };
  const pointed=(c,x,y,r)=>{
    c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.5:r;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}c.closePath();
  };
  function bannerSheet(kind){
    return sheet(1024,176,(c,w,h)=>{
      const g=c.createLinearGradient(0,0,0,h),[a,b]={start:['#ffd83c','#ff9d1a'],gate:['#4fd2ff','#1567dc'],done:['#8bee5a','#22a94c'],finish:['#ff6fa8','#e61a68']}[kind];
      g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle='#fffdf2';c.fillRect(0,0,w,h);c.fillStyle=g;c.fillRect(0,12,w,h-24);
      if(kind==='finish')for(const x of [0,w-240])for(let i=0;i<6;i++)for(let j=0;j<4;j++){c.fillStyle=(i+j)%2?'#23264d':'#ffffff';c.fillRect(x+i*40,12+j*38,40,38)}
      if(kind==='start'||kind==='finish')lettering(c,kind==='start'?'START':'FINISH',w/2,h/2+7,112,'#ffffff',kind==='start'?'#b85a00':'#8f0f48',20);
      else for(const [x,r] of [[-300,38],[-150,48],[0,62],[150,48],[300,38]]){
        c.lineJoin='round';pointed(c,w/2+x,h/2+6,r);c.lineWidth=16;c.strokeStyle='#ffffff';c.stroke();c.fillStyle='#ffd02c';c.fill();
      }
    },false);
  }
  const boostSheet=()=>sheet(256,256,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,'#00b7c4');g.addColorStop(.5,'#1de9d6');g.addColorStop(1,'#00b7c4');c.fillStyle=g;c.fillRect(0,0,w,h);
    for(const y of [0,128]){
      c.beginPath();for(const [x,q] of [[24,96],[128,20],[232,96],[232,54],[128,-22],[24,54]])c.lineTo(x,y+q+26);c.closePath();
      c.fillStyle='#fff27a';c.fill();
      c.beginPath();for(const [x,q] of [[24,96],[128,20],[232,96],[232,54],[128,-22],[24,54]])c.lineTo(x,y+q+26-256);c.closePath();c.fill();
    }
    c.fillStyle='#ffffff';c.fillRect(0,0,12,h);c.fillRect(w-12,0,12,h);
  });
  const railSheet=th=>sheet(8,256,(c,w,h)=>{th.rail.forEach((v,i)=>{c.fillStyle=v;c.fillRect(0,i*h/2,w,h/2)})});
  const checkSheet=()=>sheet(256,64,(c)=>{for(let i=0;i<16;i++)for(let j=0;j<4;j++){c.fillStyle=(i+j)%2?'#22254a':'#ffffff';c.fillRect(i*16,j*16,16,16)}});
  const blobSheet=()=>sheet(64,128,(c,w,h)=>{
    c.save();c.scale(1,2);const g=c.createRadialGradient(32,32,4,32,32,31);
    g.addColorStop(0,'#141244d0');g.addColorStop(.55,'#14124488');g.addColorStop(1,'#14124400');c.fillStyle=g;c.fillRect(0,0,64,64);c.restore();
  },false);

  /* ---- The stage ------------------------------------------------------------------------ */
  function open(canvas){
    if(gl)return true;
    if(typeof THREE==='undefined')return false;
    let renderer;
    try{renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})}catch{return false}
    const small=Math.min(screen.width,screen.height)<700||renderer.capabilities.maxTextureSize<8192;
    gl={renderer,small,lamp:{value:1},outfits:[],sharp:Math.min(8,renderer.capabilities.getMaxAnisotropy()),shape:{},w:1,h:1,quality:1,slow:0,
      shared:{view:{value:new THREE.Vector2(1,1)},line:{value:2.1},far:{value:new THREE.Vector2(120,520)},ink:{value:hex('#2a2355')},haze:{value:hex('#ffffff')},time:{value:0},light:{value:hex('#ffffff')}}};
    renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;renderer.shadowMap.autoUpdate=false;
    for(const [k,m] of Object.entries(CircuitModels.models))gl.shape[k]=unpack(m);
    gl.shape.pillar=column();gl.shape.flame=flame();for(const k of [0,1,2])gl.shape[`arm${k}L`]=mirrored(gl.shape['arm'+k]);
    gl.paint=soft({shine:.5});gl.matte=soft();gl.gold=soft({shine:.7,glow:.18});gl.fire=new THREE.MeshBasicMaterial({vertexColors:true});gl.ink=inkMaterial();
    gl.ghost=new THREE.MeshLambertMaterial({color:'#d9f4ff',transparent:true,opacity:.34,depthWrite:false});
    gl.camera=new THREE.PerspectiveCamera(62,1,.3,1600);
    gl.blob=new THREE.MeshBasicMaterial({map:blobSheet(),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
    gl.boost=boostSheet();gl.check=checkSheet();gl.banners=Object.fromEntries(['start','gate','done','finish'].map(k=>[k,new THREE.MeshLambertMaterial({map:bannerSheet(k)})]));
    gl.ready=[];
    const painting=src=>{
      const picture=new Image(),art=new THREE.Texture(picture);picture.src=src;art.colorSpace=THREE.SRGBColorSpace;art.anisotropy=gl.sharp;
      gl.ready.push(picture.decode().then(()=>{art.needsUpdate=true;gl.fresh=true}).catch(()=>{}));return art;
    };
    gl.friends=painting(CircuitModels.friends);gl.sheet=painting(CircuitModels.drivers);
    canvas.addEventListener('webglcontextlost',e=>e.preventDefault());
    canvas.addEventListener('webglcontextrestored',()=>{renderer.shadowMap.needsUpdate=true});
    return true;
  }
  function resize(w,h){
    if(!gl||!w||!h)return;
    const {renderer,camera}=gl,ratio=Math.min(devicePixelRatio||1,2,Math.sqrt((gl.small?1.9e6:3.4e6)/(w*h)))*gl.quality;
    gl.w=w;gl.h=h;renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);
    gl.shared.view.value.set(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();
  }

  /* ---- Building a course ---------------------------------------------------------------- */
  function strip(){return {P:[],N:[],U:[],C:[],I:[],n:0}}
  function solid(s,colors=false){
    const a={position:new Float32Array(s.P),normal:new Float32Array(s.N)};
    if(s.U.length)a.uv=new Float32Array(s.U);if(colors)a.color=new Float32Array(s.C);
    return mesh(a,s.n>65535?new Uint32Array(s.I):new Uint16Array(s.I));
  }
  // Pushes a run of cross sections. line: [across, up, normalAcross, normalUp] points.
  // Seen along the road, points that go round clockwise need flip to face outwards.
  function sweep(s,tr,i,line,first,u,v,color,flip=!color){
    const j=3*i,{P,U,R}=tr;
    line.forEach(([x,y,a,b],k)=>{
      for(let q=0;q<3;q++){s.P.push(P[j+q]+R[j+q]*x+U[j+q]*y);s.N.push(R[j+q]*a+U[j+q]*b)}
      if(u)s.U.push(u[k],v);if(color)s.C.push(...color[k]);
    });
    if(!first){
      const m=line.length,b=s.n,a=b-m;
      for(let k=0;k<m-1;k++)flip?s.I.push(a+k,a+k+1,b+k,a+k+1,b+k+1,b+k):s.I.push(a+k,b+k,a+k+1,a+k+1,b+k,b+k+1);
    }
    s.n+=line.length;
  }
  // Close an open end. Points that go round clockwise, seen along the road, face forwards with sign 1.
  function cap(s,tr,i,line,sign,color){
    const b=s.n,j=3*i,face=color?sign:-sign;
    for(const [x,y] of line){
      for(let q=0;q<3;q++){s.P.push(tr.P[j+q]+tr.R[j+q]*x+tr.U[j+q]*y);s.N.push(tr.T[j+q]*face)}
      if(color)s.C.push(...color);else s.U.push(.5,.1);
    }
    for(let k=1;k<line.length-1;k++)sign>0?s.I.push(b,b+k+1,b+k):s.I.push(b,b+k,b+k+1);
    s.n+=line.length;
  }
  function roadMeshes(tr,th,add){
    const tops={},rails=strip(),body=strip(),arch=strip(),rgb=c=>hex(c).toArray(),[side,trim,under]=th.body.map(rgb);
    // The side profile runs from the left kerb, below the road, to the right kerb.
    const profile=hw=>[[-hw,0,-.3,.95],[-hw-.18,-.10,-1,.2],[-hw-.18,-.10,-1,0],[-hw-.18,-.34,-1,0],[-hw-.18,-.34,-1,0],[-hw-.12,-.62,-.9,-.4],[-hw+.9,-1.05,-.4,-.9],
      [hw-.9,-1.05,.4,-.9],[hw+.12,-.62,.9,-.4],[hw+.18,-.34,1,0],[hw+.18,-.34,1,0],[hw+.18,-.10,1,0],[hw+.18,-.10,1,.2],[hw,0,.3,.95]].map(p=>[p[0],p[1],p[2],p[3]]);
    const tones=(side,trim,under)=>[side,side,trim,trim,side,side,under,under,side,side,trim,trim,side,side];
    // Loopings are seen from below as well, so rainbow road gets a cheerful underside that shines a little.
    const plain=tones(side,trim,under),bright=tones(rgb('#ffffff'),rgb('#ffd23f'),rgb(th.night?'#8f7cff':'#ff9fdc'));
    const broken=i=>tr.gap[i]||i>0&&(tr.gap[i-1]||tr.cut[i]);
    let last=null,under0=null;
    for(let i=0;i<tr.n;i++){
      if(tr.gap[i]){last=null;continue}
      const kind=tr.mat[i],hw=tr.hw[i],tub=tr.tub[i],v=tr.S[i]/16,fresh=i===0||broken(i);
      const s=tops[kind]||(tops[kind]=strip()),cols=11,line=[],us=[];
      for(let k=0;k<cols;k++){const x=hw*(2*k/(cols-1)-1);line.push([x,tub*x*x/2,-tub*x,1]);us.push(k/(cols-1))}
      // A change of material repeats the last row in the new texture.
      if(!fresh&&last!==kind)sweep(s,tr,i-1,line,true,us,tr.S[i-1]/16);
      sweep(s,tr,i,line,fresh,us,v);
      const rise=tub*hw*hw/2,low=kind==='rainbow'?arch:body,tone=low===arch?bright:plain;
      const shapeLine=profile(hw).map(([x,y,a,b])=>[x,y+rise*Math.min(1,(x/hw)**2),a,b]);
      if(!fresh&&(last==='rainbow')!==(kind==='rainbow'))sweep(low,tr,i-1,under0,true,null,0,tone);
      sweep(low,tr,i,shapeLine,fresh,null,0,tone);last=kind;under0=shapeLine;
      const ends=i===tr.n-1||tr.gap[i+1]||tr.cut[i+1];
      if(fresh)cap(low,tr,i,shapeLine,-1,trim);
      if(ends)cap(low,tr,i,shapeLine,1,trim);
      for(const [bit,sg] of [[1,-1],[2,1]]){
        if(!(tr.rail[i]&bit)){continue}
        const lineR=[[hw-.34,-.1,-1,0],[hw-.34,.50,-1,.1],[hw-.20,.80,-.7,.7],[hw+.06,.92,0,1],[hw+.32,.80,.7,.7],[hw+.42,.50,1,.1],[hw+.42,-.3,1,0]].map(([x,y,a,b])=>[sg*x,y+rise,sg*a,b]);
        if(sg<0)lineR.reverse();
        const go=i>0&&!fresh&&tr.rail[i-1]&bit,r=rails[bit]=rails[bit]||strip();
        sweep(r,tr,i,lineR,!go,[0,.2,.4,.5,.6,.8,1],tr.S[i]/8);
        if(!go)cap(r,tr,i,lineR,1);
        if(ends||!(tr.rail[i+1]&bit))cap(r,tr,i,lineR,-1);
      }
    }
    for(const [kind,s] of Object.entries(tops)){
      const m=soft({map:roadSheet(kind,th),vertexColors:false,rim:.1,glow:kind==='rainbow'?.30:th.night?.16:0,shine:kind==='ice'||kind==='rainbow'?.35:0});
      add(solid(s),m,{receive:true,cast:false});
    }
    add(solid(body,true),gl.matte,{cast:true,receive:true,line:true});
    if(arch.n)add(solid(arch,true),soft({glow:.42,shine:.3}),{cast:true,receive:true,line:true});
    const railPaint=soft({map:railSheet(th),vertexColors:false,shine:.4,glow:th.night?.22:.05});
    for(const bit of [1,2])if(rails[bit])add(solid(rails[bit]),railPaint,{cast:true,receive:true,line:true});
  }
  // Strips that lie on the road: boost arrows and the chequered line.
  function decals(tr,add){
    const boost=strip(),check=strip();
    const lay=(s,from,to,x0,x1,scale)=>{
      let first=true;
      for(let i=from;i<=to&&i<tr.n;i++){
        const line=[];for(let k=0;k<5;k++){const x=x0(i)+(x1(i)-x0(i))*k/4;line.push([x,.045+tr.tub[i]*x*x/2,0,1])}
        sweep(s,tr,i,line,first,[0,.25,.5,.75,1],(tr.S[i]-tr.S[from])/scale);first=false;
      }
    };
    for(const p of tr.pads)lay(boost,p.i,p.i+p.len,i=>p.w?p.x-p.w:-tr.hw[i]*.86,i=>p.w?p.x+p.w:tr.hw[i]*.86,7);
    for(const g of [tr.start+4,tr.finish])lay(check,g,g+2,i=>-tr.hw[i]*.93,i=>tr.hw[i]*.93,2);
    const flat={polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,vertexColors:false};
    if(boost.n)add(solid(boost),soft({map:gl.boost,...flat,glow:.5,rim:0}),{receive:true});
    add(solid(check),soft({map:gl.check,...flat}),{receive:true});
  }

  const place=(p,turn=0,size=1,tall=size,tilt=0)=>new THREE.Matrix4().compose(new THREE.Vector3(...p),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt,turn,0,'YXZ')),new THREE.Vector3(size,tall,size));
  function frameAt(tr,i,x=0,h=0){
    const j=3*i,a=(A)=>new THREE.Vector3(A[j],A[j+1],A[j+2]);
    return new THREE.Matrix4().makeBasis(a(tr.R),a(tr.U),a(tr.T).negate()).setPosition(...point(tr,i,x,h));
  }
  // Many copies of one model, in squares of ground, so that what lies behind or far away costs little.
  function crowd(world,kind,matrices,{material=gl.matte,cast=true,line=true,tints,square=72,hide=1e9,cells=9}={}){
    const near=gl.shape[kind],squares=new Map(),far=near.userData.far||(near.userData.far=coarse(near,cells));
    matrices.forEach((m,i)=>{const e=m.elements,key=Math.floor(e[12]/square)+','+Math.floor(e[14]/square);squares.has(key)||squares.set(key,[]);squares.get(key).push(i)});
    for(const list of squares.values()){
      const o=new THREE.InstancedMesh(near,material,list.length);
      list.forEach((k,i)=>{o.setMatrixAt(i,matrices[k]);if(tints)o.setColorAt(i,tints[k])});
      o.castShadow=o.receiveShadow=cast;world.add(o);let edge=null;
      if(line){edge=new THREE.InstancedMesh(near.userData.edge,gl.ink,1);edge.count=list.length;edge.instanceMatrix=o.instanceMatrix;world.add(edge)}
      o.computeBoundingSphere();if(edge)edge.boundingSphere=o.boundingSphere;
      gl.squares.push({o,edge,near,far,hide,ball:o.boundingSphere});
    }
  }
  function detail(){
    const eye=gl.camera.position;
    for(const s of gl.squares){
      const d=s.ball.center.distanceTo(eye)-s.ball.radius,close=d<46;
      s.o.geometry=close?s.near:s.far;s.o.visible=d<s.hide;if(s.edge)s.edge.visible=close;
    }
  }

  function build(def){
    const th=themes[def.world],tr=Tracks.build(def),{shared}=gl,world=new THREE.Scene();
    clear();gl.squares=[];gl.moving=[];
    const rnd=random(def.id.split('').reduce((a,c)=>a*31+c.charCodeAt(0)|0,7)>>>1||9);
    tr.cut=tr.cut||new Uint8Array(tr.n);
    shared.haze.value.set(th.haze);shared.light.value.set(th.night?'#b9b4ff':'#ffffff');gl.lamp.value=th.night?.78:1;shared.ink.value.set(th.night?'#160f3d':'#2a2355');
    shared.far.value.set(th.clouds?160:130,th.night?460:th.clouds?640:560);
    world.fog=new THREE.Fog(th.haze,shared.far.value.x,shared.far.value.y);
    const add=(g,m,{cast=false,receive=false,line=false}={})=>{
      const o=new THREE.Mesh(g,m);o.castShadow=cast;o.receiveShadow=receive;o.userData.road=true;world.add(o);
      if(line){const e=new THREE.Mesh(g,gl.ink);e.userData.road=true;world.add(e)}
      return o;
    };
    // Light, with one large still shadow picture for the whole course.
    const mid=tr.low.map((v,q)=>(v+tr.high[q])/2),reach=Math.max(tr.high[0]-tr.low[0],tr.high[2]-tr.low[2])/2+46;
    const sun=new THREE.DirectionalLight(th.sun,th.power),dir=new THREE.Vector3(...th.from).normalize();
    sun.position.set(...mid).addScaledVector(dir,420);sun.target.position.set(...mid);sun.castShadow=true;
    const size=gl.small?2048:4096;sun.shadow.mapSize.set(size,size);
    Object.assign(sun.shadow.camera,{left:-reach,right:reach,top:reach,bottom:-reach,near:60,far:860});
    sun.shadow.normalBias=reach/size*3.2;sun.shadow.bias=-.0004;sun.shadow.radius=2;
    world.add(sun,sun.target,new THREE.HemisphereLight(th.air[0],th.air[1],th.fill));

    // Distance from the edge of the road. Stops looking as soon as something is closer than the limit.
    const near=(x,z,limit=-1e9,y=null)=>{
      let best=1e9;
      for(let i=0;i<tr.n;i+=3){
        if(y!==null&&Math.abs(tr.P[3*i+1]-y)>14)continue;
        const a=x-tr.P[3*i],b=z-tr.P[3*i+2],d=Math.sqrt(a*a+b*b)-tr.hw[i];if(d<best){best=d;if(d<limit)return d}
      }
      return best;
    };
    const hills=(x,z)=>9*(Math.sin(x*.016+1.3)*Math.cos(z*.013-.4)+1)+6*(Math.sin(x*.031+z*.027)+1);
    const lift=(x,z,d)=>{
      const far=Math.max(0,Math.hypot(x-mid[0],z-mid[2])-reach-70);
      return hills(x,z)*ease((d-34)/105)+Math.min(60,far*.16)*ease(far/200);
    };
    if(!th.clouds)lawn(world,th,mid,near,lift,reach);
    roadMeshes(tr,th,add);decals(tr,add);
    gl.scene=world;gl.track=tr;gl.theme=th;
    sky(world,th,mid,reach,rnd);
    gates(world,tr,th);
    furniture(world,tr,th,rnd,near,lift);
    scatter(world,tr,th,rnd,near,lift,mid,reach);
    collectables(world,tr);
    sparksOn(world);
    gl.renderer.shadowMap.needsUpdate=true;gl.fresh=true;
    return tr;
  }
  function clear(){
    if(!gl.scene)return;
    const keep=new Set([...Object.values(gl.shape),...Object.values(gl.shape).map(g=>g.userData.edge)]);
    gl.scene.traverse(o=>{
      if(o.isInstancedMesh)o.dispose();
      if(o.geometry&&!keep.has(o.geometry))o.geometry.dispose();
      if(o.isDirectionalLight)o.shadow.dispose();
      const m=o.material;
      if(m&&m.map&&!m.userData.keep&&![gl.boost,gl.check].includes(m.map)&&!Object.values(gl.banners).includes(m)&&m!==gl.blob){m.map.dispose();m.dispose()}
    });
    gl.scene.clear();gl.scene=null;
  }
  // Another 3D game can call this to get the memory of the course and the screen back. The next build() starts fresh.
  function close(){if(gl){clear();gl.renderer.setSize(1,1,false)}}

  function lawn(world,th,mid,near,lift,reach){
    const n=gl.small?84:110,size=2*(reach+420),P=[],U=[],C=[],I=[],pale=hex('#ffffff'),deep=hex(th.grass[2]),base=hex('#ffffff');
    for(let a=0;a<=n;a++)for(let b=0;b<=n;b++){
      // Finer near the middle.
      const f=u=>{u=2*u/n-1;return Math.sign(u)*(.55*Math.abs(u)+.45*Math.abs(u)**3)*size/2};
      const x=mid[0]+f(a),z=mid[2]+f(b),d=near(x,z),y=lift(x,z,d);
      P.push(x,y-.02,z);U.push(x/14,z/14);
      const tone=.93+.07*Math.sin(x*.021+2)*Math.sin(z*.017)+Math.min(.16,y*.006),c=base.clone().multiplyScalar(tone);
      C.push(c.r,c.g,c.b);
      if(a<n&&b<n){const k=a*(n+1)+b;I.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1)}
    }
    const g=mesh({position:new Float32Array(P),uv:new Float32Array(U),color:new Float32Array(C)},new Uint32Array(I));g.computeVertexNormals();
    const o=new THREE.Mesh(g,soft({map:lawnSheet(th),lawn:true,rim:.12}));o.receiveShadow=true;world.add(o);
  }

  function sky(world,th,mid,reach,rnd){
    const [top,middle,low]=th.sky.map(hex),dome=new THREE.Mesh(new THREE.SphereGeometry(1300,24,14),new THREE.ShaderMaterial({
      side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{top:{value:top},middle:{value:middle},low:{value:low},haze:gl.shared.haze,sun:{value:new THREE.Vector3(...th.from).normalize()},glow:{value:hex(th.sun)},night:{value:th.night?1:0}},
      vertexShader:'varying vec3 way;void main(){way=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`varying vec3 way;uniform vec3 top,middle,low,haze,sun,glow;uniform float night;
        float hash(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
        void main(){
          float y=way.y;
          vec3 c=mix(haze,low,smoothstep(-.02,.10,y));c=mix(c,middle,smoothstep(.06,.34,y));c=mix(c,top,smoothstep(.28,.95,y));
          vec3 s=normalize(vec3(sun.x,.30,sun.z));
          c+=glow*(.34-.2*night)*pow(max(0.,dot(way,s)),14.);
          if(night>.5){
            float band=1.-abs(dot(way,normalize(vec3(.5,.62,-.45))));
            float mist=.5+.5*sin(way.x*9.+sin(way.z*7.)*2.)*sin(way.z*8.+way.y*6.);
            c+=(vec3(.34,.16,.46)+vec3(.05,.22,.30)*mist)*smoothstep(.72,1.,band)*(.35+.65*mist)*smoothstep(0.,.25,y);
            for(int k=0;k<2;k++){
              float n=k==0?110.:46.;vec3 cell=floor(way*n),f=fract(way*n)-.5;float h=hash(cell+float(k)*7.);
              float size=k==0?.42:.36,r=length(f)/size;
              c+=mix(vec3(1.,.96,.82),vec3(.75,.92,1.),fract(h*91.))*step(k==0?.972:.988,h)*(smoothstep(1.,.35,r)*.95+smoothstep(1.,.0,r)*.3)*smoothstep(.02,.16,y);
            }
          }
          gl_FragColor=vec4(c,1.);
          #include <colorspace_fragment>
        }`}));
    dome.renderOrder=-10;dome.frustumCulled=false;world.add(dome);gl.dome=dome;
    // The smiling sun or moon.
    const way=new THREE.Vector3(th.from[0],.36,th.from[2]).normalize(),face=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:gl.friends,transparent:true,fog:false,depthWrite:false}));
    const uv=face.geometry.attributes.uv,cell=th.face;for(let i=0;i<4;i++)uv.setXY(i,(cell%4+uv.getX(i))/4,(uv.getY(i)+1-Math.floor(cell/4))/2);
    face.material.userData.keep=true;face.scale.setScalar(th.night?170:210);face.renderOrder=-9;world.add(face);gl.face=face;gl.way=way.multiplyScalar(1000);
    // A rainbow opposite the light.
    if(!th.night){
      const P=[],C=[],I=[],seg=48;let n=0;
      rainbowColors.forEach((c,k)=>{
        const r=330-9*k,q=hex(c);
        for(let i=0;i<=seg;i++)for(const d of [0,9.2]){const a=Math.PI*i/seg;P.push(Math.cos(a)*(r-d),Math.sin(a)*(r-d)-40,0);C.push(q.r,q.g,q.b);n++;if(i<seg&&d){const b=n-2;I.push(b,b+1,b+2,b+1,b+3,b+2)}}
      });
      const g=mesh({position:new Float32Array(P),color:new Float32Array(C)},new Uint16Array(I));
      const arc=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.62,fog:false,side:THREE.DoubleSide,depthWrite:false}));
      arc.renderOrder=-8;arc.position.set(-th.from[0]*900,0,-th.from[2]*900);arc.lookAt(0,60,0);world.add(arc);gl.arc=arc;
    }else gl.arc=null;
    // Clouds, near the horizon and overhead.
    const puffs=[[],[]],n=th.night?9:26;
    for(let i=0;i<n;i++){
      const a=i/n*Math.PI*2+rnd()*.3,d=reach+150+rnd()*330,s=9+rnd()*15;
      puffs[i%2].push(place([mid[0]+Math.cos(a)*d,(th.clouds?20:62)+rnd()*105,mid[2]+Math.sin(a)*d],rnd()*6,s,s*.8));
    }
    if(th.clouds)for(let i=0;i<120;i++){
      const a=rnd()*Math.PI*2,d=Math.sqrt(rnd())*(reach+430),s=13+rnd()*22;puffs[i%2].push(place([mid[0]+Math.cos(a)*d,-44-rnd()*24-d*.02,mid[2]+Math.sin(a)*d],rnd()*6,s,s*.62));
    }
    const white=soft({rim:.25,glow:th.night?.06:.20,fog:!th.clouds||true});
    puffs.forEach((list,k)=>crowd(world,'cloud'+k,list,{material:white,cast:false,line:false,square:260}));
    // Balloons that hang in the air.
    const high=[[],[]];
    for(let i=0;i<(th.night?0:7);i++){const a=rnd()*6.28,d=reach*(.4+rnd()*.9);high[i%2].push(place([mid[0]+Math.cos(a)*d,34+rnd()*46,mid[2]+Math.sin(a)*d],rnd()*6,1.2+rnd()*.8))}
    high.forEach((list,k)=>crowd(world,'balloon'+k,list,{material:gl.paint,cast:false,cells:17}));
  }

  function gates(world,tr,th){
    const posts=[],parties=[],list=[[tr.start+4,'start'],...tr.gates.map((g,k)=>[g,k===tr.gates.length-1?'finish':'gate'])];
    gl.gates=[];
    for(const [i,kind] of list){
      const hw=tr.hw[i]+1.15,M=frameAt(tr,i),big=kind==='gate'?1:1.08;
      for(const s of [-1,1]){
        posts.push(M.clone().multiply(place([s*hw,-.3,0],0,1,big)));
        if(kind!=='gate')parties.push(M.clone().multiply(place([s*hw,6.9*big,0],s,1.15)));
      }
      // A bowed banner, printed on both sides.
      const P=[],N=[],U=[],I=[],seg=14;
      for(const face of [1,-1]){
        const b=P.length/3;
        for(let k=0;k<=seg;k++){const u=k/seg,x=(u*2-1)*(hw-.2),y=5.2*big+.85*(1-(2*u-1)**2);for(const q of [0,1]){P.push(x,y+q*1.62,face*.07);N.push(0,0,face);U.push(face>0?u:1-u,q)}}
        for(let k=0;k<seg;k++){const a=b+2*k;face>0?I.push(a,a+2,a+1,a+1,a+2,a+3):I.push(a,a+1,a+2,a+1,a+3,a+2)}
      }
      const g=mesh({position:new Float32Array(P),normal:new Float32Array(N),uv:new Float32Array(U)},new Uint16Array(I));
      const o=new THREE.Mesh(g,gl.banners[kind]);o.applyMatrix4(M);o.castShadow=true;world.add(o);
      if(kind!=='start')gl.gates.push(o);
    }
    crowd(world,'post',posts,{material:gl.paint});crowd(world,'party',parties,{material:gl.paint});
  }
  // The arch changes colour once it has been passed.
  function passed(k,done=true){const o=gl.gates[k];if(o&&k<gl.gates.length-1)o.material=gl.banners[done?'done':'gate']}

  function furniture(world,tr,th,rnd,near,lift){
    // Signs on the outside of sharp bends.
    const signs={L:[],R:[]};let wait=0;
    for(let i=30;i<tr.n-60;i++){
      const k=tr.kg[i];
      if(--wait>0||Math.abs(k)<.0185||tr.gap[i]||tr.U[3*i+1]<.72||tr.mat[i]==='rainbow')continue;
      const out=k>0?-1:1;
      signs[k>0?'R':'L'].push(frameAt(tr,i,out*(tr.hw[i]+1.5),.25).multiply(place([0,0,0],out*-.55)));wait=11;
    }
    crowd(world,'boardL',signs.L,{material:gl.paint});crowd(world,'boardR',signs.R,{material:gl.paint});
    // Wooden fences beside straight road.
    if(!th.clouds&&!th.night){
      const fence=[];
      for(let i=26,wait=0;i<tr.n-70;i+=4){
        if((wait-=4)>0)continue;
        const s=rnd()<.5?-1:1,row=[];
        for(let k=0;k<5;k++){
          const a=i+k*4;
          if(a>=tr.n||tr.gap[a]||tr.P[3*a+1]>1.4||Math.abs(tr.kg[a])>.012||tr.U[3*a+1]<.97)break;
          const q=point(tr,a,s*(tr.hw[a]+3.1));if(near(q[0],q[2],2.6)<2.6)break;
          row.push(place([q[0],0,q[2]],Math.atan2(tr.T[3*a],tr.T[3*a+2])+Math.PI/2));
        }
        if(row.length>2){fence.push(...row);wait=34+rnd()*30}
      }
      crowd(world,'fence',fence,{hide:150});
    }
    // Legs under raised road, except where another piece of road passes below.
    const legs=[],leg=soft({color:th.pillar});
    for(let i=8;i<tr.n;i+=11){
      if(tr.gap[i]||tr.U[3*i+1]<.8||tr.mat[i]==='rainbow'&&tr.P[3*i+1]>6)continue;
      for(const s of [-.62,.62]){
        const [x,y,z]=point(tr,i,s*tr.hw[i],-.9);
        if(y<1.4&&!th.clouds)continue;
        let free=!th.clouds;
        for(let j=0;j<tr.n&&free;j+=2)if(Math.abs(j-i)>14&&tr.P[3*j+1]<y+1&&Math.hypot(tr.P[3*j]-x,tr.P[3*j+2]-z)<tr.hw[j]+1.2)free=false;
        if(free)legs.push(place([x,-.4,z],0,.72,y+.55));
      }
    }
    crowd(world,'pillar',legs,{material:leg});
    // Landmarks that belong to this course.
    const special={};
    for(const p of tr.props){
      const i=Math.min(tr.n-1,p.i),q=point(tr,i,p.x),face=Math.atan2(tr.T[3*i],tr.T[3*i+2]);
      const y=th.clouds?null:lift(q[0],q[2],near(q[0],q[2]));
      let at=[q[0],th.clouds?q[1]-3:y,q[2]];
      const turn=face+Math.PI*0+p.turn*Math.PI/180;
      if(th.clouds&&p.kind!=='island')(special.island=special.island||[]).push(place([at[0],at[1]-.5*p.size,at[2]],turn,p.size*(p.kind==='castle'?1.3:.9)));
      if(p.up)at[1]+=p.up;
      (special[p.kind]=special[p.kind]||[]).push(place(at,turn,p.size));
      if(p.kind==='windmill'){
        const group=new THREE.Group(),hub=new THREE.Vector3(0,10.4,3.5).applyMatrix4(place(at,turn,p.size));
        for(const [g,m] of [[gl.shape.blades,gl.matte],[gl.shape.blades.userData.edge,gl.ink]])group.add(new THREE.Mesh(g,m));
        group.position.copy(hub);group.rotation.set(0,turn,0);group.scale.setScalar(p.size);world.add(group);
        gl.moving.push(t=>{group.rotation.z=t*.7});
      }
    }
    for(const [kind,list] of Object.entries(special))crowd(world,kind,list,{material:['snail','balloon0','balloon1'].includes(kind)?gl.paint:gl.matte});
  }

  function scatter(world,tr,th,rnd,near,lift,mid,reach){
    const put={},tints={},spots=[],pick=list=>{let r=rnd()*list.reduce((a,b)=>a+b[1],0);for(const [k,w] of list)if((r-=w)<0)return k;return list[0][0]};
    const drop=(kind,x,y,z,s)=>{
      (put[kind]=put[kind]||[]).push(place([x,y,z],rnd()*6.28,s,s*(.92+rnd()*.2)));
      (tints[kind]=tints[kind]||[]).push(new THREE.Color().setHSL(0,0,.90+rnd()*.10));spots.push([x,z,s]);
    };
    const free=(x,z,r)=>spots.every(([a,b,q])=>(a-x)**2+(b-z)**2>(r+q*.8)**2);
    const landmark=(x,z)=>tr.props.some(p=>{const q=point(tr,Math.min(tr.n-1,p.i),p.x);return Math.hypot(q[0]-x,q[2]-z)<({windmill:7,castle:14,cottage:6.5,lighthouse:7,snail:5}[p.kind]||5)*p.size+2});
    const many=gl.small?.62:1;
    if(!th.clouds){
      // Trees line the road, but never hide what comes after a bend.
      for(let k=0,left=th.forest*many;k<3200&&left>0;k++){
        const i=Math.floor(rnd()*tr.n),s=rnd()<.5?-1:1,out=5.2+rnd()**1.6*38,q=point(tr,i,s*(tr.hw[i]+out)),[x,,z]=q,gap=near(x,z,4.6);
        if(gap<4.6||tr.U[3*i+1]<.8||tr.kg[i]*s>.006&&gap<15||landmark(x,z)||!free(x,z,2.4))continue;
        drop(pick(th.trees),x,lift(x,z,near(x,z))-.1,z,.95+rnd()*.7);left--;
      }
      for(let k=0,left=95*many;k<900&&left>0;k++){
        const a=rnd()*6.283,d=Math.sqrt(rnd())*(reach+150),x=mid[0]+Math.cos(a)*d,z=mid[2]+Math.sin(a)*d,gap=near(x,z);
        if(gap<30||landmark(x,z)||!free(x,z,2.6))continue;
        drop(pick(th.trees),x,lift(x,z,gap)-.1,z,1.2+rnd()*.9);left--;
      }
      for(let k=0,left=300*many;k<2600&&left>0;k++){
        const i=Math.floor(rnd()*tr.n),s=rnd()<.5?-1:1;
        if(tr.P[3*i+1]>9)continue;
        const q=point(tr,i,s*(tr.hw[i]+1.7+rnd()*rnd()*17)),gap=near(q[0],q[2],1.1);
        if(gap<1.1||landmark(q[0],q[2])||!free(q[0],q[2],.55))continue;
        const kind=pick(th.low);drop(kind,q[0],lift(q[0],q[2],gap),q[2],{hay:1.25,rock:1.1,toadstool:1.5,glowcap:1.6,crystal:1.15,bush:1.2,pumpkin:1.2}[kind]||1.15);
        spots.at(-1)[2]=.8;left--;
      }
    }else{
      // Floating gardens beside the road.
      const isles=[];
      for(let k=0;k<900&&isles.length<(gl.small?14:22);k++){
        const i=Math.floor(rnd()*tr.n),s=rnd()<.5?-1:1,size=.8+rnd()*.9,q=point(tr,i,s*(tr.hw[i]+9*size+4+rnd()*26)),y=tr.P[3*i+1]-3-rnd()*9;
        if(near(q[0],q[2],8.6*size+2,y)<8.6*size+2||isles.some(o=>Math.hypot(o[0]-q[0],o[2]-q[2])<9*(size+o[3]))||landmark(q[0],q[2]))continue;
        isles.push([q[0],y,q[2],size]);
        for(let n=0;n<4+size*4;n++){
          const a=rnd()*6.28,d=Math.sqrt(rnd())*5.6*size,x=q[0]+Math.cos(a)*d,z=q[2]+Math.sin(a)*d,tall=n<1+size*2;
          if(free(x,z,tall?1.6:.5))drop(pick(tall?th.trees:th.low),x,y+.42*size,z,tall?.8+rnd()*.5:1.15);
        }
      }
      crowd(world,'island',isles.map(([x,y,z,s])=>place([x,y,z],rnd()*6,s)));
    }
    for(const [kind,list] of Object.entries(put)){
      const shiny=['toadstool','glowcap','crystal','lolly','pumpkin'].includes(kind);
      crowd(world,kind,list,{material:th.night&&['glow','glowcap','crystal','magic'].includes(kind)?gl.bright||(gl.bright=soft({shine:.3,glow:.42})):shiny?gl.paint:gl.matte,tints:tints[kind],
        ...(['daisy','tulip','glow'].includes(kind)?{line:false,cast:false,hide:gl.small?70:105,cells:7}:{})});
    }
    cutouts(world,tr,th,rnd,near,lift);
    butterflies(world,tr,th,rnd,near,lift);
  }
  // Painted friends on the verge. They always face the driver and hop with excitement.
  function cutouts(world,tr,th,rnd,near,lift){
    const base=[],spot=[],cell=[],phase=[],I=[];
    const show=(kind,p,h)=>{
      const n=base.length/3,[w,t]=CircuitModels.sizes[kind],f=rnd()*6.28;
      for(const [a,b] of [[-.5,0],[.5,0],[-.5,1],[.5,1]]){base.push(...p);spot.push(a*h/t,b*h/t-.03*h);cell.push((kind%4+a+.5)/4,(b+1-Math.floor(kind/4))/2);phase.push(f)}
      I.push(n,n+1,n+2,n+2,n+1,n+3);
    };
    const beside=(i,s,out)=>{const q=point(tr,i,s*(tr.hw[i]+out));q[1]=th.clouds?q[1]-.1:lift(q[0],q[2],near(q[0],q[2]));return q};
    const mates=[0,1,2].filter(k=>k!==gl.hero);
    for(const [i,s] of [[tr.start+13,-1],[tr.start+15,1],[tr.finish-7,1],[tr.finish-5,-1],[tr.finish+9,-1],[tr.finish+11,1]]){
      const k=mates[(s+1)/2],q=beside(i,s,2.6);if(near(q[0],q[2],1)>1&&(!th.clouds))show(k,q,[2.5,2.3,1.9][k]);
      else if(th.clouds)show(k,point(tr,i,s*(tr.hw[i]-.9),0),[2.5,2.3,1.9][k]);
    }
    for(let k=0,left=17;k<260&&left&&!th.clouds;k++){
      const i=20+Math.floor(rnd()*(tr.n-60)),s=rnd()<.5?-1:1,q=beside(i,s,2.4+rnd()*5);
      if(tr.P[3*i+1]>5||near(q[0],q[2],1.6)<1.6)continue;
      const kind=th.friends[left%th.friends.length];show(kind,q,kind===5?3.1:1.7);left--;
    }
    if(!I.length)return;
    const g=mesh({position:new Float32Array(base),spot:new Float32Array(spot),cell:new Float32Array(cell),phase:new Float32Array(phase)},new Uint16Array(I));
    const o=new THREE.Mesh(g,new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{...gl.shared,map:{value:gl.friends}},
      vertexShader:`attribute vec2 spot,cell;attribute float phase;uniform float time;uniform vec2 far;varying vec2 at;varying float mist;
        void main(){
          float hop=abs(sin(time*4.2+phase))*.34*step(.0,sin(time*.9+phase*3.));
          vec3 right=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0]));
          float lean=sin(time*4.2+phase)*.05;
          vec3 p=position+right*(spot.x+lean*spot.y)+vec3(0.,spot.y+hop,0.);
          vec4 e=viewMatrix*vec4(p,1.);mist=smoothstep(far.x,far.y,-e.z);at=cell;gl_Position=projectionMatrix*e;
        }`,
      fragmentShader:`uniform sampler2D map;uniform vec3 haze,light;varying vec2 at;varying float mist;
        void main(){vec4 c=texture2D(map,at);if(c.a<.5)discard;gl_FragColor=vec4(mix(c.rgb*light,haze,mist),1.);
        #include <colorspace_fragment>
        }`}));
    o.frustumCulled=false;world.add(o);
  }
  function butterflies(world,tr,th,rnd,near,lift){
    const base=[],spot=[],phase=[],color=[],I=[],wings=['#ff7fbf','#ffd23f','#7fd8ff','#ffffff','#b48cff','#ff9d5c'];
    for(let k=0;k<(th.clouds?16:34);k++){
      const i=Math.floor(rnd()*tr.n),s=rnd()<.5?-1:1;if(tr.P[3*i+1]>6&&!th.clouds)continue;
      const q=point(tr,i,s*(tr.hw[i]+1.5+rnd()*7)),c=hex(wings[k%6]),f=rnd()*6.28;q[1]=(th.clouds?q[1]:0)+1.3+rnd()*1.5;
      for(const side of [-1,1]){
        const n=base.length/3;
        for(const [x,y] of [[0,-.45],[.62,-.45],[0,.50],[.62,.50]]){base.push(...q);spot.push(side*x,y);phase.push(f);color.push(c.r,c.g,c.b)}
        I.push(n,n+1,n+2,n+2,n+1,n+3);
      }
    }
    if(!I.length)return;
    const o=new THREE.Mesh(mesh({position:new Float32Array(base),spot:new Float32Array(spot),color:new Float32Array(color),phase:new Float32Array(phase)},new Uint16Array(I)),
      new THREE.ShaderMaterial({side:THREE.DoubleSide,vertexColors:true,uniforms:gl.shared,
        vertexShader:`attribute vec2 spot;attribute float phase;uniform float time;varying vec3 tone;varying vec2 at;
          void main(){at=vec2(abs(spot.x),spot.y);
            float a=time*.8+phase,flap=sin(time*15.+phase*5.)*1.05;
            vec3 p=position+vec3(sin(a)*2.2,sin(time*2.3+phase)*.45,cos(a*.8)*2.2);
            vec3 fwd=vec3(cos(a),0.,-sin(a*.8)),side=normalize(vec3(-fwd.z,0.,fwd.x));
            p+=side*spot.x*cos(flap)+vec3(0.,abs(spot.x)*sin(flap)+spot.y*.25,0.)+normalize(fwd)*spot.y;
            tone=color*(.75+.35*cos(flap));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
          }`,
        fragmentShader:`varying vec3 tone;varying vec2 at;
          void main(){
            float upper=length((at-vec2(.30,.20))/vec2(.31,.27)),lower=length((at-vec2(.22,-.20))/vec2(.23,.22)),d=min(upper,lower);
            if(d>1.)discard;gl_FragColor=vec4(d>.80?tone*.45:length(at-vec2(.32,.22))<.09?mix(tone,vec3(1.),.75):tone,1.);
          #include <colorspace_fragment>
          }`}));
    o.frustumCulled=false;world.add(o);
  }
  function collectables(world,tr){
    gl.coins=null;if(!tr.stars.length)return;
    const make=(g,m)=>{const o=new THREE.InstancedMesh(g,m,tr.stars.length);o.frustumCulled=false;world.add(o);return o};
    gl.coins=[make(gl.shape.star,gl.gold),make(gl.shape.star.userData.edge,gl.ink)];
    gl.taken=new Float32Array(tr.stars.length);
  }

  /* ---- Cars ----------------------------------------------------------------------------- */
  function racer(hero,ghost=false){
    const car=new THREE.Group(),tilt=new THREE.Group(),shape=gl.shape,parts={},look=gl.outfits[hero]||=outfit(hero);
    const piece=(name,parent=tilt,hair=false)=>{
      const painted=shape[name].attributes.uv,g=new THREE.Group(),m=new THREE.Mesh(shape[name],ghost?gl.ghost:hair?look.hair:!painted?gl.paint:name.startsWith('head')?look.gloss:look.paint);
      m.receiveShadow=!ghost;g.add(m);if(!ghost)g.add(new THREE.Mesh(shape[name].userData.edge,hair?look.line:gl.ink));parent.add(g);return g;
    };
    piece('car'+hero);piece('body'+hero);
    parts.wheels=[[-.86,1.22,1],[.86,1.22,1],[-.80,-1.24,.88],[.80,-1.24,.88]].map(([x,z,k])=>{const w=piece('wheel'+hero,car);w.position.set(x,.52*k,z);w.scale.setScalar(k);w.rotation.order='YXZ';w.userData.r=.52*k;return w});
    // Hands on the steering wheel. An arm turns around its shoulder.
    parts.steer=piece('steer');parts.steer.position.copy(hold.wheel);parts.steer.rotation.x=hold.lean;
    parts.arms=[1,-1].map(s=>{const o=piece(s>0?'arm'+hero:'arm'+hero+'L');o.position.set(s*.215,1.225,.41);o.userData.side=s;return o});
    const head=parts.head=piece('head'+hero);head.position.copy(hold.neck);head.rotation.order='YXZ';piece('face'+hero,head);
    if(hero===0){parts.hair=piece('hair0',head,true);parts.hair.position.set(0,.25,.20)}
    if(hero===2){
      parts.jaw=piece('jaw2',head);parts.jaw.position.set(0,.275,-.10);
      parts.ears=[['earL',-1],['earR',1]].map(([n,s])=>{const e=piece(n,head,true);e.position.set(s*.425,.40,.02);e.userData.side=s;return e});
    }
    if(!ghost){
      parts.flames=[-1,1].map(s=>{const f=new THREE.Group();f.add(new THREE.Mesh(shape.flame,gl.fire),new THREE.Mesh(shape.flame.userData.edge,gl.ink));f.position.set(s*.24,.47,2.2);f.visible=false;tilt.add(f);return f});
      parts.shadow=new THREE.Mesh(new THREE.PlaneGeometry(2.9,4.7),gl.blob);parts.shadow.renderOrder=1;
    }
    car.add(tilt);
    return {car,tilt,parts,hero,rig:look.rig,wind:look.wind,spin:0,lean:0,joy:0,turn:0,nod:0,blink:1+Math.random()*2,ghost,t:Math.random()*9};
  }
  const hold={wheel:{x:0,y:1.115,z:-.13},neck:{x:0,y:1.30,z:.40},lean:58*Math.PI/180};
  // The hare that runs at the pace of the time limit.
  function hare(){
    const car=new THREE.Group(),hop=new THREE.Group(),shape=gl.shape;car.add(hop);hop.scale.setScalar(1.3);
    const [body,front,back]=['hare','pawF','pawB'].map(name=>{
      const g=new THREE.Group(),m=new THREE.Mesh(shape[name],gl.matte);m.receiveShadow=true;g.add(m,new THREE.Mesh(shape[name].userData.edge,gl.ink));hop.add(g);return g;
    });
    front.position.set(0,.52,-.28);back.position.set(0,.50,.34);
    const shadow=new THREE.Mesh(new THREE.PlaneGeometry(1.5,2.4),gl.blob);shadow.renderOrder=1;
    return {car,hop,body,front,back,t:0,parts:{shadow}};
  }
  function leap(v,s,dt){
    const m=scratch.m||(scratch.m=new THREE.Matrix4()),f=(scratch.f||(scratch.f=X())).set(...s.f),n=(scratch.n||(scratch.n=X())).set(...s.n),r=scratch.r||(scratch.r=X());
    v.t+=dt*Math.min(3.1,.8+s.speed*.075)*(s.speed>.3?1:0);
    r.crossVectors(f,n).normalize();m.makeBasis(r,n,f.clone().negate());v.car.quaternion.setFromRotationMatrix(m);v.car.position.set(...s.p);
    const u=v.t%1,up=Math.sin(u*Math.PI),pitch=Math.cos(u*Math.PI),run=s.speed>.3?1:0;
    v.hop.position.y=up*.75*run+(run?0:Math.abs(Math.sin(v.car.position.x+performance.now()*.004))*.12);
    v.hop.rotation.x=pitch*.34*run;
    v.front.rotation.x=(.5-1.1*up+pitch*.5)*-.9*run-(run?0:-.55);v.back.rotation.x=(-.75+1.05*up)*run-(run?0:.8);
  }
  const X=()=>new THREE.Vector3(),scratch={};
  // s: {p,f,n,steer,speed,slip,boost,squash,mode,cheer}
  function pose(v,s,dt){
    const {car,tilt,parts}=v,m=scratch.m||(scratch.m=new THREE.Matrix4()),f=(scratch.f||(scratch.f=X())).set(...s.f),n=(scratch.n||(scratch.n=X())).set(...s.n),r=scratch.r||(scratch.r=X());
    v.t+=dt;r.crossVectors(f,n).normalize();
    m.makeBasis(r,n,f.clone().negate());car.quaternion.setFromRotationMatrix(m);car.position.set(...s.p);
    const k=1-Math.exp(-dt*9);
    v.lean+=((s.steer||0)*Math.min(1,(s.speed||0)/22)-v.lean)*k;v.spin+=(s.speed||0)*dt;
    const squash=Math.sin(Math.min(1,(s.squash||0)/.3)*Math.PI)*.16,shake=s.mode==='grass'?Math.sin(v.t*46)*.018:Math.sin(v.t*58)*.004;
    tilt.scale.set(1+squash*.5,1-squash,1+squash*.3);tilt.position.y=shake;
    tilt.rotation.set((s.boost>.6?.035:0)+(s.brake?-.03:0),-(s.slip||0)*.012,v.lean*.075);
    parts.wheels.forEach((w,i)=>{w.rotation.y=i<2?-v.lean*.42:0;w.rotation.x=-v.spin/w.userData.r;w.position.y=w.userData.r+(s.mode==='air'?-.10:0)});
    drive(v,s,k,dt);
    if(parts.flames)for(const f of parts.flames){const b=Math.min(1,(s.boost||0)*2);f.visible=b>.02;f.scale.set(.19*(.6+.4*b),.19*(.6+.4*b),(1.05+.28*Math.sin(v.t*61+f.position.x*9))*Math.max(.05,b))}
  }
  // The driver: hands, head, hair and face. s.see is where the driver may look, for example at the camera.
  function drive(v,s,k,dt){
    const {parts,rig}=v,h=parts.head,fast=Math.min(1,(s.speed||0)/30),air=s.mode==='air'?1:0;
    v.joy+=((s.cheer?1:0)-v.joy)*Math.min(1,dt*7);
    const joy=v.joy,hop=Math.abs(Math.sin(v.t*7))*joy;
    // Turn the head towards the camera, as long as it is not behind the driver.
    let yaw=0,nod=0;
    if(s.see){
      const d=(scratch.d||(scratch.d=X())).copy(s.see).sub(v.car.position),q=scratch.back||(scratch.back=new THREE.Quaternion());d.applyQuaternion(q.copy(v.car.quaternion).invert());
      yaw=Math.atan2(-d.x,-d.z);nod=Math.atan2(d.y-1.7,Math.hypot(d.x,d.z));const w=1-Math.min(1,Math.max(0,(Math.abs(yaw)-1.5)/.8));yaw=Math.max(-1.1,Math.min(1.1,yaw))*w;nod*=w;
    }
    const slow=1-Math.exp(-dt*7);v.turn+=(yaw-v.turn)*slow;v.nod+=(nod-v.nod)*slow;
    h.rotation.set(-.03+v.nod*.55+Math.sin(v.t*2.6)*.03+air*.16,-v.lean*.46+(s.look||0)+v.turn*.62,v.lean*.16+Math.sin(v.t*1.7)*.025+joy*Math.sin(v.t*7)*.10);
    h.position.y=hold.neck.y+Math.sin(v.t*(6+fast*9))*.010+hop*.10;
    // The hands follow the wheel, or go up in the air.
    const steer=-Math.max(-1,Math.min(1,v.lean))*.62*(1-joy);parts.steer.rotation.y=steer;
    const from=scratch.a||(scratch.a=X()),to=scratch.b||(scratch.b=X()),turned=scratch.c||(scratch.c=new THREE.Quaternion()),none=scratch.none||(scratch.none=new THREE.Quaternion());
    for(const o of parts.arms){
      const q=o.userData.side,rim=a=>[.225*Math.cos(a)*q,.225*Math.sin(a)*Math.cos(hold.lean)+hold.wheel.y-1.225,-.225*Math.sin(a)*Math.sin(hold.lean)+hold.wheel.z-.41];
      const place=(u,a)=>{const p=rim(a);u.set(p[0]-q*.215,p[1],p[2]).normalize()};
      place(from,.244);place(to,.244+steer*q);o.quaternion.setFromUnitVectors(from,to);
      if(joy>.01){to.set(q*(1.02+.16*Math.sin(v.t*7+q)),1,-.30).normalize();o.quaternion.slerp(turned.setFromUnitVectors(from,to),joy)}
    }
    // Wind in the hair.
    const breeze=Math.max(fast,.42);
    if(!v.ghost)v.wind.value.set(.022+breeze*.030,v.wind.value.y+dt*(5+breeze*13),v.lean*.34);
    if(parts.hair)parts.hair.rotation.set(.34-breeze*.44+Math.sin(v.t*(3+fast*5))*.04-air*.35,Math.sin(v.t*2.3)*.04,0);
    if(parts.ears)for(const e of parts.ears){const q=e.userData.side;e.rotation.set(0,q*fast*.42,q*(-.62+breeze*.62+air*.5+Math.sin(v.t*(3+fast*8)+q)*(.05+fast*.08)))}
    if(v.ghost)return;
    // Blink now and then, squeeze the eyes with joy, and gasp in the air.
    v.blink-=dt;if(v.blink<-.2)v.blink=1.4+Math.random()*2.8;
    const wink=v.blink<0?Math.min(1,Math.min(-v.blink,.2+v.blink)*16):0,glad=joy>.5&&Math.sin(v.t*2.1)>-.35?1:0;v.glad=(v.glad||0)+(glad-(v.glad||0))*Math.min(1,dt*16);
    const m=rig.mood.value;m[0]=Math.max(wink,v.glad);m[1]=v.glad;
    m[2]+=((joy>.5?1.22+.10*Math.sin(v.t*9):air?1.28:s.mode==='grass'?.62:.92+.08*Math.sin(v.t*1.9))-m[2])*Math.min(1,dt*10);
    rig.gaze.value.set(Math.max(-1,Math.min(1,(v.turn*.38+(s.see?0:-v.lean*.5+Math.sin(v.t*.7)*.4))))*.22,-Math.max(-1,Math.min(1,v.nod*.8))*.13);
    if(parts.jaw)parts.jaw.rotation.x=-(m[2]-1)*.55+Math.sin(v.t*13)*.035;
  }
  // The soft shadow lies on whatever is below the car.
  function shade(v,q,n,f,height){
    const o=v.parts.shadow,m=scratch.m,u=scratch.n.set(...n),d=scratch.f.set(...f);d.addScaledVector(u,-d.dot(u)).normalize();const r=scratch.r.crossVectors(d,u);
    m.makeBasis(r,d,u);o.quaternion.setFromRotationMatrix(m);o.position.set(...q).addScaledVector(u,.05);
    const k=Math.max(0,1-height/16);o.visible=k>.02;o.scale.setScalar(1+height*.05);o.material.opacity=k*.95;
  }

  /* ---- Sparks --------------------------------------------------------------------------- */
  const bits=[],most=260;
  function sparksOn(world){
    if(!gl.sparks){
      const g=new THREE.BufferGeometry();for(const [k,n] of [['position',3],['color',3],['look',3]])g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(most*n),n).setUsage(THREE.DynamicDrawUsage));
      gl.sparks=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,vertexColors:true,uniforms:gl.shared,
        // look: size in metres, opacity, kind (0 soft puff, 1 four-pointed star, 2 confetti)
        vertexShader:`attribute vec3 look;uniform vec2 view;varying vec3 tone,kind;
          void main(){vec4 e=modelViewMatrix*vec4(position,1.);tone=color;kind=look;gl_Position=projectionMatrix*e;gl_PointSize=min(160.,look.x*projectionMatrix[1][1]*view.y*.5/max(.5,-e.z)*${'RATIO'});}`.replace('RATIO','ratio').replace('uniform vec2 view;','uniform vec2 view;uniform float ratio;'),
        fragmentShader:`varying vec3 tone,kind;
          void main(){
            vec2 q=gl_PointCoord*2.-1.;float a;
            if(kind.z<.5)a=smoothstep(1.,.2,length(q));
            else if(kind.z<1.5){q=abs(q);a=smoothstep(.10,.0,q.x*q.y*2.2+.018/(1.02-min(1.,max(q.x,q.y)))-.03);a*=step(length(q),1.);}
            else a=step(max(abs(q.x)*1.5,abs(q.y)),.8);
            if(a<.02)discard;gl_FragColor=vec4(tone,a*kind.y);
            #include <colorspace_fragment>
          }`}));
      gl.shared.ratio={value:1};gl.sparks.material.uniforms=gl.shared;gl.sparks.frustumCulled=false;gl.sparks.renderOrder=5;
    }
    bits.length=0;world.add(gl.sparks);
  }
  function spark(p,v,color,size,life,kind=1,drag=0,fall=6){
    if(bits.length>=most)bits.shift();
    const c=hex(color);bits.push({p:[...p],v:[...v],c,size,life,age:0,kind,drag,fall});
  }
  function burst(p,n,{colors=rainbowColors,speed=6,size=.5,life=.8,kind=1,up=3,fall=9}={}){
    for(let i=0;i<n;i++){
      const a=Math.random()*6.28,b=Math.random()*2-1,q=Math.sqrt(1-b*b)*speed*(.4+Math.random()*.7);
      spark(p,[Math.cos(a)*q,b*speed*.6+up,Math.sin(a)*q],colors[i%colors.length],size*(.6+Math.random()*.8),life*(.6+Math.random()*.7),kind,.6,fall);
    }
  }
  function moveSparks(dt){
    const g=gl.sparks.geometry,P=g.attributes.position.array,C=g.attributes.color.array,L=g.attributes.look.array;let n=0;
    for(let i=bits.length-1;i>=0;i--){
      const b=bits[i];b.age+=dt;if(b.age>b.life){bits.splice(i,1);continue}
      const k=Math.exp(-b.drag*dt);b.v[1]-=b.fall*dt;for(let q=0;q<3;q++){b.v[q]*=k;b.p[q]+=b.v[q]*dt;P[3*n+q]=b.p[q]}
      const u=b.age/b.life;C[3*n]=b.c.r;C[3*n+1]=b.c.g;C[3*n+2]=b.c.b;
      L[3*n]=b.size*(b.kind?1-u*.6:.7+u*1.6);L[3*n+1]=(b.kind?1:.55)*(1-u)**(b.kind?.6:1.2);L[3*n+2]=b.kind;n++;
    }
    g.setDrawRange(0,n);for(const k of ['position','color','look'])g.attributes[k].needsUpdate=true;
  }

  /* ---- A frame -------------------------------------------------------------------------- */
  function draw(t,dt,taken){
    const {scene,camera,shared,renderer}=gl;
    shared.time.value=t;shared.ratio.value=renderer.getPixelRatio();
    gl.dome.position.copy(camera.position);gl.face.position.copy(camera.position).add(gl.way);gl.face.quaternion.copy(camera.quaternion);
    for(const f of gl.moving)f(t);
    detail();
    gl.boost.offset.y=-(t*1.7)%1;
    if(gl.coins){
      const m=scratch.m||(scratch.m=new THREE.Matrix4()),e=scratch.e||(scratch.e=new THREE.Euler()),q=scratch.q||(scratch.q=new THREE.Quaternion()),at=scratch.at||(scratch.at=X()),size=scratch.s||(scratch.s=X());
      gl.track.stars.forEach((s,i)=>{
        gl.taken[i]=taken?.has(i)?Math.min(1,gl.taken[i]+dt*5):0;const k=1-gl.taken[i];
        q.setFromEuler(e.set(0,t*2.6+i*.5,0));at.set(s.pos[0],k>0?s.pos[1]+Math.sin(t*3+i)*.1:-9000,s.pos[2]);size.setScalar(Math.max(.001,k));m.compose(at,q,size);
        for(const o of gl.coins)o.setMatrixAt(i,m);
      });
      for(const o of gl.coins)o.instanceMatrix.needsUpdate=true;
    }
    moveSparks(dt);
    renderer.render(scene,camera);
  }
  return {open,close,resize,build,draw,racer,pose,hare,leap,shade,passed,spark,burst,themes,paints,
    get gl(){return gl},get scene(){return gl?.scene},get camera(){return gl?.camera},
    set hero(v){gl.hero=v}};
})();
