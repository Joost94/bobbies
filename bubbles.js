'use strict';
const Bubbles=(()=>{
  let a;
  const bubbleSpeed=.70; // Slow both axes together to preserve the height of every bounce.
  const powers=['Dubbelstraal','Regenboogschild','Trage bellen'];
  const radii=[19,31,48,69];
  const colors=['#ff388c','#04bcfa','#8e59ff','#05cfa9','#ff8527'];
  function orb(c,x,y,r,index){
    const col=colors[index%colors.length];c.save();c.translate(x,y);
    const g=c.createRadialGradient(-r*.22,-r*.32,1,0,0,r);
    for(const [k,v] of [[0,'#ffffff8a'],[.47,col+'60'],[.78,col+'cb'],[.91,col],[1,'#ffecff']])g.addColorStop(k,v);
    oval(c,0,0,r,r,g,'#333680b0',3);oval(c,0,0,r*.95,r*.95,null,'#fff',2);
    c.lineCap='round';
    for(const [rad,from,to,w,color] of [[.76,3.8,4.58,.13,'#fff'],[.82,.31,1.92,.1,'#fffdb9'],[.68,.74,1.6,.06,'#fff8']]){
      c.beginPath();c.arc(0,0,r*rad,from,to);c.lineWidth=w*r;c.strokeStyle=color;c.stroke();
    }
    sparkle(c,r*.45,-r*.47,r*.21,'white');c.restore();
  }
  function gem(c,x,y,i,size=1){
    c.save();c.translate(x,y);c.scale(size,size);
    c.shadowBlur=10;c.shadowColor='#ffec66';
    oval(c,0,0,27,27,'#fefaff','#743591',2);c.shadowBlur=0;
    oval(c,0,0,22,22,'#433695',band(c,-22,-12,22,12),6);
    if(i===0){star(c,-7,4,16);star(c,7,-4,16)}
    else if(i===1){
      c.fillStyle='#78dfff';c.strokeStyle='white';c.lineWidth=2;
      c.beginPath();c.moveTo(0,-12);c.lineTo(12,-7);c.quadraticCurveTo(13,8,0,14);c.quadraticCurveTo(-13,8,-12,-7);c.closePath();c.fill();c.stroke();
    }else{
      oval(c,0,0,12,12,null,'white',3);c.beginPath();c.moveTo(0,-8);c.lineTo(0,0);c.lineTo(6,3);c.stroke();
    }
    c.restore();
  }
  function ray(c,x,y,base){
    c.lineCap='round';c.beginPath();c.moveTo(x,base);c.lineTo(x,y);
    c.strokeStyle='#fff';c.lineWidth=13;c.stroke();c.lineWidth=10;c.strokeStyle=band(c,x-5,y,x+5,y);c.stroke();
    star(c,x,y,29);
  }
  function preview(c,t){
    const duo=playerCount===2;
    sprite(c,'turf',200,483,392);
    const x=duo?118:190;
    const frac=(t*1.1)%1;
    ray(c,x,409-frac*242,417);orb(c,x,129+Math.cos(t*2)*23,67,0);orb(c,316,231+Math.sin(t*3)*42,41,1);
    actor(c,chosen,x,461,140,1,t,0,frac<.65?'cast':'ground',.28*(1-frac));
    if(duo)actor(c,second,286,461,140,-1,t,t*12,'ground');
    for(let i=0;i<3;i++)gem(c,75+65*i,282+Math.sin(t*2+i)*6,i,.94);
  }
  function add(x,y,tier,dir,vy){
    const r=radii[tier],speed=(131+26*(3-tier)+Math.min(89,a.level*3.4))*Math.min(1,arcade.w/970);
    a.balls.push({x:clamp(x,r,arcade.w-r),y,r,tier,vx:dir*speed,vy,color:(tier+a.level)%colors.length});
  }
  function wave(){
    const n=a.level,w=arcade.w,h=arcade.floor;
    a.balls=[];a.shots=[];a.drops=[];a.clear=0;a.intro=1.18;a.safe=2;a.popped=0;
    a.theme=Math.floor((n-1)/3)%3;
    a.players.forEach((p,i)=>{p.x=w*(a.players.length===1?.5:i?.72:.28);p.cast=0;p.walk=0;p.moving=false});
    const count=Math.min(4,1+Math.floor(n/3)),base=n<=1?1:n<=4?2:3;
    // The total number of fragments is bounded. Positions, timing and colours vary forever.
    for(let i=0;i<count;i++){
      const tier=Math.max(0,base-(i===0?0:1+(i+n)%2));
      const x=w*(count===1?(n%2?.28:.72):(i+.5)/count);
      add(x,h*(.31+.12*Math.sin(n*2+i*4)**2),tier,(i+n)%2?1:-1,-40-i*40);
    }
    livesUI(a);scoreUI(a);
  }
  function start(){
    fitArcade();
    a={level:1,clock:0,lives:5,points:0,stars:0,bits:[],boost:[0,0,0],over:0,
       players:[chosen,second].slice(0,playerCount).map((id,i)=>({id,face:i?-1:1,walk:0}))};
    wave();
  }
  function resize(){
    const w=arcade.w,h=arcade.floor;fitArcade();
    if(!a)return;
    for(const v of [...a.players,...a.drops,...a.shots,...a.balls]){
      v.x*=arcade.w/w;
      if(v.y!==undefined)v.y*=arcade.floor/h;
      if(v.vx)v.vx*=Math.min(1,arcade.w/970)/Math.min(1,w/970);
    }
  }
  function pop(b){
    a.balls.splice(a.balls.indexOf(b),1);
    fireworks(a,b.x,b.y);a.stars++;a.popped++;a.points+=10*(b.tier+1);Sound.fx('pop',b.tier);
    if(b.tier>0){
      for(const sign of [-1,1])add(b.x+sign*b.r*.38,b.y,b.tier-1,sign,-360-b.tier*52);
    }
    if(a.popped===1||a.popped%5===0){
      a.drops.push({x:b.x,y:b.y,kind:(a.level-1+Math.floor(a.popped/5))%3,life:8});
    }
    if(!a.balls.length){
      a.clear=1.8;a.points+=a.level*25;
      if(a.level%3===0){a.lives=Math.min(5,a.lives+1);livesUI(a)}
      Sound.fx('bonus');fireworks(a,arcade.w/2,arcade.floor/2,50);
    }
    scoreUI(a);
  }
  function update(dt,inputs){
    const w=arcade.w,h=arcade.floor;
    a.clock+=dt;tickBits(a,dt);
    if(a.over>0){if((a.over-=dt)<=0)go('end');return}
    if(a.clear>0){if((a.clear-=dt)<=0){a.level++;wave()}return}
    a.intro=Math.max(0,a.intro-dt);a.safe=Math.max(0,a.safe-dt);
    for(let i=0;i<3;i++)a.boost[i]=Math.max(0,a.boost[i]-dt);
    a.players.forEach((p,i)=>{
      const {axis,fire}=inputs[i];p.cast=Math.max(0,p.cast-dt);p.moving=!!axis;
      if(axis){p.face=axis;p.walk+=dt*14}
      p.x=clamp(p.x+axis*dt*Math.min(417,w*.49),33,w-33);
      // One shot at a time. The next one leaves when the last has popped a bubble or left the screen.
      if(fire&&!p.cast&&!a.shots.some(s=>s.i===i)){
        p.cast=.28;
        for(const offset of a.boost[0]?[-32,32]:[0])a.shots.push({x:clamp(p.x+offset,9,w-9),y:h-45,i});
        Sound.fx('beam',p.id);
      }
    });
    if(a.intro<.5)for(const b of a.balls){
      const step=dt*bubbleSpeed*(a.boost[2]?.48:1);
      b.x+=b.vx*step;b.vy+=890*step;b.y+=b.vy*step;
      if(b.x<b.r||b.x>w-b.r){b.x=clamp(b.x,b.r,w-b.r);b.vx*=-1}
      if(b.y>h-b.r){
        b.y=h-b.r;Sound.fx('boing',b.tier);
        const height=Math.min(h-b.r*2-74,(.34+.115*b.tier)*h);
        b.vy=-Math.sqrt(1780*Math.max(88,height));
      }
      if(b.y<b.r+67){b.y=b.r+67;b.vy=Math.abs(b.vy)}
    }
    for(const s of a.shots){
      s.y-=1040*dt;
      const hit=a.balls.filter(b=>Math.hypot(s.x-b.x,Math.max(0,s.y-b.y))<b.r+6)
        .sort((b,c)=>c.y-b.y)[0];
      if(hit){pop(hit);s.gone=true}
    }
    a.shots=a.shots.filter(s=>!s.gone&&s.y>0);
    for(const d of a.drops){
      d.y=Math.min(h-32,d.y+192*dt);d.life-=dt;
      if(d.y>h-108&&a.players.some(p=>Math.abs(p.x-d.x)<54)){
        d.life=0;a.boost[d.kind]=9;a.points+=25;
        fireworks(a,d.x,d.y,29);Sound.fx('bonus');scoreUI(a);
      }
    }
    a.drops=a.drops.filter(d=>d.life>0);
    if(a.safe>0||a.boost[1]>0)return;
    for(const p of a.players){
      const hit=a.balls.some(b=>Math.hypot(Math.max(0,Math.abs(b.x-p.x)-17),Math.max(0,h-(p.id===2?47:66)-b.y))<b.r);
      if(!hit)continue;
      a.lives--;a.safe=2.1;fireworks(a,p.x,h-32);livesUI(a);Sound.fx('lost');
      if(!a.lives)a.over=.72;
      break;
    }
  }
  function draw(){
    const c=ctx,{w,h,floor:y}=arcade,t=a.clock;
    skyScene(c,w,h,t,a.theme);
    c.fillStyle=band(c,0,y,0,h,a.theme===0?['#8bd13c','#407d60']:['#70c6fe','#2554ab']);c.fillRect(0,y,w,h-y);
    for(let i=0;i<w+40;i+=364)sprite(c,a.theme===0?'turf':'cloud',i+182,y+27,396,72);
    for(let i=0;i<20;i++)sparkle(c,(i*131.5)%w,y+40+(i*137)%(h-y-39),5+3*Math.sin(t+i),'#ffffc3aa');
    for(const s of a.shots)ray(c,s.x,s.y,y-32);
    for(const d of a.drops)gem(c,d.x,d.y+Math.sin(t*6)*4,d.kind);
    for(const b of a.balls)orb(c,b.x,b.y,b.r,b.color);
    a.players.forEach((p,i)=>{
      oval(c,p.x,y,36,6,'#26447955');
      if(a.boost[1]>0||a.safe>0)halo(c,p.x,y-41,50,t);
      c.save();if(a.safe>0&&a.intro<=0&&Math.cos(22*t)<0)c.globalAlpha=.57;
      actor(c,p.id,p.x,y-3,85,p.face,t,p.moving?p.walk:0,p.cast?'cast':'ground',p.cast);c.restore();
      if(a.players.length>1)label(c,i+1,p.x,y-105,23,i?'#095ecf':'#dc207b');
    });
    drawBits(c,a);
    let offset=0;
    a.boost.forEach((v,i)=>{
      if(v>0){const x=w*.5,py=(w<h?185:110)+offset;gem(c,x-123,py,i,.68);label(c,powers[i]+' '+Math.ceil(v)+'s',x+11,py,22);offset+=43}
    });
    if(a.intro>0||a.clear>0)label(c,a.clear>0?'Alle bellen weg!':'Level '+a.level,w/2,y*.54,Math.min(w*.078,62),'#e32c73');
  }
  return {start,resize,update,draw,preview,orb,gem,ray,result:()=>({points:a.points,stars:a.stars,detail:'Level '+a.level})};
})();
