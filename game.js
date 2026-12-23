'use strict';
const art = {};
const $=id=>document.getElementById(id);
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
const mix=(a,b,f)=>a+(b-a)*f;
const TAU=Math.PI*2;
const roles=['Arwen','River','Bobbie'];
// Sprite source rectangles use the original atlas coordinates. WebP files may be smaller.
const atlas={
  arwen:['players',1983,793,32,1,584,791],
  river:['players',1983,793,690,77,492,702],
  bobbie:['players',1983,793,1264,216,689,493],
  cat:['pink',1086,1448,65,0,873,1187], pups:['blue',1112,1414,74,8,950,1070],
  rabbit:['friends',1536,1024,65,0,412,489],
  squirrel:['friends',1536,1024,542,26,464,456],
  unicorn:['friends',1536,1024,1034,29,498,414],
  helicopter:['friends',1536,1024,8,565,493,383],
  plane:['friends',1536,1024,518,574,499,414],
  visitor:['friends',1536,1024,1030,564,499,429],
  cloud:['sky',1254,1254,0,164,1254,221],
  turf:['sky',1254,1254,10,467,1236,237],
  moon:['sky',1254,1254,0,754,396,416],
  sun:['sky',1254,1254,397,728,455,443],
  star:['sky',1254,1254,854,754,400,404]
};
function sprite(c,key,x,y,w,h){
  const [file,iw,ih,sx,sy,sw,sh]=atlas[key],a=art[file],rx=a.width/iw,ry=a.height/ih;
  h=h||w*sh/sw;c.drawImage(a,sx*rx,sy*ry,sw*rx,sh*ry,x-w/2,y-h/2,w,h);
}
function scenery(c,img,w,h,y=0){
  const s=Math.max(w/img.width,h/img.height);
  c.drawImage(img,(w-img.width*s)/2,y+h-img.height*s,img.width*s,img.height*s);
}
function sparkle(c,x,y,r,color='#fff9ab'){
  c.beginPath();c.moveTo(x,y-r);
  for(let i=0;i<4;i++){const a=i*Math.PI/2;c.quadraticCurveTo(x,y,x+Math.cos(a)*r,y+Math.sin(a)*r)}
  c.fillStyle=color;c.fill();
}
function star(c,x,y,size,angle=0){
  c.save();c.translate(x,y);c.rotate(angle);c.shadowColor='#ffbf10';c.shadowBlur=size*.22;
  sprite(c,'star',0,0,size);c.restore();
}
function hero(c,id,x,y,size,t,dir=1,tilt=0,vy=225){
  // Local origin is the landing point. Hold the ribbon at the fist or muzzle.
  c.save();c.translate(x,y);c.scale(dir*size,size);c.rotate(tilt);
  // Switch grips during the descent and let the balloon trail the jump.
  const hanging=vy<0;
  const [name,h,w,handX,handY,bw,bh]=hanging?[
    ['arwen',113,69,26,-109,61,83],['river',105,64,23,-100,70,78],['bobbie',85,66,21,-74,71,79]
  ][id]:[
    ['arwen',111,82,33,-105,61,83],['river',101,71,26,-89,70,78],['bobbie',73,102,38,-55,71,79]
  ][id];
  const bx=handX+6+Math.sin(t*[2.35,2.9,3.8][id])*[6,8,11][id]-tilt*36;
  const by=handY-26+Math.sin(t*2.9)*3;
  const knot=bx+(id===0?3.5:0);
  c.beginPath();c.moveTo(handX,handY);c.bezierCurveTo(handX+7,handY-6,knot-8,by+10,knot,by-6);
  c.lineWidth=2.3;c.strokeStyle='#7b4160';c.stroke();c.lineWidth=1.05;c.strokeStyle='#fff9e6';c.stroke();
  if(hanging)frame(c,'poses',poses[id][3],0,0,h);
  else sprite(c,name,0,-h/2,w,h);
  c.translate(bx,by-bh/2);c.scale(dir,1);
  sprite(c,id===0?'cat':'pups',0,0,bw,bh);
  c.restore();
}
function rainbow(c,x,y,r,alpha=1){
  c.save();c.globalAlpha*=alpha;c.translate(x,y);c.scale(1,.79);
  const cols=['#ff5679','#ff9d37','#ffe355','#74e779','#42ceff','#7875fd','#db7df5'];
  const b=r*.035;
  c.lineWidth=b*1.12;c.lineCap='round';
  c.shadowBlur=14;c.shadowColor='#fff9c6';
  cols.forEach((v,i)=>{c.strokeStyle=v;c.beginPath();c.arc(0,0,r-b*i,Math.PI,TAU);c.stroke();c.shadowBlur=0});
  c.restore();
}
function puff(c,x,y,w,alpha){
  c.save();c.globalAlpha*=alpha;c.translate(x,y);c.scale(w/270,w/270);
  let g=c.createLinearGradient(0,-70,0,42);
  g.addColorStop(0,'#fff');g.addColorStop(.7,'#fffefa');g.addColorStop(1,'#b7e5ff');
  c.fillStyle=g;c.beginPath();
  for(const [a,b,r] of [[-98,12,32],[-56,-2,47],[0,-19,62],[60,0,43],[102,15,28]]){
    c.moveTo(a+r,b);c.arc(a,b,r,0,TAU);
  }
  c.fill();c.restore();
}
function previews(t){
  const c=$('demo').getContext('2d');c.clearRect(0,0,400,540);
  const phase=(t*.77)%2,hop=phase%1,side=phase<1?1:-1;
  sprite(c,'cloud',200,482,380);
  const x=200-90*side*Math.cos(hop*Math.PI),y=463-108*4*hop*(1-hop);
  star(c,200,270,53,Math.sin(t)*.18);
  hero(c,chosen,x,y,1.52,t,side,0,1-2*hop);
  document.querySelectorAll('kbd').forEach((el,i)=>el.style.translate=i===(side>0?1:0)?'0 4px':'');
}
function thumbnails(){
  for(let i=0;i<3;i++){
    const c=$('thumb'+i).getContext('2d');
    puff(c,28,291,340,.71);puff(c,497,150,267,.66);
    if(i===0){
      rainbow(c,161,361,406,.68);
      sprite(c,'cloud',200,426,435);star(c,95,160,91,-.28);star(c,370,304,68,.22);
      hero(c,0,221,409,1.72,0);
    }else if(i===1){
      sprite(c,'bobbie',248,275,349);
      for(const [x,y,r] of [[116,169,66],[290,121,34],[430,312,51],[54,361,30],[394,94,22],[230,245,21]]){
        Bubbles.orb(c,x,y,r,Math.floor(x)%3);
      }
    }else{
      rainbow(c,259,384,356,.55);sprite(c,'unicorn',248,260,413);
    }
    for(const [x,y] of [[49,113],[394,204],[144,359],[457,99],[439,382]])sparkle(c,x,y,20);
  }
  games.forEach((game,i)=>game.tile?.($('thumb'+i).getContext('2d')));
  Stickers.tile($('thumbStudio').getContext('2d'));
  Dressup.tile($('thumbDressup').getContext('2d'));
  sprite($('gold').getContext('2d'),'star',42,42,82);
}
const GAP=146, HEIGHT=900, FLOOR=756, RISE=654, G=1020, SPACE=250, MOON=330, LIVES=5;
const field=$('world'),ctx=field.getContext('2d');
const hearts=[...$('hearts').children];
let WIDTH=1440,stretch=1,run,chosen=0;
function resizeGame(){
  const old=stretch;
  const ratio=field.clientWidth/Math.max(1,field.clientHeight);
  if(!ratio)return;
  WIDTH=HEIGHT*ratio;stretch=clamp((WIDTH-28)/840,.19,1.3);
  const resolution=Math.min(devicePixelRatio||1,2,2400/field.clientWidth);
  field.width=Math.round(field.clientWidth*resolution);field.height=Math.round(field.clientHeight*resolution);
  ctx.setTransform(field.width/WIDTH,0,0,field.height/HEIGHT,0,0);
  if(run){run.x*=stretch/old;run.vx*=stretch/old;run.fromX*=stretch/old}
}
function startRun(){
  resizeGame();
  run={x:0,y:0,vx:0,vy:RISE,face:1,clock:0,rows:[],high:0,landed:0,cam:0,stars:0,tries:0,
    recovering:0,fromX:0,fromY:0,particles:[],steered:false,assisted:false,done:false,ending:0,
    lives:LIVES,meters:0,spaceTime:0,friends:[],seed:Math.floor(Math.random()*2147483645)+1,grace:0};
  fillRows();
  run.last=run.rows[0].ledges[0];
  for(const el of hearts)el.classList.remove('empty','lost');
  $('guard').hidden=false;
  $('hud').classList.remove('active');
  $('hud').setAttribute('aria-label','Vijf hartjes');
}
function rand(){run.seed=run.seed*16807%2147483647;return run.seed/2147483647}
function px(l){return (l.x+l.sway*Math.sin(run.clock*l.rate+l.phase))*stretch}
function pw(l){return l.w*stretch}
function difficulty(i){return i<=32?0:(i-32)/(i+40)}
const encounters={3:'rabbit',6:'squirrel',10:'helicopter',16:'plane',21:'unicorn',29:'visitor',41:'visitor',55:'visitor',65:'unicorn'};
// Every early fork has a way back to the middle. Higher up, limit the offset
// between rows, including platform motion, to less than one jump's travel.
function makeRow(previous){
  const i=previous?previous.i+1:0,d=difficulty(i);
  const y=previous?previous.y+GAP+d*(26+rand()*12):0;
  let spots,width;
  const jitter=amount=>amount*(2*rand()-1);
  if(i===0){spots=[0];width=340}
  else if(i===1){spots=[-281,0,281];width=200}
  else if(i===2){spots=[-146,146];width=223}
  else if(i===3){spots=[-241,0,241];width=185}
  else if(i<=32){
    const type=i%6;
    if((type===0||type===3)&&i<26){
      spots=[-273+jitter(10),jitter(19),273+jitter(10)];width=195-i*.9;
    }else if(type===1||type===4){
      spots=[-146+jitter(18),146+jitter(18)];width=226-i*1.3;
    }else if(type===2||type===5){
      const offset=jitter(31);
      spots=[-225+offset,225+offset];width=219-i*1.45;
    }else{
      const offset=jitter(44);
      spots=[-132+offset,132+offset];width=173;
    }
    if(i===32){spots=[-150,150];width=181}
  }else{
    width=180-94*d;
    const prev=previous.ledges;
    if(prev.length>1){
      spots=[(prev[0].x+prev[1].x)/2+jitter(28)];
    }else{
      const origin=prev[0].x;
      if(Math.abs(origin)<132&&rand()<.31-.23*d){
        spots=[origin-141+jitter(18),origin+141+jitter(18)];
      }else{
        const distance=126+rand()*55+41*d;
        let sign=rand()<.5?-1:1;
        if(Math.abs(origin+sign*distance)>282)sign=-Math.sign(origin);
        spots=[origin+sign*distance];
      }
    }
  }
  const ledges=spots.map((x,slot)=>{
    const moving=i>33&&rand()<.19+.65*d;
    return {i,y,x,w:i===1&&slot===1?258:width,star:i!==0,bounce:0,
      sway:moving?Math.min(16+32*d,390-width/2-Math.abs(x)):0,
      rate:1.04+rand()*.45+d*1.1,phase:rand()*TAU};
  });
  const name=encounters[i]||(i>65&&i%11===0?(rand()>.42?'visitor':'unicorn'):null);
  if(name){
    const dir=name==='rabbit'?-1:name==='squirrel'?1:rand()>.5?-1:1;
    run.friends.push({i,y,name,d:dir,picked:false,perch:dir===-1?ledges[0]:ledges.at(-1)});
  }
  return {i,y,ledges};
}
// Limit memory and collision checks to a small moving window, even on a long run.
function fillRows(){
  const r=run;
  while(r.rows.length&&r.rows[0].i<r.landed-2)r.rows.shift();
  r.friends=r.friends.filter(f=>f.i>=r.landed-2);
  while(!r.rows.length||r.rows.at(-1).i<r.landed+7)r.rows.push(makeRow(r.rows.at(-1)));
  r.row=r.rows.find(row=>row.i===r.landed);
  r.next=r.rows.find(row=>row.i===r.landed+1);
}
function pickTarget(axis){
  const r=run;
  const aim=r.x+(axis?axis*stretch*(r.vy>220?178:75):r.vx*.052);
  return r.next.ledges.reduce((a,b)=>Math.abs(px(a)-aim)<Math.abs(px(b)-aim)?a:b);
}
function burst(x,y,n=11,bright=false){
  const r=run,cols=bright?['#ff439a','#02edff','#a2ff5b','#ffe036','#fff9de']:['#ffe336','#fffddd','#ffb120'];
  for(let i=0;i<n;i++){
    const a=TAU*Math.random(),v=55+Math.random()*180;
    r.particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v+56,c:cols[i%cols.length],life:.5+Math.random()*.42,rad:5+Math.random()*10});
  }
}
function friendLocation(f){
  const land=f.name==='rabbit'||f.name==='squirrel';
  const distance=Math.min(WIDTH*.35,400),t=run.clock;
  const x=land?px(f.perch)+f.d*pw(f.perch)*.27:f.d*distance*Math.cos((t-f.i*.97)*.59);
  const y=f.y+(land?Math.min(39,WIDTH*.071):30*Math.sin(t*2+f.i)+32);
  return [x,y,land];
}
function collect(){
  const r=run;
  for(const row of r.rows){
    if(row.i<r.landed||Math.abs(r.y-row.y-6)>69)continue;
    for(const l of row.ledges){
      if(l.star&&Math.abs(r.x-px(l))<Math.min(pw(l)*.48+10,64)){
        l.star=false;r.stars++;Sound.fx('star');burst(px(l),l.y+53);
      }
    }
  }
  for(const f of r.friends){
    if(f.picked||Math.abs(r.y-f.y)>162)continue;
    const [x,y]=friendLocation(f);
    if(Math.abs(x-r.x)<Math.min(78,WIDTH*.14)&&Math.abs(y-r.y-44)<82){
      f.picked=true;r.stars+=3;burst(x,y,24,true);Sound.fx('bonus');
    }
  }
}
function trackHeight(){
  const r=run;
  r.high=Math.max(r.high,r.y);
  const m=Math.floor(r.high*10/GAP);
  if(r.meters<SPACE&&m>=SPACE)$('guard').hidden=true;
  if(r.meters<MOON&&m>=MOON){$('hud').classList.add('active');Sound.fx('moon')}
  r.meters=m;
}
function fall(){
  const r=run;
  if(r.meters>=MOON&&r.grace<=0){
    r.lives--;
    hearts[r.lives].classList.add('lost','empty');
    $('hud').setAttribute('aria-label',r.lives+(r.lives===1?' hartje':' hartjes'));
    burst(r.x,r.y+49,18,true);Sound.fx('lost');
    if(r.lives===0){r.done=true;r.vy=0;r.vx=0;return}
  }else Sound.fx('lift');
  r.fromX=r.x;r.fromY=r.y;r.recovering=1;r.tries++;
}
function step(dt,axis){
  const r=run;r.clock+=dt;
  if(r.meters>=SPACE)r.spaceTime+=dt;
  for(const p of r.particles){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy-=380*dt}
  r.particles=r.particles.filter(p=>p.life>0);
  if(r.done){
    r.ending+=dt;
    if(r.ending>.77)go('end');
    return;
  }
  const last=r.last;
  if(r.recovering>0){
    r.recovering=Math.max(0,r.recovering-dt);
    const p=smooth(1-r.recovering);
    r.x=mix(r.fromX,px(last),p);r.y=mix(r.fromY,last.y,p)+Math.sin(p*Math.PI)*58;
    if(!r.recovering){
      r.vy=RISE;r.vx=0;r.assisted=r.meters<MOON;r.grace=.27;Sound.fx('bounce',chosen);
    }
    return;
  }
  // Give little hands a moment to release the key after a rescue.
  if(r.grace>0){r.grace=Math.max(0,r.grace-dt);if(axis===0)r.grace=0;axis=0}
  const target=pickTarget(axis),dx=px(target)-r.x;
  if(axis){r.face=axis;r.steered=true;r.assisted=false}
  const guided=r.meters<MOON&&!axis&&(r.assisted||(r.tries>=1&&r.steered));
  let desired=axis*416*stretch;
  if(axis&&r.landed<10&&r.y>=last.y+GAP*.66&&Math.abs(dx)<pw(target)*.36
    &&Math.sign(px(target)-px(last))===axis)desired=dx*3;
  if(guided)desired=clamp(dx*5,-375*stretch,375*stretch);
  else if(!axis&&r.vy<100&&Math.abs(dx)<pw(target)*(r.steered?.84:.55)){
    desired=dx*(r.meters<MOON?1.25:.58*(1-difficulty(r.landed)));
  }
  r.vx=mix(r.vx,desired,1-Math.exp(-dt*(axis?13:18)));
  const bound=Math.min(Math.max(24,WIDTH/2-58),402*stretch);
  r.x=clamp(r.x+r.vx*dt,-bound,bound);
  const prev=r.y;r.vy-=G*dt;r.y+=r.vy*dt;
  trackHeight();collect();
  if(r.vy<0){
    for(const row of [r.next,r.row]){
      if(prev<row.y||r.y>row.y)continue;
      const margin=(r.meters<MOON?25:20-10*difficulty(row.i))*stretch;
      const l=row.ledges.find(l=>Math.abs(r.x-px(l))<pw(l)*.5+margin);
      if(!l)continue;
      r.y=l.y;r.vy=RISE;l.bounce=r.clock;r.last=l;
      if(l.i>r.landed){
        r.landed=l.i;r.tries=0;r.steered=false;r.assisted=false;burst(r.x,r.y,5);
        fillRows();
      }else r.tries++;
      Sound.fx('bounce',chosen);break;
    }
    if(r.y<last.y-124)fall();
  }
  const goal=Math.max(0,r.high-241);
  r.cam=mix(r.cam,goal,1-Math.exp(-dt*5));
}

