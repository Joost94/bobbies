'use strict';
// Fietsen: everything that is drawn on the track: backgrounds, ground, water, things and the three riders.
const BikeView=(()=>{
  const {at,above,index,height,lim,ease,wrap,BODY}=BikeRide;
  const version=(document.currentScript?.src||'').split('?')[1]||'',suffix=version?'?'+version:'';
  const A={},B={},C={};
  const TINT='rgba(38,14,58,.4)';

  // ---- pictures ----------------------------------------------------------------------------------------------------
  const sheets={};
  function load(name){
    const s=sheets[name]||(sheets[name]={});
    return s.wait||(s.wait=Promise.all([['sheet',''],['far','-ver'],['mid','-midden']].map(async([key,end])=>{
      const i=new Image();i.src='assets/fiets/'+name+end+'.webp'+suffix;await i.decode();s[key]=i;
    })).then(()=>{
      s.tab=BikeArt.worlds[name];
      const [x,y,w,h]=s.tab.soil,tile=document.createElement('canvas');tile.width=w;tile.height=h;
      tile.getContext('2d').drawImage(s.sheet,x,y,w,h,0,0,w,h);s.tile=tile;s.unit=s.tab.soil[6]/w;s.ready=true;return s;
    }).catch(e=>{delete sheets[name];throw e}));
  }
  function drop(name){delete sheets[name]}
  // The far leg is the same drawing in the shade.
  let shade=null;
  function dark(){
    if(shade)return shade;
    const i=art.fietsers;shade=document.createElement('canvas');shade.width=i.width>>1;shade.height=i.height>>1;
    const c=shade.getContext('2d');c.drawImage(i,0,0,shade.width,shade.height);c.globalCompositeOperation='source-atop';c.fillStyle=TINT;c.fillRect(0,0,shade.width,shade.height);return shade;
  }
  // A drawing with its foot on x,y.
  function put(c,s,name,x,y,k=1,rot=0,flip=1){
    let q=s?.tab[name],i=s?.sheet;
    if(!q){q=BikeArt.things[name];i=art.fietsspullen}
    if(!q||!i)return;
    c.save();c.translate(x,y);if(rot)c.rotate(rot);if(k!==1||flip!==1)c.scale(k*flip,k);
    c.drawImage(i,q[0],q[1],q[2],q[3],-q[4],-q[5],q[6],q[7]);c.restore();
  }

  // ---- the riders --------------------------------------------------------------------------------------------------
  const size=[.86,.92,1.08];
  // (0,0) is the ground between the wheels. o: crank and wheel in radians, t the clock, wing 0..1 during the second jump,
  // help for the little extra wheels, cheer, squash, v the speed and air.
  function rider(c,who,o={}){
    const T=BikeArt.riders,img=art.fietsers,t=o.t||0,v=lim((o.v||0)/500,0,1.5),sq=o.squash||0,wing=o.wing||0;
    const raw=(q,x,y,rot,i,f)=>{
      if(x||y||rot){c.save();c.translate(x,y);if(rot)c.rotate(rot);c.drawImage(i,q[0]*f,q[1]*f,q[2]*f,q[3]*f,q[4],q[5],q[6],q[7]);c.restore()}
      else c.drawImage(i,q[0]*f,q[1]*f,q[2]*f,q[3]*f,q[4],q[5],q[6],q[7]);
    };
    const part=(n,x=0,y=0,rot=0)=>raw(T[n],x,y,rot,img,1);
    const back=(n,x=0,y=0,rot=0)=>raw(T[n],x,y,rot,dark(),.5);
    const about=(n,px,py,rot,x=0,y=0)=>{c.save();c.translate(px+x,py+y);c.rotate(rot);c.translate(-px,-py);part(n);c.restore()};
    // Hair, coat tails and a dinosaur tail wave: left of root the drawing is cut in slices.
    const wave=(n,root,amp,speed,x=0,y=0,rot=0,px=0,py=0,wide=60)=>{
      const [sx,sy,sw,sh,rx,ry,rw,rh]=T[n],f=sw/rw,from=lim(root,rx,rx+rw);
      c.save();c.translate(px+x,py+y);if(rot)c.rotate(rot);c.translate(-px,-py);
      if(from<rx+rw)c.drawImage(img,sx+(from-rx)*f,sy,sw-(from-rx)*f,sh,from,ry,rx+rw-from,rh);
      for(let u=from;u>rx+.01;u-=4){
        const a=Math.max(rx,u-4),d=root-(a+u)/2,dy=amp*Math.pow(d/wide,1.35)*Math.sin(t*speed+d*.085);
        c.drawImage(img,sx+(a-rx)*f,sy,(u-a)*f+.6,sh,a,ry+dy,u-a+.3,rh);
      }
      c.restore();
    };
    const leg=((Math.round((o.crank||0)/TAU*16)%16)+16)%16,far=(leg+8)%16,turn=(o.wheel||0);
    const bob=Math.sin((o.crank||0)*2)*.7*(o.air?0:1)+sq*4.5,nod=(o.nod||0)+Math.sin(t*2.1)*.012,blow=1.6+v*2.6+(o.air?1.8:0);
    c.save();c.scale(size[who]*(1+sq*.05),size[who]*(1-sq*.07));
    if(who===0){
      if(wing)wings('a.wing',-26,-128);
      wave('a.head',-24,blow*1.9,9,0,bob,nod,-3,-143);
      back('a.leg'+far,3,-2);part('a.wheel',-58,-33,turn);part('a.wheel',58,-33,turn);
      part('a.far',0,bob);part('a.bike');part('a.bars');part('a.fist',0,bob*.4);part('a.leg'+leg);
      wave('a.body',-30,blow,8,0,bob,0,0,0,45);
      if(o.help){part('a.stay',-50,-9.5);part('a.side',-50,-9.5,turn*3.4)}
      if(o.cheer)about('a.near',-17,-138,-1.15+Math.sin(t*11)*.3,0,bob);else part('a.near',0,bob*.7);
    }else if(who===1){
      part('r.head',0,0,0);
      back('r.small',-42,-23,turn*1.6);back('r.leg'+far,5,-2);back('r.fork2',5,-1);part('r.wheel',48,-33,turn);
      part('r.far',0,bob);
      if(wing)wings('r.wing',-44,-96);
      wave('r.dino',-62,2.2+v*2+(o.air?3:0),7);part('r.small',-52,-21,turn*1.6);part('r.haunch');part('r.fork');part('r.saddle');
      part('r.bars');part('r.fist',0,bob*.4);part('r.leg'+leg);part('r.body',0,bob);
      if(o.cheer)about('r.near',-13,-105,-1.2+Math.sin(t*11)*.3,0,bob);else part('r.near',0,bob*.7);
    }else{
      // The board turns over under the dog in the second jump. A hind paw pushes off now and then.
      const flip=wing?ease(Math.min(1,wing*1.15)):0,push=o.air?-.12:o.push?Math.sin(t*9)*.42:0,hop=wing?-9*Math.sin(Math.PI*Math.min(1,wing)):0;
      c.save();if(flip&&flip<1){c.translate(0,-22+10*Math.sin(Math.PI*flip));c.scale(1,Math.cos(TAU*flip)||.02);c.translate(0,22)}
      for(const x of [-42,42])part('b.wheel',x+7,-13,turn*2.7);part('b.board');for(const x of [-42,42])part('b.wheel',x,-12,turn*2.7);c.restore();
      c.translate(0,hop+bob);
      about('b.tail',-54,-80,Math.sin(t*(o.cheer?19:11))*.2);back('b.hind',8.8,-2.7);back('b.front2');part('b.body');about('b.hind',-38,-66,push);
      if(o.cheer)about('b.front',20,-62,-.9+Math.sin(t*12)*.25);else part('b.front');
      wave('b.head',14,wing?17*Math.sin(Math.PI*wing):1.2+blow*.6,wing?24:8,0,Math.sin(t*3)*.6,nod*1.6-(o.air?.05:0),25,-89,34);
    }
    c.restore();
    function wings(n,x,y){
      const open=Math.sin(Math.PI*Math.min(1,wing)),flap=Math.sin(t*26)*.5;
      c.save();c.translate(x,y);
      c.save();c.translate(7,-2);c.rotate(.35+flap*.8);c.scale(open*.92,open*.92);raw(T[n],0,0,0,dark(),.5);c.restore();
      c.rotate(-.05-flap);c.scale(open*1.12,open*1.12);part(n);c.restore();
    }
  }

  // ---- the track ---------------------------------------------------------------------------------------------------
  // Lays a strip along a path from s0 to s1 in short straight bits. foot is the riding line in the strip.
  function along(c,s,name,p,s0,s1,off=0,k=1){
    const q=s.tab[name]||s.tab.deck,[sx,sy,sw,sh,,foot,w,h]=q,f=sw/w;let u=s0;
    while(u<s1-.05){
      at(p,u,A);let l=8;
      while(l<150&&u+l<s1){at(p,u+l+8,B);if(Math.abs(B.a-A.a)>.045)break;l+=8}
      const o=(((u+off)/k)%w+w)%w,e=Math.min(l,(w-o)*k,s1-u);at(p,u+e,B);
      const dx=B.x-A.x,dy=B.y-A.y,d=Math.hypot(dx,dy);
      if(d>.01){c.save();c.transform(dx/d,dy/d,-dy/d,dx/d,A.x,A.y);c.drawImage(s.sheet,sx+o*f,sy,Math.max(.5,e/k*f),sh,-.25,-foot*k,d+.9,h*k);c.restore()}
      u+=e;
    }
  }
  // The edge of the ground below a loop or a free track, straight from where the track leaves it to where it comes back.
  function level(c,s,p,i,j){
    const [sx,sy,sw,sh,,foot,w,h]=s.tab.strip,f=sw/w,x=p.X[i],y=p.Y[i],dx=p.X[j]-x,dy=p.Y[j]-y,d=Math.hypot(dx,dy);
    c.save();c.transform(dx/d,dy/d,-dy/d,dx/d,x+p.ox,y+p.oy);
    for(let u=0,o=i*p.h%w;u<d;o=0){const e=Math.min(w-o,d-u);c.drawImage(s.sheet,sx+o*f,sy,e*f,sh,u-.25,-foot,e+.9,h);u+=e}
    c.restore();
  }
  // Grass that hangs over the edge of the ground.
  function lip(c,s,name,p,side){
    const q=s.tab[name],[sx,sy,sw,sh,,foot,w,h]=q,f=sw/w,R=15;at(p,side<0?0:p.len,A);
    const x=A.x,y=A.y;
    for(let i=0;i<8;i++){
      const a=(i+.5)/8*1.42,l=R*1.42/8+(i===7?16:0);
      c.save();c.translate(x-side*R*1.0,y+R);c.scale(side,1);c.rotate(a);c.translate(0,-R);
      c.drawImage(s.sheet,sx+(40+i*4)*f,sy,l*f+1,sh*.62,-l/2,-foot,l+1.2,h*.62);c.restore();
    }
  }
  function ground(c,s,p,x0,x1,bottom){
    const look=s.look;
    // The earth under a path, from the first to the last point in view.
    let i=0,j=p.n-1;while(i<j-2&&p.X[i+2]<x0&&!p.L[i])i+=2;while(j>i+2&&p.X[j-2]>x1&&!p.L[j])j-=2;
    const ox=p.ox,oy=p.oy,left=p.X[i]+ox,right=p.X[j]+ox;
    c.beginPath();c.moveTo(left,bottom);
    if(i===0&&!p.prev){c.lineTo(left+3,p.Y[0]+oy+34);c.quadraticCurveTo(left,p.Y[0]+oy+3,left+12,p.Y[0]+oy+2)}else c.lineTo(left,p.Y[i]+oy+2);
    for(let k=i+1;k<=j;k+=2){if(!p.L[k])c.lineTo(p.X[k]+ox,p.Y[k]+oy+2)}
    if(j===p.n-1&&!p.next){c.lineTo(right-12,p.Y[j]+oy+2);c.quadraticCurveTo(right,p.Y[j]+oy+3,right-3,p.Y[j]+oy+34)}else c.lineTo(right,p.Y[j]+oy+2);
    c.lineTo(right,bottom);c.closePath();
    if(!s.pattern){s.pattern=c.createPattern(s.tile,'repeat');s.pattern.setTransform(new DOMMatrix([s.unit,0,0,s.unit,0,0]))}
    c.fillStyle=s.pattern;c.fill();
    // Shade under the grass, softer further down.
    c.save();c.clip();c.beginPath();let on=false;
    for(let k=Math.max(0,i-6);k<=Math.min(p.n-1,j+6);k+=2){if(p.L[k])continue;on?c.lineTo(p.X[k]+ox,p.Y[k]+oy):c.moveTo(p.X[k]+ox,p.Y[k]+oy);on=true}
    c.strokeStyle=look.shade||'rgba(48,18,66,.056)';c.lineJoin='round';for(let w=72;w<232;w+=14)c.lineWidth=w,c.stroke();
    c.fillStyle=s.deep;c.fillRect(left-1,s.dusk,right-left+2,bottom-s.dusk);c.restore();
    c.strokeStyle=s.ink||'#3a2010';c.lineWidth=3.2;c.beginPath();
    if(i===0&&!p.prev){c.moveTo(left+2,p.Y[0]+oy+22);c.lineTo(left+1,bottom)}
    if(j===p.n-1&&!p.next){c.moveTo(right-2,p.Y[j]+oy+22);c.lineTo(right-1,bottom)}
    c.stroke();
  }
  const liquids={
    water:['#eafdff','#6fd8fb','#2a9fe6','#1158ae'],zee:['#f4ffff','#5fe0e6','#1fa7cf','#0d5c9e'],modder:['#d9a877','#a86f42','#7d4a28','#4d2a16'],
    choco:['#e9b98a','#a8663a','#7a4324','#4a2614'],ijswater:['#ffffff','#b4ecff','#5fb6ea','#2a6cb4'],limonade:['#fff7b8','#ffe04a','#ffb52b','#e8861a'],
    tover:['#ffe6ff','#d88bff','#8f4fe0','#4a238f'],zand:['#fff3c8','#f2d68e','#dcb566','#b98a3e'],siroop:['#ffe9b0','#ffc24a','#e88a1e','#a8541a'],lava:['#fff3a0','#ffb52e','#f2621c','#a8280f']
  };
  // A pit full of foam cubes or balls. They bob up where the rider falls in.
  const pit={schuim:['#4fb8ee','#ffb52e','#ff7aa8','#8fd45a','#b98af0'],ballen:['#f0555a','#ffd23f','#4fb8ee','#6fc65a','#ff8fc0']};
  const heaps={};
  function lump(c,kind,n,x,y,d){
    c.fillStyle=pit[kind][n%5];
    if(kind==='schuim'){c.save();c.translate(x,y);c.rotate((n%11-5)*.13);c.beginPath();c.roundRect(-23,-23,46,46,8);c.fill();c.stroke();c.fillStyle='#ffffff55';c.fillRect(-16,-17,28,6);c.fillStyle='#2a104022';c.fillRect(-21,8,42,13);c.restore()}
    else{c.beginPath();c.arc(x,y,d*.56,0,TAU);c.fill();c.stroke();c.fillStyle='#ffffff99';c.beginPath();c.ellipse(x-7,y-8,6,4,-.6,0,TAU);c.fill()}
  }
  // Ten by ten of them make a picture that repeats, so a deep pit costs no more than a shallow one.
  function heapTile(kind){
    if(heaps[kind])return heaps[kind];
    const d=kind==='schuim'?46:40,W=10*d,H=Math.round(10*d*.78),k=document.createElement('canvas'),x=k.getContext('2d');k.width=W;k.height=H;
    x.fillStyle='#3a2450';x.fillRect(0,0,W,H);x.lineWidth=2.6;x.strokeStyle='#3a2450';
    for(let j=11;j>=-1;j--)for(let i=-1;i<=10;i++){
      const a=(i+10)%10,b=(j+10)%10,n=(a*37+b*71)%97;lump(x,kind,n,(i+(b%2)*.5+.5)*d+(n%7-3)*1.6,j*d*.78+(n%5-2)*3,d);
    }
    return heaps[kind]={k,W,H,d};
  }
  function heap(c,q,x0,x1,bottom,front){
    const a=Math.max(x0,q.x0),b=Math.min(x1,q.x1),tile=heapTile(q.kind),d=tile.d;
    c.save();c.beginPath();c.rect(q.x0,q.y-80,q.x1-q.x0,bottom-q.y+80);c.clip();c.lineWidth=2.6;c.strokeStyle='#3a2450';
    if(!front){
      const y0=q.y+4;
      for(let y=y0;y<bottom;y+=tile.H)for(let x=q.x0+Math.floor((a-q.x0)/tile.W)*tile.W;x<b;x+=tile.W)c.drawImage(tile.k,x,y);
      const g=c.createLinearGradient(0,q.y+60,0,q.y+520);g.addColorStop(0,'#2a104000');g.addColorStop(1,'#2a1040aa');c.fillStyle=g;c.fillRect(a,q.y+60,b-a,Math.max(0,bottom-q.y-60));
    }
    // The upper row is loose, so that the surface is bumpy.
    for(let i=Math.floor((a-q.x0)/d)-1;q.x0+i*d<b+d;i++){const n=((i*37+(front?13:0))%97+97)%97;lump(c,q.kind,n,q.x0+(i+.5)*d+(n%7-3)*1.6,q.y+(front?16:4)+(n%5-2)*3,d)}
    c.restore();
  }
  function wet(c,q,t,x0,x1,bottom,front){
    if(pit[q.kind])return q.x1>x0&&q.x0<x1&&heap(c,q,x0,x1,bottom,front);
    const l=liquids[q.kind];if(!l)return;
    const a=Math.max(x0,q.x0-(front?0:26)),b=Math.min(x1,q.x1+(front?0:26));if(a>=b)return;
    const top=x=>q.y+Math.sin(x*.021+t*(front?2.3:1.7))*3.4+Math.sin(x*.047-t*2.6+(front?2:0))*2.1+(front?7:0);
    c.beginPath();c.moveTo(a,bottom);for(let x=a;x<b;x+=11)c.lineTo(x,top(x));c.lineTo(b,top(b));c.lineTo(b,bottom);c.closePath();
    const g=c.createLinearGradient(0,q.y,0,q.y+300);
    g.addColorStop(0,l[1]);g.addColorStop(.25,l[2]);g.addColorStop(1,l[3]);
    c.save();if(front)c.globalAlpha=.52;c.fillStyle=g;c.fill();c.restore();
    c.beginPath();for(let x=a;x<b;x+=11)x===a?c.moveTo(x,top(x)):c.lineTo(x,top(x));c.lineTo(b,top(b));
    c.lineWidth=front?3:5;c.lineCap='round';c.strokeStyle=l[0];c.stroke();
    if(!front){
      c.save();c.globalAlpha=.5;c.lineWidth=3;c.beginPath();
      for(let x=Math.ceil(a/74)*74;x<b-40;x+=74){const y=q.y+34+(x*13%5)*22,d=Math.sin(t*1.3+x)*9;c.moveTo(x+d,y);c.quadraticCurveTo(x+16+d,y-6,x+34+d,y)}
      c.stroke();c.restore();
    }
  }
  function post(c,s,x,y0,y1,w=13){
    if(y1-y0<6)return;
    const [a,b,l]=s.look.post||['#c49255','#8a5a30','#4a2c14'],g=c.createLinearGradient(x-w/2,0,x+w/2,0);
    g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.strokeStyle=l;c.lineWidth=2.4;c.beginPath();c.rect(x-w/2,y0,w,y1-y0);c.fill();c.stroke();
  }

  // What a seesaw rests on: two legs with bars in between and a big bolt.
  function trestle(c,s,x,y,bottom){
    const [a,b,l]=s.look.post||['#c49255','#8a5a30','#4a2c14'],e=Math.min(bottom,y+900),wide=u=>10+(u-y)*.2;
    c.save();c.lineCap='round';
    const bar=(x0,y0,x1,y1,w)=>{c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.strokeStyle=l;c.lineWidth=w+5;c.stroke();c.strokeStyle=b;c.lineWidth=w;c.stroke();c.translate(-w*.18,0);c.strokeStyle=a;c.lineWidth=w*.42;c.stroke();c.translate(w*.18,0)};
    for(let u=y+92;u<e;u+=118)bar(x-wide(u),u,x+wide(u),u,9);
    bar(x,y,x-wide(e),e,17);bar(x,y,x+wide(e),e,17);
    c.lineWidth=4;c.strokeStyle='#5a1420';c.fillStyle='#e8564a';c.beginPath();c.arc(x,y+2,21,0,TAU);c.fill();c.stroke();c.fillStyle='#ffd23f';c.beginPath();c.arc(x,y+2,9,0,TAU);c.fill();c.stroke();c.restore();
  }

  // ---- a track with its trees and flowers ----------------------------------------------------------------------------
  // Plants and trees get their places from the number of the level, so a level always looks the same.
  function dress(t,s,look){
    let n=(t.level+5)*48271%2147483647;const rnd=()=>(n=n*48271%2147483647)/2147483647,out=[];
    const busy=t.things.filter(q=>['start','finish','cannon','door','door2','spring','prop','sign','hub'].includes(q.type)).map(q=>[q.x,q.type==='start'||q.type==='finish'?230:q.type==='sign'?70:150]);
    for(const l of t.loops||[])busy.push([l.x,l.ribbon?0:l.r+90]);
    const big=[];
    for(const p of t.paths){
      if(p.skin!=='soil'||p.moves)continue;
      for(const d of look.decor||[]){
        let x=p.x0+40+rnd()*d.every*.7;
        while(x<p.x1-40){
          const u=index(p,x),k=d.size[0]+rnd()*(d.size[1]-d.size[0]);
          if(u>=0&&Math.abs(Math.tan(p.A[Math.round(u)]))<(d.steep||.45)&&!busy.some(([b,w])=>Math.abs(b-x)<w+(d.wide||0))&&x-p.x0>(d.wide||30)&&p.x1-x>(d.wide||30)&&!(d.wide>=100&&big.some(b=>Math.abs(b-x)<d.wide*2.6))&&(d.wide>=100?big.push(x):1))
            out.push({name:d.name,x,y:height(p,Math.min(u,p.n-1.01))+(d.sink??7),k,flip:d.turn===false||rnd()<.5?1:-1,back:d.back||0,sway:d.sway||0,phase:rnd()*6});
          x+=d.every*(.55+rnd()*.9);
        }
      }
    }
    out.sort((a,b)=>b.back-a.back||a.x-b.x);return out;
  }

  // ---- one picture ---------------------------------------------------------------------------------------------------
  // S: track, ride, world, look, camera {x,y,z}, time, plants, bits
  // On the map there is no ground in front of it, so there the field goes on to the bottom edge ('open').
  function backdrop(c,s,cam,w,h,t,open){
    const look=s.look,fs=h/(look.farHigh||860),W=2400*fs,line=cam.line;
    // far away
    const drop=lim((cam.base-0)*-.035,-h*.07,h*.07);
    let y=lim(line-h*(look.lift||.085)-(look.horizon||575)*fs+drop,h-1000*fs,0),x=-((cam.x*.1*fs)%W);if(x>0)x-=W;
    for(;x<w;x+=W)c.drawImage(s.far,x,y,W+1,1000*fs);
    look.sky?.(c,w,h,t,cam);
    const ms=h/(look.midHigh||880),M=2400*ms,high=M*s.mid.height/s.mid.width;y=line-h*(look.midLift||.035)-(look.midLine||330)*ms+drop*2.2;x=-((cam.x*cam.z*.34)%M);if(x>0)x-=M;
    for(;x<w;x+=M){
      c.drawImage(s.mid,x,y,M+1,high);
      if(y+high<h){c.fillStyle=look.floor||'#6fae4a';c.fillRect(x,y+high-1,M+1,h-y-high+2)}
      // The lowest strip of the field, turned upside down each time, so that no seam shows.
      for(let i=0,k=s.mid.height*.2,H=high*.2,v=y+high;open&&v<h;i++,v+=H){c.save();c.translate(x,i%2?v-1:v+H-1);if(!(i%2))c.scale(1,-1);c.drawImage(s.mid,0,s.mid.height-k,s.mid.width,k,0,0,M+1,H+1);c.restore()}
      for(const q of look.turning||[])put(c,s,q.name,x+q.x*ms,y+q.y*ms,q.k*ms,t*q.speed);
    }
    // Mist in the depth, so that the track stands out.
    if(look.haze){c.fillStyle=look.haze;c.fillRect(0,0,w,h)}
    const g=c.createLinearGradient(0,line-h*.35,0,h);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(1,look.mist||'rgba(225,244,255,.36)');c.fillStyle=g;c.fillRect(0,0,w,h);
  }
  function draw(c,S,w,h){
    const {track:t,ride:r,s,cam,time}=S,look=s.look,z=cam.z;
    backdrop(c,s,cam,w,h,time);
    const x0=cam.x-20,x1=cam.x+w/z+20,top=cam.y-20,bottom=cam.y+h/z+20;
    c.save();c.scale(z,z);c.translate(-cam.x,-cam.y);
    s.dusk=cam.y+h/z*.7;s.deep=c.createLinearGradient(0,s.dusk,0,bottom);s.deep.addColorStop(0,'rgba(48,18,66,0)');s.deep.addColorStop(1,look.deep||'rgba(48,18,66,.5)');
    const seen=q=>q.x>x0-300&&q.x<x1+300;
    for(const q of S.plants)if(seen(q)){put(c,s,q.name,q.x,q.y,q.k,q.sway?Math.sin(time*1.4+q.phase)*q.sway:0,q.flip)}
    for(const q of t.pools)wet(c,q,time,x0,x1,bottom,false);
    // What holds things up.
    for(const p of t.paths){
      if(p.x1+p.ox<x0-60||p.x0+p.ox>x1+60||p.gone)continue;
      if(p.skin==='soil'||p.skin==='geen')continue;
      if(p.moves==='seesaw'){
        trestle(c,s,p.px,p.py+8,bottom);continue;
      }
      if(p.moves)continue;
      for(let q=p.high?26:70;q<p.len-(p.high?10:40);q+=p.high?Math.max(90,(p.len-52)/Math.max(1,Math.round((p.len-52)/210))):170){
        at(p,q,A);if(A.loop)continue;let y=bottom;   // a loop stands on two posts of its own
        if(p.high)for(const g of t.paths){if(g===p||g.high||g.skin!=='soil'||g.moves)continue;const k=above(g,A.x);if(k!==null&&k>A.y+10)y=Math.min(y,k+8)}
        post(c,s,A.x,A.y+14,y);
      }
    }
    for(const p of t.rails||[])if(p.x1>x0&&p.x0<x1){for(let q=60;q<p.len-30;q+=150){at(p,q,A);post(c,s,A.x,A.y+14,bottom)}along(c,s,p.skin,p,Math.max(0,x0-p.x0-40),Math.min(p.len,x1-p.x0+40))}
    for(const l of t.loops||[])if(l.x>x0-400&&l.x<x1+400&&!l.ribbon){post(c,s,l.x+l.shift*.25+l.r+13,l.y-l.r,bottom,16);post(c,s,l.x+l.shift*.75-l.r-13,l.y-l.r,bottom,16)}
    for(const p of t.paths)if(p.skin==='soil'&&!p.gone&&p.x1+p.ox>x0&&p.x0+p.ox<x1)ground(c,s,p,x0,x1,bottom);
    for(const q of t.things)if(q.type==='hub'&&seen(q))hub(c,s,q,time);
    // The strips themselves: grass on the ground, boards on a bridge or a loop.
    for(const p of t.paths){
      if(p.gone||p.x1+p.ox<x0-40||p.x0+p.ox>x1+40)continue;
      if(p.skin==='geen')continue;
      const soil=p.skin==='soil',name=soil?'strip':s.tab[p.skin]?p.skin:'deck';
      if(p.moves==='trip')vehicle(c,s,p,time,false);
      if(p.sprite&&s.tab[p.sprite]){const q=s.tab[p.sprite];put(c,s,p.sprite,(p.x0+p.x1)/2+p.ox,p.py+p.oy,p.len/(q[6]*.93),Math.sin(time*1.7+p.phase)*.012);continue}
      if(p.moves==='trip'&&s.tab[p.trip.kind]&&p.trip.bare!==false)continue;
      let a=0,b=p.len;
      if(!p.moves){while(a<b&&at(p,a+160,A).x<x0-60&&!A.loop)a+=160;while(b>a&&at(p,b-160,A).x>x1+60&&!A.loop)b-=160}
      let u=a;
      while(u<b){
        // Loops lie in between and have boards of their own.
        const i=Math.min(p.n-1,Math.ceil(u/p.h)),kind=p.L[i];let j=i;while(j<p.n-1&&p.L[j]===kind&&j*p.h<b)j++;
        const e=Math.min(b,j>=p.n-1?p.len:j*p.h);
        const l=kind&&t.loops.find(l=>l.id===kind);
        // Its foot does not stick out below the grass.
        if(l&&soil){c.save();c.beginPath();c.rect(x0-60,top-500,x1-x0+120,l.y+14-top+500);c.clip()}
        along(c,s,kind?l?.skin||'deck':name,p,u,Math.max(e,u+.1),0);
        if(l&&soil)c.restore();
        if(e<=u)break;u=e;
      }
      // The grass runs on in front of the foot of a loop, so the loop comes up out of it.
      if(soil)for(const l of t.loops||[])if(l.path===p&&l.x<x1+200&&l.x>x0-1800){
        const u=l.i0*p.h,e=l.i1*p.h,q=t.loops.some(o=>o.path===p&&o.i1===l.i0-1),z=t.loops.some(o=>o.path===p&&o.i0===l.i1+1);
        // q and z: another loop comes right before or after this one.
        if(!q)along(c,s,name,p,Math.max(0,u-170),u);level(c,s,p,Math.max(0,l.i0-1),Math.min(p.n-1,l.i1+1));if(!z)along(c,s,name,p,e,Math.min(p.len,e+170));
      }
      if(soil&&!p.prev)lip(c,s,'strip',p,-1);if(soil&&!p.next)lip(c,s,'strip',p,1);
    }
    for(const q of t.things)if(seen(q))thing(c,S,q,time,false);
    if(t.chase?.on&&!t.chase.gone)ball(c,s,t.chase);
    if(S.bits)bits(c,S.bits,false);
    S.behind?.(c);
    hero(c,S);
    // The part of a loop that the rider has already been through lies in front.
    const p=r.path;
    if(p)for(const l of t.loops||[]){
      if(l.ribbon||Math.abs(l.x-r.x)>l.r+330)continue;
      if(p===l.path&&r.s>(l.i0+l.i1)/2*p.h&&r.x<l.x+l.r+260)along(c,s,l.skin,p,l.i0*p.h+(p.skin==='soil'?120:2),(l.i0+(l.i1-l.i0)*.42)*p.h);
    }
    for(const q of t.things)if(seen(q))thing(c,S,q,time,true);
    for(const p of t.paths)if(p.moves==='trip'&&!p.gone&&p.x1+p.ox>x0&&p.x0+p.ox<x1)vehicle(c,s,p,time,true);
    for(const q of t.pools)wet(c,q,time,x0,x1,bottom,true);
    if(S.bits)bits(c,S.bits,true);
    S.before?.(c);
    c.restore();
  }
  function ball(c,s,q){
    at(q.path,q.s,A);const x=A.x+Math.sin(A.a)*q.r,y=A.y-Math.cos(A.a)*q.r;
    c.save();c.globalAlpha=.3;c.fillStyle='#1c0f33';c.beginPath();c.ellipse(A.x,A.y+4,q.r*.8,11,A.a,0,TAU);c.fill();c.restore();
    put(c,s,q.kind,x,y,q.r/100,q.turn);
    const g=c.createRadialGradient(x-q.r*.36,y-q.r*.42,q.r*.2,x-q.r*.1,y-q.r*.12,q.r*1.12);g.addColorStop(0,'#ffffff55');g.addColorStop(.4,'#ffffff00');g.addColorStop(.62,'#1c0f3300');g.addColorStop(1,'#1c0f3388');
    c.fillStyle=g;c.beginPath();c.arc(x,y,q.r*.985,0,TAU);c.fill();
  }
  function hub(c,s,q,t){
    c.save();c.translate(q.x,q.y);c.lineWidth=9;c.strokeStyle='#8a4a20';
    c.strokeStyle='#5a2a14';c.lineWidth=15;c.beginPath();c.moveTo(0,0);c.lineTo(-90,2000);c.moveTo(0,0);c.lineTo(90,2000);c.stroke();c.strokeStyle='#e07a3a';c.lineWidth=9;c.stroke();
    c.rotate(t*TAU/q.T);
    for(const [col,w] of [['#5a1a3a',14],['#ff6aa8',8]]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(0,0,q.r,0,TAU);for(let i=0;i<q.n;i++){const a=i/q.n*TAU;c.moveTo(0,0);c.lineTo(Math.cos(a)*q.r,Math.sin(a)*q.r)}c.stroke()}
    c.beginPath();c.arc(0,0,26,0,TAU);c.fillStyle='#ffd23f';c.fill();c.lineWidth=4;c.strokeStyle='#6a3a08';c.stroke();c.restore();
  }
  function vehicle(c,s,p,t,front){
    const kind=p.trip.kind,x=(p.x0+p.x1)/2+p.ox,y=p.py+p.oy;
    if(front){if(s.tab[kind+'2'])put(c,s,kind+'2',x,y);return}
    for(const d of s.look.ropes?.[kind]||[]){c.strokeStyle=s.look.ropes.color||'#4a4456';c.lineWidth=5;c.beginPath();c.moveTo(x+d,y-s.tab[kind][5]+3);c.lineTo(x+d,y-2200);c.stroke()}
    if(s.tab[kind])put(c,s,kind,x,y);
    else if(p.trip.dx<40){
      // A lift: two ropes.
      c.strokeStyle='#5a4a30';c.lineWidth=4;c.beginPath();for(const d of [-1,1]){c.moveTo(x+d*(p.len/2-22),y+8);c.lineTo(x+d*(p.len/2-22),y-1600)}c.stroke();
    }
  }
  function thing(c,S,q,t,front){
    const {s,ride:r}=S,hit=r.off.get(q.id),since=hit===undefined?-1:r.time-hit;
    if(front){
      if(q.type==='finish'||q.type==='start')half(c,q.type,q.x,q.y+2,1);
      if(q.type==='cannon')cannon(c,q,r,t);
      if(q.type==='prop'&&s.tab[q.kind+'2']&&q.front!==false)put(c,s,q.kind+'2',q.x,q.y+5,q.k||1,q.a||0,q.flip||1);
      if(q.type==='door'||q.type==='door2')half(c,s.tab[q.kind]?q.kind:'finish',q.x,q.y+3,1,s);
      return;
    }
    switch(q.type){
      case 'balloon':if(since<0){put(c,s,'ballon'+q.id%7,q.x,q.y+Math.sin(t*2+q.x*.01)*4,1.02,Math.sin(t*1.7+q.id)*.06)}break;
      case 'star':if(since<0){
        const k=1.14+Math.sin(t*3)*.03,y=q.y+Math.sin(t*2.2+q.id)*6;c.save();c.translate(q.x,y);
        const g=c.createRadialGradient(0,0,30,0,0,104);g.addColorStop(0,'#fffef0f0');g.addColorStop(.42,'#fffbd0a0');g.addColorStop(1,'#fff6a800');c.fillStyle=g;c.fillRect(-106,-106,212,212);
        c.rotate(t*.5);c.globalAlpha=.55+Math.sin(t*4)*.12;c.fillStyle='#fffce0';for(let i=0;i<8;i++){c.rotate(TAU/8);c.beginPath();c.moveTo(-7,-44);c.lineTo(0,i%2?-92:-76);c.lineTo(7,-44);c.fill()}c.restore();
        put(c,s,'ster',q.x,y,k,Math.sin(t*1.8+q.id)*.12);
      }break;
      case 'finish':case 'start':half(c,q.type,q.x,q.y+2,0);break;
      case 'sign':put(c,s,q.kind==='snel'?'bordsnel':'bordspring',q.x,q.y+6,.98,Math.sin(t*3+q.id)*.02);break;
      case 'spring':{const k=since>=0&&since<.7?1+Math.sin(since*26)*.3*Math.exp(-since*5):1;c.save();c.translate(q.x,q.y+3);c.scale(1,k);put(c,s,s.tab[q.kind||'veer']?q.kind||'veer':'trampoline',0,0);c.restore();break}
      case 'boost':{
        const p=q.path;c.save();c.lineJoin='round';
        at(p,q.s,A);c.translate(A.x,A.y);c.rotate(A.a);
        c.beginPath();c.moveTo(-92,3);c.lineTo(-74,-17);c.lineTo(74,-17);c.lineTo(92,3);c.closePath();c.fillStyle='#4a2a8a';c.strokeStyle='#22104a';c.lineWidth=4;c.fill();c.stroke();
        for(let i=0;i<4;i++){
          const on=Math.floor(t*9)%4===i,x=-60+i*36;
          c.beginPath();c.moveTo(x-10,-1);c.lineTo(x+4,-8);c.lineTo(x-6,-15);c.lineTo(x+10,-15);c.lineTo(x+26,-8);c.lineTo(x+8,-1);c.closePath();c.fillStyle=on?'#fffbb0':'#ffb52e';c.fill();
        }
        c.globalAlpha=.5+.2*Math.sin(t*9);const g=c.createLinearGradient(0,-70,0,-10);g.addColorStop(0,'#ffd23f00');g.addColorStop(1,'#ffd23f');c.fillStyle=g;c.beginPath();c.moveTo(-74,-17);c.lineTo(-60,-74);c.lineTo(88,-74);c.lineTo(74,-17);c.closePath();c.fill();
        c.restore();break;
      }
      case 'bump':{const w=since>=0&&since<.8?Math.sin(since*30)*.22*Math.exp(-since*4):0;put(c,s,q.kind,q.x,q.y+5,q.k||1,w);break}
      case 'crash':if(since<0)put(c,s,q.kind,q.x,q.y+5,q.k||1);break;
      case 'prop':put(c,s,q.kind,q.x,q.y+5,q.k||1,q.a||0,q.flip||1);break;
      case 'walker':{const near=lim(1-Math.abs(r.x-q.x)/420,0,1);put(c,s,q.kind,q.x,q.y+4-Math.abs(Math.sin(t*(3+near*6)+q.id))*(4+near*34),q.k||1,Math.sin(t*3+q.id)*.03,q.flip||1);break}
      case 'cannon':put(c,s,'onderstel',q.x,q.y+4,1.25);break;
      case 'door':case 'door2':half(c,s.tab[q.kind]?q.kind:'finish',q.x,q.y+3,0,s);break;
      case 'wind':draught(c,s,q,t);break;
      case 'zone':
        if(q.kind==='ice'){if(s.tab.ijs)along(c,s,'ijs',q.path,q.s,q.s+q.len)}
        else if(q.pool!==null){
          const l=liquids[q.pool||s.look.mud||'modder'],path=(up,k)=>{c.beginPath();for(let d=6;d<=q.len-6;d+=12){at(q.path,q.s+d,A);const e=Math.min(1,d/40,(q.len-d)/40);d===6?c.moveTo(A.x,A.y+6):c.lineTo(A.x,A.y+4-up*e+Math.sin(d*.07+t*1.6)*k*e)}};
          c.save();c.lineCap=c.lineJoin='round';path(0,2);c.lineWidth=24;c.strokeStyle=l[3];c.stroke();c.lineWidth=19;c.strokeStyle=l[2];c.stroke();path(5,2.4);c.lineWidth=6;c.strokeStyle=l[1];c.stroke();path(8,2.4);c.lineWidth=2.6;c.strokeStyle=l[0];c.setLineDash([26,34]);c.stroke();c.restore();
        }break;
    }
  }
  // A wind that blows upwards: with leaves in the wood, as steam from the ground, or full of stars.
  function draught(c,s,q,t){
    const kind=s.look.wind||'wind',w=q.len,h=q.h,mid=q.x+w/2;
    c.save();c.lineCap='round';
    const g=c.createLinearGradient(0,q.y,0,q.y-h);const tint=kind==='ster'?'255,214,255':'255,255,255';
    g.addColorStop(0,'rgba('+tint+',.17)');g.addColorStop(.7,'rgba('+tint+',.08)');g.addColorStop(1,'rgba('+tint+',0)');c.fillStyle=g;
    for(let i=0;i<4;i++){const e=i*Math.min(26,w*.07);c.beginPath();c.moveTo(q.x+14+e,q.y+4);c.quadraticCurveTo(q.x+8+e,q.y-h*.5,q.x-22+e,q.y-h);c.lineTo(q.x+w+22-e,q.y-h);c.quadraticCurveTo(q.x+w-8-e,q.y-h*.5,q.x+w-14-e,q.y+4);c.fill()}
    if(kind==='stoom')for(let i=0,n=Math.max(1,Math.round(w/170));i<n;i++){
      const x=q.x+w*(i+.5)/n;c.fillStyle='#8a5a30';c.strokeStyle='#3a2210';c.lineWidth=3.4;c.beginPath();c.moveTo(x-62,q.y+8);c.quadraticCurveTo(x-40,q.y-20,x-27,q.y-24);c.lineTo(x+27,q.y-24);c.quadraticCurveTo(x+40,q.y-20,x+62,q.y+8);c.closePath();c.fill();c.stroke();
      c.fillStyle='#4a2a16';c.beginPath();c.ellipse(x,q.y-24,27,7,0,0,TAU);c.fill();c.stroke();
    }
    const n=Math.round(lim(w*h/(kind==='stoom'?6400:3900),10,46));
    for(let i=0;i<n;i++){
      const u=(t*(kind==='stoom'?.62:.5)+i*.618)%1,x=q.x+w*(.06+.88*((i*.377+.08)%1))+Math.sin(t*2.2+i*1.7)*(8+18*u),y=q.y-10-h*u;
      if(kind==='stoom'){c.globalAlpha=.62*Math.sin(Math.PI*Math.min(1,u*1.05+.05));c.fillStyle='#fff';c.beginPath();c.arc(mid+(x-mid)*(.35+.65*u),y,15+30*u,0,TAU);c.fill()}
      else if(kind==='blad'){
        c.globalAlpha=Math.min(1,3*Math.sin(Math.PI*u));c.save();c.translate(x,y);c.rotate(t*3+i*2);c.scale(1.3,1.3*(.6+.4*Math.sin(t*5+i)));c.fillStyle=['#e8562a','#ffb52e','#c23a1e','#ffd84a','#a8c43a'][i%5];c.strokeStyle='#5a2210';c.lineWidth=2.2;
        c.beginPath();c.moveTo(-17,0);c.quadraticCurveTo(-4,-14,17,0);c.quadraticCurveTo(-4,14,-17,0);c.fill();c.stroke();c.beginPath();c.moveTo(-25,0);c.lineTo(9,0);c.stroke();c.restore();
      }else if(kind==='ster')sparkle(c,x,y,(12+(i%4)*5)*(.6+.4*Math.sin(t*6+i))*Math.min(1,4*Math.sin(Math.PI*u)),['#fff3a0','#ffffff','#ffb8f0','#a8f0ff'][i%4]);
    }
    if(kind!=='stoom'){c.globalAlpha=.8;c.strokeStyle='#fff';c.lineWidth=4.5;for(let i=0;i<3;i++){const k=(t*.9+i/3)%1,a=w*(.16+.3*k);c.globalAlpha=.85*(1-k);c.beginPath();c.ellipse(mid,q.y-6-k*46,a,a*.13,0,t*7+i,t*7+i+4.4);c.stroke()}}
    if(kind!=='stoom')for(let i=0,m=Math.round(lim(w/45,4,9));i<m;i++){
      const u=(t*.75+i*.37)%1,x=q.x+w*((i*.37+.1)%1),y=q.y-h*u;c.globalAlpha=.7*Math.sin(Math.PI*u);c.strokeStyle='#fff';c.lineWidth=5;
      c.beginPath();c.moveTo(x,y+70);c.bezierCurveTo(x-22,y+40,x+22,y+20,x,y-20);c.stroke();
    }
    c.restore();
  }
  // A gate in two halves: the rider goes through the middle.
  function half(c,name,x,y,right,s){
    let q=s?.tab[name],i=s?.sheet;if(!q){q=BikeArt.things[name];i=art.fietsspullen}
    const w=q[2]/2;c.drawImage(i,q[0]+(right?w:0),q[1],w,q[3],x-q[4]+(right?q[6]/2:0),y-q[5],q[6]/2+(right?0:.4),q[7]);
  }
  function cannon(c,q,r,t){
    const on=r.barrel===q&&(r.state==='barrel'||r.time-(r.gun||0)<.5),up=r.state==='barrel'&&r.barrel===q?ease(r.after/.8):on?1:0,kick=on&&r.state!=='barrel'?Math.max(0,1-(r.time-r.gun)*3)*22:0;
    const a=-.12-up*.72,shake=r.state==='barrel'&&r.barrel===q?Math.sin(t*60)*1.6*up:0;
    put(c,null,'loop',q.x-Math.cos(a)*kick+shake,q.y-84-Math.sin(a)*kick,1.45,a);
    put(c,null,'onderstel',q.x,q.y+22,1.25);
  }
  function hero(c,S){
    const {ride:r,time}=S;
    if(r.state==='barrel')return;
    // A soft shadow on whatever lies under the rider.
    const fx=r.path?r.x:r.cx,feet=r.path?r.y:r.cy+BODY;let y=null;
    for(const p of S.track.paths){if(p.gone||fx<p.x0+p.ox||fx>p.x1+p.ox)continue;const h=above(p,fx);if(h!==null&&h>feet-24&&(y===null||h<y)){y=h;at(p,index(p,fx-p.ox)*p.h,A)}}
    if(y!==null&&!r.loop){const d=lim((y-feet)/420,0,1);c.save();c.translate(fx,y+3);c.rotate(wrap(A.a||0));c.globalAlpha=.34*(1-d*.75);c.fillStyle='#1c0f33';c.beginPath();c.ellipse(0,0,78*(1-d*.35),8,0,0,TAU);c.fill();c.restore()}
    const up=r.path?0:lim(r.vy/-700,-1,1);
    c.save();
    if(r.path){c.translate(r.x+r.lx,r.y+r.ly);c.rotate(r.a+r.tilt+(r.state==='tumble'?0:0));if(r.turn){c.translate(0,-BODY);c.rotate(r.turn);c.translate(0,BODY)}}
    else{c.translate(r.cx,r.cy);c.rotate(r.a+r.turn);c.translate(0,BODY)}
    const wing=r.burst&&r.time-r.burst<.72?(r.time-r.burst)/.72:0;
    if(r.state==='tumble'){const u=Math.min(1,r.after*5);c.translate(0,-BODY*.62);c.rotate((r.after<.85?1:1-ease((r.after-.85)*4))*u*1.35);c.translate(0,BODY*.62)}
    rider(c,S.who,{crank:r.crank,wheel:r.wheel/38,t:time,v:r.path?r.v:r.vx,air:!r.path,wing,help:r.help,squash:r.squash,cheer:r.done||S.cheer,push:r.path&&(r.v<300||S.axis>0)&&!r.done&&r.v>20,nod:-up*.07});
    c.restore();
    if(r.state==='carry'){const u=r.move.t/r.move.T,k=1.18*Math.min(1,u*7);put(c,null,'bel',r.cx,r.cy-8,k*(1+Math.sin(time*7)*.015),Math.sin(time*2)*.1)}
    if(r.state==='tumble')for(let i=0;i<4;i++){const a=time*5+i*TAU/4;sparkle(c,r.x+Math.cos(a)*62,r.y-150+Math.sin(a)*17,14,'#ffe45a')}
  }
  function bits(c,list,front){
    c.save();
    for(const b of list){
      if(!!b.front!==front)continue;
      c.globalAlpha=lim(b.life/(b.fade||.35),0,1)*(b.alpha||1);
      if(b.kind==='puff'){c.fillStyle=b.color;c.beginPath();c.arc(b.x,b.y,b.r*(1.6-.6*b.life/b.max),0,TAU);c.fill()}
      else if(b.kind==='drop'){c.fillStyle=b.color;c.beginPath();c.ellipse(b.x,b.y,b.r*.7,b.r,Math.atan2(b.vy,b.vx)-Math.PI/2,0,TAU);c.fill()}
      else if(b.kind==='slip'){c.save();c.translate(b.x,b.y);c.rotate(b.rot+b.life*b.spin);c.scale(1,Math.cos(b.life*b.spin*1.3));c.fillStyle=b.color;c.fillRect(-b.r,-b.r*.6,b.r*2,b.r*1.2);c.restore()}
      else if(b.kind==='bit'){c.save();c.translate(b.x,b.y);c.rotate(b.rot+b.life*b.spin);c.fillStyle=b.color;c.strokeStyle='#3a2010';c.lineWidth=2;c.beginPath();c.rect(-b.r,-b.r*.62,b.r*2,b.r*1.24);c.fill();c.stroke();c.restore()}
      else if(b.kind==='line'){c.strokeStyle=b.color;c.lineWidth=b.r;c.lineCap='round';c.beginPath();c.moveTo(b.x,b.y);c.lineTo(b.x-b.len,b.y-(b.up||0));c.stroke()}
      else if(b.kind==='text')label(c,b.text,b.x,b.y,b.r,b.color);
      else sparkle(c,b.x,b.y,b.r,b.color);
    }
    c.restore();
  }
  return {load,drop,sheets,rider,draw,dress,put,along,backdrop,size,liquids};
})();
