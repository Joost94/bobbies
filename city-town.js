'use strict';
// Politie en boefje, part 2. Builds the town as plain lists of triangles: houses, quays, bridges and squares.
// Every house is made here from a few numbers in CityMap, so no two are the same and nothing has to be downloaded.
const CityTown=(()=>{
  const M=CityMap,{TAU,HALF,rings,canals,blocks,spokes}=M,{sin,cos,sqrt,abs,min,max,PI}=Math;
  const WATER=-1.45,DEEP=-2.7;
  // What a surface is made of. The shader looks up the pattern that goes with it.
  const K={plain:0,brick:1,tile:2,clinker:3,slab:4,wood:5,grass:6,glass:7,lamp:8,bright:9};
  const INK='#33264f',WHITE='#fffaf0',STONE='#f3e8d6';
  const walls=['#e2523f','#f0893a','#f7c548','#6fbf69','#38a69f','#4b93e6','#8a72dd','#ef7fb4','#c4523c','#b0603f','#f6e4bf','#86cdf2','#f59a8c'];
  const doors=['#1d7a55','#cf2f45','#2360c4','#f2a91c','#7244b8','#0f8a94'],roofs=['#df5a3a','#c9482f','#a8485a','#5f6fa6','#ea7a42'],shutters=['#1d7a55','#cf2f45','#2360c4','#fff4dc'];
  const awnings=[['#ff4f6d','#fff8ea'],['#2c9cf0','#fff8ea'],['#35b567','#fff8ea'],['#ffb21f','#fff8ea'],['#a467e6','#fff8ea']];

  /* ---- A growing list of triangles -------------------------------------------------------- */
  const tones=new Map();
  function tone(c){
    let v=tones.get(c);
    if(!v){const n=parseInt(c.slice(1),16);v=[n>>16,n>>8&255,n&255];tones.set(c,v)}
    return v;
  }
  const mixed=new Map();
  function blend(a,b,f){
    const key=a+b+f;let v=mixed.get(key);
    if(!v){const p=tone(a),q=tone(b);v='#'+[0,1,2].map(i=>Math.round(p[i]+(q[i]-p[i])*f).toString(16).padStart(2,'0')).join('');mixed.set(key,v)}
    return v;
  }
  class Mesh{
    constructor(n=4096){this.P=new Float32Array(n*3);this.N=new Int8Array(n*4);this.C=new Uint8Array(n*4);this.U=new Float32Array(n*2);this.I=new Uint32Array(n*2);this.n=this.i=0;this.frame(0,0,0,0,1)}
    // Where the next shapes stand: a point and the way they face, seen from above.
    frame(x,y,z,nx,nz){this.x=x;this.y=y;this.z=z;this.nx=nx;this.nz=nz;this.rx=nz;this.rz=-nx;return this}
    room(v,k){
      if(this.n+v>this.P.length/3){
        const more=(a,w)=>{const b=new a.constructor(a.length*2);b.set(a);return b};
        this.P=more(this.P);this.N=more(this.N);this.C=more(this.C);this.U=more(this.U);
      }
      if(this.i+k>this.I.length){const b=new Uint32Array(this.I.length*2);b.set(this.I);this.I=b}
    }
    // One corner in local coordinates: x to the right, y up, z towards the street.
    point(x,y,z,a,b,c,rgb,kind,u,v){
      const n=this.n++,p=3*n,q=4*n;
      this.P[p]=this.x+x*this.rx+z*this.nx;this.P[p+1]=this.y+y;this.P[p+2]=this.z+x*this.rz+z*this.nz;
      this.N[q]=127*(a*this.rx+c*this.nx);this.N[q+1]=127*b;this.N[q+2]=127*(a*this.rz+c*this.nz);
      this.C[q]=rgb[0];this.C[q+1]=rgb[1];this.C[q+2]=rgb[2];this.C[q+3]=kind*16;
      this.U[2*n]=u;this.U[2*n+1]=v;return n;
    }
    tri(a,b,c){this.I[this.i++]=a;this.I[this.i++]=b;this.I[this.i++]=c}
    // Four corners, counterclockwise for someone who looks at the front. The colour may differ between bottom and top.
    quad(p,q,r,s,n,color,kind=0,uv=null,top=color){
      this.room(4,6);const a=tone(color),b=top===color?a:tone(top),k=this.n;
      const f=(v,c,i)=>this.point(v[0],v[1],v[2],n[0],n[1],n[2],c,kind,uv?uv[2*i]:(n[0]?v[2]:v[0])/3.2,uv?uv[2*i+1]:(n[1]>.6?v[2]:v[1])/3.2);
      f(p,a,0);f(q,a,1);f(r,b,2);f(s,b,3);this.tri(k,k+1,k+2);this.tri(k,k+2,k+3);
    }
    // A flat panel that faces the street.
    panel(x0,x1,y0,y1,z,color,kind=0,top=color){this.quad([x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z],[0,0,1],color,kind,null,top)}
    // faces: any of f(ront) b(ack) l(eft) r(ight) t(op) u(nder)
    box(x0,x1,y0,y1,z0,z1,color,kind=0,faces='flrt'){
      const low=faces.includes('_')?blend(color,'#4a3a78',.35):color;
      for(const f of faces){
        if(f==='f')this.quad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1],low,kind,null,color);
        else if(f==='b')this.quad([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[0,0,-1],low,kind,null,color);
        else if(f==='l')this.quad([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0],low,kind,null,color);
        else if(f==='r')this.quad([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[1,0,0],low,kind,null,color);
        else if(f==='t')this.quad([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[0,1,0],color,kind);
        else if(f==='u')this.quad([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[0,-1,0],blend(color,'#4a3a78',.4),kind);
      }
    }
    done(){const {n,i}=this;return {n,P:this.P.slice(0,3*n),N:this.N.slice(0,4*n),C:this.C.slice(0,4*n),U:this.U.slice(0,2*n),I:n<65536?new Uint16Array(this.I.subarray(0,i)):this.I.slice(0,i)}}
  }

  /* ---- Windows and doors ------------------------------------------------------------------ */
  const glass=['#4f86c6','#a9dcf5'],warm=['#ffb84a','#ffe9a0'];
  // The plain version, for far away, is a frame with a pane.
  function pane(o,x,y,w,h,z,{near=true,lit=false,bars=1,cross=true,arch=0,frame=WHITE,sill=true,ink=true}={}){
    const kind=lit?K.bright:K.glass,a=w/2;
    if(near&&ink)o.panel(x-a-.2,x+a+.2,y-.2,y+h+.2+arch,z+.015,INK);
    o.panel(x-a-.14,x+a+.14,y-.13,y+h+.14+arch,z+.035,frame);
    o.panel(x-a,x+a,y,y+h,z+.06,glass[1],kind,glass[0]);
    if(!near)return;
    if(arch){o.panel(x-a,x+a,y+h+.07,y+h+arch-.02,z+.06,'#ffe28a')}
    // A slanting reflection.
    const s=w*.42;o.quad([x-a+w*.08,y+h*.06,z+.068],[x-a+w*.08+s*.55,y+h*.06,z+.068],[x-a+w*.08+s*1.15,y+h*.94,z+.068],[x-a+w*.08+s*.6,y+h*.94,z+.068],[0,0,1],'#cdeefc',kind,null,'#8fc4ea');
    for(let i=1;i<=bars;i++){const u=x-a+w*i/(bars+1);o.panel(u-.045,u+.045,y,y+h,z+.085,frame)}
    if(cross)o.panel(x-a,x+a,y+h*.56-.045,y+h*.56+.045,z+.085,frame);
    if(sill){o.box(x-a-.24,x+a+.24,y-.3,y-.13,z,z+.2,STONE,0,'ftlr');o.panel(x-a-.2,x+a+.2,y-.42,y-.3,z+.012,'#3c2c5c')}
  }
  function entry(o,x,w,h,z,color,near,base=0){
    const a=w/2;
    if(near)o.panel(x-a-.28,x+a+.28,base,base+h+.95,z+.015,INK);
    o.panel(x-a-.2,x+a+.2,base,base+h+.87,z+.04,WHITE);o.panel(x-a,x+a,base,base+h,z+.07,blend(color,'#241b4a',.25),K.wood,color);
    o.panel(x-a,x+a,base+h+.14,base+h+.7,z+.07,glass[1],K.bright,glass[0]);
    if(!near)return;
    for(const s of [-1,1])for(const [y0,y1] of [[.22,.95],[1.12,h-.2]])o.panel(x+s*a*.5-a*.33,x+s*a*.5+a*.33,base+y0,base+y1,z+.085,blend(color,'#ffffff',.16));
    o.box(x+a*.72-.05,x+a*.72+.05,base+1.02,base+1.12,z+.07,z+.17,'#ffd24a',0,'ftlr');
    o.box(x-a-.32,x+a+.32,base+h+.84,base+h+1.0,z,z+.3,STONE,0,'ftlru');
  }
  function stoop(o,x,w,z,steps){
    for(let i=0;i<steps;i++)o.box(x-w/2-.12*(steps-i),x+w/2+.12*(steps-i),.17*i,.17*(i+1),z,z+.34*(steps-i),STONE,K.slab,'flrt');
    return .17*steps;
  }

  /* ---- Gables ----------------------------------------------------------------------------- */
  // Half the outline of a gable, from the wall upwards: [part of half the width, part of the height].
  const outline={
    step:[[1,0],[1,.17],[.8,.17],[.8,.36],[.6,.36],[.6,.55],[.4,.55],[.4,.75],[.2,.75],[.2,1]],
    neck:[[1,0],[.97,.10],[.84,.17],[.66,.24],[.54,.36],[.50,.50],[.50,.80],[.56,.80],[.56,.86],[.34,.93],[0,1]],
    bell:[[1,0],[1,.07],[.93,.18],[.80,.29],[.64,.41],[.54,.55],[.50,.70],[.46,.82],[.34,.92],[.17,.98],[0,1]],
    spout:[[1,0],[1,.05],[.24,.80],[.24,1]],
    point:[[1,0],[1,.05],[0,1]],
    raised:[[1,0],[1,.10],[.56,.10],[.56,.62],[.62,.62],[.62,.70],[0,1]],
    flat:[[1,0],[1,.02]]
  };
  const rise={step:3.9,neck:4.3,bell:4.1,spout:4,point:3.7,raised:3.5,flat:.1};
  function gable(o,half,H,G,line,color,trim,near){
    const T=.42,pts=line.map(([a,b])=>[a*half,H+b*G]);
    for(let i=1;i<pts.length;i++){
      const [a,y0]=pts[i-1],[b,y1]=pts[i];
      if(y1>y0){
        o.quad([-a,y0,0],[a,y0,0],[b,y1,0],[-b,y1,0],[0,0,1],color,K.brick);
        o.quad([a,y0,-T],[-a,y0,-T],[-b,y1,-T],[b,y1,-T],[0,0,-1],color,K.brick);
      }
      // The stone edge follows the outline, on top and as a band on the front.
      const dx=b-a,dy=y1-y0,l=Math.hypot(dx,dy)||1,nx=dy/l,ny=-dx/l,e=.1;
      if(l<.02)continue;
      for(const s of [-1,1]){
        const A=[s*(a+nx*e),y0+ny*e],B=[s*(b+nx*e),y1+ny*e];
        const q=[[A[0],A[1],.1],[A[0],A[1],-T-.05],[B[0],B[1],-T-.05],[B[0],B[1],.1]];
        o.quad(...(s>0?q:[q[1],q[0],q[3],q[2]]),[s*nx,ny,0],trim);
        const d=.24,C=[s*max(0,a-nx*d),y0-ny*d],D=[s*max(0,b-nx*d),y1-ny*d],f=[[C[0],C[1],.1],[A[0],A[1],.1],[B[0],B[1],.1],[D[0],D[1],.1]];
        o.quad(...(s>0?f:[f[1],f[0],f[3],f[2]]),[0,0,1],trim);
        if(near){const g=.3,E=[s*max(0,a-nx*g),y0-ny*g],F=[s*max(0,b-nx*g),y1-ny*g],h=[[E[0],E[1],.02],[C[0],C[1],.02],[D[0],D[1],.02],[F[0],F[1],.02]];o.quad(...(s>0?h:[h[1],h[0],h[3],h[2]]),[0,0,1],INK)}
      }
    }
  }
  // Closed shape around a house for the dark contour. Its normals point away from the middle.
  function shell(e,half,d,H,line,G,roofTop){
    const pts=line.map(([a,b])=>[a*half,H+b*G]),ring=[[half,0],[half,H],...pts.slice(1)],T=.42,b0=e.n;
    const list=[];for(const [x,y] of ring)list.push([x,y]);for(const [x,y] of [...ring].reverse())if(x>0)list.push([-x,y]);
    const m=list.length,norm=list.map((p,i)=>{
      const a=list[(i+m-1)%m],c=list[(i+1)%m];let nx=c[1]-a[1],ny=a[0]-c[0];const l=Math.hypot(nx,ny)||1;return [nx/l,ny/l];
    });
    e.room(2*m,12*m);const ink=[0,0,0];
    for(const [z,f] of [[.1,.6],[-T-.05,-.6]])list.forEach(([x,y],i)=>e.point(x,y,z,norm[i][0]*.8,norm[i][1]*.8,f,ink,0,0,0));
    for(let i=0;i<m;i++){const j=(i+1)%m;e.tri(b0+i,b0+j,b0+m+i);e.tri(b0+j,b0+m+j,b0+m+i)}
    // The roof behind the gable.
    const c=e.n;e.room(6,24);
    for(const [x,y,z,a,b,f] of [[half,H,-.4,.7,.5,.3],[0,roofTop,-.4,0,.9,.3],[-half,H,-.4,-.7,.5,.3],[half,H,-d,.7,.5,-.5],[0,roofTop,-d,0,.9,-.5],[-half,H,-d,-.7,.5,-.5]])e.point(x,y,z,a,b,f,ink,0,0,0);
    for(const [p,q,r] of [[0,3,4],[0,4,1],[1,4,5],[1,5,2],[3,5,4]])e.tri(c+p,c+q,c+r);
  }

  /* ---- A house ---------------------------------------------------------------------------- */
  function house(o,e,h,near){
    const f=M.front(h),rnd=M.random(h.seed),half=h.w/2,wall=walls[h.hue],door=doors[Math.floor(rnd()*6)],shut=shutters[Math.floor(rnd()*4)],roof=roofs[Math.floor(rnd()*5)];
    const pale=blend(wall,'#ffffff',.22),deep=blend(wall,'#3a2260',.42);
    o.frame(f.x,0,f.z,f.nx,f.nz);
    const floors=[3.75,2.95,2.75,2.5].slice(0,h.floors),H=floors.reduce((a,b)=>a+b,.35)+rnd()*.5,G=rise[h.gable]*(.86+rnd()*.24)*min(1.12,h.w/6.3),line=outline[h.gable];
    h.H=H;h.G=G;h.top=H+G;h.color=wall;h.windows=[];
    // Walls. They are a little darker near the ground.
    o.panel(-half,half,0,1.4,0,deep,K.brick,blend(wall,deep,.35));o.panel(-half,half,1.4,H,0,blend(wall,deep,.35),K.brick,wall);
    for(const s of [-1,1]){
      const x=s*half,q=[[x,0,0],[x,0,-h.d],[x,H,-h.d],[x,H,0]];
      o.quad(...(s>0?q:[q[1],q[0],q[3],q[2]]),[s,0,0],deep,K.brick,[0,0,h.d/3.2,0,h.d/3.2,H/3.2,0,H/3.2],wall);
    }
    o.quad([half,0,-h.d],[-half,0,-h.d],[-half,H,-h.d],[half,H,-h.d],[0,0,-1],deep,K.brick,null,wall);
    if(near)for(const s of [-1,1])o.panel(s*half-.045,s*half+.045,0,H,.012,INK);
    // The roof, with its ridge from front to back.
    const top=h.gable==='flat'?H+1.9:H+G*{step:.8,neck:.62,bell:.66,spout:.84,point:.93,raised:.66}[h.gable],out=.12,len=h.d;
    for(const s of [-1,1]){
      const l=Math.hypot(half+out,top-H+.1),n=[s*(top-H+.1)/l,(half+out)/l,0],z0=h.gable==='flat'?-1.2:-.35;
      const q=[[s*(half+out),H-.12,0],[s*(half+out),H-.12,-len],[0,top,-len],[0,top,z0]];
      o.quad(...(s>0?q:[q[1],q[0],q[3],q[2]]),n,blend(roof,'#4a2260',.2),K.tile,s>0?[0,0,len/2.4,0,len/2.4,l/2.4,0,l/2.4]:[len/2.4,0,0,0,0,l/2.4,len/2.4,l/2.4],roof);
    }
    const tri=(z,s,c)=>{o.room(3,3);const k=o.n,rgb=tone(c);for(const [x,y] of s>0?[[-half,H],[half,H],[0,top]]:[[half,H],[-half,H],[0,top]])o.point(x,y,z,0,0,s,rgb,K.brick,x/3.2,y/3.2);o.tri(k,k+1,k+2)};
    tri(-len,-1,wall);
    if(h.gable==='flat'){
      // A cornice with a little dormer behind it.
      o.quad([-half,H-.02,0],[half,H-.02,0],[0,top,-1.2],[0,top,-1.2],[0,.6,.8],blend(roof,'#4a2260',.2),K.tile,null,roof);
      o.box(-half-.08,half+.08,H-.62,H+.02,-.1,.34,WHITE,0,'flrtu');o.box(-half-.16,half+.16,H+.02,H+.2,-.2,.52,WHITE,0,'flrtu');
      if(near)for(let i=0,n=Math.round(h.w/.9);i<=n;i++){const x=-half+.2+(h.w-.4)*i/n;o.box(x-.09,x+.09,H-.5,H-.04,.34,.46,door,0,'flru')}
      o.box(-.85,.85,H+.1,H+1.75,-1.6,-.25,wall,K.brick,'flr');o.quad([-1,H+1.7,-.1],[1,H+1.7,-.1],[0,H+2.5,-.1],[0,H+2.5,-.1],[0,0,1],WHITE);
      for(const s of [-1,1]){const q=[[s*1.02,H+1.62,-.05],[s*1.02,H+1.62,-2],[0,H+2.52,-2],[0,H+2.52,-.05]];o.quad(...(s>0?q:[q[1],q[0],q[3],q[2]]),[s*.66,.75,0],roof,K.tile)}
      pane(o,0,H+.42,.85,1.0,-.25,{near,bars:1,cross:false,sill:false,ink:false});
    }else gable(o,half,H,G,line,wall,rnd()<.8?WHITE:pale,near);
    // Chimney.
    const cx=(rnd()<.5?-1:1)*half*.42,cz=-h.d*(.45+rnd()*.3);h.chimney=[cx,top+.6,cz];
    o.box(cx-.36,cx+.36,H+.6,top+.35,cz-.36,cz+.36,blend(wall,'#7a3a2a',.5),K.brick,'fblr');o.box(cx-.45,cx+.45,top+.35,top+.52,cz-.45,cz+.45,STONE,0,'fblrtu');
    if(near)o.box(cx-.17,cx+.17,top+.52,top+.86,cz-.17,cz+.17,'#c9602f',0,'fblrt');
    // Ground floor.
    const cols=h.w>7?3:h.w>5.7?rnd()<.55?3:2:2,side=rnd()<.5?-1:1;
    let y=.35;
    if(h.shop){shopfront(o,h,near,rnd,side);y=floors[0]+.35}
    else{
      const dw=1.12,dx=side*(half-dw/2-.55),base=stoop(o,dx,dw+.3,0,near?2+Math.floor(rnd()*2):2);
      entry(o,dx,dw,2.15,0,door,near,base);h.door=[dx,base];
      const room=h.w-dw-1.35,n=room>3.3?2:1,x0=-side*half+side*.35,ww=min(1.35,room/n-.55);
      for(let i=0;i<n;i++){const x=x0+side*room*(i+.5)/n;pane(o,x,1.25,ww,1.95,0,{near,lit:rnd()<.5});h.windows.push([x,1.25,ww,1.95,0])}
      o.box(-half,half,.0,.62,0,.05,blend(deep,'#241b4a',.3),0,'ft');y=floors[0]+.35;
    }
    // Upper floors.
    const flowers=[];
    for(let k=1;k<h.floors;k++){
      const fh=floors[k],wh=fh-.98-(k>1?.12:0),ww=min(1.18,h.w/cols-.75)*(1-.04*k);
      if(near)o.box(-half,half,y-.2,y-.05,0,.07,WHITE,0,'ftu');else o.panel(-half,half,y-.2,y-.05,.03,WHITE);
      for(let i=0;i<cols;i++){
        const x=(i-(cols-1)/2)*(h.w-.5)/cols,arch=h.gable==='step'||h.gable==='spout'?.26:0;
        pane(o,x,y+.42,ww,wh,0,{near,lit:rnd()<.45,arch});h.windows.push([x,y+.42,ww,wh,k]);
        if(near&&(h.gable==='spout'||h.gable==='point')&&h.hue%3!==1)for(const s of [-1,1]){
          // Shutters that stand open.
          const sx=x+s*(ww/2+.14+.2);o.panel(sx-.2,sx+.2,y+.32,y+.52+wh+arch,.05,INK);o.panel(sx-.165,sx+.165,y+.36,y+.48+wh+arch,.08,shut,K.wood);
        }
        if(near&&k===1&&h.seed%5<2)flowers.push([x,y+.14,ww+.3]);
      }
      y+=fh;
    }
    h.boxes=flowers;
    // The top window, a hoist beam with a hook and a stone with a date.
    if(h.gable!=='flat'){
      const w0=h.w*.17,round=h.gable==='neck'||h.gable==='bell',yt=H+G*(round?.2:.16),hh=min(1.5,G*.36);
      pane(o,0,yt,max(.7,w0),hh,0,{near,bars:1,lit:rnd()<.5,ink:near});h.windows.push([0,yt,max(.7,w0),hh,9]);
      const by=yt+hh+.55;o.box(-.1,.1,by,by+.2,0,1.15,'#6b3f27',K.wood,'flrtu');if(near){o.box(-.02,.02,by-.5,by,.98,1.02,INK,0,'flr');o.box(-.09,.09,by-.66,by-.5,.94,1.06,'#ffc53a',0,'flrtu')}
    }
    if(e)shell(e.frame(f.x,0,f.z,f.nx,f.nz),half,h.d,H,line,G,top);
    // End walls along a street that runs outwards get windows too.
    for(const s of [-1,1])if(s*h.side<0?h.last:h.first){
      const nx=f.nx,nz=f.nz,rx=nz*s,rz=-nx*s;
      o.frame(f.x+rx*half-nx*h.d/2,0,f.z+rz*half-nz*h.d/2,rx,rz);
      let yy=floors[0]+.35;
      for(const x of [-2.5,0,2.5])pane(o,x,1.25,1.15,1.8,0,{near,lit:rnd()<.4});
      for(let k=1;k<h.floors;k++){for(const x of [-2.5,0,2.5])pane(o,x,yy+.42,1.0,floors[k]-1.05,0,{near,lit:rnd()<.4});o.panel(-h.d/2,h.d/2,yy-.2,yy-.05,.03,WHITE);yy+=floors[k]}
      o.frame(f.x,0,f.z,f.nx,f.nz);
    }
  }
  function shopfront(o,h,near,rnd,side){
    const half=h.w/2,dw=1.15,dx=0,[a,b]=awnings[M.shops.indexOf(h.shop)%5],w=(h.w-dw-1.3)/2;
    o.box(-half+.06,half-.06,0,.7,0,.08,blend(a,'#241b4a',.45),K.wood,'ft');o.panel(-half+.06,half-.06,.7,3.5,.02,blend(a,'#241b4a',.3),K.wood,blend(a,'#241b4a',.1));
    for(const s of [-1,1]){const x=s*(dw/2+.42+w/2);pane(o,x,.85,w,1.95,.03,{near,lit:true,bars:1,cross:false,sill:false});h.windows.push([x,.85,w,1.95,0])}
    entry(o,dx,dw,2.0,.03,a,near,.08);h.door=[0,.08];
    // The name board and a striped awning.
    o.box(-half+.1,half-.1,3.18,3.72,0,.16,blend(a,'#241b4a',.12),0,'flrtu');
    const n=Math.max(6,Math.round(h.w/.62)),y0=3.12,y1=2.5,z0=.16,z1=1.55,l=Math.hypot(y0-y1,z1-z0),W=h.w-.5;
    for(let i=0;i<n;i++){
      const x0=-W/2+W*i/n,x1=-W/2+W*(i+1)/n,c=i%2?b:a;
      o.quad([x0,y1,z1],[x1,y1,z1],[x1,y0,z0],[x0,y0,z0],[0,(z1-z0)/l,(y0-y1)/l],blend(c,'#5a3a80',.08),0,null,c);
      o.quad([x0,y1-.26,z1],[x1,y1-.26,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1],c);
      if(near)o.quad([x1,y1,z1-.02],[x0,y1,z1-.02],[x0,y0,z0-.02],[x1,y0,z0-.02],[0,-(z1-z0)/l,-.3],blend(c,'#3a2a68',.45));
    }
  }

  /* ---- Streets, quays and bridges --------------------------------------------------------- */
  const road=['#d9876a','#c97459'],pave='#f1dfc4',kerb='#fff4e2',curb='#b9a7c4';
  // Part of a ring, between two distances from the church and two directions.
  function sector(o,r0,r1,t0,t1,y,color,kind,{top=color,s=4,step=2.2}={}){
    const n=max(1,Math.ceil((t1-t0)*r1/step)),mid=(r0+r1)/2,a=tone(color),b=tone(top);o.frame(0,0,0,0,1);o.room(2*n+2,6*n);
    const k=o.n;for(let i=0;i<=n;i++){const t=t0+(t1-t0)*i/n,x=sin(t),z=-cos(t);o.point(x*r0,y,z*r0,0,1,0,a,kind,r0/s,t*mid/s);o.point(x*r1,y,z*r1,0,1,0,b,kind,r1/s,t*mid/s)}
    for(let i=0;i<n;i++){const q=k+2*i;o.tri(q,q+3,q+1);o.tri(q,q+2,q+3)}
  }
  // An upright wall along a ring. side 1 faces outwards.
  function bend(o,r,t0,t1,y0,y1,side,color,kind,top=color,s=3.2){
    const n=max(1,Math.ceil((t1-t0)*r/2.2)),a=tone(color),b=tone(top);o.frame(0,0,0,0,1);o.room(2*n+2,6*n);
    const k=o.n;for(let i=0;i<=n;i++){const t=t0+(t1-t0)*i/n,x=sin(t),z=-cos(t);o.point(x*r,y0,z*r,x*side,0,z*side,a,kind,t*r/s,y0/s);o.point(x*r,y1,z*r,x*side,0,z*side,b,kind,t*r/s,y1/s)}
    for(let i=0;i<n;i++){const q=k+2*i;if(side>0){o.tri(q,q+1,q+3);o.tri(q,q+3,q+2)}else{o.tri(q,q+3,q+1);o.tri(q,q+2,q+3)}}
  }
  // A strip of a street that runs outwards. r counts from the church, so its ends follow the rings.
  const across=(s,r,t)=>{const l=sqrt(max(0,r*r-t*t));return [s.x*l-s.z*t,s.z*l+s.x*t]};
  function strip(o,s,r0,r1,t0,t1,rise,color,kind,{step=2,scale=4}={}){
    const n=max(1,Math.ceil((r1-r0)/step)),a=tone(color);o.frame(0,0,0,0,1);o.room(2*n+2,6*n);const k=o.n;
    for(let i=0;i<=n;i++){
      const r=r0+(r1-r0)*i/n,y=rise(r),d=(rise(r+.05)-rise(r-.05))/.1,l=Math.hypot(1,d);
      for(const t of [t0,t1]){const [x,z]=across(s,r,t);o.point(x,y,z,-s.x*d/l,1/l,-s.z*d/l,a,kind,t/scale,r/scale)}
    }
    for(let i=0;i<n;i++){const q=k+2*i;o.tri(q,q+1,q+3);o.tri(q,q+3,q+2)}
  }
  const flat=()=>0;
  // The town falls apart in 60 pieces: a row of houses with the street in front of it.
  function quay(o,i,t0,t1,streets){
    const g=rings[i],inner=i===0||i===2||i===4,home=inner?g.a:g.b,water=inner?g.b:g.a,s=inner?1:-1;
    // From the houses to the water: pavement, kerb, street, a strip with trees and the stone edge.
    const pav=home+s*1.35,strip0=water-s*2.05,cop=water-s*.42,lo=(p,q)=>[min(p,q),max(p,q)];
    const gaps=streets.map(a=>[a.t,a.t]);
    sector(o,...lo(pav,strip0),t0,t1,0,road[i%2],K.clinker);
    // Pavement and trees stop where another street joins.
    const wide=r=>Math.asin(min(1,(HALF)/r)),parts=(r)=>{const w=wide(r),list=[];let a=t0;for(const [t] of gaps){if(t-w>a)list.push([a,t-w]);a=max(a,t+w)}if(a<t1)list.push([a,t1]);return list};
    const joins=r=>parts(r);
    // One closed layer below it all, so a seam never shows the sky.
    sector(o,inner?g.a-.4:g.a-.05,inner?g.b+.05:g.b+.4,t0,t1,-.03,road[1],K.clinker);
    for(const [a,b] of joins(home)){sector(o,...lo(home-s*.3,pav),a,b,.09,pave,K.slab,{s:3});bend(o,pav,a,b,0,.09,s,kerb,0)}
    const joined=i===1?streets.filter(q=>q.j%2===0):i===4?[]:streets;
    const keep=gaps.slice();gaps.length=0;for(const q of joined)gaps.push([q.t,q.t]);
    for(const [a,b] of joins(water)){
      sector(o,...lo(strip0,cop),a,b,.05,'#c9b8a2',K.slab,{s:2});bend(o,strip0,a,b,0,.05,-s,kerb,0);
      sector(o,...lo(cop,water+s*.12),a,b,.2,kerb,0);bend(o,cop,a,b,.05,.2,-s,'#d8c6b4',0);
      bend(o,water+s*.12,a,b,.02,.2,s,'#e6d6c2',0);
    }
    // The wall down to the water runs on below the bridges.
    bend(o,water,t0,t1,WATER-.1,.02,s,'#8f6a86',K.brick,'#c98a72');bend(o,water+s*.01,t0,t1,WATER-.1,WATER+.32,s,'#5d8f6a',0,'#8f8a72');bend(o,water,t0,t1,DEEP,WATER-.1,s,'#4a5a8a',0);
    gaps.length=0;gaps.push(...keep);
    // Where a street joins, the surface goes on.
    for(const q of streets){
      strip(o,q,...lo(home-s*.3,pav),-HALF,HALF,flat,road[1],K.clinker);
      if(joined.includes(q))strip(o,q,...lo(strip0,water),-HALF,HALF,flat,road[1],K.clinker);
    }
  }
  // The edge between street and pavement, on one side of a street that runs outwards.
  function kerbs(o,s,r0,r1,e,rise,step=3){
    const n=Math.ceil((r1-r0)/step),a=tone(kerb);o.frame(0,0,0,0,1);o.room(2*n+2,6*n);const k=o.n;
    for(let i=0;i<=n;i++){const r=r0+(r1-r0)*i/n,[x,z]=across(s,r,e*3.75);for(const y of [-.02,.09])o.point(x,rise(r)+y,z,s.z*e,0,-s.x*e,a,0,0,0)}
    for(let i=0;i<n;i++){const q=k+2*i;if(e>0){o.tri(q,q+1,q+3);o.tri(q,q+3,q+2)}else{o.tri(q,q+3,q+1);o.tri(q,q+2,q+3)}}
  }
  function lane(o,s,r0,r1){
    strip(o,s,r0,r1,-3.75,3.75,flat,road[1],K.clinker);
    for(const e of [-1,1]){strip(o,s,r0,r1,...(e<0?[-HALF-1,-3.75]:[3.75,HALF+1]),()=>.09,pave,K.slab,{scale:3});kerbs(o,s,r0,r1,e,flat)}
  }
  // An arched bridge of brick with a white railing.
  function bridge(o,e,s,c,near){
    const top=r=>c.top*.5*(1-cos(TAU*(min(c.b,max(c.a,r))-c.a)/(c.b-c.a))),W=HALF+.35,n=20,brick='#c96a52',mid=(c.a+c.b)/2,span=(c.b-c.a)/2-1.5;
    strip(o,s,c.a-.3,c.b+.3,-3.75,3.75,top,road[0],K.clinker,{step:.8});
    for(const q of [-1,1])strip(o,s,c.a-.3,c.b+.3,...(q<0?[-W,-3.75]:[3.75,W]),r=>top(r)+.09,pave,K.slab,{step:.8,scale:3});
    for(const q of [-1,1])kerbs(o,s,c.a,c.b,q,top,.8);
    const under=r=>{const u=(r-mid)/span;return abs(u)>=1?WATER-.3:WATER-.3+(c.top-.42-WATER+.3)*sqrt(1-u*u)};
    for(const q of [-1,1]){
      // The side of the bridge, with an arch cut out, a pale ring of stones and the railing.
      const nrm=[-s.z*q,s.x*q],at=(r,off)=>{const [x,z]=across(s,r,q*(W+off));return [x,z]};
      o.frame(0,0,0,0,1);
      const row=(f0,f1,off,color,kind,topc=color,m=n*2,r0=c.a,r1=c.b)=>{
        o.room(2*m+2,6*m);const k=o.n,a=tone(color),b=tone(topc);
        for(let i=0;i<=m;i++){const r=r0+(r1-r0)*i/m,[x,z]=at(r,off);o.point(x,f0(r),z,nrm[0],0,nrm[1],a,kind,r/3.2,f0(r)/3.2);o.point(x,f1(r),z,nrm[0],0,nrm[1],b,kind,r/3.2,f1(r)/3.2)}
        for(let i=0;i<m;i++){const p=k+2*i;if(q>0){o.tri(p,p+1,p+3);o.tri(p,p+3,p+2)}else{o.tri(p,p+3,p+1);o.tri(p,p+2,p+3)}}
      };
      row(r=>min(under(r),top(r)+.05),r=>top(r)+.1,0,'#a24f4a',K.brick,brick);
      row(r=>under(r),r=>under(r)+.34,.04,WHITE,0,WHITE,n*2,mid-span+.02,mid+span-.02);
      row(r=>top(r)+.06,r=>top(r)+.3,.08,WHITE,0);
      // Posts and rails.
      const rail=(y0,y1,off,color)=>{row(r=>top(r)+y0,r=>top(r)+y1,off,color,0,color,n);
        o.room(2*n+2,6*n);const k=o.n,a=tone(color);for(let i=0;i<=n;i++){const r=c.a+(c.b-c.a)*i/n;for(const w of [off,off-.14]){const [x,z]=at(r,w);o.point(x,top(r)+y1,z,0,1,0,a,0,0,0)}}
        for(let i=0;i<n;i++){const p=k+2*i;if(q>0){o.tri(p,p+1,p+3);o.tri(p,p+3,p+2)}else{o.tri(p,p+3,p+1);o.tri(p,p+2,p+3)}}
        const inner=o.n;o.room(2*n+2,6*n);for(let i=0;i<=n;i++){const r=c.a+(c.b-c.a)*i/n,[x,z]=at(r,off-.14);for(const y of [y0,y1])o.point(x,top(r)+y,z,-nrm[0],0,-nrm[1],a,0,0,0)}
        for(let i=0;i<n;i++){const p=inner+2*i;if(q>0){o.tri(p,p+3,p+1);o.tri(p,p+2,p+3)}else{o.tri(p,p+1,p+3);o.tri(p,p+3,p+2)}}
      };
      rail(1.0,1.16,.05,WHITE);if(near)rail(.62,.7,.02,WHITE);
      for(let i=0;i<=8;i++){
        const r=c.a+(c.b-c.a)*i/8,[x,z]=at(r,-.02),big=i%4===0;o.frame(x,top(r),z,nrm[0],nrm[1]);const w=big?.17:.07;
        o.box(-w,w,.09,big?1.42:1.0,-w,w,WHITE,0,'fblr');if(big)o.box(-w-.05,w+.05,1.42,1.54,-w-.05,w+.05,'#ffd24a',0,'fblrt');
      }
      if(near)for(let i=0;i<33;i++){if(i%4===0)continue;const r=c.a+(c.b-c.a)*i/32,[x,z]=at(r,-.02);o.frame(x,top(r),z,nrm[0],nrm[1]);o.panel(-.03,.03,.1,1.02,.03,WHITE);o.quad([.03,.1,-.03],[-.03,.1,-.03],[-.03,1.02,-.03],[.03,1.02,-.03],[0,0,-1],WHITE)}
    }
    // The vault below.
    o.frame(0,0,0,0,1);const m=16;o.room(2*m+2,6*m);const k=o.n,a=tone('#7a4a68');
    for(let i=0;i<=m;i++){const r=mid-span+2*span*i/m,u=(r-mid)/span;for(const t of [-W,W]){const [x,z]=across(s,r,t);o.point(x,under(r),z,s.x*-u,-.6,s.z*-u,a,K.brick,t/3.2,r/3.2)}}
    for(let i=0;i<m;i++){const p=k+2*i;o.tri(p,p+3,p+1);o.tri(p,p+2,p+3)}
  }

  /* ---- All pieces ------------------------------------------------------------------------- */
  // ring -1 is the square. For each piece: a detailed mesh, a plain one and the contour.
  function pieces(){
    const list=[];
    for(let i=-1;i<5;i++){
      const n=i<1?6:12,b=i<1?0:i<3?1:2,side=i%2===0?1:-1;
      for(let m=0;m<n;m++){
        // A piece ends halfway a street, so the crossing belongs to the piece that starts there.
        const t0=m*TAU/n,t1=(m+1)*TAU/n,row=M.houses.filter(h=>h.b===b&&h.m===m&&h.side===(i<0?-1:side));
        const crossing=spokes.filter(s=>abs(M.turn(s.t-t0))<1e-6||n===6&&i===0&&false);
        list.push({i,m,t0,t1,row,crossing,b});
      }
    }
    return list;
  }
  function build(p,near){
    const o=new Mesh(near?26000:7000),e=near?new Mesh(1200):null,{i,t0,t1}=p,w=TAU/200;
    if(i<0)squareGround(o,p);
    else{
      // Shift the piece by a street's width, so no crossing is cut in two.
      const back=Math.asin((HALF+.6)/rings[i].a);quay(o,i,t0-back,t1-back,p.crossing);
    }
    for(const s of p.crossing){
      if(i===0){lane(o,s,blocks[0].a-.3,blocks[0].b+.3);bridge(o,e,s,canals[0],near)}
      if(i===2){lane(o,s,blocks[1].a-.3,blocks[1].b+.3);bridge(o,e,s,canals[1],near)}
      if(i===4)lane(o,s,blocks[2].a-.3,blocks[2].b+.3);
    }
    const B=blocks[p.b];
    if(i<0||side(i)>0){sector(o,B.a-.4,B.b+.4,t0,t1,-.05,'#74b552',K.grass,{s:7,step:3});if(M.parks.some(([b,m])=>b===p.b&&m===p.m))park(o,p,near)}
    for(const h of p.row)(h.kind==='huis'?house:civic)(o,e,h,near);
    return {mesh:o.done(),edge:e?e.done():null};
  }
  const side=i=>i%2===0?1:-1;
  // A park between two canals: grass, a path that winds through it and a pond with a fountain (see city-props.js).
  function park(o,p,near){
    const B=blocks[p.b],w=r=>Math.asin((HALF+.35)/r),t0=p.t0+w(B.a),t1=p.t1-w(B.b),mid=(p.t0+p.t1)/2,step=1.6,green=['#7cc94f','#8ad65a'];
    sector(o,B.a-.3,B.b+.3,t0,t1,.05,green[0],K.grass,{s:6,step,top:green[1]});
    bend(o,B.a-.3,t0,t1,0,.05,-1,kerb,0);bend(o,B.b+.3,t0,t1,0,.05,1,kerb,0);
    // The path, as a ribbon of points.
    const ribbon=(line,wide,y,c,k)=>{
      const n=line.length-1,a=tone(c);o.frame(0,0,0,0,1);o.room(2*n+2,6*n);const q=o.n;
      line.forEach(([r,t],i)=>{const [x,z]=M.at(r,t),[x0,z0]=M.at(...line[max(0,i-1)]),[x1,z1]=M.at(...line[min(n,i+1)]),l=Math.hypot(x1-x0,z1-z0)||1,nx=(z1-z0)/l*wide/2,nz=-(x1-x0)/l*wide/2;for(const v of [1,-1])o.point(x+nx*v,y,z+nz*v,0,1,0,a,k,v*wide/8,i*.4)});
      for(let i=0;i<n;i++){const e=q+2*i;o.tri(e,e+1,e+3);o.tri(e,e+3,e+2)}
    };
    const m=(B.a+B.b)/2,N=near?48:16,wind=Array.from({length:N+1},(_,i)=>{const u=i/N;return [m+3.9*sin(u*TAU*1.5+.6)*sin(u*PI),t0+(t1-t0)*u]}),cross=Array.from({length:13},(_,i)=>[B.a-.3+(B.b-B.a+.6)*i/12,mid]);
    for(const [d,y,c] of [[.5,.06,kerb],[0,.075,'#ecd3a4']]){ribbon(wind,2.0+d,y,c,d?0:K.slab);ribbon(cross,2.2+d,y,c,d?0:K.slab)}
    // The round space in the middle.
    const [x,z]=M.at(m,mid),disc=(R,y,c,k)=>{const n=near?28:12,a=tone(c);o.room(n+1,3*n);const q=o.n;o.point(x,y,z,0,1,0,a,k,0,0);for(let i=0;i<n;i++)o.point(x+R*sin(i*TAU/n),y,z+R*cos(i*TAU/n),0,1,0,a,k,R*sin(i*TAU/n)/3,R*cos(i*TAU/n)/3);for(let i=0;i<n;i++)o.tri(q,q+1+i,q+1+(i+1)%n)};
    disc(4.3,.085,kerb,0);disc(4.0,.095,'#ecd3a4',K.slab);
  }

  /* ---- Buildings with a job --------------------------------------------------------------- */
  // The fire station, the animal doctor and the police. Their round signs are models, see city-props.js.
  const work={
    brandweer:{wall:'#e8553f',trim:WHITE,roof:'#5f6fa6',H:7.0},
    dokter:{wall:'#fff3ea',trim:'#ff7fb0',roof:'#ff8fbb',H:6.6},
    politie:{wall:'#5a9cec',trim:WHITE,roof:'#33509e',H:6.9}
  };
  function civic(o,e,h,near){
    const f=M.front(h),{wall,trim,roof,H}=work[h.kind],half=h.w/2,d=h.d,deep=blend(wall,'#3a2260',.36),low=blend(wall,deep,.35);
    o.frame(f.x,0,f.z,f.nx,f.nz);h.H=H;h.G=3;h.top=H+3;h.color=wall;h.windows=[];h.boxes=[];h.door=[0,0];h.chimney=null;
    o.panel(-half,half,0,1.2,0,deep,K.brick,low);o.panel(-half,half,1.2,H,0,low,K.brick,wall);
    for(const s of [-1,1]){const x=s*half,q=[[x,0,0],[x,0,-d],[x,H,-d],[x,H,0]];o.quad(...(s>0?q:[q[1],q[0],q[3],q[2]]),[s,0,0],deep,K.brick,[0,0,d/3.2,0,d/3.2,H/3.2,0,H/3.2],wall)}
    o.quad([half,0,-d],[-half,0,-d],[-half,H,-d],[half,H,-d],[0,0,-1],deep,K.brick,null,wall);
    // A roof that slopes to all four sides, above a broad white ledge.
    const y0=H+.3,y1=H+2.7,in_=2.9,X=half+.3,Z=.35;
    o.box(-half-.14,half+.14,H-.1,H+.12,-d-.14,.2,trim,0,'flrbu');o.box(-X,X,H+.12,y0,-d-.3,Z,trim,0,'flrbut');
    const slope=(a,b,c,q,n,w)=>o.quad(a,b,c,q,n,blend(roof,'#4a2260',.2),K.tile,[0,0,w/2.4,0,(w-in_)/2.4,1.6,in_/2.4,1.6],roof);
    slope([-X,y0,Z],[X,y0,Z],[X-in_,y1,Z-in_],[-X+in_,y1,Z-in_],[0,.75,.66],2*X);slope([X,y0,-d-.3],[-X,y0,-d-.3],[-X+in_,y1,-d-.3+in_],[X-in_,y1,-d-.3+in_],[0,.75,-.66],2*X);
    slope([X,y0,Z],[X,y0,-d-.3],[X-in_,y1,-d-.3+in_],[X-in_,y1,Z-in_],[.66,.75,0],d);slope([-X,y0,-d-.3],[-X,y0,Z],[-X+in_,y1,Z-in_],[-X+in_,y1,-d-.3+in_],[-.66,.75,0],d);
    o.quad([-X+in_,y1,Z-in_],[X-in_,y1,Z-in_],[X-in_,y1,-d-.3+in_],[-X+in_,y1,-d-.3+in_],[0,1,0],roof,K.tile);
    if(near)for(const s of [-1,1])o.panel(s*half-.05,s*half+.05,0,H,.012,INK);
    // A gable in the middle carries the round sign.
    const gw=h.kind==='politie'?2.1:2.6,gh=3.1,pts=[[-gw,H-.1],[gw,H-.1],[gw,H+1.5],[gw*.55,H+1.5],[gw*.55,H+gh],[-gw*.55,H+gh],[-gw*.55,H+1.5],[-gw,H+1.5]];
    for(const [a,b,c] of [[0,1,1.6],[3,4,gh]]){const wx=a?gw*.55:gw,ya=a?H+1.6:H-.1;o.box(-wx,wx,ya,H+c,-.8,.42,wall,K.brick,'flrb');o.box(-wx-.14,wx+.14,H+c,H+c+.2,-.9,.56,trim,0,'flrbtu')}
    h.sign=[0,H+1.75,.44];
    // Floors, windows and doors.
    const row=(xs,y,w,g,more)=>{for(const x of xs){pane(o,x,y,w,g,0,{near,lit:true,...more});h.windows.push([x,y,w,g,1])}};
    if(h.kind==='brandweer'){
      row([-6.4,-4.2,-2,0,2,4.2,6.4],4.75,1.15,1.35);
      // Two large red doors. River's fire engine lives behind them.
      for(const s of [-1,1]){
        const x=s*2.55,w=3.7,g=3.55;if(near)o.panel(x-w/2-.34,x+w/2+.34,0,g+.34,.02,INK);
        o.panel(x-w/2-.26,x+w/2+.26,0,g+.26,.05,WHITE);o.panel(x-w/2,x+w/2,0,g,.08,'#b81f33',K.wood,'#ee3437');
        for(let k=0;k<4;k++){const u=x-w/2+w*(k+.5)/4;o.panel(u-.36,u+.36,2.35,3.2,.10,WHITE);o.panel(u-.29,u+.29,2.42,3.13,.115,glass[1],K.bright,glass[0]);if(near)for(const [a,b] of [[.25,1.05],[1.25,2.1]])o.panel(u-.33,u+.33,a,b,.10,'#ff5a50')}
        if(near){o.panel(x-.03,x+.03,0,g,.12,'#8f1830');for(const q of [-1,1])o.box(x+q*.2-.05,x+q*.2+.05,1.1,1.5,.1,.2,'#ffd24a',0,'flrt')}
      }
      entry(o,6.2,1.15,2.2,0,'#2360c4',near,.05);h.door=[6.2,.05];pane(o,-6.2,1.1,1.7,2.0,0,{near,lit:true});
      // The tower where the hoses hang to dry.
      const tx=-half+1.75,tw=1.65,ty=H+6.2;o.box(tx-tw,tx+tw,H-.1,ty,-3.6,-.3,wall,K.brick,'flrb');
      for(const y of [H+3.0,ty-.2])o.box(tx-tw-.14,tx+tw+.14,y,y+.24,-3.75,-.15,trim,0,'flrbtu');
      o.quad([tx-tw-.2,ty+.04,-.1],[tx+tw+.2,ty+.04,-.1],[tx,ty+2.6,-1.95],[tx,ty+2.6,-1.95],[0,.6,.8],roof,K.tile);o.quad([tx+tw+.2,ty+.04,-3.8],[tx-tw-.2,ty+.04,-3.8],[tx,ty+2.6,-1.95],[tx,ty+2.6,-1.95],[0,.6,-.8],roof,K.tile);
      o.quad([tx+tw+.2,ty+.04,-.1],[tx+tw+.2,ty+.04,-3.8],[tx,ty+2.6,-1.95],[tx,ty+2.6,-1.95],[.8,.6,0],roof,K.tile);o.quad([tx-tw-.2,ty+.04,-3.8],[tx-tw-.2,ty+.04,-.1],[tx,ty+2.6,-1.95],[tx,ty+2.6,-1.95],[-.8,.6,0],roof,K.tile);
      pane(o,tx,ty-2.2,1.1,1.5,-.3,{near,lit:true});h.top=ty+2.6;
    }else if(h.kind==='dokter'){
      row([-6,-3.6,3.6,6],4.35,1.3,1.35);row([-1.05,1.05],4.35,1.3,1.35);
      for(const x of [-5.4,5.4]){pane(o,x,1.0,2.7,2.0,0,{near,lit:true,bars:2,cross:false});h.boxes.push([x,.72,2.9])}
      // Two glass doors under a round pink canopy.
      const w=3.0,g=2.75;if(near)o.panel(-w/2-.34,w/2+.34,0,g+.34,.02,INK);o.panel(-w/2-.26,w/2+.26,0,g+.26,.05,trim);o.panel(-w/2,w/2,0,g,.08,WHITE);
      for(const s of [-1,1]){o.panel(s*.75-.6,s*.75+.6,.35,g-.15,.10,glass[1],K.bright,glass[0]);if(near)o.box(s*.2-.04,s*.2+.04,1.0,1.7,.1,.2,'#ffd24a',0,'flrt')}
      const n=near?14:8;for(let k=0;k<n;k++){const u0=-2.6+5.2*k/n,u1=-2.6+5.2*(k+1)/n,c=k%2?'#fff8ea':'#ff5c9d',y=3.05,q=[[u0,y,2.3],[u1,y,2.3],[u1,y+.75,.1],[u0,y+.75,.1]];o.quad(...q,[0,.94,.34],blend(c,'#5a3a80',.08),0,null,c);o.panel(u0,u1,y-.3,y,2.3,c);if(near)o.quad(q[1],q[0],q[3],q[2],[0,-.94,-.3],blend(c,'#3a2a68',.45))}
      for(const s of [-1,1])o.box(s*2.45-.06,s*2.45+.06,0,3.0,2.1,2.22,'#fff8ea',0,'flrb');
    }else{
      row([-4.1,-2.05,0,2.05,4.1],4.4,1.1,1.45);
      for(const x of [-3.5,3.5]){pane(o,x,1.1,2.3,1.95,0,{near,lit:true,bars:2,cross:false});h.boxes.push([x,.8,2.5])}
      stoop(o,0,2.2,0,2);entry(o,0,1.7,2.35,0,'#23409a',near,.34);h.door=[0,.34];
      for(const s of [-1,1]){o.box(s*1.35-.05,s*1.35+.05,2.3,2.4,0,.4,INK,0,'flrtu');o.box(s*1.35-.16,s*1.35+.16,2.0,2.32,.24,.56,'#5a9cff',K.lamp,'flrbtu')}
    }
    // The board with the name.
    const by=h.kind==='dokter'?6.05:4.02;h.board=[0,by,.17,h.kind==='politie'?3.1:5.6];
    if(h.kind!=='dokter')o.box(-half+.2,half-.2,by-.05,by+.5,0,.16,blend(h.kind==='politie'?'#23409a':'#b81f33','#241b4a',.1),0,'flrtu');
    if(e){
      const out=[[half+.1,0],[half+.1,H]],k=e.frame(f.x,0,f.z,f.nx,f.nz)&&e.n,ink=[0,0,0];e.room(8,36);
      for(const [x,y,z] of [[-half,0,.1],[half,0,.1],[half,H+.3,.3],[-half,H+.3,.3],[-half,0,-d],[half,0,-d],[half,H+.3,-d-.2],[-half,H+.3,-d-.2]])e.point(x,y,z,Math.sign(x)*.6,y>1?.6:-.2,z>-1?.6:-.6,ink,0,0,0);
      for(const [a,b,c,g] of [[0,1,2,3],[5,4,7,6],[1,5,6,2],[4,0,3,7]]){e.tri(k+a,k+b,k+c);e.tri(k+a,k+c,k+g)}
    }
  }
  function squareGround(o,p){
    const {t0,t1}=p,S=M.SQUARE;sector(o,.1,S+.4,t0,t1,-.03,road[1],K.clinker);
    sector(o,0.1,14,t0,t1,0,'#e9b58f',K.clinker,{s:4});sector(o,14,15,t0,t1,.005,kerb,0);
    sector(o,15,24.5,t0,t1,0,road[0],K.clinker);sector(o,24.5,25.1,t0,t1,.005,kerb,0);
    sector(o,25.1,S-1.35,t0,t1,0,'#e9b58f',K.clinker);
    const w=r=>Math.asin(HALF/r);
    sector(o,S-1.35,S+.3,t0+w(S),t1-w(S),.09,pave,K.slab,{s:3});bend(o,S-1.35,t0+w(S),t1-w(S),0,.09,-1,kerb,0);
    strip(o,p.crossing[0],S-1.35,S+.1,-HALF,HALF,flat,road[1],K.clinker);
  }
  return {Mesh,K,WATER,DEEP,work,walls,doors,roofs,awnings,INK,WHITE,STONE,tone,blend,pieces,build,house,pane,entry,stoop,gable,outline,shell,sector,bend,strip,across,shopfront};
})();
if(typeof module!=='undefined')module.exports=CityTown;
