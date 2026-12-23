'use strict';
// Bobbies Blokkenwereld, part 1: which block stands where, the island and how a world is kept.
// Nothing is drawn in this file, so it can be tested without a screen.
const BlockWorld=(()=>{
  // 24 by 24 columns. Rock that nobody can dig, then three layers of earth and one of grass. Building starts at TOP.
  const N=24,H=32,LOW=6,TOP=10,CELLS=N*N*H;
  const at=(x,y,z)=>x+N*(z+N*y),spot=i=>[i%N,i/(N*N)|0,(i/N|0)%N];
  const inside=(x,y,z)=>x>=0&&y>=0&&z>=0&&x<N&&y<H&&z<N;
  const sides=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
  // Where a piece looks: turn 0 to +z, 1 to +x, 2 to -z, 3 to -x.
  const compass=[[0,1],[1,0],[0,-1],[-1,0]];

  // The number of a kind is saved with every world, so it never changes. Add new kinds with a new number.
  // cube 1 hides what is behind it, cube 2 is glass. pass: heroes walk through it. solo: never carries the paint of a hero.
  const kinds=[];
  for(const [id,key,label,more] of [
    [1,'gras','Gras',{cube:1}],[2,'aarde','Aarde',{cube:1}],[3,'rots','Rots',{cube:1,fixed:true}],[4,'hout','Hout',{cube:1}],
    [5,'baksteen','Baksteen',{cube:1}],[6,'steen','Steen',{cube:1}],[7,'glas','Glas',{cube:2}],[8,'water','Water',{water:true}],
    [9,'bloemen','Bloemen',{cube:1}],[10,'snoep','Snoep',{cube:1}],[11,'regenboog','Regenboog',{cube:1}],[12,'wolk','Wolk',{cube:1}],
    [13,'koek','Koek',{cube:1}],[14,'ster','Ster',{cube:1,light:9}],[15,'zand','Zand',{cube:1}],[16,'sneeuw','Sneeuw',{cube:1}],
    [30,'deur','Deur',{high:2,pass:true,turns:true}],[31,'deurtop','Deur',{pass:true}],[32,'raam','Raam',{window:true,light:5}],[33,'dak','Dak',{}],
    [34,'torendak','Torendak',{}],[35,'trap','Trap',{turns:true,run:true}],[36,'glijbaan','Glijbaan',{turns:true,run:true}],[37,'hek','Hek',{}],
    [38,'lamp','Lamp',{light:13}],[39,'boom','Boom',{high:3,kinds:4}],[40,'boomtop','Boom',{pass:true}],[41,'vlag','Vlag',{pass:true}],
    [42,'mand','Hondenmand',{pass:true,turns:true}],[43,'trampoline','Trampoline',{}],[44,'ei','Dino-ei',{found:true}],[45,'klimrek','Klimrek',{climb:true}],
    [46,'bed','Bed',{turns:true}],[47,'tafel','Tafel',{}],[48,'stoel','Stoel',{turns:true}],[49,'taart','Taart',{}],[50,'schat','Schatkist',{found:true,turns:true}]
  ])kinds[id]={id,key,label,...more};
  const id=Object.fromEntries(kinds.filter(Boolean).map(k=>[k.key,k.id]));
  const cube=new Uint8Array(64),light=new Uint8Array(64);
  kinds.forEach(k=>{cube[k.id]=k.cube||0;light[k.id]=k.light||0});

  // Thirteen paints. Number 0 is the block's own colour.
  const paints=[null,'#ff3f52','#ff8a24','#ffd22e','#9be03c','#2fb457','#2fd0c8','#38a8ff','#4a5cf0','#a45cf5','#ff77c2','#9a6238','#fffaf0','#3b3458'];

  /* ---- The island ----------------------------------------------------------------------- */
  const random=seed=>()=>(seed=(seed*16807)%2147483647)/2147483647;
  // The shore is a wobbly circle, and the rock below gets narrower.
  function reach(x,z,seed){
    const a=Math.atan2(z,x);return 8.7+.55*Math.sin(3*a+seed)+.42*Math.sin(5*a+seed*2.3)+.2*Math.sin(8*a-seed);
  }
  function columns(seed,shrink=0){
    const on=new Uint8Array(N*N);
    for(let z=0;z<N;z++)for(let x=0;x<N;x++){const u=x+.5-N/2,v=z+.5-N/2;on[x+N*z]=Math.hypot(u,v)<reach(u,v,seed)-shrink?1:0}
    return on;
  }

  function create(){
    const kind=new Uint8Array(CELLS),tint=new Uint8Array(CELLS),turn=new Uint8Array(CELLS);
    const w={kind,tint,turn,seed:1,soil:'gras',plan:null,goal:null,past:[],future:[],beasts:[],night:false};
    let log=null;
    w.get=(x,y,z)=>inside(x,y,z)?kind[at(x,y,z)]:0;
    // Every change goes through set(), so it can be undone.
    w.set=(i,k,t=0,r=0)=>{
      if(kind[i]===k&&tint[i]===t&&turn[i]===r)return;
      log?.push([i,kind[i],tint[i],turn[i],k,t,r]);kind[i]=k;tint[i]=t;turn[i]=r;
    };
    w.put=(x,y,z,key,t=0,r=0)=>{if(inside(x,y,z))w.set(at(x,y,z),typeof key==='number'?key:id[key],t,r)};
    // Runs work() as one step for the undo button and gives back which cells changed.
    w.step=work=>{
      log=[];try{work()}finally{const done=log;log=null;
        if(done.length){w.past.push(done);if(w.past.length>200)w.past.shift();w.future.length=0}
        w.last=done.map(c=>c[0]);
      }
      return w.last;
    };
    const travel=(from,to,o)=>{
      const step=from.pop();if(!step)return null;
      for(const c of o?step:[...step].reverse()){kind[c[0]]=c[o+1];tint[c[0]]=c[o+2];turn[c[0]]=c[o+3]}
      to.push(step);return step.map(c=>c[0]);
    };
    w.undo=()=>travel(w.past,w.future,0);w.redo=()=>travel(w.future,w.past,3);
    // The rock under the island is never saved, only made again.
    w.ground=(seed,soil='gras')=>{
      w.seed=seed;w.soil=soil;kind.fill(0);tint.fill(0);turn.fill(0);
      const r=random(seed*977+13);
      for(let y=0;y<TOP;y++){
        const on=columns(seed,y>=LOW?0:[7.6,5.6,3.8,2.4,1.2,.45][y]);
        for(let z=0;z<N;z++)for(let x=0;x<N;x++)if(on[x+N*z])kind[at(x,y,z)]=y<LOW?3:y===TOP-1?id[soil]:r()<.10?6:soil==='zand'&&y>LOW+1?15:2;
      }
      w.shore=columns(seed);
    };

    /* What belongs together: a door has two halves, a tree three cells, stairs and slides run on. */
    w.whole=i=>{
      const [x,y,z]=spot(i),k=kind[i],list=[i];
      if(k===30)list.push(at(x,y+1,z));
      else if(k===31)list.push(at(x,y-1,z));
      else if(k===39||k===40){
        let b=y;while(b>0&&kind[at(x,b,z)]===40)b--;
        list.length=0;list.push(at(x,b,z));for(let q=1;q<3&&w.get(x,b+q,z)===40;q++)list.push(at(x,b+q,z));
      }else if(k===36){
        const [dx,dz]=compass[turn[i]&3];
        for(const s of [1,-1])for(let q=1;q<H;q++){
          const a=[x+dx*q*s,y-q*s,z+dz*q*s];if(w.get(...a)!==k||turn[at(...a)]!==turn[i])break;list.push(at(...a));
        }
      }
      return list;
    };
    w.solid=(x,y,z)=>{const k=w.get(x,y,z);return !!cube[k]};
    // The height of the highest thing in a column, or 0.
    w.peak=(x,z)=>{for(let y=H-1;y>=0;y--)if(w.get(x,y,z))return y+1;return 0};
    return w;
  }

  /* ---- Where something would land ------------------------------------------------------- */
  // hit: the cell under the finger and the side that was touched. look: the direction of the view on the ground, as a turn.
  // The answer lists the cells that change: [x,y,z,kind,turn], or null when nothing fits.
  const empty=(w,x,y,z)=>inside(x,y,z)&&!w.get(x,y,z);
  const opposite=t=>(t+2)&3;
  function wall(w,x,y,z,nx,nz){
    // A block with air on both sides is a wall, so a door or a window goes into it instead of in front of it.
    return cube[w.get(x,y,z)]&&!cube[w.get(x+nx,y,z+nz)]&&!cube[w.get(x-nx,y,z-nz)]&&y>=TOP;
  }
  function run(w,k,x,y,z,t){
    // Stairs and slides go down from the wall until they reach the floor.
    const [dx,dz]=compass[t],list=[];
    for(let q=0;empty(w,x+dx*q,y-q,z+dz*q);q++){
      list.push([x+dx*q,y-q,z+dz*q,k,t]);
      if(y-q<=0||w.get(x+dx*q,y-q-1,z+dz*q))return list;
    }
    return list.length&&w.get(x+dx*list.length,y-list.length,z+dz*list.length)?list:null;
  }
  function landing(w,k,hit,look,variant=0){
    const [cx,cy,cz]=hit.cell,[nx,ny,nz]=hit.side,x=cx+nx,y=cy+ny,z=cz+nz,kind=kinds[k];
    const facing=nx||nz?compass.findIndex(([a,b])=>a===nx&&b===nz):opposite(look);
    if(k===30||k===32){
      if(ny===0&&wall(w,cx,cy,cz,nx,nz)){
        if(k===32)return [[cx,cy,cz,32,0]];
        let b=cy;while(wall(w,cx,b-1,cz,nx,nz)&&!w.get(cx+nx,b-1,cz+nz))b--;
        if(wall(w,cx,b+1,cz,nx,nz)||empty(w,cx,b+1,cz))return [[cx,b,cz,30,facing],[cx,b+1,cz,31,facing]];
      }
      if(k===30){
        if(!empty(w,x,y,z)||!empty(w,x,y+1,z))return null;
        const full=(a,b)=>cube[w.get(x+a,y,z+b)],t=full(1,0)&&full(-1,0)?(facing&1?0:facing):full(0,1)&&full(0,-1)?(facing&1?facing:1):facing;
        return [[x,y,z,30,t],[x,y+1,z,31,t]];
      }
    }
    if(kind.run){
      if(ny===0){const list=run(w,k,x,y,z,facing);if(list)return list}
      else if(ny===1){
        // On the edge of a wall it starts beside the wall, on a floor it stands alone.
        const order=[facing,(facing+1)&3,(facing+3)&3,look];
        if(cy>=TOP||!w.solid(cx,cy-1,cz))for(const t of order){
          const [dx,dz]=compass[t];if(empty(w,cx+dx,cy,cz+dz)&&!w.get(cx+dx,cy-1,cz+dz)||k===36&&empty(w,cx+dx,cy,cz+dz)&&cy>=TOP){const list=run(w,k,cx+dx,cy,cz+dz,t);if(list&&(list.length>1||k===36))return list}
        }
        if(k===35){
          if(!empty(w,x,y,z))return null;
          // Stairs lean against a block if there is one.
          const t=[opposite(look),0,1,2,3].find(q=>w.solid(x-compass[q][0],y,z-compass[q][1]));
          return [[x,y,z,35,t===undefined?opposite(look):t]];
        }
        for(const t of [(facing+1)&3,(facing+3)&3,facing,look]){
          const [dx,dz]=compass[t],list=[[x,y,z,45,t],[x,y+1,z,45,t],[x+dx,y+1,z+dz,36,t],[x+2*dx,y,z+2*dz,36,t]];
          if(list.every(c=>empty(w,c[0],c[1],c[2]))&&empty(w,x+dx,y,z+dz)&&w.get(x+2*dx,y-1,z+2*dz))return list;
        }
      }
      return empty(w,x,y,z)&&k===35?[[x,y,z,35,facing]]:null;
    }
    if(!empty(w,x,y,z))return null;
    if(k===39){
      if(!empty(w,x,y+1,z)||!empty(w,x,y+2,z))return null;
      const v=variant&3;return [[x,y,z,39,v],[x,y+1,z,40,v],[x,y+2,z,40,v]];
    }
    return [[x,y,z,k,kind.turns?opposite(look):variant&3]];
  }

  /* ---- The roof ------------------------------------------------------------------------- */
  // A roof takes its shape from its neighbours: it rises from every open edge, one block up for every block in.
  // Gives the height of nine points, from (0,0) to (1,1) in half steps.
  function roof(w,x,y,z){
    const same=(a,b)=>{const k=w.get(x+a,y,z+b);return k===33||cube[k]},h=[];
    const open=[!same(1,0),!same(-1,0),!same(0,1),!same(0,-1)];
    for(let j=0;j<3;j++)for(let i=0;i<3;i++){
      const u=i/2,v=j/2;let d=1;
      if(open[0])d=Math.min(d,1-u);if(open[1])d=Math.min(d,u);if(open[2])d=Math.min(d,1-v);if(open[3])d=Math.min(d,v);
      for(const a of [1,-1])for(const b of [1,-1])if(!same(a,b)&&same(a,0)&&same(0,b))d=Math.min(d,Math.max(a>0?1-u:u,b>0?1-v:v));
      h.push(d);
    }
    return {h,open};
  }

  /* ---- Water that runs over an edge ------------------------------------------------------ */
  // Each fall starts at a water block with an open side and nothing below that side.
  function falls(w){
    const list=[];
    for(let i=0;i<CELLS;i++){
      if(w.kind[i]!==8)continue;
      const [x,y,z]=spot(i);
      for(let d=0;d<4;d++){
        const [dx,dz]=compass[d],a=x+dx,b=z+dz;
        const open=(q)=>{const k=w.get(a,q,b);return !k||k===41||k===40};
        if(!open(y)||!open(y-1))continue;
        let q=y-1;while(q>0&&open(q-1))q--;
        const below=q>0?w.get(a,q-1,b):0;
        list.push({x,z,y,d,low:q,end:below===8?'water':below?'ground':'air',sweet:sweet(w,x,y,z),tint:w.tint[i]});
      }
    }
    return list;
  }
  // Water beside candy turns into lemonade, and so does the water that touches it.
  function sweet(w,x,y,z){
    for(const [a,b,c] of sides)if(w.get(x+a,y+b,z+c)===10)return true;
    return false;
  }

  /* ---- Light of lamps ------------------------------------------------------------------- */
  function glow(w){
    const lit=new Uint8Array(CELLS),queue=[];
    for(let i=0;i<CELLS;i++){const l=light[w.kind[i]];if(l){lit[i]=l;queue.push(i)}}
    for(let q=0;q<queue.length;q++){
      const i=queue[q],l=lit[i]-1;if(l<1)continue;
      const [x,y,z]=spot(i);
      for(const [a,b,c] of sides){
        if(!inside(x+a,y+b,z+c))continue;
        const j=at(x+a,y+b,z+c);if(lit[j]>=l||cube[w.kind[j]]===1&&!light[w.kind[j]])continue;
        lit[j]=l;queue.push(j);
      }
    }
    return lit;
  }

  /* ---- Keeping a world ------------------------------------------------------------------ */
  // Runs of the same cell, five letters each: how many (two letters), the kind, the paint, the turn.
  const letters='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  function pack(w){
    let out='';
    for(let i=at(0,LOW,0);i<CELLS;){
      const k=w.kind[i],t=w.tint[i],r=w.turn[i];let n=1;
      while(i+n<CELLS&&n<4095&&w.kind[i+n]===k&&w.tint[i+n]===t&&w.turn[i+n]===r)n++;
      out+=letters[n>>6]+letters[n&63]+letters[k]+letters[t]+letters[r&63];i+=n;
    }
    // The rock below is the same every time. Only what somebody built against it is kept, behind a full stop.
    let more='';for(let i=0;i<at(0,LOW,0);i++)if(w.kind[i]&&w.kind[i]!==3)more+=letters[i>>6]+letters[i&63]+letters[w.kind[i]]+letters[w.tint[i]]+letters[w.turn[i]&63];
    return more?out+'.'+more:out;
  }
  function unpack(w,text,seed,soil){
    w.ground(seed,soil);let more;[text,more='']=String(text).split('.');
    let i=at(0,LOW,0);
    for(let q=0;q+4<text.length&&i<CELLS;q+=5){
      const [a,b,k,t,r]=[0,1,2,3,4].map(o=>Math.max(0,letters.indexOf(text[q+o]))),n=Math.min(CELLS-i,a*64+b);
      const known=kinds[k]?k:0;
      w.kind.fill(known,i,i+n);w.tint.fill(known&&paints[t]?t:0,i,i+n);w.turn.fill(known?r:0,i,i+n);i+=n;
    }
    w.kind.fill(0,i);
    for(let q=0;q+4<more.length;q+=5){const [a,b,k,t,r]=[0,1,2,3,4].map(o=>Math.max(0,letters.indexOf(more[q+o]))),j=a*64+b;if(kinds[k]&&j<at(0,LOW,0)){w.kind[j]=k;w.tint[j]=paints[t]?t:0;w.turn[j]=r}}
    w.past.length=w.future.length=0;return w;
  }

  return {N,H,LOW,TOP,CELLS,kinds,id,cube,light,paints,sides,compass,at,spot,inside,random,create,landing,roof,falls,sweet,glow,pack,unpack,letters};
})();
