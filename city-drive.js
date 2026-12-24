'use strict';
// Politie en boefje, part 6. Driving, with a lot of help for small hands, and the way thieves run off. No drawing, so this also runs in Node.
// turn is the angle a car looks at: forwards is (-sin turn, -cos turn), as in three.js. steer 1 is to the right.
const CityDrive=(()=>{
  const M=CityMap,{sin,cos,atan2,abs,min,max,hypot,exp,sign,PI}=Math,clamp=(v,a=-1,b=1)=>max(a,min(b,v));
  // Arwen, River and Bobbie. Speeds in metres per second. wide: how far the middle stays from the kerb.
  const kinds=[
    {top:10.5,turbo:15.5,back:3.5,gas:8,stop:17,turn:2.05,wide:1.05,long:1.3},
    {top:10.2,turbo:15,back:3.5,gas:7.4,stop:16,turn:1.95,wide:1.15,long:1.5},
    {top:8.4,turbo:12,back:2.4,gas:13,stop:22,turn:2.7,wide:.65,long:.5}
  ];
  const look=(dx,dz)=>atan2(-dx,-dz);
  const place=()=>({d:0,nx:0,nz:0,tx:1,tz:0,broad:false,street:null,k:0}),spot=place(),side=place();
  function make(hero,x,z,turn){
    const c={hero,k:kinds[hero],x,z,y:0,turn,speed:0,steer:0,pitch:0,help:1,boost:0,rest:0,path:null,at:0,goal:null,off:0,wait:0,bump:0,events:[],hint:null,odo:0,idle:0};
    ground(c);return c;
  }
  function ground(c){
    const fx=-sin(c.turn),fz=-cos(c.turn),l=c.k.long,a=M.height(c.x+fx*l,c.z+fz*l),b=M.height(c.x-fx*l,c.z-fz*l);c.y=(a+b)/2;c.pitch=atan2(a-b,2*l);
  }
  // chase: the goal walks. Then the driver does not slow down for it, and close by he heads straight for it.
  function aim(c,x,z,chase=false){
    c.chase=chase;
    c.goal=[x,z];c.path=M.route(c.x,c.z,-sin(c.turn),-cos(c.turn),x,z);c.at=0;c.off=0;c.wait=.5;plan(c);
  }
  // Where along the way does the driver have to turn into another street? Bends of the canals do not count.
  function plan(c){
    const P=c.path,n=P.length,D=[];for(let i=0;i<n;i++){const a=P[max(0,i-1)],b=P[min(n-1,i+1)];D.push(look(b[0]-a[0],b[1]-a[1]))}
    // Close by, the way the car looks counts: the route itself starts with a little step to the middle of the street.
    const list=[],first=M.turn(D[min(n-1,10)]-c.turn);let i=6;if(abs(first)>.85&&abs(first)<2.3&&n>8){list.push({i:4,side:first>0?-1:1,self:0});i=14}
    while(i<n-1){
      const d=M.turn(D[min(n-1,i+9)]-D[i]);
      if(abs(d)>.80){let best=i,most=0;for(let q=i;q<min(n-1,i+11);q++){const e=abs(M.turn(D[min(n-1,q+3)]-D[max(0,q-3)]));if(e>most){most=e;best=q}}list.push({i:best,side:d>0?-1:1,self:0});i=best+12}else i++;
    }
    c.turns=list;c.dirs=D;
    // In narrow streets: how much room is there along the way? It may cross from a street to the path beside it.
    c.room=M.tight?P.map(([x,z],i)=>{const q=P[min(n-1,i+1)];return min(M.edge(x,z,side).d,M.edge((x+q[0])/2,(z+q[1])/2,side).d)-.05}):null;
  }
  // i: {left, right, brake, hold, guide}. hold makes the car stop by itself. guide (0 to 1) grows when a child has been looking for a long time:
  // then only the side streets that lead to the goal stay open, and the car follows the way more and more.
  function step(c,i,dt){
    const k=c.k,guide=i.guide||0;let want=(i.right?1:0)-(i.left?1:0);const brake=i.brake||i.left&&i.right;c.events.length=0;
    c.boost=max(0,c.boost-dt);c.rest=max(0,c.rest-dt);c.wait-=dt;c.bump=max(0,c.bump-dt);
    c.idle=want||brake?0:c.idle+dt;c.help+=((want?0:1)-c.help)*(1-exp(-dt*(want?14:M.tight?6:2.6)));

    // How far along the way are we?
    let auto=0,ahead=99,bend=0,off=0;c.hint=null;
    if(c.path){
      const P=c.path,n=P.length;let best=hypot(P[c.at][0]-c.x,P[c.at][1]-c.z);
      for(let q=c.at+1;q<min(n,c.at+9);q++){const d=hypot(P[q][0]-c.x,P[q][1]-c.z);if(d<=best){best=d;c.at=q}}
      ahead=n-1-c.at;
      let to=c.chase&&hypot(c.goal[0]-c.x,c.goal[1]-c.z)<9?c.goal:null,far=Math.round(3.5+abs(c.speed)*.42);
      // The driver looks at a point further along the way. Where a path bends back beside a street, that point must not lie across the grass.
      if(!to)for(;;far--){to=P[min(n-1,c.at+far)];if(!M.tight||far<3||M.edge((to[0]+c.x)/2,(to[1]+c.z)/2,side).d>0)break}
      const need=M.turn(look(to[0]-c.x,to[1]-c.z)-c.turn);
      off=abs(need);auto=clamp(-need*1.9);if(abs(need)>2.3)auto=c.last||sign(auto)||1;c.last=sign(auto);
      bend=abs(M.turn(c.dirs[min(n-1,c.at+9)]-c.dirs[min(n-1,c.at+1)]));
      // Off the route, or driving the other way: think of a new one.
      const wrong=abs(M.turn(c.dirs[c.at]-c.turn))>1.75;c.off=best>5.2||wrong&&ahead>5?c.off+dt:0;
      if(c.off>(best>9?.05:.7)&&c.wait<0){aim(c,...c.goal,c.chase);c.off=0;c.events.push(['route'])}
      // The next turn to announce.
      for(const t of c.turns){
        const d=t.i-c.at;if(d<-3){if(!t.done){t.done=true;c.events.push(['turn',t.self>.1])}continue}
        if(d<24){c.hint={side:t.side,far:max(0,d)};if(d<11&&want===t.side)t.self+=dt}break;
      }
      if(abs(need)>2.2&&ahead>4)c.hint={side:auto>0?1:-1,far:0,back:true};
      // In a narrow street there is no room for a wide bend: the car turns round on the spot.
      if(M.tight){if(abs(need)<.7||want&&sign(auto)!==want)c.swing=0;else if(abs(need)>2&&c.speed>-.3&&(!want||c.hint?.back))c.swing=sign(auto)||1}
    }

    // An arrow turns into a side street if there is one on that side. If not, the car only moves over to that side of the street.
    const fx=-sin(c.turn),fz=-cos(c.turn),rx=-fz,rz=fx,here=M.edge(c.x,c.z,spot),broad=here.broad;let mine=want;
    // Narrow side streets are easy to miss. Whoever presses the arrow that lights up is led into it.
    const led=M.tight&&want&&c.hint&&c.hint.side===want&&c.hint.far<12;
    if(want&&!broad&&c.speed>-.3&&!(c.hint?.back&&c.hint.side===want)){
      let open=0;for(const q of [1.2,3.0,4.8])if(M.edge(c.x+fx*q+rx*want*6.6,c.z+fz*q+rz*want*6.6,side).d>.5)open++;
      if(guide>.45&&!(c.hint&&c.hint.side===want&&c.hint.far<9))open=0;
      if(open<2){
        const {tx,tz}=here,s=fx*tx+fz*tz>=0?1:-1;
        // How much room is left on that side?
        const room=clamp((M.edge(c.x+rx*want*(k.wide+1.6),c.z+rz*want*(k.wide+1.6),side).d+1.6)/1.6,0,1);
        mine=clamp(-M.turn(look(tx*s,tz*s)-want*.50*room-c.turn)*2.6);
      }
      if(led&&(open<2||c.hint.far>3))mine=want*max(want*mine,want*auto);
    }
    // No headway for a while, with nobody at the wheel? Then something narrow is in the way, and the soft kerb gives way for a moment.
    if(M.tight){
      const s=c.still||(c.still={x:c.x,z:c.z,t:0,free:0});s.free=max(0,s.free-dt);s.t+=dt;
      if(want&&!led||i.hold||brake||!c.path){s.x=c.x;s.z=c.z;s.t=0}else if(s.t>2){if(hypot(c.x-s.x,c.z-s.z)<2.2)s.free=1.2;s.x=c.x;s.z=c.z;s.t=0}
    }
    let wide=k.wide;if(c.room)for(let q=max(0,c.at-3);q<min(c.room.length,c.at+4);q++)wide=min(wide,c.room[q]);
    const free=c.still?.free>0,own=(1-c.help)*(1-guide*.7);wide=free?min(wide,-.55):max(wide,-.55);let steer=(1-own)*auto+own*mine;
    // Look a little ahead: near the edge of the street the car steers along with it by itself.
    const L=2.2+max(0,c.speed)*.30,e=M.edge(c.x+fx*L,c.z+fz*L,spot);
    if(e.d<k.wide+1.1&&c.speed>0&&!free){
      const w=clamp((k.wide+1.1-e.d)/1.7,0,1)*(M.tight&&c.path?1-(led?1:c.help)*.85:1),along=fx*e.nx+fz*e.nz;
      // Which way is it to the middle of the street?
      const q=fx*-e.nz+fz*e.nx,away=q>0?-1:1;if(along<.12)steer=steer*(1-w)+away*w*clamp(.35-along*1.5,0,1);
    }
    if(c.swing)steer=c.swing;
    c.steer+=(steer-c.steer)*(1-exp(-dt*(want?11:8)));

    // Speed. In sharp bends the car goes slower by itself, less so when the driver steers. In narrow streets it waits until it looks the right way.
    const calm=1-min(.46,bend*.40)*(led?1:.35+.65*c.help)-.20*abs(c.steer)-(M.tight?.50*clamp(off-.40,0,1)*(led?1:.25+.75*c.help):0),near=ahead<9&&c.path&&!c.chase?.72:1;
    let goal=c.boost>0?k.turbo*max(.74,calm):k.top*max(.3,calm)*near;
    if(c.swing)goal=min(goal,2.4);if(i.hold)goal=0;else if(brake)goal=c.speed>.4?0:-k.back;
    const rate=goal>c.speed?(c.boost>0?k.gas*1.9:k.gas):brake||i.hold||c.swing?k.stop:k.gas*1.3;
    c.speed+=clamp(goal-c.speed,-rate*dt,rate*dt);if(i.hold&&abs(c.speed)<.05)c.speed=0;
    const grip=c.speed<0?-.7:.42+.58*min(1,c.speed/6.5);if(abs(c.speed)>.15)c.turn-=c.steer*k.turn*(c.swing?1.25:grip)*dt;
    c.x-=sin(c.turn)*c.speed*dt;c.z-=cos(c.turn)*c.speed*dt;c.odo+=abs(c.speed)*dt;

    // The kerb is soft: the car slides along it and turns with it.
    const b=M.edge(c.x,c.z,spot);
    if(b.d<wide){
      const deep=wide-b.d,gx=-sin(c.turn),gz=-cos(c.turn),head=-(gx*b.nx+gz*b.nz)*sign(c.speed||1);c.x+=b.nx*deep;c.z+=b.nz*deep;
      if(head>0&&!c.swing){
        const tx=-b.nz,tz=b.nx,s=gx*tx+gz*tz>=0?1:-1,to=look(tx*s*sign(c.speed||1),tz*s*sign(c.speed||1));c.turn+=clamp(M.turn(to-c.turn),-1,1)*min(1,dt*(3+head*5));
        if(head>.62&&abs(c.speed)>5&&!c.bump){c.bump=1.2;c.speed*=.55;c.events.push(['bump',c.x-b.nx,c.z-b.nz])}else c.speed*=1-min(.5,head*dt*1.4);
      }
    }
    c.left=ahead;ground(c);
  }

  /* ---- Thieves ------------------------------------------------------------------------------ */
  // A thief runs from crossing to crossing, away from Bobbie. He never gets far: he slows down to tease, and he gets tired.
  function thief(node,rnd,level=0){
    const n=M.nodes[node],t={x:n.x,z:n.z,y:0,turn:0,speed:0,path:[[n.x,n.z]],at:0,to:node,from:-1,t:0,scare:0,dash:0,free:0,tease:0,rnd,level,mood:'run'};return t;
  }
  function choose(t,me){
    const here=M.nodes[t.to];let best=-1e9,pick=null;
    for(const [id] of here.next){
      const n=M.nodes[id],fx=n.x-here.x,fz=n.z-here.z,l=hypot(fx,fz)||1,mx=me.x-here.x,mz=me.z-here.z,q=hypot(mx,mz)||1;
      const s=hypot(n.x-me.x,n.z-me.z)*.5-(fx*mx+fz*mz)/l/q*26-(id===t.from?30:0)-(n.cost||0)+t.rnd()*16;if(s>best){best=s;pick=id}
    }
    const n=M.nodes[pick],last=t.path[t.path.length-1],more=M.route(last[0],last[1],-sin(t.turn),-cos(t.turn),n.x,n.z);
    t.path=t.path.slice(max(0,t.at-1)).concat(more.slice(1));t.at=min(1,t.at);t.from=t.to;t.to=pick;
  }
  function flee(t,me,dt){
    t.t+=dt;t.scare=max(0,t.scare-dt);t.dash=max(0,t.dash-dt);t.free=max(0,t.free-dt);const d=hypot(t.x-me.x,t.z-me.z);
    while(t.path.length-1-t.at<14)choose(t,me);
    const fast=[5.5,5.9,6.3][min(2,t.level)]*max(.78,1-t.t*.005)*(t.t>45?.62:1);
    // Close: run. Further off: slower. Far away: turn round and wave.
    let goal=t.dash?9.2:t.scare?2.2:d<7?fast:d<15?fast*.80:d<24?fast*.52:0;t.tease=goal===0?t.tease+dt:0;t.mood=t.scare?'scare':goal===0?'tease':'run';
    t.speed+=clamp(goal-t.speed,-9*dt,9*dt);
    let go=t.speed*dt;while(go>0&&t.at<t.path.length-1){const [x,z]=t.path[t.at+1],l=hypot(x-t.x,z-t.z);if(l<=go){t.x=x;t.z=z;t.at++;go-=l}else{t.x+=(x-t.x)/l*go;t.z+=(z-t.z)/l*go;go=0}}
    const to=t.path[min(t.path.length-1,t.at+3)],want=t.mood==='tease'?look(me.x-t.x,me.z-t.z):look(to[0]-t.x,to[1]-t.z);t.turn+=M.turn(want-t.turn)*min(1,dt*9);t.y=M.height(t.x,t.z);return d;
  }
  return {kinds,make,aim,step,thief,flee,look,ground};
})();
if(typeof module!=='undefined')module.exports=CityDrive;
