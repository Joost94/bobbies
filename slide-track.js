'use strict';
// Glijbaan, part 1. The course of the slide: a chute that a pen draws from high in space down to a swimming pool.
// No drawing and no page elements in here, so a script can ride every slide. Distances are metres, angles in the courses are degrees.
const Slides=(()=>{
  const RAD=Math.PI/180,TAU=Math.PI*2,G=20,PACE=29,WATER=1.9;
  const lim=(x,a=0,b=1)=>x<a?a:x>b?b:x,ease=u=>(u=lim(u))*u*(3-2*u),mix=(a,b,k)=>a+(b-a)*k;
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],plus=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=v=>{const l=Math.hypot(...v)||1;return [v[0]/l,v[1]/l,v[2]/l]};

  /* The pen moves through space and puts down one row for every metre: the lowest point of the chute, which way is up,
     the radius of the round bottom and how far its sides go up (lip, measured from the lowest point). */
  class Pen{
    constructor(){
      this.p=[0,0,0];this.psi=0;this.th=-9*RAD;this.q=0;this.want=this.th;
      this.r=3.8;this.lip=66*RAD;this.aim={r:3.8,lip:66*RAD};this.lean=.5;this.look=0;
      this.rows=[];this.items=[];this.jumps=[];this.loops=[];
    }
    get at(){return this.rows.length}
    axes(){const {psi,th}=this,sp=Math.sin(psi),cp=Math.cos(psi),st=Math.sin(th),ct=Math.cos(th);return {f:[sp*ct,st,-cp*ct],u:[-sp*st,ct,cp*st],r:[cp,0,sp]}}
    put(more,p=this.p,u=this.axes().u){
      this.r+=lim(this.aim.r-this.r,-.09,.09);this.lip+=lim(this.aim.lip-this.lip,-9*RAD,9*RAD);
      this.rows.push({p:[...p],u,r:this.r,lip:this.lip,look:this.look,lean:this.lean,...more});
    }
    // One metre further. The slope swings softly to the slope that is wanted; bend is the bend to the right, one over the radius.
    step(bend=0,more){
      const W=.12;this.q+=(this.want-this.th)*W*W-2*W*this.q;this.th+=this.q;this.psi+=bend/Math.cos(this.th);
      this.p=plus(this.p,this.axes().f);this.put(more);
    }
    slope(deg){if(deg!==undefined)this.want=deg*RAD;return this}
    go(len,deg){this.slope(deg);for(let i=0;i<len;i++)this.step();return this}
    // A bend grows and fades away gently, so nobody is thrown sideways at once.
    turn(side,deg,radius,down){
      this.slope(down);const all=deg*RAD,top=1/radius,rate=top/Math.min(16,all*radius*.42);let gone=0;
      while(gone<all-1e-4){const k=Math.min(top,Math.sqrt(2*rate*gone+4e-6),Math.sqrt(2*rate*(all-gone)+4e-6)),d=Math.min(k,all-gone);gone+=d;this.step(side*d*Math.cos(this.th))}
      return this;
    }
    left(a,r,o){return this.turn(-1,a,r,o)}
    right(a,r,o){return this.turn(1,a,r,o)}
    calm(){for(let i=0;i<40&&(Math.abs(this.q)>.0012||Math.abs(this.want-this.th)>.02);i++)this.step();this.q=0;return this}
    // Round and round upside down. The way out lies beside the way in. hold: the slide keeps its rider.
    loop(radius=12,side=1){
      this.calm();const from=this.th,first=this.at,{r:right}=this.axes(),low=1/(radius*1.75),rate=low/12,far=2*this.aim.r+3.4;let a=0;
      while(a<TAU-1e-3){
        const bend=1/(radius*(1.3+.45*Math.cos(a))),k=Math.min(bend,Math.sqrt(2*rate*a+1e-5),Math.sqrt(2*rate*(TAU-a)+1e-5));
        a=Math.min(TAU,a+k);this.th=from+a;this.p=plus(this.p,this.axes().f);this.put({hold:1},plus(this.p,right,side*far*ease(a/TAU*1.24-.12)));
      }
      this.th=from;this.p=plus(this.p,right,side*far);this.loops.push({from:first,to:this.at,kind:'loop'});return this;
    }
    // A corkscrew: the chute rolls once around a line above it.
    screw(side=1,len=74,high=4.6){
      this.calm();const first=this.at,{f,u,r}=this.axes(),n=Math.round(len);
      for(let i=1;i<=n;i++){
        const t=i/n,e=.16,a=TAU*side*(t<e?t*t/2/e:t>1-e?1-e-(1-t)**2/2/e:t-e/2)/(1-e),up=u.map((v,q)=>v*Math.cos(a)+r[q]*Math.sin(a));
        this.p=plus(this.p,f);this.put({hold:1},this.p.map((v,q)=>v+high*(u[q]-up[q])),up);
      }
      this.loops.push({from:first,to:this.at,kind:'screw'});return this;
    }
    waves(count,len=38,high=9){
      this.calm();const base=this.th;
      for(let i=0,n=Math.round(count*len);i<n;i++){this.th=base+high*RAD*Math.sin((i+1)/len*TAU)*ease(Math.min(i,n-i)/len*2);this.p=plus(this.p,this.axes().f);this.put()}
      this.th=base;this.q=0;return this;
    }
    /* The slide stops and goes on further down. The rows in between follow the flight of a rider at the given speed.
       The other part starts a little early, low and wide, which leaves room for slower and faster jumps. */
    jump({up=2,speed=30,land=37,early=9}={}){
      const from=this.at,a0=this.th,ramp=26,top=up*RAD,wide=this.aim.r;this.q=0;
      for(let i=1;i<=ramp;i++){this.th=mix(a0,top,ease(i/ramp));this.p=plus(this.p,this.axes().f);this.put()}
      const lip=this.at-1,base=this.p,{f}=this.axes(),level=unit([f[0],0,f[2]]),vx=speed*Math.cos(top),vy=speed*Math.sin(top),tan=Math.tan(land*RAD);
      const time=(vy+vx*tan)/G,far=vx*time,high=x=>vy*x/vx-G*(x/vx)**2/2,lean=Math.atan(tan*.9),start=far-early,line=x=>high(far)-.3-(x-far)*Math.tan(lean);
      let x=0;
      while(x<start){
        this.th=Math.atan((vy-G*x/vx)/vx);x=Math.min(start,x+Math.cos(this.th));const k=ease(x/start);
        // Towards the other side the middle line sinks from the flight to the bottom of the chute.
        this.p=plus(plus(base,level,x),[0,1,0],mix(high(x),line(x),k**3));if(x<start)this.put({gap:1});
      }
      this.r=wide+1.3;this.lip=96*RAD;this.th=-lean;this.want=-lean;this.q=0;this.p=plus(plus(base,level,start),[0,1,0],line(start));this.put({cut:1});
      const to=this.at-1;for(let i=0;i<early+8;i++)this.step();
      this.jumps.push({from,lip,land:to,speed});return this;
    }
    /* ---- What lies in the chute. a: degrees from the lowest point, right is positive. ---- */
    // A row of stars that begins skip metres further and may swing from one side to the other.
    stars(n,from=0,to=from,{gap=4.4,skip=5,high=0,wave=0}={}){
      for(let j=0;j<n;j++){const u=n>1?j/(n-1):.5;this.items.push({kind:'star',i:this.at+skip+j*gap,a:(mix(from,to,u)+wave*Math.sin(u*TAU))*RAD,h:.95+high*4*u*(1-u)})}
      return this;
    }
    // Stars in an arc over the next gap, along the flight of a good jump.
    arc(n=7){this.items.push({kind:'arc',i:this.at,n});return this}
    pad(a=0,skip=3){this.items.push({kind:'pad',i:this.at+skip,a:a*RAD,len:7});return this}
    slime(a=0,skip=3){this.items.push({kind:'slime',i:this.at+skip,a:a*RAD,len:4.5});return this}
    big(a=0,skip=3){this.items.push({kind:'big',i:this.at+skip,a:a*RAD,h:1.3});return this}
    /* ---- How the chute looks: its radius, how high the sides are and what it is made of. ---- */
    wide(r){this.aim.r=r;return this}
    sides(deg){this.aim.lip=deg*RAD;return this}
    tube(on=true){this.aim.lip=(on?180:66)*RAD;this.look=on?2:0;return this}
    on(look){this.look=look;return this}
  }

  // Turns the rows into flat arrays with exact directions and bends. The pool lies at the origin and the slide arrives heading north.
  function build(def){
    const pen=new Pen();def.path(pen);
    const rows=pen.rows,n=rows.length,tr={n,def,jumps:pen.jumps,loops:pen.loops,start:7,end:n-1};
    const last=rows[n-1].p,back=rows[n-9].p,turn=Math.atan2(last[0]-back[0],-(last[2]-back[2])),c=Math.cos(turn),s=Math.sin(turn),spin=v=>[v[0]*c+v[2]*s,v[1],-v[0]*s+v[2]*c];
    for(const r of rows){const p=spin(sub(r.p,last));r.p=[p[0],p[1]+WATER,p[2]+15];r.u=spin(r.u)}
    for(const k of ['P','T','U','R'])tr[k]=new Float64Array(n*3);
    for(const k of ['kr','ku','r','left','right','S'])tr[k]=new Float64Array(n);
    for(const k of ['gap','hold','look'])tr[k]=new Uint8Array(n);
    const joined=i=>i>0&&i<n&&!rows[i].cut,set=(a,i,v)=>{a[3*i]=v[0];a[3*i+1]=v[1];a[3*i+2]=v[2]},ts=[];
    rows.forEach((r,i)=>{
      const a=joined(i)?rows[i-1]:r,b=joined(i+1)?rows[i+1]:r,t=unit(sub(b.p,a.p));ts.push(t);r.u=unit(plus(r.u,t,-dot(r.u,t)));
      tr.S[i]=i?tr.S[i-1]+(joined(i)?Math.hypot(...sub(r.p,rows[i-1].p)):.5):0;
      tr.r[i]=r.r;tr.gap[i]=r.gap?1:0;tr.hold[i]=r.hold?1:0;tr.look[i]=r.look;
    });
    const raw=ts.map((t,i)=>{const a=joined(i)?i-1:i,b=joined(i+1)?i+1:i;return sub(ts[b],ts[a]).map(v=>v/Math.max(.5,tr.S[b]-tr.S[a]))});
    const near=(i,m,f)=>{let t=0,q=0;for(let j=Math.max(0,i-m);j<=Math.min(n-1,i+m);j++)if(rows[j].gap===rows[i].gap){t+=f(j);q++}return t/q};
    const bend=raw.map((_,i)=>[0,1,2].map(q=>near(i,2,j=>raw[j][q])));
    // The chute leans into its bends, but never as far as the rider would like.
    const lean=rows.map((r,i)=>{if(r.hold||r.gap)return 0;const side=cross(ts[i],r.u);return r.lean*Math.atan(PACE*PACE*dot(bend[i],side)/G)});
    // In a bend the outer side is higher. On the higher slides it leaves less room for mistakes.
    const wall=rows.map((r,i)=>{const side=cross(ts[i],r.u),out=Math.atan(PACE*PACE*dot(bend[i],side)/G)*(1-r.lean);return r.hold||r.gap?[0,0]:[Math.max(0,out),Math.max(0,-out)].map(v=>v>.06?Math.min(114*RAD,v*1.15+(def.wall||60)*RAD):0)});
    rows.forEach((r,i)=>{
      for(const [q,k] of ['left','right'].entries())tr[k][i]=r.lip>2.6?r.lip:Math.max(r.lip,near(i,13,j=>Math.max(wall[j][q],r.lip,rows[j].hold?88*RAD:0)));
      const b=r.hold||r.gap?0:near(i,9,j=>lean[j]),side=cross(ts[i],r.u),u=r.u.map((v,q)=>v*Math.cos(b)+side[q]*Math.sin(b));
      set(tr.P,i,r.p);set(tr.T,i,ts[i]);set(tr.U,i,u);set(tr.R,i,cross(ts[i],u));tr.kr[i]=dot(bend[i],cross(ts[i],u));tr.ku[i]=dot(bend[i],u);
    });
    tr.length=tr.S[n-1];tr.top=tr.P[1];tr.items=[];
    for(const j of tr.jumps)j.need=need(tr,j);
    for(const o of pen.items){
      if(o.kind==='arc'){const j=tr.jumps.find(q=>q.lip>o.i);if(j)flight(tr,j,Math.max(j.speed,j.need+2),(p,i,part)=>{const k=Math.floor(part*o.n);if(k>(o.done??-1)&&k<o.n){o.done=k;tr.items.push({kind:'star',i,p:plus(p,[0,1,0],1.1),air:1})}});}
      else if(o.i<n-2){const k=Math.min(n-2,Math.round(o.i));if(!tr.gap[k])tr.items.push({...o,p:point(tr,o.i,o.a,o.h||0)})}
    }
    tr.items.sort((a,b)=>a.i-b.i);tr.stars=tr.items.filter(o=>o.kind==='star').length;
    return tr;
  }
  // Follows a rider who leaves a jump at some speed. see(place, row, part of the way) is told where they are.
  function flight(tr,j,speed,see){
    const at=(a,i)=>[a[3*i],a[3*i+1],a[3*i+2]];let p=at(tr.P,j.lip),v=at(tr.T,j.lip).map(x=>x*speed),i=j.lip;const end=at(tr.P,j.land),along=at(tr.T,j.land),d=1/240;
    for(let t=0;t<6;t+=d){
      v[1]-=G*d;p=plus(p,v,d);while(i<j.land&&dot(sub(p,at(tr.P,i)),at(tr.T,i))>.5)i++;
      const left=dot(sub(end,p),along);see?.(p,i,1-left/Math.max(1,dot(sub(end,at(tr.P,j.lip)),along)));
      if(left<=0)return dot(sub(p,end),at(tr.U,j.land));
    }
    return -99;
  }
  const CATCH=1.35;
  function need(tr,j){let a=8,b=60;for(let k=0;k<22;k++){const m=(a+b)/2;if(flight(tr,j,m)>-CATCH)b=m;else a=m}return b}

  // A spot in the chute: a is the angle from the lowest point, h the height above the surface.
  function point(tr,i,a=0,h=0,out=[0,0,0]){
    i=lim(i,0,tr.n-1);const k=Math.min(tr.n-2,Math.floor(i)),f=i-k,r=mix(tr.r[k],tr.r[k+1],f),x=(r-h)*Math.sin(a),y=r-(r-h)*Math.cos(a);
    for(let q=0;q<3;q++){const j=3*k+q,m=j+3;out[q]=mix(tr.P[j],tr.P[m],f)+mix(tr.R[j],tr.R[m],f)*x+mix(tr.U[j],tr.U[m],f)*y}
    return out;
  }
  return {Pen,build,point,flight,RAD,G,PACE,WATER,CATCH,lim,ease,mix,dot,sub,plus,cross,unit};
})();

