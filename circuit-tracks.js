'use strict';
// Autoracen, part 1. Track pieces, courses and driving. No drawing and no page elements in here,
// so every course can be driven by a script. Distances are metres, angles in definitions are degrees.
const Tracks=(()=>{
  const RAD=Math.PI/180, GRAVITY=25, STEP=1;
  const lim=(x,a,b)=>x<a?a:x>b?b:x, ease=u=>u<=0?0:u>=1?1:u*u*(3-2*u);
  // Rises over the first part of a piece, stays level and falls again over the last part.
  const table=(u,r)=>ease(Math.min(u,1-u)/r);

  /* A course is drawn with a pen that moves through space. Each piece adds one sample per metre:
     heading (psi), slope (th), bank (ph), the half width of the road and what it is made of. */
  class Pen{
    constructor(){
      this.x=this.z=0;this.y=.2;this.psi=0;this.th=0;this.side=0;
      this.hw=7;this.mat='road';this.rail=3;this.tub=0;
      this.rows=[];this.pads=[];this.gates=[];this.stars=[];this.props=[];
    }
    get at(){return this.rows.length}
    put(ph=0,pivot=0,extra){
      const {psi,th}=this,sp=Math.sin(psi),cp=Math.cos(psi),st=Math.sin(th),ct=Math.cos(th),sb=Math.sin(ph),cb=Math.cos(ph);
      // Forward, up and right before banking.
      const f=[sp*ct,st,-cp*ct],u=[-sp*st,ct,cp*st],r=[cp,0,sp];
      const up=u.map((v,i)=>v*cb+r[i]*sb);
      // Banked road turns about its low edge. Corkscrews turn about an axis above the road.
      const lift=pivot?0:this.hw*Math.abs(sb);
      const p=[this.x,this.y,this.z].map((v,i)=>v+r[i]*this.side+u[i]*lift+pivot*(u[i]-up[i]));
      this.rows.push({p,u:up,hw:this.hw,mat:this.mat,rail:this.rail,tub:this.tub,...extra});
    }
    move(d=STEP){
      const ct=Math.cos(this.th);
      this.x+=Math.sin(this.psi)*ct*d;this.y+=Math.sin(this.th)*d;this.z-=Math.cos(this.psi)*ct*d;
    }
    // Straight on, optionally climbing or descending by dh.
    go(len,dh=0,bank=0){
      const n=Math.round(len);
      for(let i=0;i<n;i++){
        const u=(i+.5)/n;
        this.th=Math.atan(dh/len*6*u*(1-u));this.move();
        this.put(bank*RAD*table((i+1)/n,.3));
      }
      this.th=0;return this;
    }
    turn(sign,angle,radius,{bank=0,dh=0}={}){
      const soft=Math.min(12,angle*RAD*radius*.4),len=angle*RAD*radius+soft,n=Math.round(len);
      let sum=0;const w=[];
      for(let i=0;i<n;i++){w.push(ease(Math.min(i+.5,n-i-.5)/soft));sum+=w[i]}
      for(let i=0;i<n;i++){
        const u=(i+.5)/n;
        this.psi+=sign*angle*RAD*w[i]/sum;
        this.th=Math.atan(dh/len*6*u*(1-u));this.move();
        this.put(sign*bank*RAD*table((i+1)/n,Math.min(.45,22/len)));
      }
      this.th=0;return this;
    }
    left(a,r,o){return this.turn(-1,a,r,o)}
    right(a,r,o){return this.turn(1,a,r,o)}
    // Rolling waves in the road.
    waves(count,len,height){
      const n=Math.round(count*len),y0=this.y,at=i=>height*table(i/n,Math.min(.5,.6/count))*(1-Math.cos(i/len*2*Math.PI))/2;
      for(let i=0;i<n;i++){this.th=Math.atan(at(i+1)-at(i));this.move();this.y=y0+at(i+1);this.put()}
      this.th=0;this.y=y0;return this;
    }
    // Rainbow road holds the car, so a looping always works. The way out lands beside the way in.
    loop(radius=11,side=1,rails=3){
      const {mat,hw,rail}=this,len=2*Math.PI*radius*1.12,n=Math.round(len);
      this.narrow(5,10);this.mat='rainbow';this.rail=rails;
      const w=[];let sum=0;
      for(let i=0;i<n;i++){w.push(1-.62*Math.cos((i+.5)/n*2*Math.PI));sum+=w[i]}
      for(let i=0;i<n;i++){
        this.th+=2*Math.PI*w[i]/sum;this.move();
        this.side=side*(2*this.hw+1.6)*ease((i+1)/n*1.3-.15);this.put();
      }
      this.settle();this.mat=mat;this.rail=rail;return this.narrow(hw,10);
    }
    // Drive along the inside of a barrel and come out the right way up.
    screw(len=84,side=1,turns=1,rails=3){
      const {mat,hw,rail}=this,n=Math.round(len);
      this.narrow(5,10);this.mat='rainbow';this.rail=rails;
      // A little higher in the middle, so the low edge stays above the ground.
      const y0=this.y;
      for(let i=0;i<n;i++){this.move();this.y=y0+1.8*table((i+1)/n,.2/turns);this.put(side*2*Math.PI*turns*ease((i+1)/n),7.6)}
      this.y=y0;
      this.mat=mat;this.rail=rail;return this.narrow(hw,10);
    }
    // Move a sideways offset into the pen position.
    settle(){this.x+=Math.cos(this.psi)*this.side;this.z+=Math.sin(this.psi)*this.side;this.side=0}
    narrow(hw,len=14){
      const from=this.hw;if(from===hw)return this;
      for(let i=0;i<len;i++){this.hw=from+(hw-from)*ease((i+1)/len);this.move();this.put()}
      return this;
    }
    /* A ramp, a gap and a landing. The gap follows the flight of a car at the given speed.
       The landing starts early and low, which leaves room for slower and faster jumps.
       Afterwards the road is rise metres higher than it was before the ramp. */
    jump({angle=12,speed=36,rise=0,early=9,ramp=16,land=30}={}){
      const top=angle*RAD,rail=this.rail,vx=speed*Math.cos(top),vy=speed*Math.sin(top),y0=this.y;
      const slope=i=>top*ease((i+1)/ramp*1.25);
      let up=0;for(let i=0;i<ramp;i++)up+=Math.sin(slope(i));
      // The flight that ends drop metres below the top of the ramp.
      const plan=drop=>{
        const t=(vy+Math.sqrt(Math.max(0,vy*vy+2*GRAVITY*drop)))/GRAVITY,far=vx*t,gap=Math.max(5,far-early);
        const down=Math.atan((vy-GRAVITY*t)/vx),lean=down*.82,flat=Math.round(far-gap)+4;
        const at=-drop-.35-Math.tan(down)*(far-gap)*.82;let end=at+Math.sin(lean)*flat;
        for(let i=0;i<land;i++)end+=Math.sin(lean*(1-ease((i+1)/land)));
        return {gap,lean,flat,at,end};
      };
      let a=-vy*vy/2/GRAVITY,b=90;
      for(let k=0;k<40;k++){const m=(a+b)/2;if(up+plan(m).end>rise)a=m;else b=m}
      const {gap,lean,flat,at}=plan((a+b)/2),from=this.at+ramp;
      for(let i=0;i<ramp;i++){this.th=slope(i);this.move();this.put()}
      const base=this.y;let gone=0;
      while(gone<gap){
        this.th=Math.atan((vy-GRAVITY*gone/vx)/vx);
        const d=Math.min(STEP,(gap-gone)/Math.cos(this.th)+1e-6);
        this.move(d);gone+=d*Math.cos(this.th);
        this.y=base+vy*(gone/vx)-GRAVITY*(gone/vx)**2/2;
        this.put(0,0,{gap:1,rail:0});
      }
      this.y=base+at;this.th=lean;this.rail=rail;
      this.put(0,0,{cut:1});
      for(let i=0;i<flat;i++){this.move();this.put()}
      for(let i=0;i<land;i++){this.th=lean*(1-ease((i+1)/land));this.move();this.put()}
      this.th=0;this.y=y0+rise;this.jumps=this.jumps||[];this.jumps.push([from,gap]);
      return this;
    }
    // Pieces that lie on the road that was just drawn or is about to follow.
    boost(x=0,w=0,len=8){this.pads.push({i:this.at+2,len,x,w});return this}
    gate(){this.gates.push(this.at+2);return this}
    // A row of stars over the next metres. Optionally drifting sideways or floating in an arc.
    star(count,gap=8,x0=0,x1=x0,arc=0,skip=4){
      for(let j=0;j<count;j++){
        const u=count>1?j/(count-1):.5;
        this.stars.push({i:this.at+skip+Math.round(j*gap),x:x0+(x1-x0)*u,h:1.15+arc*4*u*(1-u)});
      }
      return this;
    }
    prop(kind,x,size=1,turn=0,ahead=0){this.props.push({kind,i:this.at+ahead,x,size,turn});return this}
    on(mat){this.mat=mat;return this}
    rails(n){this.rail=n;return this}
    // Raise the sides so the road becomes a slide.
    bowl(depth,len=20){
      const from=this.tub;
      for(let i=0;i<len;i++){this.tub=from+(depth-from)*ease((i+1)/len);this.move();this.put()}
      return this;
    }
  }

  // Turn the drawn rows into flat arrays with exact directions and curvature.
  function build(def){
    const pen=new Pen();pen.y=def.y??.2;pen.mat=def.world===3?'cloud':'road';pen.go(24);def.path(pen);pen.gates.push(pen.at+2);pen.go(58);
    const rows=pen.rows,n=rows.length,tr={n,def,finish:pen.gates.at(-1),pads:pen.pads,gates:pen.gates,props:pen.props,jumps:pen.jumps||[],start:14};
    for(const k of ['P','T','U','R'])tr[k]=new Float64Array(n*3);
    for(const k of ['hw','kn','kg','tub','S'])tr[k]=new Float64Array(n);
    for(const k of ['gap','rail'])tr[k]=new Uint8Array(n);
    tr.mat=rows.map(r=>r.mat);
    const set=(a,i,v)=>{a[3*i]=v[0];a[3*i+1]=v[1];a[3*i+2]=v[2]};
    const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
    const unit=v=>{const l=Math.hypot(...v)||1;return [v[0]/l,v[1]/l,v[2]/l]};
    const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
    const ts=[];
    // A landing is not joined to the flight before it.
    const joined=i=>i>0&&!rows[i].cut;
    rows.forEach((r,i)=>{
      const a=joined(i)?rows[i-1]:r,b=i+1<n&&joined(i+1)?rows[i+1]:r;
      const t=unit(sub(b.p,a.p)),u=unit(sub(r.u,t.map(v=>v*dot(r.u,t))));
      ts.push(t);
      set(tr.P,i,r.p);set(tr.T,i,t);set(tr.U,i,u);set(tr.R,i,cross(t,u));
      tr.hw[i]=r.hw;tr.tub[i]=r.tub;tr.gap[i]=r.gap?1:0;tr.rail[i]=r.rail;
      tr.S[i]=i?tr.S[i-1]+(joined(i)?Math.hypot(...sub(r.p,rows[i-1].p)):.5):0;
    });
    const raw=ts.map((t,i)=>{
      const a=joined(i)?i-1:i,b=i+1<n&&joined(i+1)?i+1:i,d=Math.max(.5,tr.S[b]-tr.S[a]);
      return sub(ts[b],ts[a]).map(v=>v/d);
    });
    for(let i=0;i<n;i++){
      // Average over neighbours, so a small kink never throws the car off the road.
      let k=[0,0,0],m=0;
      for(let j=Math.max(0,i-2);j<=Math.min(n-1,i+2);j++){
        if(tr.gap[j]!==tr.gap[i])continue;
        k=k.map((v,q)=>v+raw[j][q]);m++;
      }
      k=k.map(v=>v/m);
      tr.kn[i]=dot(k,tr.U.subarray(3*i,3*i+3));tr.kg[i]=dot(k,tr.R.subarray(3*i,3*i+3));
    }
    tr.length=tr.S[tr.finish]-tr.S[tr.start];
    tr.stars=pen.stars.map(s=>({...s,pos:point(tr,s.i,s.x,s.h)}));
    let low=[1e9,1e9,1e9],high=[-1e9,-1e9,-1e9];
    for(let i=0;i<n;i++)for(let q=0;q<3;q++){low[q]=Math.min(low[q],tr.P[3*i+q]);high[q]=Math.max(high[q],tr.P[3*i+q])}
    tr.low=low;tr.high=high;
    return tr;
  }
  // World position of a spot x metres right of the centre line and h above the road.
  function point(tr,i,x=0,h=0,out=[0,0,0]){
    i=lim(i,0,tr.n-1);const a=Math.min(tr.n-2,Math.floor(i)),f=i-a,y=h+tr.tub[a]*x*x*.5;
    for(let q=0;q<3;q++){
      const j=3*a+q,k=j+3,g=(A)=>A[j]+(A[k]-A[j])*f;
      out[q]=g(tr.P)+g(tr.R)*x+g(tr.U)*y;
    }
    return out;
  }
  return {Pen,build,point,RAD,GRAVITY,ease,lim,table};
})();

