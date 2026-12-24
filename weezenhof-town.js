'use strict';
// Politie en boefje, the second map, part 2. Builds the neighbourhood: homes, sheds, flats, a school and shops, gardens, streets and ponds.
// The outlines, roofs, dormers, streets, beds, hedges and fences come from open maps of the real place (see weezenhof-map.js). Windows, doors and the colours
// of the walls are made up here, in the style of each kind of home. The neighbourhood is cut into squares that are built when somebody comes near.
const WeezenhofTown=(()=>{
  const M=CityWeezenhof,T=CityTown,{sin,cos,hypot,atan2,abs,min,max,floor,round,ceil,sqrt,PI}=Math;
  const {tone,blend,INK,WHITE,STONE}=T,K={...T.K,leaf:10,lawn:11,asphalt:12},TILE=60;
  // How high every layer of the ground lies. Small steps, so that nothing flickers. The street itself is about 0.
  const Y={lawn:-.060,front:-.0500,grass:-.0480,step:-.0460,line:-.0225,kerb:.022,water:-.62};
  const GREEN='#80c859',pick=(list,r)=>list[floor(r*list.length)%list.length];
  // The kinds of ground on the map, from low to high: colour, pattern, size of the pattern and height.
  const soils=[
    ['#62a048',K.grass,6,-.0570],     // woods
    ['#b4c266',K.grass,7,-.0560],     // fields
    ['#7f9a4e',K.grass,5,-.0545],     // planted beds
    ['#d9cdbd',K.slab,3,-.0530],      // yards
    ['#6fc46c',0,3,-.0470],           // a ball court with artificial grass
    ['#f0d79a',0,3,-.0515],           // sand
    ['#e2d8ca',K.slab,3,-.0360],      // pavement
    ['#dbbf94',0,3,-.0410],           // paths without paving
    ['#cf7a66',0,3,-.0300],           // cycle paths
    ['#c79a6c',K.wood,3,-.0330],      // jetties
    ['#cdb3a2',K.clinker,4,-.0275],   // driveways across the pavement
    ['#b0948a',K.clinker,4,-.0245],   // parking places
    ['#c6a898',K.clinker,4,-.0215],   // brick streets
    ['#ada7ad',K.asphalt,3,-.0180],   // asphalt
    ['#bf9688',K.clinker,4,-.0150]    // humps
  ];

  /* ---- Colours ---------------------------------------------------------------------------- */
  // Bricks: sand, red, grey brown, yellow, dark red and light brown, in three shades. Which ones a row has is in the data (see BRICKS in pack.py).
  const bricks=[
    ['#e6cfae','#dec4a1','#ecdabf'],['#cb8c76','#c17f6a','#d49a84'],['#d2b8a4','#c8ab96','#dcc5b3'],['#e8cd9c','#dfbf8c','#efdbb2'],['#b57565','#ab6a5a','#c08373'],['#e2ac88','#d99f7a','#ebbb99']
  ];
  const wallOf=b=>bricks[floor(b.wall%18/3)][b.wall%3];
  // The colours of the roofs were measured on a photo from the air: anthracite, dark brown, grey brown, warm brown, light brown, red brown, orange and grey.
  const clads=['#5b6378','#5a5862','#6a6b76','#4c5672','#6b5b50','#55627a','#4a5f63','#5d5a70'],tiles=['#59617a','#76615f','#8d7970','#94705c','#ab8b75','#94584d','#c0694c','#8389a0'];
  const roofOf=b=>{const c=tiles[b.tint%8],k=(b.wall*5+floor(b.wall/3))%3;return k===1?blend(c,'#ffffff',.06):k===2?blend(c,'#3a2260',.07):c};
  const doors=[...T.doors,'#e0623a','#3f8f6a','#f4efe4','#7a4b34'],gravel=['#8f8b93','#aaa49f','#c6bdaf','#efeae0'],wood=['#c79a6c','#b4835a','#9a8370','#d8b083','#8c9a86','#a8705a'],leaves=['#5fae48','#4f9d45','#6dba4d','#458f4a'];
  const frames=[WHITE,WHITE,'#f4ead2','#5a4038',WHITE,'#3f5468'];

  /* ---- Shapes ----------------------------------------------------------------------------- */
  // Cut a flat shape into triangles. pts: [x, z], counterclockwise seen from above. Returns three numbers for every triangle.
  function ears(pts){
    const n=pts.length,out=[];if(n<3)return out;const bend=(a,b,c)=>(c[0]-a[0])*(b[1]-a[1])-(b[0]-a[0])*(c[1]-a[1]),inside=(a,b,c,p)=>bend(a,b,p)>1e-6&&bend(b,c,p)>1e-6&&bend(c,a,p)>1e-6;
    if(n>18){
      // A large shape: the first corner that can be cut off, and then on to the next one but one.
      const next=pts.map((_,i)=>(i+1)%n),prev=pts.map((_,i)=>(i+n-1)%n);let left=n,i=0,idle=0;
      while(left>3&&idle<=left){
        const a=prev[i],c=next[i],s=bend(pts[a],pts[i],pts[c]);let free=s>-1e-6;
        if(s>1e-6)for(let q=next[c];free&&q!==a;q=next[q])if(bend(pts[prev[q]],pts[q],pts[next[q]])<=0&&inside(pts[a],pts[i],pts[c],pts[q]))free=false;
        if(free){if(s>1e-6)out.push(a,i,c);next[a]=c;prev[c]=a;left--;idle=0;i=next[c]}else{idle++;i=c}
      }
      if(left===3)out.push(prev[i],i,next[i]);return out;
    }
    const I=pts.map((_,i)=>i);let guard=0;
    while(I.length>3&&guard++<4*n){
      let best=-1,most=-1e9;
      for(let k=0;k<I.length;k++){
        const m=I.length,a=pts[I[(k+m-1)%m]],b=pts[I[k]],c=pts[I[(k+1)%m]],s=bend(a,b,c);if(s<1e-5){if(s>-1e-5){best=k;most=1e9;break}continue}
        let free=true;for(let q=0;q<m&&free;q++)if(q!==k&&q!==(k+1)%m&&q!==(k+m-1)%m&&inside(a,b,c,pts[I[q]]))free=false;if(!free)continue;
        // Rather a round triangle than a thin one.
        const l=max(hypot(a[0]-b[0],a[1]-b[1]),hypot(c[0]-b[0],c[1]-b[1]),hypot(a[0]-c[0],a[1]-c[1])),v=s/(l*l);if(v>most){most=v;best=k}
      }
      if(best<0)break;const m=I.length;if(most<1e8)out.push(I[(best+m-1)%m],I[best],I[(best+1)%m]);I.splice(best,1);
    }
    if(I.length===3)out.push(...I);return out;
  }
  const points=(p,n)=>Array.from({length:n},(_,i)=>[p[2*i],p[2*i+1]]);
  const surface=pts=>{let s=0;for(let i=0,n=pts.length;i<n;i++){const a=pts[i],b=pts[(i+1)%n];s+=a[0]*b[1]-b[0]*a[1]}return -s/2};
  const upright=pts=>surface(pts)<0?pts.slice().reverse():pts;
  // Cut a shape along the line where f is 0. Also right for shapes with notches, which can fall apart in several pieces.
  // Returns the pieces where f is positive; f must be a flat slope.
  function clip(pts,f){
    const out=[],todo=[pts.map(p=>{const v=f(p);return [p[0],p[1],abs(v)<1e-5?1e-5:v]})];let guard=0;
    while(todo.length&&guard++<60){
      const P=todo.pop(),n=P.length,C=[];
      for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];if(a[2]>0!==b[2]>0){const k=a[2]/(a[2]-b[2]);C.push({i,x:a[0]+(b[0]-a[0])*k,z:a[1]+(b[1]-a[1])*k})}}
      if(C.length<2){if(P[0][2]>0)out.push(P);continue}
      // In order along the line: the first two crossings have the inside of the shape between them.
      const x0=C[0].x,z0=C[0].z;let u=1,v=0,far=0;for(const c of C){const l=hypot(c.x-x0,c.z-z0);if(l>far){far=l;u=(c.x-x0)/l;v=(c.z-z0)/l}}
      C.sort((a,b)=>(a.x-b.x)*u+(a.z-b.z)*v);const [p,q]=C[0].i<C[1].i?[C[0],C[1]]:[C[1],C[0]];
      const part=(from,to)=>{const s=P[(from.i+1)%n][2]>0?1e-9:-1e-9,L=[[from.x,from.z,s]];for(let i=(from.i+1)%n;;i=(i+1)%n){L.push(P[i]);if(i===to.i)break}L.push([to.x,to.z,s]);return L};
      todo.push(part(p,q),part(q,p));
    }
    return out.map(P=>P.filter((p,i)=>{const q=P[(i+1)%P.length];return hypot(p[0]-q[0],p[1]-q[1])>.004})).filter(P=>P.length>2&&abs(surface(P))>.01);
  }
  // A flat shape on the ground or on a roof. The triangles of a shape from the map are kept: every square is built twice.
  function sheet(o,pts,y,color,kind=0,s=4,turn=0,keep=null){
    pts=upright(pts);const T3=keep?keep.cut??=ears(pts):ears(pts),n=pts.length,c=tone(color),cs=cos(turn)/s,sn=sin(turn)/s;o.frame(0,0,0,0,1);o.room(n,T3.length);const k=o.n;
    for(const [x,z] of pts)o.point(x,y,z,0,1,0,c,kind,x*cs+z*sn,z*cs-x*sn);for(let i=0;i<T3.length;i+=3)o.tri(k+T3[i],k+T3[i+1],k+T3[i+2]);
  }
  // Any flat shape in space, with one normal.
  function facet(o,P,n,color,kind,uv){
    const flat=abs(n[1])>.35?P.map(p=>[p[0],p[2]]):null;const T3=flat?ears(flat):null,c=tone(color);o.frame(0,0,0,0,1);o.room(P.length,T3?T3.length:3*P.length);const k=o.n;
    for(const p of P)o.point(p[0],p[1],p[2],n[0],n[1],n[2],c,kind,...uv(p));if(T3)for(let i=0;i<T3.length;i+=3)o.tri(k+T3[i],k+T3[i+1],k+T3[i+2]);
  }

  /* ---- The sides of a building -------------------------------------------------------------- */
  // What the codes of the walls mean is in weezenhof-map.js. front and back: the way a wall looks. free: there may be windows in it. rim: the roof has a board there.
  function sides(b){
    if(b.E)return b.E;const {p,n,code}=b,E=[],h=b.home||b;b.area??=abs(surface(points(p,n)));
    for(let i=0;i<n;i++){
      const j=(i+1)%n,x=p[2*i],z=p[2*i+1],u=p[2*j]-x,v=p[2*j+1]-z,l=hypot(u,v);if(l<.04)continue;const c=code[i];
      const e={b,i,x,z,dx:u/l,dz:v/l,l,nx:-v/l,nz:u/l,code:c,cuts:null,lo:0},r=b.roof,at=[0,l],to=e.nx*h.nx+e.nz*h.nz;e.front=c===1||c===5||c===8||c===9;e.back=c===2||c===6&&to<-.75;
      if(r&&r.kind!=='mansard'){
        const f=r.kind==='gable'?(X,Z)=>(Z-r.qz)*r.c-(X-r.qx)*r.s:(X,Z)=>r.L+r.t*((X-r.qx)*r.c+(Z-r.qz)*r.s)-M.LOW,a=f(x,z),q=f(x+u,z+v),on=r.kind==='gable'?[0,(r.R-M.LOW)/r.t,-(r.R-M.LOW)/r.u]:[0];
        for(const w of on)if((a-w)*(q-w)<0){const s=(a-w)/(a-q)*l;if(s>.02&&s<l-.02)at.push(s)}
        at.sort((x,y)=>x-y);
      }
      e.cuts=at.map(s=>[s,b.top(x+e.dx*s,z+e.dz*s)]);e.high=min(...e.cuts.map(c=>c[1]));E.push(e);
    }
    const m=E.length;for(const e of E){e.free=e.code!==4&&e.code!==7&&e.code!==10;e.rim=e.free||e.code===10}
    E.forEach((e,i)=>{const a=E[(i+m-1)%m],c=E[(i+1)%m];e.w0=a.rim&&a.dx*e.dz-a.dz*e.dx<-.3?1:0;e.w1=c.rim&&e.dx*c.dz-e.dz*c.dx<-.3?1:0});
    return b.E=E;
  }
  // The steep roof around an upper floor only leans at the front and at the back.
  const leans=(b,e)=>e.free&&(e.front||e.back)?b.roof.d:0;
  const stand=(o,e)=>o.frame(e.x,0,e.z,e.nx,e.nz);
  // Every edge moves inwards by its own distance.
  function shift(b,dist){
    const E=sides(b),n=E.length;return E.map((e,i)=>{const a=E[(i+n-1)%n],p=dist(a),q=dist(e),x=e.x,z=e.z,k=a.nx*e.nz-a.nz*e.nx;if(abs(k)<.2)return [x-e.nx*q,z-e.nz*q];
      const u=-(p*e.nz-q*a.nz)/k,v=-(a.nx*q-e.nx*p)/k;return [x+u,z+v]});
  }

  /* ---- Windows and doors ---------------------------------------------------------------------- */
  // Windows of the seventies: wide, without a cross, in a pale or dark frame.
  function pane(o,x,y,w,h,z,{near,lit=false,split=0,frame=WHITE,sill=true,vent=false}={}){
    const a=w/2,kind=lit?K.bright:K.glass,t=near?.09:.12;
    if(near)o.panel(x-a-.17,x+a+.17,y-.17,y+h+.17,z+.012,INK);
    o.panel(x-a-.12,x+a+.12,y-.12,y+h+.12,z+.03,frame);o.panel(x-a,x+a,y,y+h,z+.05,'#a9dcf5',kind,'#4f86c6');if(!near)return;
    const s=min(w*.4,.7);o.quad([x-a+w*.06,y+h*.05,z+.057],[x-a+w*.06+s*.5,y+h*.05,z+.057],[x-a+w*.06+s*1.1,y+h*.95,z+.057],[x-a+w*.06+s*.55,y+h*.95,z+.057],[0,0,1],'#cdeefc',kind,null,'#8fc4ea');
    const list=split===1?[-.18]:split===2?[-.24,.24]:split===3?[0]:[];for(const f of list)o.panel(x+f*w-t/2,x+f*w+t/2,y,y+h,z+.07,frame);
    if(vent&&w>.9){const u=list.length?x+list[0]*w:x-a+w*.4;o.panel(x-a,u,y+h*.70,y+h*.70+t,z+.07,frame)}
    if(sill)o.box(x-a-.16,x+a+.16,y-.24,y-.12,z,z+.13,'#8d6f66',0,'ft');
  }
  function door(o,x,y,w,h,z,color,near,{glass=true,frame=WHITE,side=0}={}){
    const a=w/2;if(near)o.panel(x-a-.17,x+a+.17+side,y,y+h+.17,z+.012,INK);
    o.panel(x-a-.11,x+a+.11+side,y,y+h+.11,z+.03,frame);o.panel(x-a,x+a,y,y+h,z+.05,blend(color,'#241b4a',.2),K.wood,color);
    if(side)o.panel(x+a+.09,x+a+side,y+.1,y+h,z+.05,'#a9dcf5',K.bright,'#4f86c6');
    if(!near)return;
    if(glass)o.panel(x-a+.18,x+a-.18,y+h*.52,y+h-.2,z+.062,'#cdeefc',K.bright,'#6fa4d8');
    o.box(x+a-.2,x+a-.12,y+.95,y+1.1,z+.05,z+.13,'#ffd24a',0,'flrt');o.box(x-a-.1,x+a+.1+side,y-.02,y+.05,z,z+.3,'#a79a92',0,'ftlr');
  }
  function garage(o,x,w,h,z,color,near){
    if(near)o.panel(x-w/2-.16,x+w/2+.16,0,h+.16,z+.012,INK);o.panel(x-w/2-.1,x+w/2+.1,0,h+.1,z+.03,WHITE);o.panel(x-w/2,x+w/2,0,h,z+.05,blend(color,'#241b4a',.18),0,color);
    if(near)for(let k=1;k<5;k++)o.panel(x-w/2+.05,x+w/2-.05,h*k/5-.03,h*k/5+.03,z+.062,blend(color,'#241b4a',.32));
  }

  /* ---- What is where on a home ------------------------------------------------------------------ */
  // Decides once where the windows are. The game uses it as well: flames live in windows upstairs.
  function plan(h){
    if(h.items)return h.items;const L=h.items=[],own=M.random(h.seed*31+7),row=M.random(h.wall*71+h.look*17+3);row();own();
    const style={band:row(),wide:row(),sill:row(),split:floor(row()*4),frame:pick(frames,row()),clad:pick(clads,row()),canopy:row(),vent:row()<.6};h.style=style;
    const all=[h,...h.parts],E=all.flatMap(sides);
    // Above a lower part a wall only counts from its roof.
    for(const e of E)if(e.code===5||e.code===6){let t=0;const x=e.x+e.dx*e.l/2+e.nx*.3,z=e.z+e.dz*e.l/2+e.nz*.3;for(const q of all)if(q!==e.b&&M.within(q.p,q.n,x,z))t=max(t,q.top(x,z));e.lo=t||2.6}
    const d=E.find(e=>e.code===9);if(d&&h.at)h.door={e:d,x:min(d.l-.6,max(.6,h.at.x)),w:.98,side:h.at.side&&d.l>2.5?.42:0,color:pick(doors,own())};
    const wind=(e,x,y,w,t,more)=>{if(w<.4||t<.35)return;L.push({e,x,y,w,h:t,...more})};
    for(const e of E){
      if(!e.free||e.l<1.05)continue;const b=e.b,porch=b!==h&&b.area<7&&e.high<3.3,{front,back}=e,main=b===h||b.area>14;
      if(e.code===8){L.push({garage:true,e,x:e.l/2,y:0,w:min(2.7,e.l-.36),h:min(2.12,e.high-.2)});if(e.high<4.7)continue}
      if(porch){if(e.code!==9&&(front||e.code===3)&&e.l>1.3){const r=own();if(r<.45)wind(e,e.l/2,1.35,min(e.l-.7,.9),.62,{split:0});else if(front&&r<.75)L.push({plank:true,e,x:e.l*(own()<.5?.32:.68),y:0,w:.86,h:2})}continue}
      if(!e.lo&&e.code!==8&&(front||back)){
        // Downstairs. Leave room for the door.
        let a=.32,q=e.l-.32;if(h.door&&h.door.e===e){const u=h.door.x-h.door.w/2-.42,v=h.door.x+h.door.w/2+h.door.side+.42;if(u-a>q-v)q=u;else a=v}
        const w=q-a,t=e.high-.35;
        if(w>.75&&t>1.9){
          if(front)wind(e,(a+q)/2,style.sill<.5||!main?.95:.62,min(w-.1,style.wide<.5?2.5:3.1),min(t-1,style.sill<.5||!main?1.35:1.7),{split:w>1.7?style.split:0,big:true});
          else wind(e,(a+q)/2,.12,min(w-.1,3.4),min(t-.15,2.12),{split:w>1.5?1+floor(own()*2):0,big:true,sill:false,back:true});
        }
      }
      if(b.look===3&&b===h)continue;
      // Upstairs, one floor after the other.
      for(let f=1;f<4;f++){
        const y=max(f*2.8+.72,e.lo+.42),t=min(1.28,e.high-.5-y);if(y>f*2.8+1.7)continue;if(t<.55)break;
        if(front||back){
          const n=e.l>5.2?style.wide<.6?2:3:e.l>3.9?2:1,w=min(n===1?2.6:1.9,e.l/n-.62);for(let k=0;k<n;k++)wind(e,e.l*(k+.5)/n,y,w,t,{split:w>1.35?(style.split||3):0,up:true});
        }else if(e.l>5&&own()<.35)wind(e,e.l*(.35+own()*.3),y,.7,min(t,1.05),{split:0,up:true});
      }
    }
    // Gable ends: a small window below the ridge.
    if(h.roof?.kind==='gable')for(const e of E)if(e.b===h&&e.code===3&&e.cuts.length>2&&!e.lo&&e.l>4){const c=e.cuts.reduce((a,b)=>b[1]>a[1]?b:a);if(c[0]>1.2&&c[0]<e.l-1.2){if(own()<.7)wind(e,c[0],max(4.2,min(5.9,c[1]-2.6)),.9,1.1,{split:0,up:true,side:true});if(own()<.5)wind(e,c[0]+(own()<.5?-1:1)*min(1.6,e.l*.2),1.2,1.0,1.15,{split:0,side:true})}}
    return L;
  }
  // The windows upstairs that look at the street: [x, y, z] in the world and the way they face.
  function flames(h){
    if(h.spots)return h.spots;const out=[];
    for(const q of plan(h))if(q.e.front&&q.up)out.push({x:q.e.x+q.e.dx*q.x+q.e.nx*.35,y:q.y-.05,z:q.e.z+q.e.dz*q.x+q.e.nz*.35,nx:q.e.nx,nz:q.e.nz});
    for(const q of hats(h))if(q.front&&!q.sky&&!q.sun)out.push({x:q.x+q.nx*.3,y:q.y0+.25,z:q.z+q.nz*.3,nx:q.nx,nz:q.nz});
    return h.spots=out;
  }

  /* ---- Dormers, skylights and chimneys -------------------------------------------------------------- */
  // The way down from a point on a sloping roof, and how steep it is there.
  function down(b,x,z){
    const r=b.roof;if(r.kind==='lean')return {nx:-r.c,nz:-r.s,t:r.t};const d=(z-r.qz)*r.c-(x-r.qx)*r.s,s=d<0?-1:1;return {nx:-r.s*s,nz:r.c*s,t:d<0?r.u:r.t};
  }
  // Where they are and how large was measured from the air.
  function hats(h){
    if(h.hats)return h.hats;const out=h.hats=[];
    for(const q of h.tops){
      if(q.kind==='chimney'||!q.b.roof||q.b.roof.kind==='mansard')continue;const {nx,nz,t}=down(q.b,q.x,q.z),y=q.b.top(q.x,q.z),front=nx*h.nx+nz*h.nz>.7;
      if(q.kind==='dormer'){const R=q.b.roof.R??q.b.high,y1=min(q.h,R+.12);if(y1-y>.7)out.push({front,nx,nz,x:q.x,z:q.z,y0:y,y1:min(y1,y+2.3),w:q.w,t})}
      // y0 is the lower edge.
      else{const l=sqrt(1+t*t),k=q.h/2/l;out.push({[q.kind]:true,front,nx,nz,x:q.x+nx*k,z:q.z+nz*k,y0:y-t*k,w:q.w,l:q.h,t})}
    }
    return out;
  }
  function hat(o,h,q,near){
    o.frame(q.x,0,q.z,q.nx,q.nz);const w=q.w/2,st=h.style;
    if(q.sky||q.sun){
      // Lies on the slope: up is backwards.
      const l=sqrt(1+q.t*q.t),up=[0,q.t/l,-1/l],n=[0,1/l,q.t/l],p=(x,v,e)=>[x,q.y0+up[1]*v+n[1]*e,up[2]*v+n[2]*e],flat=(x0,x1,v0,v1,e,c,k,top)=>o.quad(p(x0,v0,e),p(x1,v0,e),p(x1,v1,e),p(x0,v1,e),n,c,k,null,top);
      if(q.sky){const u=max(.36,w),v=max(.9,q.l);if(near)flat(-u-.15,u+.15,-.15,v+.15,.05,INK);flat(-u-.09,u+.09,-.09,v+.09,.07,'#e9e4da');flat(-u,u,0,v,.09,'#bfe6fa',K.glass,'#5f97d2');return}
      const cols=max(1,round(q.w/1.05)),rows=max(1,round(q.l/1.6)),a=q.w/cols,b=q.l/rows;if(near)flat(-w-.07,w+.07,-.07,q.l+.07,.08,INK);
      if(!near){flat(-w,w,0,q.l,.1,'#34457f',K.glass,'#26346a');return}
      for(let i=0;i<cols;i++)for(let j=0;j<rows;j++)flat(-w+i*a+.03,-w+(i+1)*a-.03,b*j+.03,b*(j+1)-.03,.1,'#3a4d8c',K.glass,'#26346a');return;
    }
    // A box with a flat roof, as many as there are here.
    const d=(q.y1-q.y0)/q.t+.05,side=blend(st?.clad||'#4e5c7c','#ffffff',.72);
    for(const e of [-1,1]){const x=e*w,a=[x,q.y0-.05,0],b=[x,q.y1,0],c=[x,q.y1,-d];o.room(3,3);const k=o.n,rgb=tone(side);for(const v of e>0?[a,c,b]:[a,b,c])o.point(...v,e,0,0,rgb,K.wood,v[2]/3.2,v[1]/3.2);o.tri(k,k+1,k+2)}
    o.panel(-w,w,q.y0-.05,q.y1,0,side,0,'#fffdf6');o.box(-w-.14,w+.14,q.y1-.08,q.y1+.14,-d-.1,.18,WHITE,0,'flrt');
    if(near)o.panel(-w-.03,w+.03,q.y0-.16,q.y0-.05,.02,INK);
    const n=q.w>4.2?3:q.w>2.7?2:1,ww=q.w/n-.42,t=q.y1-q.y0-.46;if(t>.35)for(let k=0;k<n;k++)pane(o,-w+q.w*(k+.5)/n,q.y0+.24,ww,t,0,{near,lit:h.seed%3===0,split:ww>1.3?3:0,sill:false,frame:st?.frame||WHITE});
  }
  function chimney(o,x,z,nx,nz,y,H,near,color='#a5604f'){
    o.frame(x,0,z,nx,nz);o.box(-.42,.42,y,H,-.32,.32,color,K.brick,'fblr');o.box(-.5,.5,H,H+.12,-.4,.4,'#6d6672',0,'fblrt');if(near)for(const u of [-.18,.18])o.box(u-.09,u+.09,H+.12,H+.34,-.09,.09,'#c9602f',0,'fblrt');
  }

  /* ---- Walls and roofs ----------------------------------------------------------------------------- */
  // The board or gutter along the edge of a roof.
  function rim(o,e,color,near,{up=.07,down=.26,out=.13}={}){
    stand(o,e);const c=e.cuts,x0=-e.w0*out,x1=e.l+e.w1*out;
    for(let i=0;i+1<c.length;i++){
      let [a,p]=c[i],[b,q]=c[i+1];const k=(q-p)/(b-a);if(!i){p-=k*(a-x0);a=x0}if(i+2===c.length){q+=k*(x1-b);b=x1}
      o.quad([a,p-down,out],[b,q-down,out],[b,q+up,out],[a,p+up,out],[0,0,1],color);
      o.quad([a,p+up,out],[b,q+up,out],[b,q+up,-.12],[a,p+up,-.12],[0,1,0],color);
      if(near&&out>0){o.quad([a,p-down,0],[b,q-down,0],[b,q-down,out],[a,p-down,out],[0,-1,0],blend(color,'#4a3a78',.45));if(!i&&!e.w0)o.quad([a,p-down,0],[a,p-down,out],[a,p+up,out],[a,p+up,0],[-1,0,0],color);if(i+2===c.length&&!e.w1)o.quad([b,q-down,out],[b,q-down,0],[b,q+up,0],[b,q+up,out],[1,0,0],color)}
    }
  }
  function wall(o,e,color,kind=K.brick,{from=-.12,to=99}={}){
    stand(o,e);const low=blend(color,'#4a2a60',.18);for(let i=0;i+1<e.cuts.length;i++){const [a,p]=e.cuts[i],[b,q]=e.cuts[i+1];o.quad([a,from,0],[b,from,0],[b,min(q,to),0],[a,min(p,to),0],[0,0,1],low,kind,null,color)}
  }
  // The flat parts of a sloping roof: a shape seen from above, the way it faces and how the tiles lie. The lowest part is level.
  function slopes(b){
    if(b.S)return b.S;const r=b.roof,P=points(b.p,b.n),S=b.S=[];
    if(r.kind==='lean'){
      const n=sqrt(1+r.t*r.t),f=([x,z])=>r.L+r.t*((x-r.qx)*r.c+(z-r.qz)*r.s)-M.LOW,uv=p=>[(p[2]*r.c-p[0]*r.s)/2.4,(p[0]*r.c+p[2]*r.s)*n/2.4];
      for(const q of clip(P,f))S.push({q,n:[-r.t*r.c/n,1/n,-r.t*r.s/n],uv});for(const q of clip(P,p=>-f(p)))S.push({q,n:[0,1,0],uv});return S;
    }
    const d=([x,z])=>(z-r.qz)*r.c-(x-r.qx)*r.s;
    for(const s of [1,-1]){
      const t=s>0?r.t:r.u,n=sqrt(1+t*t),dc=(r.R-M.LOW)/t,uv=p=>[(p[0]*r.c+p[2]*r.s)/2.4*s,-abs(d([p[0],p[2]]))*n/2.4];
      for(const half of clip(P,p=>s*d(p))){for(const q of clip(half,p=>dc-s*d(p)))S.push({q,n:[-r.s*s*t/n,1/n,r.c*s*t/n],uv,dark:s<0});for(const q of clip(half,p=>s*d(p)-dc))S.push({q,n:[0,1,0],uv})}
    }
    return S;
  }
  function roofs(o,b,color){
    const r=b.roof;if(!r||r.kind==='mansard'){sheet(o,r?shift(b,e=>leans(b,e)):points(b.p,b.n),b.H-.02,gravel[r?1:b.tint%4],0,5);return}
    const dark=blend(color,'#3a2260',.10);for(const {q,n,uv,dark:d} of slopes(b))facet(o,upright(q).map(([x,z])=>[x,b.top(x,z)+.03,z]),n,d?dark:color,K.tile,uv);
  }
  // A closed shape around a building for the dark contour. Its normals point outwards from every corner.
  function hull(e,b){
    const at=new Map(),faces=[],key=p=>round(p[0]*50)+','+round(p[1]*50)+','+round(p[2]*50);
    const add=(P,n)=>{const f=P.map(p=>{const k=key(p);let v=at.get(k);if(!v)at.set(k,v={p,n:[0,0,0],i:-1});for(let q=0;q<3;q++)v.n[q]+=n[q];return v});faces.push(f)};
    if(b.roof?.kind==='mansard'){
      const E=sides(b),Q=shift(b,q=>leans(b,q)),m=E.length,y=2.94;E.forEach((s,i)=>{const t=E[(i+1)%m],j=(i+1)%m,A=[s.x,0,s.z],B=[t.x,0,t.z],C=[t.x,y,t.z],D=[s.x,y,s.z],F=[Q[j][0],b.H,Q[j][1]],G=[Q[i][0],b.H,Q[i][1]];for(const T of [[A,B,C],[A,C,D],[D,C,F],[D,F,G]])add(T,[s.nx,.1,s.nz])});
      const P=upright(Q),I=ears(P);for(let i=0;i<I.length;i+=3)add([0,1,2].map(q=>[P[I[i+q]][0],b.H,P[I[i+q]][1]]),[0,1.2,0]);
    }else for(const s of sides(b))if(s.code!==7)for(let i=0;i+1<s.cuts.length;i++){const [a,p]=s.cuts[i],[c,q]=s.cuts[i+1],P=(u,y)=>[s.x+s.dx*u,y,s.z+s.dz*u];const A=P(a,0),B=P(c,0),C=P(c,q),D=P(a,p);add([A,B,C],[s.nx,0,s.nz]);add([A,C,D],[s.nx,0,s.nz])}
    const top=(pts,n)=>{pts=upright(pts);const I=ears(pts);for(let i=0;i<I.length;i+=3)add([0,1,2].map(q=>{const [x,z]=pts[I[i+q]];return [x,b.top(x,z),z]}),n)};
    if(b.roof&&b.roof.kind!=='mansard')for(const s of slopes(b))top(s.q,s.n);else if(!b.roof)top(points(b.p,b.n),[0,1.2,0]);
    e.frame(0,0,0,0,1);const ink=[0,0,0];
    for(const f of faces){e.room(3,3);const I=f.map(v=>{if(v.i<0){const l=hypot(...v.n)||1;v.i=e.point(...v.p,v.n[0]/l,v.n[1]/l,v.n[2]/l,ink,0,0,0)}return v.i});e.tri(...I)}
  }

  /* ---- A home ------------------------------------------------------------------------------------------ */
  function house(o,e,h,near){
    const L=plan(h),st=h.style,color=wallOf(h),roof=roofOf(h),flats=h.look===0||h.look===4||h.look===7,trim=flats?st.band<.75?WHITE:st.clad:st.band<.55?WHITE:'#6b4a40';
    const own=M.random(h.seed*7+1);own();
    for(const b of [h,...h.parts]){
      const E=sides(b),flat=!b.roof,mansard=b.roof?.kind==='mansard',part=b!==h,porch=part&&b.area<7&&b.high<3.3,skin=porch?blend(color,'#5a3a3c',.45):part&&own()<.2&&b.H<3.4?blend(color,'#5a3a30',.3):color;
      roofs(o,b,roof);if(near&&e)hull(e,b);
      for(const q of E){
        if(q.code===7)continue;const panels=flat&&h.look===0&&(q.front||q.back)&&q.free&&b.H>4.8;
        if(mansard){wall(o,q,skin,K.brick,{to:2.95});continue}wall(o,q,skin);
        if(!q.rim)continue;
        if(panels){
          // Dark boards upstairs, as on most of the flat-roofed homes: a band above the windows, or everything between the floors.
          const a=b.H-(st.band<.5?.88:2.42),z=.035;stand(o,q);if(q.high>a+.4&&q.l>1){const y0=max(a,q.lo+.02),y1=b.H-.2;o.quad([0,y0,z],[q.l,y0,z],[q.l,y1,z],[0,y1,z],[0,0,1],blend(st.clad,'#241b4a',.18),K.wood,[y0/3.2,0,y0/3.2,q.l/3.2,y1/3.2,q.l/3.2,y1/3.2,0],st.clad);if(near)o.panel(0,q.l,y0-.07,y0,.05,INK)}
        }
        // A porch has a broad white edge that keeps the rain off.
        rim(o,q,porch?WHITE:part&&!flat?'#6b4a40':trim,near,porch?{up:.06,down:.34,out:q.code===9?.42:.16}:flat?{up:.05,down:part?.22:.30,out:part?.12:.14}:{});
      }
      if(mansard){
        // A steep roof around the upper floor, with windows that stand out of it.
        const Q=shift(b,q=>leans(b,q)),R=shift(b,q=>leans(b,q)?-.16:0),y0=2.86,y1=b.H,m=E.length;
        E.forEach((q,i)=>{
          const j=(i+1)%m,d=leans(b,q),P=[[R[i][0],y0,R[i][1]],[R[j][0],y0,R[j][1]],[Q[j][0],y1,Q[j][1]],[Q[i][0],y1,Q[i][1]]];
          // The end of a row goes straight up between the slopes.
          if(!d){if(q.code!==7)facetWall(o,P,[q.nx,0,q.nz],skin,K.brick);return}
          const w=d+.16,l=hypot(w,y1-y0),n=[q.nx*(y1-y0)/l,w/l,q.nz*(y1-y0)/l];
          facetWall(o,P,n,roof,K.tile,l);stand(o,q);o.box(-q.w0*.2,q.l+q.w1*.2,y0-.16,y0+.02,-.02,.24,WHITE,0,'flrtu');
          if(q.l>2.2){const n=q.l>4.6?2:1,ww=min(2.1,q.l/n-.9);for(let k=0;k<n;k++)for(let y=3.45;y<y1-1.2;y+=2.75){const x=q.l*(k+.5)/n,z=.12-d*(y-y0)/(y1-y0);o.box(x-ww/2-.2,x+ww/2+.2,y,y+1.67,z-1.1,z,WHITE,0,'lrf');o.box(x-ww/2-.28,x+ww/2+.28,y+1.63,y+1.79,z-1.1,z+.1,WHITE,0,'flrt');pane(o,x,y+.23,ww,1.2,z,{near,split:ww>1.3?3:0,sill:false,frame:WHITE,lit:own()<.4})}}
        });
        for(const q of E)if(leans(b,q)&&q.front&&q.l>2.2&&!h.extra){h.extra=true;const n=q.l>4.6?2:1;for(let k=0;k<n;k++)L.push({e:q,x:q.l*(k+.5)/n,y:3.68,w:1.6,h:1.2,up:true,drawn:true})}
      }
    }
    for(const q of L){if(q.drawn)continue;stand(o,q.e);if(q.plank){door(o,q.x,.02,q.w,min(q.h,q.e.high-.45),0,pick(['#8a5a3c','#5a6a86','#f4efe4','#4f8f6a'],own()),near,{glass:false,frame:st.frame});continue}if(q.garage){garage(o,q.x,q.w,q.h,0,pick(['#fff6e6','#8a5a44','#5a6a86','#e8dcc4'],own()),near);continue}const z=q.up&&h.look===0?.045:0;pane(o,q.x,q.y,q.w,q.h,z,{near,lit:own()<.45,split:q.split,frame:st.frame,sill:q.sill!==false,vent:st.vent&&!q.back})}
    if(h.door){
      const {e:q,x,w,side,color:c}=h.door;stand(o,q);door(o,x,.06,w,min(2.12,q.high-.22),0,c,near,{frame:st.frame,side,glass:h.seed%3>0});
      // A canopy, the lamp and the bins that every Dutch home has.
      if(q.high>2.9&&st.canopy<.8)o.box(max(0,x-w/2-.45),min(q.l,x+w/2+side+.45),2.42,2.62,0,.95,WHITE,0,near?'flrtu':'ft');
      if(near){if(h.seed%2)for(let k=0;k<1+h.seed%3;k++){const u=x<q.l/2?x+w/2+side+.5+k*.62:x-w/2-.5-k*.62;if(u<.3||u>q.l-.3)break;bin(o,u,.42,['#3f8f4a','#57606e','#e58a2a'][k%3])}}
    }
    for(const q of hats(h))hat(o,h,q,near);
    for(const q of h.tops)if(q.kind==='chimney')chimney(o,q.x,q.z,h.nx,h.nz,h.top(q.x,q.z)-.7,max(q.h-.25,h.top(q.x,q.z)+.45),near,h.roof?'#a5604f':blend(color,'#5a3a30',.25));
  }
  function bin(o,x,z,c){o.box(x-.25,x+.25,-.05,.92,z-.26,z+.26,'#4d5563',0,'flr');o.box(x-.28,x+.28,.92,1.03,z-.3,z+.32,c,0,'flrt')}
  // Four corners in the world with one normal.
  function facetWall(o,P,n,color,kind,high){
    o.frame(0,0,0,0,1);o.room(4,6);const k=o.n,c=tone(color),l=hypot(P[1][0]-P[0][0],P[1][2]-P[0][2]),s=kind===K.tile?2.4:3.2,uv=[[0,0],[l/s,0],[l/s,(high||P[2][1]-P[1][1])/s],[0,(high||P[3][1]-P[0][1])/s]];
    P.forEach((p,i)=>o.point(...p,...n,c,kind,...uv[i]));o.tri(k,k+1,k+2);o.tri(k,k+2,k+3);
  }

  /* ---- Sheds ------------------------------------------------------------------------------------------------ */
  function shed(o,e,b,near){
    const E=sides(b),rnd=M.random(b.seed*3+1);rnd();const area=abs(surface(points(b.p,b.n))),brick=area>13&&rnd()<.6,color=brick?wallOf(b):pick(wood,rnd()),trim=rnd()<.5?'#6a5148':WHITE,H=b.H;
    if(near&&e)hull(e,b);for(const q of E){if(q.code===7)continue;wall(o,q,color,brick?K.brick:K.wood);if(q.free||q.rim||q.code===4)rim(o,q,trim,near,{up:.04,down:.16,out:.1})}
    if(b.roof)roofs(o,b,pick(['#77605f','#93796d','#5d6480'],rnd()));else sheet(o,points(b.p,b.n),H-.02,gravel[floor(rnd()*3)],0,5);
    // The door on the side where the path is.
    const best=E.filter(q=>q.l>1.1&&q.free&&q.high>1.9).map(q=>[M.path(q.x+q.dx*q.l/2+q.nx*.6,q.z+q.dz*q.l/2+q.nz*.6),q]).sort((a,b)=>a[0]-b[0])[0];if(!best)return;const q=best[1];stand(o,q);
    if(area>13&&q.l>2.6&&best[0]<9)garage(o,q.l/2,min(2.5,q.l-.5),min(2.05,H-.3),0,pick(['#fff6e6','#7b9ab8','#5d8f6d','#c9b08a'],rnd()),near);
    else door(o,q.l/2,.02,min(.9,q.l-.3),min(1.95,H-.3),0,pick(['#4f8f6a','#8a5a3c','#4c74ad','#f4efe4'],rnd()),near,{glass:rnd()<.3,frame:trim});
  }

  /* ---- Flats ------------------------------------------------------------------------------------------------- */
  function flat(o,e,b,near){
    const E=sides(b),n=max(1,round(b.H/2.86)),fh=b.H/n,rnd=M.random(b.wall*7+b.tint+3),tall=b.H>9;rnd();
    const color=tall?pick(['#efe0c4','#e6c9a4','#dba386'],(b.wall%3)/3):pick(['#e2ac88','#d58a70','#e8caa0'],(b.wall%3)/3),rail=pick(['#fff8ea','#7fb0d8','#f2c14e','#fff8ea'],((b.wall*3+b.tint)%8)/8),slab='#efe6d6';
    if(near&&e)hull(e,b);sheet(o,points(b.p,b.n),b.H-.02,gravel[b.seed%3],0,6);
    E.forEach((q,i)=>{
      if(q.code===7)return;wall(o,q,color);rim(o,q,WHITE,near,{up:.12,down:.34,out:.16});if(q.l<1.5||!q.free)return;stand(o,q);
      // Long walls have balconies, short ones windows.
      const terrace=q.l>4.2&&(tall?i%2===0:q.code!==1&&i%3===0),w=q.l;
      for(let k=0;k<n;k++){
        const y=k*fh;
        if(k&&near)o.panel(0,w,y-.06,y+.06,.02,blend(color,'#ffffff',.35));
        if(terrace&&k){
          const x0=.35,x1=w-.35;o.panel(x0,x1,y+.1,y+2.35,.03,'#a9dcf5',K.glass,'#4f86c6');for(let u=1,m=round((x1-x0)/1.5);u<m;u++)if(near||u%2===0)o.panel(x0+(x1-x0)*u/m-.05,x0+(x1-x0)*u/m+.05,y+.1,y+2.35,.045,WHITE);
          o.box(x0-.1,x1+.1,y-.1,y+.08,0,1.25,slab,0,near?'flrtu':'ft');o.box(x0-.1,x1+.1,y+.08,y+1.02,1.13,1.25,rail,0,near?'flrtb':'fb');if(near)o.box(x0-.13,x1+.13,y+1.02,y+1.1,1.08,1.3,WHITE,0,'flrt');
        }else{
          const m=max(1,round(w/3.1)),ww=min(1.9,w/m-.7);if(ww<.5)continue;
          if(!near&&tall&&m>1){o.panel(.35,w-.35,y+.95,y+2.3,.03,WHITE);o.panel(.5,w-.5,y+1.05,y+2.2,.05,'#a9dcf5',K.glass,'#4f86c6');continue}
          for(let u=0;u<m;u++)pane(o,w*(u+.5)/m,y+(k?.95:.9),ww,1.35,0,{near,lit:rnd()<.4,split:ww>1.3?1+u%3:0,sill:near});
        }
      }
    });
    // The entrance, on the side of the street.
    const q=E.filter(q=>q.l>2.4&&q.free).map(q=>[M.path(q.x+q.dx*q.l/2+q.nx,q.z+q.dz*q.l/2+q.nz),q]).sort((a,b)=>a[0]-b[0])[0]?.[1];
    if(q&&b.H>4){stand(o,q);const x=q.l/2;o.panel(x-1.25,x+1.25,-.05,2.6,.07,color,K.brick);door(o,x,.04,1.5,2.25,.08,'#3d5a80',near,{side:.5});o.box(x-1.6,x+1.9,2.62,2.86,0,1.7,WHITE,0,near?'flrtu':'ft')}
  }

  /* ---- The school, the shops and the sports hall ------------------------------------------------------------------ */
  // How high the lower roof beside a wall is, for the walls that stand on one.
  function lower(b){
    const E=sides(b);if(b.sunk)return E;b.sunk=true;for(const e of E)if(e.code===5||e.code===6){const x=e.x+e.dx*e.l/2+e.nx*.4,z=e.z+e.dz*e.l/2+e.nz*.4;for(const q of M.bodies)if(q!==b&&q.sort===b.sort&&abs(q.x-x)<60&&abs(q.z-z)<60&&M.within(q.p,q.n,x,z))e.lo=max(e.lo,q.H)}return E;
  }
  // The school as it really looks: grey-brown brick, dark windows with wooden slats, a flat roof with pale gravel and a copper box on top.
  const slats='#c8724a',copper='#c0694a';
  function dark(o,x,y,w,h,z,near,slat=0){
    const a=w/2;o.panel(x-a-.13,x+a+.13,y-.13,y+h+.13,z+.03,'#4a3a3c');o.panel(x-a,x+a,y,y+h,z+.05,'#8fc4e6',K.bright,'#3f6ea6');
    if(slat){const s0=slat<0?x-a:slat>1?x+a-w*.38:x-w*.19,s1=s0+w*.38;o.panel(s0,s1,y,y+h,z+.07,blend(slats,'#4a2260',.15),0,slats);if(near)for(let u=s0+.12;u<s1;u+=.24)o.panel(u-.035,u+.035,y,y+h,z+.082,'#8a4632')}
    if(near)o.quad([x-a+w*.1,y+h*.06,z+.058],[x-a+w*.22,y+h*.06,z+.058],[x-a+w*.34,y+h*.94,z+.058],[x-a+w*.22,y+h*.94,z+.058],[0,0,1],'#cdeefc',K.bright);
  }
  function school(o,e,b,near){
    const E=lower(b),color=['#e0d3c8','#d3c4b8'][b.H>5?0:1],up=b.H>5;if(near&&e)hull(e,b);
    sheet(o,points(b.p,b.n),b.H-.1,'#e9dfcc',0,6);
    for(const q of E){
      if(q.code===7)continue;wall(o,q,color,K.brick,{to:b.H});if(q.code===4&&!up)continue;rim(o,q,'#4d4550',near,{up:.16,down:.14,out:.12});if(q.l<3||q.lo>4.2)continue;stand(o,q);
      const rnd=M.random(q.i*37+b.seed);rnd();const n=max(1,round(q.l/4.4));
      for(let f=q.lo?1:0;f<(up?2:1);f++)for(let k=0;k<n;k++){
        const x=q.l*(k+.5)/n+(rnd()-.5)*.8,big=(k+f)%2===0,y=f*3.7+(big?.85:1.15);
        if(big)dark(o,x,y,min(3.0,q.l/n-.6),1.75,0,near,floor(rnd()*3)||2);else{dark(o,x-.55,y+(rnd()<.5?.3:0),1.1,.95,0,near);if(rnd()<.6)dark(o,x+1.0,y-.25,.8,.8,0,near)}
      }
    }
    if(up){
      // The corner above the entrance stands on the trunk of a tree. The doors are below it.
      const f=porch(b);if(f){
        stand(o,f.e);const x=f.e.l;o.box(x-.02,x+5.6,4.62,b.H,-4.7,0,color,K.brick,'frblu');o.box(x-.1,x+5.72,b.H,b.H+.16,-4.8,.12,'#4d4550',0,'frblt');o.panel(x+.02,x+5.6,4.62,4.8,.03,'#4d4550');
        if(f.back){stand(o,f.back);const u=2.3;if(near)o.panel(u-1.75,u+1.75,0,3.05,.012,INK);o.panel(u-1.68,u+1.68,0,2.98,.03,'#4d4550');for(const d of [-.82,.82])o.panel(u+d-.72,u+d+.72,.08,2.86,.05,'#8fc4e6',K.bright,'#3f6ea6');if(near)for(const d of [-.1,.1])o.box(u+d-.03,u+d+.03,.95,1.5,.05,.12,'#f4efe4',0,'flrt')}
      }
      // The raised box in the middle of the roof.
      const c=center(b),L=E.slice().sort((a,b)=>b.l-a.l)[0];o.frame(c[0],0,c[1],L.nx,L.nz);const y=b.H-.12,t=b.H+2.7;
      o.box(-6.2,6.2,y,t,-2.7,2.7,blend(copper,'#4a2260',.12),0,'fblr');o.box(-6.35,6.35,t,t+.16,-2.85,2.85,'#efe7dc',0,'fblrt');if(near)for(let u=-5.6;u<6;u+=1.4)for(const s of [1,-1])o.quad([s*(u-.03),y,s*2.72],[s*(u+.03),y,s*2.72],[s*(u+.03),t,s*2.72],[s*(u-.03),t,s*2.72],[0,0,s],'#9c4f38');
      for(let k=0;k<4;k++)o.box(-9.6+k*1.5,-8.3+k*1.5,y,y+.5,-1,1,'#a9b7c4',K.glass,'flrt');
    }
  }
  function center(b){let x=0,z=0,a=0;const P=points(b.p,b.n);for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length],c=p[0]*q[1]-q[0]*p[1];a+=c;x+=(p[0]+q[0])*c;z+=(p[1]+q[1])*c}return [x/(3*a),z/(3*a)]}
  // The long front of the school, and the wall with the doors in the corner behind it.
  function porch(b){
    if(b.porch!==undefined)return b.porch;const E=sides(b),e=E.find(q=>q.nz<-.8&&q.l>20);if(b.sort!=='school'||b.H<5||!e)return b.porch=null;
    const x=e.x+e.dx*e.l,z=e.z+e.dz*e.l;return b.porch={e,back:E.filter(q=>q!==e&&q.nz<-.8&&q.l>5&&hypot(q.x-x,q.z-z)<12)[0]||null};
  }
  // Where the names of buildings go: the middle of the board, the way it looks and how wide it is.
  function titles(sort){
    const out=[];for(const b of M.bodies)if(b.sort===sort){
      if(sort==='school'){const f=porch(b);if(f){const u=f.e.l+2.8;out.push({x:f.e.x+f.e.dx*u,z:f.e.z+f.e.dz*u,nx:f.e.nx,nz:f.e.nz,y:6.15,w:4.2})}}
      else if(b.H>5){const e=sides(b).filter(q=>q.l>10).sort((p,q)=>M.path(p.x+p.dx*p.l/2+p.nx*8,p.z+p.dz*p.l/2+p.nz*8,2)-M.path(q.x+q.dx*q.l/2+q.nx*8,q.z+q.dz*q.l/2+q.nz*8,2))[0];out.push({x:e.x+e.dx*e.l/2,z:e.z+e.dz*e.l/2,nx:e.nx,nz:e.nz,y:b.H-3.35,w:4.6})}
    }
    return out;
  }
  // The shops of a building, one after the other, on every side where people walk.
  function fronts(b){
    if(b.fronts)return b.fronts;const F=b.fronts=[],E=sides(b).filter(q=>q.free&&q.code!==5&&q.code!==6&&q.l>=4&&!(q.l<8&&M.path(q.x+q.dx*q.l/2+q.nx*5,q.z+q.dz*q.l/2+q.nz*5)>14)),big=b.area>300;
    for(const q of big?E:E.sort((p,q)=>q.l-p.l).slice(0,1)){const n=max(1,round(q.l/6.4)),w=q.l/n;for(let k=0;k<n;k++){const u=w*(k+.5);F.push({e:q,u,w,x:q.x+q.dx*u,z:q.z+q.dz*u,nx:q.nx,nz:q.nz,y:b.H+.34})}}
    return F;
  }
  const stalls=['#ff4f6d','#2c9cf0','#35b567','#ffb21f','#a467e6','#ff7f2a'];
  function shops(o,e,b,near){
    const E=sides(b),color='#d8b48c';if(near&&e)hull(e,b);sheet(o,points(b.p,b.n),b.H-.02,'#b9b3ad',0,6);let at=b.seed%6;
    for(const q of E){if(q.code===7)continue;wall(o,q,color);rim(o,q,b.area>300?'#d94a4a':WHITE,near,{up:.1,down:b.area>300?.62:.5,out:.3})}
    // Shop windows with an awning.
    for(const f of fronts(b)){
      const x=f.u,w=f.w,c=stalls[at++%6];stand(o,f.e);o.panel(x-w/2+.3,x+w/2-.3,.35,2.5,.03,'#4a4460');o.panel(x-w/2+.42,x+w/2-.42,.47,2.4,.05,'#bfe6fa',K.bright,'#5f97d2');
      for(let u=1;u<4;u++)o.panel(x-w/2+.3+(w-.6)*u/4-.05,x-w/2+.3+(w-.6)*u/4+.05,.35,2.5,.07,'#4a4460');
      const m=near?round((w-.5)/.62):4;for(let i=0;i<m;i++){const x0=x-w/2+.25+(w-.5)*i/m,x1=x-w/2+.25+(w-.5)*(i+1)/m,t=i%2?'#fff8ea':c;o.quad([x0,2.35,1.35],[x1,2.35,1.35],[x1,2.85,.1],[x0,2.85,.1],[0,.92,.38],blend(t,'#5a3a80',.08),0,null,t);o.panel(x0,x1,2.1,2.35,1.35,t);if(near)o.quad([x1,2.35,1.33],[x0,2.35,1.33],[x0,2.85,.08],[x1,2.85,.08],[0,-.92,-.3],blend(t,'#3a2a68',.45))}
    }
  }
  function hall(o,e,b,near){
    const E=sides(b),high=b.H>5,color=high?'#c79a78':'#caa283';if(near&&e)hull(e,b);sheet(o,points(b.p,b.n),b.H-.02,'#b9b3ad',0,6);
    for(const q of E){
      if(q.code===7)continue;wall(o,q,color);rim(o,q,WHITE,near,{up:.1,down:.3,out:.14});if(q.l<3||!q.free||!high&&q.lo)continue;stand(o,q);
      if(high){o.panel(.3,q.l-.3,b.H-2.7,b.H-.55,.03,WHITE);o.panel(.45,q.l-.45,b.H-2.55,b.H-.7,.05,'#d6f0fb',K.glass,'#9cc9ea');for(let u=1,m=round(q.l/1.6);u<m;u++)if(near||u%3===0)o.panel(q.l*u/m-.05,q.l*u/m+.05,b.H-2.7,b.H-.55,.07,WHITE)}
      else{const n=round(q.l/4);for(let k=0;k<n;k++)pane(o,q.l*(k+.5)/n,.95,2.4,1.35,0,{near,split:1,lit:k%2===0})}
    }
  }

  /* ---- Fences and hedges -------------------------------------------------------------------------------------------- */
  // Kinds: 0 a wooden fence, 1 a hedge, 2 a low hedge, 3 white pickets, 4 a brick wall. How high they are was measured.
  function tall(l){return l.tall??=(()=>{const [k,h]=l.h,q=h/10;return k===3?min(.95,max(.7,q)):k===2?min(1.15,max(.55,q)):k===4?max(.5,min(2.2,q||1)):min(2.05,max(k?1.2:q<1.1?.8:1.5,q))})()}
  function fence(o,l,near){
    const kind=l.h[0],{p,n}=l,rnd=M.random(1+abs(round(p[0]*31+p[1]*17)));rnd();const tint=rnd(),high=tall(l);
    if(kind===0||kind>2){
      const c=kind===4?'#cf9a7c':kind?tint<.75?WHITE:'#c79a6c':pick(wood,tint),low=blend(c,'#4a3050',.22),t=kind===4?.11:.035;
      for(let i=0;i+1<n;i++){
        const x=p[2*i],z=p[2*i+1],u=p[2*i+2]-x,v=p[2*i+3]-z,q=hypot(u,v);if(q<.1)continue;o.frame(x,0,z,-v/q,u/q);
        if(kind===3&&near){o.box(0,q,.25,.35,-.02,.02,c,0,'fbt');o.box(0,q,high-.24,high-.14,-.02,.02,c,0,'fbt');const m=max(2,round(q/.26));for(let k=0;k<=m;k++){const s=q*k/m;o.box(s-.055,s+.055,-.05,high,.02,.055,c,0,'fblrt')}continue}
        // Low ones along a street or a field: posts with two rails.
        if(kind===0&&high<1.15){const m=max(1,round(q/2));for(const y of [high*.45,high*.9])o.box(0,q,y-.05,y+.05,-.03,.03,c,0,near?'fbt':'ft');for(let k=0;k<=m;k++){const s=q*k/m;o.box(s-.07,s+.07,-.1,high+.06,-.07,.07,low,0,near?'fblrt':'fb')}continue}
        for(const s of [1,-1]){const a=s>0?0:q,b=s>0?q:0;o.quad([a,-.1,s*t],[b,-.1,s*t],[b,high,s*t],[a,high,s*t],[0,0,s],low,kind===4?K.brick:K.wood,null,c)}
        o.quad([-t,high,t+.04],[q+t,high,t+.04],[q+t,high,-t-.04],[-t,high,-t-.04],[0,1,0],blend(c,'#ffffff',.2));
        if(near&&!kind){const m=max(1,round(q/1.85));for(let k=0;k<=m;k++){const s=q*k/m;o.box(s-.06,s+.06,-.1,high+.09,-.06,.06,blend(c,'#5a3a40',.25),0,'fblrt')}}
      }
      return;
    }
    // Hedges are plump: broader halfway up than at the foot and on top.
    const wide=kind===1?.42:.3,c=pick(leaves,tint),low=blend(c,'#1f3f3a',.45),top=blend(c,'#e8ff9a',.18),step=near?1.4:5;
    const prof=near?[[.72,-.1,low],[1,high*.38,c],[.96,high*.78,c],[.62,high,top]]:[[.85,-.1,low],[1,high*.72,c],[.7,high,top]];
    o.frame(0,0,0,0,1);const ring=(x,z,nx,nz,k)=>{const q=1+(near?.10*sin(x*2.3+z*1.7):0),m=prof.length;o.room(2*m,0);const at=o.n;for(const s of [1,-1])for(let i=0;i<m;i++){const [w,y,t]=prof[i],v=[.95,.95,.72,.35][near?i:i+(i>0)],up=[-.1,.2,.68,.93][near?i:i+(i>0)];o.point(x+nx*w*wide*s*q,y*(y>0?1+(q-1)*.4:1),z+nz*w*wide*s*q,nx*s*v,up,nz*s*v,tone(t),K.leaf,k/1.6,(s>0?y-high-.5*wide:high-y+.5*wide)/1.6)}return at};
    const cap=(at,rev)=>{const m=prof.length;o.room(0,6*m);for(let i=0;i+1<m;i++){const a=at+i,b=at+i+1,c1=at+m+i,d=at+m+i+1;if(rev){o.tri(a,c1,d);o.tri(a,d,b)}else{o.tri(a,d,c1);o.tri(a,b,d)}}};
    let last=-1,dist=0;
    for(let i=0;i+1<n;i++){
      const x=p[2*i],z=p[2*i+1],u=p[2*i+2]-x,v=p[2*i+3]-z,q=hypot(u,v);if(q<.05)continue;const nx=-v/q,nz=u/q,m=max(1,round(q/step));last=-1;
      for(let k=0;k<=m;k++){
        const s=q*k/m,at=ring(x+u*s/q,z+v*s/q,nx,nz,dist+s),w=prof.length;if(k===0)cap(at,false);if(k===m)cap(at,true);
        if(last>=0){o.room(0,6*(2*w));for(let j=0;j+1<w;j++){o.tri(last+j,at+j,at+j+1);o.tri(last+j,at+j+1,last+j+1);o.tri(last+w+j,at+w+j+1,at+w+j);o.tri(last+w+j,last+w+j+1,at+w+j+1)}
          // The top.
          o.tri(last+w-1,at+w-1,at+2*w-1);o.tri(last+w-1,at+2*w-1,last+2*w-1)}
        last=at;
      }
      dist+=q;
    }
  }
  // Low bushes that fill a whole bed: they bulge along the edge and are leafy on top.
  const mound=s=>.3+.6*s.h[0]/10;
  function bushes(o,s,near){
    const P=s.P??=upright(points(s.p,s.n)),n=P.length,H=mound(s),rnd=M.random(1+abs(round(P[0][0]*17+P[0][1]*29)));rnd();const c=pick(leaves,rnd()),low=blend(c,'#1f3f3a',.45),top=blend(c,'#e8ff9a',.14);
    // Which way every corner moves when the edges move outwards.
    const N=s.N??=P.map((b,i)=>{const a=P[(i+n-1)%n],d=P[(i+1)%n];let ux=b[1]-a[1],uz=a[0]-b[0],vx=d[1]-b[1],vz=b[0]-d[0];const l=hypot(ux,uz)||1,m=hypot(vx,vz)||1;ux/=l;uz/=l;vx/=m;vz/=m;const x=ux+vx,z=uz+vz,q=x*x+z*z,k=q<.5?1:2/q;return [-x*k,-z*k]});
    const rows=near?[[-.02,-.1,low,-.1],[.15,H*.36,c,.2],[.06,H*.76,c,.62],[-.24,H,top,.92]]:[[0,-.1,low,-.1],[.12,H*.62,c,.35],[-.22,H,top,.9]],m=rows.length;
    o.frame(0,0,0,0,1);o.room(m*(n+1),6*(m-1)*n);const at=o.n;let dist=0;
    for(let i=0;i<=n;i++){const p=P[i%n],[nx,nz]=N[i%n],l=hypot(nx,nz)||1;if(i)dist+=hypot(p[0]-P[i-1][0],p[1]-P[i-1][1]);rows.forEach(([d,y,t,up],k)=>{const w=sqrt(max(0,1-up*up));o.point(p[0]+nx*d,y,p[1]+nz*d,nx/l*w,up,nz/l*w,tone(t),K.leaf,dist/1.6,(y+k*.2)/1.6)})}
    for(let i=0;i<n;i++)for(let k=0;k+1<m;k++){const a=at+i*m+k,b=a+m;o.tri(a,b,b+1);o.tri(a,b+1,a+1)}
    const T3=s.cut??=ears(P),t=tone(top);o.room(n,T3.length);const k=o.n;for(let i=0;i<n;i++)o.point(P[i][0]-.24*N[i][0],H,P[i][1]-.24*N[i][1],0,1,0,t,K.leaf,P[i][0]/1.7,P[i][1]/1.7);for(let i=0;i<T3.length;i+=3)o.tri(k+T3[i],k+T3[i+1],k+T3[i+2]);
  }

  /* ---- Streets --------------------------------------------------------------------------------------------------------- */
  // The light stones along a street. They stand up a little, so that a street does not look painted on the grass. From corner i0 to corner i1 of a line.
  function kerb(o,{l,i0,i1},near){
    const {p,n}=l,shut=hypot(p[0]-p[2*n-2],p[1]-p[2*n-1])<.1,m=shut?n-1:n,c=tone('#f3ece2'),d=tone('#cdc2b6'),y=near?Y.kerb:-.010,w=near?.075:.11;
    const N=l.N??=Array.from({length:m},(_,i)=>{const a=shut?(i+m-1)%m:max(0,i-1),b=shut?(i+1)%m:min(m-1,i+1);let ux=p[2*i]-p[2*a],uz=p[2*i+1]-p[2*a+1],vx=p[2*b]-p[2*i],vz=p[2*b+1]-p[2*i+1];const lu=hypot(ux,uz),lv=hypot(vx,vz);if(lu){ux/=lu;uz/=lu}if(lv){vx/=lv;vz/=lv}if(!lu){ux=vx;uz=vz}if(!lv){vx=ux;vz=uz}const x=-uz-vz,z=ux+vx,q=max(.7,x*x+z*z);return [x*2/q,z*2/q]});
    const rows=near?[[-1.25,-.055,d,-.8],[-1,y,c,-.3],[1,y,c,.3],[1.25,-.055,d,.8]]:[[-1,y,c,0],[1,y,c,0]],r=rows.length,k=i1-i0;o.frame(0,0,0,0,1);o.room(r*(k+1),6*k*(r-1));const at=o.n;
    for(let i=i0;i<=i1;i++){const j=i%m,[nx,nz]=N[j];for(const [s,h,t,b] of rows)o.point(p[2*j]+nx*s*w,h,p[2*j+1]+nz*s*w,nx*b,sqrt(max(0,1-b*b)),nz*b,t,0,0,0)}
    for(let i=0;i<k;i++)for(let j=0;j+1<r;j++){const a=at+i*r+j,b=a+r;o.tri(a,b,b+1);o.tri(a,b+1,a+1)}
  }
  // White lines in the middle of the broad streets, only on asphalt.
  const broad=w=>w.kind===0||w.kind===1&&w.half>3.2;let smooth=null;
  function black(x,z){
    if(!smooth){smooth=new M.Grid(20);for(const s of M.data.ground)if(s.h[0]>12){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<s.n;i++){x0=min(x0,s.p[2*i]);x1=max(x1,s.p[2*i]);z0=min(z0,s.p[2*i+1]);z1=max(z1,s.p[2*i+1])}smooth.add(x0,z0,x1,z1,s)}}
    let yes=false;for(const s of smooth.at(x,z))if(M.within(s.p,s.n,x,z)){if(s.h[0]===14)return false;yes=true}return yes;
  }
  function dashes(o,{w,i0,i1}){
    for(let i=i0;i<i1;i++){
      const x=w.p[2*i],z=w.p[2*i+1],u=w.p[2*i+2]-x,v=w.p[2*i+3]-z,l=hypot(u,v);if(l<.5)continue;const y=-.011;o.frame(x,0,z,u/l,v/l);
      for(let q=1;q<l-1;q+=6){const e=min(l,q+2.6);if([q,e].every(k=>black(x+u/l*k,z+v/l*k)))o.quad([.07,y,q],[-.07,y,q],[-.07,y,e],[.07,y,e],[0,1,0],WHITE)}
    }
  }
  // Blocks on a hump, along the two sides where the cars come from.
  function hump(o,s){
    const P=points(s.p,s.n);let best=0,u=1,v=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],l=hypot(b[0]-a[0],b[1]-a[1]);if(l>best){best=l;u=(b[0]-a[0])/l;v=(b[1]-a[1])/l}}
    let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(const [x,z] of P){const a=x*u+z*v,b=z*u-x*v;a0=min(a0,a);a1=max(a1,a);b0=min(b0,b);b1=max(b1,b)}if(b1-b0<1.2)return;
    for(const [e,d] of [[b0+.12,1],[b1-.12,-1]]){const n=max(2,round((a1-a0)/1.1));for(let k=0;k<n;k++){const a=a0+(a1-a0)*(k+.28)/n,c=a0+(a1-a0)*(k+.72)/n,x=(q,w)=>[q*u-w*v,-.0125,q*v+w*u],Q=[x(a,e),x(c,e),x((a+c)/2,e+d*min(1.1,(b1-b0)*.4))];if(!Q.every(q=>M.within(s.p,s.n,q[0],q[2])))continue;sheet(o,Q.map(q=>[q[0],q[2]]),-.0125,WHITE)}}
  }
  // The lines between two parking places.
  function bay(o,b){
    o.frame(b.x,0,b.z,b.nx,b.nz);const t=.045,y=Y.line,w=b.w,d=b.d;for(const s of [-1,1])o.quad([s*w-t,y,d],[s*w+t,y,d],[s*w+t,y,-d],[s*w-t,y,-d],[0,1,0],'#f6ecdf');
  }

  /* ---- Ponds --------------------------------------------------------------------------------------------------------------- */
  // Grassy banks that slope down to the water, and a strip of foam. The line has the water on its right.
  function banks(o,foam,l){
    const {p,n}=l,closed=hypot(p[0]-p[2*n-2],p[1]-p[2*n-1])<.1,m=closed?n-1:n,N=[];
    for(let i=0;i<m;i++){const a=closed?(i+m-1)%m:max(0,i-1),b=closed?(i+1)%m:min(m-1,i+1);let ux=p[2*b]-p[2*a],uz=p[2*b+1]-p[2*a+1];const q=hypot(ux,uz)||1;N.push([-uz/q,ux/q])}
    const c0=tone('#7cc152'),c1=tone('#5c8f4a'),c2=tone('#7a6a4a'),row=(d,y,c,up)=>{o.frame(0,0,0,0,1);o.room(m+1,6*m);const k=o.n;for(let i=0;i<=(closed?m:m-1);i++){const j=i%m,[nx,nz]=N[j];o.point(p[2*j]+nx*d,y,p[2*j+1]+nz*d,nx*up,sqrt(1-up*up),nz*up,c,K.grass,(p[2*j]+p[2*j+1])/5,(p[2*j]-p[2*j+1])/5+d/5)}return k};
    const A=row(-.25,Y.lawn+.004,c0,.1),B=row(.55,-.42,c1,.6),C=row(1.0,Y.water-.25,c2,.6),q=closed?m:m-1;for(const [a,b] of [[A,B],[B,C]])for(let i=0;i<q;i++){o.tri(a+i,a+i+1,b+i+1);o.tri(a+i,b+i+1,b+i)}
    if(foam){for(let i=0;i<q;i++){const j=(i+1)%m,P=(k,d)=>[p[2*k]+N[k][0]*d,p[2*k+1]+N[k][1]*d],k=foam.P.length/3;for(const [u,d,s] of [[i,.55,0],[j,.55,0],[j,2.6,2],[i,2.6,2]]){const [x,z]=P(u,d);foam.P.push(x,Y.water+.012,z);foam.S.push(s)}foam.I.push(k,k+1,k+2,k,k+2,k+3)}}
  }

  /* ---- The school yard ----------------------------------------------------------------------------------------------------------- */
  // Drawn after a photo from the air: a ball court, a round square with posts, a little theatre with steps, a hill with a slide and a wooden shelter.
  // Colour, pattern, size of the pattern and height of: sports ground, ball court, lines, bark, stones, edges, artificial grass, coloured tiles and beds.
  const paints=[['#a9abb9',0,3,-.0505],['#dcb692',0,3,-.0485],['#fffaf0',0,3,-.0470],['#b98d63',0,3,-.0500],['#ded5ca',K.slab,3,-.0495],['#c97a62',0,3,-.0475],['#6fc46c',0,3,-.0480],['#e8a06a',0,3,-.0480],['#7f9a4e',K.grass,5,-.0465]];
  const YARD={shelter:[[-226.9,-199.3],[-220.9,-201.9],[-218.3,-193.4],[-224.1,-191.4]],stage:[-233.3,-165.8],round:[-230.2,-178.6],hill:[-230.6,-190.6],pit:[-231.8,-175.8]};
  function disc(o,x,z,a,b,turn,y,color,kind=0,s=3,n=18){const c=cos(turn),d=sin(turn);sheet(o,Array.from({length:n},(_,i)=>{const t=-i/n*2*PI,u=cos(t)*a,v=sin(t)*b;return [x+u*c+v*d,z-u*d+v*c]}),y,color,kind,s)}
  function post(o,x,z,h,r=.11,c='#a8754c'){o.frame(x,0,z,0,1);o.box(-r,r,-.1,h,-r,r,c,K.wood,'fblrt')}
  function yard(o,near){
    const [rx,rz]=YARD.round,[sx,sz]=YARD.stage,[hx,hz]=YARD.hill,[px,pz]=YARD.pit;
    // Posts around the round square, and a sandpit with a brick edge.
    for(let k=0;k<15;k++){const a=k/15*2*PI;if(k%5!==2)post(o,rx+cos(a)*4.3,rz+sin(a)*4.3,.55+.5*((k*7)%5)/5)}
    disc(o,px,pz,1.75,1.75,0,-.028,'#c97a62');disc(o,px,pz,1.5,1.5,0,-.022,'#f3ddb8',0,3,24);
    // The little theatre: two rows of steps around a round floor.
    disc(o,sx,sz,1.2,1.2,0,-.028,'#7fb7d8');disc(o,sx,sz,.6,.6,0,-.024,'#ffd23f');
    for(const [r,h] of [[3.5,.4],[4.7,.8]])for(let k=0;k<9;k++){const a=PI*.86+k/9*PI*.96,b=a+PI*.96/9,m=(a+b)/2;o.frame(sx+cos(m)*r,0,sz+sin(m)*r,-cos(m),-sin(m));const w=r*sin((b-a)/2)+.04;o.box(-w,w,-.1,h,-1.1,0,'#c97a62',K.brick,'fblr');o.box(-w,w,h,h+.07,-1.1,.05,'#f3e6d2',0,'fblrt')}
    // A hill of earth with a slide.
    const n=16,c=tone('#8fc95c'),d=tone('#b98d63'),rows=[[4.2,-.06,d,.1],[3.2,.5,d,.6],[2.0,1.15,c,.75],[.9,1.42,c,.95]];o.frame(0,0,0,0,1);o.room(4*(n+1)+1,18*n+3*n);const at=o.n;
    for(let i=0;i<=n;i++){const a=i/n*2*PI;for(const [r,y,t,up] of rows)o.point(hx+cos(a)*r*1.05,y,hz+sin(a)*r*.9,cos(a)*sqrt(1-up*up),up,sin(a)*sqrt(1-up*up),t,K.grass,cos(a)*r/3,sin(a)*r/3)}
    const mid=o.point(hx,1.46,hz,0,1,0,c,K.grass,0,0);for(let i=0;i<n;i++){for(let k=0;k<3;k++){const a=at+i*4+k,b=a+4;o.tri(a,b+1,b);o.tri(a,a+1,b+1)}o.tri(at+i*4+3,mid,at+i*4+7)}
    o.frame(hx+1.2,0,hz+.7,.88,.48);const f=(x0,x1,z0,y0,z1,y1,c)=>o.quad([x0,y0,z0],[x1,y0,z0],[x1,y1,z1],[x0,y1,z1],[0,.9,.44],c);for(const [z0,y0,z1,y1] of [[3.1,.22,2.2,.34],[2.2,.34,0,1.62]]){f(-.34,.34,z0,y0,z1,y1,'#dfe6ee');for(const s of [-1,1])o.quad([s*.34,y0,z0],[s*.34,y1,z1],[s*.34,y1+.2,z1],[s*.34,y0+.2,z0],[-s,0,0],'#aab6c6'),o.quad([s*.36,y1,z1],[s*.36,y0,z0],[s*.36,y0+.2,z0],[s*.36,y1+.2,z1],[s,0,0],'#c3cdd9')}
    // The shelter: six posts and a roof of slats.
    const S=YARD.shelter,mixed=(u,v)=>{const a=[S[0][0]+(S[1][0]-S[0][0])*u,S[0][1]+(S[1][1]-S[0][1])*u],b=[S[3][0]+(S[2][0]-S[3][0])*u,S[3][1]+(S[2][1]-S[3][1])*u];return [a[0]+(b[0]-a[0])*v,a[1]+(b[1]-a[1])*v]};
    for(const u of [.04,.96])for(const v of [.04,.5,.96]){const [x,z]=mixed(u,v);post(o,x,z,2.75,.1,'#c79a6c')}
    const [ax,az]=mixed(0,0),[bx,bz]=mixed(0,1),l=hypot(bx-ax,bz-az),wide=hypot(S[1][0]-S[0][0],S[1][1]-S[0][1]);o.frame(ax,0,az,-(bz-az)/l,(bx-ax)/l);const side=((S[1][0]-ax)*-(bz-az)+(S[1][1]-az)*(bx-ax))/l>0?1:-1;
    for(const w of [.04,.96])o.box(-.2,l+.2,2.72,2.95,side*wide*w-.08,side*wide*w+.08,'#b4835a',K.wood,near?'fblrt':'fbt');const m=near?26:9;for(let k=0;k<m;k++){const x=l*(k+.5)/m;o.box(x-l/m*.3,x+l/m*.3,2.95,3.04,side>0?-.2:-wide-.2,side>0?wide+.2:.2,'#d8b083',0,near?'fblrt':'fblrt')}
  }

  /* ---- Squares of ground ------------------------------------------------------------------------------------------------------- */
  let squares=null;
  const lists=['bodies','ground','yards','beds','fences','paint','kerbs','ways','bays','far','lawn','shore'];
  const cell=(x,z)=>{const i=floor(x/TILE),j=floor(z/TILE),k=i+','+j;let t=squares.get(k);if(!t){squares.set(k,t={i,j,x:(i+.5)*TILE,z:(j+.5)*TILE});for(const l of lists)t[l]=[]}return t};
  const middle=p=>{let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<p.length;i+=2){x0=min(x0,p[i]);x1=max(x1,p[i]);z0=min(z0,p[i+1]);z1=max(z1,p[i+1])}return [(x0+x1)/2,(z0+z1)/2]};
  function pieces(){
    if(squares)return squares;squares=new Map();const D=M.data;
    for(const b of M.bodies)if(b.sort!=='aanbouw')cell(b.x,b.z).bodies.push(b);
    for(const k of ['ground','yards','beds','fences','paint','far','shore'])for(const s of D[k])cell(...middle(s.p))[k].push(s);
    for(const s of D.lawn){const t=cell((s.h[0]+.5)*TILE,(s.h[1]+.5)*TILE);t.wet=true;if(s.n>2)t.lawn.push(s)}
    for(const b of D.bays)cell(b.x,b.z).bays.push(b);
    // Long lines are cut into parts of about half a square.
    const cut=({p,n},give)=>{let i0=0,d=0;for(let i=1;i<n;i++){d+=hypot(p[2*i]-p[2*i-2],p[2*i+1]-p[2*i-1]);if(d>34||i===n-1){give(cell((p[2*i0]+p[2*i])/2,(p[2*i0+1]+p[2*i+1])/2),i0,i);i0=i;d=0}}};
    for(const w of M.ways)if(broad(w))cut(w,(t,i0,i1)=>t.ways.push({w,i0,i1}));for(const l of D.kerbs)cut(l,(t,i0,i1)=>t.kerbs.push({l,i0,i1}));
    // From low to high: the rough ground of a square is drawn first.
    for(const t of squares.values())t.ground.sort((a,b)=>a.h[0]-b.h[0]);
    // Ground everywhere, also where nothing stands.
    let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const t of squares.values()){x0=min(x0,t.i);x1=max(x1,t.i);z0=min(z0,t.j);z1=max(z1,t.j)}for(let i=x0;i<=x1;i++)for(let j=z0;j<=z1;j++)cell((i+.5)*TILE,(j+.5)*TILE);
    return squares;
  }
  // The way from the front door to the pavement, with tiles.
  function doorstep(o,h){
    const d=h.door;if(!d||h.walk<.3)return;const e=d.e,x=e.x+e.dx*d.x+e.nx*.05,z=e.z+e.dz*d.x+e.nz*.05,l=h.walk,w=.62;o.frame(x,0,z,e.nx,e.nz);
    o.quad([-w,Y.step,l],[w+d.side,Y.step,l],[w+d.side,Y.step,0],[-w,Y.step,0],[0,1,0],['#e2d8ca','#d8c4b4','#cfc9c6'][h.seed%3],K.slab,[0,0,.42,0,.42,l/3,0,l/3]);
  }
  // A terrace behind a home with a green garden.
  function terrace(o,h){
    for(const e of [h,...h.parts].flatMap(sides))if(e.back&&e.free&&!e.lo&&e.l>1.6){const d=2.2+h.seed%5*.35;o.frame(e.x,0,e.z,e.nx,e.nz);o.quad([.05,Y.step,d],[e.l-.05,Y.step,d],[e.l-.05,Y.step,0],[.05,Y.step,0],[0,1,0],['#dccfbe','#cdb3a2','#cfc9c6'][h.seed%3],h.seed%3===1?K.clinker:K.slab,[0,0,e.l/3,0,e.l/3,d/3,0,d/3])}
  }
  // What lies in the front gardens below the lawns: tiles, bricks, earth or gravel. Every home has its own.
  const beds=[['#d9cebf',K.slab,3],['#c4aa98',K.clinker,3],['#a98660',0,3],['#cfc8c2',K.slab,2.4],['#7fb552',K.grass,5],['#e3d8c4',0,3]],bed=h=>(h.seed*7919%97)%6;
  // One square, in steps, so that a slow device can spread the work. near: with all details. foam: where the water gets its white edge.
  function* build(t,near,foam=null){
    const o=new T.Mesh(near?26000:9000),e=near?new T.Mesh(2500):null,x0=t.i*TILE,z0=t.j*TILE;
    if(t.wet)for(const s of t.lawn)sheet(o,points(s.p,s.n),Y.lawn,GREEN,K.lawn,7,0,s);
    else{o.frame(0,0,0,0,1);o.quad([x0,Y.lawn,z0+TILE],[x0+TILE,Y.lawn,z0+TILE],[x0+TILE,Y.lawn,z0],[x0,Y.lawn,z0],[0,1,0],GREEN,K.lawn,[x0/7,(z0+TILE)/7,(x0+TILE)/7,(z0+TILE)/7,(x0+TILE)/7,z0/7,x0/7,z0/7])}
    for(const s of t.ground){const [c,k,w,y]=soils[s.h[0]];sheet(o,points(s.p,s.n),y,c,k,w,0,s);if(s.h[0]===14)hump(o,s)}
    yield;
    for(const s of t.yards){const [k,id]=s.h;if(k===3)terrace(o,M.houses[id]);if(k===1){const [c,p,w]=beds[bed(M.houses[id])];sheet(o,points(s.p,s.n),Y.front,c,p,w,0,s)}else if(k===3){const g=M.houses[id].seed%7<5;sheet(o,points(s.p,s.n),Y.front,g?'#90d662':'#86a653',K.grass,g?6:4,0,s)}else sheet(o,points(s.p,s.n),Y.grass,k?'#8bd15c':'#90d662',K.grass,6,0,s)}
    for(const s of t.paint){const [c,k,w,y]=paints[s.h[0]];sheet(o,points(s.p,s.n),y,c,k,w,0,s)}
    for(const p of t.ways)dashes(o,p);for(const p of t.kerbs)kerb(o,p,near);for(const b of t.bays)bay(o,b);for(const l of t.shore)banks(o,near?null:foam,l);yield;
    let n=0;for(const s of t.beds){bushes(o,s,near);if(near&&++n%8===0)yield}
    for(const l of t.fences){fence(o,l,near);if(near&&++n%12===0)yield}
    for(const b of t.bodies){
      if(b.sort==='huis'){plan(b);house(o,e,b,near);doorstep(o,b)}else if(b.sort==='schuur')shed(o,e,b,near);else if(b.sort==='flat')flat(o,e,b,near);else if(b.sort==='school')school(o,e,b,near);else if(b.sort==='winkel')shops(o,e,b,near);else hall(o,e,b,near);
      if(near||++n%6===0)yield;
    }
    for(const s of t.far)distant(o,s);
    if(t.i===floor(YARD.round[0]/TILE)&&t.j===floor(YARD.round[1]/TILE))yard(o,near);
    return {mesh:o.done(),edge:e&&e.n?e.done():null};
  }
  // Buildings outside the neighbourhood are only seen from far away.
  function distant(o,s){
    const H=s.h[0]/100,steep=s.h[1],P=upright(points(s.p,s.n)),n=P.length,seed=abs(round(P[0][0]*7+P[0][1]*13)),c=pick(['#d9b48c','#b9705a','#cfae92','#c98f6c'],seed%31/31),eave=steep&&H>4?H*.62:H;
    const b={p:new Float32Array(P.flat()),n,code:new Uint8Array(n).fill(3),top:()=>eave,H:eave,roof:null};for(const e of sides(b)){wall(o,e,c);if(e.l>3&&H>2.8){stand(o,e);for(let k=0,m=max(1,round(eave/2.9));k<m;k++)o.panel(.6,e.l-.6,k*2.9+1,min(eave-.3,k*2.9+2.3),.04,'#a9dcf5',K.glass,'#4f86c6')}}
    if(eave===H){sheet(o,P,H,'#b9b3ad',0,6);return}
    const Q=shift(b,()=>min(2.6,sqrt(abs(surface(P)))*.3)),roof=pick(tiles.slice(0,6),seed%13/13),E=b.E;if(Q.some(q=>!M.within(b.p,n,...q))){sheet(o,P,eave,roof,K.tile,2.4);return}
    E.forEach((e,i)=>{const j=(i+1)%E.length;facetWall(o,[[e.x,eave,e.z],[E[j].x,eave,E[j].z],[Q[j][0],H,Q[j][1]],[Q[i][0],H,Q[i][1]]],[e.nx*.6,.8,e.nz*.6],roof,K.tile,3)});sheet(o,Q,H,roof,K.tile,2.4);
  }
  return {K,Y,TILE,pieces,build,plan,flames,hats,tall,bed,YARD,fronts,titles,sides,ears,surface,points,clip,sheet,pane,door,wallOf,center};
})();
if(typeof module!=='undefined')module.exports=WeezenhofTown;
