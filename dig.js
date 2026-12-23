'use strict';
// Graven, part 3: the game. Bobbie digs in a garden of 24 tiles wide and a hundred metres deep.
const Dig=(()=>{
  // He starts next to the shop. In front of its counter lie stones that nobody can dig through.
  const W=24,DEPTH=102,STALL=11,START=14,DOCK=12,U=100;
  const {layers,at:layerAt,noise}=DigGround,{finds,wishes}=DigArt;
  // What a tile holds. From FIND on: a treasure. From WISH on: something that a friend has lost.
  const SOIL=0,ROCK=1,SLAB=2,CAVE=3,COOKIE=4,CHEST=5,STINK=6,LAVA=7,FIND=10,WISH=30;
  // Seconds and energy for one tile in each layer.
  const hard=[.42,.66,1,1.45,2,2.7,2.8],heavy=[1,1.25,1.6,2,2.5,3,3];
  // The five things in the shop. Every row holds the values for level 0 to 4.
  const shop=[
    {name:'Klauwen',about:'Sneller graven',cost:[50,380,1700,5800],worth:[1,1.5,2.3,3.4,5]},
    {name:'Koekjes',about:'Langer graven',cost:[40,320,1500,5200],worth:[6,9,14,21,32]},
    {name:'Rugzak',about:'Meer meenemen',cost:[45,350,1600,5500],worth:[6,8,11,15,20]},
    {name:'Staart',about:'Sneller vliegen',cost:[35,260,1200,4400],worth:[4.6,6.2,8.2,10.8,14]},
    {name:'Helm',about:'Meer licht',cost:[60,400,1800,6000],worth:[2.6,3.3,4.1,5,6.2]}
  ];
  const [PAWS,COOKIES,SACK,TAIL,HELMET]=[0,1,2,3,4];
  // Six friends live in the ground. Each has lost something and moves to the garden once Bobbie has found it.
  const cast=[
    {who:'squirrel',name:'Eekhoorn',wish:'acorn',row:8,gift:50},{who:'rabbit',name:'Konijn',wish:'carrot',row:22,gift:150},
    {who:'dino',name:'Dino',wish:'sun',row:39,gift:400},{who:'visitor',name:'Ruimtevriendje',wish:'star',row:56,gift:900},
    {who:'unicorn',name:'Sterre',wish:'flower',row:73,gift:1600},{who:'dragon',name:'Draakje',wish:'teddy',row:98,gift:3000}
  ];
  const wishKeys=cast.map(f=>f.wish),dirs={L:[-1,0],R:[1,0],U:[0,-1],D:[0,1]};
  const view={T:100,cols:12,rows:8,x:0,y:-4,mark:[0,-999]};
  let g=null;

  /* ---- Sounds that only this game has ----------------------------------------------------- */
  // They go through the effects volume of music.js, so its button works for them too. Each one stops by itself.
  // Digging sounds different in every layer: a brush of noise (pitch, sharpness, volume, length) and a tone (from, to, volume).
  const scoops=[[950,.7,.30,.085,125,62,.16],[600,.8,.36,.095,100,52,.18],[3300,.5,.17,.11,170,95,.06],[5200,1.1,.15,.055,1850,1500,.05],[3900,1.8,.13,.055,2350,2300,.055],[430,.8,.42,.11,84,44,.2],[1350,1,.26,.08,185,88,.14]];
  let hiss=null,beats=0;const heard={};
  function play(name,id=0,loud=1){
    const e=Sound.effects;if(!e||!Sound.isOn('effects'))return;
    const {audio,out}=e,now=audio.currentTime;if(now-(heard[name]??-1)<.03)return;heard[name]=now;
    if(hiss?.sampleRate!==audio.sampleRate){hiss=audio.createBuffer(1,audio.sampleRate,audio.sampleRate);const d=hiss.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
    const env=(at,d,v,soft=.004,ramp='exponential')=>{const k=audio.createGain(),t=now+at;k.gain.setValueAtTime(.0001,t);k.gain[ramp+'RampToValueAtTime'](v,t+soft);k.gain[ramp+'RampToValueAtTime'](.0001,t+d);k.connect(out);return k};
    const brush=(at,d,v,pitch,q=.8,...shape)=>{const n=audio.createBufferSource(),f=audio.createBiquadFilter();n.buffer=hiss;f.type='bandpass';f.frequency.value=pitch;f.Q.value=q;n.connect(f);f.connect(env(at,d,v,...shape));n.start(now+at,Math.random()*.7,d+.02)};
    const tone=(at,d,v,from,to=from,wave='sine',...shape)=>{const o=audio.createOscillator();o.type=wave;o.frequency.setValueAtTime(from,now+at);o.frequency.exponentialRampToValueAtTime(to,now+at+d*.8);o.connect(env(at,d,v,...shape));o.start(now+at);o.stop(now+at+d+.02)};
    if(name==='dig'){const [pitch,q,v,d,from,to,w]=scoops[id],k=.88+Math.random()*.24;brush(0,d,v,pitch*k,q);brush(.03,d*.7,v*.5,pitch*1.5*k,q);tone(0,id===4?.17:d,w,from*k,to*k,id===3||id===4?'sine':'triangle')}
    else if(name==='crunch')for(let i=0;i<3;i++){brush(i*.062,.05,.34-.08*i,2300+Math.random()*900,.9);tone(i*.062,.05,.08,190,110,'triangle')}
    else if(name==='coin'){const n=830*2**([0,2,4,7,9,12,14,16,19][Math.min(8,id)]/12);tone(0,.07,.09,n);tone(.055,.2,.11,n*1.335);tone(.055,.12,.03,n*2.67)}
    else if(name==='yawn'){tone(0,.55,.1,330,520,'triangle',.18);tone(.42,.85,.12,520,190,'triangle',.12);brush(.45,.8,.05,900,.6)}
    else if(name==='flap'){
      // A helicopter is a row of soft beats that flow into each other. They are planned just ahead on the clock of the sound, so they stay even when the picture does not.
      const beat=.056-.0015*id;
      for(beats=Math.max(beats,now);beats<now+.1;beats+=beat){brush(beats-now,beat*1.8,.185*loud,240+id*25,.35,beat*.4,'linear');tone(beats-now,beat*1.6,.052*loud,76+id*3,60,'triangle',beat*.35,'linear')}
    }
  }

  /* ---- The garden ------------------------------------------------------------------------- */
  // One number, the seed, makes the whole garden, so only the changes have to be saved.
  function lottery(seed){let a=seed>>>0;return ()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
  const taste=[[1,11],[8,11],[17,13],[34,9],[41,10],[51,11],[60,11],[71,11],[80,10],[93,13]];
  function grow(seed){
    const rnd=lottery(seed),kind=new Uint8Array(W*DEPTH),fixed=new Uint8Array(W*DEPTH),friends=[];
    const put=(x,y,k)=>{if(x>=0&&x<W&&y>=0&&y<DEPTH){kind[y*W+x]=k;fixed[y*W+x]=1}};
    for(let x=STALL-2;x<=STALL+1;x++)put(x,0,SLAB);
    // The first metres always hold something nice, right below the start.
    for(const [x,y,k] of [[14,2,0],[15,3,0],[13,4,1],[15,5,2],[17,2,0],[13,1,SOIL-FIND],[14,1,SOIL-FIND],[14,0,SOIL-FIND]])put(x,y,FIND+k);
    cast.forEach((f,i)=>{
      const last=i===5,right=i%2===0||last,x=last?18:right?17+Math.floor(rnd()*3):4+Math.floor(rnd()*3),y=f.row+(last?0:Math.floor(rnd()*3)-1),half=last?2:1;
      for(let u=-half-1;u<=half+1;u++)for(let v=-3;v<=2;v++)put(x+u,y+v,SOIL);
      for(let u=-half;u<=half;u++){for(let v=0;v<(last?3:2);v++)put(x+u,y-v,CAVE);put(x+u,y+1,SLAB)}
      // What the friend has lost lies some way off, on the other side of the garden.
      const ix=x+(right?-1:1)*(6+Math.floor(rnd()*3)),iy=y+(last?-6:Math.floor(rnd()*5)-2);
      for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++)put(ix+u,iy+v,SOIL);
      put(ix,iy,WISH+i);friends.push({x,y,ix,iy,state:0});
    });
    // One chest in every layer and a cookie every few metres.
    for(let i=0;i<6;i++)for(let n=0;n<40;n++){
      const x=1+Math.floor(rnd()*(W-2)),y=layers[i].row+3+Math.floor(rnd()*(layers[i+1].row-layers[i].row-4));
      if(!fixed[y*W+x]){for(let u=-1;u<=1;u++)if(!fixed[y*W+x+u])put(x+u,y,SOIL);put(x,y,CHEST);break}
    }
    for(let y=5;y<DEPTH-6;y+=5+Math.floor(rnd()*3))for(let n=0;n<9;n++){const x=Math.floor(rnd()*W);if(!fixed[y*W+x]){put(x,y,COOKIE);break}}
    for(let y=0;y<DEPTH;y++)for(let x=0;x<W;x++){
      if(fixed[y*W+x])continue;
      const r=rnd(),stones=y<5?0:y<14?.035:Math.min(.09,.045+y*.0006),smell=y<16||y>90?0:.022,hot=y<74?0:.045;
      if(r<stones)kind[y*W+x]=ROCK;
      else if(r<stones+smell)kind[y*W+x]=STINK;
      else if(r<stones+smell+hot)kind[y*W+x]=LAVA;
      else if(r>1-(y?.165:.08)){
        let total=0;const odds=taste.map(([c,s])=>{const v=Math.exp(-(((y-c)/s)**2));total+=v;return v});
        let q=rnd()*total,i=0;while(i<odds.length-1&&(q-=odds[i])>0)i++;kind[y*W+x]=FIND+i;
      }
    }
    // Nothing may be locked in between boulders. He digs down and sideways, so look from the top.
    for(let y=1,seen=new Uint8Array(W).fill(1);y<DEPTH;y++){
      const free=x=>kind[y*W+x]!==ROCK&&kind[y*W+x]!==SLAB,now=new Uint8Array(W);
      for(let x=0;x<W;x++)now[x]=free(x)&&(seen[x]||x&&now[x-1])?1:0;
      for(let x=W-2;x>=0;x--)if(free(x)&&now[x+1])now[x]=1;
      for(let x=0;x<W;x++)if(free(x)&&!now[x]&&kind[(y-1)*W+x]===ROCK){kind[(y-1)*W+x]=SOIL;now[x]=1}
      seen=now;
    }
    return {kind,friends};
  }
  // Rows above 0 are the air over the garden.
  const inside=(x,y)=>x>=0&&x<W&&y>=0&&y<DEPTH;
  const isOpen=(x,y)=>y<0?x>=0&&x<W&&y>=-3:inside(x,y)&&!!g.dug[y*W+x];
  const what=(x,y)=>inside(x,y)?g.kind[y*W+x]:SLAB;
  const firm=k=>k===SLAB||k===ROCK&&g.up[PAWS]<4;
  const canDig=(x,y)=>inside(x,y)&&!isOpen(x,y)&&!firm(what(x,y));
  const land={open:(x,y)=>y<0||inside(x,y)&&!!g.dug[y*W+x],stone:(x,y)=>y>=0&&(!inside(x,y)||!g.dug[y*W+x]&&(g.kind[y*W+x]===ROCK||g.kind[y*W+x]===SLAB))};
  const level=k=>shop[k].worth[g.up[k]],full=()=>level(COOKIES)*5;
  const helped=()=>g.friends.filter(f=>f.state===3).length;

  /* ---- Saving ------------------------------------------------------------------------------ */
  const store=hero=>'graven-v1-'+hero,memory={};
  function pack(bits){let s='';for(let i=0;i<bits.length;i+=8){let n=0;for(let k=0;k<8;k++)if(bits[i+k])n|=1<<k;s+=String.fromCharCode(n)}return btoa(s)}
  function unpack(text){const s=atob(text),bits=new Uint8Array(W*DEPTH);for(let i=0;i<bits.length;i++)bits[i]=s.charCodeAt(i>>3)>>(i&7)&1;return bits}
  function load(hero){
    let raw=memory[hero];try{raw=localStorage.getItem(store(hero))||raw}catch{}
    try{const d=JSON.parse(raw);if(d&&d.v===1&&Number.isInteger(d.seed)&&typeof d.dug==='string'&&[d.up,d.bag,d.friends].every(Array.isArray)){d.up=shop.map((_,i)=>clamp(d.up[i]|0,0,4));return d}}catch{}
    return null;
  }
  function save(){
    if(!g||g.done||g.show)return;
    g.dirty=0;
    const text=JSON.stringify({v:1,seed:g.seed,id:g.id,dug:pack(g.dug),got:pack(g.got),x:g.x,y:g.y,coins:g.coins,points:g.points,bag:g.bag,up:g.up,
      energy:Math.round(g.energy*100)/100,friends:g.friends.map(f=>f.state),loose:g.loose.map(l=>({x:l.x,y:Math.round(l.y),ids:l.ids})),deepest:g.deepest,seen:g.seen});
    memory[g.hero]=text;try{localStorage.setItem(store(g.hero),text)}catch{}
  }
  function forget(hero){delete memory[hero];try{localStorage.removeItem(store(hero))}catch{}}
  function open(hero){
    const d=load(hero),seed=d?d.seed:1+Math.floor(Math.random()*2e9),{kind,friends}=grow(seed);
    g={hero,seed,kind,friends,dug:new Uint8Array(W*DEPTH),got:new Uint8Array(W*DEPTH),x:START,y:-1,coins:0,points:0,bag:[],up:[0,0,0,0,0],energy:0,loose:[],deepest:0,seen:{},
      id:d?.id||Date.now().toString(36)+Math.random().toString(36).slice(2),done:false,dirty:0,t:0,
      act:null,route:[],homing:false,queued:null,last:null,dir:1,tilt:0,fast:0,rest:0,walk:0,power:0,
      bits:[],clods:[],notes:[],flying:[],puffs:[],selling:0,sold:0,mood:'',clock:0,show:null,shake:0,digs:0};
    for(let i=0;i<kind.length;i++)if(kind[i]===CAVE)g.dug[i]=1;
    g.energy=full();
    if(d)try{
      const dug=unpack(d.dug),got=unpack(d.got);
      Object.assign(g,{dug,got,x:clamp(d.x|0,0,W-1),y:clamp(d.y|0,-1,DEPTH-1),coins:+d.coins||0,points:+d.points||0,bag:d.bag.filter(i=>finds[i]),up:d.up,
        loose:(d.loose||[]).map(l=>({x:l.x,y:l.y,ids:l.ids.filter(i=>finds[i]),v:0})),deepest:+d.deepest||0,seen:d.seen||{}});
      d.friends.forEach((s,i)=>{if(friends[i])friends[i].state=clamp(s|0,0,3)});
      g.energy=clamp(+d.energy||0,1,full());
    }catch{forget(hero);return open(hero)}
    if(!isOpen(g.x,g.y)){g.x=START;g.y=-1}
    g.px=g.x;g.py=g.y;g.pal={x:g.x-(g.y<0?.95:0),y:g.y-(g.y<0?0:.5),vx:0,vy:0,mode:'stand',dir:1,walk:0,swing:0};g.trail=[[g.pal.x,g.pal.y],[g.x,g.y]];
  }

  /* ---- Finding the way ---------------------------------------------------------------------- */
  // The cheapest way to a tile. Digging costs more than walking, and he never digs up.
  function way(tx,ty,dig=true){
    const a=g.act,moving=a&&a.type!=='bump',sx=moving?a.x+a.dx:g.x,sy=moving?a.y+a.dy:g.y;
    const width=W,rows=DEPTH+3,key=(x,y)=>(y+3)*width+x,cost=new Float64Array(width*rows).fill(Infinity),from=new Int32Array(width*rows).fill(-1);
    const buckets=[[key(sx,sy)]];cost[buckets[0][0]]=0;let best=buckets[0][0],near=Infinity;
    for(let c=0;c<buckets.length;c++)for(const k of buckets[c]||[]){
      if(cost[k]!==c)continue;
      const x=k%width,y=Math.floor(k/width)-3,d=(x-tx)**2+(y-ty)**2;
      if(d<near){near=d;best=k}
      if(!d){buckets.length=0;break}
      for(const [dx,dy] of Object.values(dirs)){
        const u=x+dx,v=y+dy;let price;
        if(isOpen(u,v)||u===sx&&v===sy)price=2;
        else if(dig&&dy>=0&&canDig(u,v)){const w=what(u,v);price=w===ROCK?14:w===STINK||w===LAVA?u===tx&&v===ty?6:44:5}
        else continue;
        const n=c+price,q=key(u,v);if(n<cost[q]){cost[q]=n;from[q]=k;(buckets[n]||=[]).push(q)}
      }
    }
    const route=[];for(let k=best;from[k]>=0;k=from[k])route.push([k%width,Math.floor(k/width)-3]);
    return route.reverse();
  }
  const atStall=()=>g.y===-1&&Math.abs(g.x-STALL)<=3;
  function home(){
    if(g.mood)return;
    g.route=way(DOCK,-1,false);g.homing=g.route.length>0;g.seen.home=1;
  }

  /* ---- Bobbie's moves ----------------------------------------------------------------------- */
  const grounded=()=>!isOpen(g.x,g.y+1);
  function begin(d){
    const [dx,dy]=dirs[d],nx=g.x+dx,ny=g.y+dy;
    if(dx)g.dir=dx;
    if(isOpen(nx,ny)){
      const down=dy>0,walk=!dy&&grounded(),quick=g.homing?1.5:1;
      const speed=down?9+g.fast*2:walk?5.4*quick:level(TAIL)*quick;
      g.fast=down?Math.min(4,g.fast+1):0;
      g.act={type:down?'fall':walk?'walk':'fly',dx,dy,x:g.x,y:g.y,t:0,dur:1/speed};
    }else if(dy>=0&&canDig(nx,ny)&&!g.homing){
      const k=what(nx,ny);
      g.act={type:'dig',dx,dy,x:g.x,y:g.y,t:0,dur:hard[layerAt(ny)]*(k===ROCK?2.6:1)/level(PAWS),k,step:0,hover:!dy&&!grounded()};g.fast=0;
    }else{
      if(!(g.t-g.bumped<.7))Sound.fx('impact',1);g.bumped=g.t;
      g.act={type:'bump',dx,dy,x:g.x,y:g.y,t:0,dur:.24};g.route.length=0;g.homing=false;
    }
    return true;
  }
  function choose(){
    // A tap on the screen or the way home sets a route. A key takes over at once.
    const down=new Set([...held,...pointers.values(),...taps]),keys={L:['ArrowLeft','KeyA','0L'],R:['ArrowRight','KeyD','0R'],U:['ArrowUp','KeyW','0U'],D:['ArrowDown','KeyS','0D']};
    const pressed=Object.keys(keys).filter(d=>keys[d].some(k=>down.has(k)));
    if(pressed.length)return pressed.includes(g.last)?g.last:pressed[0];
    return null;
  }
  function listen(){
    const map={ArrowLeft:'L',KeyA:'L','0L':'L',ArrowRight:'R',KeyD:'R','0R':'R',ArrowUp:'U',KeyW:'U','0U':'U',ArrowDown:'D',KeyS:'D','0D':'D'};
    for(const k of taps){
      if(map[k]){g.last=map[k];g.queued=map[k];g.queuedAt=g.t;g.route.length=0;g.homing=false;finger.go=false}
      else if(['Space','0H','Enter','NumpadEnter'].includes(k))atStall()?openShop():home();
    }
  }
  function step(dt){
    if(g.act){
      const a=g.act;a.t+=dt;const p=clamp(a.t/a.dur,0,1);
      if(a.type==='bump'){const s=Math.sin(p*Math.PI)*.13;g.px=a.x+a.dx*s;g.py=a.y+a.dy*s}
      else{g.px=a.x+a.dx*p;g.py=a.y+a.dy*p}
      if(a.type==='dig')dig(a,p);
      if(a.type==='walk')g.walk+=dt*22;
      if(p<1)return;
      finish(a);
      if(g.mood||g.show)return;
    }
    const wanted=choose();let d=wanted;
    if(!d&&g.queued&&g.t-g.queuedAt<.4)d=g.queued;
    g.queued=null;
    if(!d&&finger.go){
      const [x,y]=finger.tile(),key=[x,y,g.x,g.y].join();
      if(key!==finger.key){finger.key=key;g.homing=false;g.route=way(x,y)}
    }
    if(!d&&g.route.length){
      const [x,y]=g.route[0],dx=x-g.x,dy=y-g.y;
      if(Math.abs(dx)+Math.abs(dy)===1){g.route.shift();d=dx<0?'L':dx>0?'R':dy<0?'U':'D'}
      else{g.route.length=0;g.homing=false}
    }
    if(!d&&!grounded())d='D';
    if(!g.route.length&&!d)g.homing=false;
    if(d){g.rest=0;begin(d);return}
    if(g.fast>1){Sound.fx('land',2);dust(g.x,g.y,4)}
    g.fast=0;g.rest+=dt;g.px=g.x;g.py=g.y;
  }
  function finish(a){
    if(a.type==='bump'){g.act=null;return}
    g.x=a.x+a.dx;g.y=a.y+a.dy;g.px=g.x;g.py=g.y;g.act=null;
    if(a.type==='dig'){
      g.dug[g.y*W+g.x]=1;DigGround.renew(g.x-1,g.y-1,g.x+1,g.y+1);
      g.digs++;tire(heavy[layerAt(g.y)]);uncover(g.x,g.y,a.k);
    }else if(a.type==='fly'&&g.y>=0&&!g.homing)tire(.1);
    if(g.y+1>g.deepest)g.deepest=g.y+1;
    gather();meet();g.dirty=1;
    if(g.energy<=0&&!g.mood&&!g.show)drowse();
  }
  function dig(a,p){
    const n=Math.floor(p*Math.max(4,Math.round(a.dur/.055)));
    if(n!==a.step&&p<1){
      a.step=n;const x=a.x+a.dx,y=a.y+a.dy;
      DigGround.renew(x-1,y-1,x+1,y+1,{x,y,dx:a.dx,dy:a.dy,p:Math.max(.04,p)});
      const L=layers[layerAt(y)],colors=[L.lit,L.shade,clodColors[layerAt(y)]];
      for(let i=0;i<2;i++)g.clods.push({x:(a.x+.5+a.dx*(p+.42))*U+(a.dy?(Math.random()-.5)*60:0),y:(a.y+.5+a.dy*(p+.42))*U+(a.dx?(Math.random()-.2)*56:0),
        vx:-a.dx*(90+Math.random()*190)+(a.dy?(Math.random()-.5)*330:0),vy:-(120+Math.random()*(a.dy?330:200)),r:3+Math.random()*6.5,color:colors[Math.floor(Math.random()*3)],life:.45+Math.random()*.3,spin:Math.random()*6});
      if(g.clods.length>70)g.clods.splice(0,g.clods.length-70);
    }
    g.scoop=(g.scoop||0)-1/120;if(g.scoop<=0){g.scoop=.14;play('dig',layerAt(Math.max(0,a.y+a.dy)))}
  }
  const clodColors=['#a5622f','#d9692e','#e3b65c','#8fd0f7','#9a63e0','#7a3030','#3f58b8'];
  function tire(n){g.energy=Math.max(0,g.energy-n);if(g.energy<full()*.2&&!g.warned){g.warned=true;say('Koekjes bijna op!');Sound.fx('lost')}}

  /* ---- Finding, carrying and selling ---------------------------------------------------------- */
  const spot=(x,y)=>[(x+.5)*U,(y+.5)*U];
  function note(text,x,y,color='#fff7c8',size=34){g.notes.push({text,x,y,color,size,life:1.25})}
  function dust(x,y,n){for(let i=0;i<n;i++)g.puffs.push({x:(x+.5+(Math.random()-.5)*.7)*U,y:(y+.93)*U,r:8+Math.random()*12,vx:(Math.random()-.5)*90,life:.5})}
  function uncover(x,y,k){
    const i=y*W+x,[X,Y]=spot(x,y);
    if(g.got[i])return;
    if(k===COOKIE){g.got[i]=1;g.energy=Math.min(full(),g.energy+level(COOKIES)*1.5);g.warned=g.energy<full()*.2;fireworks(g,X,Y,7);note('Mjam!',X,Y-30,'#ffe0a0');play('crunch')}
    else if(k===CHEST){
      g.got[i]=1;const prize=Math.round((20+y*y*.16)/5)*5;earn(prize);fireworks(g,X,Y,16);note('+'+prize.toLocaleString('nl-NL'),X,Y-40,'#ffe45c',44);Sound.fx('bonus');g.chest={x:X,y:Y,life:1.2};
      for(let n=0;n<9;n++)g.flying.push({k:'coin',x:X,y:Y,vx:(Math.random()-.5)*420,vy:-260-Math.random()*220,life:.95});
    }else if(k===STINK||k===LAVA){
      g.got[i]=1;const safe=g.up[HELMET]>=(k===LAVA?3:2),[a,b,c]=k===LAVA?['#fff27a','#ff9a1f','#e2330f']:['#f0ff9a','#b2e24a','#8fc93a'];
      for(let n=0;n<14;n++)g.puffs.push({x:X+(Math.random()-.5)*60,y:Y+(Math.random()-.5)*60,r:14+Math.random()*22,vx:(Math.random()-.5)*210,vy:-50-Math.random()*130,life:.9,color:[a,b,c][n%3]});
      if(safe){note(k===LAVA?'Helm!':'Haha!',X,Y-40,'#fff');Sound.fx('shield')}
      else{tire(level(COOKIES)*(k===LAVA?1.2:.8));g.shake=.4;note(k===LAVA?'Heet!':'Hatsjoe!',X,Y-40,'#fff');Sound.fx(k===LAVA?'lost':'squish')}
    }else if(k>=WISH){
      const f=g.friends[k-WISH];g.got[i]=1;f.state=2;fireworks(g,X,Y,20);Sound.fx('rescue');say('Gevonden: '+wishes[wishKeys[k-WISH]].name+'!');
    }else if(k>=FIND){g.got[i]=1;take(k-FIND,x,y)}
  }
  function take(id,x,y){
    const [X,Y]=spot(x,y);
    if(g.bag.length>=level(SACK)){g.loose.push({x,y,ids:[id],v:0});if(!g.fullAt||g.t-g.fullAt>4){g.fullAt=g.t;say('Rugzak vol!');Sound.fx('land')}g.bagShake=.5;return false}
    g.bag.push(id);g.flying.push({k:id,x:X,y:Y,vx:0,vy:-190,life:.5,to:1});note('+'+finds[id].value,X,Y-34);sparks(X,Y,id);Sound.fx('star');return true;
  }
  function sparks(x,y,id){for(let i=0;i<8;i++){const a=TAU*i/8;g.bits.push({x,y,vx:Math.cos(a)*130,vy:Math.sin(a)*130-60,life:.4,color:'#fffbe0',r:7+id*.6})}}
  // Things that lie in a tunnel: a full backpack or a nap leaves them behind.
  function gather(){
    for(const l of [...g.loose]){
      if(l.x!==g.x||Math.abs(l.y-g.y)>.6)continue;
      while(l.ids.length&&g.bag.length<level(SACK))take(l.ids.pop(),l.x,Math.round(l.y));
      if(!l.ids.length)g.loose.splice(g.loose.indexOf(l),1);
    }
  }
  function earn(n){g.coins+=n;g.points+=n}
  function sell(dt){
    if(!atStall()||g.mood||g.show){g.sold=0;return}
    if(g.bag.length){
      g.selling-=dt;if(g.selling>0)return;
      g.selling=Math.max(.05,.13-g.sold*.006);
      const id=g.bag.shift(),v=finds[id].value;earn(v);g.sold++;
      g.flying.push({k:id,x:(g.px+.5)*U,y:(g.py+.3)*U,vx:0,vy:0,life:.55,to:2});note('+'+v,(STALL+(Math.random()-.5)*1.6)*U,-190,'#ffe45c',32);play('coin',g.sold);g.dirty=1;
      if(!g.bag.length)Scores.keep(8,{id:g.id,points:g.points,name:'Anoniem',heroes:[g.hero]});
    }else if(g.energy<full()&&!g.act){g.energy=Math.min(full(),g.energy+full()*dt*1.1);g.munch=(g.munch||0)-dt;if(g.munch<=0){g.munch=.17;play('crunch')}if(g.energy===full()){g.warned=false;g.dirty=1;teach()}}
    else if(g.sold){g.sold=0;teach()}
  }
  // The first time that he can pay for something, the shop opens by itself.
  function teach(){if(!g.seen.shop&&!g.act&&shop.some((_,k)=>price(k)<=g.coins)&&!g.bag.length)openShop()}
  const price=k=>g.up[k]<4?shop[k].cost[g.up[k]]:Infinity;

  /* ---- Friends --------------------------------------------------------------------------------- */
  const homeOf=[[3,1],[5.6,1],[17.4,-1],[20.6,-1],[7.6,1],[22,-1]];
  function meet(){
    g.friends.forEach((f,i)=>{
      if(f.state===3||Math.abs(f.x-g.x)>(i===5?3:2)||g.y>f.y||g.y<f.y-(i===5?2:1))return;
      if(f.state===0){f.state=1;Sound.fx('gate');say(['Eekhoorn zoekt een gouden eikel','Konijn zoekt een wortel','Het ei wil een warme zonnesteen','Ruimtevriendje zoekt een ster','Sterre zoekt een maanbloem','Draakje is de knuffelbeer kwijt'][i])}
      else if(f.state===2){
        f.state=3;f.joy=0;const [X,Y]=spot(f.x,f.y);fireworks(g,X,Y-20,30);earn(cast[i].gift);note('+'+cast[i].gift.toLocaleString('nl-NL'),X,Y-110,'#ffe45c',46);Sound.fx('record');
        say(cast[i].name+' is blij!');save();Scores.keep(8,{id:g.id,points:g.points,name:'Anoniem',heroes:[g.hero]});
        if(i===5)finale();
      }
    });
  }

  /* ---- A nap, and the ride home by balloon --------------------------------------------------------- */
  function drowse(){
    g.mood='sleep';g.clock=0;g.route.length=0;g.homing=false;finger.go=false;play('yawn');say('Bobbie is moe...');
    // Half of what he carries stays here. It can be fetched later.
    const lose=g.bag.splice(0,Math.floor(g.bag.length/2));if(lose.length)g.loose.push({x:g.x,y:g.y,ids:lose,v:0});
  }
  function nap(dt){
    const before=g.clock;g.clock+=dt;const t=g.clock,passed=s=>before<s&&t>=s;
    if(passed(1.5))Sound.fx('lift');
    if(t>1.9&&t<3.4)g.py=g.y-smooth((t-1.9)/1.5)*2.2;
    if(passed(3.1)){g.x=DOCK;g.y=-1;g.px=DOCK;g.fresh=true;g.energy=full()*.3;g.warned=true;snap()}
    if(t>=3.1)g.py=-1-(1-smooth((t-3.1)/1.4))*3;
    if(passed(4.6)){g.mood='';g.py=-1;g.dirty=1;Sound.fx('bark');Sound.fx('land',2);dust(g.x,g.y,5)}
  }

  /* ---- The end: the dragon flies everyone home ------------------------------------------------------ */
  function finale(){
    const f=g.friends[5];g.show={t:0,x:f.x,y:f.y,low:f.y};g.act=null;g.route.length=0;g.homing=false;finger.go=false;
  }
  function perform(dt){
    const s=g.show,before=s.t;s.t+=dt;const t=s.t,passed=v=>before<v&&t>=v,[X]=spot(s.x,0);
    if(g.py<s.low&&!s.fly)g.py=Math.min(s.low,g.py+dt*6);
    if(passed(1.2)){say('Het gouden bot!');Sound.fx('record');fireworks(g,(g.px+.5)*U,g.py*U,40)}
    if(passed(3.2)){s.fly=true;Sound.fx('lift');g.route.length=0;$('digNote').classList.remove('show')}
    if(t<3.2)return;
    // Straight up, through every layer.
    const v=clamp((t-3.2)*6,0,14);if(!s.home){
      const old=Math.floor(s.y);s.y-=v*dt;view.y-=v*dt;const row=Math.floor(s.y);
      if(row!==old&&row>=1){for(let x=s.x-1;x<=s.x+1;x++){const i=(row-4)*W+x;if(row>3){g.dug[i]=1;g.got[i]=1}}if(row>3)DigGround.renew(s.x-2,row-5,s.x+2,row-3);play('dig',layerAt(row));
        for(let i=0;i<7;i++)g.clods.push({x:X+(Math.random()-.5)*280,y:(row-3.4)*U,vx:(Math.random()-.5)*420,vy:-80-Math.random()*220,r:5+Math.random()*9,color:clodColors[layerAt(row)],life:.7,spin:0})}
      if(s.y<=-1.9){s.home=true;s.since=t;Sound.fx('record');fireworks(g,X,-300,60)}
    }else{
      // Out of the hole, a little hop, and down on the grass.
      const u=t-s.since;s.y=-1.9-Math.sin(clamp(u/1.5,0,1)*Math.PI)*.8+smooth((u-.5)/1.1)*.9;
      if(u<1.4)for(let x=s.x-1;x<=s.x+1;x++)if(!g.dug[x]){g.dug[x]=g.got[x]=1;DigGround.renew(x-1,0,x+1,1)}
      if(Math.floor(u*2.2)!==Math.floor((u-dt)*2.2)&&u<5.6){fireworks(g,X+(Math.random()-.5)*view.cols*80,-300-Math.random()*300,26);Sound.fx('star')}
      if(u>6.4&&!g.done){g.done=true;g.points+=1000;forget(g.hero);go('end')}
    }
    g.px=s.x;g.py=s.y;
  }

  /* ---- Everything that only moves along ------------------------------------------------------------- */
  // Arwen or River follows Bobbie's own trail on a red leash, so nobody ever walks through a wall.
  function follow(dt){
    if(g.hero===2)return;
    const p=g.pal,tr=g.trail,bx=g.px,by=g.py,q=tr.at(-1);
    if(!tr.length||g.fresh){g.fresh=false;tr.length=0;p.x=bx-.95;p.y=by<-1?-1:by;tr.push([p.x,p.y],[bx,-1])}
    else if(Math.hypot(q[0]-bx,q[1]-by)>.03){
      // He came back: shorten the trail instead of making a loop.
      for(let i=0;i<tr.length-5;i++)if(Math.hypot(tr[i][0]-bx,tr[i][1]-by)<.08){tr.length=i+1;break}
      tr.push([bx,by]);
    }
    let len=0;for(let i=1;i<tr.length;i++)len+=Math.hypot(tr[i][0]-tr[i-1][0],tr[i][1]-tr[i-1][1]);
    const air=isOpen(Math.round(p.x),Math.round(p.y)+1)||Math.abs(p.y-Math.round(p.y))>.12,still=!g.act&&!g.mood&&!g.show&&g.rest>.16;
    // When Bobbie stands still, find a floor next to him. In a narrow shaft his back will do.
    if(still&&air){
      const busy=d=>g.friends.some(f=>f.x===g.x+d&&f.y===g.y&&(f.joy??0)<3),side=[-g.dir,g.dir].filter(d=>isOpen(g.x+d,g.y)&&!isOpen(g.x+d,g.y+1)).sort((a,b)=>busy(a)-busy(b))[0];
      tr.length=0;tr.push([p.x,p.y],side?[g.x+side*.72,g.y]:[g.x-.12*g.dir,g.y-.5]);len=Math.hypot(tr[1][0]-p.x,tr[1][1]-p.y);
    }
    const want=still&&air?0:.94;let go=Math.min(len-want,dt*(len>1.6?26:still?4.5:17));
    const ox=p.x,oy=p.y;
    while(go>0&&tr.length>1){
      const [a,b]=tr,l=Math.hypot(b[0]-a[0],b[1]-a[1]);
      if(l<=go){tr.shift();go-=l}else{tr[0]=[mix(a[0],b[0],go/l),mix(a[1],b[1],go/l)];go=0}
    }
    [p.x,p.y]=tr[0];const k=1-Math.exp(-dt*14);
    p.vx+=((p.x-ox)/dt-p.vx)*k;p.vy=(p.vy||0)+((p.y-oy)/dt-(p.vy||0))*k;
    const type=g.act?.type,mode=air&&(by<p.y-.25)&&(type==='fly'||g.mood||g.show)?'hang':type==='fall'&&air?'drop':Math.abs(p.vx)>.5?'run':'stand';
    p.hold=mode===p.mode?0:(p.hold||0)+dt;if(p.hold>.07){p.mode=mode;p.hold=0}
    if(Math.abs(p.vx)>.4)p.dir=Math.sign(p.vx);else if(mode!=='run'&&Math.abs(bx-p.x)>.2)p.dir=Math.sign(bx-p.x);
    p.walk+=Math.abs(p.vx)*dt*6;p.swing+=(clamp(-p.vx*.09,-.5,.5)+.1*Math.sin(g.t*4)-p.swing)*(1-Math.exp(-dt*7));
  }
  function cosmetic(dt){
    tickBits(g,dt);
    for(const p of g.clods){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=1100*dt}g.clods=g.clods.filter(p=>p.life>0);
    for(const p of g.puffs){p.life-=dt;p.x+=p.vx*dt;p.y+=(p.vy||-18)*dt;p.r+=dt*22}g.puffs=g.puffs.filter(p=>p.life>0);
    for(const n of g.notes){n.life-=dt;n.y-=dt*62}g.notes=g.notes.filter(n=>n.life>0);
    for(const f of g.flying){
      f.life-=dt;f.vy+=(f.to?0:900)*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;
      if(f.to){const [x,y]=f.to===1?[(g.px+.5)*U,(g.py+.35)*U]:[STALL*U,-80],k=1-Math.exp(-dt*(f.life<.35?16:3));f.x+=(x-f.x)*k;f.y+=(y-f.y)*k}
    }
    g.flying=g.flying.filter(f=>f.life>0);
    for(const l of g.loose){const y=Math.round(l.y);if(isOpen(l.x,y+1)||l.y<y){l.v=Math.min(12,(l.v||0)+30*dt);l.y+=l.v*dt;if(!isOpen(l.x,Math.floor(l.y)+1)&&l.y>=Math.floor(l.y)){l.y=Math.floor(l.y);l.v=0}}}
    for(const f of g.friends)if(f.joy!==undefined&&f.joy<4)f.joy+=dt;
    if(g.chest&&(g.chest.life-=dt)<=0)g.chest=null;
    g.shake=Math.max(0,g.shake-dt);g.bagShake=Math.max(0,(g.bagShake||0)-dt);
  }
  function aimed(){
    const {cols,rows}=view,wide=arcade.w>arcade.h;
    let x=g.px+.5,y=g.py+.5,k=wide?.5:.43;
    if(g.show?.fly){x=g.show.x+.5;y=g.show.y-1.35}
    if(g.py<0&&!g.show?.fly){k=mix(k,wide?.6:.47,smooth(-g.py));x=mix(x,STALL+.6,atStall()?.42:0)}
    else y+=(g.act?.dy||0)*(g.act?.type==='fly'?.5:.9);
    const side=(m,n)=>cols>=W+2*m?(W-cols)/2:clamp(n-cols/2,-m,W+m-cols);
    return [side(.9,x),Math.min(y-rows*k,DEPTH+1-rows)];
  }
  function camera(dt){
    const [x,y]=aimed(),k=1-Math.exp(-dt*7),far=Math.abs(y-view.y);
    view.x+=(x-view.x)*(1-Math.exp(-dt*5));view.y+=(y-view.y)*(far>2.4?1-Math.exp(-dt*12):k);
  }
  function snap(){[view.x,view.y]=aimed()}
  function update(dt=1/120){
    if(!g||g.done)return;
    g.t+=dt;
    if(!$('shop').hidden){cosmetic(dt);return}
    if(g.show)perform(dt);else if(g.mood)nap(dt);else{listen();step(dt);if(!g)return;sell(dt)}
    if(g.done)return;
    const type=g.act?.type,air=type==='fly'||g.act?.hover;g.power+=((air?1:0)-g.power)*(1-Math.exp(-dt*9));
    const tilt=g.mood?.1:type==='dig'?g.act.dy?1.12:.06:type==='fly'?g.act.dy?-.05:.16:type==='fall'?.24:0;g.tilt+=(tilt-g.tilt)*(1-Math.exp(-dt*17));
    if(g.power>.12)play('flap',g.up[TAIL],g.power);
    follow(dt);cosmetic(dt);camera(dt);
    if(g.dirty&&(g.dirty+=dt)>2)save();
  }

  /* ---- Drawing --------------------------------------------------------------------------------------- */
  // From here on the drawing is in units of a hundredth of a tile.
  const stamps=new Map();
  function stamp(c,key,x,y,k,draw){
    // Treasures are drawn once and then copied.
    let s=stamps.get(key);
    if(!s){s=document.createElement('canvas');const px=Math.ceil(view.T*field.width/arcade.w*1.3);s.width=s.height=Math.max(8,px);const q=s.getContext('2d');q.scale(px/130,px/130);q.translate(65,65);draw(q);stamps.set(key,s)}
    c.drawImage(s,x-65*k,y-65*k,130*k,130*k);
  }
  const drawFind=(c,id,x,y,k=1)=>id==='coin'?stamp(c,'f2',x,y,k,finds[2].draw):stamp(c,'f'+id,x,y,k,finds[id].draw);
  function friendArt(c,i,t,{happy=0,egg=false}={}){
    // Feet at 0,0. The painted friends look to one side: squirrel, rabbit and unicorn to the left.
    const hop=-Math.abs(Math.sin(t*6))*13*happy,breath=1+.015*Math.sin(t*3+i);
    c.save();c.translate(0,hop);
    if(i===2){c.scale(1.02,1.02);egg?DigArt.egg(c,t):DigArt.dino(c,t,happy)}
    else if(i===5){c.scale(1.12,1.12);DigArt.dragon(c,t,{happy})}
    else{const key=cast[i].who,h=[84,92,0,96,148][i],[,,,,,sw,sh]=atlas[key],w=h*sw/sh;c.scale(1,breath);sprite(c,key,0,-h/2,w,h)}
    c.restore();
  }
  function lawn(c,x0,x1,y,k,open){
    const img=art.graven,w=560*k,h=104*k;c.save();
    if(open){
      const path=new Path2D();let from=null;
      for(let x=Math.floor(x0)-1;x<=x1+1;x++){
        const solid=!open(x);
        if(solid&&from===null)from=x;
        if((!solid||x>x1)&&from!==null){path.roundRect(from*U-7,y*U-60*k,(x-from)*U+14,h+60*k,22);from=null}
      }
      c.clip(path);
    }
    for(let x=Math.floor(x0*U/w)*w;x<x1*U;x+=w)c.drawImage(img,0,0,560,104,x,y*U-28*k,w+.8,h);
    c.restore();
  }
  function surface(c,x0,x1,t){
    // A lawn at the back, so that friends and shop keep their ground when he digs in front of them.
    lawn(c,x0,x1,-.34,.72);c.fillStyle=band(c,0,-30,0,10,['#8fd42f','#5fa324']);c.fillRect(x0*U,-10,(x1-x0)*U,16);
    for(const x of [-.35,W+.35]){for(const [u,v,r] of [[-40,-40,58],[34,-34,54],[0,-88,56]])oval(c,x*U+u,v,r,r,band(c,x*U-60,v-r,x*U+60,v+r,['#a8ea55','#4fa83c','#22703a']),'#1d4a33',5)
      for(let i=0;i<7;i++){const a=i*2.4;oval(c,x*U+Math.cos(a)*52,-56+Math.sin(a)*44,6,6,hues[i%7],'#fff',2)}}
    // For the party at the end everybody comes to the basket.
    const party=g.show?.home?1:0,away=!!g.show?.fly,who=[[1],[0],[0,1]][g.hero],room=view.cols/2-.55;
    const beside=(side,k)=>{const x=g.show.x+.5+side*mix(1.55,Math.max(2.3,Math.min(side<0?4.5:3.8,room)),k);return [x,-side]};
    if(away)who.forEach((id,i)=>{const [x,dir]=beside(i<who.length-1?-1:1,i<who.length-1?0:.55);actor(c,id,x*U,-8,152,dir,t+i,0,party?'cheer':'ground')});
    [4,2,3,0,1].forEach(i=>{const f=g.friends[i];if(f.state!==3||f.joy<4)return;let [x,dir]=homeOf[i];if(away)[x,dir]=beside(i%2?1:-1,[0,0,.5,1,1][i]);c.save();c.translate(x*U,-14);c.scale(i===2||i===3?dir:-dir,1);friendArt(c,i,t+i,{happy:party});c.restore()});
    c.save();c.translate(STALL*U,-3);c.scale(.74,.74);
    DigArt.stall(c,t,()=>{if(!away)who.forEach((id,i)=>{const joy=g.sold;actor(c,id,(who.length>1?-42+i*92:-8),-26,152,(g.px+.5)*U<STALL*U+(who.length>1?-42+i*92:0)?-1:1,t+i,0,joy?'cheer':'ground')})},atStall()&&shop.some((_,k)=>price(k)<=g.coins)?1:0);c.restore();
  }
  function grounds(c,x0,x1,y0,y1,t){
    for(let y=Math.max(0,y0);y<=Math.min(DEPTH-1,y1);y++)for(let x=Math.max(0,x0);x<=Math.min(W-1,x1);x++){
      const i=y*W+x,k=g.kind[i];if(k<COOKIE||g.got[i])continue;
      const [X,Y]=spot(x,y),phase=noise(x,y,4)*20;
      if(k===COOKIE)stamp(c,'c'+g.up[COOKIES],X,Y,.86+.03*Math.sin(t*3+phase),q=>{shade(q);DigArt.cookie(q,g.up[COOKIES])});
      else if(k===CHEST)stamp(c,'chest',X,Y,.96,q=>{shade(q);q.scale(.95,.95);DigArt.chest(q)});
      else if(k===STINK||k===LAVA){c.save();c.translate(X,Y);c.scale(.86,.86);k===LAVA?DigArt.lava(c,t+phase):DigArt.stink(c,t+phase);c.restore()}
      else if(k>=WISH){c.save();c.translate(X,Y+Math.sin(t*2)*3);DigArt.glow(c,72,'#fff2a0',.75+.2*Math.sin(t*4));wishes[wishKeys[k-WISH]].draw(c,t);c.restore()}
      else stamp(c,'g'+(k-FIND),X,Y,.82,q=>{shade(q);finds[k-FIND].draw(q)});
    }
  }
  const shade=q=>oval(q,0,3,43,40,'#1d081a59');
  function twinkles(c,x0,x1,y0,y1,t){
    for(let y=Math.max(0,y0);y<=Math.min(DEPTH-1,y1);y++)for(let x=Math.max(0,x0);x<=Math.min(W-1,x1);x++){
      const i=y*W+x,k=g.kind[i];if(k<COOKIE||k===STINK||g.got[i])continue;
      const phase=noise(x,y,4)*20,s=Math.sin(t*1.7+phase);if(s<.55&&k<WISH)continue;
      const [X,Y]=spot(x,y),r=k>=WISH?13+5*s:(s-.55)*26;sparkle(c,X+(noise(x,y,5)-.5)*46,Y-22+noise(x,y,6)*20,r,'#fffdf0');
    }
  }
  function caves(c,x0,x1,y0,y1,t){
    g.friends.forEach((f,i)=>{
      if(f.x<x0-3||f.x>x1+3||f.y<y0-3||f.y>y1+3)return;
      const [X]=spot(f.x,0),floor=(f.y+1)*U-5,last=i===5,high=last?3:2;
      c.save();c.translate(X-(last?170:0),(f.y+1-high)*U+6);c.scale(.8,.8);DigArt.lantern(c,t+i);c.restore();
      if(last){
        // A heap of gold, with the golden bone on top.
        for(let n=0;n<26;n++){const a=n*2.39,r=Math.sqrt(n)*17;drawFind(c,2,X+128+Math.cos(a)*r*1.15,floor-10-Math.max(0,34-r*.42),.36)}
        if(!g.show||g.show.t<1.2){c.save();c.translate(X+128,floor-74+Math.sin(t*2)*4);c.scale(.8,.8);DigArt.goldenBone(c,t);c.restore()}
      }
      if(last&&g.show?.fly)return;
      const joy=f.joy??9;if(f.state===3&&joy>=4&&!last)return;
      const lift=f.state===3&&!last?smooth((joy-2.2)/1.7):0,happy=f.state===3?1:0,facing=g.px<f.x?-1:1,at=X+(last?-28:0);
      c.save();c.translate(at,floor-lift*330);c.globalAlpha=1-smooth((joy-3.2)/.7)*(f.state===3&&!last?1:0);
      if(lift>0){const r=[62,66,86,72,98][i];oval(c,0,-46,r,r,'#d9f6ff44','#ffffffcc',5);oval(c,-r*.4,-46-r*.5,r*.2,r*.12,'#ffffffcc')}
      c.save();c.scale(i===2||i===3||last?facing:-facing,1);friendArt(c,i,t,{happy:happy&&!lift?1:0,egg:f.state<3||joy<.7});c.restore();c.restore();
      if(f.state<3){const s=last?1.12:.92;const away=last?1:-facing;DigArt.bubble(c,at+away*(last?64:58),floor-(last?240:[140,150,150,154,206][i]),s*(f.state===2?1+.05*Math.sin(t*8):1),t,q=>wishes[cast[i].wish].draw(q,t),-away)}
    });
  }
  function leash(c,x0,y0,x1,y1){
    const d=Math.hypot(x1-x0,y1-y0),sag=Math.max(0,96-d)*.55;c.lineCap='round';
    for(const [w,color] of [[7,'#3a1216'],[3.8,'#e0473f']]){c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo((x0+x1)/2,(y0+y1)/2+sag,x1,y1);c.lineWidth=w;c.strokeStyle=color;c.stroke()}
  }
  function friendOnLeash(c,t,seat){
    if(g.hero===2)return;
    const p=g.pal,id=g.hero,h=[98,91][id],[X,Y]=spot(p.x,p.y);
    // The ring on Bobbie's harness.
    const a=g.tilt,rx=.077*U*g.dir,ry=-.108*U,ring=[(g.px+.5)*U+rx*Math.cos(a)-ry*Math.sin(a*g.dir),(g.py+.5)*U+ry*Math.cos(a)+rx*Math.sin(a)*g.dir];
    c.save();
    if(seat){c.translate(...seat);frame(c,'poses',poses[id][3],0,0,h*1.02);c.restore();return}
    let hand;
    if(p.mode==='hang'){
      // Hangs from the leash by one hand and swings.
      const k=h*1.04/[390,381][id],hx=(id?23:26)*h/110,hy=-h*1.0;
      leash(c,...ring,X+hx*p.dir*.2,Y-34);c.translate(X,Y-34);c.rotate(p.swing);c.scale(p.dir,1);c.translate(-hx,-hy);frame(c,'poses',poses[id][3],0,0,h*1.04);c.restore();return;
    }
    const floor=Y+42;
    if(p.mode==='drop'){hand=[X+p.dir*h*.2,floor-h*.95];leash(c,...ring,...hand);actor(c,id,X,floor-6,98,p.dir,t,0,'jump',260)}
    else{hand=[X+p.dir*h*.2,floor-h*.45];if(p.mode==='run')leash(c,...ring,...hand);actor(c,id,X,floor,98,p.dir,t,p.mode==='run'?p.walk+.001:0);if(p.mode!=='run')leash(c,...ring,...hand)}
    c.restore();
  }
  function bobbie(c,t){
    const a=g.act,type=a?.type,[X,Y]=spot(g.px,g.py),gear=[g.up[HELMET],g.up[SACK],g.up[PAWS],g.up[TAIL]];
    let move=g.mood?'sleep':type==='dig'?'dig':type==='walk'?'run':type==='fly'?'fly':type==='fall'?'fall':type==='bump'?(a.dy<0?'fly':'stand'):g.rest>.4?'sit':'stand';
    if(g.sold||g.seen.joy>g.t)move='cheer';
    DigArt.dog(c,X,Y,U,{move,dir:g.dir,tilt:g.tilt,t,walk:g.walk,gear,fill:g.bag.length/level(SACK),power:g.power,hover:!!a?.hover,lamp:g.py>-.5?1:.25});
  }
  function balloon(c,t){
    const s=g.clock,[X]=spot(g.px,0),down=1-smooth((s-1.1)/.8),up=s>=3.1?smooth((s-4.3)/.8):0,y=(g.py+.3)*U-down*560-up*720;
    if(s<1.1)return;
    const key=g.hero===0?'cat':'pups',h=168,[,,,,,sw,sh]=atlas[key];
    c.lineCap='round';c.lineWidth=3;c.strokeStyle='#fffdf0';if(down<.02&&!up){for(const u of [-26,30]){c.beginPath();c.moveTo(X,y-96);c.quadraticCurveTo(X+u*.3,y-50,X+u,y);c.stroke()}}
    sprite(c,key,X,y-96-h/2+6,h*sw/sh,h);
  }
  function rider(c,t){
    // The dragon carries everyone home in a basket.
    const s=g.show,[X]=spot(s.x,0),Y=(s.y+1)*U,sway=s.home?0:Math.sin(t*3)*5,landed=s.home?smooth((s.t-s.since-1)/.6):0,id=g.hero;
    if(!s.home)for(let i=0;i<7;i++){c.globalAlpha=.6;c.fillStyle=hues[i];c.fillRect(X-77+i*22,Y-6,22,Math.min(1100,Math.max(0,(s.low+1)*U-Y)))}
    c.globalAlpha=1;
    const K=1.36,top=Y-276-14*landed,beat=Math.sin(t*9)*5;
    c.lineCap='round';for(const [w,color] of [[9,DigArt.LINE],[5,'#e7b45f']])for(const u of [-1,1]){c.beginPath();c.moveTo(X+8+u*20,top+beat-4);c.quadraticCurveTo(X+u*46*K,(top+Y-70*K)/2,X+u*68*K+sway,Y-66*K);c.lineWidth=w;c.strokeStyle=color;c.stroke()}
    c.save();c.translate(X,top+beat);c.scale(1.3,1.3);DigArt.dragon(c,t,{flap:1,happy:1,fly:1});c.restore();
    c.save();c.translate(X+sway,Y);c.scale(K,K);
    if(id<2){frame(c,'poses',poses[id][3],-36,-34-Math.abs(Math.sin(t*6))*5,112);DigArt.dog(c,26,-88,100,{move:'sit',t,gear:[g.up[HELMET],g.up[SACK],0,0],fill:1})}
    else DigArt.dog(c,-4,-90,108,{move:'sit',t,gear:[g.up[HELMET],g.up[SACK],0,0],fill:1});
    DigArt.basket(c);c.restore();
    c.save();c.translate(X+4+sway*.5,Y-236+Math.sin(t*3)*4);c.scale(.8,.8);DigArt.goldenBone(c,t);c.restore();
  }
  function draw(){
    if(!g)return;
    const a=arcade,c=ctx,{T,cols,rows}=view,t=g.t;let vx=view.x,vy=view.y;
    if(g.shake>0&&!reduced){vx+=Math.sin(t*61)*g.shake*.12;vy+=Math.cos(t*53)*g.shake*.12}
    const x0=Math.floor(vx),x1=Math.ceil(vx+cols),y0=Math.floor(vy),y1=Math.ceil(vy+rows),line=-vy*T;
    if(line>0){c.save();c.translate(0,line-a.h);skyScene(c,a.w,a.h,t,0,vx*T);c.restore()}
    c.save();c.scale(T/U,T/U);c.translate(-vx*U,-vy*U);
    if(vy<.6)surface(c,vx,vx+cols,t);
    c.restore();
    DigGround.draw(c,vx,vy,cols,rows,T,g.act?.dy||(g.show?.fly?-1:g.homing?-1:0));
    c.save();c.scale(T/U,T/U);c.translate(-vx*U,-vy*U);
    const target=g.act?.type==='dig'&&g.act.y<0&&g.act.dy?g.act.x:-9;
    if(vy<1)lawn(c,vx,vx+cols,0,.62,x=>inside(x,0)&&(!!g.dug[x]||x===target));
    caves(c,x0,x1,y0,y1,t);grounds(c,x0,x1,y0,y1,t);
    for(const l of g.loose){const [X,Y]=spot(l.x,l.y);if(l.ids.length===1)drawFind(c,l.ids[0],X,Y+16,.62);else{l.ids.slice(-3).forEach((id,i)=>drawFind(c,id,X-22+i*22,Y+2-(i%2)*8,.44));c.save();c.translate(X,Y+30);c.scale(.62,.62);c.translate(-122,-104);DigArt.sack(c,g.up[SACK],.8);c.restore()}}
    if(g.chest){c.save();c.translate(g.chest.x,g.chest.y);c.globalAlpha=clamp(g.chest.life*2,0,1);DigArt.chest(c,1);c.restore()}
    const [BX,BY]=spot(g.px,g.py),deep=clamp(g.py/12,0,1);
    if(g.py>-.6){c.save();c.translate(BX+12*g.dir,BY-6);DigArt.glow(c,118,'#ffe7a0',.22+.36*deep);c.restore()}
    if(g.show?.fly)rider(c,t);
    else{
      friendOnLeash(c,t);bobbie(c,t);if(g.mood)balloon(c,t);
      if(g.show&&g.show.t>1.2){const s=smooth((g.show.t-1.2)/.9),[FX]=spot(g.show.x,0);c.save();c.translate(mix(FX+128,BX,s),mix((g.show.y+1)*U-80,BY-104,s)-Math.sin(s*Math.PI)*70);DigArt.goldenBone(c,t);c.restore()}
    }
    c.fillStyle='#fff';
    for(const p of g.puffs){c.globalAlpha=clamp(p.life*1.6,0,.75);oval(c,p.x,p.y,p.r,p.r*.86,p.color||'#f3dcb8')}c.globalAlpha=1;
    for(const p of g.clods){c.globalAlpha=clamp(p.life*5,0,1);oval(c,p.x,p.y,p.r,p.r*.8,p.color,'#2b123088',1.4)}c.globalAlpha=1;
    c.restore();
    night(c,t,vx,vy);
    c.save();c.scale(T/U,T/U);c.translate(-vx*U,-vy*U);
    twinkles(c,x0,x1,y0,y1,t);drawBits(c,g);
    for(const f of g.flying)drawFind(c,f.k,f.x,f.y,f.to?clamp(f.life*2.2,.25,.8):.4);
    if(g.mood&&g.clock<3)for(let i=0;i<3;i++){const s=(t*.6+i/3)%1;c.globalAlpha=1-s;label(c,'z',BX+30+s*44+i*5,BY-46-s*80,22+s*22,'#3b6fd6')}c.globalAlpha=1;
    if(!g.digs&&g.y<0&&!g.mood&&!g.act){const y=6+Math.abs(Math.sin(t*4))*20,[X]=spot(g.x,0);shape(c,'M'+(X-15)+' '+(y+4)+' h30 v30 h22 l-37 40 l-37 -40 h22Z',band(c,0,y,0,y+74,['#fff2a0','#ffb21f']),'#fffdf0',7);shape(c,'M'+(X-15)+' '+(y+4)+' h30 v30 h22 l-37 40 l-37 -40 h22Z',null,'#a3570a',2.4)}
    for(const n of g.notes){c.globalAlpha=clamp(n.life*2.4,0,1);tag(c,n.text,n.x,n.y,n.size*(1+.25*clamp(n.life-1,0,1)),n.color)}c.globalAlpha=1;
    c.restore();
    pointers2(c,t,vx,vy);gauge(c,t);wipe(c);hud();
  }
  function tag(c,text,x,y,size,color){
    c.save();c.textAlign='center';c.textBaseline='middle';c.font='900 '+size+'px "Comic Sans MS","Chalkboard SE",system-ui,sans-serif';c.lineJoin='round';
    c.lineWidth=size*.26;c.strokeStyle='#4a1a3a';c.strokeText(text,x,y);c.fillStyle=color;c.fillText(text,x,y);c.restore();
  }
  // It gets darker on the way down. The lamp on his helmet makes a round pool of light.
  function night(c,t,vx,vy){
    const {T}=view,a=arcade,dark=g.show?.fly?.1:clamp((g.py-4)/80,0,1)*.5+.08*clamp(g.py/6,0,1);
    if(dark<.02)return;
    const x=(g.px+.5+.25*g.dir-vx)*T,y=(g.py+.45-vy)*T,r=level(HELMET)*T*1.5*(1+.012*Math.sin(t*6)),h=c.createRadialGradient(x,y,T*.7,x,y,r);
    h.addColorStop(0,'rgba(18,6,44,0)');h.addColorStop(.45,'rgba(18,6,44,'+dark*.42+')');h.addColorStop(1,'rgba(18,6,44,'+dark+')');
    const top=clamp(-vy*T,0,a.h);c.fillStyle=h;c.fillRect(0,top,a.w,a.h-top);
  }
  // A friend or a lost thing that is out of sight gets a sign at the edge of the screen.
  function pointers2(c,t,vx,vy){
    const {T}=view,a=arcade,m=Math.min(66,a.w*.1),box=[m,a.h*(a.w>a.h?.2:.17),a.w-m*(a.w>a.h?1.9:1.75),a.w>a.h?a.h*.74:Math.min(a.h*.8,view.low-m*.9)];
    if(g.mood||g.show)return;
    g.friends.forEach((f,i)=>{
      if(f.state!==1&&f.state!==2)return;
      const X=((f.state===1?f.ix:f.x)+.5-vx)*T,Y=((f.state===1?f.iy:f.y)+.4-vy)*T;
      if(X>m*.6&&X<a.w-m*.9&&Y>box[1]*.6&&Y<a.h-m*.5)return;
      const y=clamp(Y,box[1],box[3]),x=clamp(X,box[0],box[2]-(Math.abs(y-view.mark[1])<62?view.mark[0]:0)),q=Math.atan2(Y-y,X-x),r=36+2*Math.sin(t*5);
      c.save();c.translate(x,y);c.save();c.rotate(q);shape(c,'M'+(r-6)+' -20 L'+(r+24)+' 0 L'+(r-6)+' 20Z','#ffc62f','#fffdf0',5);c.restore();
      oval(c,0,0,r,r,band(c,0,-r,0,r,['#fffdf2','#d8efff']),'#ffc62f',5);c.scale(.62,.62);
      if(f.state===1)wishes[cast[i].wish].draw(c,t);else{c.translate(0,i===4||i===5?46:40);c.scale(...(i===5?[.5,.5]:i===4?[.62,.62]:[.86,.86]));friendArt(c,i,t,{egg:true})}
      c.restore();
    });
  }
  // How deep is he? The six friends and the golden bone show what is still to come.
  const tones=['#a9612d','#e0752f','#f0c566','#74c8ff','#a05cf0','#c8371f','#2c3f9c'];
  function gauge(c,t){
    const a=arcade,css=a.w/Math.max(1,field.clientWidth),wide=a.w>a.h,w=Math.max(13,11*css),x=a.w-Math.max(30,25*css),y0=view.bar[0],y1=view.bar[1],at=y=>mix(y0,y1,clamp((y+1)/(DEPTH-2),0,1)),r=Math.max(15,12*css);
    if(y1-y0<110||g.show)return;
    c.save();panel(c,x-w/2-4,y0-10,w+8,y1-y0+20,w,'#fffdf2','#17498f55',2);
    c.beginPath();c.roundRect(x-w/2,y0-6,w,y1-y0+12,w/2);c.clip();c.fillStyle='#8fdc3f';c.fillRect(x-w,y0-8,w*2,14);
    layers.forEach((l,i)=>{const top=at(l.row),end=i+1<layers.length?at(layers[i+1].row):y1+8;c.fillStyle=tones[i];c.fillRect(x-w,top,w*2,end-top)});
    c.fillStyle='#fff';c.globalAlpha=.34;c.fillRect(x-w/2,y0-8,w*.32,y1-y0+20);c.restore();
    g.friends.forEach((f,i)=>{
      const y=at(f.y),known=f.state>0;c.save();c.translate(x-w*.5-r*.72,y);oval(c,0,0,r,r,f.state===3?'#ffe98a':'#fffdf2',f.state===3?'#f29a12':'#17498f',2.4);
      if(!known){c.fillStyle='#17498f';c.font='900 '+r*1.35+'px "Comic Sans MS","Chalkboard SE",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('?',0,r*.08)}
      else{c.beginPath();c.arc(0,0,r-1.5,0,TAU);c.clip();const k=r/([44,48,58,52,78,86][i]);c.scale(k,k);c.translate(0,[42,44,62,48,82,110][i]);friendArt(c,i,0,{egg:f.state<3})}
      c.restore();
    });
    const y=at(g.py),m=Math.max(0,Math.round(g.py+1));c.save();c.translate(x,y);c.scale(r/14,r/14);
    c.font='900 19px "Comic Sans MS","Chalkboard SE",system-ui,sans-serif';const wide2=c.measureText(m+' m').width+44;panel(c,14-wide2,-14,wide2,28,14,'#ff5a92','#fffdf2',3);view.mark=[(wide2-14)*r/14,y];
    c.textAlign='right';c.textBaseline='middle';c.fillStyle='#fff';c.fillText(m+' m',-20,1.5);oval(c,0,0,16.5,16.5,'#ff5a92','#fffdf2',3);DigArt.paw(c,0,-.5,.52,'#fffdf2');c.restore();
  }
  function wipe(c){
    if(!g.mood)return;
    const s=g.clock,k=s<3.1?1-smooth((s-2.55)/.5):smooth((s-3.15)/.6);if(k>=1)return;
    const a=arcade,{T}=view,x=(g.px+.5-view.x)*T,y=(g.py+.4-view.y)*T,r=k*Math.hypot(a.w,a.h);
    c.fillStyle='#2b1652';c.beginPath();c.rect(0,0,a.w,a.h);c.arc(x,y,Math.max(0,r),0,TAU,true);c.fill();
  }

  /* ---- The page around it: energy, backpack, shop and controls ------------------------------------------ */
  const shown={};
  function put(id,value,write){if(shown[id]===value)return;shown[id]=value;write(value)}
  function hud(){
    const eat=full()/5;
    [...$('larder').children].forEach((k,i)=>{
      const part=clamp(g.energy/eat-i,0,1),bites=part>=.999?0:part<=0?9:clamp(Math.round((1-part)*8),1,8);
      put('cookie'+i,g.up[COOKIES]+'/'+bites,()=>{const c=k.getContext('2d');c.clearRect(0,0,96,96);c.save();c.translate(48,48);c.scale(1.36,1.36);oval(c,0,0,25,25,'#0d2a5a66','#ffffff44',2.4);c.restore();
        if(bites<9){const s=document.createElement('canvas');s.width=s.height=96;const q=s.getContext('2d');q.translate(48,48);q.scale(1.36,1.36);DigArt.cookie(q,g.up[COOKIES],bites/9);c.drawImage(s,0,0)}});
    });
    put('away',!!g.show,v=>$('controls').classList.toggle('away',v));
    put('low',g.energy<full()*.2&&!g.show,v=>$('dig').classList.toggle('low',v));
    put('bag',g.bag.length+'/'+level(SACK),v=>{$('pouch').querySelector('b').textContent=v});
    put('sack',g.up[SACK],()=>{const c=$('pouch').querySelector('canvas').getContext('2d');c.clearRect(0,0,96,96);c.save();c.translate(46,60);c.scale(1.26,1.26);c.translate(-122,-104);DigArt.sack(c,g.up[SACK],.5,false);c.restore()});
    put('bagFull',g.bag.length>=level(SACK),v=>$('pouch').classList.toggle('full',v));
    put('bagShake',g.bagShake>0,v=>$('pouch').classList.toggle('shake',v));
    put('coins',g.coins,v=>{$('coins').lastChild.textContent=v.toLocaleString('nl-NL')});
    const button=$('controls').querySelector('.den'),near=atStall();
    if(button){
      put('den',near,v=>{button.querySelector('use').setAttribute('href',v?'#basket':'#home');button.setAttribute('aria-label',v?'Winkel':'Naar huis')});
      put('denCall',!g.mood&&!g.show&&(near?shop.some((_,k)=>price(k)<=g.coins):g.energy<full()*.2||g.bag.length>=level(SACK)),v=>button.classList.toggle('call',v));
    }
  }
  function say(text){const p=$('digNote');p.textContent=text;p.classList.remove('show');void p.offsetWidth;p.classList.add('show')}
  function pad(){
    const el=$('controls');el.className='touch arcade digging';el.replaceChildren();
    const make=(key,name,icon,cls)=>{const b=document.createElement('button');b.type='button';b.className='round '+cls;b.dataset.key=key;b.setAttribute('aria-label',name);b.innerHTML='<svg><use href="#'+icon+'"/></svg>';return b};
    const side=(...list)=>{const d=document.createElement('div');d.append(...list);el.append(d)};
    side(make('0L','Links','left',''),make('0R','Rechts','left','right'));side(make('0H','Naar huis','home','fire den'));side(make('0U','Omhoog','left','rise'),make('0D','Omlaag','left','dive'));
    delete shown.den;delete shown.denCall;
  }
  function openShop(){
    if(!g||g.mood||g.show)return;
    release();finger.go=false;g.route.length=0;g.seen.shop=1;$('shop').hidden=false;wares();
  }
  function closeShop(){$('shop').hidden=true;release();save();if(document.activeElement instanceof HTMLElement)document.activeElement.blur()}
  function wares(){
    $('purse').lastChild.textContent=g.coins.toLocaleString('nl-NL');
    [...$('wares').children].forEach((b,k)=>{
      const cost=price(k),top=cost===Infinity,next=Math.min(4,g.up[k]+1),c=b.querySelector('canvas').getContext('2d');
      c.clearRect(0,0,220,170);c.save();c.translate(110,85);c.scale(1.42,1.42);DigArt.ware(c,k,next);c.restore();
      b.classList.toggle('ready',cost<=g.coins);b.classList.toggle('top',top);b.querySelector('.cost').textContent=top?'Klaar!':cost.toLocaleString('nl-NL');
      [...b.querySelector('.dots').children].forEach((d,i)=>d.classList.toggle('on',i<g.up[k]));
      b.setAttribute('aria-label',shop[k].name+', '+shop[k].about+(top?', klaar':', kost '+cost+' munten'));
    });
  }
  function buy(k){
    const cost=price(k),b=$('wares').children[k];
    b.classList.remove('bought','poor');void b.offsetWidth;
    if(cost>g.coins){if(cost<Infinity)b.classList.add('poor');return}
    const before=full();g.coins-=cost;g.up[k]++;if(k===COOKIES)g.energy=full();else if(before)g.energy=Math.min(g.energy,full());
    b.classList.add('bought');Sound.fx('rescue');wares();save();
  }
  shop.forEach((ware,k)=>{
    const b=document.createElement('button');b.type='button';b.className='ware';
    b.innerHTML='<canvas width="220" height="170"></canvas><b></b><small></small><span class="dots"><i></i><i></i><i></i><i></i></span><span class="cost"></span>';
    b.querySelector('b').textContent=ware.name;b.querySelector('small').textContent=ware.about;b.addEventListener('click',()=>buy(k));$('wares').append(b);
  });
  for(let i=0;i<5;i++){const k=document.createElement('canvas');k.width=k.height=96;$('larder').append(k)}
  $('shopDone').addEventListener('click',closeShop);

  /* ---- Fingers and keys ------------------------------------------------------------------------------------ */
  const finger={id:null,go:false,x:0,y:0,at:0,key:'',tile(){return [clamp(Math.floor(view.x+finger.x*view.cols),0,W-1),clamp(Math.floor(view.y+finger.y*view.rows),-3,DEPTH-1)]}};
  const mine=()=>mode===8&&screenName==='run'&&g&&!g.done;
  const aim=e=>{const r=field.getBoundingClientRect();finger.x=(e.clientX-r.left)/r.width;finger.y=(e.clientY-r.top)/r.height};
  $('run').addEventListener('pointerdown',e=>{
    if(!mine()||e.button>0||g.mood||g.show||!$('shop').hidden||e.target.closest('button,#shop'))return;
    e.preventDefault();aim(e);const [x,y]=finger.tile();
    if(y<0&&Math.abs(view.x+finger.x*view.cols-STALL)<1.5&&atStall()&&g.y<0){openShop();return}
    if(x===g.x&&y===g.y){Sound.fx('bark');return}
    finger.id=e.pointerId;finger.at=performance.now();finger.go=true;finger.key='';g.homing=false;g.queued=null;
  });
  $('run').addEventListener('pointermove',e=>{if(e.pointerId===finger.id&&finger.go)aim(e)});
  for(const event of ['pointerup','pointercancel','lostpointercapture'])$('run').addEventListener(event,e=>{
    if(e.pointerId!==finger.id)return;
    finger.id=null;if(!finger.go)return;finger.go=false;
    // A short tap sends him all the way there. After a longer press he stops when the finger lifts.
    if(g&&performance.now()-finger.at>350)g.route.length=0;else if(g&&!g.route.length&&event==='pointerup'){const [x,y]=finger.tile();g.route=way(x,y)}
  });
  window.addEventListener('keydown',e=>{
    if(!mine()||e.ctrlKey||e.altKey||e.metaKey)return;
    if(['Escape','KeyP'].includes(e.code)&&$('shop').hidden){save();return}
    if(!$('shop').hidden){
      const list=[...$('wares').children,$('shopDone')],i=list.indexOf(document.activeElement),step={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[e.code];
      if(step){list[i<0?0:(i+step+list.length)%list.length].focus({preventScroll:true})}
      else if(['Space','Enter','NumpadEnter'].includes(e.code)){if(!e.repeat)(i<0?$('shopDone'):list[i]).click()}
      else if(e.code==='Escape')closeShop();
      else return;
      e.preventDefault();e.stopImmediatePropagation();return;
    }
    if(e.code==='ArrowDown'||e.code==='KeyS'){e.preventDefault();e.stopImmediatePropagation();held.add(e.code);if(!e.repeat)taps.add(e.code)}
  });
  for(const event of ['pagehide','blur'])window.addEventListener(event,()=>{if(mode===8)save()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode===8)save()});
  document.addEventListener('click',e=>{if(mode===8&&e.target.closest('[data-go]'))save()},true);
  const again=$('newGarden');let sure=0;
  again.addEventListener('click',()=>{
    if(Date.now()-sure>4000){sure=Date.now();again.lastChild.textContent='Zeker weten?';setTimeout(()=>{again.lastChild.textContent='Nieuwe tuin';sure=0},4000);return}
    sure=0;again.lastChild.textContent='Nieuwe tuin';forget(chosen);g=null;go('run');
  });

  // The buttons in the corner may grow in number. Without enough room next to them, the cookies move below.
  function room(){
    const box=$('dig'),stock=box.firstElementChild,free=Math.min(...[...$('tools').children].filter(b=>b.offsetWidth).map(b=>b.getBoundingClientRect().left));
    box.style.setProperty('--corner',innerWidth-free+'px');box.classList.remove('under');
    box.classList.toggle('under',$('larder').getBoundingClientRect().right>free-8||stock.scrollWidth>stock.clientWidth+1);
  }

  /* ---- What the menu and the other pages need ------------------------------------------------------------------ */
  function fit(){
    fitArcade();pad();room();
    const a=arcade,css=a.w/Math.max(1,field.clientWidth);
    view.T=clamp(Math.sqrt(a.w*a.h)/10.1,Math.min(47*css,a.w/6),a.h/7.6);view.cols=a.w/view.T;view.rows=a.h/view.T;
    const top=Math.max($('hold').getBoundingClientRect().bottom,$('dig').classList.contains('under')?$('dig').firstElementChild.getBoundingClientRect().bottom:0),low=$('controls').lastElementChild.getBoundingClientRect().top,r=16*css+18;
    view.bar=[top*css+r+8,low*css-r-6];view.low=low*css;
    DigGround.setup(land,view.T*field.width/a.w,view.cols,view.rows);stamps.clear();
  }
  function start(){
    save();DigGround.forget();open(chosen);for(const k of Object.keys(shown))delete shown[k];
    $('shop').hidden=true;$('digNote').classList.remove('show');finger.go=false;
    // The page was closed in the middle of the ending: show it again.
    if(g.friends[5].state===3)finale();
    fit();snap();hud();
  }
  function resize(){if(!g)return start();fit();const [x,y]=aimed();view.x=x;view.y=y;finger.go=false}
  const result=()=>({points:g.points,stars:helped(),detail:'100 m',win:true,title:'Het gouden bot!',id:g.id});
  const guide=touch=>['Graaf diep en zoek het gouden bot!',
    touch?'Tik waar Bobbie moet graven, of gebruik de pijltjes.':'Graaf met ← ↓ →. Vlieg omhoog met ↑.',
    'Koekjes bijna op? Druk op het huisje. In de winkel koop je iets moois!'];
  // A small piece of garden for pictures: a list of open tiles and a list of treasures.
  function patch(c,x,y,cols,rows,T,holes,things,now){
    const key=([a,b])=>a+','+b,set=new Set(holes.map(key)),w={open:(a,b)=>b<0||set.has(a+','+b)||!!now&&a===now.x&&b===now.y,stone:()=>false};
    DigGround.scene(c,w,x,y,cols,rows,T,now);
    c.save();c.scale(T/U,T/U);c.translate(-x*U,-y*U);
    for(const [a,b,id,k=.9] of things){const [X,Y]=spot(a,b);c.save();c.translate(X,Y);c.scale(k,k);shade(c);finds[id].draw(c);c.restore()}
    lawn(c,x,x+cols,0,.62,a=>set.has(a+',0')||!!now&&now.y===0&&now.x===a);c.restore();
  }
  function air(c,w,h){c.fillStyle=band(c,0,0,0,h,['#46b8ff','#a5e8ff','#fff8c6']);c.fillRect(0,0,w,h);for(const [x,y,s] of [[.16,.42,.5],[.83,.3,.44]])puff(c,w*x,h*y,w*s,.85)}
  function tile(c){
    c.clearRect(0,0,500,452);air(c,500,150);
    const T=168,x=-.99,y=-.64;patch(c,x,y,500/T,452/T,T,[[0,0]],[[-1,.18,7,1.02],[1,.1,9,1.02],[-1,1.12,2,.9],[1,1.1,5,.94]],{x:0,y:1,dx:0,dy:1,p:.62});
    c.save();c.scale(T/U,T/U);c.translate(-x*U,-y*U);c.save();c.translate(52,74);DigArt.glow(c,120,'#ffe7a0',.8);c.restore();
    for(const [u,v,r] of [[14,8,7],[86,-6,8],[4,-22,5],[97,-30,5],[30,-34,6],[72,-44,5]])oval(c,u,v,r,r*.8,'#a5622f','#2b1230',2);
    DigArt.dog(c,50,64,U*1.12,{move:'dig',tilt:1.02,t:.115,gear:[0,0,0,0],fill:.8});c.restore();
    for(const [u,v,r] of [[52,178,15],[450,158,19],[112,392,12],[404,388,14]])sparkle(c,u,v,r,'#fffdf0');
  }
  // The guide shows one short trip: down, along to a gem, and back up.
  const trip=[[1,-1],[1,0],[1,1],[2,1],[2,2],[2,3]],loot=[[2,1,2],[2,3,7],[0,1,1],[3,2,5],[0,3,3],[1,3,4]];
  function preview(c,t){
    const T=100,digging=.85,flying=.24,n=trip.length-1,round=n*digging+.5+n*flying+.9;let s=(t+3.1)%round,x=1,y=-1,dug=n,now=null,move='sit',tilt=0,dir=1;
    if(s<n*digging){const i=Math.floor(s/digging),p=s/digging-i,[ax,ay]=trip[i],[bx,by]=trip[i+1];dug=i;now={x:bx,y:by,dx:bx-ax,dy:by-ay,p:Math.max(.04,p)};x=mix(ax,bx,p);y=mix(ay,by,p);move='dig';tilt=by>ay?1.12:.06}
    else if((s-=n*digging)<.5){[x,y]=trip[n];move='cheer'}
    else if((s-=.5)<n*flying){const i=n-Math.floor(s/flying),p=s/flying%1,[ax,ay]=trip[i],[bx,by]=trip[i-1];x=mix(ax,bx,p);y=mix(ay,by,p);move='fly';dir=bx<ax?-1:1}
    air(c,400,130);
    const taken=trip.slice(1,dug+1).map(p=>p.join()),holes=trip.slice(1,dug+1),oy=-1.25;
    patch(c,0,oy,4,5.4,T,holes,loot.filter(([a,b])=>!taken.includes(a+','+b)),now);
    c.save();c.translate(0,-oy*U);const [X,Y]=spot(x,y);if(y>-.5){c.save();c.translate(X,Y);DigArt.glow(c,95,'#ffe7a0',.5);c.restore()}
    DigArt.dog(c,X,Y,U,{move,dir,tilt,t:t+.05,gear:[0,0,0,0],fill:taken.length/6});c.restore();
    loot.forEach(([a,b],i)=>{if(!taken.includes(a+','+b))sparkle(c,a*U+72,(b-oy)*U+26,8+5*Math.sin(t*3+i*2),'#fffdf0')});
  }
  function portrait(c,id){
    const d=load(id);oval(c,240,270,196,196,band(c,0,74,0,466,['#46b8ff','#c9f1ff','#d8f59a']),'white',11);sprite(c,'turf',240,520,470);
    const dogX=id===2?236:318,size=id===2?390:262;
    if(id<2){actor(c,id,138,500,356,1,0);leash(c,318+.077*262,500-262*.42-.108*262,138+356*.17,500-356*.44)}
    DigArt.dog(c,dogX,502-size*.42,size,{move:'sit',t:0,gear:d?[d.up[HELMET],d.up[SACK],0,0]:[0,0,0,0],fill:.6});
    // A garden that was started before shows how deep it is.
    if(d&&d.deepest){c.save();c.translate(240,66);panel(c,-104,-34,208,64,32,'#ff5a92','#fffdf2',6);DigArt.paw(c,-66,-2,1.05,'#fffdf2');c.font='900 38px "Comic Sans MS","Chalkboard SE",system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';c.fillText(d.deepest+' m',22,0);c.restore()}
  }
  function prize(c){
    const id=g?g.hero:2,gear=g?[g.up[HELMET],g.up[SACK],0,0]:[4,4,0,0];
    c.save();c.translate(88,292);c.scale(1.18,1.18);DigArt.dragon(c,.3,{happy:1});c.restore();
    DigArt.dog(c,214,196,226,{move:'cheer',t:0,gear,fill:1});if(id<2)actor(c,id,322,290,196,-1,0,0,'cheer');
    c.save();c.translate(214,44);c.scale(1.05,1.05);DigArt.goldenBone(c,1);c.restore();
  }
  const zoom=(k,y,f)=>c=>{c.save();c.translate(0,y);c.scale(k,k);f(c);c.restore()};
  const stickers=[
    ['digdog','Bobbie graaft',c=>DigArt.dog(c,-9,-6,216,{move:'dig',tilt:.9,t:.115,gear:[0,0,1,0],fill:.7})],
    ['digsit','Bobbie met helm',c=>DigArt.dog(c,8,18,232,{move:'sit',t:0,gear:[1,2,0,0],fill:.7})],
    ['digbone','Gouden bot',zoom(2.3,0,c=>DigArt.goldenBone(c,1,0))],['digdino','Dino',zoom(1.86,100,c=>DigArt.dino(c,.2))],['digegg','Dino-ei',zoom(2.25,98,c=>DigArt.egg(c,0,1))],
    ['digdragon','Draakje',zoom(1.3,104,c=>DigArt.dragon(c,.3))],['digchest','Schatkist',zoom(2.4,6,c=>DigArt.chest(c,1,0))],['digteddy','Knuffelbeer',zoom(2.5,0,wishes.teddy.draw)],['digstink','Stinkwolkje',zoom(2.3,30,c=>DigArt.stink(c,.5))],
    ...finds.slice(1).map((f,i)=>['digfind'+(i+1),f.name,zoom(2.9,0,f.draw)])
  ];
  return {start,resize,update,draw,result,hearts:false,buttons:false,guide,tile,preview,portrait,prize,stickers,
    grow,way,play,get garden(){return g},view,cast,shop,openShop,closeShop,buy,codes:{SOIL,ROCK,SLAB,CAVE,COOKIE,CHEST,STINK,LAVA,FIND,WISH},W,DEPTH};
})();
