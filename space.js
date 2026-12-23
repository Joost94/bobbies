'use strict';
const Space=(()=>{
  let a;
  const pets=['rabbit','squirrel','unicorn'];
  const lanes=[-.5,-.25,0,.25,.5];
  const hazards=['rock','satellite','comet','storm','meteor','spikes'];
  const newcomers={4:'meteor',6:'spikes'}; // The level at which the last two join in.
  const reach={rock:51,satellite:56,comet:46,storm:51,meteor:46,spikes:50};
  // Every third rescue starts a new level, and the level sets everything that makes
  // the flight harder. The first three match the old nine-animal mission. There is
  // no last level. Rows keep their distance and the rocket speeds up along with
  // them, so an open route can be flown at any speed that a player can follow.
  function pace(level){
    const late=Math.max(0,level-3),speed=.241+.024*level,gap=Math.max(1.4-.06*level,.36/speed);
    return {
      speed,                                  // screen heights per second
      gap,                                    // seconds between two rows
      steer:Math.max(.75,1.5*speed),          // lane field widths per second
      crowd:Math.min(3,.22*late),             // extra obstacles in a row, on average
      narrow:.14*late,                        // chance that a row leaves only the route open
      safe:Math.max(.4,1.55-.1*late),         // seconds of safety after a rescue
      mercy:Math.min(2,3.2*gap),              // seconds of safety after a hit
      shield:Math.min(2.5,4*gap),             // seconds that the shield lasts
      recharge:Math.min(10,5+.35*late)        // seconds before it can be used again
    };
  }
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
    }else if(kind==='meteor'){
      const f=6*Math.sin(t*29),g=8*Math.sin(t*23+2);
      shape(c,'M-33 0 Q-45 -34 -23 -62 Q-23 -47 -14 -43 Q-15 -78 3 -'+(103+f)+' Q3 -72 15 -57 Q24 -63 27 -'+(80+g)+' Q46 -36 33 0Z',
        band(c,0,-105,0,-8,['#ff2f4a00','#ff4327','#ff7a14']),null);
      shape(c,'M-24 -4 Q-28 -31 -11 -51 Q-7 -38 1 -'+(76+f)+' Q5 -46 16 -43 Q29 -22 24 -4Z',
        band(c,0,-78,0,-6,['#ffb21f00','#ffcf2b','#fff7b0']),null);
      for(let j=0;j<4;j++)sparkle(c,Math.sin(j*7+t)*21,-40-(t*70+j*19)%62,7,j%2?'#ffe25a':'#ffae3b');
      oval(c,0,4,33,31,band(c,-22,-22,20,34,['#ffe88a','#ff8f2e','#c42a2c','#7c1739']),'#5f1130',3.5);
      for(const [u,v,s] of [[-12,-4,9],[13,8,7],[-6,20,5],[12,-13,4]]){
        oval(c,u,v,s,s*.86,'#ffdc4d','#8d1d2e',2.6);oval(c,u+1,v+1.5,s*.6,s*.45,'#fff6b3');
      }
    }else if(kind==='spikes'){
      c.save();c.rotate(t*1.5);
      for(let j=0;j<8;j++){
        c.rotate(TAU/8);shape(c,'M-10 -23 L0 -48 L10 -23Z',band(c,-9,0,9,0,['#ff93a4','#ff3557','#c4103f']),'#fff4dc',2.5);
      }
      oval(c,0,0,31,31,band(c,-20,-24,20,25,['#f4f7ff','#9fb1ea','#4d57a8']),'#262353',3.5);
      for(let j=0;j<4;j++){c.rotate(TAU/4);oval(c,20,0,3.6,3.6,'#30396f','#dfe8ff',1.6)}
      c.restore();
      oval(c,0,0,11,11,'#30244f','#fff4dc',2.5);
      oval(c,0,0,6.5,6.5,Math.cos(t*7)>0?'#ff4057':'#ffbe5c');
      oval(c,-13,-15,8,4.5,'#ffffffb8');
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
  // The sign and the glow in its lane arrive well before the fireball itself.
  function warning(c,x,y,t){
    const glow=c.createRadialGradient(0,0,0,0,0,1);
    glow.addColorStop(0,'#ff7a2fb8');glow.addColorStop(1,'#ff5a2f00');
    c.save();c.translate(x,0);c.scale(54,y*4.4);c.fillStyle=glow;c.fillRect(-1,0,2,1);c.restore();
    c.save();c.translate(x,y);const k=1.06+.1*Math.sin(t*13);c.scale(k,k);
    shape(c,'M0 -29 L31 24 H-31Z','#ffd931','#fff',13);shape(c,'M0 -29 L31 24 H-31Z','#ffd931','#ea4a1c',6);
    shape(c,'M-4.5 -12 H4.5 L2.5 7 H-2.5Z','#9c1f1f','#9c1f1f',2);oval(c,0,15,3.8,3.8,'#9c1f1f');
    c.restore();
  }
  // Each level drifts through a haze of its own color. The first has none.
  const hazes=[255,285,322,345,200,172,228];
  function sky(c,w,h,t,hue=255,haze=0){
    scenery(c,art.stars,w,h);
    c.fillStyle='#19095c44';c.fillRect(0,0,w,h);
    if(haze>.01){
      c.save();c.globalCompositeOperation='screen';c.globalAlpha=.25*haze;
      c.fillStyle='hsl('+hue+',90%,44%)';c.fillRect(0,0,w,h);c.restore();
    }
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
    $('level').textContent='Level '+a.level+' · '+a.saved+' gered';
    $('points').textContent=a.points.toLocaleString('nl-NL');
    livesUI(a);
  }
  function start(){
    fitArcade();
    a={x:0,v:0,clock:0,trip:0,hue:hazes[0],haze:0,timer:.28,row:0,turn:0,lives:5,points:0,stars:0,saved:0,
      level:1,pace:pace(1),known:hazards.slice(0,4),fresh:null,bits:[],objects:[],
      shield:0,charge:0,recharge:1,safe:1,joy:0,cheer:0,ending:0};
    status();Sound.fx('launch');actionReady(1);
  }
  function spawn(){
    // A rescue row, then two rows of obstacles. The route never shifts more than
    // one lane per row, and nothing dangerous comes down in it. The lanes of this
    // animal and the next one stay open too, until later levels narrow the way.
    const n=a.row++,group=Math.floor(n/3),slot=n%3,{crowd,narrow,gap}=a.pace;
    const pick=list=>list[Math.floor(Math.random()*list.length)];
    const near=(x,y)=>Math.abs(x-y)<=.25;
    const add=(kind,lane)=>a.objects.push({kind,lane,x:lane,y:-.10,at:-.10,id:group%3,spin:Math.random()*TAU});
    if(!slot){
      const here=a.next??0;
      a.next=pick(lanes.filter(x=>x!==here&&Math.abs(x-here)<=.5));
      const ways=lanes.flatMap(x=>lanes.map(y=>[here,x,y]))
        .filter(([,x,y])=>near(here,x)&&near(x,y)&&near(y,a.next));
      a.route=pick(ways);
      add('pod',here);
    }
    const way=a.route[slot],last=a.way;a.way=way;
    // Stars show the way. Early on, one star points straight at the next animal.
    if(slot&&a.level>3)add('star',way);
    else if(slot===1)add('star',a.next);
    const open=[way];
    if(Math.random()>=narrow)open.push(a.route[0],a.next);
    let free=lanes.filter(x=>!open.includes(x));
    const take=lane=>{free=free.filter(x=>x!==lane);return lane};
    // A new kind of hazard first comes down on its own.
    const debut=slot?a.fresh:null;
    let count=debut?1:Math.floor((slot?1+crowd:crowd*.5)+Math.random());
    while(count-->0&&free.length){
      const lane=take(pick(free));
      let kind=debut||a.known[a.turn++%a.known.length];
      if(kind==='spikes'){
        // A spiked ball swings between two open neighbors. Without them, send a rock.
        const beside=free.find(x=>near(x,lane));
        if(beside!==undefined){add(kind,(lane+take(beside))/2);a.fresh=null;continue}
        kind='rock';
      }
      // A comet runs ahead of its row, so keep it out of the lane just used.
      if(kind==='comet'&&lane===last)kind='rock';
      add(kind,lane);
      if(kind===a.fresh)a.fresh=null;
    }
    a.timer=gap;
  }
  function levelUp(){
    a.level++;a.pace=pace(a.level);a.cheer=1.5;
    if(newcomers[a.level]){a.fresh=newcomers[a.level];a.known.push(a.fresh)}
    a.lives=Math.min(5,a.lives+1);
    Sound.fx('bonus');fireworks(a,arcade.w*.5,height()*.45,44);
  }
  function update(dt,[input]){
    a.clock+=dt;tickBits(a,dt);
    if(a.ending>0){if((a.ending-=dt)<=0)go('end');return}
    for(const k of ['shield','charge','safe','joy','cheer'])a[k]=Math.max(0,a[k]-dt);
    a.trip+=dt*a.pace.speed/.265;
    a.hue=mix(a.hue,hazes[(a.level-1)%hazes.length],1-Math.exp(-dt*1.4));
    a.haze=mix(a.haze,Number(a.level>1),1-Math.exp(-dt*1.4));
    if(input.fire&&!a.charge){
      a.shield=a.pace.shield;a.charge=a.recharge=a.pace.recharge;Sound.fx('shield');
    }
    actionReady(1-a.charge/a.recharge);
    a.v=mix(a.v,input.axis,1-Math.exp(-dt*19*a.pace.steer));
    a.x=clamp(a.x+a.v*a.pace.steer*dt,-.5,.5);
    if((a.timer-=dt)<=0)spawn();
    for(const o of a.objects){
      const danger=hazards.includes(o.kind);
      o.y+=dt*a.pace.speed*(o.kind==='comet'?1.09:1);
      // A fireball starts later and falls faster, to arrive together with its row.
      o.at=o.kind==='meteor'?1-1.9*(1-o.y):o.y;
      const wiggle=o.kind==='satellite'?.06*Math.sin(10*o.y+o.spin):
        o.kind==='comet'?.07*(1-2*o.y):o.kind==='spikes'?.125*Math.sin(7*o.y+o.spin):0;
      o.x=clamp(o.lane+wiggle,-.5,.5);
      const d=Math.hypot((o.x-a.x)*span(),(o.at-1)*height());
      if(d>(danger?(a.shield?92:reach[o.kind]):o.kind==='pod'?116:72))continue;
      if(danger){
        if(a.shield){a.points+=20;Sound.fx('pop',2)}
        else if(!a.safe){a.lives--;a.safe=a.pace.mercy;Sound.fx('impact')}
        if(!a.lives)a.ending=.92;
      }else if(o.kind==='pod'){
        a.saved++;a.points+=100+20*a.level;a.joy=.78;
        a.safe=Math.max(a.safe,a.pace.safe);
        Sound.fx('rescue');
        if(a.saved%3===0)levelUp();
      }else{a.stars++;a.points+=15;Sound.fx('star')}
      o.gone=true;fireworks(a,screenX(o.x),o.at*height(),o.kind==='pod'?36:14);
      status();if(a.ending)break;
    }
    a.objects=a.objects.filter(o=>!o.gone&&o.at<1.42);
  }
  function draw(){
    const c=ctx,{w,h}=arcade,t=a.clock,x=screenX(a.x),y=height();
    sky(c,w,h,a.trip,a.hue,a.haze);
    for(const o of a.objects)if(o.kind==='meteor'&&o.at<-.08)warning(c,screenX(o.x),y*.21,t);
    for(const o of a.objects){
      const u=screenX(o.x),v=o.at*y;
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
    if(a.ending||a.cheer||a.joy)label(c,a.ending?'Terug naar huis!':a.cheer?'Level '+a.level+'!':'Gered!',
      w/2,y*.45,Math.min(w*.067,57),'#cc266f');
  }
  function tile(c){
    sky(c,500,452,2);rock(c,417,284,49,.35);pod(c,103,114,76,0,1);
    ship(c,259,243,2.58,1,1,.76);star(c,406,93,67);
  }
  function preview(c,t){
    sky(c,400,540,t);
    obstacle(c,hazards[Math.floor(t/4)%hazards.length],303,((t*148+48)%592)-45,t);pod(c,94,130,62,1,t);
    const x=181+Math.sin(t*2)*77;
    if(Math.sin(t)>0)halo(c,x,375,108,t);
    ship(c,x,375,1.48,chosen,t,Math.cos(t*2)*.74);
  }
  function guide(touch){
    return ['Red de dieren in de gouden bollen. Hoeveel red jij er?',
      touch?'Stuur met de pijltjes. Tik op het schild.':'Stuur met ← en →. Druk op spatie voor een schild.',
      'Pas op voor stenen en kometen! Na drie dieren krijg je een hartje, maar dan gaat het ook sneller.'];
  }
  return {start,resize:fitArcade,draw,update,tile,preview,guide,ship,pod,obstacle,hazards,
    prize:c=>ship(c,190,154,1.85,chosen,1,.6),
    result:()=>({points:a.points,stars:a.stars,detail:a.saved+(a.saved===1?' dier gered':' dieren gered')})};
})();
