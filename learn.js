'use strict';
// Leren (game 12): five places to walk around in. Everything there does something when it is tapped, and Juf Mol, a mole
// who can't see well, asks questions. learn-places.js says what stands where, learn-questions.js has the words and
// sentences, learn-quiz.js makes the questions, learn-voice.js speaks. This file walks, shows and keeps the stars.
const Learn=(()=>{
  const PLACES=['straat','speeltuin','school','apenstad','boerderij'];
  const names={straat:'Straat',speeltuin:'Speeltuin',school:'School',apenstad:'Monkeytown',boerderij:'Boerderij'};
  const paint={straat:['#ff8f5a','#d4452a'],speeltuin:['#6ec6ff','#1c74d8'],school:['#ffc93c','#e98a00'],apenstad:['#b78bff','#7139c4'],boerderij:['#8fd65a','#3f9a2c']};
  const badge={straat:'k-fiets',speeltuin:'paard',school:'k-boek',apenstad:'k-aap',boerderij:'k-koe'};
  const WIDE=2400,HIGH=800,PX=1.5,STARS=8;
  const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const {sin,cos,abs,min,max,PI,hypot,sign}=Math;
  const B=LearnBank,V=LearnVoice;
  const ease=x=>smooth(clamp(x,0,1));

  // ---- What is kept: for every hero an age, stars and stamps -----------------------------------------------------
  const KEY='leren-v1';
  const fresh=()=>({age:0,lift:0,row:0,stars:{},stamps:{},parties:0,past:[]});
  const saved=(()=>{
    let s=[];try{s=JSON.parse(localStorage.getItem(KEY))?.heroes||[]}catch{}
    const number=(x,a,b)=>typeof x==='number'&&x>=a&&x<=b?x:a;
    return[0,1,2].map(i=>{
      const o=s[i]||{},n=fresh();n.age=number(o.age,0,7);n.lift=typeof o.lift==='number'?clamp(o.lift,-1.5,1.5):0;n.row=number(o.row,0,9);n.parties=Math.floor(number(o.parties,0,9999));
      for(const p of PLACES){n.stars[p]=Math.floor(number(o.stars?.[p],0,STARS-1));n.stamps[p]=!!o.stamps?.[p]}
      if(Array.isArray(o.past))n.past=o.past.filter(x=>typeof x==='string').slice(-40);
      return n;
    });
  })();
  const me=()=>saved[chosen];
  function keep(){try{localStorage.setItem(KEY,JSON.stringify({heroes:saved}))}catch{}}

  // ---- Drawings --------------------------------------------------------------------------------------------------
  const pictures={},waiting={};
  function picture(name){
    return waiting[name]??=new Promise((done,fail)=>{
      const a=new Image();a.onload=()=>{pictures[name]=a;done(a)};a.onerror=()=>{delete waiting[name];fail(new Error(name))};a.src='assets/'+name+'.webp';
    });
  }
  const A=LearnAtlas;
  // Where a piece is: on the sheet of the place that is open, or on the one that comes with the menu.
  const spot=n=>P&&A[P.name][n]?[pictures['leren-dingen-'+P.name],A[P.name][n]]:A.begin[n]?[art.leren,A.begin[n]]:null;
  function piece(c,n){const s=spot(n);if(!s||!s[0])return;const b=s[1];c.drawImage(s[0],b[0],b[1],b[2],b[3],-b[4]/PX,-b[5]/PX,b[2]/PX,b[3]/PX)}
  const measures=new Map();
  function size(n){
    const b=P&&A[P.name][n]||PLACES.map(p=>A[p][n]).find(Boolean)||A.begin[n];
    if(!measures.has(b))measures.set(b,[-b[4]/PX,-b[5]/PX,(b[2]-b[4])/PX,(b[3]-b[5])/PX]);return measures.get(b);
  }
  // A part of a piece between u and v (0 to 1 of its width), for a flag in the wind.
  function slice(c,n,u,v,x,y,w){const s=spot(n);if(!s||!s[0])return;const b=s[1];c.drawImage(s[0],b[0]+u*b[2],b[1],(v-u)*b[2],b[3],x-b[4]/PX,y-b[5]/PX,w,b[3]/PX)}
  // An answer picture with its middle at x,y.
  const cardBox=w=>A.kaartjes[B.same[w]||w];
  function card(c,w,x,y,s){
    const b=cardBox(w),img=pictures['leren-kaartjes'];if(!b||!img)return;if(w==='wind')return blow(c,x,y,s);
    const k=s/max(b[2],b[3]);c.drawImage(img,b[0],b[1],b[2],b[3],x-b[2]*k/2,y-b[3]*k/2,b[2]*k,b[3]*k);
  }
  // The wind is the cloud with a face, and it blows.
  function blow(c,x,y,s){
    c.save();c.translate(x,y);c.scale(s/100,s/100);card(c,'wolk',-8,-20,80);c.lineCap=c.lineJoin='round';
    oval(c,13,-8,6.5,4.6,'#ff9db0aa');oval(c,-21,-8,6.5,4.6,'#ff9db0aa');c.strokeStyle='#2f4a78';c.lineWidth=2.6;
    for(const e of [-14,6]){c.beginPath();c.arc(e,-19,5,.15*PI,.85*PI);c.stroke()}
    oval(c,-3,-5,4.6,5.4,'#c8405e','#2f4a78',2.2);
    const lines=()=>{c.beginPath();c.moveTo(-40,18);c.lineTo(34,18);c.arc(34,9.5,8.5,PI/2,-PI*.85,true);c.moveTo(-26,30);c.lineTo(20,30);c.arc(20,38,8,-PI/2,PI*.8);c.moveTo(-46,42);c.lineTo(-10,42);c.stroke()};
    c.strokeStyle='#2f5f9e';c.lineWidth=8;lines();c.strokeStyle='#a9dcff';c.lineWidth=4.2;lines();c.restore();
  }
  const shades=new Map();
  function shade(c,w,x,y,s){
    const b=cardBox(w),img=pictures['leren-kaartjes'];if(!b||!img)return;
    if(!shades.has(w)){const k=document.createElement('canvas');k.width=b[2];k.height=b[3];const d=k.getContext('2d');d.drawImage(img,b[0],b[1],b[2],b[3],0,0,b[2],b[3]);d.globalCompositeOperation='source-in';d.fillStyle='#34406b';d.fillRect(0,0,b[2],b[3]);shades.set(w,k)}
    const k=s/max(b[2],b[3]);c.drawImage(shades.get(w),x-b[2]*k/2,y-b[3]*k/2,b[2]*k,b[3]*k);
  }
  // A birthday cake with n candles. x is its middle, y the foot, w the width.
  function cake(c,x,y,w,n,t){
    const s=size('taartje'),k=w/(s[2]-s[0]);c.save();c.translate(x,y);c.scale(k,k);c.save();c.translate(-(s[0]+s[2])/2,-s[3]);piece(c,'taartje');c.restore();
    const top=-(s[3]-s[1])*.9,colors=['#3a92e6','#ffd83f','#46b551','#a269d8','#ff8f2d','#ff6fa8','#4fd0c8'];
    for(let i=0;i<n;i++){
      const u=n>1?i/(n-1)-.5:0,cx=u*min(84,n*22),cy=top+13-abs(u)*4+(n>5&&i%2?6:0);c.lineCap='round';
      for(const [q,col] of [[9,'#3a241c'],[6.4,colors[i%7]]]){c.lineWidth=q;c.strokeStyle=col;c.beginPath();c.moveTo(cx,cy);c.lineTo(cx,cy-24);c.stroke()}
      const f=1+.14*sin(t*12+i*2);oval(c,cx,cy-36,5,9.4*f,'#ff9a2e');oval(c,cx,cy-34,2.6,5.4*f,'#fff3a8');
    }
    c.restore();
  }
  // An ear with waves: here something can be heard.
  function ear(c,x,y,s,t){
    oval(c,x,y,s*.5,s*.5,'#ffe667','#f0a51c',s*.03);card(c,'oor',x+s*.06,y,s*.66);c.save();c.lineCap='round';c.strokeStyle='#e8372c';
    for(let i=0;i<3;i++){c.globalAlpha=.35+.65*max(0,sin(t*5-i*1.1));c.lineWidth=s*.035;c.beginPath();c.arc(x-s*.08,y,s*(.24+i*.075),PI*.82,PI*1.18);c.stroke()}
    c.restore();
  }
  // The stamp of a place: a wavy seal with a picture.
  function seal(c,p,x,y,r,turn=0,on=true){
    c.save();c.translate(x,y);c.rotate(turn);
    c.beginPath();for(let i=0;i<=96;i++){const a=i/96*TAU,q=r*(.965+.035*cos(a*18));c.lineTo(cos(a)*q,sin(a)*q)}c.closePath();
    if(!on){c.fillStyle='#ffffff80';c.fill();c.setLineDash([r*.13,r*.12]);c.lineWidth=r*.055;c.strokeStyle='#a9bfd8';c.stroke();c.restore();return}
    const [a,b]=paint[p];c.fillStyle=band(c,0,-r,0,r,[a,b]);c.fill();c.lineWidth=r*.05;c.strokeStyle='#3a1c2a';c.stroke();
    oval(c,0,0,r*.79,r*.79,'#fffdf2','#fff',r*.05);oval(c,0,0,r*.74,r*.74,null,b,r*.035);
    const n=badge[p],s=size(n),k=r*1.12/max(s[2]-s[0],s[3]-s[1]);c.scale(k,k);c.translate(-(s[0]+s[2])/2,-(s[1]+s[3])/2);piece(c,n);c.restore();
  }
  // Juf Mol in her molehill. x is the middle, y the ground, k the size (1 is 250 units wide), open and shut are for the face.
  function mole(c,x,y,k,t,{open=false,wave=0,shut,hill=true}={}){
    c.save();c.translate(x,y);c.scale(k,k);c.translate(-110,-206);
    const sway=sin(t*1.5)*2;c.save();c.translate(0,sin(t*2.1)*1.4);piece(c,'mol');
    c.save();c.translate(160,150);c.rotate(-.35-wave*(.75+.3*sin(t*9)));piece(c,'mol-arm');c.restore();
    c.translate(110+sway,122);c.rotate(sin(t*1.3)*.03+(open?sin(t*10)*.018:0));c.translate(-110,-122);piece(c,shut??t%4.7<.14?'mol-dicht':open?'mol-zeg':'mol-kop');c.restore();
    if(hill){c.translate(110-125,206-54);piece(c,'molshoop')}c.restore();
  }

  // ---- The stage -------------------------------------------------------------------------------------------------
  const el=(tag,cls,parent,html)=>{const e=document.createElement(tag);e.className=cls;if(html)e.innerHTML=html;parent?.append(e);return e};
  const svg=(d,o='')=>'<svg viewBox="0 0 48 48"><path d="'+d+'"'+o+'/></svg>';
  const use=id=>'<svg><use href="#'+id+'"/></svg>';
  const button=(cls,parent,label,html,tap)=>{const b=el('button',cls,parent,html);b.type='button';b.setAttribute('aria-label',label);b.title=label;b.addEventListener('click',tap);return b};
  const stage=(()=>{
    const box=el('div','');box.id='learn';$('run').insertBefore(box,$('controls'));
    const ui={box};
    ui.map=button('round l-map',box,'Naar de kaart',svg('M4 11L16 6V37L4 42ZM19 6L30 11V42L19 37ZM33 11L44 6V37L33 42Z'),()=>leave());
    ui.stars=el('div','l-stars',box);ui.stars.setAttribute('role','img');for(let i=0;i<STARS;i++)el('i','',ui.stars);ui.seal=el('canvas','',ui.stars);ui.seal.width=ui.seal.height=96;
    ui.west=button('l-edge west',box,'Naar links',use('left')+'<b>?</b>',()=>stroll(-1));
    ui.east=button('l-edge east',box,'Naar rechts','<svg class="flip"><use href="#left"/></svg><b>?</b>',()=>stroll(1));
    ui.spots=el('div','l-spots',box);ui.spot={};
    for(const p of PLACES)ui.spot[p]=button('l-spot',ui.spots,names[p],'',()=>travel(p));
    ui.age=button('l-age',box,'Hoe oud ben jij?','<canvas width="150" height="150"></canvas>',()=>askAge());
    ui.veil=el('div','l-veil',box);
    ui.quiz=el('div','l-quiz',box);ui.paper=el('div','paper l-paper',ui.quiz);
    ui.prompt=button('l-prompt',ui.paper,'Kijk goed','<canvas></canvas>',e=>poke(e));ui.cards=el('div','l-cards',ui.paper);
    ui.shut=button('round l-shut',ui.paper,'Sluiten',use('cross'),()=>closeQuiz());
    ui.talk=el('div','l-talk',box);
    ui.mole=button('l-mole',ui.talk,'Juf Mol','<canvas></canvas>',()=>again());
    ui.bubble=el('div','l-bubble',ui.talk);ui.text=el('p','',ui.bubble);ui.text.setAttribute('role','status');
    ui.again=button('round l-again',ui.bubble,'Nog een keer horen',svg('M15 33Q10 27 10 19A14 14 0 0 1 38 19Q38 26 32 30Q29 32 28 37Q26 45 19 44Q14 43 14 38M17 20A7 7 0 0 1 31 20Q31 24 26 25Q22 26 24 31',' fill="none" stroke="currentColor" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"'),()=>again());
    ui.hand=el('div','l-hand',box,use('hand'));
    ui.show=el('div','l-show',box);ui.sheet=el('canvas','',ui.show);ui.onward=button('main l-onward',ui.show,'Verder',use('play')+'Verder',()=>closeShow());
    return ui;
  })();
  const ui=stage;

  // ---- Where we are ----------------------------------------------------------------------------------------------
  let P=null;                        // the place that is open
  let g=blank();                     // everything of this visit
  function blank(){return{t:0,screen:'',wipe:null,next:null,late:[],cam:0,pan:null,follow:true,marks:[],bits:[],rings:[],quiz:null,hunt:null,show:null,who:null,quietFor:0,idle:0,told:0,axis:0,fire:false,keys:false,pick:0,sel:0,tour:null,met:{},pending:null,axisT:0}}
  // What hangs in the upper corners: how far it reaches from the edge, and where a balloon stays below it. left is for
  // Juf Mol and the stars, right for the round buttons. say is for her words on top of the screen: aim is where that goes
  // and sunk how much it counts.
  const view={w:1280,h:800,top:0,unit:1,left:[],right:[0,0],say:[0,0],aim:[0,0],sunk:0};
  const at=(p,cls,on)=>p.classList.toggle(cls,on);
  const later=(s,f)=>g.late.push([s,f]);

  // The hero. legs are the steps still to take, ride is something that carries the hero along.
  const hero={x:0,y:700,z:0,k:1,r:0,dir:1,walk:0,pose:'ground',power:0,legs:[],ride:null,lift:0,gone:false,clip:0,air:false,base:null};
  const now={};
  const depth=y=>clamp((y-392)/300,.6,1.14);

  function perform(legs,more){if(more)hero.legs.push(...legs);else{hero.legs=[...legs];hero.ride=null}hero.show=true}
  // The hero sits in or on something for a while. path(t) tells where, and off is where the hero lands.
  function ride(time,path,off){hero.legs=[];hero.ride={time,path,off,t:0,x0:hero.x,y0:hero.y,k0:hero.k};hero.show=true}
  function walkTo(p,then){
    const h=hero,to=[clamp(p[0],50,WIDE-50),clamp(p[1],P.low,786)];g.follow=true;
    const legs=[];
    if(h.air||h.ride||h.gone)legs.push({to:h.base||[h.x,to[1]],arc:80,time:.45,pose:'jump',at:h.gone&&h.base||undefined});
    legs.push({to,end:then});h.legs=legs;h.ride=null;h.show=false;h.gone=false;h.clip=0;h.r=0;
  }
  function moveHero(dt){
    const h=hero;h.z=0;
    if(h.ride){
      const r=h.ride;r.t+=dt;const s=r.path(r.t),f=ease(r.t/.42);
      h.x=mix(r.x0,s.x,f);h.y=mix(r.y0,s.y,f);h.lift=sin(f*PI)*70;h.k=mix(r.k0,s.k||h.k,f);h.r=(s.r||0)*f;h.pose=f<1?'jump':s.pose||'ground';h.power=0;h.z=s.z||h.base?.[1]+.5||h.y;h.air=true;h.dir=s.dir||h.dir;
      if(r.t>=r.time){h.ride=null;h.r=0;h.legs=[{to:r.off,arc:90,time:.5,pose:'jump',end:()=>V.play('hinkel',{volume:.6})}]}
      return;
    }
    const l=h.legs[0];
    if(!l){
      h.lift=0;h.air=false;h.r=0;h.clip=0;h.gone=false;h.show=false;h.k=mix(h.k,depth(h.y),1-Math.exp(-dt*8));
      if(g.axis&&!g.quiz&&!g.show&&!g.wipe){
        h.dir=g.axis;h.x=clamp(h.x+g.axis*dt*400*h.k,50,WIDE-50);h.walk+=dt*11;h.pose='walk';g.follow=true;g.idle=0;
      }else{h.pose='ground';h.walk=0}
      return;
    }
    if(!l.on){
      l.on=true;l.t=0;if(l.at){h.x=l.at[0];h.y=l.at[1]}l.x0=h.x;l.y0=h.y;l.k0=h.k;l.start?.();
      if(l.to&&l.time===undefined){const d=hypot(l.to[0]-h.x,(l.to[1]-h.y)*1.6);l.time=max(.05,d/max(430*h.k,d/1.9));l.walk=true}
      if(l.to&&abs(l.to[0]-h.x)>15)h.dir=sign(l.to[0]-h.x);if(l.dir)h.dir=l.dir;
      if(l!==h.legs[0])return;
    }
    l.t+=dt;h.gone=!!l.gone;h.clip=l.clip||0;
    if(l.to){
      const f=clamp(l.t/l.time,0,1),e=l.even||l.walk?f:l.arc?f:ease(f);
      h.x=mix(l.x0,l.to[0],e);h.y=mix(l.y0,l.to[1],e);h.lift=(l.arc||0)*4*f*(1-f)+(l.bob?abs(sin(l.t*6))*l.bob:0);
      h.k=mix(l.k0,l.k||depth(l.to[1]),e);h.air=!!(l.k||l.arc);
      if(l.walk){h.walk+=dt*11;h.pose='walk'}else if(l.pose){h.pose=l.pose;h.power=l.pose==='jump'?l.even?-260:(1-2*f)*420:l.t}else{h.walk+=dt*11;h.pose='walk'}
      if(f<1)return;
    }else{h.lift=0;h.pose=l.pose||'ground';h.power=l.t;if(l.k)h.k=l.k;h.air=!!l.k;if(l.dir)h.dir=l.dir;if(l.t<l.stay)return}
    h.legs.shift();l.end?.();
  }
  function drawHero(c){
    const h=hero;if(h.gone)return;
    c.save();
    if(!h.air){c.globalAlpha=.24;c.fillStyle='#17240e';c.beginPath();c.ellipse(h.x,h.y,62*h.k,10*h.k,0,0,TAU);c.fill();c.globalAlpha=1}
    if(h.clip){c.beginPath();c.rect(h.x-300,h.clip-600,600,600);c.clip()}
    c.translate(h.x,h.y-h.lift);if(h.r)c.rotate(h.r);
    actor(c,chosen,0,0,226*h.k,h.dir,g.t,h.pose==='walk'?h.walk||.01:0,h.pose==='walk'?'ground':h.pose,h.power);c.restore();
  }

  // Bits that fly around: petals, drops, balls, notes.
  function spray(n,make){for(let i=0;i<(calm?n/3:n);i++)g.bits.push({age:0,turn:Math.random()*TAU,...make(i)})}
  function moveBits(dt){
    for(const p of g.bits){p.age+=dt;p.vy+=(p.g||0)*dt;p.x+=(p.vx+(p.sway?sin(p.age*3+p.turn)*p.sway:0))*dt;p.y+=p.vy*dt}
    g.bits=g.bits.filter(p=>p.age<p.life);
  }
  function drawBits(c){
    for(const p of g.bits){
      c.save();c.globalAlpha=clamp((p.life-p.age)*3,0,1);c.translate(p.x,p.y);
      if(p.name){c.rotate(p.turn+p.age*(p.spin||0));piece(c,p.name)}
      else if(p.star)sparkle(c,0,0,p.r,p.dot);
      else if(p.note){c.rotate(sin(p.age*3+p.turn)*.3);c.fillStyle=c.strokeStyle=p.dot;for(const [w,col] of [[9,'#fff'],[4,p.dot]]){c.lineWidth=w;c.strokeStyle=col;c.fillStyle=col;c.beginPath();c.ellipse(0,0,10,7.5,-.4,0,TAU);c.stroke();c.fill();c.beginPath();c.moveTo(8,-3);c.lineTo(8,-36);c.quadraticCurveTo(22,-28,18,-18);c.stroke()}}
      else{oval(c,0,0,p.r,p.r,p.dot,p.ball?'#3a241c':null,1.6);if(p.ball)oval(c,-p.r*.3,-p.r*.35,p.r*.26,p.r*.2,'#ffffffaa')}
      c.restore();
    }
  }

  // ---- Speaking --------------------------------------------------------------------------------------------------
  // Says the parts one by one and shows them in the balloon. who is the animal or thing that speaks, instead of Juf Mol.
  function tell(parts,done){
    V.say([].concat(parts).filter(Boolean).map(p=>{
      const q=typeof p==='string'?{say:p}:{...p},start=q.start;
      q.start=()=>{g.who=q.who||null;if(q.say&&q.show!==false)bubble(q.show||q.say);start?.()};return q;
    }),()=>{g.who=null;g.quietFor=2.6;done?.()});
  }
  function bubble(text){
    ui.text.textContent=text;at(ui.box,'talking',true);g.quietFor=99;arrange();
    // A longer sentence pushes the question down.
    if(g.quiz&&ui.talk.getBoundingClientRect().bottom>parseFloat(ui.quiz.style.top)+1)fit();
  }
  function hushBubble(){at(ui.box,'talking',false)}
  // The yellow ear, or a tap on Juf Mol: hear the question again, or a hint what to do.
  function again(){
    g.idle=0;
    if(g.quiz){if(!g.quiz.done)speak(g.quiz)}
    else if(g.hunt)tell(g.hunt.q.ask);
    else if(g.screen==='map')tell(B.lines.map);
    else if(g.screen==='place'){tell(B.lines.ask);pointAt()}
  }

  // ---- A place ---------------------------------------------------------------------------------------------------
  const world=LearnPlaces({piece,size,slice,card,play:V.play,tone:V.tone,perform,ride,spray,hero,say:B.say,now,time:()=>g.t});
  for(const p of PLACES){
    world[p].name=p;
    for(const t of world[p].things){t.q={t:Math.random()*9,act:99,n:0,talk:false,dt:0};t.loud=t.talks||/kat|vogel|eekhoorn|konijn|papegaai/.test(t.id)?(t.wait||1)*.85:0}
  }
  // Two places stay in memory, so that a phone keeps up.
  const kept=[];
  function fetchPlace(p){
    const names=['leren-'+p,'leren-dingen-'+p];kept.splice(0,kept.length,p,...kept.filter(x=>x!==p));
    for(const old of kept.splice(2))for(const n of ['leren-'+old,'leren-dingen-'+old]){delete pictures[n];delete waiting[n]}
    return Promise.all([picture('leren-kaartjes'),...names.map(picture),soon(V.load(p)),soon(V.load('geluid'))]);
  }
  const soon=p=>Promise.race([p,new Promise(ok=>setTimeout(ok,7000))]);
  // Closes a round curtain, waits for what must be loaded, and opens it again on something new.
  function wipe(ready,then){
    V.quiet();hushBubble();g.wipe={dir:1,t:0,ok:null,then};
    const w=g.wipe;Promise.resolve(ready).then(()=>{w.ok=true},()=>{w.ok=false});
  }
  function enter(p){
    wipe(fetchPlace(p),ok=>{
      if(!ok){toMap();bubble('Dat plaatje komt niet door. Probeer het nog eens.');g.quietFor=5;return}
      P=world[p];g.screen='place';g.place=p;g.marks=[];g.bits=[];g.hunt=null;g.idle=0;g.last='';for(const k in now)delete now[k];
      Object.assign(hero,{x:P.start[0],y:P.start[1],legs:[],ride:null,dir:1,pose:'ground',lift:0,r:0,gone:false,air:false,clip:0,k:depth(P.start[1])});
      P.things.forEach(t=>{t.q.act=99});g.cam=clamp(hero.x-view.w/2,0,WIDE-view.w);g.follow=true;fillMarks();screenOn();
      const met=g.met[p];g.met[p]=true;
      later(.5,()=>{tell(met?[B.lines.ask]:[B.lines[p],{pause:.25},B.lines.ask]);if(!met)pointAt()});
    });
  }
  function leave(){if(g.screen!=='place'||g.wipe||g.full)return;closeQuiz(true);g.hunt=null;wipe(picture('leren-dorp'),()=>toMap(true))}

  // The balloons with a question mark. Three at a time, one of them near.
  function fillMarks(){
    if(!P)return;
    while(g.marks.length<3){
      const used=[...g.marks.map(m=>m.th.id),g.last],free=P.things.filter(t=>t.mark&&!used.includes(t.id)&&!g.marks.some(m=>abs(m.x-t.mark[0])<230)),near=free.filter(t=>t.mark[0]>g.cam+70&&t.mark[0]<g.cam+view.w-70);
      const seen=g.marks.some(m=>m.x>g.cam+60&&m.x<g.cam+view.w-60),pool=!seen&&near.length?near:free;if(!pool.length)return;
      const t=pool[Math.floor(Math.random()*pool.length)];g.marks.push({th:t,x:t.mark[0],y:max(t.mark[1],128),born:g.t,phase:Math.random()*9});
    }
  }
  // Where a balloon hangs. It goes along with something that moves. Coming near Juf Mol, the stars or the round buttons it
  // sinks, so that it never hides under them.
  const above=m=>{
    const [x,y]=m.th.at?m.th.at(m.th.q):[m.x,m.y+34],s=x-g.cam,top=max(128,y-34),sink=(d,low)=>max(0,low-top)*clamp(d/50+1,0,1);
    return[x,top+max(...view.left.map(([w,low])=>sink(w-s,low)),sink(s-view.w+view.right[0],view.right[1]),sink(view.say[0]-s,view.say[1])*view.sunk)];
  };
  const boxOf=t=>{if(!t.at)return t.hit;const [x,y]=t.at(t.q),[w,h]=t.span||[62,56];return[[x-w,y-h,x+w,y+h]]};
  function thingAt(x,y){
    let best=null,small=1e9;
    for(const t of P.things)for(const b of boxOf(t))if(x>=b[0]&&x<=b[2]&&y>=b[1]&&y<=b[3]){const a=(b[2]-b[0])*(b[3]-b[1]);if(a<small){small=a;best=t}}
    return best;
  }
  function tapPlace(px,py){
    const x=px+g.cam,y=py-view.top;g.idle=0;
    g.rings.push({x,y,t:0});
    const mark=!g.hunt&&g.marks.find(m=>{const [u,v]=above(m);return hypot(u-x,v-64-y)<66||abs(u-x)<40&&y<v+10&&y>v-120});
    if(mark)return ask(mark);
    const t=thingAt(x,y);
    if(t){
      const own=!g.hunt&&g.marks.find(m=>m.th===t);
      if(own)return ask(own);
      return visit(t,[x,y]);
    }
    walkTo([x,clamp(y,P.low+20,780)]);
  }
  const go=/^(schommel|goal|wippaard|plas|mand|tractor|zebrapad|stammen|hinkelen|klimnet|brug|glijbaan|kasteel|buis|klimrek|golf|ballenbak|trampoline)$/;
  function visit(t,p){
    if(hero.show&&g.busy===t&&(hero.legs.length||hero.ride))return;
    if(g.hunt)return found(t,p);
    if(go.test(t.id)){g.busy=t;hero.base=t.stand;walkTo(t.stand,()=>{hero.base=t.stand;react(t,p)})}
    else{if(t.stand)walkTo(t.stand);react(t,p)}
  }
  // The voice of an animal itself, when it says "ik".
  const self=/\b(ik|mijn|hallo|lieverd|wakker)\b/i;
  function react(t,p,silent){
    const q=t.q;q.n++;q.act=0;if(!t.mute&&t.snd)V.play(t.snd);t.tap?.(q,p);
    if(silent)return;
    const fact=t.facts.length?t.facts[(q.n-1)%t.facts.length]:null,own=fact&&self.test(fact)&&(t.talks||t.rate);
    tell([{pause:t.wait||.35},fact&&{say:fact,who:own?t:null,speed:own?t.rate||1:1},...(t.extra?.(q)||[])]);
  }
  // Looking for something: tap on the right thing. The others still do their trick.
  function found(t,p){
    const h=g.hunt;
    if(t===h.q.hunt){
      g.hunt=null;react(t,p,true);at(ui.box,'hunting',false);score(h.miss);if(t.stand&&!go.test(t.id))walkTo(t.stand);
      const [x,y]=t.at?t.at(t.q):t.mark;spray(18,i=>({star:true,dot:hues[i%7],r:11+Math.random()*10,x,y:y+40,vx:(Math.random()-.5)*380,vy:-80-Math.random()*260,g:420,life:.9}));
      const from=[x-g.cam,y+view.top];tell([{pause:t.wait?min(t.wait,1.2):.4},praise(),B.lines.find],()=>reward(from));
    }else{react(t,p,true);h.miss++;tell([{pause:t.wait?min(t.wait,1.1):.4},{say:B.retry[(h.miss-1)%2*2],show:false},...(h.miss%3===0?h.q.ask:[])]);bubble(h.q.ask[0])}
  }
  function stroll(d){
    if(g.screen!=='place'||g.wipe)return;g.idle=0;
    const to=clamp(g.cam+view.w/2+d*view.w*.72,120,WIDE-120);walkTo([to,clamp(hero.y,P.low+40,740)]);
  }
  function pointAt(){g.point=g.t+6}

  // ---- The map ---------------------------------------------------------------------------------------------------
  const plan={spots:[],trail:[]};
  function layMap(){
    const w=view.w,h=view.h,wide=w/h>=1.12;let u,xs,ys;
    if(wide){u=min(w*.195,(h*.30)/.8,310);xs=[.125,.3125,.5,.6875,.875].map(x=>x*w);ys=[.285,.575,.285,.575,.285].map(y=>y*h)}
    else{u=min(w*.43,(h*.265-44)/.8);xs=[.27,.73,.27,.73,.27].map(x=>x*w);ys=[.155,.285,.43,.56,.70].map(y=>y*h)}
    plan.u=u;plan.spots=PLACES.map((p,i)=>({p,x:xs[i],y:ys[i],door:[xs[i]-u*.47,ys[i]+u*.4+u*.21]}));
    plan.trail=[];
    for(let i=0;i<4;i++){const a=plan.spots[i].door,b=plan.spots[i+1].door,seg=[];for(let k=0;k<=20;k++){const t=k/20,s=t*t*(3-2*t);seg.push(wide?[mix(a[0],b[0],t),mix(a[1],b[1],s)]:[mix(a[0],b[0],s),mix(a[1],b[1],t)])}plan.trail.push(...(i?seg.slice(1):seg))}
    PLACES.forEach((p,i)=>{const s=plan.spots[i],b=ui.spot[p].style,k=1/view.unit;b.left=(s.x-u*.52)*k+'px';b.top=(s.y-u*.44)*k+'px';b.width=u*1.04*k+'px';b.height=(u*.88+44)*k+'px'});
  }
  function toMap(back){
    const old=g.place;P=null;g.screen='map';g.place='';g.marks=[];g.bits=[];g.rings=[];g.tour=null;layMap();
    if(old)g.pick=PLACES.indexOf(old);
    g.at=g.pick;const [x,y]=plan.spots[g.pick].door;Object.assign(g,{mx:x,my:y});screenOn();
    if(back)later(.45,()=>tell(B.lines.map));
  }
  function travel(p){
    if(g.screen!=='map'||g.wipe||g.quiz||g.tour)return;
    // First the age, because that decides how hard the questions are.
    if(!me().age){g.goal=p;askAge();return}
    const i=PLACES.indexOf(p);g.pick=i;g.tour={from:g.at*20,to:i*20,t:0,time:max(.25,min(2,abs(i-g.at)*.75)),p};V.quiet();tell({say:B.places[p],show:names[p]});fetchPlace(p).catch(()=>{});
  }
  function drawMap(c){
    const w=view.w,h=view.h,img=pictures['leren-dorp'],u=plan.u,t=g.t;
    if(img){const k=max(w/1600,h/1200);c.drawImage(img,(w-1600*k)/2,min(0,(h-1200*k)*.12),1600*k,1200*k)}else{c.fillStyle='#8ecb4e';c.fillRect(0,0,w,h)}
    // The path, with an edge of ink and small stones.
    c.lineCap=c.lineJoin='round';
    for(const [q,col,dash] of [[62,'#5b3b20'],[56,'#e2bd7c'],[40,'#f2d79f'],[7,'#d3a964',[3,34]]]){c.setLineDash(dash||[]);c.lineWidth=q*u/270;c.strokeStyle=col;c.beginPath();plan.trail.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.stroke()}
    c.setLineDash([]);
    const mine=me();
    plan.spots.forEach((s,i)=>{
      const b=ui.spot[s.p],hot=(b.matches(':hover')&&!g.tour||g.keys&&g.pick===i||g.tour?.p===s.p)&&!g.quiz;s.hot=mix(s.hot||0,hot?1:0,.16);
      const k=u/270*(1+.06*s.hot),y=s.y-s.hot*8+(calm?0:sin(t*1.3+i*1.7)*3);
      c.save();c.translate(s.x,y);
      c.globalAlpha=.25;oval(c,0,u*.46-s.hot*4+(s.y-y),u*.47,u*.06,'#17320c');c.globalAlpha=1;
      if(s.hot>.05){c.save();c.globalAlpha=s.hot;c.shadowColor='#fff27a';c.shadowBlur=34;c.scale(k,k);piece(c,'kaart-'+s.p);c.restore()}
      c.scale(k,k);piece(c,'kaart-'+s.p);
      // A friend steps out of the picture.
      const out={straat:['k-fiets',92,70,.62],speeltuin:['paardje',88,74,.62],school:['k-boek',100,74,.52],apenstad:['k-aap',96,60,.68],boerderij:['k-koe',86,68,.68]}[s.p],hop=s.hot*abs(sin(t*7))*12;
      c.save();c.translate(out[1],out[2]-hop);c.scale(out[3],out[3]);if(out[0]==='paardje'){c.translate(-86,-80);piece(c,'veer');c.translate(86,142);c.rotate(sin(t*(2+s.hot*4))*(.03+.12*s.hot));c.translate(-86,-142);piece(c,'paard')}else piece(c,out[0]);c.restore();
      if(mine.stamps[s.p])seal(c,s.p,-104,-80,42,-.2);
      // The name plate, with the stars found so far. A long name makes it wider.
      c.font='900 28px "Comic Sans MS","Chalkboard SE",system-ui,sans-serif';
      const n=mine.stars[s.p]||0,[a,d]=paint[s.p],more=clamp(c.measureText(names[s.p]).width-130,0,50),wide=(n?212:176)+more;panel(c,-wide/2,102,wide,46,23,band(c,0,102,0,148,[a,d]),'#fffdf2',5);
      c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=6;c.strokeStyle='#00000040';c.fillStyle='#fff';
      const tx=n?-30:0;c.strokeText(names[s.p],tx,126,130+more);c.fillText(names[s.p],tx,125,130+more);if(n){const x=88+more/2;sprite(c,'star',x-28,125,34);c.strokeText(String(n),x,126);c.fillText(String(n),x,125)}
      c.restore();
    });
    const going=!!g.tour;c.save();c.globalAlpha=.25;oval(c,g.mx,g.my+2,u*.13,u*.026,'#17320c');c.restore();
    actor(c,chosen,g.mx,g.my+4,u*.44,g.mdir||1,t,going?g.mwalk||.01:0);
    if(mine.parties)medals(c,mine.parties);
  }
  // One golden medal for each diploma, next to the button with the cake.
  function medals(c,n){
    const b=ui.age.getBoundingClientRect(),k=view.unit,s=b.height*k*.62,x=b.left*k-s*.62,y=(b.top+b.height/2)*k;
    c.save();c.translate(x,y);for(const d of [-1,1]){c.fillStyle=d<0?'#e8372c':'#2f7fe0';c.beginPath();c.moveTo(d*s*.08,-s*.62);c.lineTo(d*s*.34,-s*.62);c.lineTo(d*s*.05,0);c.closePath();c.fill()}
    oval(c,0,s*.14,s*.4,s*.4,'#ffc928','#b56a00',s*.05);oval(c,0,s*.14,s*.3,s*.3,null,'#fff3b0',s*.035);LQ.write(c,String(n),0,s*.16,s*(n>9?.36:.46),'#a34a00',null);c.restore();
  }

  // ---- Questions -------------------------------------------------------------------------------------------------
  const level=()=>clamp(me().age+me().lift,3,7.6);
  const LQ=LearnQuiz({card,shade,cake,ear,play:V.play,level,place:()=>g.place,past:id=>me().past.includes(id),forget(){me().past=me().past.slice(-8)},audible:V.audible,things:()=>P.things.filter(t=>t.id!==g.last)});
  function ask(mark){
    if(g.quiz||g.wipe||g.show||g.full)return;
    const q=LQ.make(g.kind,g.want);g.kind=q.kind;g.asked=mark;q.miss=0;Sound.fx('star');
    const m=me();m.past=m.past.filter(x=>x!==q.id);m.past.push(q.id);if(m.past.length>40)m.past.shift();keep();
    if(q.hunt){g.hunt={q,miss:0,t:0};at(ui.box,'hunting',true);spray(9,i=>({star:true,dot:'#ffd23f',r:9+Math.random()*9,x:mark.x,y:mark.y-60,vx:(Math.random()-.5)*300,vy:-60-Math.random()*200,g:360,life:.8}));tell(q.ask);return}
    if(hero.ride||hero.air)walkTo(hero.base||P.start);
    openQuiz(q);
  }
  function askAge(){if(g.wipe||g.tour||g.quiz)return;openQuiz({...LQ.ages(),miss:0})}
  function openQuiz(q){
    g.quiz=q;g.sel=-1;q.t=0;q.from=g.t;q.open=!q.closed;at(ui.box,'asking',true);at(ui.box,'waiting',!q.open);ui.quiz.dataset.kind=q.kind;ui.paper.classList.remove('bye');
    ui.prompt.hidden=!q.prompt;ui.cards.replaceChildren();
    q.cards.forEach((a,i)=>{const b=button('l-card',ui.cards,a.say||a.text||String((a.nr??i)+1),'<canvas></canvas>',()=>answer(a));a.el=b;at(b,'text',a.text!==undefined)});
    ui.shut.hidden=q.kind==='age'&&!me().age;arrange();speak(q);fit();
  }
  // The question, and then the answers one by one, for children who can't read yet.
  function speak(q){
    const parts=[...(q.open&&q.curtain?q.curtain.ask:q.ask)];
    if(q.names!==false&&q.open)q.cards.forEach(a=>{if(a.say&&!a.off)parts.push({pause:.05},{say:a.say,show:false,start(){at(a.el,'said',true)},end(){at(a.el,'said',false)}})});
    q.cards.forEach(a=>at(a.el,'said',false));tell(parts,()=>{if(q===g.quiz&&!q.open&&!q.done)q.closing=0});
    if(q.show)bubble(q.show);
  }
  // Which size makes the pictures as large as possible? Tries the drawing beside and above the answers.
  function fit(){
    const q=g.quiz,W0=ui.box.clientWidth,H0=ui.box.clientHeight;if(!q||!W0)return;
    const pad=clamp(min(W0,H0)*.022,8,26),top=ui.talk.getBoundingClientRect().bottom,W=min(W0-pad*4-8,1240),H=H0-top-pad*4.2,n=q.cards.length,gap=clamp(min(W0,H0)*.02,8,22);
    const text=q.cards.every(a=>a.text!==undefined),long=text?max(...q.cards.map(a=>a.text.length)):0,ca=text?(long>9?2.6:long>4?1.75:long>2?1.4:1):q.cards[0].wide?1.15:q.kind==='age'?.86:1,most=(text&&long<3?.27:.34)*min(max(W0,H0*.9),1050);
    let best=null;if(q.prompt?.fold){if(q.open)q.prompt.fold(9,1);else q.prompt.fold(W,H*.8)}
    for(const beside of q.prompt?[true,false]:[true])for(const f of q.prompt?[.24,.3,.36,.42,.48,.54]:[0])for(let cols=1;cols<=n;cols++){
      const rows=Math.ceil(n/cols);if(n===4&&cols===3||n===6&&(cols===4||cols===5)||n===5&&cols===4||n===8&&cols>4&&cols<8)continue;let pw=0,ph=0,w=W,h=H;
      if(q.prompt){const r=q.prompt.ratio;if(!q.open&&(beside||cols>1||f>.24))continue;if(!q.open){pw=min(W,H*r*.8,950);ph=pw/r}else if(beside){pw=min(W*f,H*r,520);ph=pw/r;w-=pw+gap*1.5}else{ph=min(H*f,W/r,420);pw=ph*r;h-=ph+gap*1.2}}
      const cw=min((w-(cols-1)*gap)/cols,(h-(rows-1)*gap)/rows*ca,most*Math.sqrt(ca)),ch=cw/ca;if(cw<30)continue;
      const s=Math.sqrt(cw*ch)+(q.prompt?.5*Math.sqrt(pw*ph):0);if(!best||s>best.s)best={s,cols,cw,ch,pw,ph,beside};
    }
    if(!best)return;const px=min(devicePixelRatio||1,2),b=best;
    ui.paper.style.flexDirection=b.beside?'row':'column';ui.paper.style.padding=pad+'px';ui.paper.style.gap=gap*(b.beside?1.5:1.2)+'px';
    ui.cards.style.gap=gap+'px';ui.cards.style.width=Math.ceil(b.cols*b.cw+(b.cols-1)*gap)+1+'px';ui.quiz.style.top=top+pad*.8+'px';
    const setup=(canvas,w,h)=>{canvas.width=Math.round(w*px);canvas.height=Math.round(h*px);canvas.style.width=w+'px';canvas.style.height=h+'px'};
    if(q.prompt){setup(ui.prompt.firstChild,b.pw,b.ph);q.scale=b.ph*px/400}
    q.cards.forEach(a=>{setup(a.el.firstChild,b.cw,b.ch);drawCard(a)});drawPrompt();
  }
  function drawPrompt(){
    const q=g.quiz;if(!q?.prompt)return;const k=ui.prompt.firstChild,c=k.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,k.width,k.height);c.setTransform(q.scale||1,0,0,q.scale||1,0,0);q.prompt.draw(c,400*q.prompt.ratio,400,g.t);
  }
  function drawCard(a){
    const k=a.el.firstChild,c=k.getContext('2d'),W=k.width,H=k.height;c.clearRect(0,0,W,H);
    if(a.draw)return a.draw(c,W,H,g.t);
    if(a.shade)return shade(c,a.w,W/2,H/2,min(W,H)*.84);
    if(a.w){
      // Older children also see the word.
      const word=g.quiz.names!==false&&level()>=5.6;card(c,a.w,W/2,H*(word?.42:a.small?.58:.5),min(W,H)*(word?.7:.85)*(a.small?.72:1));
      if(word)LQ.write(c,a.say,W/2,H*.9,H*.115*min(1,13/a.say.length),'#154ca3');return;
    }
    const s=a.text,big=min(H*(a.dots?.6:.78),W*1.5/max(1.2,s.length)),color=a.letter?a.tone?'#d3155d':'#1463c4':/^\d+$/.test(s)?['#d3155d','#1463c4','#2d8a2f','#c65a00','#7139c4'][+s%5]:'#154ca3';
    LQ.write(c,s,W/2,H*(a.dots?.37:.53),big,color,null);
    if(a.dots){const r=H*.05,row=min(a.dots,5);for(let i=0;i<a.dots;i++){const y=H*(a.dots>5?(i<5?.76:.89):.82),m=i<5?row:a.dots-5,x=W/2+(i%5-(m-1)/2)*r*2.7;oval(c,x,y,r,r,color)}}
  }
  function poke(e){
    const q=g.quiz;if(!q?.prompt?.tap||q.done||!q.open)return;const r=ui.prompt.firstChild.getBoundingClientRect(),k=400/r.height,part=e.clientX||e.clientY?q.prompt.tap((e.clientX-r.left)*k,(e.clientY-r.top)*k,g.t):null;
    if(part)tell([part]),q.show?bubble(q.show):bubble(q.ask[0].say||q.ask[0]);
  }
  const praise=()=>B.praise[g.nice=((g.nice??Math.floor(Math.random()*8))+1+Math.floor(Math.random()*3))%B.praise.length];
  function shake(a){a.el.classList.remove('no');void a.el.offsetWidth;a.el.classList.add('no');Sound.fx('land')}
  function wrong(a){
    const q=g.quiz;q.miss++;shake(a);
    const parts=[a.say&&!q.bare&&{say:a.say,show:false},{say:B.retry[(q.miss-1)%B.retry.length],show:false}];
    if(q.miss===2&&q.hint)parts.push(...q.hint(()=>g.t));
    tell(parts);bubble(q.show||(q.open&&q.curtain?q.curtain.ask[0]:q.ask[0].say||q.ask[0]));
    if(q.miss>=2)glowRight();
  }
  function glowRight(){
    const q=g.quiz,left=q.cards.filter(a=>!a.off);let good=[];
    if(q.mode==='one')good=left.filter(a=>a.ok);
    else if(q.mode==='order')good=[left.sort((a,b)=>a.nr-b.nr)[0]];
    else if(q.first)good=left.filter(a=>a.pair===q.first.pair);
    else good=left.filter(a=>a.pair===left[0].pair);
    q.cards.forEach(a=>at(a.el,'glow',good.includes(a)));
  }
  function answer(a){
    const q=g.quiz;if(!q||q.done||!q.open||a.off)return;g.idle=0;
    if(q.kind==='age'){at(a.el,'yes',true);q.done=true;const m=me();m.age=a.age;m.lift=0;m.row=0;keep();ageCake();tell([{say:a.say,show:false}],()=>{closeQuiz(true);const p=g.goal;g.goal='';if(p)travel(p);else tell(B.lines.map)});return}
    if(q.mode==='one'){
      if(!a.ok){a.off=true;at(a.el,'off',true);return wrong(a)}
      return solved([a]);
    }
    if(q.mode==='order'){
      const next=min(...q.cards.filter(a=>!a.off).map(a=>a.nr));
      if(a.nr!==next)return wrong(a);
      a.off=true;at(a.el,'yes',true);at(a.el,'glow',false);el('b','l-nr',a.el).textContent=next+1;Sound.fx('star');
      if(q.cards.every(a=>a.off))return solved(q.cards);
      tell({say:a.say||B.numbers[next+1],show:false});return;
    }
    // Pairs: the first one lifts up, the second must belong to it.
    if(!q.first){q.first=a;at(a.el,'held',true);if(a.say)tell({say:a.say,show:false});return}
    if(q.first===a){q.first=null;at(a.el,'held',false);return}
    const b=q.first;q.first=null;at(b.el,'held',false);
    if(a.pair!==b.pair){shake(b);return wrong(a)}
    q.pairs=(q.pairs||0)+1;for(const x of [a,b]){x.off=true;at(x.el,'glow',false);at(x.el,'yes',true);x.el.style.setProperty('--ring',hues[(q.pairs*2)%7])}
    Sound.fx('star');if(q.cards.every(a=>a.off))return solved([]);if(a.say)tell({say:a.say,show:false});
  }
  // A question that goes well makes the next ones a little harder, two mistakes make them easier.
  function score(miss){
    const m=me();if(!miss){if(++m.row>=4){m.row=0;m.lift=min(1.5,m.lift+.25)}}else{m.row=0;if(miss>=2)m.lift=max(-1.5,m.lift-.34)}keep();
  }
  function solved(cards){
    const q=g.quiz;q.done=true;score(q.miss);Sound.fx('bonus');cards.forEach(a=>{at(a.el,'yes',true);at(a.el,'glow',false);confetti(a.el)});
    if(q.mode==='one')q.cards.forEach(a=>{if(!a.ok)at(a.el,'off',true)});
    const r=(cards[0]?.el||ui.cards).getBoundingClientRect(),from=[(r.left+r.width/2)*view.unit,(r.top+r.height/2)*view.unit];
    q.finish=()=>{q.finish=null;closeQuiz(true);reward(from)};
    tell([{say:praise(),show:q.after[0]?undefined:q.show||undefined},...q.after],()=>q.finish?.());
  }
  function confetti(e){
    if(calm||!e.animate)return;const r=e.getBoundingClientRect();
    for(let i=0;i<14;i++){const s=el('i','l-spark',ui.box),a=i/14*TAU,d=r.width*(.55+Math.random()*.4);s.style.cssText='left:'+(r.left+r.width/2)+'px;top:'+(r.top+r.height/2)+'px;background:'+hues[i%7];s.animate([{transform:'translate(-50%,-50%) scale(.3)',opacity:1},{transform:`translate(calc(-50% + ${cos(a)*d}px),calc(-50% + ${sin(a)*d}px)) scale(1) rotate(200deg)`,opacity:1,offset:.6},{transform:`translate(calc(-50% + ${cos(a)*d*1.15}px),calc(-50% + ${sin(a)*d*1.15+30}px)) scale(.2) rotate(320deg)`,opacity:0}],{duration:900,easing:'cubic-bezier(.2,.8,.4,1)'}).onfinish=()=>s.remove()}
  }
  // The cross, or force when the question is over. The balloon stays when the question was not answered.
  function closeQuiz(force){
    const q=g.quiz;if(!q)return;
    if(q.done&&!force){q.finish?.();return}
    g.quiz=null;at(ui.box,'asking',false);at(ui.box,'waiting',false);if(!force){V.quiet();hushBubble()}arrange();
  }

  // ---- Stars, stamps and the diploma -----------------------------------------------------------------------------
  function reward(from){
    const m=me(),p=g.place;if(!p)return;
    m.stars[p]=(m.stars[p]||0)+1;const n=m.stars[p],full=n>=STARS;
    if(full){m.stars[p]=0;m.stamps[p]=g.full=true}keep();
    // The balloon that was asked is gone, and another one appears somewhere else.
    g.last=g.asked?.th.id||g.last;g.marks=g.marks.filter(x=>x!==g.asked);g.asked=null;
    flyStar(from,n-1,()=>{
      stars(n);Sound.fx(full?'record':'star');fillMarks();
      if(full)later(.7,()=>stamp(p));
      else if(g.quiz||g.hunt)return;
      else if(n===4)tell(B.lines.half);else if(n===STARS-1)tell(B.lines.almost);else if(n===1)tell([B.lines.star,B.lines.next]);
    });
  }
  function flyStar(from,i,done){
    const slot=ui.stars.children[i].getBoundingClientRect();g.fly={x0:from[0],y0:from[1],x1:(slot.left+slot.width/2)*view.unit,y1:(slot.top+slot.height/2)*view.unit,t:0,done};
  }
  function stars(n=me().stars[g.place]||0){
    [...ui.stars.children].forEach((s,i)=>{if(i<STARS)at(s,'on',i<n)});ui.stars.setAttribute('aria-label',n+' van '+STARS+' sterren');
    const c=ui.seal.getContext('2d');c.clearRect(0,0,96,96);if(g.place)seal(c,g.place,48,48,44,-.1,!!me().stamps[g.place]);
  }
  function stamp(p){
    openShow({kind:'stamp',p,t:0});tell([B.lines.stamp],()=>{});
  }
  function openShow(s){g.show=s;g.full=false;at(ui.box,'showing',true);ui.onward.hidden=true;arrange();sizeSheet()}
  function closeShow(){
    const s=g.show;if(!s)return;
    if(s.kind==='stamp'&&PLACES.every(p=>me().stamps[p])){
      const m=me();m.parties++;for(const p of PLACES)m.stamps[p]=false;keep();g.show=null;openShow({kind:'party',t:0,n:m.parties});Sound.fx('record');tell(B.lines.party);return;
    }
    g.show=null;at(ui.box,'showing',false);stars();V.quiet();hushBubble();arrange();
    if(s.kind==='party')leave();else fillMarks();
  }
  function sizeSheet(){
    const W=ui.box.clientWidth,H=ui.box.clientHeight;if(!W)return;const px=min(devicePixelRatio||1,2),w=min(W*.9,H*(g.show?.kind==='party'?.98:1.05),900),h=w/1.36;
    ui.sheet.width=w*px;ui.sheet.height=h*px;ui.sheet.style.width=w+'px';ui.sheet.style.height=h+'px';
  }
  // The card with five stamps, and the diploma that comes when it is full. Drawn 900 wide and 660 high.
  function drawSheet(){
    const s=g.show,k=ui.sheet,c=k.getContext('2d'),t=s.t,party=s.kind==='party',m=me();c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,k.width,k.height);c.setTransform(k.width/900,0,0,k.width/900,0,0);
    const f=ease(t*2.4);c.translate(450,330);c.scale(.6+.4*f,.6+.4*f);c.globalAlpha=f;c.translate(-450,-330);
    panel(c,16,16,868,622,46,'#c98a2e','#5a3410',5);panel(c,26,24,848,602,40,band(c,0,24,0,626,['#fffef6','#fff2cf']),'#ffd45a',9);
    if(party)for(let i=0;i<44;i++){const x=(i*197)%820+40,y=(i*131+t*46)%590+30;c.save();c.globalAlpha=.55;c.translate(x,y);c.rotate(t*2+i);c.fillStyle=hues[i%7];c.fillRect(-7,-4,14,8);c.restore()}
    LQ.write(c,party?'Diploma':'Stempelkaart',450,92,74,'#d3155d','#fffef4');
    if(party){
      LQ.write(c,'voor '+roles[chosen],450,164,44,'#154ca3',null);face(c,chosen,450,276,164);mole(c,196,406,.78,t,{open:!!V.mouth()&&V.mouth()>.14,wave:1});
      c.save();c.translate(716,292);c.scale(1.05,1.05);for(const d of [-1,1]){c.fillStyle=d<0?'#e8372c':'#2f7fe0';c.beginPath();c.moveTo(d*8,-112);c.lineTo(d*44,-112);c.lineTo(d*8,-10);c.closePath();c.fill()}oval(c,0,20,66,66,'#ffc928','#b56a00',8);oval(c,0,20,50,50,null,'#fff3b0',6);LQ.write(c,String(s.n),0,24,s.n>9?52:66,'#a34a00',null);c.restore();
      PLACES.forEach((p,i)=>seal(c,p,150+i*150,508,66,sin(i*2.3)*.16));
    }else{
      const places=[[190,264],[450,264],[710,264],[320,478],[580,478]];
      PLACES.forEach((p,i)=>{const [x,y]=places[i],fresh=p===s.p;seal(c,p,x,y,82,0,false);if(m.stamps[p]&&!fresh)seal(c,p,x,y,86,sin(i*2.3)*.16)});
      const i=PLACES.indexOf(s.p),[x,y]=places[i],q=clamp((t-.75)/.28,0,1);
      if(q>0){const z=mix(2.6,1,q*q);c.save();c.globalAlpha=q;c.translate(x,y);c.scale(z,z);seal(c,s.p,0,0,86,sin(i*2.3)*.16);c.restore();
        if(q>=1){const r=t-1.03;if(!s.hit){s.hit=true;V.play('stempel');Sound.fx('impact')}if(r<.6){c.save();c.globalAlpha=1-r/.6;c.lineWidth=14;c.strokeStyle='#ffd23f';c.beginPath();c.arc(x,y,90+r*150,0,TAU);c.stroke();c.restore()}for(let n=0;n<8;n++)if(r<.9){const a=n*TAU/8+.3;c.save();c.globalAlpha=1-r/.9;sparkle(c,x+cos(a)*(96+r*110),y+sin(a)*(96+r*110),22,hues[n%7]);c.restore()}}}
    }
  }

  // ---- The screen around it --------------------------------------------------------------------------------------
  function screenOn(){
    for(const s of ['map','place'])at(ui.box,'on-'+s,g.screen===s);
    ui.box.style.setProperty('--tint',P?P.earth:'#5d9a2c');ageCake();if(g.screen==='place')stars();arrange();
  }
  function ageCake(){const k=ui.age.firstChild,c=k.getContext('2d');c.clearRect(0,0,150,150);cake(c,75,128,112,me().age||4,1)}
  // Where Juf Mol talks: on top of the screen, because at the bottom she would hide what stands in the front. Only when
  // there is enough earth below the painting, as on most phones, and on the map she sits at the bottom in her molehill.
  // The stars hang under her, or on an upright screen beside the map button. On a small one they go down into the earth.
  function arrange(){
    ui.box.scrollTop=0;
    const s=ui.box.style,tools=$('tools').getBoundingClientRect(),W=ui.box.clientWidth,H=ui.box.clientHeight;if(!W)return;
    const upright=W<H*1.05,asking=!!g.quiz,place=g.screen==='place',high=place&&!asking&&H-(view.top+HIGH)/view.unit<130;at(ui.box,'high',high);
    s.setProperty('--mole',Math.round(asking||high?clamp(min(W,H)*.155,56,128):clamp(min(W,H)*.215,84,184))+'px');
    s.setProperty('--talkTop',Math.round(upright?tools.bottom+min(10,H*.012):Math.max(6,tools.top-4))+'px');
    s.setProperty('--talkRight',Math.round(upright?10:W-tools.left+12)+'px');
    s.setProperty('--talkLeft',upright?'6px':'calc(max(var(--space),env(safe-area-inset-left)) + var(--round) + 8px)');
    if(!place||!ui.stars.offsetWidth)return;
    const room=tools.left-tools.height-1.7*(W-tools.right)-12,spot=!high?'':!upright?'under':room>ui.stars.offsetWidth?'beside':'low';ui.stars.dataset.spot=spot;
    const u=view.unit,reach=(x,y)=>[(x+34)*u,(y+8)*u-view.top+122],t=ui.talk,b=ui.bubble;
    view.left=[...(spot==='low'?[]:[ui.stars]),...(high?[ui.mole]:[])].map(e=>{const r=e.getBoundingClientRect();return reach(r.right,r.bottom)});
    view.right=reach(W-tools.left,tools.bottom);view.aim=reach(t.offsetLeft+b.offsetLeft+b.offsetWidth,t.offsetTop+b.offsetTop+b.offsetHeight);
  }
  function measure(){
    const a=arcade;view.w=a.w;view.h=a.h;view.top=a.h>HIGH?min((a.h-HIGH)*.42,150):a.h-HIGH;view.unit=a.w/max(1,field.clientWidth);
  }
  function resize(){
    fitArcade();measure();if(g.screen==='map'){layMap();const [x,y]=g.tour?plan.trail[Math.round(clamp(mix(g.tour.from,g.tour.to,g.tour.t/g.tour.time),0,80))]:plan.spots[g.at||0].door;g.mx=x;g.my=y}
    if(P)g.cam=clamp(g.cam,0,max(0,WIDE-view.w));arrange();if(g.quiz)fit();if(g.show)sizeSheet();
    // Back from a pause: say the question again, or go on where the voice was cut off.
    Sound.quiet(true);if(g.paused){g.paused=false;const f=g.pending;g.pending=null;if(g.quiz&&!g.quiz.done)speak(g.quiz);else if(g.hunt)tell(g.hunt.q.ask);else f?.()}
  }
  function start(){
    P=null;g=blank();fitArcade();measure();Sound.quiet(true);for(const c of ['asking','waiting','showing','hunting','talking','on-place','on-map'])at(ui.box,c,false);
    g.screen='map';layMap();g.at=g.pick=0;[g.mx,g.my]=plan.spots[0].door;screenOn();
    g.wipe={dir:1,t:9,ok:null,then(){
      const known=me().age;later(.35,()=>{if(known)tell([B.lines.again,B.lines.map]);else tell(B.lines.hello,()=>{if(g.screen==='map'&&!me().age)askAge()})});
    }};
    const w=g.wipe;Promise.all([picture('leren-dorp'),picture('leren-kaartjes'),soon(V.load('basis')),soon(V.load('geluid'))]).then(()=>{w.ok=true},()=>{w.ok=false});
  }
  // On pause and on the way out everything is still at once.
  new MutationObserver(()=>{if($('app').dataset.game!=='12'||$('app').dataset.screen==='run')return;if(g.screen&&!g.paused){g.paused=true;g.pending=V.pending();V.hush()}}).observe($('app'),{attributes:true,attributeFilter:['data-screen']});

  // ---- Fingers and keys ------------------------------------------------------------------------------------------
  const run=$('run'),local=e=>[e.clientX*view.unit,e.clientY*view.unit];
  // A finger that opens or closes something lifts above whatever is there by then, and some browsers send that a click.
  // Browsers also give a tap just beside a button to that button. In a place such a tap is for what is drawn there.
  let pressed=null;
  run.addEventListener('pointerdown',e=>{
    pressed=e.target.closest('button')||run;if(pressed===run||g.quiz||g.show||g.screen!=='place')return;
    const r=pressed.getBoundingClientRect();if(e.clientX<r.left-1||e.clientX>r.right+1||e.clientY<r.top-1||e.clientY>r.bottom+1)pressed=run;
  },true);
  ui.box.addEventListener('click',e=>{if(e.detail&&pressed===run){e.stopPropagation();e.preventDefault()}},true);
  run.addEventListener('pointerdown',e=>{
    if($('app').dataset.game!=='12'||$('app').dataset.screen!=='run'||e.button>0||!e.isPrimary)return;g.keys=false;
    if(g.show){if(g.show.t>1.6)closeShow();return}
    if(pressed!==run||g.wipe||g.screen!=='place')return;
    if(g.quiz){if(g.quiz.done)g.quiz.finish?.();return}
    const [x,y]=local(e);g.pan={id:e.pointerId,x,y,cam:g.cam,far:false,v:0};run.setPointerCapture?.(e.pointerId);
  });
  run.addEventListener('pointermove',e=>{
    const p=g.pan;if(!p||p.id!==e.pointerId)return;const [x]=local(e),d=x-p.x;if(abs(d)>16*max(1,view.unit*.7))p.far=true;
    if(p.far){g.follow=false;g.idle=0;const to=clamp(p.cam-d,0,max(0,WIDE-view.w));p.v=mix(p.v,(to-g.cam)*60,.3);g.cam=to}
  });
  for(const n of ['pointerup','pointercancel'])run.addEventListener(n,e=>{const p=g.pan;if(!p||p.id!==e.pointerId)return;g.pan=null;if(p.far)g.glide=clamp(p.v,-2400,2400);else if(n==='pointerup'&&!g.quiz&&!g.wipe&&g.screen==='place')tapPlace(p.x,p.y)});
  function keysOf(input){
    const a=input.axis,f=input.fire,turn=a&&a!==g.axis?a:0,press=f&&!g.fire;g.axis=a;g.fire=f;if(turn||press)g.keys=true;
    if(!turn&&!press)return;
    if(g.show){if(press&&g.show.t>1.6)closeShow();return}
    if(g.wipe)return;
    if(g.quiz){
      const q=g.quiz,open=q.cards.filter(c=>!c.off);if(q.done){if(press)q.finish?.();return}if(!q.open||!open.length)return;
      if(turn){let i=g.sel;do i=(i+turn+q.cards.length)%q.cards.length;while(q.cards[i].off);g.sel=i;q.cards.forEach((c,j)=>at(c.el,'sel',j===i))}
      if(press)(q.cards[g.sel]&&!q.cards[g.sel].off?q.cards[g.sel].el:null)?.click();return;
    }
    if(g.screen==='map'){if(turn&&!g.tour){g.pick=clamp(g.pick+turn,0,4);Sound.fx('tick')}if(press)travel(PLACES[g.pick]);return}
    if(press){
      const mark=!g.hunt&&g.marks.filter(m=>abs(m.x-hero.x)<210).sort((a,b)=>abs(a.x-hero.x)-abs(b.x-hero.x))[0];if(mark)return ask(mark);
      const t=nearest();if(t)visit(t,null);
    }
  }
  const nearest=()=>{const d=t=>min(...boxOf(t).map(b=>max(0,b[0]-hero.x,hero.x-b[2])+abs((b[0]+b[2])/2-hero.x)*.15+abs(b[3]-hero.y)*.35));return P.things.filter(t=>d(t)<330).sort((a,b)=>d(a)-d(b))[0]};

  // ---- Time ------------------------------------------------------------------------------------------------------
  function update(dt,inputs){
    g.t+=dt;keysOf(inputs[0]);V.update(dt);
    for(const l of g.late)l[0]-=dt;const due=g.late.filter(l=>l[0]<=0);if(due.length){g.late=g.late.filter(l=>l[0]>0);due.forEach(l=>l[1]())}
    if(!V.busy&&g.quietFor<50){g.quietFor-=dt;if(g.quietFor<=0&&!g.quiz&&!g.hunt&&!g.show)hushBubble()}
    const w=g.wipe;
    if(w){w.t+=dt;if(w.dir>0){if(w.t>.5&&w.ok!==null){const ok=w.ok;w.dir=-1;w.t=0;w.then(ok)}}else if(w.t>.55)g.wipe=g.wipe===w?null:g.wipe}
    if(g.fly){g.fly.t+=dt/.75;if(g.fly.t>=1){const f=g.fly;g.fly=null;f.done()}}
    if(g.show){g.show.t+=dt;if(g.show.t>1.8&&ui.onward.hidden)ui.onward.hidden=false}
    const q=g.quiz;
    if(q){q.t+=dt;if(q.closing!==undefined&&!q.open){q.closing+=dt;const t=q.closing;q.prompt.shut=t<.4?ease(t/.4):t<.75?1:ease((1.15-t)/.4);if(t>.55&&!q.gone){q.gone=true;q.curtain.hide();q.open=true;fit();q.open=false}if(t>1.15){q.prompt.shut=0;q.open=true;at(ui.box,'waiting',false);speak(q)}}}
    if(g.tour){
      const r=g.tour;r.t+=dt;const f=clamp(r.t/r.time,0,1),i=mix(r.from,r.to,f),a=plan.trail[Math.floor(i)],b=plan.trail[min(80,Math.floor(i)+1)],x=mix(a[0],b[0],i%1),y=mix(a[1],b[1],i%1);
      if(abs(x-g.mx)>.01)g.mdir=sign(x-g.mx);g.mx=x;g.my=y;g.mwalk=(g.mwalk||0)+dt*11;
      if(f>=1){g.at=PLACES.indexOf(r.p);const p=r.p;g.tour=null;g.keys=false;enter(p)}
    }
    if(!P)return;
    moveHero(dt);moveBits(dt);for(const r of g.rings)r.t+=dt;if(g.rings.length&&g.rings[0].t>.6)g.rings.shift();
    const on=c=>ui.box.classList.contains(c),near=1-Math.exp(-dt*8);
    view.say=view.say.map((v,i)=>view.sunk<.02?view.aim[i]:mix(v,view.aim[i],near));view.sunk=mix(view.sunk,on('high')&&on('talking')?1:0,near);
    const m=V.mouth();
    for(const t of P.things){const q=t.q;q.dt=dt;q.t+=dt;q.act+=dt;q.talk=g.who===t?m>.13:q.act>.05&&q.act<t.loud&&(t.loud>1.3||q.t%.4<.26)}
    // The camera goes along with the hero, or with the finger.
    if(g.glide&&!g.pan){g.cam=clamp(g.cam+g.glide*dt,0,max(0,WIDE-view.w));g.glide*=Math.exp(-dt*4.5);if(abs(g.glide)<12)g.glide=0}
    if(g.follow&&!g.pan){const to=clamp(hero.x-view.w/2+hero.dir*view.w*.05,0,max(0,WIDE-view.w));g.cam=mix(g.cam,to,1-Math.exp(-dt*3.2))}
    if(!g.quiz&&!g.show&&!g.wipe){
      g.idle+=dt;if(g.hunt)g.hunt.t+=dt;
      if(g.idle>13&&!V.busy){g.idle=0;pointAt();if(g.hunt)tell(g.hunt.q.ask);else if(g.told++<4)tell(g.told%2?B.lines.idle:B.lines.look)}
    }
  }

  // ---- Drawing ---------------------------------------------------------------------------------------------------
  function drawPlace(c){
    const w=view.w,h=view.h,top=view.top,cam=g.cam,back=pictures['leren-'+P.name];
    c.fillStyle=P.sky;c.fillRect(0,0,w,h);
    if(top>0){const s=c.createLinearGradient(0,0,0,top+4);s.addColorStop(0,P.name==='apenstad'?'#0e5a56':'#1f7fe6');s.addColorStop(1,P.sky);c.fillStyle=s;c.fillRect(0,0,w,top+4)}
    if(back)c.drawImage(back,cam*PX,0,w*PX,HIGH*PX,0,top,w,HIGH);
    c.save();c.translate(-cam,top);
    const seen=P.things.filter(t=>{const b=t.hit[0];return t.at||t.draw&&(b[2]>cam-340&&b[0]<cam+w+340)});
    if(g.hunt)seen.forEach(t=>{t.hint=t===g.hunt.q.hunt&&(g.hunt.miss>=3||g.hunt.t>26)});
    const list=seen.map(t=>[t.z,t]);list.push([hero.z||hero.y,null]);list.sort((a,b)=>a[0]-b[0]);
    for(const [,t] of list){if(!t)drawHero(c);else if(t.draw){c.save();t.draw(c,t.q);c.restore()}}
    drawBits(c);
    for(const r of g.rings){c.save();c.globalAlpha=1-r.t/.6;c.lineWidth=6;c.strokeStyle='#fff';c.beginPath();c.ellipse(r.x,r.y,14+r.t*70,(14+r.t*70)*.8,0,0,TAU);c.stroke();c.restore()}
    if(g.hunt){const t=g.hunt.q.hunt;if(g.hunt.miss>=3||g.hunt.t>26){const [x,y]=t.at?t.at(t.q):t.mark,b=abs(sin(g.t*4))*20;c.save();c.translate(x,max(70,y-(t.at?60:0))-b);shape(c,'M-22 -62H22V-24H42L0 18L-42 -24H-22Z','#ffd23f','#7a3e00',6);c.restore()}}
    else for(const m of g.marks)drawMark(c,m);
    c.restore();
    // Under the painting: earth, where Juf Mol lives.
    const under=top+HIGH;
    if(under<h-1)earth(c,under,w,h,cam);
  }
  function drawMark(c,m){
    const a=g.t-m.born,grow=a<.5?ease(a/.5)*(1+.3*sin(a/.5*PI)):1,call=g.point>g.t||g.idle>9,b=(calm?0:sin(g.t*2.4+m.phase)*6)-(call?abs(sin(g.t*5+m.phase))*14:0);
    const [x,y]=above(m);c.save();c.translate(x,y+b);c.scale(grow,grow);c.rotate(calm?0:sin(g.t*1.8+m.phase)*.06);if(call){c.shadowColor='#fff27a';c.shadowBlur=26}c.translate(-50,-122);piece(c,'ballon');c.restore();
  }
  function earth(c,y,w,h,cam){
    const deep=P.earth,out=P.name==='apenstad';c.fillStyle=band(c,0,y,0,h,out?['#3b8a86','#1f5255']:[deep,'#4a2d1a']);c.fillRect(0,y,w,h-y);
    if(out){c.strokeStyle='#ffffff1c';c.lineWidth=4;for(let i=-1;i<w/90+2;i++){const x=i*90-cam%90;c.beginPath();c.moveTo(x,y);c.lineTo(x-(h-y)*.3,h);c.stroke()}}
    else for(let i=0;i<w/38+3;i++){const n=i+Math.floor(cam/38),r=(n*7919)%101/101,s=(n*104729)%89/89,x=n*38-cam+r*30,yy=y+26+s*(h-y-30);oval(c,x,yy,6+r*11,4.5+r*7,['#a5754a','#5c3b22','#8a5c36','#c39a6c'][((n%4)+4)%4],'#3b2412',2)}
    c.fillStyle='#00000026';c.fillRect(0,y,w,7);
    if(!out){c.fillStyle='#5b9a26';c.beginPath();c.moveTo(0,y-3);for(let i=0;i<=w/16+2;i++){const n=i+Math.floor(cam/16),x=n*16-cam;c.lineTo(x,y+13+((n*37)%11));c.lineTo(x+8,y+3)}c.lineTo(w,y-3);c.closePath();c.fill()}
  }
  function drawWipe(c){
    const w=g.wipe;if(!w)return;const W=view.w,H=view.h,far=hypot(W,H),f=w.dir>0?ease(w.t/.45):1-ease(w.t/.5);
    let x=W/2,y=H/2;if(g.screen==='map'&&plan.spots.length){x=g.mx;y=g.my-50}else if(P){x=hero.x-g.cam;y=hero.y-90+view.top}
    if(f>=1&&w.dir>0){c.fillStyle='#17509f';c.fillRect(0,0,W,H);if(w.t>.7)for(let i=0;i<3;i++){const b=abs(sin(g.t*4-i*.6));sprite(c,'star',W/2+(i-1)*78,H/2-b*30,62+b*8)}return}
    c.save();c.beginPath();c.rect(0,0,W,H);c.arc(clamp(x,0,W),clamp(y,0,H),max(0,(1-f)*far),0,TAU,true);c.fillStyle='#17509f';c.fill();c.restore();
  }
  function drawMole(){
    const k=ui.mole.firstChild,px=min(devicePixelRatio||1,2),s=Math.round(ui.mole.clientWidth*px);if(!s)return;if(k.width!==s){k.width=s;k.height=s}
    const c=k.getContext('2d'),m=g.who?0:V.mouth();c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,s,s);c.setTransform(s/250,0,0,s/250,0,0);
    if(g.quiz||ui.box.classList.contains('high'))mole(c,125,296,1.2,g.t,{open:m>.13,wave:0,hill:false});else mole(c,125,236,.98,g.t,{open:m>.13,wave:V.busy&&!g.who?.6:0});
  }
  function draw(){
    const c=ctx;c.save();
    if(g.screen==='place'&&P)drawPlace(c);else drawMap(c);
    drawWipe(c);
    if(g.fly){const f=g.fly,e=ease(f.t);c.save();c.translate(mix(f.x0,f.x1,e),mix(f.y0,f.y1,e)-sin(e*PI)*90);const s=mix(120,40,e);c.rotate(f.t*7);star(c,0,0,s);c.restore()}
    c.restore();
    const box=ui.box,cam=g.cam;if(g.screen==='place'){
      const free=!g.quiz&&!g.show&&!g.wipe;at(ui.west,'gone',!free||cam<30);at(ui.east,'gone',!free||cam>WIDE-view.w-30);
      const w=g.hunt?[g.hunt.q.hunt.mark[0]]:g.marks.map(m=>m.x);at(ui.west,'more',w.some(x=>x<cam+20)&&(!g.hunt||g.hunt.t>9));at(ui.east,'more',w.some(x=>x>cam+view.w-20)&&(!g.hunt||g.hunt.t>9));
      const m=g.point>g.t&&free&&!g.hunt?g.marks.map(m=>[abs(m.x-cam-view.w/2),m]).sort((a,b)=>a[0]-b[0])[0]?.[1]:null,on=m&&m.x>cam&&m.x<cam+view.w;at(ui.hand,'on',!!on);
      if(on){const [x,y]=above(m);ui.hand.style.translate=(x-cam)/view.unit+'px '+(y-46+view.top)/view.unit+'px'}
    }else at(ui.hand,'on',false);
    drawMole();if(g.quiz?.prompt)drawPrompt();if(g.quiz?.kind==='age')g.quiz.cards.forEach(drawCard);if(g.show)drawSheet();
  }

  // ---- For the menu ----------------------------------------------------------------------------------------------
  const guide=touch=>['Loop rond en '+(touch?'tik':'klik')+' op alles wat je ziet!',touch?'Tik op een vraagteken. Dan krijg je een vraag van Juf Mol.':'Klik op een vraagteken. Dan krijg je een vraag van Juf Mol.','Acht sterren is een stempel. Vijf stempels is een diploma!'];
  // A meadow with a picture of a place behind it.
  function scenery_(c,w,h,p,x,y,k){c.fillStyle=band(c,0,0,0,h,['#48aefc','#a6e0fd','#dff6fb']);c.fillRect(0,0,w,h);puff(c,w*.2,h*.14,w*.34,.9);puff(c,w*.84,h*.2,w*.3,.85);c.fillStyle=band(c,0,h*.5,0,h,['#9bd44b','#5da52c']);c.beginPath();c.moveTo(0,h*.62);c.quadraticCurveTo(w*.5,h*.5,w,h*.62);c.lineTo(w,h);c.lineTo(0,h);c.fill();c.save();c.translate(x,y);c.scale(k,k);piece(c,'kaart-'+p);c.restore()}
  const put=(c,n,x,y,k,r=0,flip=1)=>{c.save();c.translate(x,y);c.rotate(r);c.scale(k*flip,k);piece(c,n);c.restore()};
  function tile(c){
    c.clearRect(0,0,500,452);scenery_(c,500,452,'boerderij',146,148,.86);put(c,'k-koe',104,284,1.05,0,-1);put(c,'k-aap',430,296,.98);
    mole(c,262,410,1.28,2.2,{open:true,wave:.7});put(c,'ballon',372,22,1.02,.12);
  }
  function preview(c,t){
    scenery_(c,400,540,PLACES[Math.floor(t/3.2)%5],200,160,1.16);put(c,'ballon',270,184+sin(t*2.6)*7,.96,sin(t*1.7)*.07);
    mole(c,148,500,1.02,t,{open:t%2.4<1.3&&sin(t*17)>-.2,wave:.5+.5*sin(t*1.1)});actor(c,chosen,318,508,186,-1,t);
  }
  function portrait(c,id){
    const p=['school','speeltuin','boerderij'][id];scenery_(c,480,604,p,240,204,1.42);put(c,['k-boek','ballon','k-haan'][id],[92,60,92][id],[470,300,452][id],[.78,.9,.86][id],[-.12,-.14,0][id]);
    actor(c,id,250,540,372,1,0,0,'cheer');
  }
  function prize(c){c.clearRect(0,0,380,300);mole(c,190,286,1.16,1,{open:true,wave:.8})}
  const stickers=[
    ['juf','Juf Mol',c=>mole(c,0,104,.9,2.2,{open:true,wave:.5})],
    ['koe','Koe','k-koe'],['varken','Varken','k-varken'],['schaap','Schaap','k-schaap'],['haan','Haan','k-haan'],['poes','Poes','k-kat'],['egel','Egel','k-egel'],['aapje','Aapje','k-aap'],['papegaai','Papegaai','k-papegaai']
  ].map(([key,name,d])=>['leren-'+key,name,typeof d==='string'?c=>put(c,d,0,0,1.42):d]);
  return{start,resize,update,draw,guide,preview,tile,portrait,prize,stickers,hearts:false,buttons:false,scored:false,result:()=>({points:0,detail:''}),
    test:{get g(){return g},hero,view,saved,world,V,LQ,enter,ask,openQuiz,visit,tapPlace,update,ui,get P(){return P},now,stamp,closeShow,answer,keep,arrange,above,bubble}};
})();
