'use strict';
const Rescue=(()=>{
  // Each island starts after a gap, measured from the end of the last one.
  // The fourth entry marks a checkpoint, rain cloud, lift or springboard.
  const stages=[
    {name:'De bloementuin',path:[
      [0,570,0],[65,340,36],[88,420,0,'cloud'],[70,230,63],
      [86,425,105,'flag'],[76,316,52],[85,465,0,'cloud'],
      [95,243,65],[85,539,16]
    ]},
    {name:'De wolkentrap',path:[
      [0,436,0],[97,244,77],[83,300,150],[112,332,81,'cloud'],
      [85,220,35,'lift'],[88,370,93,'flag'],[106,233,165],
      [125,270,99,'lift'],[100,414,40,'cloud'],[107,220,112],[115,470,55]
    ]},
    {name:'De sterrenbrug',path:[
      [0,455,0],[120,230,77,'lift'],[110,385,132,'cloud'],
      [110,220,49],[128,232,95,'lift'],[99,369,158,'flag'],
      [138,380,70,'cloud'],[121,198,122],[117,189,72,'lift'],
      [118,292,154],[120,380,99,'cloud'],[124,530,48]
    ]},
    {name:'De springweide',path:[
      [0,480,0],[90,255,42],[86,310,4,'spring'],[255,440,64],
      [98,330,116,'cloud'],[110,345,55,'flag'],[100,223,105,'lift'],
      [112,326,23,'spring'],[280,388,76],[105,346,110,'cloud'],
      [103,222,72],[104,462,28]
    ]},
    {name:'Het snoepjesbos',path:[
      [0,440,0],[100,208,64,'lift'],[115,220,116],[112,205,69,'lift'],
      [120,379,17,'cloud'],[115,305,93,'flag'],[104,210,154,'lift'],
      [125,184,80],[98,310,30,'spring'],[268,416,90],
      [114,219,155],[125,350,68,'cloud'],[124,510,0]
    ]},
    {name:'Het kristalpaleis',path:[
      [0,504,0],[109,362,59,'cloud'],[122,201,125,'lift'],[124,320,53,'spring'],
      [275,411,109],[125,347,55,'flag'],[118,354,100,'cloud'],
      [110,220,147,'lift'],[126,227,71],[115,332,0,'spring'],
      [290,403,59],[125,315,120,'flag'],[122,224,69,'lift'],
      [112,343,34,'cloud'],[110,545,96]
    ]}
  ];
  let a;
  const speed=355,gravity=1630,jump=799;
  function ground(p){return p.base+(p.type==='lift'?Math.sin(a.clock*1.6+p.index)*27:0)}
  function reset(){
    const p=a.checkpoint;
    a.x=p.x+(p.index?88:120);a.y=ground(p);a.vx=0;a.vy=0;a.face=1;
    a.returning=0;a.spring=false;a.on=p;a.safe=1.5;a.buffer=0;a.grace=.13;a.held=a.clock>0;a.walk=0;
    a.cam=clamp(a.x-arcade.w*.33,0,Math.max(0,a.width-arcade.w));
  }
  function stage(){
    const level=stages[a.level-1];let edge=0;
    a.platforms=[];a.coins=[];a.mobs=[];a.bits=[];a.label=level.name;a.intro=1.65;
    for(const [gap,w,base,type] of level.path){
      const x=edge+gap,index=a.platforms.length;
      const p={x,w,base,type,index,lit:false};
      if(index){
        const prev=a.platforms.at(-1);
        // Golden arcs indicate where to take off and land.
        for(let i=0;i<3;i++){
          const f=i/2;
          a.coins.push({x:mix(edge-39,x+39,f),y:mix(prev.base,base,f)+79+(prev.type==='spring'?208:68)*Math.sin(f*Math.PI),taken:false});
        }
      }else for(let i=0;i<3;i++)a.coins.push({x:227+i*60,y:47,taken:false});
      if(type==='cloud')a.mobs.push({p,x:x+w*.55,v:58+11*a.level,dead:false});
      a.platforms.push(p);edge=x+w;
    }
    a.width=edge;a.goal=edge-182;a.checkpoint=a.platforms[0];a.transition=0;reset();
    scoreUI(a);livesUI(a);
  }
  function start(){
    fitArcade();
    a={level:1,clock:0,lives:5,points:0,stars:0,win:false,over:0,returning:0};
    stage();
  }
  function resize(){
    fitArcade();
    if(a)a.cam=clamp(a.x-arcade.w*.33,0,Math.max(0,a.width-arcade.w));
  }
  function hurt(){
    a.lives--;livesUI(a);Sound.fx('lost');fireworks(a,a.x,Math.max(35,a.y+40),23);
    if(a.lives===0)a.over=.87;
    else a.returning=.72;
  }
  function finish(){
    a.win=a.level===stages.length;
    a.transition=a.win?3.5:1.75;
    a.points+=a.win?500+a.lives*40:150;
    if(!a.win){a.lives=5;livesUI(a)}
    scoreUI(a);Sound.fx(a.win?'record':'bonus');
    fireworks(a,a.goal,a.on.base+87,65);
  }
  function update(dt,[input]){
    a.clock+=dt;tickBits(a,dt);
    if(a.over>0){if((a.over-=dt)<=0)go('end');return}
    if(a.transition>0){
      const prev=a.transition;
      a.transition-=dt;
      if(a.win&&Math.floor(prev*4)!==Math.floor(a.transition*4))
        fireworks(a,a.goal-220+Math.random()*320,120+Math.random()*200,16);
      if(a.transition<=0){
        if(a.win)go('end');
        else {a.level++;stage()}
      }
      return;
    }
    if(a.returning>0){if((a.returning-=dt)<=0)reset();return}
    a.intro=Math.max(0,a.intro-dt);a.safe=Math.max(0,a.safe-dt);
    const {fire,axis}=input;
    // A buffered tap just before landing and a late jump just off the edge both count.
    a.buffer=fire&&!a.held?.16:Math.max(0,a.buffer-dt);
    a.grace=a.on?.14:Math.max(0,a.grace-dt);
    // Holding jump helps young players repeat a jump at each take-off.
    if(a.on&&fire&&axis>0&&a.on!==a.platforms.at(-1)){
      const cloud=a.mobs.find(m=>m.p===a.on&&!m.dead);
      if(a.on.x+a.on.w-a.x<90||cloud&&cloud.x>a.x&&cloud.x-a.x<140)a.buffer=.12;
    }
    if(a.buffer&&a.grace){
      a.spring=a.on?.type==='spring';
      a.vy=a.spring?1040:jump;a.on=null;a.buffer=0;a.grace=0;
      Sound.fx(a.spring?'spring':'jump',chosen);
    }
    if(!a.spring&&!fire&&a.held&&a.vy>625)a.vy=625;
    a.held=fire;
    a.vx=mix(a.vx,axis*speed,1-Math.exp(-dt*(axis?18:24)));
    a.x=clamp(a.x+a.vx*dt,27,a.width-29);
    if(axis)a.face=axis;
    if(a.on)a.walk+=Math.abs(a.vx)*dt*.043;
    if(a.on?.type==='spring'&&a.vx>0&&a.x>a.on.x+a.on.w-68){
      a.spring=true;a.on=null;a.vy=1040;a.grace=0;Sound.fx('spring');
      fireworks(a,a.x,a.y+15);
    }
    const prev=a.y;
    if(a.on){
      const p=a.on;
      if(a.x<p.x-11||a.x>p.x+p.w+11)a.on=null;
      else a.y=ground(p);
    }
    if(!a.on){
      a.vy-=gravity*dt;a.y+=a.vy*dt;
      if(a.vy<=0)for(const p of a.platforms){
        const top=ground(p);
        if(prev>=top-1&&a.y<=top&&a.x>=p.x-11&&a.x<=p.x+p.w+11){
          a.y=top;a.vy=0;a.on=p;a.spring=false;Sound.fx('land',chosen);break;
        }
      }
    }
    if(a.y< -112){hurt();return}
    if(a.on?.type==='flag'&&!a.on.lit&&a.x>=a.on.x+32){
      a.checkpoint=a.on;a.on.lit=true;
      a.lives=Math.min(5,a.lives+1);livesUI(a);fireworks(a,a.on.x+86,a.y+108);Sound.fx('flag');
    }
    for(const s of a.coins){
      if(!s.taken&&Math.abs(s.x-a.x)<41&&s.y>a.y-15&&s.y<a.y+104){
        s.taken=true;a.stars++;a.points+=10;scoreUI(a);Sound.fx('star');fireworks(a,s.x,s.y,6);
      }
    }
    for(const m of a.mobs){
      if(m.dead)continue;
      m.x+=dt*m.v;
      if(m.x<m.p.x+60||m.x>m.p.x+m.p.w-60)m.v*=-1;
      const top=m.p.base+56;
      if(Math.abs(m.x-a.x)>49||a.y>top+4||a.y+68<m.p.base)continue;
      if(a.vy<0&&prev>=top-14){
        m.dead=true;a.vy=540;a.y=top;a.on=null;a.points+=50;
        scoreUI(a);fireworks(a,m.x,top,27);Sound.fx('squish');
      }else if(!a.safe){hurt();return}
    }
    const target=clamp(a.x-arcade.w*.33,0,Math.max(0,a.width-arcade.w));
    a.cam=mix(a.cam,target,1-Math.exp(-dt*9));
    if(a.on===a.platforms.at(-1)&&a.x>a.goal-72)finish();
  }
  function puffling(c,x,y,dir,t){
    c.save();c.translate(x,y);c.scale(dir,1);
    const g=band(c,0,-29,0,25,['#cbadff','#7157bf','#3e357d']);
    c.beginPath();c.moveTo(-26,20);
    c.bezierCurveTo(-51,16,-44,-12,-25,-11);
    c.bezierCurveTo(-24,-37,18,-41,22,-11);
    c.bezierCurveTo(47,-14,50,23,22,21);c.closePath();
    c.fillStyle=g;c.strokeStyle='#38275f';c.lineWidth=3;c.fill();c.stroke();
    for(const i of [-1,1]){
      const x=i*10+4;oval(c,x,-1,5,7,'white');oval(c,x+1,0,3,5,'#271755');
      oval(c,x+2,-2,1.5,1.5,'white');oval(c,x+i*8,7,4,2,'#ffb0bf');
      oval(c,i*15+Math.sin(t*7)*4,24,8,4,'#423068');
    }
    c.lineCap='round';c.lineWidth=2;c.beginPath();c.arc(4,13,4,Math.PI,TAU);c.stroke();
    c.restore();
  }
  function island(c,p,top,t,level=a.level){
    const {x,w}=p,soil=level%3===1,night=level%3===0;
    const depth=soil?280:night?76:49;
    c.save();c.translate(x,top);
    if(soil||night){
      c.beginPath();c.moveTo(6,16);c.lineTo(w-6,16);c.lineTo(w-21,depth-22);
      for(let i=1;i<=12;i++)c.lineTo(13+(w-34)*(1-i/12),depth-9+10*Math.sin(i*7+p.index));
      c.closePath();
      c.fillStyle=band(c,0,11,0,depth,soil?['#75432c','#d8813b','#7b4739']:['#a1a1fb','#5c51ac','#332f85']);
      c.strokeStyle=night?'#30276f':'#78392f';c.lineWidth=3;c.fill();c.stroke();
      for(let i=0;i<w/30;i++){
        const xx=23+((i*71)%(w-44)),yy=night?47+i*3%13:65+(i*31)%110;
        oval(c,xx,yy,5+i%6,4,i%2?'#ffffff4d':'#3e17523d');
      }
    }
    const count=Math.ceil(w/350);
    for(let i=0;i<count;i++)sprite(c,soil?'turf':'cloud',(i+.5)*w/count,soil?20:16,w/count+12,soil?60:48);
    if(p.type==='lift'){
      for(let i=0;i<5;i++)sparkle(c,(i+.5)*w/5,51+Math.sin(t*3+i)*8,9,hues[i]);
    }
    if(p.type==='spring'){
      for(let j=0;j<3;j++){
        const pad=w-100+26*j;
        c.lineCap=c.lineJoin='round';
        for(const [color,width] of [['#8b3618',20],['#ffac14',15],['#fff99c',7]]){
          c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(pad-9,15);
          c.lineTo(pad,4);c.lineTo(pad+9,15);c.stroke();
        }
      }
      sparkle(c,w-73,-22+Math.cos(t*6)*8,13);
    }
    if(p.type==='flag'){
      const color=p.lit?'#11bf87':'#ff5385';
      c.lineCap='round';c.strokeStyle='#faf9e6';c.lineWidth=9;c.beginPath();c.moveTo(80,0);c.lineTo(80,-129);c.stroke();
      c.fillStyle=color;c.strokeStyle='white';c.lineWidth=3;c.beginPath();c.moveTo(80,-119);
      c.lineTo(146,-100+6*Math.sin(t*4));c.lineTo(80,-74);c.closePath();c.fill();c.stroke();
      star(c,80,-131,30);if(p.lit)label(c,'Startpunt!',84,-170,22,'#137155');
    }
    c.restore();
  }
  function portal(c,x,y,t,final=a.level===stages.length){
    if(final){
      const k=a.win?smooth((3.5-a.transition)/1.5):0;
      if(a.win)rainbow(c,x-85,y,309,k);
      c.save();c.translate(x-20*k,y-83-63*k+5*Math.sin(3*t));
      if(!a.win){
        oval(c,0,0,105,98,'#a4eaff66','#fff',7);
        oval(c,0,0,105,98,null,band(c,-80,-70,80,70),4);
        for(let i=0;i<8;i++)sparkle(c,Math.cos(t+i*TAU/8)*103,Math.sin(t+i*TAU/8)*96,11,'#fffa75');
      }
      sprite(c,'unicorn',0,0,173+65*k);c.restore();
    }else{
      const g=c.createRadialGradient(x,y-70,3,x,y-70,100);
      g.addColorStop(0,'#fff');g.addColorStop(.8,'#ccffffac');g.addColorStop(1,'#b0a7ff00');
      oval(c,x,y-71,97,96,g);
      c.save();c.translate(x,y);c.scale(1,1.81);rainbow(c,0,0,116);c.restore();
      star(c,x,y-75+6*Math.cos(3*t),66,t*.4);
      for(let i=0;i<8;i++)sparkle(c,x+75*Math.sin(t+i*6.2),y-(i*29+30*t)%148,9,'white');
    }
  }
  function enchanted(c,w,h,base,cam,t){
    c.save();
    // Parallax props sit behind the playable islands.
    for(let i=0;i<Math.ceil(w/185)+2;i++){
      const n=i+Math.floor(cam*.32/185);
      const x=n*185-cam*.32, y=base-124-85*Math.cos(n*5);
      decoration(c,a.level,n,x,y,base,h);
    }
    c.fillStyle=['#e3ffac54','#ffdcf372','#38257866'][a.level-4];c.fillRect(0,0,w,h);
    for(let i=0;i<22;i++)sparkle(c,(i*183.9+t*16)%(w+20),base-(t*32+i*111)%base,5+3*Math.sin(t+i),'#fff4bf');
    c.restore();
  }
  function decoration(c,level,n,x,y,base,h){
      const color=hues[n%7];
      if(level===4){
        c.strokeStyle='#529524';c.lineWidth=12;
        c.beginPath();c.moveTo(x,base+50);c.quadraticCurveTo(x+42,y+75,x,y);c.stroke();
        for(let j=0;j<7;j++)oval(c,x+35*Math.cos(j*TAU/7),y+35*Math.sin(j*TAU/7),24,24,color,'#fff9',3);
        oval(c,x,y,27,27,'#ffdb25','#fffbe1',5);
      }else if(level===5){
        c.lineWidth=14;c.strokeStyle='#fffbea';c.beginPath();c.moveTo(x,y);c.lineTo(x,h);c.stroke();
        oval(c,x,y,64,64,color,'white',5);c.lineWidth=10;c.beginPath();
        for(let k=0;k<200;k++)c.lineTo(x+k*.282*Math.cos(k*.095),y+k*.282*Math.sin(k*.095));
        c.stroke();
      }else{
        const top=y-47-103*(n%3===0);
        c.fillStyle=band(c,x-71,0,x+71,0,['#54359d','#978fff','#4f56b6']);
        c.fillRect(x-71,top,142,h);
        c.beginPath();c.moveTo(x-87,top);c.lineTo(x,top-121);c.lineTo(x+87,top);
        c.fillStyle=band(c,x-66,0,x+63,0,['#a848c4','#ff9ef6','#7535a4']);c.fill();
        star(c,x,top-121,34);
        for(let j=-1;j<2;j++)oval(c,x+j*38,top+55,10,26,'#ffe28a','#6654b4',5);
      }
  }
  function draw(){
    const c=ctx,{w,h,floor}=arcade,t=a.clock,base=floor,cam=a.cam;
    skyScene(c,w,h,t,(a.level-1)%3,cam);
    if(a.level>3)enchanted(c,w,h,base,cam,t);
    if(a.level%3===2)for(let i=0;i<7;i++)puff(c,((i*567-cam*.31+4100)%(w+600))-240,base+35+64*Math.sin(i),500,.5);
    c.save();c.translate(-cam,0);
    for(const p of a.platforms){
      if(p.x+p.w<cam-15||p.x>cam+w+15)continue;
      island(c,p,base-ground(p),t);
    }
    portal(c,a.goal,base-a.platforms.at(-1).base,t);
    for(const s of a.coins){
      if(!s.taken&&s.x>cam-25&&s.x<cam+w+25)star(c,s.x,base-s.y+4*Math.sin(s.x+t*3),36,.18*Math.sin(t*4+s.x));
    }
    for(const m of a.mobs){
      if(!m.dead&&m.x>cam-50&&m.x<cam+w+50)puffling(c,m.x,base-m.p.base-30-3*Math.sin(t*4),Math.sign(m.v),t);
    }
    if(a.returning<=0&&a.over<=0){
      const feet=base-a.y;
      if(a.on)oval(c,a.x,feet,33,5,'#19276355');
      if(a.safe>0&&a.lives<5)halo(c,a.x,feet-43,53,t);
      const heroX=a.win?mix(a.x,a.goal-173,smooth((3.5-a.transition)/1.5)):a.x;
      actor(c,chosen,heroX,feet-2,90,a.face,t,Math.abs(a.vx)>25?a.walk:0,
        a.transition?'cheer':a.on?'ground':'jump',a.vy);
    }
    // Particle positions are stored as height above the path.
    c.save();c.translate(0,base);c.scale(1,-1);drawBits(c,a);c.restore();
    c.restore();
    if(a.intro>0||a.transition>0){
      const text=a.transition>0?(a.win?'Eenhoorn gered!':'Door de regenboog!'):a.label;
      label(c,text,w*.5,base*.38,Math.min(w*.071,58),'#db226c');
    }
    if(a.returning>0)label(c,'Nog een keer!',w*.5,base*.41,45);
  }
  function preview(c,t){
    const cycle=t*.65%1;
    rainbow(c,208,433,264,.7);
    sprite(c,'turf',201,464,394,70);sprite(c,'unicorn',303,146,175);
    puffling(c,189,414,-1,t);
    star(c,119,215,48,.25*Math.sin(t*4));
    actor(c,chosen,56+283*cycle,444-193*4*cycle*(1-cycle),129,1,t,0,'jump',740-1480*cycle);
  }
  return {start,resize,update,draw,preview,puffling,island,portal,decoration,result:()=>({win:a.win,points:a.points,stars:a.stars,detail:'Level '+a.level})};
})();
