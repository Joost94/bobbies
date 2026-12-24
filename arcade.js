'use strict';
// Logical pixels let the same physics run in portrait and landscape.
const hues=['#ff527e','#ff9629','#ffde3d','#4ddd83','#46cbff','#7568ff','#eb6ff3'];
const avatars=['arwen','river','bobbie'];
const arcade={w:1280,h:800,floor:656};
function fitArcade(){
  const ratio=field.clientWidth/Math.max(1,field.clientHeight);
  if(!ratio)return;
  const scale=Math.min(devicePixelRatio||1,2,2400/field.clientWidth);
  field.width=Math.round(field.clientWidth*scale);field.height=Math.round(field.clientHeight*scale);
  const a=arcade;
  a.w=clamp(800*ratio,580,2070);
  a.h=a.w/ratio;
  const hidden=$('run').hidden;$('run').hidden=false;
  a.floor=a.h-clamp((field.clientHeight-$('controls').offsetTop+9)*a.h/field.clientHeight,125,a.h*.26);
  $('run').hidden=hidden;
  ctx.setTransform(field.width/a.w,0,0,field.height/a.h,0,0);
}
function band(c,x1,y1,x2,y2,colors=hues){
  const g=c.createLinearGradient(x1,y1,x2,y2);
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
  return g;
}
function oval(c,x,y,rx,ry,fill,stroke,width=2){
  c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
}
function label(c,text,x,y,size,color='#154ca3'){
  c.save();c.textAlign='center';c.textBaseline='middle';
  c.font='900 '+size+'px "Comic Sans MS","Chalkboard SE",system-ui,sans-serif';
  c.lineJoin='round';c.lineWidth=size*.19;c.strokeStyle='#fffef4';c.strokeText(text,x,y);
  c.fillStyle=color;c.fillText(text,x,y);c.restore();
}
function actionReady(fraction){
  const button=$('controls').querySelector('.fire');
  if(!button)return;
  const pct=Math.ceil(100*clamp(fraction,0,1));
  if(+button.dataset.charge===pct)return;
  button.dataset.charge=pct;
  button.classList.toggle('charging',pct<100);
  button.style.setProperty('--charge',pct+'%');
}
function halo(c,x,y,r,t){
  oval(c,x,y,r,r,'#c7ffff42','#fff',9);
  oval(c,x,y,r,r,null,band(c,x-r,y-r,x+r,y+r),6);
  for(let i=0;i<5;i++){
    const a=t*2+TAU*i/5;sparkle(c,x+Math.cos(a)*r,y+Math.sin(a)*r,9,'white');
  }
}
function fireworks(a,x,y,count=15){
  for(let i=0;i<count;i++){
    const ang=Math.random()*TAU,speed=50+Math.random()*180;
    a.bits.push({x,y,vx:Math.cos(ang)*speed,vy:Math.sin(ang)*speed-85,
      life:.38+Math.random()*.42,color:hues[i%7],r:6+Math.random()*11});
  }
}
function tickBits(a,dt){
  for(const p of a.bits){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=380*dt}
  a.bits=a.bits.filter(p=>p.life>0);
}
function drawBits(c,a){
  c.save();
  for(const p of a.bits){c.globalAlpha=clamp(p.life*3,0,1);sparkle(c,p.x,p.y,p.r,p.color)}
  c.restore();
}
function livesUI(a){
  $('guard').hidden=true;
  $('hud').classList.remove('active');$('hud').setAttribute('aria-label',a.lives+' hartjes');
  hearts.forEach((el,i)=>{
    el.classList.toggle('lost',i===a.lives);
    el.classList.toggle('empty',i>=a.lives);
  });
}
function scoreUI(a){
  const level='Level '+a.level, score=a.points.toLocaleString('nl-NL');
  if($('level').textContent!==level)$('level').textContent=level;
  if($('points').textContent!==score)$('points').textContent=score;
}
function skyScene(c,w,h,t,theme,pan=0){
  const night=theme===2;
  if(night)scenery(c,art.stars,w,h);
  else{
    c.fillStyle=band(c,0,0,0,h,theme===0?['#46b8ff','#98e4ff','#fff8c6']:['#7b84f8','#ffb9cf','#ffe69b']);
    c.fillRect(0,0,w,h);
    if(theme===1)sprite(c,'sun',w*.78-pan*.06%w,h*.24,Math.min(w*.2,165));
  }
  if(theme===0){
    c.save();c.globalAlpha=.78;scenery(c,art.garden,w+130,h,0);c.restore();
    c.fillStyle=band(c,0,0,0,h,['#6fcaff22','#cbf4ff99','#ffffe116']);c.fillRect(0,0,w,h);
  }else if(night){
    sprite(c,'moon',w*.78-pan*.055,h*.27,Math.min(w*.25,158));
    for(let i=1;i<=35;i++)sparkle(c,(i*219.723)%w,i*79.274%h,3+2*Math.cos(i+t*2),'#fffac9');
  }
  if(!night)rainbow(c,w*.43-pan*.035,h*.8,w*.45,.45);
  for(let i=0;i<8;i++){
    const looping=(n,d)=>(n%d+d)%d;
    const x=looping(i*463+13*t-pan*(.14+i%3*.045),w+460)-230;
    puff(c,x,h*(.18+(i*3%7)*.105),160+i%4*58,night?.13:.43);
  }
}
function mapControls(){
  const duo=mode===1&&playerCount===2;
  const el=$('controls');el.replaceChildren();el.className='touch'+(mode?' arcade':'')+(duo?' duo':'');
  if(games[mode].buttons===false)return;
  function button(parent,key,icon,name,cls=''){
    const b=document.createElement('button');b.type='button';b.className='round '+cls;
    b.dataset.key=key;b.setAttribute('aria-label',name);
    b.innerHTML='<svg class="'+(cls==='right'?'flip':'')+'"><use href="#'+icon+'"/></svg>';
    parent.append(b);
  }
  for(let i=0;i<(duo?2:1);i++){
    const pack=document.createElement('div');pack.className='pack';
    const prefix=duo?'Speler '+(i+1)+' · ':'';
    if(duo){const n=document.createElement('b');n.textContent=i+1;pack.append(n)}
    button(pack,i+'L','left',prefix+'Links');
    button(pack,i+'R','left',prefix+'Rechts','right');
    if(mode){
      const [icon,action]={1:['shoot','Schiet'],2:['left','Spring'],3:['shield','Schild'],7:['brake','Rem'],13:['bolt','Sneller'],14:['left','Spring']}[mode];
      button(pack,i+'F',icon,prefix+action,mode===2||mode===14?'fire jump':'fire');
    }
    el.append(pack);
  }
}
