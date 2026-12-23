'use strict';
const Space=(()=>{
  let a;
  const pets=['rabbit','squirrel','unicorn'];
  const shieldDelay=5;
  const hazards=['rock','satellite','comet','storm'];
  function ship(c,x,y,k,id,t,turn=0,joy=0){
    c.save();c.translate(x,y);c.rotate(turn*.28);c.scale(k,k);
    const paint=paints[id],rim='#262353',heat=23+7*Math.sin(t*35);
    const glow=c.createRadialGradient(0,51,2,0,54,49);
    glow.addColorStop(0,'#ffec54');glow.addColorStop(1,'#ff651000');
    oval(c,0,54,48,48,glow);
    shape(c,'M-15 39 Q-26 60 0 '+(53+heat)+' Q26 60 15 39 Z','#ff7806','#ffce21');
    oval(c,0,50,8,heat*.64,'#fffebe');
    for(let i of [-1,1]){
      c.save();c.scale(i,1);
      shape(c,'M22 -3 Q55 8 53 53 L26 34 Z',paint,rim);
      shape(c,'M36 17 L44 25 L47 36 L39 30Z','#fffbe7',null);
      c.restore();
    }
    panel(c,-21,31,42,15,4,'#676ba5',rim);
    shape(c,'M-23 36 Q-54 -23 0 -71 Q54 -23 23 36Z',band(c,-36,0,36,0,['#97b6ff','#fff','#fffbe4','#9a9cdc']),rim);
    shape(c,'M-21 -45 Q-12 -62 0 -71 Q12 -62 21 -45 Q0 -53 -21 -45Z',paint,rim);
    oval(c,0,-6,32,32,'#ffcd48',rim,3);
    oval(c,0,-6,27.5,27.5,'#71dcff',rim,2);c.save();c.clip();
    pilot(c,0,id,0,-2,53,t,turn,joy);
    c.restore();oval(c,-16,-23,6,3,'#ffffffcd');
    panel(c,-23,29,46,6,3,paint,null);
    c.restore();
  }
  function rock(c,x,y,r,t){
    c.save();c.translate(x,y);c.scale(r/46,r/46);c.rotate(t);
    shape(c,'M-41 -17 L-26 -40 L2 -45 L31 -35 L45 -12 L42 15 L22 38 L-6 45 L-33 33 L-47 8Z',
      band(c,-27,-37,26,34,['#ffbd91','#bb785f','#734469','#45335e']),'#281844',4);
    shape(c,'M-40 -15 L-24 -37 L2 -42 L23 -34 L-1 -34 L-21 -27Z','#ffe3b5',null);
    for(const [u,v,s] of [[-13,-15,12],[18,-6,8],[-15,18,6],[9,27,4]]){
      oval(c,u,v,s,s*.86,'#673f55','#f6ad82',2.4);
      oval(c,u+1,v+2,s*.8,s*.52,'#965c5d');
    }
    c.restore();
  }
  function obstacle(c,kind,x,y,t){
    if(kind==='rock')return rock(c,x,y,34,t*.53);
    c.save();c.translate(x,y);
    if(kind==='satellite'){
      c.rotate(.44*Math.sin(1.7*t));
      panel(c,-47,-4,94,8,3,'#c7cbea');
      for(const i of [-1,1]){
        c.save();c.scale(i,1);
        panel(c,21,-19,32,38,3,'#337cff','#f7e6be',3);
        for(let j=1;j<3;j++){
          c.fillStyle='#98dcff';c.fillRect(21+j*10,-17,2,34);c.fillRect(22,j*12-18,30,2);
        }
        c.restore();
      }
      panel(c,-16,-20,32,40,7,band(c,-16,0,16,0,['#f38621','#ffec80','#ffad35']),'#4a2d51',3);
      oval(c,0,1,10,10,'#361d50','#fffbe4',2);
      oval(c,0,1,6,6,Math.cos(t*6)>0?'#ff4949':'#ffb468');
      panel(c,-3,-35,6,15,2,'#bbc9f5');
      oval(c,0,-36,6,6,'#ff4965','#fff',2);
      shape(c,'M-20 18 Q0 44 20 18 Z','#dbeaff');
    }else if(kind==='comet'){
      c.rotate(.18*Math.sin(t*2.7));
      const len=84+8*Math.sin(t*7);
      shape(c,'M-28 1 Q-30 -30 -5 -64 L-5 -43 L15 -'+len+' Q13 -38 28 -12 L28 4Z',
        band(c,0,-len,0,0,['#7afcff22','#32caff','#b5ffff']),null);
      for(let j=0;j<4;j++)sparkle(c,Math.sin(j*8)*19,-24-(t*55+j*16)%67,6,'#cffdff');
      shape(c,'M-30 -3 L-17 -25 L6 -32 L28 -16 L31 10 L9 32 L-18 25Z',
        band(c,-24,-27,20,27,['#fff','#58ebff','#2c76ef','#6e43dd']),'#cffdff');
      shape(c,'M-17 -25 L6 -32 L1 -7 L-29 -3 Z','#fff9',null);
      shape(c,'M1 -7 L28 -16 L9 32 Z','#caedff99',null);
      sparkle(c,-10,-14,10,'#fff');
    }else{
      const g=band(c,0,-38,0,25,['#ff91cd','#ac4abf','#462474']);
      shape(c,'M-28 15 C-57 14 -53 -18 -29 -18 C-22 -48 14 -47 23 -22 C52 -24 58 13 27 15Z',g,'#ffa0e1');
      for(const i of [-1,1]){
        oval(c,i*12,-10,5,7,'white');oval(c,i*11,-9,3,5,'#401f58');
        c.save();c.translate(i*22,9+4*Math.sin(t*5+i));c.scale(.65,.65);
        shape(c,'M-3 0 H17 L4 16 H15 L-11 45 L-4 23 H-16 Z','#ffe336','#fff8ac',3);c.restore();
      }
    }
    c.restore();
  }
  function pod(c,x,y,r,id,t){
    c.save();c.translate(x,y);c.scale(r/45,r/45);
    oval(c,0,0,45,45,'#78eeffad','#fff6a2',5);
    oval(c,0,0,41,41,null,'#fff',2);
    sprite(c,pets[id],0,0,[58,68,76][id]);
    for(let j=0;j<3;j++)sparkle(c,47*Math.cos(t+j*TAU/3),47*Math.sin(t+j*TAU/3),10,'#fff38b');
    c.restore();
  }
  function sky(c,w,h,t){
    scenery(c,art.stars,w,h);
    c.fillStyle='#19095c44';c.fillRect(0,0,w,h);
    planets(c,679+t*4,t,w);
    for(let i=0;i<82;i++){
      const y=(i*751+t*(24+i%5*25))%(h+20)-10;
      sparkle(c,(i*529.815)%w,y,1+i%6,i%2?'#fffbd9cc':'#a4f6ffef');
    }
  }
  // Coordinates use fractions of the play area so rotation never changes lanes.
  const span=()=>Math.min(arcade.w-112,990);
  const height=()=>arcade.floor-65;
  const screenX=u=>arcade.w*.5+span()*u;
  function status(){
    $('level').textContent='Gered '+a.saved+' / 9';
    $('points').textContent=a.points.toLocaleString('nl-NL');
    livesUI(a);
  }
  function start(){
    fitArcade();
    a={x:0,v:0,clock:0,timer:.28,row:0,lives:5,points:0,stars:0,saved:0,
      bits:[],objects:[],shield:0,charge:0,safe:1,joy:0,ending:0,win:false};
    status();Sound.fx('launch');actionReady(1);
  }
  function spawn(){
    // A clear rescue row, then two single obstacles. Reserve the next
    // animal's route so children can see and reach it well in advance.
    const n=a.row++,group=Math.floor(n/3),slot=n%3;
    const pick=list=>list[Math.floor(Math.random()*list.length)];
    const add=(kind,lane)=>a.objects.push({kind,lane,x:lane,y:-.10,id:group%3,spin:Math.random()*TAU});
    if(!slot){
      a.route=a.next??0;
      add('pod',a.route);
      a.next=pick([-.5,-.25,0,.25,.5].filter(x=>x!==a.route&&Math.abs(x-a.route)<=.5));
    }else{
      const choices=[-.5,-.25,0,.25,.5].filter(x=>x!==a.route&&x!==a.next);
      const kind=hazards[(group*2+slot-1)%hazards.length];
      add(kind,pick(choices));
      if(slot===1)add('star',a.next);
    }
    a.timer=1.34-.06*Math.floor(a.saved/3);
  }
  function update(dt,[input]){
    a.clock+=dt;tickBits(a,dt);
    if(a.ending>0){if((a.ending-=dt)<=0)go('end');return}
    for(const k of ['shield','charge','safe','joy'])a[k]=Math.max(0,a[k]-dt);
    if(input.fire&&!a.charge){
      a.shield=2.5;a.charge=shieldDelay;Sound.fx('shield');
    }
    actionReady(1-a.charge/shieldDelay);
    a.v=mix(a.v,input.axis,1-Math.exp(-dt*14));
    a.x=clamp(a.x+a.v*.75*dt,-.5,.5);
    if((a.timer-=dt)<=0)spawn();
    for(const o of a.objects){
      const danger=hazards.includes(o.kind);
      const speed=.265+.024*Math.floor(a.saved/3);
      o.y+=dt*speed*(o.kind==='comet'?1.09:1);
      const wiggle=o.kind==='satellite'?.06*Math.sin(10*o.y+o.spin):
        o.kind==='comet'?.07*(1-2*o.y):0;
      o.x=clamp(o.lane+wiggle,-.5,.5);
      const d=Math.hypot((o.x-a.x)*span(),(o.y-1)*height());
      const radius=o.kind==='satellite'?56:o.kind==='comet'?46:51;
      if(d>(danger?(a.shield?92:radius):o.kind==='pod'?116:72))continue;
      if(danger){
        if(a.shield){a.points+=20;Sound.fx('pop',2)}
        else if(!a.safe){a.lives--;a.safe=2;Sound.fx('impact')}
        if(!a.lives)a.ending=.92;
      }else if(o.kind==='pod'){
        a.saved++;a.points+=120;a.joy=.78;
        a.safe=Math.max(a.safe,1.55);
        if(a.saved%3===0)a.lives=Math.min(5,a.lives+1);
        Sound.fx('rescue');
        if(a.saved===9){a.win=true;a.points+=a.lives*40;a.ending=2.3}
      }else{a.stars++;a.points+=15;Sound.fx('star')}
      o.gone=true;fireworks(a,screenX(o.x),o.y*height(),o.kind==='pod'?36:14);
      status();if(a.ending)break;
    }
    a.objects=a.objects.filter(o=>!o.gone&&o.y<1.42);
  }
  function draw(){
    const c=ctx,{w,h}=arcade,t=a.clock,x=screenX(a.x),y=height();
    sky(c,w,h,t);
    for(const o of a.objects){
      const u=screenX(o.x),v=o.y*y;
      if(hazards.includes(o.kind))obstacle(c,o.kind,u,v,t+o.spin);
      if(o.kind==='star')star(c,u,v,49,Math.sin(t)*.18);
      if(o.kind==='pod'){
        if(Math.hypot(u-x,v-y)<185){
          c.save();c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle='#fffa9b';c.lineWidth=7;
          c.setLineDash([9,8]);c.lineDashOffset=-t*54;c.stroke();c.restore();
        }
        pod(c,u,v,45,o.id,t);
      }
    }
    if(a.shield||a.joy)halo(c,x,y,78,t);
    c.save();
    if(a.safe>0&&!a.shield&&!a.joy&&a.lives<5&&Math.sin(t*21)<0)c.globalAlpha=.48;
    ship(c,x,y,1.08,chosen,t,a.v,a.joy);c.restore();
    drawBits(c,a);
    if(a.ending||a.joy>0)label(c,a.win?'Iedereen gered!':a.ending?'Terug naar huis!':'Gered!',w/2,y*.45,Math.min(w*.067,57),'#cc266f');
  }
  function tile(c){
    sky(c,500,452,2);rock(c,417,284,49,.35);pod(c,103,114,76,0,1);
    ship(c,259,243,2.58,1,1,.76);star(c,406,93,67);
  }
  function preview(c,t){
    sky(c,400,540,t);
    obstacle(c,hazards[Math.floor(t/4)%4],303,((t*148+48)%592)-45,t);pod(c,94,130,62,1,t);
    const x=181+Math.sin(t*2)*77;
    if(Math.sin(t)>0)halo(c,x,375,108,t);
    ship(c,x,375,1.48,chosen,t,Math.cos(t*2)*.74);
  }
  function guide(touch){
    return ['Vlieg naar de dieren in de gouden bollen. Red ze alle negen!',
      touch?'Stuur met de pijltjes. Tik op het schild.':'Stuur met ← en →. Druk op spatie voor een schild.',
      'Ontwijk stenen, satellieten, kometen en onweerswolken. Is de knop weer roze? Dan is je schild klaar!'];
  }
  return {start,resize:fitArcade,draw,update,tile,preview,guide,ship,pod,obstacle,hazards,
    prize:c=>ship(c,190,154,1.85,chosen,1,.6),
    result:()=>({win:a.win,points:a.points,stars:a.stars,detail:a.saved+' van 9 gered'})};
})();