/* The courses. Four worlds of three, each a little harder than the one before.
   time: bronze, silver and gold in seconds. Bronze opens the next course. */
Tracks.levels=[
  // De bloementuin: wide roads with soft rails everywhere.
  {id:'tuinpad',name:'Het tuinpad',world:0,time:[24,22,20],path:p=>p
    .prop('cottage',-26,1.35,100,34).star(5,9).go(60).boost().go(34).right(72,60,{bank:10}).star(4,8,-2,2).go(36).gate()
    .prop('windmill',-46,1.5,60,40).left(118,54,{bank:12}).star(4,8).go(34,5).go(40,-5).gate().boost().go(34)
    .right(78,58,{bank:12}).star(4,8,2,-2).go(30).left(40,70).go(40)},
  {id:'slakkenhuis',name:'Het slakkenhuis',world:0,time:[32,30,28],path:p=>p
    .star(3,8).go(46).prop('snail',44,4,-60,40).right(180,62,{bank:10,dh:5}).star(4,8).right(180,48,{bank:14,dh:5}).gate().right(180,36,{bank:18,dh:4}).star(4,8)
    .go(30).gate().boost().go(70).star(5,9).go(64,-10).left(80,46,{bank:12,dh:-4}).go(20).gate().boost().go(20).waves(3,26,1.1).star(3,9).go(40)},
  {id:'looping',name:'De vlinderlooping',world:0,time:[26,24,23],path:p=>p
    .star(3,8).go(44).boost().go(26).loop(11,1).star(4,9).go(34).gate().prop('windmill',-30,1.4,120,30).left(95,46,{bank:14}).go(24,4).right(125,42,{bank:16}).go(30,-4).gate()
    .boost().go(24).jump({angle:10,speed:41}).star(4,8).go(20).left(75,48,{bank:12}).gate().star(3,8).go(24).right(60,50,{bank:12}).boost().go(56)},
  // Het herfstbos: jumps, wooden bridges and a slide.
  {id:'eekhoorn',name:'De eekhoornsprong',world:1,time:[29,27,26],path:p=>p
    .go(36).boost().go(22).jump({angle:10,speed:41}).star(3,8).go(6).right(84,44,{bank:14}).gate().go(26).boost().go(22).star(3,9,0,0,3,18).jump({angle:13,speed:43})
    .left(155,42,{bank:20}).gate().star(3,8).go(20,3).boost().go(22).jump({angle:14,speed:44,rise:-3}).right(76,44,{bank:14}).gate().go(18).boost().go(20)
    .on('wood').jump({angle:12,speed:43}).jump({angle:12,speed:43}).on('road').star(4,8).left(50,56,{bank:8}).go(44)},
  {id:'molen',name:'Rondje molen',world:1,time:[35,33,31],path:p=>p
    .star(4,8).go(16).go(60,7.5).prop('windmill',-52,2.3,-30,0).left(270,52,{bank:14}).gate().on('wood').star(4,9).go(66).on('road').right(270,44,{bank:16,dh:-7.5}).gate()
    .boost().star(4,9).go(50).narrow(5.5).left(48,34).right(96,30,{bank:10}).left(48,34).narrow(7).gate().boost().go(30).right(90,48,{bank:14}).star(4,8).go(50)},
  {id:'glijbaan',name:'De bladerglijbaan',world:1,y:38,time:[33,31,29],path:p=>p
    .go(30).star(4,9).go(44,-7).bowl(.055).left(110,44,{dh:-4}).star(3,8).go(20).right(150,38,{dh:-5}).gate().star(3,8).go(24,-3).left(160,36,{dh:-5}).go(20).bowl(0)
    .gate().boost().go(24).jump({angle:12,speed:43,rise:-7}).star(3,8).right(120,40,{bank:18,dh:-3}).gate().bowl(.055).go(20,-2).left(90,36).right(90,36).bowl(0).boost().go(60,-1.6)},
  // Het toverbos: night, rainbow road and a corkscrew.
  {id:'maanboog',name:'De maanboog',world:2,time:[32,30,29],path:p=>p
    .star(4,9).go(50).boost().go(24).left(130,74,{bank:26}).star(5,9,-2,2).go(20).gate().boost().go(24).screw(88,1).go(20).right(170,60,{bank:28}).star(5,9).gate()
    .go(20).waves(4,28,1.3).left(100,40,{bank:20}).gate().boost().go(24).star(3,10,0,0,3,22).jump({angle:14,speed:44}).go(40)},
  {id:'sterrenregen',name:'Sterrenregen',world:2,time:[35,33,31],path:p=>p
    .star(4,9).go(40).boost().go(24).loop(12,1).go(24).loop(12,-1).gate().go(20).right(110,42,{bank:18}).star(4,8).go(46,5).go(10).boost().go(22).star(4,10,0,0,3,22).jump({angle:14,speed:44,rise:-5})
    .gate().left(140,36,{bank:20}).narrow(5.5).go(20).right(70,30,{bank:10}).left(70,30,{bank:10}).narrow(7).gate().boost().go(24).star(4,10,0,0,3,22).jump({angle:15,speed:45}).left(80,44,{bank:14}).go(20).boost().go(50)},
  {id:'kasteel',name:'De kasteeltoren',world:2,time:[41,39,37],path:p=>p
    .star(3,9).go(44).prop('castle',56,2.2,-90,40).right(180,58,{bank:12,dh:7}).star(3,9).right(180,48,{bank:16,dh:7}).gate().right(180,40,{bank:18,dh:6}).star(3,8)
    .go(20).left(90,40,{bank:14}).gate().boost().go(24).star(4,11,0,0,3,24).jump({angle:12,speed:44,rise:-15}).go(16).left(120,40,{bank:18,dh:-3}).gate()
    .on('wood').narrow(5).go(30).right(60,34).left(60,34).narrow(7).on('road').boost().go(24).screw(84,-1).go(40)},
  // Het wolkenrijk: high above the clouds, with fewer rails.
  {id:'regenboog',name:'De regenboogbrug',world:3,y:20,time:[29,27,26],path:p=>p
    .star(3,9).go(44).boost().go(20).on('rainbow').star(6,14).go(90,16).go(90,-16).on('cloud').gate().left(120,44,{bank:18}).rails(0).go(30).rails(3).boost().go(22)
    .jump({angle:12,speed:43}).gate().on('rainbow').right(200,50,{bank:24,dh:8}).star(5,9).on('cloud').go(20).gate().boost().go(22).jump({angle:12,speed:44,rise:-6}).left(90,44,{bank:14}).star(4,8).go(44)},
  {id:'ijswolk',name:'De ijswolk',world:3,y:24,time:[35,33,32],path:p=>p
    .star(3,9).go(50).on('ice').left(80,56).go(26).right(110,50,{bank:8}).star(3,9).gate().on('cloud').go(20).boost().go(24).jump({angle:12,speed:43}).gate()
    .on('ice').star(3,9).go(24).left(150,44,{bank:12}).go(20).right(100,44,{bank:8}).on('cloud').gate().go(20).on('rainbow').loop(11,1).on('ice').go(20).right(60,60).left(60,60).star(4,9).on('cloud').boost().go(60)},
  {id:'eenhoorn',name:'De eenhoornvlucht',world:3,y:30,time:[48,43,40],path:p=>p
    .star(3,9).go(40).boost().go(24).on('rainbow').loop(12,1).on('cloud').go(20).left(100,44,{bank:18}).gate().boost().go(24).star(4,11,0,0,3,22).jump({angle:14,speed:44,rise:-5})
    .right(140,42,{bank:20}).gate().on('rainbow').boost().go(20).screw(90,1).on('ice').go(30).left(90,50,{bank:10}).on('cloud').gate().rails(0).narrow(5.5).go(20).right(60,40).left(60,40).narrow(7).rails(3)
    .gate().boost().go(24).star(4,11,0,0,3,22).jump({angle:14,speed:44}).on('rainbow').right(200,46,{bank:26,dh:8}).star(5,9).gate().on('cloud').go(20).boost().go(24).jump({angle:14,speed:45,rise:-8}).go(20).boost().go(50)}
];
if(typeof module==='object')module.exports=Tracks;
