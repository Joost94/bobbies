'use strict';
// Fietsen: the track and the ride. No drawing and no sound in here, so the tests can ride without a browser.
// x runs to the right and y down, in units: a rider is about 175 high and the wheels stand 100 apart.
const BikeRide=(()=>{
  const TURN=Math.PI*2,HALF=50,BODY=76;
  const G=1650,JUMP=715,SECOND=640,CRUISE=320,PEDAL=490,SLOW=125,FAST=950;
  const lim=(v,a,b)=>v<a?a:v>b?b:v;
  const ease=u=>{u=lim(u,0,1);return u*u*(3-2*u)};
  const wrap=a=>a-TURN*Math.round(a/TURN);

  // ---- a path: points at equal distances, so that every place on it is found at once ------------------------------
  function makePath(raw,o={}){
    let total=0;
    for(let i=1;i<raw.length;i++)total+=Math.hypot(raw[i][0]-raw[i-1][0],raw[i][1]-raw[i-1][1]);
    const n=Math.max(3,Math.round(total/8)+1),h=total/(n-1);
    const X=new Float32Array(n),Y=new Float32Array(n),A=new Float32Array(n),K=new Float32Array(n),L=new Uint8Array(n);
    for(let i=0,j=1,done=0;i<n;i++){
      const want=Math.min(i*h,total-1e-4);
      let d=Math.hypot(raw[j][0]-raw[j-1][0],raw[j][1]-raw[j-1][1]);
      while(done+d<want&&j<raw.length-1){done+=d;j++;d=Math.hypot(raw[j][0]-raw[j-1][0],raw[j][1]-raw[j-1][1])}
      const f=d?(want-done)/d:0;
      X[i]=raw[j-1][0]+(raw[j][0]-raw[j-1][0])*f;Y[i]=raw[j-1][1]+(raw[j][1]-raw[j-1][1])*f;L[i]=raw[j][2]||0;
    }
    for(let i=0,old=0;i<n;i++){
      const a=Math.max(0,i-1),b=Math.min(n-1,i+1);
      old=A[i]=old+wrap(Math.atan2(Y[b]-Y[a],X[b]-X[a])-old);
    }
    for(let i=0;i<n;i++){const a=Math.max(0,i-2),b=Math.min(n-1,i+2);K[i]=(A[b]-A[a])/((b-a)*h)}
    // Stretches a wheel can land on: not too steep and not inside a loop.
    const runs=[];let from=-1;
    for(let i=0;i<=n;i++){
      const good=i<n&&!L[i]&&Math.cos(A[i])>.2;
      if(good&&from<0)from=i;
      if(!good&&from>=0){if(i-from>2)runs.push([from,i-1]);from=-1}
    }
    let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
    for(let i=0;i<n;i++){x0=Math.min(x0,X[i]);x1=Math.max(x1,X[i]);y0=Math.min(y0,Y[i]);y1=Math.max(y1,Y[i])}
    return Object.assign({n,h,X,Y,A,K,L,runs,len:total,x0,x1,y0,y1,skin:'soil',ox:0,oy:0,oa:0,px:(x0+x1)/2,py:(y0+y1)/2,vx:0,vy:0},o);
  }
  // The place at s along a path. Before the start and past the end the line goes straight on, or into its neighbour.
  function at(p,s,o){
    while(s>p.len&&p.next){s-=p.len;p=p.next}
    while(s<0&&p.prev){p=p.prev;s+=p.len}
    const c=lim(s,0,p.len),u=c/p.h,i=Math.min(u|0,p.n-2),f=u-i,over=s-c;
    let a=p.A[i]+(p.A[i+1]-p.A[i])*f,x=p.X[i]+(p.X[i+1]-p.X[i])*f,y=p.Y[i]+(p.Y[i+1]-p.Y[i])*f;
    if(over){x+=Math.cos(a)*over;y+=Math.sin(a)*over}
    if(p.moves){
      const q=Math.cos(p.oa),w=Math.sin(p.oa),dx=x-p.px,dy=y-p.py;
      x=p.px+p.ox+dx*q-dy*w;y=p.py+p.oy+dx*w+dy*q;a+=p.oa;
    }
    o.x=x;o.y=y;o.a=a;o.k=p.K[i];o.loop=p.L[i];return o;
  }
  // Which point of a path lies above or below x. Returns a place between two points, or -1.
  function index(p,x){
    for(const [a,b] of p.runs){
      if(x<p.X[a]||x>p.X[b])continue;
      let l=a,r=b;
      while(r-l>1){const m=l+r>>1;if(p.X[m]<=x)l=m;else r=m}
      return l+(p.X[r]>p.X[l]?(x-p.X[l])/(p.X[r]-p.X[l]):0);
    }
    return -1;
  }
  const height=(p,u)=>{const i=Math.min(u|0,p.n-2);return p.Y[i]+(p.Y[i+1]-p.Y[i])*(u-i)};
  // Height of a path in the world above a point, for paths that hardly tilt.
  function above(p,x){
    let lx=x-p.ox;if(p.moves&&p.oa)lx=p.px+(lx-p.px)/Math.cos(p.oa);
    const u=index(p,lx);if(u<0)return null;
    let y=height(p,u);if(p.moves)y=p.py+p.oy+(y-p.py)*Math.cos(p.oa)+(lx-p.px)*Math.sin(p.oa);
    return y;
  }

  // ---- the pen that draws a track ----------------------------------------------------------------------------------
  function track(def,level=0){
    const t={def,level,paths:[],pools:[],things:[],gaps:[],spots:[],main:[],g:def.g||1,look:def.look||{}};
    let line=null,x=-950,y=0,skin='soil',last=null,group=0;
    const lines=[];
    const rnd=(()=>{let s=(level+3)*7919%2147483647;return()=>(s=s*16807%2147483647)/2147483647})();
    function open(o={}){line={raw:[[x,y,0]],o:{skin,...o},main:o.main!==false,link:null};lines.push(line);return line}
    function shut(){const l=line;line=null;last=l;return l}
    // fn(u) gives the height above the start of the piece, for u from 0 to 1.
    function curve(len,fn){
      if(!line)open();
      const n=Math.max(2,Math.ceil(len/5)),bx=x,by=y;
      for(let i=1;i<=n;i++)line.raw.push([bx+len*i/n,by-fn(i/n),0]);
      x=bx+len;y=by-fn(1);return pen;
    }
    function thing(type,dx,up,o={}){
      const q={type,x:x+dx,up,line,...o};t.things.push(q);return q;
    }
    // The way a jump goes: used to hang balloons along it.
    function flight(x0,y0,v,vy,g=G*t.g){return s=>[x0+v*s,y0+vy*s+g*s*s/2]}
    const pen={
      get x(){return x},get y(){return y},track:t,rnd,
      flat(len=300){return curve(len,()=>0)},
      hill(len,h){return curve(len,u=>h*Math.sin(Math.PI*u)**2)},
      // A bowl with steep sides and a flat floor, as in a skate park.
      bowl(len,h){const e=Math.min(.42,260/len);return curve(len,u=>-h*ease(Math.min(u,1-u)/e))},
      dip(len,h){return pen.hill(len,-h)},
      up(len,h){return curve(len,u=>h*ease(u))},
      down(len,h){return curve(len,u=>-h*ease(u))},
      waves(n,len,h){for(let i=0;i<n;i++)pen.hill(len,h);return pen},
      slope(len,h){return curve(len,u=>h*(u<.15?u*u/.3:u>.85?.85-(1-u)**2/.3:u-.075)/.85)},
      // A ramp that points up at its end, and one that catches you again.
      kick(len=230,h=66){return curve(len,u=>h*u*u)},
      land(len=300,h=70){return curve(len,u=>-h*(1-(1-u)**2))},
      steps(n,len,h){for(let i=0;i<n;i++){curve(len*.45,()=>0);curve(len*.55,u=>h*ease(u))}return pen},
      loop(r=235,o={}){
        if(!line)open();
        const id=++group,bx=x,by=y,shift=o.shift??74,n=Math.ceil(TURN*r/5);
        for(let i=1;i<=n;i++){const a=TURN*i/n;line.raw.push([bx+r*Math.sin(a)+shift*i/n,by-r*(1-Math.cos(a)),id])}
        (t.loops||=[]).push({id,x:bx,y:by,r,shift,skin:o.skin||t.look.loop||'deck'});x=bx+shift;return pen;
      },
      // A free line of points, for tracks over walls and ceilings. The wheels stick to it.
      ribbon(points,o={}){
        if(!line)open();
        const id=++group,bx=x,by=y,p=[[0,0],...points];
        for(let i=0;i<p.length-1;i++){
          const a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],d=p[Math.min(p.length-1,i+2)],n=Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/5);
          for(let j=1;j<=n;j++){
            const u=j/n,f=k=>.5*(2*b[k]+(c[k]-a[k])*u+(2*a[k]-5*b[k]+4*c[k]-d[k])*u*u+(3*b[k]-a[k]-3*c[k]+d[k])*u*u*u);
            line.raw.push([bx+f(0),by+f(1),id]);
          }
        }
        [x,y]=[bx+p.at(-1)[0],by+p.at(-1)[1]];
        (t.loops||=[]).push({id,ribbon:true,x:bx,y:by,skin:o.skin||t.look.ribbon||'deck'});return pen;
      },
      // From here on the track lies on something else. The wheels roll over the join.
      on(kind,o={}){
        skin=kind;if(line&&line.raw.length<2){Object.assign(line.o,{skin:kind},o);return pen}
        const from=line&&shut();open(o);if(from)line.link=from;return pen;
      },
      // ---- holes ----
      gap(w=180,o={}){
        const from=line?shut():last,g={x0:x,x1:x+w,y,from,to:null,deep:o.deep||340};
        // Water stands below the lowest of the two banks.
        const surface=Math.max(y,y-(o.up||0))+(o.level||64);
        if(o.pool!==false&&(o.pool||t.look.pool)){t.pools.push({x0:x,x1:x+w,y:surface,kind:o.pool||t.look.pool});g.water=surface}
        if(o.sign!==false)t.things.push({type:'sign',kind:o.sign||'spring',x:x-(o.lead||150),up:0,line:from});
        if(o.balloons!==false&&w<520){
          const v=o.v||(w>250?PEDAL*.86:CRUISE),f=flight(x-24,y,v,-JUMP),T=2*JUMP/(G*t.g),n=o.balloons||4;
          for(let i=1;i<=n;i++){const [a,b]=f(T*(.13+.72*i/(n+1)));t.things.push({type:'balloon',x:a,y:b-78})}
        }
        // A star over the hole: 1 at the top of a jump, 2 at the top of a double jump.
        if(o.star){const v=o.v||CRUISE,g=G*t.g;t.things.push({type:'star',x:x-24+v*(o.star===2?JUMP+SECOND:JUMP)/g,y:y-84-(JUMP*JUMP+(o.star===2?SECOND*SECOND:0))/(2*g)})}
        x+=w;y-=o.up||0;skin=o.skin||skin;t.gaps.push(g);open();g.to=line;return pen;
      },
      // A hole without anything of its own, for the pieces below.
      hole(w,o={}){return pen.gap(w,{sign:false,balloons:false,...o})},
      // ---- extra paths ----
      // A board of its own, up units above here. build gets a pen that starts on it.
      deck(dx,up,len,o={},build){
        const keep=[x,y,line,skin,last],start=[x+dx,y-up];
        [x,y]=start;line=null;open({skin:o.skin||'deck',main:false,...o});
        const mine=line;if(o.curve)o.curve(pen);else pen.flat(len);
        const end=[x,y];
        if(build){[x,y]=start;build(pen,end)}
        [x,y,line,skin,last]=keep;mine.up=true;return pen;
      },
      // ---- things on and above the track: dx is measured from here ----
      star(up=95,dx=0){thing('star',dx,up);return pen},
      balloon(up=95,dx=0){thing('balloon',dx,up);return pen},
      row(n=4,up=95,step=62,dx=0){for(let i=0;i<n;i++)thing('balloon',dx+(i+.5)*step,up);return pen},
      // Balloons along a jump that starts dx from here.
      arc(n=5,o={}){
        const v=o.v||CRUISE,vy=o.vy||JUMP,f=flight(0,0,v,-vy),T=2*vy/(G*t.g);
        for(let i=1;i<=n;i++){const [a,b]=f(T*(.08+.84*i/(n+1)));thing('balloon',(o.dx||0)+a,78-b)}
        return pen;
      },
      sign(kind='spring',dx=0){thing('sign',dx,0,{kind});return pen},
      spring(power=1080,dx=0,o={}){
        const q=thing('spring',dx,0,{power,w:128,...o}),n=o.balloons??0,f=flight(0,0,o.v||CRUISE,-power);
        for(let i=1;i<=n;i++){const [a,b]=f(power/(G*t.g)*(.25+.75*i/n)*(o.far||1));thing('balloon',dx+a,136-b)}
        if(o.star){const [a,b]=f(power/(G*t.g)*(o.star===true?1:o.star));thing('star',dx+a,136-b)}
        return pen;
      },
      boost(dx=0,v=860){thing('boost',dx,0,{v,w:130});return pen},
      // Balloons along a double jump that starts here, with a star at the very top.
      arc2(n=3,o={}){
        const v=o.v||CRUISE,g=G*t.g,T=JUMP/g*.98,f=flight(0,0,v,-JUMP),[a,b]=f(T),h=flight(a,b,v,-SECOND),S=SECOND/g,dx=o.dx||0;
        for(let i=1;i<=n;i++){const [p,q]=f(T*i/(n+.4));thing('balloon',dx+p,78-q)}
        for(let i=0;i<n;i++){const [p,q]=h(S*(1.25+.6*i/n));thing('balloon',dx+p,78-q)}
        if(o.star!==false){const [p,q]=h(S);thing('star',dx+p,78-q)}
        return pen;
      },
      // A single jump that starts here, with a star at the top when asked for.
      hop(star,o={}){pen.arc(star?4:3,o);if(star)thing('star',(o.dx||0)+(o.v||CRUISE)*JUMP/(G*t.g),84+JUMP*JUMP/(2*G*t.g));return pen},
      // What each world has of its own: something to ride through, something to jump over and an animal that hops along.
      bump(dx=0,o={}){thing('bump',dx,0,{w:70,h:52,...t.look.bump,...o});return pen},
      crash(dx=0,o={}){thing('crash',dx,0,{kind:'dozen',w:130,h:120,...t.look.crash,...o});return pen},
      crashes(n,step=230,o={}){for(let i=0;i<n;i++)pen.crash(i*step,o);return pen},
      friend(dx=0,o={}){thing('walker',dx,o.up||0,{...t.look.friend,...o});return pen},
      prop(kind,dx=0,o={}){thing('prop',dx,o.up||0,{kind,...o});return pen},
      zone(kind,len,o={}){thing('zone',0,0,{kind,len,...o});return pen.flat(len)},
      wind(len,h=520,o={}){thing('wind',o.dx||0,0,{len,h,kind:o.kind||'wind',...o});return pen},
      // From here a big ball rolls after the rider, until calm(). In between the ground has to be in one piece.
      chase(kind,o={}){t.chase={kind,x,r:o.r||118,v:o.v||372,start:o.start||620,on:false,gone:false,s:0,turn:0,line,x1:1e9};return pen},
      calm(){if(t.chase)t.chase.x1=x;return pen},
      // ---- pieces that move ----
      seesaw(len=430,o={}){
        const h=o.h||88,tilt=Math.asin(h/(len/2)),w=len*Math.cos(tilt);
        const from=line?shut():last;
        t.gaps.push({x0:x,x1:x+w,y,from,to:null,deep:o.deep||330,water:t.look.pool?y+64:null});
        if(t.look.pool)t.pools.push({x0:x,x1:x+w,y:y+64,kind:t.look.pool});
        const px=x+w/2,py=y-h,keep=[x+w,y];
        [x,y]=[px-len/2,py];open({skin:o.skin||'deck',moves:'seesaw',px,py,oa:-tilt,tilt,main:true});curve(len,()=>0);shut();
        [x,y]=keep;open();t.gaps.at(-1).to=line;return pen;
      },
      // Something that waits, takes the rider along and lets go on the other side.
      ferry(w,dx,dy=0,o={}){
        const from=line?shut():last,pool=o.pool??t.look.pool,total=w+dx,surface=Math.max(y,y-dy)+(o.level??(dx>40?26:64));
        t.gaps.push({x0:x,x1:x+total,y,from,to:null,deep:o.deep||340,water:pool?surface:null});
        if(pool&&dx>40)t.pools.push({x0:x,x1:x+total,y:surface,kind:pool});
        const keep=[x+total,y-dy];
        // A train needs rails, all the way to the other side.
        if(o.rails){const q=y+(o.under||0);(t.rails||=[]).push(makePath([[x-6,q],[x+w/2,q],[x+total-w/2,q-dy],[x+total+6,q-dy]],{skin:o.rails}))}
        open({skin:o.skin||'deck',moves:'trip',main:true,trip:{dx,dy,arc:o.arc||0,T:o.T||Math.max(1.6,Math.hypot(dx,dy)/330),state:0,t:0,kind:o.kind||'boot',spin:o.spin||0}});
        curve(w,()=>0);const mine=shut();
        if(o.balloons)for(let i=1;i<=o.balloons;i++){
          const u=i/(o.balloons+1),e=ease(u);t.things.push({type:'balloon',x:mine.raw[0][0]+w/2+dx*e,y:keep[1]+dy-dy*e-(o.arc||0)*Math.sin(Math.PI*e)-95});
        }
        if(o.star){const u=o.star===true?.5:o.star,e=ease(u);t.things.push({type:'star',x:mine.raw[0][0]+w/2+dx*e,y:keep[1]+dy-dy*e-(o.arc||0)*Math.sin(Math.PI*e)-(o.high||235)})}
        [x,y]=keep;open({main:true});t.gaps.at(-1).to=line;return pen;
      },
      // The boat, the lift and the flying thing of this world.
      boat(dx=900,dy=0,o={}){const k=t.look.boat||{};return pen.ferry(o.w||k.w||280,dx,dy,{...k,...o})},
      lift(dy=300,o={}){const k=t.look.up||{};return pen.ferry(o.w||k.w||260,0,dy,{pool:null,kind:'lift',...k,...o})},
      fly(dx=900,dy=0,o={}){const k=t.look.fly||{};return pen.ferry(o.w||k.w||290,dx,dy,{pool:null,arc:120,...k,...o})},
      // Boards that drop, or float and sink, one after the other.
      pads(n,o={}){
        const kind=o.moves||'sink',w=o.w||(kind==='sink'?190:150),s=o.space||70,from=line?shut():last,pool=o.pool??t.look.pool,total=n*(w+s)+s,surface=Math.max(y,y-(o.up||0))+(o.level??(kind==='sink'?30:64));
        t.gaps.push({x0:x,x1:x+total,y,from,to:null,deep:340,water:pool?surface:null});
        if(pool)t.pools.push({x0:x,x1:x+total,y:surface,kind:pool});
        const bx=x,by=y;
        for(let i=0;i<n;i++){
          [x,y]=[bx+s+i*(w+s),by-(o.up||0)*(i+1)/(n+1)-(o.zig&&i%2?o.zig:0)];
          open({skin:o.skin||'deck',moves:kind,main:true,phase:i,swing:o.swing||0,T:o.T||3,sprite:o.sprite??(kind==='sink'?'drijver':null)});curve(w,()=>0);shut();
          if(o.balloon)t.things.push({type:'balloon',x:x-w/2,y:y-(o.balloon===true?95:o.balloon)});
          if(o.star===i)t.things.push({type:'star',x:x-w/2,y:y-(o.high||235)});
        }
        [x,y]=[bx+total,by-(o.up||0)];open();t.gaps.at(-1).to=line;return pen;
      },
      // A big wheel with boards that stay level.
      wheel(r=230,o={}){
        const n=o.n||5,w=o.w||170,from=line?shut():last,pool=o.pool??t.look.pool,total=r*2+w+40,surface=Math.max(y,y-(o.up||0))+64;
        t.gaps.push({x0:x,x1:x+total,y,from,to:null,deep:340,water:pool?surface:null});
        if(pool)t.pools.push({x0:x,x1:x+total,y:surface,kind:pool});
        const cx=x+total/2,cy=y-(o.lift??r*.55),keep=[x+total,y-(o.up||0)];
        for(let i=0;i<n;i++){[x,y]=[cx-w/2,cy];open({skin:o.skin||'deck',moves:'wheel',main:true,r,phase:i/n*TURN,T:o.T||9});curve(w,()=>0);shut()}
        t.things.push({type:'hub',x:cx,y:cy,r,n,T:o.T||9,kind:o.kind||'rad'});
        [x,y]=keep;open();t.gaps.at(-1).to=line;return pen;
      },
      // The track ends in a cannon that shoots the rider to the other side.
      cannon(dx,o={}){
        const q=thing('cannon',-40,0,{dx,up2:o.up||0,T:o.T||1.7,w:90});
        pen.gap(dx,{sign:false,...o,balloons:false,star:0,up:o.up||0});q.to=[x+(o.in||150),y];
        const n=o.balloons??7,T=q.T,x0=q.x+40,y0=y+(o.up||0)-150,vx=(q.to[0]-x0)/T,g=G*t.g,vy=(q.to[1]-y0)/T-g*T/2;
        for(let i=1;i<=n;i++){const s=T*(.08+.84*i/(n+1));t.things.push({type:'balloon',x:x0+vx*s,y:y0+vy*s+g*s*s/2-60})}
        if(o.star){const s=T*(o.star===true?.5:o.star);t.things.push({type:'star',x:x0+vx*s,y:y0+vy*s+g*s*s/2-76})}
        return pen;
      },
      // In through one door, out through another.
      door(dx,o={}){
        const q=thing('door',-60,0,{w:60,kind:o.kind||'deur'}),g=line&&shut();
        t.gaps.push({x0:x,x1:x+dx,y,from:g,to:null,deep:340});
        x+=dx;y-=o.up||0;open();t.gaps.at(-1).to=line;q.line2=line;q.x2=x+170;thing('door2',170,0,{kind:o.kind||'deur'});return pen.flat(o.run||420);
      },
      skin(kind){skin=kind;return pen},
      finish(){pen.flat(360);thing('finish',0,0);t.finish=x;return pen.flat(1500)}
    };
    open();pen.flat(950);t.start=0;thing('start',0,0);
    def.build(pen);if(!t.finish)pen.finish();shut();
    // Points become paths, and every thing finds its place on one.
    for(const l of lines){const o=l.o;if(!(o.main===false))o.main=true;l.path=makePath(l.raw,o);l.path.high=!!l.up;t.paths.push(l.path)}
    for(const l of lines)if(l.link){l.path.prev=l.link.path;l.link.path.next=l.path}
    // Where a loop or a free track begins and ends in its path. Below it the ground goes on, for whoever comes down there.
    for(const l of t.loops||[]){
      const p=l.path=t.paths.find(p=>p.L.includes(l.id)),i=l.i0=p.L.indexOf(l.id),j=l.i1=p.L.lastIndexOf(l.id),below=[];
      if(l.ribbon)l.far=Math.max(...p.X.subarray(i,j+1));
      if(l.ribbon&&p.skin!=='soil')continue;
      // It begins and ends a little further on, so that both wheels always find it.
      let a=i-1,b=j+1;while(a>0&&!p.L[a-1]&&i-a<14)a--;while(b<p.n-1&&!p.L[b+1]&&b-j<14)b++;
      for(let k=Math.max(0,a);k<=Math.max(0,i-1);k++)below.push([p.X[k],p.Y[k]]);
      for(let k=Math.min(p.n-1,j+1);k<=Math.min(p.n-1,b);k++)below.push([p.X[k],p.Y[k]]);
      t.paths.push(makePath(below,{skin:'geen',main:false,onto:b>p.n-1&&p.next?{path:p.next,s:0}:{path:p,s:Math.min(p.n-1,b)*p.h}}));
    }
    for(const g of t.gaps){g.from=g.from?.path;g.to=g.to?.path}
    if(t.chase){const q=t.chase;q.path=q.line.path;q.line=null;q.s0=Math.max(0,index(q.path,q.x))*q.path.h}
    t.things.forEach((q,i)=>{
      q.id=i;
      if(q.line){
        q.path=q.line.path;q.line=null;
        let u=index(q.path,q.x);
        if(u<0)u=q.x<=q.path.X[0]?0:q.path.n-1;
        q.s=u*q.path.h;q.y=height(q.path,Math.min(u,q.path.n-1.001))-q.up;q.a=q.path.A[Math.round(u)]||0;
      }
      if(q.line2){q.path2=q.line2.path;q.line2=null;q.s2=Math.max(0,index(q.path2,q.x2))*q.path2.h}
      if(q.y===undefined)q.y=0;
    });
    // Long stretches where nothing happens get a few balloons, always the same ones.
    const free=t.things.filter(q=>!['walker','wind','sign'].includes(q.type)).map(q=>[q.x,q.type==='zone'?q.x+q.len:q.x]).concat(t.gaps.map(g=>[g.x0,g.x1]),(t.loops||[]).map(l=>[l.x-(l.r||0),l.x+(l.r||400)])),plus=[];
    for(const p of t.paths){
      if(!p.main||p.moves||p.x1-p.x0<900)continue;
      for(let x=Math.max(500,p.x0+330);x<Math.min(t.finish-420,p.x1-330);x+=60){
        if(free.some(([a,b])=>x>a-330&&x<b+330))continue;
        const n=3+Math.floor(rnd()*2),jump=rnd()<.45,ok=[];
        for(let i=0;i<n;i++){const X=x+(i-(n-1)/2)*70,u=index(p,X);if(u>=0)ok.push({type:'balloon',x:X,y:height(p,u)-(jump?215-(i-(n-1)/2)**2*18:95)})}
        if(ok.length===n){plus.push(...ok);free.push([x-n*35,x+n*35])}
      }
    }
    for(const q of plus){q.id=t.things.length;t.things.push(q)}
    // A balloon never hangs in front of a star.
    const near=t.things.filter(q=>q.type==='star');
    t.things=t.things.filter(q=>q.type!=='balloon'||!near.some(s=>Math.abs(s.x-q.x)<96&&Math.abs(s.y-q.y)<118));
    t.things.sort((a,b)=>a.x-b.x);
    t.stars=t.things.filter(q=>q.type==='star');t.balloons=t.things.filter(q=>q.type==='balloon');
    t.main=t.paths.filter(p=>p.main);t.len=t.finish;
    return t;
  }

  // ---- the ride ----------------------------------------------------------------------------------------------------
  const WHEELS=[[0,BODY],[HALF,BODY],[-HALF,BODY],[0,0]];
  const P={x:0,y:0,a:0,k:0,loop:0},Q={x:0,y:0,a:0,k:0,loop:0},R={x:0,y:0,a:0,k:0,loop:0};
  function ride(t,o={}){
    const r={t,help:o.help!==false,time:0,state:'wait',wait:o.wait??.7,path:t.paths[0],s:950,v:0,x:0,y:0,a:0,vx:0,vy:0,
      cx:0,cy:-BODY,air:0,jumps:0,tilt:0,lx:0,ly:0,turn:0,flip:null,flips:0,squash:0,boost:0,slow:null,
      far:-1e9,still:0,stars:0,balloons:0,crashes:0,tricks:0,falls:0,points:0,tries:new Map(),out:[],off:new Map(),ground:0,wheel:0,crank:0,ball:null,done:false,after:0,low:false};
    stand(r);return r;
  }
  const say=(r,type,o)=>r.out.push({type,x:r.x,y:r.y,...o});
  // Puts the drawn place on the path: halfway between the two wheels.
  function stand(r){
    at(r.path,r.s-HALF,P);at(r.path,r.s+HALF,Q);at(r.path,r.s,R);
    // At the end of a path the wheels hang over the edge.
    const x=(P.x+Q.x)/2,y=(P.y+Q.y)/2;
    let a=Math.atan2(Q.y-P.y,Q.x-P.x);a+=TURN*Math.round((R.a-a)/TURN);
    r.x=x;r.y=y;r.a=a;r.loop=R.loop;r.k=R.k;r.th=R.a;return r;
  }
  function pose(r,p,dt){
    const t=r.time,on=r.path===p,ox=p.ox,oy=p.oy;
    if(p.moves==='seesaw'){
      let want=-p.tilt;
      if(on)want=p.tilt*lim((r.s-p.len*.53)/46,-1,1);else if(p.tipped&&r.x>p.px)want=p.tilt;
      if(on&&want>0)p.tipped=true;if(!on&&r.x<p.x0-260)p.tipped=false;
      p.spin=(p.spin||0)+((want-p.oa)*52-(p.spin||0)*10)*dt;p.oa+=p.spin*dt;
      if(Math.abs(p.oa)>p.tilt){if(Math.abs(p.spin)>1.1&&on)say(r,'plank');p.oa=Math.sign(p.oa)*p.tilt;p.spin*=-.25}
    }else if(p.moves==='trip'){
      const q=p.trip;
      if(q.state===0&&on&&r.v<30&&Math.abs(r.s-p.len*.5)<16){q.state=1;q.t=0;say(r,'depart',{kind:q.kind})}
      if(q.state===1){q.t+=dt;if(q.t>=q.T){q.t=q.T;q.state=2;q.wait=0;say(r,'arrive',{kind:q.kind})}}
      if(q.state===2&&!on&&(q.wait+=dt)>1.2&&Math.abs(r.x-p.px-p.ox)>1500||q.state&&r.state==='carry'){q.state=0;q.t=0}
      const e=ease(q.t/q.T);p.ox=q.dx*e;p.oy=-q.dy*e-q.arc*Math.sin(Math.PI*e);p.oa=0;
      if(q.state===0)p.oy=0;
    }else if(p.moves==='sink'){
      p.deep=lim((p.deep||0)+(on?95:-70)*dt,0,58);p.oy=p.deep+Math.sin(t*2+p.phase)*4;
    }else if(p.moves==='fall'){
      if(on&&!p.since)p.since=t;
      const f=p.since?t-p.since-.42:0;
      p.oy=f>0?900*f*f:0;p.ox=p.since&&f<0?Math.sin(t*70)*2.4:0;p.gone=p.oy>700;
      if(p.since&&(r.state==='carry'||r.x<p.x0-900)){p.since=0;p.gone=false;p.oy=0}
    }else if(p.moves==='swing'){
      p.ox=Math.sin(t*TURN/p.T+p.phase*1.3)*p.swing;p.oy=-Math.abs(Math.cos(t*TURN/p.T+p.phase*1.3))*-10;
    }else if(p.moves==='lift'){
      p.oy=-p.swing*(.5-.5*Math.cos(t*TURN/p.T+p.phase*1.3));
    }else if(p.moves==='wheel'){
      const a=p.phase+t*TURN/p.T;p.ox=Math.cos(a)*p.r;p.oy=Math.sin(a)*p.r;
    }
    p.vx=(p.ox-ox)/dt;p.vy=(p.oy-oy)/dt;
  }
  function leave(r,vy=0){
    const c=Math.cos(r.th),s=Math.sin(r.th),p=r.path;
    r.vx=c*r.v+(p.vx||0);r.vy=s*r.v+Math.min(0,p.vy||0)+vy;
    r.cx=r.x+Math.sin(r.a)*BODY;r.cy=r.y-Math.cos(r.a)*BODY;
    r.left=p;r.path=null;r.air=0;r.jumps=0;r.a=wrap(r.a+r.tilt);r.tilt=0;r.turn=0;r.flip=null;r.flips=0;r.top=r.y;r.over=null;
  }
  function jump(r){
    if(r.path){leave(r);r.vy=Math.min(r.vy*.55,0)-JUMP;r.jumps=1;r.squash=-.5;say(r,'jump',{n:1});return true}
    if(r.jumps<2){
      // Just past an edge the first jump still counts as the first.
      const n=r.jumps===0&&r.air<.16?1:2;
      r.vy=n===1?-JUMP:-SECOND;r.jumps=n;r.over=null;r.squash=-.5;r.burst=r.time;say(r,'jump',{n});return true;
    }
    return false;
  }
  // Time until the rider comes down again, for a somersault that fits.
  function timeLeft(r){
    let x=r.cx,y=r.cy+BODY,vy=r.vy;const g=G*r.t.g;
    for(let s=0;s<3;s+=.04){
      const y2=y+vy*.04;vy+=g*.04;x+=r.vx*.04;
      for(const p of r.t.paths){
        if(p.gone||x<p.x0+p.ox-4||x>p.x1+p.ox+4)continue;
        const h=above(p,x);if(h!==null&&y<=h+6&&y2>=h)return s;
      }
      y=y2;
    }
    return 3;
  }
  function land(r,p,s,hard){
    const fromA=r.a,cx=r.cx,cy=r.cy;
    r.path=p;r.s=s;r.wet=0;stand(r);
    const c=Math.cos(r.th),n=Math.sin(r.th),flat=Math.max(150,Math.abs(r.vx-(p.vx||0)));
    const hit=-(r.vx-(p.vx||0))*n+(r.vy-(p.vy||0))*c;
    r.v=lim(Math.max((r.vx-(p.vx||0))*c+Math.min(r.vy,600)*n*.7,flat*.9),130,FAST);
    const d=wrap(fromA-r.a);
    if(!r.help&&Math.abs(d)>1.02&&!hard){r.tilt=d;r.lx=cx-Math.sin(r.a)*BODY-r.x;r.ly=cy+Math.cos(r.a)*BODY-r.y;return tumble(r)}
    if(r.flip){const left=(1-r.flip.t/r.flip.T);if(left<.35)trick(r);r.flip=null}
    r.tilt=d;r.lx=cx-Math.sin(r.a)*BODY-r.x;r.ly=cy+Math.cos(r.a)*BODY-r.y;r.turn=0;
    r.squash=lim(hit/900,.12,1);
    if(!r.help){
      const n=Math.round(Math.abs(r.spun||0)/TURN+.12);
      if(n){r.tricks+=n;r.points+=n*25;say(r,'trick',{n,land:true})}
      if(Math.abs(d)>.62){r.v*=.62;say(r,'wobble')}
      r.spun=0;
    }
    say(r,'land',{power:hit,air:r.air,flips:r.flips});r.air=0;r.jumps=0;
  }
  function trick(r){r.flips++;r.tricks++;r.points+=25*r.flips;say(r,'trick',{n:r.flips})}
  function tumble(r){
    r.state='tumble';r.after=0;r.v=0;r.falls++;r.spun=0;r.flip=null;say(r,'tumble');
  }
  function rescue(r,g){
    // The first time back to try again, the second time across.
    const n=(r.tries.get(g)||0)+1;r.tries.set(g,n);r.falls++;
    let p,s;
    if(n<2&&g?.from){p=g.from;s=p.len-Math.min(560,Math.max(120,p.len*.7))}else if(g?.to){p=g.to;s=Math.min(130,p.len*.4)}else{p=r.safe?.path||r.t.paths[0];s=r.safe?.s||950}
    while(s<60&&p.prev){p=p.prev;s+=p.len}
    // Not on top of something that stands there.
    for(let i=0;i<6;i++){const q=r.t.things.find(q=>q.path===p&&['spring','bump','crash','boost','door','cannon'].includes(q.type)&&Math.abs(q.s-s)<130&&!r.off.has(q.id));if(!q)break;s=Math.max(60,s-90)}
    at(p,s,R);r.state='carry';r.move={x0:r.cx,y0:r.cy,x1:R.x,y1:R.y-BODY,p,s,t:0,T:lim(Math.hypot(R.x-r.cx,R.y-r.cy)/620,1.1,2),n};r.a=wrap(r.a);r.flip=null;r.turn=0;say(r,'carry',{n});
  }
  function hole(r){let b=null;for(const g of r.t.gaps)if(r.cx>g.x0-120&&r.cx<g.x1+120&&(!b||Math.abs((g.x0+g.x1)/2-r.cx)<Math.abs((b.x0+b.x1)/2-r.cx)))b=g;return b}
  // One step of 1/120 second. axis: -1 brakes or leans back, 1 pedals or leans forward. fire: the jump button.
  function step(r,dt,axis,fire){
    const t=r.t,g=G*t.g;r.time+=dt;
    const pressed=fire&&!r.fire,lean=axis&&axis!==r.axis;r.fire=fire;r.axis=axis;
    if(pressed)r.want=.14;else if(r.want>0)r.want-=dt;
    for(const p of t.paths)if(p.moves&&Math.abs(p.px+p.ox-r.x)<3200)pose(r,p,dt);
    // A plank that drops too fast to stay on.
    if(r.path?.moves==='fall'&&r.path.oy>90&&(r.state==='ride'||r.state==='tumble')){const p=r.path;leave(r);r.over=p;r.state='ride';say(r,'off')}
    r.squash*=Math.exp(-9*dt);r.tilt*=Math.exp(-13*dt);r.lx*=Math.exp(-17*dt);r.ly*=Math.exp(-17*dt);
    if(r.state==='wait'){
      if((r.wait-=dt)<=0||pressed||axis){r.state='ride';r.v=Math.max(r.v,120);say(r,'go')}
      stand(r);r.ground=r.y;return;
    }
    if(r.state==='carry'){
      const m=r.move;m.t+=dt;const u=m.t/m.T,e=ease(u);
      if(m.p.moves)at(m.p,m.s,R),m.x1=R.x,m.y1=R.y-BODY;
      r.cx=m.x0+(m.x1-m.x0)*e;r.cy=m.y0+(m.y1-m.y0)*ease(u*1.15)-Math.sin(Math.PI*e)*170;
      r.a*=Math.exp(-7*dt);r.x=r.cx-Math.sin(r.a)*BODY;r.y=r.cy+Math.cos(r.a)*BODY;r.path=null;r.air=0;
      if(u>=1){r.state='ride';r.vx=260;r.vy=0;r.path=m.p;r.s=m.s;r.v=260;r.jumps=0;stand(r);say(r,'pop')}
      return;
    }
    if(r.state==='tumble'){
      r.after+=dt;r.turn=Math.sin(r.after*9)*.1;
      if(r.after>1.15){r.state='ride';r.v=170;r.turn=0;say(r,'up')}
      stand(r);return;
    }
    if(r.state==='rolled'){
      // Taken along by the ball, turning head over heels, and put down in front of it.
      const q=t.chase;r.after+=dt;q.s+=520*dt;q.turn+=520*dt/q.r;at(q.path,q.s,R);
      const a=r.after*5.6-.9,c=Math.cos(R.a),n=Math.sin(R.a),k=q.r+30;
      r.cx=R.x+n*q.r+Math.sin(a)*k;r.cy=R.y-c*q.r-Math.cos(a)*k;r.a=a;r.x=r.cx-Math.sin(a)*BODY;r.y=r.cy+Math.cos(a)*BODY;r.path=null;
      if(r.after>1.4){q.s-=60;r.state='ride';r.path=q.path;r.s=Math.min(q.path.len-60,q.s+q.r+190);r.v=620;r.boost=.7;r.a=0;stand(r);r.lx=-70;r.ly=-60;r.jumps=0;q.rest=2.2;say(r,'pop')}
      return;
    }
    if(r.state==='barrel'){
      const q=r.barrel;r.after+=dt;
      if(r.after>1.15){
        const T=q.T;r.state='ride';r.path=null;r.left=null;r.cx=q.x+40;r.cy=q.y-150-BODY;
        r.vx=(q.to[0]-r.cx)/T;r.vy=(q.to[1]-BODY-r.cy)/T-g*T/2;r.air=0;r.jumps=1;r.a=-.35;r.tilt=0;r.shot=T;r.gun=r.time;say(r,'shot');
      }
      return;
    }
    if(t.chase&&!t.chase.gone)hunt(r,t.chase,dt);
    if(r.state!=='ride')return;
    // A helping hand for whoever does not get any further.
    const x=r.path?r.x:r.cx;if(x>r.far+60||r.done){r.far=x;r.still=0}else if((r.still+=dt)>18){
      const g=t.gaps.find(g=>g.to&&g.x1>x-60);r.still=0;if(g){r.tries.set(g,1);if(r.path)leave(r);rescue(r,g);return}
    }
    if(r.path)roll(r,dt,axis);else fly(r,dt,axis,lean);
    if(r.want>0&&r.state==='ride'&&!(r.path&&r.loop)&&jump(r))r.want=0;
    if(r.state!=='ride')return;
    touch(r,dt);
    if(r.x>t.finish&&!r.done){r.done=true;r.points+=100;r.after=0;say(r,'finish')}
    if(r.done)r.after+=dt;
  }
  // The ball that rolls after the rider. It never hurts: whoever is caught rolls along for a moment.
  function hunt(r,q,dt){
    if(!q.on){if(r.path===q.path&&r.s>q.s0+q.start-200){q.on=true;q.s=r.s-q.start;say(r,'chase',{kind:q.kind})}else return}
    at(q.path,q.s,R);const x=R.x;
    if(x>q.x1||q.s>q.path.len-30){q.gone=true;say(r,'burst',{kind:q.kind,x,y:R.y-q.r});return}
    const me=r.path===q.path?r.s:null,gap=(r.path?r.x:r.cx)-x;
    q.rest=Math.max(0,(q.rest||0)-dt);
    // It keeps up with the rider, but only comes near when they are slow.
    const v=q.rest?150:gap>900?620:gap>330?q.v:q.v-22;
    q.speed=(q.speed||v)+(v-(q.speed||v))*(1-Math.exp(-3*dt));q.s+=q.speed*dt;q.turn+=q.speed*dt/q.r;
    if(!q.rest&&me!==null&&gap<q.r+34&&gap>-40&&!r.done){r.state='rolled';r.after=0;r.v=0;r.flip=null;r.turn=0;say(r,'rolled',{kind:q.kind})}
  }
  function roll(r,dt,axis){
    const t=r.t;let p=r.path;
    at(p,r.s,R);const th=R.a,loop=R.loop;
    let goal=axis>0?PEDAL:axis<0?SLOW:CRUISE,up=axis>0?560:330,down=axis<0?950:230,least=axis<0?90:185;
    const z=r.zone;
    if(z){if(z.kind==='slow'){goal*=axis>0?.72:.5;down=900;least=90}else if(z.kind==='ice'){goal*=1.28;up*=.6;down=120}}
    if(r.boost>0){r.boost-=dt;down=0}
    if(loop){goal=Math.max(goal,690);up=1500;down=140;least=430}
    // Whoever brakes on the big wheel would be carried round for ever.
    if(p.moves==='wheel'&&axis<0)goal=least=220;
    if(p.trip&&p.trip.state<2){
      // Stop in the middle and wait for the ride.
      const d=p.len*.5-r.s;goal=d>4?Math.min(goal,Math.sqrt(2*620*d)+18):0;down=2400;least=0;
      if(d<=4){r.v=0;r.s=p.len*.5}
    }
    // Behind the finish: stop in front of the friends, however fast the ride was.
    if(r.done){goal=0;least=0;down=lim(r.v*r.v/(2*Math.max(30,t.finish+250-r.x)),200,2600)}
    const d=goal-r.v;r.v+=lim(d,-down*dt,up*dt);
    if(!loop&&!(p.trip&&p.trip.state<2))r.v+=Math.sin(th)*820*dt;
    r.v=lim(r.v,least,FAST);
    r.s+=r.v*dt;r.wheel+=r.v*dt;r.crank+=(r.v>30?lim(r.v,110,520)*(r.boost>0?.6:1):0)*dt*.0145;
    while(r.s>p.len&&p.next){r.s-=p.len;p=r.path=p.next}
    if(r.s>p.len&&p.onto){r.s+=p.onto.s-p.len;p=r.path=p.onto.path}
    if(r.s>p.len){
      // Another path may begin right here: the other side of a lift, a boat or a seesaw.
      at(p,p.len,R);
      for(const q of t.paths){
        if(q===p||q.gone)continue;at(q,0,Q);
        if(Math.abs(Q.x-R.x)<30&&Math.abs(Q.y-R.y)<34){
          const x=r.x,y=r.y;r.s=r.s-p.len+Math.max(0,R.x-Q.x);r.path=p=q;stand(r);r.lx+=x-r.x;r.ly+=y-r.y;break;
        }
      }
    }
    stand(r);
    if(!r.loop)r.ground=r.y;
    // Over the edge is over the edge: however slow, they do not come back onto it without a jump.
    if(r.s>p.len+36&&!p.next){leave(r);r.over=p;say(r,'off');return}
    // Over the top of a hill at full speed the wheels leave the ground, if the way through the air stays above it.
    if(!loop&&!p.moves&&r.k>0&&r.v>390&&r.v*r.v*r.k>G*t.g*Math.cos(th)*1.4&&!r.done&&clear(r)){leave(r);say(r,'crest')}
    if(r.path&&!r.path.moves&&!r.loop)r.safe={path:r.path,s:r.s};
  }
  function clear(r){
    const c=Math.cos(r.th)*r.v,s=Math.sin(r.th)*r.v;
    for(const u of [.06,.12,.2]){const h=above(r.path,r.x+c*u);if(h!==null&&r.y+s*u+G*r.t.g*u*u/2>h-1)return false}
    return true;
  }
  function fly(r,dt,axis,lean){
    const t=r.t,g=G*t.g,ox=r.cx,oy=r.cy,pa=r.a;
    r.air+=dt;r.vy=Math.min(r.vy+g*dt,1500);
    if(axis&&!r.shot)r.vx=lim(r.vx+axis*(axis>0?300:380)*dt,Math.min(r.vx,150),Math.max(r.vx,520));
    if(r.shot&&(r.shot-=dt)<=0)r.shot=0;
    // Whoever jumps up from a boat comes down on that boat.
    if(r.left?.trip?.state===1)r.vx=r.left.vx;
    r.cx+=r.vx*dt;r.cy+=r.vy*dt;r.wheel+=Math.max(120,r.vx)*dt*.8;r.crank+=dt*2.2;
    if(r.help){
      // The bike turns itself the right way.
      const x=r.cx+r.vx*.13,feet=r.cy+BODY;let want=lim(Math.atan2(r.vy,Math.max(200,r.vx))*.42,-.42,.36),near=170;
      for(const p of t.paths){
        if(p.gone||x<p.x0+p.ox||x>p.x1+p.ox)continue;
        const h=above(p,x);if(h===null||h<feet-26||h-feet>near||r.vy<-60)continue;
        near=h-feet;const u=index(p,x-p.ox);if(u>=0)want=wrap(p.A[Math.round(u)])+p.oa;
      }
      r.a+=(want-r.a)*(1-Math.exp(-7*dt));
      if(lean&&!r.flip&&!r.done){
        const left=timeLeft(r);
        if(left>.46)r.flip={dir:axis,t:0,T:lim(left-.12,.44,.82)};else{r.kick={dir:axis,t:0};say(r,'kick')}
      }
      if(r.flip){
        const f=r.flip;f.t+=dt;const u=lim(f.t/f.T,0,1);r.turn=f.dir*TURN*(u<.5?2*u*u*.86+u*.14:1-(2*(1-u)*(1-u)*.86+(1-u)*.14));
        if(u>=1){r.flip=null;r.turn=0;trick(r)}
      }else if(r.kick){r.kick.t+=dt;const u=r.kick.t/.42;r.turn=r.kick.dir*Math.sin(Math.PI*Math.min(1,u))*.55;if(u>=1){r.kick=null;r.turn=0}}
    }else{
      const want=axis*6.6;r.spin=(r.spin||0)+lim(want-(r.spin||0),-(axis?34:9)*dt,(axis?34:9)*dt);
      if(r.air<dt*1.5){r.spin=0;r.spun=0}
      r.a+=r.spin*dt;r.spun=(r.spun||0)+r.spin*dt;
    }
    r.x=r.cx-Math.sin(r.a)*BODY;r.y=r.cy+Math.cos(r.a)*BODY;
    // Does a wheel or the middle of the bike come through a path from above?
    if(r.air>.03)for(const p of t.paths){
      if(p.gone||r.cx<p.x0+p.ox-130||r.cx>p.x1+p.ox+130||p===r.over||p===r.left&&r.air<.1)continue;
      // The ground they have only just left always holds them.
      const slack=p.moves?7:p===r.left&&r.air<.5?60:3;
      // The last one is the rider, for whoever comes down on their side or head at the edge of something.
      for(const [w,k] of WHEELS){
        if(!k&&r.help)continue;
        const nx=r.cx+Math.cos(r.a)*w-Math.sin(r.a)*k,ny=r.cy+Math.sin(r.a)*w+Math.cos(r.a)*k;
        const bx=ox+Math.cos(pa)*w-Math.sin(pa)*k,by=oy+Math.sin(pa)*w+Math.cos(pa)*k;
        const h=above(p,nx);if(h===null||ny<h)continue;
        const b=above(p,bx-(p.vx||0)*dt);
        if(by>(b===null?h:b-(p.vy||0)*dt)+slack||r.vy-(p.vy||0)<-40&&w===0&&!b)continue;
        // The place along the path under the middle of the bike.
        const lx=r.cx-p.ox,u=index(p,lx);let s;
        if(u>=0)s=u*p.h;else if(lx<p.X[0]&&lx>p.X[0]-66)s=lx-p.X[0];else if(lx>p.X[p.n-1]&&lx<p.X[p.n-1]+34)s=p.len+lx-p.X[p.n-1];else continue;
        if(r.vy-(p.vy||0)-(r.vx-(p.vx||0))*Math.tan(lim(wrap(at(p,s,R).a),-1.2,1.2))<-20)continue;
        return land(r,p,s);
      }
      // Just too low: the front wheel still gets hold of the edge.
      const ex=p.X[0]+p.ox,ey=above(p,ex+1);
      if(ey!==null&&!p.prev&&r.cx+HALF>ex-6&&r.cx<ex+30){
        const under=r.cy+BODY-ey;
        if(under>0&&under<64&&!p.high&&r.vy>-160)return land(r,p,Math.max(-HALF,r.cx-ex),true);
        // Against the side of the ground. Whoever still goes up gets on it a moment later.
        if(under>=64&&under<900&&p.skin==='soil'&&!p.moves){r.cx=ex-HALF-6;if(r.vy>-160){r.vx=Math.min(r.vx,0);if(!r.wall){r.wall=true;say(r,'wall')}}}
      }
    }
    if(r.air>.03&&r.wall&&r.vy<0)r.wall=false;
    if(r.air>.3&&magnet(r))return;
    // Into the water, or too deep.
    const h=hole(r);r.top=Math.min(r.top,r.y);
    const deep=h?(h.water??h.y+h.deep):r.ground+700;
    if(r.cy+20>deep&&r.vy>0){
      if(h?.water!==undefined&&h?.water!==null){if(!r.wet){r.wet=.34;say(r,'splash',{y:h.water})}}else r.wet=r.wet||.05;
    }
    if(r.wet){r.wet-=dt;r.vy*=Math.exp(-7*dt);r.vx*=Math.exp(-5*dt);if(r.wet<=0){r.wet=0;r.wall=false;rescue(r,h||t.gaps.filter(g=>g.from&&g.from===r.safe?.path&&g.x1<r.cx).at(-1))}}
  }
  // A magnet track pulls in whoever flies along close to it, on the side where the wheels go.
  function magnet(r){
    for(const l of r.t.loops||[]){
      const p=l.path;if(!l.ribbon||r.cx<p.X[l.i0]-90||r.cx>l.far+90)continue;
      let best=-1,near=80*80;
      for(let i=l.i0;i<l.i0+(l.i1-l.i0)*.85;i+=2){
        const c=Math.cos(p.A[i]),n=Math.sin(p.A[i]),x=p.X[i]+n*BODY-r.cx,y=p.Y[i]-c*BODY-r.cy,d=x*x+y*y;
        if(d<near&&r.vx*c+r.vy*n>40){near=d;best=i}
      }
      if(best>=0){land(r,p,best*p.h,true);say(r,'magnet');return true}
    }
    return false;
  }
  // Everything the rider can bump into, pick up or ride on.
  function touch(r,dt){
    const t=r.t,bx=r.path?r.x+Math.sin(r.a)*BODY:r.cx,by=r.path?r.y-Math.cos(r.a)*BODY:r.cy;
    r.zone=null;
    for(const q of t.things){
      if(q.type==='zone'){if(r.path===q.path&&r.s>q.s&&r.s<q.s+q.len)r.zone=q;continue}
      if(q.type==='wind'){
        if(bx>q.x&&bx<q.x+q.len&&by>q.y-q.h&&by<q.y+30){
          if(r.path&&!r.loop){leave(r);r.vy=-260;r.jumps=1;say(r,'lift')}
          r.vy=Math.max(r.vy-(G*t.g+1500)*dt,-470);r.jumps=Math.min(r.jumps,1);
        }
        continue;
      }
      if(q.x<bx-420||q.x>bx+420||r.off.has(q.id))continue;
      const dx=q.x-bx,dy=q.y-by;
      if(q.type==='balloon'||q.type==='star'){
        const far=q.type==='star'?112:98;
        if(dx*dx+dy*dy<far*far){
          r.off.set(q.id,r.time);
          if(q.type==='star'){r.stars++;r.points+=100;say(r,'star',{x:q.x,y:q.y,n:r.stars,id:q.id})}
          else{r.balloons++;r.points+=5;say(r,'balloon',{x:q.x,y:q.y,id:q.id})}
        }
      }else if(q.type==='boost'){
        if(r.path===q.path&&Math.abs(r.s-q.s)<q.w/2&&!r.loop){if(r.boost<=0||r.v<q.v-60)say(r,'boost',{x:q.x,y:q.y});r.v=Math.max(r.v,q.v);r.boost=.75}
      }else if(q.type==='spring'){
        const on=r.path===q.path&&Math.abs(r.s+20-q.s)<q.w*.5-14,from=!r.path&&Math.abs(dx)<q.w/2+16&&r.vy>0&&by+BODY>q.y-58&&by+BODY<q.y+40;
        if(on||from){
          const v=Math.max(on?r.v:r.vx,240);if(on)leave(r);
          r.vx=v;r.vy=-q.power;r.jumps=1;r.air=0;r.flip=null;r.turn=0;r.squash=-1;r.cy=q.y-60-BODY;r.wall=false;say(r,'spring',{id:q.id});
        }
      }else if(q.type==='bump'){
        const feet=by+BODY;
        if(Math.abs(dx)<q.w/2+38&&feet>q.y-q.h+16&&feet<q.y+60&&dx>-20){
          r.off.set(q.id,r.time);if(r.path)leave(r);r.vx=Math.max(110,Math.abs(r.vx)*.42);r.vy=-400;r.jumps=1;r.air=0;r.flip=null;r.turn=0;r.squash=.7;say(r,'bump',{x:q.x,y:q.y,kind:q.kind,id:q.id});
        }
      }else if(q.type==='crash'){
        const feet=by+BODY;
        if(Math.abs(dx)<q.w/2+44&&feet>q.y-q.h&&feet<q.y+80){
          r.off.set(q.id,r.time);r.crashes++;r.points+=10;if(r.path)r.v=Math.max(150,r.v*.86);else r.vx*=.9;say(r,'crash',{x:q.x,y:q.y,kind:q.kind,id:q.id});
        }
      }else if(q.type==='cannon'){
        if(r.path===q.path&&r.s>q.s-30){r.off.set(q.id,r.time);r.barrel=q;r.state='barrel';r.after=0;r.v=0;r.off.delete(q.id);say(r,'barrel',{x:q.x,y:q.y});return}
      }else if(q.type==='door'){
        if(r.path===q.path&&r.s>q.s-10){
          say(r,'door',{x:q.x,y:q.y});r.path=q.path2;r.s=q.s2;stand(r);r.tilt=r.lx=r.ly=0;r.ground=r.y;r.warp=r.time;say(r,'door2',{x:r.x,y:r.y});return;
        }
      }
    }
  }
  return {track,ride,step,at,above,index,height,makePath,stand,timeLeft,G,JUMP,SECOND,CRUISE,PEDAL,HALF,BODY,ease,wrap,lim};
})();
if(typeof module!=='undefined')module.exports=BikeRide;