/* The three slides, each from a higher place. Every piece is one step of the pen, see Pen above.
   All bends together are a whole number of turns, so the start looks towards the garden too. */
Slides.rides=[
  // From the moon: wide, with high sides and easy jumps.
  {id:'maan',name:'Vanaf de maan',from:'de maan',km:384400,help:1.3,path:p=>p
    .wide(3.9).go(14,-11).stars(9,0,0,{skip:10}).go(62,-35).right(46,76,-30).stars(8,-30,-30,{skip:2}).left(92,66,-28).stars(8,30,30,{skip:2}).right(46,72,-30)
    .pad(0,4).go(28,-33).loop(12,1).stars(6,0).go(32,-30).stars(9,0,0,{skip:4,wave:34}).waves(2,42,9)
    .left(60,56,-28).pad(0,6).go(32,-34).arc(7).jump({up:2,speed:29}).stars(5).go(24,-30)
    .on(1).stars(12,34,-34).right(150,50,-22).stars(9,-34,34).left(120,52,-26).on(0).pad(0,6).go(28,-30).screw(1,78).go(22,-30)
    .stars(5,34,34).go(24,-32).stars(5,-34,-34).go(26,-34).pad(0,4).go(22,-35).arc(8).jump({up:3,speed:31}).go(24,-30)
    .tube().stars(18,0,0,{wave:60}).left(330,46,-20).tube(false).go(28,-30).stars(9,0,0,{wave:34}).waves(2,42,9)
    .right(120,54,-26).stars(8,34,34,{skip:2}).pad(0,4).go(28,-32).loop(12,-1).go(36,-28).loop(12,1).stars(5).go(26,-30)
    .left(110,56,-28).stars(6,-34,-34).pad(0,4).pad(0,24).go(46,-36).arc(9).jump({up:4,speed:34,land:38}).go(22,-30)
    .right(60,56,-26).stars(8,-34,34).left(70,60,-26).stars(6,0).go(42,-32).go(38,-13).go(30,-4)},
  // From Saturn: past the moon, with slime on the floor and a long tube.
  {id:'saturnus',name:'Vanaf Saturnus',from:'Saturnus',km:1.3e9,help:1,wall:44,path:p=>p
    .wide(3.8).go(14,-11).stars(9,0,0,{skip:10}).go(66,-38).left(70,60,-31).stars(8,-34,-34,{skip:2}).right(140,58,-28).stars(9,34,34,{skip:2}).left(70,60,-30)
    .slime(0,4).pad(-30,14).pad(30,14).go(40,-35).arc(8).jump({up:3,speed:31}).stars(5).go(26,-30)
    .waves(2,40,10).right(80,52,-28).pad(0,6).go(28,-33).loop(12,-1).stars(6,0).go(38,-30).loop(13,1).go(26,-30)
    .on(1).stars(14,0,0,{wave:44}).left(200,46,-22).stars(10,34,-34).right(120,46,-25).big(0,8).on(0).pad(0,16).go(30,-32).screw(1,74).go(30,-30)
    .stars(5,-36,-36).slime(24,8).go(30,-32).stars(5,36,36).slime(-24,8).go(30,-34).pad(0,3).go(22,-36).arc(9).jump({up:4,speed:33,land:38}).go(26,-30)
    .tube().stars(26,0,0,{wave:80}).right(450,43,-20).tube(false).go(26,-30).stars(10,0,0,{wave:36}).waves(3,38,10)
    .left(100,48,-27).stars(8,-36,-36,{skip:2}).pad(0,4).go(28,-32).loop(12,1).go(40,-30).screw(-1,72).stars(5).go(26,-31)
    .right(130,50,-27).stars(8,36,36,{skip:2}).left(120,48,-27).slime(0,3).pad(-28,12).pad(28,12).pad(0,26).go(48,-37).arc(9).jump({up:5,speed:35,land:39}).go(26,-30)
    .left(70,50,-27).stars(9,36,-36).right(70,54,-27).big(0,6).stars(6,0,0,{skip:14}).go(44,-33).go(40,-13).go(30,-4)},
  // From the stars: the highest of all, past Saturn and the moon.
  {id:'sterren',name:'Vanaf de sterren',from:'de sterren',km:4e13,help:.8,wall:34,path:p=>p
    .wide(3.7).go(14,-11).stars(9,0,0,{skip:10}).go(74,-40).right(60,52,-32).stars(7,36,36,{skip:2}).left(120,48,-29).stars(9,-36,-36,{skip:2}).right(60,52,-31)
    .slime(-22,6).slime(22,6).pad(0,14).go(44,-36).arc(8).jump({up:3,speed:32}).stars(5).go(28,-31).pad(0,2).go(26,-34).loop(12,1).go(36,-31).loop(12,-1).stars(6,0).go(26,-31)
    .left(110,44,-27).big(-30,4).stars(8,-36,-36,{skip:10}).slime(0,18).go(34,-32).screw(1,70).go(34,-31).screw(-1,70).go(28,-31)
    .on(1).stars(14,0,0,{wave:48}).right(220,42,-22).stars(12,-38,38).left(180,42,-24).on(0).pad(0,5).go(30,-34).pad(0,3).go(24,-37).arc(9).jump({up:4,speed:34,land:38}).go(28,-31)
    .waves(3,37,11).right(70,46,-28).stars(6,38,38).slime(-10,6).go(30,-33).big(0,3).pad(0,14).go(28,-34).loop(13,-1).go(28,-31)
    .tube().stars(24,0,0,{wave:90}).left(380,40,-21).tube(false).go(30,-31).stars(10,0,0,{wave:38}).go(30,-33)
    .right(100,44,-27).stars(7,38,38,{skip:2}).left(100,44,-27).slime(0,3).pad(-30,12).pad(30,12).pad(0,26).go(50,-37).arc(9).jump({up:5,speed:35,land:39}).go(30,-31)
    .pad(0,3).go(28,-33).loop(12,1).go(36,-31).loop(13,1).go(36,-31).loop(12,-1).stars(6,0).go(28,-31)
    .right(160,44,-26).stars(9,38,-38).left(110,44,-27).stars(7,-38,-38,{skip:2}).slime(16,10).go(28,-32).screw(1,68).go(26,-32).pad(0,3).pad(0,24).go(50,-38).arc(10).jump({up:6,speed:37,land:40}).go(30,-31)
    .right(70,48,-26).stars(6,36,36,{skip:2}).left(100,52,-28).big(0,5).stars(7,0,0,{skip:12}).go(44,-34).go(42,-13).go(30,-4)}
];
if(typeof module==='object')module.exports=Slides;
