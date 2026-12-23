'use strict';
const Race=(()=>{
  let a;
  const courses=['Bloemenbocht','Zonsondergang','Sterrennacht'];
  const lengths=[485,580,680],delay=4.4;
  const time=s=>s.toFixed(2).replace('.',',')+' s';
  const airborne=()=>Math.sin(Math.PI*a.air);
  function stripe(c,p,q,lo,hi,color){
    c.fillStyle=color;c.beginPath();c.moveTo(p.x+p.r*lo,p.y-.7);
    c.lineTo(p.x+p.r*hi,p.y-.7);c.lineTo(q.x+q.r*hi,q.y+.7);
    c.lineTo(q.x+q.r*lo,q.y+.7);c.closePath();c.fill();
  }
  function car(c,x,y,k,id,t,steer=0,turbo=0,front=false){
    c.save();c.translate(x,y);c.scale(k,k);c.rotate(steer*.056);
    const color=paints[id],ink='#202447';
    for(const i of [-1,1]){
      c.save();c.translate(i*67,-27);
      panel(c,-20,-25,40,52,10,band(c,-18,0,20,0,['#192344','#4f5372','#151d3d']),ink,4);
      for(let j=0;j<4;j++)panel(c,-17,((t*160+j*11)%44)-22,34,4,2,'#0f123b77',null);
      c.restore();
    }
    panel(c,-66,-63,132,52,16,color,ink,4);
    if(front){
      pilot(c,1,id,0,-94,124,t,steer);
    }else{
      // Rear chase camera. The helmet and trailing hair or ears bank into turns.
      c.save();c.translate(steer*6,-75);c.rotate(steer*[.15,.22,.28][id]);
      oval(c,0,0,41,38,band(c,-27,-34,27,42,['#fff',color,color,'#6a2452']),ink,4);
      panel(c,-7,-37,14,66,6,'#fff6dc',null);
      panel(c,-39,-9,78,13,6,'#31385d',ink,2);
      panel(c,-11,-10,22,15,4,'#ffb32f',ink,2);
      if(id===0){
        c.rotate(Math.sin(t*11)*.19-steer*.24);
        shape(c,'M-21 7 Q-36 37 -17 47 Q-21 40 -17 34 Q3 58 26 41 Q20 38 18 7Z','#ffbf58','#803a2d');
        panel(c,-10,4,20,8,4,'#ff638a',ink,2);
      }else if(id===2)for(let i of [-1,1]){
        c.save();c.scale(i,1);c.rotate(.14*Math.sin(t*13));
        shape(c,'M28 -9 Q64 -17 68 23 Q46 35 33 12Z','#37262e',ink);c.restore();
      }else for(let i of [-1,1])oval(c,i*32,7,10,13,'#6d3924',ink,2);
      c.restore();
    }
    panel(c,-60,-47,120,33,12,band(c,0,-50,0,-18,['white',color,color]),ink,4);
    panel(c,-69,-19,138,13,5,'#546080',ink);
    for(let i of [-1,1]){
      panel(c,i*42-11,-38,22,13,6,front?'#fffd97':'#ff343f',ink);
      oval(c,i*42,-34,7,2.4,'#fff4c4');
      if(!front){
        if(turbo)oval(c,i*27,9,10,22+5*Math.sin(t*41),'#5ef6ffad','#fff99a',2);
        oval(c,i*27,-10,11,8,turbo?'#fff':'#201642','#acbdda',3);
      }
    }
    star(c,0,-34,33);c.restore();
  }
  function gate(c,x,y,r,end){
    c.save();c.translate(x,y);c.scale(r/200,r/200);
    for(let i of [-1,1])panel(c,i*206-10,-186,20,188,4,'#35489a');
    panel(c,-226,-215,452,61,8,end?'#122757':'#1481dd','#fff',6);
    if(end){
      for(let i=0;i<22;i++)for(let j=0;j<3;j++){
        if((i+j)%2)continue;
        c.fillStyle='#fff';c.fillRect(i*20-220,-211+18*j,20,18);
      }
    }else for(let j=-1;j<2;j++)star(c,121*j,-185,47);
    c.restore();
  }
  function pad(c,x,y,r,ramp){
    c.save();c.translate(x,y);c.scale(r/200,r/200);
    shape(c,'M-56 0 L-42 -54 H42 L56 0Z',ramp?'#f65a21':'#03bcbe','#fff',3);
    for(let i=0;i<2;i++){
      shape(c,'M-36 -6 L0 -24 L36 -6 L23 -6 L0 -15 L-23 -6Z','#fff97b',null);
      c.translate(0,-22);
    }
    c.restore();
  }
  function arrow(c,x,y,sign){
    c.save();c.translate(x,y);c.scale(sign,1);
    shape(c,'M-31 -9 L0 -9 L0 -24 L32 0 L0 24 L0 9 L-31 9Z','#ffb22e','white',5);c.restore();
  }
  function horizon(c,w,h,t,n){
    if(n===2)scenery(c,art.stars,w,h);
    else{
      c.fillStyle=band(c,0,0,0,h*.36,n?['#957ff7','#ffb691','#fff3b7']:['#1f9afb','#71dfff','#fff5c3']);
      c.fillRect(0,0,w,h);
    }
    sprite(c,n===2?'moon':'sun',w*.76,h*.17,Math.min(w*.17,h*.17));
    for(let i=0;i<6;i++)puff(c,((i*437+13*t)%(w+360))-175,h*(.12+i%4*.046),190+30*(i%3),n===2?.18:.7);
    if(!n)rainbow(c,w*.35,h*.39,h*.33,.78);
    for(let i=0;i<10;i++){
      const x=w*(i-1)/7;
      oval(c,x,h*.39,w*.17,h*(.075+.085*Math.sin(i*17)**2),['#87d484','#e59295','#443ba6'][n]);
    }
  }
  function layout(c,w,h,s,n,t,demo=false){
    const r=Math.min(w*.41,h*.55),top=h*.324,ground=demo?h*.85:Math.min(h*.83,arcade.floor+.025*h);
    horizon(c,w,h,t,n);
    const field=[['#87d94b','#9be355'],['#ffb554','#ffca55'],['#7260bf','#6653b5']][n];
    c.fillStyle=field[0];c.fillRect(0,top,w,h-top);
    const curve=bend(s,n),offset=demo?0:a.x;
    // Project strips of road into a chase camera, with a damped view into turns.
    function at(z){
      const f=18/(18+z);
      const turn=bend(s+z*.31,n)*Math.max(0,z)**2*.00084;
      return {x:w*.5+r*f*(turn-offset*.6),y:top+(ground-top)*f,r:r*f};
    }
    let p=at(157);
    const items=[],segments=[];
    for(let z=156;z>=-12;z--){
      const q=at(z),i=Math.floor(s+z),b=Math.floor(i/5)%2;
      if(p.y>h+3)break;
      segments.push({p,q,i,b,z});
      c.fillStyle=field[+!!b];c.fillRect(0,p.y-.7,w,q.y-p.y+1.4);
      p=q;
    }
    for(const {p,q,i,b,z} of segments){
      stripe(c,p,q,-1.09,1.09,b?'#ff4855':'#fffbe6');
      stripe(c,p,q,-1,1,b?'#555f7b':'#58627f');
      if(b)for(let j of [-.333,.333])stripe(c,p,q,j-.014,j+.014,'#e1e9fa');
      for(const j of [-.958,.958])stripe(c,p,q,j-.011,j+.011,'#fffde4');
      if(z>=0&&i%14===0)items.push({type:'tree',z:i-s,side:i%28?-1:1,landmark:i%70===0});
    }
    if(!demo){
      for(const it of a.objects){
        const z=it.s-s;
        if(!it.taken&&z>=0&&z<=156)items.push({...it,z});
      }
    }else items.push({type:'star',z:19,x:-.38},{type:'ramp',z:30,x:.36},{type:'finish',z:92});
    items.sort((l,r)=>r.z-l.z);
    for(const it of items){
      const {x,y,r:b}=at(it.z),u=x+(it.x||0)*b;
      if(it.type==='tree'){
        const tx=x+it.side*b*(it.landmark?2.12:1.75);
        oval(c,tx,y,b*.43,b*.063,'#18184838');
        roadside(c,tx,y,b*(it.landmark?1.87:1.04),n,it.landmark);
      }
      else if(it.type==='finish'||it.type==='gate')gate(c,x,y,b,it.type==='finish');
      else if(it.type==='star')star(c,u,y-b*.23,b*.32,Math.sin(t*5)*.24);
      else pad(c,u,y,b,it.type==='ramp');
    }
    const cx=w*.5+(demo?Math.sin(t*2)*.24:offset*.4)*r,k=Math.min(1.38,r/218);
    const jump=demo?0:airborne();
    oval(c,cx,ground,79*k,15*k,'#16194479');
    car(c,cx,ground-jump*Math.min(142,h*.19),k,chosen,t,demo?Math.cos(t*2):a.steer,demo||a.boost);
    if(!demo){
      const d=Math.min(w*.086,h*.083);
      c.save();panel(c,d*.26,d*.18,d*2.52,d*1.92,d*.51,'#8ce9ff','white',5);c.clip();
      pilot(c,1,chosen,d*1.5,d*1.28,1.98*d,t,a.steer,jump);c.restore();
      if(Math.abs(curve)>.52){
        const sign=Math.sign(curve);
        arrow(c,w*.5+sign*.31*w,h*.256,sign);
      }
      const bar=Math.min(w*.49,h*.61),barY=w<h?ground+31:h*.94;
      panel(c,(w-bar)/2,barY,bar,13,6,'#23345d','white',2);
      panel(c,(w-bar)/2,barY,Math.max(10,bar*s/lengths[n]),13,6,'#ffe340',null);
      star(c,(w-bar)/2+bar*s/lengths[n],barY+6,30);
    }
  }
  function bend(s,n){
    return (.65+n*.14)*Math.sin(s/(31-n*3))+.29*Math.sin(s/(15+n)+n*2);
  }
  function stage(){
    const n=a.level-1,len=lengths[n];
    Object.assign(a,{s:0,x:0,speed:0,steer:0,air:0,charge:0,boost:0,clear:0,wait:2.5,objects:[],bits:[],rough:false});
    for(let i=0,s=35;s<len-14;i++,s+=22){
      const type=i%7===4?'ramp':i%7===2?'pad':'star';
      a.objects.push({s,x:.54*Math.sin(i*.72+n),type});
    }
    for(const f of [.33,.67])a.objects.push({s:Math.round(len*f),type:'gate'});
    a.objects.push({s:len,type:'finish'});
    $('level').textContent='Baan '+a.level+' / 3';$('points').textContent=time(a.time);
    actionReady(1);Sound.fx('tick');
  }
  function start(){
    fitArcade();a={level:1,clock:0,time:0,stars:0,points:0,clear:0};stage();
  }
  function update(dt,[input]){
    a.clock+=dt;tickBits(a,dt);
    if(a.clear>0){
      if((a.clear-=dt)<=0){if(a.level===3)go('end');else{a.level++;stage()}}
      return;
    }
    if(a.wait>0){
      const prev=Math.ceil(a.wait);a.wait-=dt;
      if(a.wait<=0)Sound.fx('go');else if(Math.ceil(a.wait)!==prev)Sound.fx('tick');
      return;
    }
    a.time+=dt;
    const wasAir=a.air;
    for(const k of ['charge','boost','air'])a[k]=Math.max(0,a[k]-dt);
    if(wasAir&&!a.air)Sound.fx('land');
    if(input.fire&&!a.charge){a.boost=1.48;a.charge=delay;Sound.fx('boost')}
    const n=a.level-1,off=Math.abs(a.x)>.85&&!a.air;
    if(off&&!a.rough)Sound.fx('brake');
    a.rough=off;
    const maxSpeed=off?13:a.boost?49:29+n*2;
    a.speed=mix(a.speed,maxSpeed,1-Math.exp(-dt*2.8));
    a.steer=mix(a.steer,input.axis,1-Math.exp(-dt*11));
    const drift=bend(a.s,n)*a.speed*.023;
    a.x=clamp(a.x+(a.steer*1.87-drift-(off?a.x*.83:0))*dt,-1.02,1.02);
    a.s=Math.min(lengths[n],a.s+a.speed*dt);
    for(const it of a.objects){
      if(it.taken||it.s>a.s)continue;
      it.taken=true;
      if(it.type==='gate'){Sound.fx('gate');a.points+=100;continue}
      if(it.type==='finish'||Math.abs(a.x-it.x)>(it.type==='star'?.34:.45))continue;
      if(it.type==='star'){a.stars++;a.points+=20;Sound.fx('star')}
      if(it.type==='pad'){a.boost=1.7;a.charge=0;a.points+=40;Sound.fx('boost')}
      if(it.type==='ramp'){a.air=1;a.points+=60;Sound.fx('spring')}
      fireworks(a,arcade.w*.5,arcade.floor-65,13);
    }
    actionReady(1-a.charge/delay);
    $('points').textContent=time(a.time);
    if(a.s>=lengths[n]){
      if(a.level===3)try{
        const key='sterrensprint-best-time',old=Number(localStorage.getItem(key));
        if(!old||a.time<old)localStorage.setItem(key,a.time);
      }catch{}
      a.clear=1.85;Sound.fx('flag');fireworks(a,arcade.w/2,arcade.h*.42,58);
    }
  }
  function draw(){
    const {w,h}=arcade;
    if(screenName==='run')Sound.motor(a.wait>0||a.clear>0?0:a.speed/50);
    layout(ctx,w,h,a.s,a.level-1,a.clock);
    drawBits(ctx,a);
    if(a.wait>0||a.clear>0){
      label(ctx,a.clear?'Finish!':courses[a.level-1],w*.5,h*.4,Math.min(w*.071,58),'#d92261');
      if(a.wait>0)label(ctx,Math.ceil(a.wait),w*.5,h*.51,71);
    }
  }
  function tile(c){
    horizon(c,500,452,1,0);c.fillStyle='#82d532';c.fillRect(0,145,500,307);
    shape(c,'M213 145 H287 L590 452 H-90Z','#55658a','#fff',12);
    roadside(c,51,217,136,0);roadside(c,458,214,129,0);
    gate(c,250,195,139,true);oval(c,250,395,179,34,'#1c284caa');
    car(c,250,397,1.95,0,.4,-.78,0,true);star(c,65,194,71);star(c,419,137,63);
  }
  function guide(touch){
    let best;
    try{best=Number(localStorage.getItem('sterrensprint-best-time'))}catch{}
    return ['Race over drie banen. Je geeft vanzelf gas!'+(best>0?' Beste tijd '+time(best):''),
      touch?'Stuur met de pijltjes. Tik op de bliksem voor turbo.':'Stuur met ← en →. Druk op spatie voor turbo.',
      'Spring op oranje schansen. Groene pijlen geven extra vaart. Blijf op de weg voor een snelle tijd!'];
  }
  return {start,resize:fitArcade,update,draw,guide,tile,car,gate,pad,arrow,preview:(c,t)=>layout(c,400,540,12*t,0,t,true),
    prize:c=>car(c,190,281,1.73,chosen,1,0,0,true),
    result:()=>({win:true,stars:a.stars,detail:time(a.time),points:a.points+Math.max(0,Math.round((150-a.time)*55))})};
})();