// New planets drift through the Milky Way as the endless climb continues.
function planets(c,h,t,w){
  if(h<615)return;
  const n=Math.floor((h-615)/146);
  const height=(h-615)%146;
  const x=w/2+Math.min(w*.32,518)*(n%2===0?1:-1);
  const y=height*10-280;
  const radius=Math.min(w*.136,95+25*Math.sin(n*2));
  const hue=[182,305,34,217,337,150][n%6];
  c.save();
  c.translate(x,y);c.rotate(-.27+.11*Math.sin(t*.23+n));c.scale(radius,radius);
  c.globalAlpha=.89;
  function ring(start,end){
    for(const [size,color] of [[.23,'#0e2154'],[.18,'#ffec93'],[.06,'#fa9e60']]){
      c.beginPath();c.ellipse(0,0,1.66,.35,0,start,end);
      c.lineWidth=size;c.strokeStyle=color;c.stroke();
    }
  }
  if(n%3!==1)ring(Math.PI,TAU);
  c.save();c.beginPath();c.arc(0,0,1,0,TAU);c.clip();
  const g=c.createRadialGradient(-.36,-.45,.04,-.31,-.42,1.44);
  for(const [k,l] of [[0,92],[.43,66],[.82,46],[1,24]])g.addColorStop(k,'hsl('+hue+',90%,'+l+'%)');
  c.fillStyle=g;c.fillRect(-1,-1,2,2);
  for(const b of [-.68,-.52,.05,.46,.54]){
    c.beginPath();c.moveTo(-1.1,b-.24);c.quadraticCurveTo(0,b+.24,1.1,b-.24);
    c.strokeStyle='#fff9ed50';c.lineWidth=b===.05?.22:.06;c.stroke();
  }
  c.restore();
  c.beginPath();c.arc(0,0,.98,0,TAU);c.strokeStyle='#fffecc9f';c.lineWidth=.027;c.stroke();
  if(n%3!==1)ring(0,Math.PI);
  c.restore();
}
// Loop traffic independently of climbing speed, even when waiting on a cloud.
function spaceTraffic(c,w,t){
  const cycle=Math.floor(t/6),p=(t%6)/6,dir=cycle%2?-1:1;
  const scale=Math.min(1.05,w/840+.18), x=mix(-105,w+105,dir===1?p:1-p);
  const y=390-198*p+90*Math.sin(5*p+cycle*.6)+45*Math.sin(cycle*3);
  trafficSprite(c,x,y,scale,dir,t,cycle);
}
function trafficSprite(c,x,y,scale,dir,t,cycle){
  const p=(t%6)/6;
  c.save();c.translate(x,y);c.scale(dir*scale,scale);
  c.globalAlpha=.91;
  if(cycle%3===1){
    c.rotate(.09*Math.cos(8*p));sprite(c,'visitor',0,0,131);
  }else{
    c.rotate(-.43+.19*Math.cos(5*p));
    const red=cycle%3===0, trim=red?'#fa4152':'#26bdcc',ink='#502352';
    const part=(path,color,stroke=ink,width=2.8)=>{
      const shape=new Path2D(path);c.fillStyle=color;c.fill(shape);
      if(stroke){c.lineJoin='round';c.lineWidth=width;c.strokeStyle=stroke;c.stroke(shape)}
    };
    for(let i=0;i<7;i++){
      const q=(i/7+t*1.3)%1;
      sparkle(c,-74-106*q,Math.sin(i*12+q)*25*q,8*(1-q),i%2?'#ffde6e':'white');
    }
    const flame=92+9*Math.sin(t*23);
    part('M-42 -12 Q-69 -20 -'+flame+' 0 Q-69 20 -42 12Z','#ff9921','#f56600');
    part('M-42 -7 Q-64 -10 -78 0 Q-64 10 -42 7Z','#fff97e',null);
    part('M-4 -14 Q-22 -46 -54 -40 L-37 -13 L-37 13 L-54 40 Q-22 46 -4 14Z',trim);
    part('M-46 -14 L-34 -15 L-34 15 L-46 14Z','#9483ac');
    const hull=c.createLinearGradient(0,-24,0,24);
    hull.addColorStop(0,'#d7eaff');hull.addColorStop(.28,'#fff');hull.addColorStop(.68,'#ffeede');hull.addColorStop(1,'#aaa5dc');
    part('M-36 -16 Q14 -39 61 0 Q14 39 -36 16Z',hull);
    part('M29 -19 Q47 -13 61 0 Q47 13 29 19 Q38 0 29 -19Z',trim);
    part('M-14 0 L-48 -5 L-54 0 L-48 5Z',trim);
    for(const [r,color] of [[15,ink],[12.6,'#ffc452'],[10,ink],[8,'#2cbcf6']]){
      c.fillStyle=color;c.beginPath();c.arc(8,0,r,0,TAU);c.fill();
    }
    sparkle(c,5,-3,6,'#fff');
  }
  c.restore();
}
// Paint deep layers at different speeds, keeping the play path readable in front.
function background(c){
  const r=run,h=r.cam/GAP*10,t=r.clock,w=WIDTH;
  const night=smooth((h-158)/78),galaxy=smooth((h-487)/117);
  let sky=c.createLinearGradient(0,0,0,HEIGHT);
  sky.addColorStop(0,'#31a7fb');sky.addColorStop(.63,'#7bd8ff');sky.addColorStop(1,'#daffff');
  c.fillStyle=sky;c.fillRect(0,0,w,HEIGHT);
  if(night>0){
    c.globalAlpha=night;
    const g=c.createLinearGradient(0,0,0,HEIGHT);
    g.addColorStop(0,'#0e1253');g.addColorStop(.52,'#263893');g.addColorStop(1,'#5064c9');
    c.fillStyle=g;c.fillRect(0,0,w,HEIGHT);
    c.globalAlpha=night*(.23+galaxy*.77);
    scenery(c,art.stars,w,HEIGHT);
    if(h>650){
      c.globalAlpha=.16*smooth((h-650)/130);
      c.globalCompositeOperation='screen';
      c.fillStyle='hsl('+(h*.49%360)+',90%,44%)';
      c.fillRect(0,0,w,HEIGHT);c.globalCompositeOperation='source-over';
    }
    c.globalAlpha=1;planets(c,h,t,w);
    for(let i=0;i<126;i++){
      const x=(i*515.7%1357)/1357*w, y=((i*i*11.03+320.4*i)+r.cam*(.053+.008*(i%9)))%950-25;
      c.globalAlpha=night*(.52+.42*Math.cos(t*2+i));
      sparkle(c,x,y,2+i%8,i%4?'#fff':'#ffe282');
    }
    c.globalAlpha=1;
  }
  if(h<97){
    c.globalAlpha=1-smooth((h-48)/49);
    const shift=Math.min(484,h*6.3);
    scenery(c,art.garden,w,HEIGHT,shift);
    if(shift>0){
      c.save();c.globalAlpha=1;
      const mist=c.createLinearGradient(0,shift-88,0,shift+142);
      mist.addColorStop(0,'#55bfff00');mist.addColorStop(.38,'#55bfff');
      mist.addColorStop(.40,'#55bfff');mist.addColorStop(1,'#55bfff00');
      c.fillStyle=mist;c.fillRect(0,shift-88,w,231);c.restore();
    }
    c.globalAlpha=1;
  }
  if(h<262){
    const show=smooth((h-27)/48)*(1-smooth((h-182)/72));
    if(h>62){
      const radius=w*.51+92,ry=HEIGHT*.48+(h-62)*4.1;
      const strength=.8*smooth((h-62)/63)*(1-smooth((h-167)/66));
      rainbow(c,w*.48,ry,radius,strength);
      for(const side of [-1,1])puff(c,w*.48+side*radius*.88,ry-15,radius*.48,strength);
    }
    for(let i=0;i<11;i++){
      const x=((i*359+t*(7+i*.75))%(w+590))-295;
      const y=((i*243+r.cam*.25)%1250)-175;
      puff(c,x,y,186+75*(i%5),show*(.29+(i%3)*.18));
    }
  }
  for(const [key,mid,side,sz] of [['moon',341,-1,292],['sun',467,1,345]]){
    const diff=h-mid;
    if(Math.abs(diff)>114)continue;
    const radius=Math.min(sz*.5,w*.17),x=w/2+side*Math.min(w*.31,474),y=336+diff*6.8;
    c.save();c.globalAlpha=smooth((114-Math.abs(diff))/37);
    c.translate(x,y);
    const glow=c.createRadialGradient(0,0,radius*.7,0,0,radius*1.6);
    glow.addColorStop(0,key==='moon'?'#fffdcead':'#ffce46dc');glow.addColorStop(1,'#ffc25100');
    c.fillStyle=glow;c.fillRect(-radius*2,-radius*2,radius*4,radius*4);
    c.rotate(.08*Math.sin(t*.8));sprite(c,key,0,0,2*radius);c.restore();
  }
}
function draw(){
  const c=ctx,r=run,t=r.clock,base=FLOOR+r.cam;
  background(c);
  if(r.meters>=SPACE)spaceTraffic(c,WIDTH,r.spaceTime);
  c.save();c.translate(WIDTH/2,0);
  for(const f of r.friends){
    const [x,y,land]=friendLocation(f),sy=base-y;
    if(sy<-140||sy>HEIGHT+150)continue;
    const width=Math.min(WIDTH*.149,land?84:132);
    c.save();c.globalAlpha=smooth((sy-96)/92);c.translate(x,sy+Math.sin(t*3)*3);
    if(!land){
      const vx=-f.d*Math.sin((t-f.i*.97)*.59);
      if((vx<0)===(f.name==='helicopter'))c.scale(-1,1);
    }
    sprite(c,f.name,0,0,width);c.restore();
    if(!f.picked&&sy>145)star(c,x+(land?f.d:1)*width*.36,sy-width*.36,27,Math.sin(t*3)*.24);
  }
  for(const row of r.rows)for(const l of row.ledges){
    const y=base-l.y,x=px(l),w=pw(l);
    if(y<-110||y>HEIGHT+70)continue;
    const next=l.i===r.landed+1;
    const bounce=l.bounce?clamp((t-l.bounce)*4,0,1):1;
    const ht=clamp(w*.19,Math.min(25,w*.36),61),py=y+ht*.29+Math.sin(bounce*Math.PI)*9;
    c.save();
    const fadeY=WIDTH<900?91:82;
    c.globalAlpha=smooth((py-fadeY+10)/70)*(l.i<r.landed?.38:1);
    if(next){c.shadowColor='#fff68e';c.shadowBlur=14+6*Math.cos(t*4)}
    else {c.shadowColor='#04336745';c.shadowOffsetY=3;c.shadowBlur=4}
    sprite(c,l.i<6?'turf':'cloud',x,py,w,ht);
    c.restore();
    if(l.star&&l.i>=r.landed){
      const s=Math.min(next?51:38,w*.55);
      c.save();c.globalAlpha=smooth((y-54-fadeY)/58);
      star(c,x,y-54+Math.sin(t*3+l.i)*4,s,.13*Math.sin(t*3.1+l.i));
      if(next){
        sparkle(c,x+s*.67,y-70,9+4*Math.sin(t*5));
        sparkle(c,x-s*.6,y-42,7+4*Math.cos(t*5));
      }
      c.restore();
    }
  }
  const y=base-r.y;
  if(r.tries>=1&&r.meters<MOON&&!r.recovering){
    const dest=pickTarget(0),dx=px(dest)-r.x;
    if(Math.abs(dx)>pw(dest)*.5){
      const dir=Math.sign(dx);
      c.save();c.translate(r.x+dir*(79+5*Math.sin(t*6)),y-45);c.scale(dir,1);
      c.beginPath();c.moveTo(-14,-16);c.lineTo(5,0);c.lineTo(-14,16);
      c.lineCap=c.lineJoin='round';c.lineWidth=17;c.strokeStyle='#fff';c.stroke();c.lineWidth=10;c.strokeStyle='#f98310';c.stroke();c.restore();
    }
  }
  for(const p of r.particles){
    c.globalAlpha=Math.min(1,3*p.life);sparkle(c,p.x,base-p.y,p.rad,p.c);
  }
  c.globalAlpha=1;
  const scale=clamp(WIDTH/608,.77,1.12);
  const tilt=clamp(r.vx*r.face*.00015+r.vy*.000058,-.12,.12);
  c.shadowBlur=6;c.shadowColor='rgba(255,255,255,.92)';
  if(r.done)c.globalAlpha=clamp(1-r.ending*.95,.2,1);
  hero(c,chosen,r.x,y,scale,t,r.face,tilt*[.87,1.22,1.64][chosen],r.vy);
  c.restore();
}
