'use strict';
// Leren: where everything stands in the five places, and what it does when a child taps on it.
// Positions are in units of the paintings, which are 2400 wide and 800 high. x and y are the middle of the foot.
// A thing without draw() is part of the painting. q holds what is going on: q.t runs on, q.act is the time since
// the last tap, q.n counts the taps and q.talk says that the mouth is open.
const LearnPlaces=E=>{
  const {piece,size,card,play,tone,perform,ride,spray,hero,say}=E;
  const {sin,cos,abs,PI,max,min,exp}=Math;
  const hop=(t,high=26,times=2,d=.32)=>t<d*times?abs(sin(t/d*PI))*high*(1-t/(d*times+.2)):0;
  const shake=(t,f=4,fade=2.2)=>t<fade*2?sin(TAU*f*t)*exp(-t*fade):0;
  const ease=x=>smooth(clamp(x,0,1));
  const face=(q,shift=0)=>q.talk?'zeg':(q.t+shift)%4.3<.14?'dicht':'kop';
  const face1=(q,name,shift=0)=>q.talk?name+'-zeg':(q.t+shift)%4.3<.14?name+'-dicht':name;
  function shadow(c,x,y,w,a=.2){c.save();c.globalAlpha*=a;c.fillStyle='#1d2a12';c.beginPath();c.ellipse(x,y,w,w*.13,0,0,TAU);c.fill();c.restore()}
  // Draws a piece with the middle of its foot at 0,0.
  function stand(c,name){const s=size(name);c.translate(-(s[0]+s[2])/2,-s[3]);piece(c,name)}
  function round(c,x,y,r,f){c.save();c.translate(x,y);c.rotate(r);c.translate(-x,-y);f();c.restore()}
  const glow=(c,x,y,r,color,a=1)=>{c.save();c.globalAlpha*=a;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(.35,color+'aa');g.addColorStop(1,color+'00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()};
  function line(c,points,color,width){c.beginPath();points.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.lineCap=c.lineJoin='round';c.strokeStyle=color;c.lineWidth=width;c.stroke()}
  const rope=(c,points,color,w=4)=>{line(c,points,'#3a241c',w+2.6);line(c,points,color,w)};
  // The reach of a tap: the box of the piece, a bit larger, and never too small for a small finger.
  function reach(name,x,y,up=0,more=8){
    const s=size(name),w=max(s[2]-s[0],58)/2+more,h=max(s[3]-s[1],50)+up;return [x-w,y-h-more,x+w,y+more];
  }
  // A still thing that hops or shakes when it is tapped.
  const thing=(id,name,x,y,o={})=>({...o,id,x,y,z:o.z??y,hit:[o.hit||reach(name,x,y,o.up)],mark:o.mark||[x,y-(size(name)[3]-size(name)[1])-(o.up||0)-18],
    draw(c,q){if(!o.flat)shadow(c,x,y,(size(name)[2]-size(name)[0])*.5);c.translate(x,y-hop(q.act,o.high??20));c.rotate(shake(q.act)*(o.turn??.05));o.under?.(c,q);c.save();stand(c,o.look?o.look(q):name);o.over?.(c,q);c.restore()}});
  // An animal with a loose head. neck is where the head turns, in the measures of the piece.
  const beast=(id,x,y,neck,o={})=>({...o,id,x,y,z:o.z??y,hit:[o.hit||reach(id,x,y,o.up??30,14)],mark:o.mark||[x+(o.flip?-1:1)*(o.markx??0),y-(size(id)[3]-size(id)[1])-(o.up??30)-22],snd:o.snd||id,talks:true,
    draw(c,q){
      const s=size(id),b=q.act<9?hop(q.act,24):0;if(!o.flat)shadow(c,x,y-2,(s[2]-s[0])*.48);
      c.translate(x,y-b);if(o.flip)c.scale(-1,1);c.scale(1,1+.012*sin(q.t*2.1));c.translate(-(s[0]+s[2])/2,-s[3]);
      o.behind?.(c,q);piece(c,id);
      round(c,...neck,(o.nod??.035)*sin(q.t*1.4)+(q.talk?.07*sin(q.t*11):0)+shake(q.act,2,1.6)*.12,()=>piece(c,id+'-'+face(q,x)));
    }});
  const pet=(id,name,x,y,o={})=>thing(id,name,x,y,{...o,look:q=>face1(q,name,x)});
  const friend=(id,which,x,y,h,o={})=>({...o,id,x,y,z:o.z??y,hit:[[x-h*.5,y-h-8,x+h*.5,y+8]],mark:[x,y-h-20],
    draw(c,q){const [dx,dy,r]=o.move?o.move(q):[0,-hop(q.act,34,3,.3),0];shadow(c,x+dx,y,h*.3);c.translate(x+dx,y+dy);c.rotate(r||0);if(o.flip?.(q))c.scale(-1,1);const [sx,sy,sw,sh]=which==='konijn'?[80,0,305,400]:[460,30,370,370];c.drawImage(art.friends,sx,sy,sw,sh,-h*sw/sh/2,-h,h*sw/sh,h)}});
  const area=(id,hit,mark,stand,o={})=>({z:1,...o,id,x:mark[0],y:mark[1],hit,mark,stand});
  const arc=(from,to,t,high)=>[mix(from[0],to[0],t),mix(from[1],to[1],t)-sin(clamp(t,0,1)*PI)*high];

  // ---- The street ------------------------------------------------------------------------------------------------
  const straat={sky:'#2f97f6',earth:'#7a5232',start:[720,690],low:612,things:[
    area('raam',[[618,196,712,326]],[664,186],[690,652],{snd:'deurbel',rate:.94,talks:true,draw(c,q){
      const up=q.act<8?ease(q.act*3)*ease((8-q.act)*2.5):0;if(!up)return;
      c.translate(629,206);c.save();c.globalAlpha*=min(1,up*2);piece(c,'raam');c.restore();
      c.save();c.beginPath();c.moveTo(3,14);c.lineTo(68,3);c.lineTo(68,103);c.lineTo(3,112);c.clip();
      round(c,36,100,sin(q.t*3)*.05,()=>{c.translate(0,28+(1-up)*84);piece(c,'oma')});c.restore();
      c.globalAlpha*=min(1,up*2);piece(c,'kozijn')}}),
    area('deur',[[716,354,776,530]],[745,340],[748,628],{snd:'deurbel',wait:1.4,draw(c,q){
      const a=q.act>.7&&q.act<6?ease((q.act-.7)*5)*ease((6-q.act)*4):0;if(a){c.globalAlpha*=a;c.translate(722,360);piece(c,'deur')}}}),
    area('magnolia',[[812,232,1232,420],[860,420,1210,536]],[950,214],[935,610],{snd:'ritsel',tap:()=>spray(34,i=>({name:'bloemblad',x:820+Math.random()*400,y:260+Math.random()*130,vx:(Math.random()-.5)*50,vy:20+Math.random()*30,g:34,spin:(Math.random()-.5)*4,life:3.4+Math.random(),sway:26})),
      draw(c,q){const k=(q.t*.23)%1;c.globalAlpha*=min(1,(1-k)*4)*.95;c.translate(905+sin(q.t*1.7)*22,300+k*250);c.rotate(q.t);c.scale(.8,.8);piece(c,'bloemblad')}}),
    beast('kat',1522,405,[46,60],{flat:true,up:42,stand:[1530,612],nod:.05,behind(c,q){round(c,20,96,sin(q.t*1.9)*.22,()=>piece(c,'kat-tail'))}}),
    thing('fiets','fiets',1612,584,{snd:'fiets',stand:[1612,648],turn:.03}),
    area('lantaarn',[[1376,262,1446,560]],[1410,340],[1408,632],{snd:'klik',wait:.3,draw(c,q){
      const a=q.n?ease(q.act*4)*ease((9-q.act)*1.5):0;if(!a)return;glow(c,1410,240,150,'#ffe98c',a*.9);
      c.globalAlpha*=a*.32;const g=c.createLinearGradient(0,250,0,590);g.addColorStop(0,'#fff3a8');g.addColorStop(1,'#fff3a800');c.fillStyle=g;c.beginPath();c.moveTo(1384,250);c.lineTo(1436,250);c.lineTo(1530,590);c.lineTo(1290,590);c.fill()}}),
    {...pet('vogel','vogel',1410,217,{flat:true,snd:'vogel',stand:[1408,632],high:0}),wait:1.2,
      draw(c,q){const t=q.act<2.6?q.act/2.6:0,a=t*TAU;c.translate(1410+sin(a)*150,217-(1-cos(a))*48);if(t>0&&t<.5)c.rotate(-.2);if(t>.25&&t<.75)c.scale(-1,1);c.translate(0,t?sin(q.t*34)*4:-hop(q.t%3.4,8,2,.16));stand(c,q.talk?'vogel-zeg':face1(q,'vogel'))}},
    ...[['groen',250,'klokhuis'],['blauw',336,'krant'],['oranje',422,'fles']].map(([id,x,what])=>({id,x,y:606,z:606,hit:[[x-44,478,x+44,618]],mark:[x,462],stand:[x+18,668],snd:'klik',wait:1,
      tap:()=>play('stempel',{at:.72,volume:.4}),
      draw(c,q){
        shadow(c,x,604,46);c.translate(x,606-hop(q.act-.75,10,1));c.translate(-46,-139);
        const open=q.act<1.1?ease(q.act*6)*ease((1.1-q.act)*7):0;
        if(q.act<.72&&q.n){const [dx,dy]=arc([110,120],[45,16],q.act/.72,150);round(c,dx,dy,q.act*9,()=>card(c,what,dx,dy,44))}
        piece(c,id);c.translate(8,29);c.rotate(-open*1.25);c.translate(-8,-29);piece(c,id+'-deksel')}})),
    thing('brievenbus','brievenbus',922,668,{snd:'klik',stand:[846,702],wait:.9,mark:[912,496],over(c,q){if(!q.n||q.act>1)return;const [x,y]=arc([-70,120],[22,36],q.act/.8,70);if(q.act<.8){c.translate(x,y);c.rotate(.2-q.act*.3);piece(c,'brief')}}}),
    thing('auto','auto',1252,716,{snd:'auto',stand:[1252,776],high:9,turn:.008,mark:[1262,500],over(c,q){if(q.act<1.2&&q.act%.4<.25)glow(c,26,126,64,'#fff6b8')}}),
    area('zebrapad',[[1640,628,2130,760]],[1882,606],[1604,712],{snd:'kuiken',wait:.4,z:690,
      tap(q){perform([{to:[1600,712]},{stay:.35,dir:-1},{stay:.4,dir:1},{to:[2178,712],time:3.4}])},
      draw(c,q){if(!q.n||q.act>8)return;for(let i=0;i<3;i++){const x=1510+min(q.act*165,2500)-i*66-80;if(x<1500||x>2330)continue;c.save();c.globalAlpha*=clamp((x-1500)/50,0,1)*clamp((2330-x)/50,0,1);shadow(c,x,738,20);c.translate(x,738-abs(sin(q.t*9+i))*6);c.rotate(sin(q.t*9+i)*.07);stand(c,'eendje');c.restore()}}}),
    {id:'stoplicht',x:2262,y:662,z:662,hit:[[2216,346,2308,672]],mark:[2262,332],stand:[2196,716],snd:'klik',wait:.4,
      draw(c,q){shadow(c,2262,660,30);c.translate(2262,662);c.save();stand(c,'stoplicht');const k=q.n?(q.n-1)%3:0,[y,col]=[[41,'#ff4a3a'],[124,'#4dff6a'],[83,'#ffb52e']][k];oval(c,41,y,16.5,16.5,col);glow(c,41,y,46,col,.8+.2*sin(q.t*5));oval(c,35,y-6,5,3.6,'#ffffffbb');c.restore()}},
    {...pet('slak','slak',690,772,{snd:'plop',stand:[800,730]}),
      draw(c,q){const x=690+sin(q.t*.12)*34,d=cos(q.t*.12)>0?1:-1;shadow(c,x,770,50);c.translate(x,772);c.scale(d*(1+.05*sin(q.t*2.6)),1-.05*sin(q.t*2.6)-hop(q.act,.2,1));stand(c,face1(q,'slak'))}},
    {...pet('egel','egel',330,716,{snd:'snuffel',stand:[430,740]}),
      draw(c,q){const roll=q.act<3.4&&q.n?ease(q.act*5)*ease((3.4-q.act)*5):0;
        if(roll>.5){const k=clamp((q.act-.2)/3,0,1),x=330+sin(k*PI)*150;shadow(c,x,716,42);c.translate(x,716-40);c.rotate(sin(k*PI)*4.2);c.translate(-38,-40);piece(c,'egelbal')}
        else{shadow(c,330,715,60);c.translate(330,716);c.scale(1+roll*.1,1-roll*.2);stand(c,face1(q,'egel'))}}},
  ]};

  // ---- The playground --------------------------------------------------------------------------------------------
  const swing=(q,x)=>q.n&&q.act<8?sin(q.act*2.5)*.42*ease(q.act*1.5)*ease((8-q.act)/2):sin(q.t*1.2+x)*.03;
  const swingSeat=(c,x,a)=>{c.save();c.translate(x,291);c.rotate(a);for(const s of [-32,32])rope(c,[[s,0],[s,304]],'#8d98a5',3);c.translate(-35,300);piece(c,'zitje');c.restore()};
  const chute=[[2034,370],[1988,416],[1924,498],[1858,588],[1796,648],[1734,686],[1672,700]];
  const fly=(q,x,y)=>q.act<3.4&&q.n?[x+sin(q.act/3.4*TAU)*210,y-sin(q.act/3.4*PI)*230]:[x,y];
  const wing=(q,x,y)=>[x+sin(q.t*.5)*110+sin(q.t*1.7)*16,y+sin(q.t*.9)*46+sin(q.t*3.1)*8-(q.act<2&&q.n?sin(q.act/2*PI)*120:0)];
  const speeltuin={sky:'#2f97f6',earth:'#7a5232',start:[575,690],low:600,things:[
    area('boom',[[0,10,196,340],[0,340,90,570]],[96,150],[150,640],{snd:'ritsel',tap:()=>spray(26,()=>({name:'blad',x:10+Math.random()*170,y:120+Math.random()*180,vx:(Math.random()-.5)*60,vy:30+Math.random()*30,g:40,spin:(Math.random()-.5)*6,life:3+Math.random(),sway:30}))}),
    area('nest',[[590,290,706,372]],[648,262],[650,590],{snd:'vogel',wait:1.2,z:2,draw(c,q){const up=q.act<5&&q.n?ease(q.act*4)*ease((5-q.act)*3):0;if(up){c.save();c.translate(646,332+(1-up)*34-abs(sin(q.t*6))*4*up);stand(c,q.talk?'vogel-zeg':face1(q,'vogel'));c.restore()}c.translate(600,310);c.rotate(shake(q.act,3)*.04);piece(c,'nest')}}),
    friend('eekhoorn','eekhoorn',742,520,96,{snd:'eekhoorn',stand:[780,600],flip:q=>q.act<2&&q.n?q.act<1:false,move:q=>{if(q.act<2&&q.n){const t=q.act<1?ease(q.act):ease(2-q.act);return[mix(0,-78,min(1,t*2)),-max(0,t-.4)*250,-max(0,t-.4)*1.2]}return[0,-hop(q.t%5,9,2,.2),0]}}),
    {id:'schommel',x:345,y:606,z:612,hit:[[206,284,486,650]],mark:[345,262],stand:[285,650],snd:'glijden',
      tap:q=>ride(8,t=>{const a=swing(q,275);return{x:275-sin(a)*296,y:291+cos(a)*300,r:a,k:.78,pose:'ground'}},[345,668]),
      draw(c,q){swingSeat(c,275,swing(q,275));swingSeat(c,415,sin(q.t*1.1+2)*.04)}},
    {id:'goal',x:930,y:664,z:664,hit:[[838,414,1022,690]],mark:[930,398],stand:[985,712],snd:'hinkel',wait:.7,
      tap(){perform([{to:[992,706]},{stay:.5,dir:-1,pose:'cast'}]);play('tinkel',{at:.75})},
      draw(c,q){const t=q.act-.45,k=.95;let x=930,y=636,s=1,r=0;
        if(q.n&&t>0&&t<.55){[x,y]=arc([930,636],[922,500],t/.55,40);s=mix(1,.66,t/.55);r=t*14}
        else if(q.n&&t>=.55&&t<1){x=922;y=mix(500,566,((t-.55)/.45)**2);s=.66}
        else if(q.n&&t>=1&&t<2.2){const f=ease((t-1)/1.2);x=mix(922,930,f);y=mix(566,636,f);s=mix(.66,1,f);r=-f*8}
        shadow(c,x,y+27*s,24*s);c.translate(x,y);c.scale(s*k,s*k);c.rotate(r);c.translate(-29,-29);piece(c,'bal')}},
    {id:'wippaard',x:1112,y:652,z:652,hit:[[1014,478,1210,660]],mark:[1112,460],stand:[1040,712],snd:'veer',
      tap:q=>ride(5.5,t=>{const a=sin(t*7)*.2*ease((5.5-t));return{x:1100+sin(a)*96,y:652-(chosen===2?50:20)-cos(a)*66,r:a*.8,k:.74,pose:'jump'}},[1040,712]),
      draw(c,q){const a=q.n&&q.act<5.5?sin(q.act*7)*.2*ease(5.5-q.act):sin(q.t*1.3)*.02;shadow(c,1112,650,58);c.translate(1112-86,652-167);piece(c,'veer');round(c,86,142,a,()=>piece(c,'paard'))}},
    {id:'vlinder',x:760,y:560,z:640,hit:[[0,0,0,0]],mark:[760,470],stand:[700,680],snd:'tinkel',at:q=>wing(q,760,560),
      draw(c,q){const [x,y]=wing(q,760,560),f=abs(cos(q.t*9));c.translate(x,y);c.rotate(sin(q.t)*.2);c.save();c.scale(.25+.75*f,1);piece(c,'vleugel');c.restore();c.save();c.scale(-(.25+.75*f),1);piece(c,'vleugel');c.restore();piece(c,'vlinder')}},
    {id:'plas',x:232,y:760,z:700,hit:[[126,716,340,790]],mark:[232,694],stand:[390,742],snd:'splash',wait:1.2,
      tap(){perform([{to:[380,742]},{to:[236,764],arc:100,time:.6,pose:'jump',end:()=>{play('splash');spray(26,()=>({dot:['#bfe6ff','#7cc9f5','#ffffff'][Math.floor(Math.random()*3)],r:5+Math.random()*8,x:236+(Math.random()-.5)*70,y:752,vx:(Math.random()-.5)*330,vy:-180-Math.random()*230,g:760,life:.8}))}},{stay:.9,pose:'cheer'},{to:[400,752],time:.7}])},mute:true},
    {id:'mieren',x:700,y:742,z:742,hit:[[560,690,850,756]],mark:[700,676],stand:[880,752],snd:'knabbel',
      draw(c,q){for(let i=0;i<6;i++){const fast=q.act<3&&q.n?2.2:1,k=((q.t*.035*1+i*.105)%1),x=560+k*300;c.save();c.globalAlpha*=clamp(k*12,0,1)*clamp((1-k)*12,0,1);c.translate(x,742-abs(sin(q.t*9+i*2))*3-hop(q.act-i*.08,20,2,.24));stand(c,face1(q,'mier',i));if(i%2===0){c.translate(8,-20);c.scale(.5,.5);piece(c,'blad')}c.restore()}}},
    {id:'lieveheersbeestje',x:1012,y:770,z:770,hit:[[960,706,1064,784]],mark:[1012,696],stand:[930,760],snd:'bij',wait:1.1,at:q=>fly(q,1012,752),
      draw(c,q){const [x,y]=fly(q,1012,770),f=q.act<3.4&&q.n;if(!f)shadow(c,x,769,34);c.translate(x,y+(f?sin(q.t*40)*2:0));if(f&&q.act>.85&&q.act<2.55)c.scale(-1,1);c.rotate(f?-.2:sin(q.t*.8)*.04);stand(c,face1(q,'lieveheersbeestje'))}},
    area('klimnet',[[1340,505,1604,712]],[1478,440],[1470,752],{snd:'omhoog',wait:.8,tap(){perform([{to:[1452,748]},{to:[1512,560],time:1.1,k:.74},{to:[1520,497],time:.35,k:.68},{stay:1.6,pose:'cheer',k:.68},{to:[1420,752],arc:120,time:.8,pose:'jump',end:()=>play('hinkel')}])}}),
    area('brug',[[1620,420,1812,548]],[1720,396],[1610,752],{snd:'veer',wait:.9,tap(){perform([{to:[1610,752]},{to:[1652,512],arc:90,time:.75,pose:'jump',k:.6},{to:[1700,522],time:.8,k:.6,bob:9},{to:[1760,524],time:.8,k:.6,bob:9},{to:[1690,520],time:.9,k:.6,bob:9},{to:[1560,756],arc:110,time:.8,pose:'jump',end:()=>play('hinkel')}])}}),
    area('glijbaan',[[1624,628,1800,752],[1756,520,1900,690],[1840,410,1976,600],[1920,300,2070,470]],[2012,268],[2090,752],{snd:'glijden',wait:2.4,mute:true,tap(){play('omhoog');perform([{to:[2096,748]},{to:[2036,376],arc:120,time:.9,pose:'jump',k:.66},{stay:.3,k:.66,dir:-1,end:()=>play('glijden')},...chute.slice(1).map((p,i)=>({to:p,time:.17,even:true,pose:'jump',k:.66+i*.05})),{to:[1580,748],arc:40,time:.35,pose:'jump',end:()=>play('hinkel')},{stay:.8,pose:'cheer'}])}}),
    thing('zandkasteel','kasteel',2292,752,{snd:'ritsel',stand:[2170,776],high:6,turn:.012,tap:()=>spray(16,()=>({dot:['#e8c98a','#f4dda6','#c9a05c'][Math.floor(Math.random()*3)],r:4+Math.random()*5,x:2190+Math.random()*200,y:744,vx:(Math.random()-.5)*160,vy:-120-Math.random()*130,g:620,life:.8}))}),
    friend('konijn','konijn',2336,588,112,{snd:'snuffel',stand:[2230,664],flip:q=>q.n%2===1,z:588,move:q=>q.act<1.4&&q.n?[(q.n%2?-1:1)*-0+sin(q.act/1.4*TAU)*-60,-hop(q.act,44,4,.35),0]:[0,-hop(q.t%6,8,1,.3),0]}),
  ]};

  // ---- The school ------------------------------------------------------------------------------------------------
  const squares=[[1062,750],[1142,748],[1220,748],[1296,731],[1288,769],[1368,750],[1440,731],[1450,770],[1520,749],[1602,749]];
  const logs=[0,1,2,3,4,5].map(i=>[640+i*55,776-(i%2)*12-(24+i*15)]);
  const scale=[523.3,587.3,659.3,698.5,784,880,987.8,1046.5];
  const basket=q=>q.n&&q.act<8?sin(q.act*2.1)*.34*ease(q.act*1.5)*ease((8-q.act)/2):sin(q.t)*.025;
  const palette=[['rood','#f0483e'],['oranje','#ff8f2d'],['geel','#ffd83f'],['groen','#46b551'],['blauw','#3a92e6'],['paars','#a269d8']];
  const school={sky:'#2f97f6',earth:'#7a5232',start:[1010,700],low:560,things:[
    area('klok',[[1078,154,1164,238]],[1121,142],[1120,600],{snd:'klok',wait:1.9,draw(c,q){
      const now=new Date(),m=now.getMinutes(),h=now.getHours()%12+m/60;c.translate(1121,196);c.rotate(shake(q.act,5)*.06);c.translate(-36,-36);piece(c,'klok');c.translate(36,36);
      for(const [a,l,w] of [[h/12*TAU,15,5],[m/60*TAU,23,3.4]]){c.save();c.rotate(a);line(c,[[0,4],[0,-l]],'#2b2230',w);c.restore()}oval(c,0,0,3.4,3.4,'#f0483e')},
      extra:()=>[B.say.now((new Date().getHours()+(new Date().getMinutes()>29?1:0)+11)%12+1)]}),
    area('ramen',[[340,250,490,340],[860,204,1014,300],[580,386,735,476]],[700,214],[520,612],{snd:'tinkel',tap:()=>spray(14,i=>({note:true,dot:hues[i%7],x:[415,935,650][i%3]+(Math.random()-.5)*80,y:[290,250,430][i%3],vx:(Math.random()-.5)*70,vy:-50-Math.random()*50,g:-12,life:2.2,sway:20,r:16}))}),
    area('deur',[[1212,376,1402,514]],[1306,362],[1306,572],{snd:'schoolbel',wait:1.7,draw(c,q){const a=q.act>.5&&q.act<6?ease((q.act-.5)*5)*ease((6-q.act)*4):0;if(a){c.globalAlpha*=a;c.translate(1222,384);piece(c,'deuren')}}}),
    {...pet('vogel','vogel',500,478,{flat:true,snd:'vogel',stand:[590,690]}),wait:1.2,draw(c,q){const t=q.act<2.4&&q.n?q.act/2.4:0;c.translate(500+sin(t*TAU)*130,478-sin(t*PI)*150);if(t>.25&&t<.75)c.scale(-1,1);c.translate(0,t?sin(q.t*34)*4:-hop(q.t%2.9,8,2,.16));stand(c,q.talk?'vogel-zeg':face1(q,'vogel'))}},
    {id:'vlag',x:2010,y:270,z:2,hit:[[1912,140,2110,290]],mark:[2016,140],stand:[1960,640],snd:'wind',
      draw(c,q){const s=size('vlag'),w=s[2]-s[0],n=64,f=q.act<4&&q.n?2.2:1;c.translate(1938,168);for(let i=0;i<n;i++)E.slice(c,'vlag',i/n,(i+1)/n,i*w/n,sin(q.t*3.4*f-i*.144)*i*.144*(f>1?1.5:1),w/n+.5)}},
    {id:'mand',x:345,y:700,z:742,hit:[[230,480,462,716]],mark:[345,452],stand:[560,752],snd:'glijden',
      tap:q=>ride(8,()=>{const a=basket(q);return{x:345-sin(a)*158,y:494+cos(a)*166,r:a,k:.72,pose:'jump',z:741}},[560,760]),
      draw(c,q){const a=basket(q);shadow(c,345-sin(a)*150,706,80);c.translate(345,494);c.rotate(a);for(const s of [-1,1])rope(c,[[s*44,-2],[s*92,166]],'#d9ab6c',3.4);c.translate(-100,134);piece(c,'mand')}},
    area('kleuren',[[940,570,1326,688]],[1130,548],[1130,704],{snd:'xylofoon',wait:.9,z:690,
      extra:()=>palette.map(([w,col])=>({say:w,start(){E.now.colour=[col,E.time()];tone(scale[palette.findIndex(p=>p[0]===w)]);spray(9,()=>({dot:col,r:7+Math.random()*7,x:1130+(Math.random()-.5)*120,y:628,vx:(Math.random()-.5)*260,vy:-150-Math.random()*150,g:420,life:1}))}})),
      draw(c,q){const k=E.now.colour;if(!k)return;const t=E.time()-k[1];if(t>1)return;c.globalAlpha*=1-t;c.lineWidth=16;c.strokeStyle=k[0];c.beginPath();c.ellipse(1130,628,112+t*70,29+t*18,0,0,TAU);c.stroke();c.lineWidth=5;c.strokeStyle='#fff';c.stroke()}}),
    area('stammen',[[606,650,950,794]],[790,640],[600,770],{snd:null,wait:.5,
      tap(){perform([{to:[590,776]},...logs.map((p,i)=>({to:p,arc:44,time:.42,pose:'jump',end:()=>tone(scale[i+1])})),{stay:.9,pose:'cheer'},{to:[990,772],arc:60,time:.55,pose:'jump',end:()=>play('hinkel')}])}}),
    area('hinkelen',[[1012,700,1654,794]],[1340,690],[1010,752],{wait:.6,
      extra:()=>squares.map((p,i)=>({say:B.numbers[i+1],start(){hero.legs.length=0;perform([{to:p,arc:46,time:.34,pose:'jump',end:()=>play('hinkel',{volume:.6})}],true);E.now.square=[i,E.time()]}})),
      draw(c,q){const k=E.now.square;if(!k||E.time()-k[1]>1.1)return;const [x,y]=squares[k[0]];c.globalAlpha*=1-(E.time()-k[1])/1.1;c.fillStyle='#fff8';c.beginPath();c.ellipse(x,y,46,20,0,0,TAU);c.fill();label(c,String(k[0]+1),x,y-(chosen===2?265:325)-(E.time()-k[1])*30,54,'#e8472c')},z:900}),
    {id:'pomp',x:1794,y:752,z:752,hit:[[1716,590,1880,762]],mark:[1794,574],stand:[1700,776],snd:'pomp',wait:1.4,
      draw(c,q){const on=q.n&&q.act<3.6,a=on?abs(sin(q.act*4.4))*.55*ease(3.6-q.act):0,f=on?ease((q.act-.5)*2)*ease((3.6-q.act)*2):0;
        if(f){c.save();c.globalAlpha*=f;c.lineCap='round';for(const [w,col] of [[15,'#2f86c9'],[11,'#8fd4f7']]){c.lineWidth=w;c.strokeStyle=col;c.beginPath();c.moveTo(1833,684);c.quadraticCurveTo(1838,692,1840,704);c.lineTo(mix(1840,2030,clamp((q.act-.7)*1.5,0,1)),mix(704,745,clamp((q.act-.7)*1.5,0,1)));c.stroke()}for(let i=0;i<7;i++){const k=(q.t*1.4+i/7)%1;oval(c,mix(1842,2032,k),mix(703,745,k)-2,5,2.4,'#fff')}if(q.act>1.4){c.lineWidth=3;c.strokeStyle='#ffffffcc';const k=q.t%1;c.beginPath();c.ellipse(2070,766,20+k*50,5+k*13,0,0,TAU);c.stroke()}c.restore()}
        shadow(c,1794,750,40);c.translate(1794-63,752-154);c.save();c.translate(52,26);c.rotate(-a);piece(c,'zwengel');c.restore();piece(c,'pomp')}},
    {id:'bord',x:2084,y:672,z:672,hit:[[1980,480,2190,682]],mark:[2084,466],stand:[1960,700],snd:'krijt',wait:1,
      extra(q){const w=E.now.letter=B.letters[(q.n*5+3)%B.letters.length];return[B.say.of(w)]},
      draw(c,q){shadow(c,2084,670,96);c.translate(2084-105,672-194);piece(c,'bord');const w=E.now.letter||'aap';
        c.save();c.beginPath();const k=q.n&&q.act<1.1?clamp(q.act/1,0,1):1;c.rect(18,22,170*k,106);c.clip();c.font='900 84px "Comic Sans MS","Chalkboard SE",system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fffbe8';c.fillText(w[0]+(w[0]==='l'?'':''),62,70);c.fillStyle='#ffe08a';c.font='900 34px "Comic Sans MS","Chalkboard SE",system-ui,sans-serif';c.fillText(w,142,112,86);c.restore();if(k===1||q.act>1)card(c,B.same[w]||w,142,62,68)}},
    thing('boeken','boeken',1562,574,{snd:'klik',stand:[1470,640],turn:.03}),
    thing('zonnebloem','zonnebloem',2334,646,{snd:'bij',flat:true,stand:[2200,730],turn:.02,high:8}),
    {id:'xylofoon',x:2282,y:786,z:786,hit:[[2166,652,2400,796]],mark:[2282,640],stand:[2130,784],snd:null,wait:1.9,
      tap(q,p){const n=clamp(Math.floor((p?p[0]-2172:0)/27.5),0,7);E.now.bars=E.time();if(p){tone(scale[n]);E.now.bar=[n,E.time()]}scale.forEach((f,i)=>tone(f,.45+i*.13))},
      draw(c,q){shadow(c,2282,784,100);c.translate(2282-112,786-129);piece(c,'xylofoon');const t=E.time(),i=E.now.bars!==undefined?Math.floor((t-E.now.bars-.45)/.13):-1;if(i>=0&&i<8)glow(c,20+i*25.4,60,34,'#ffffff',.8);if(E.now.bar&&t-E.now.bar[1]<.4)glow(c,20+E.now.bar[0]*25.4,60,44,'#ffffff')}},
  ]};

  // ---- Monkey town -----------------------------------------------------------------------------------------------
  const lianas=q=>(q.act<4&&q.n?.36*ease((4-q.act)/2):.13)*sin(q.t*1.55);
  const lights=[[28,42],[48,36],[68,40],[88,35],[107,43]];
  const balloons=[['rood',-46,-4],['geel',34,-20],['blauw',-8,-52],['groen',-70,-58],['paars',42,-74]];
  const flames=[[0,0],[1,1]];
  const shoes=[['schoen1',74,690],['schoen1',142,690],['schoen0',214,690],['schoen0',278,690],['schoen3',70,738],['schoen3',138,738],['slipper',206,738],['slipper',250,738],['schoen0',74,786],['schoen0',142,786],['schoen3',214,786],['schoen3',280,786]];
  const form=(id,x,y,say_,o)=>({id,x,y,z:y,hit:[[x-56,y-116,x+56,y+8]],mark:[x,y-130],stand:[x,y+24>786?786:y+24],snd:'veer',rate:o,talks:true,
    draw(c,q){const s=size(id),b=hop(q.act,46,3,.34),w=q.talk?sin(q.t*12)*.03:0;shadow(c,x,y,50);c.translate(x,y-b);c.rotate((id==='cirkel'?1:.35)*shake(q.act,1.6,1.4)*.6);c.scale(1+w+(b<3&&q.act<1?.07:0),1-w-(b<3&&q.act<1?.07:0));c.translate(-(s[0]+s[2])/2,-s[3]);piece(c,id)}});
  const apenstad={sky:'#157a72',earth:'#2f6f74',start:[720,690],low:600,things:[
    area('kasteel',[[4,140,410,560]],[224,216],[520,690],{snd:'veer',wait:.9,mute:true,tap(){perform([{to:[500,676]},{to:[320,552],arc:130,time:.65,pose:'jump',k:.72,end:()=>play('veer')},...[250,170,240].map(x=>({to:[x,552],arc:150,time:.62,pose:'jump',k:.72,end:()=>play('veer')})),{to:[520,700],arc:150,time:.8,pose:'jump',end:()=>play('hinkel')}])}}),
    area('buis',[[415,205,590,470],[470,470,620,560],[388,560,500,684]],[500,196],[600,690],{snd:'glijden',wait:3,mute:true,tap(){play('omhoog');perform([{to:[640,690]},{to:[600,300],arc:120,time:.8,pose:'jump',k:.55},{stay:1.15,gone:true,start:()=>play('glijden'),end:()=>play('plop')},{at:[436,640],to:[470,712],arc:46,time:.4,pose:'jump',k:.7},{stay:1,pose:'cheer'}])},
      draw(c,q){if(q.n&&q.act>1.6&&q.act<3.1){const t=(q.act-1.6)/1.4,p=[[560,262],[480,310],[500,392],[560,440],[556,520],[486,566],[445,622]],i=min(5,Math.floor(t*6)),f=t*6-i;glow(c,mix(p[i][0],p[i+1][0],f),mix(p[i][1],p[i+1][1],f),54,'#eaffb0',.75)}}}),
    area('klimrek',[[764,150,1104,520]],[850,140],[980,640],{snd:'omhoog',wait:1.4,tap(){perform([{to:[1016,560],k:.7},{to:[1016,356],time:1.2,k:.56},{stay:1.8,pose:'cheer',k:.56},{to:[1000,660],arc:60,time:.8,pose:'jump',end:()=>play('hinkel')}])}}),
    {id:'aapje',x:676,y:352,z:3,hit:[[610,225,745,364]],mark:[676,210],stand:[690,640],snd:'knabbel',talks:true,
      draw(c,q){c.translate(676,352-hop(q.act,18,2,.3));c.translate(-61,-136);round(c,30,120,sin(q.t*2)*.1,()=>piece(c,'aapje-tail'));piece(c,'aapje');round(c,63,68,sin(q.t*1.5)*.05,()=>piece(c,'aapje-'+(q.act<1.6&&q.t%.3<.15?'zeg':face(q))))}},
    area('golf',[[1126,236,1430,440],[1140,440,1590,672]],[1290,212],[1096,712],{snd:'glijden',wait:2.6,mute:true,tap(){play('omhoog');perform([{to:[1090,712]},{to:[1272,244],arc:110,time:.95,pose:'jump',k:.6},{stay:.25,k:.6,end:()=>play('glijden')},...[0,1,2,3,4,5,6,7].map(i=>{const t=(i+1)/8;return{to:[1272+98*t**1.15,240+424*t],time:.15,even:true,pose:'jump',k:.6+t*.3}}),{to:[1378,730],arc:26,time:.3,pose:'jump',end:()=>play('hinkel')},{stay:.8,pose:'cheer'}])}}),
    {id:'aap',x:1770,y:300,z:4,hit:[[1640,100,1860,360]],mark:[1770,92],stand:[1700,744],snd:'aap',talks:true,wait:1.6,
      draw(c,q){const a=lianas(q);c.translate(1784,-60);c.rotate(a);rope(c,[[0,0],[4,60],[-3,110],[0,170]],'#6fae3f',7);c.translate(-131,163);round(c,50,135,sin(q.t*2.2)*.16,()=>piece(c,'aap-tail'));piece(c,'aap');round(c,80,88,-a*.8+sin(q.t*1.3)*.05,()=>piece(c,'aap-'+face(q)))}},
    area('ballenbak',[[1534,400,1950,708]],[1850,392],[1700,744],{snd:'plop',wait:1.3,mute:true,tap(){perform([{to:[1700,744]},{to:[1780,626],arc:190,time:.75,pose:'jump',k:.72,clip:622,end:()=>{play('plop');spray(26,i=>({dot:hues[i%7],r:13,ball:true,x:1780+(Math.random()-.5)*160,y:600,vx:(Math.random()-.5)*420,vy:-260-Math.random()*300,g:900,life:1.1}))}},{to:[1780,668],time:.3,k:.72,clip:622},{to:[1700,664],time:.8,k:.72,clip:622,bob:12,end:()=>play('plop')},{to:[1860,664],time:1.2,k:.72,clip:622,bob:12},{to:[1700,748],arc:240,time:.8,pose:'jump',end:()=>play('hinkel')}])}}),
    area('bar',[[2150,300,2400,560]],[2340,214],[2050,690],{snd:'water',draw(c,q){if(q.n&&q.act<2.2)for(let i=0;i<5;i++){const k=(q.act*1.1+i*.2)%1;oval(c,2282+(i%2)*40,430-k*70,5*(1-k)+2,5*(1-k)+2,'#ffffffbb')}}}),
    pet('papegaai','papegaai',2150,230,{flat:true,snd:'krijs',stand:[2050,690],rate:1.28,z:5,up:0,mark:[2150,66]}),
    {id:'ballonnen',x:2052,y:480,z:6,hit:[[1966,330,2122,600]],mark:[2046,318],stand:[1990,744],snd:'glijden',
      draw(c,q){balloons.forEach(([k,x,y],i)=>{const off=q.n&&(q.n-1)%5===i&&q.act<3.6?q.act*150+q.act**2*40:0,back=q.n&&(q.n-1)%5===i&&q.act>=3.6?ease((q.act-3.6)*2):1;c.save();c.translate(2052+x+sin(q.t*1.1+i)*5+(off?sin(q.t*3)*16:0),500+y-off);c.scale(back,back);if(!off)rope(c,[[0,0],[-x*.5,70],[-x,150-y]],'#7a5a5a',1.4);c.rotate(sin(q.t*.9+i*2)*.05);c.translate(-32,-76);piece(c,'ballon-'+k);c.restore()})}},
    {id:'schoenen',x:170,y:786,z:786,hit:[[18,622,332,796]],mark:[186,606],stand:[400,752],snd:'stempel',
      draw(c,q){shoes.forEach(([n,x,y],i)=>{const s=size(n);c.save();c.translate(x,y+1-hop(q.act-i*.07,22,2,.26));c.translate(-(s[0]+s[2])/2,-s[3]);piece(c,n);c.restore()})}},
    form('cirkel',566,776,0,1.12),form('vierkant',684,782,0,.94),form('driehoek',796,770,0,1.22),
    area('trampoline',[[822,664,1102,780]],[960,650],[800,730],{snd:'veer',mute:true,wait:.8,z:717,tap(){perform([{to:[822,744]},{to:[960,722],arc:110,time:.55,pose:'jump',k:.9,end:()=>play('veer')},...[190,260,300,240].map(h=>({to:[960,722],arc:h,time:.82,pose:'jump',k:.9,end:()=>play('veer')})),{to:[1130,752],arc:130,time:.6,pose:'jump',end:()=>play('hinkel')}])}}),
    thing('trommels','trommels',1262,786,{snd:'trommel',stand:[1150,776],high:10,turn:.03}),
    {id:'taart',x:2224,y:782,z:782,hit:[[2084,560,2366,790]],mark:[2224,548],stand:[2050,776],snd:'blaas',wait:.8,
      draw(c,q){shadow(c,2224,780,130);c.save();c.translate(2224,782);stand(c,'tafel');c.restore();c.translate(2224-66,782-104-117+18);piece(c,'taart');const out=q.n&&q.act>.35&&q.act<4;
        lights.forEach(([x,y],i)=>{line(c,[[x,y],[x,y-22]],'#3a241c',8);line(c,[[x,y],[x,y-22]],['#3a92e6','#ffd83f','#46b551','#a269d8','#ff8f2d'][i],5.4);if(!out){const f=1+.16*sin(q.t*13+i*2);glow(c,x,y-32,22,'#ffd23f',.7);oval(c,x+sin(q.t*9+i)*.8,y-32,4.2,8*f,'#ff9a2e');oval(c,x,y-30,2.2,4.6*f,'#fff3a8')}else if(q.act<2){c.save();c.globalAlpha*=.5*(1-(q.act-.35)/1.65);oval(c,x+sin(q.act*6+i)*6,y-34-q.act*26,6+q.act*4,5+q.act*3,'#ffffff');c.restore()}})}},
  ]};

  // ---- The farm --------------------------------------------------------------------------------------------------
  const pond=q=>1650+sin(q.t*.22)*104;
  const boerderij={sky:'#2f97f6',earth:'#7a5232',start:[560,676],low:600,things:[
    {id:'molen',x:1452,y:270,z:1,hit:[[1356,160,1548,450]],mark:[1452,120],stand:[1420,640],snd:'wind',
      draw(c,q){q.turn=(q.turn||0)+q.dt*(.35+(q.n&&q.act<6?5.5*ease(q.act)*ease((6-q.act)/3):0));c.translate(1452,268);c.rotate(q.turn);c.translate(-128,-128);piece(c,'wieken')}},
    area('hooi',[[940,500,1092,592]],[930,470],[1040,640],{snd:'ritsel',tap:()=>spray(24,()=>({name:'stro',x:960+Math.random()*120,y:520+Math.random()*50,vx:(Math.random()-.5)*190,vy:-90-Math.random()*150,g:300,spin:(Math.random()-.5)*9,life:1.5}))}),
    friend('konijn','konijn',1016,492,84,{z:3,snd:'snuffel',stand:[1060,640]}),
    {id:'ezel',x:746,y:470,z:2,hit:[[692,352,802,520]],mark:[746,336],stand:[752,616],snd:'ezel',talks:true,wait:2.2,
      draw(c,q){c.beginPath();c.rect(660,300,180,146);c.clip();c.translate(746,474);c.scale(.84,.84);c.translate(-47,-157);piece(c,'ezel');round(c,50,110,sin(q.t*1.2)*.05+(q.talk?.1*sin(q.t*7):0),()=>piece(c,'ezel-'+face(q)))}},
    beast('koe',1566,582,[196,96],{snd:'koe',rate:.88,wait:1.6,stand:[1440,640],up:66,mark:[1600,350]}),
    beast('haan',2020,319,[78,74],{flat:true,z:3,snd:'haan',wait:1.8,up:22,stand:[1900,640],nod:.05}),
    {id:'kraan',x:640,y:616,z:616,hit:[[574,470,706,626]],mark:[640,454],stand:[560,668],snd:'water',wait:1.4,
      draw(c,q){shadow(c,640,614,44);c.translate(640-62,616-144);piece(c,'kraan');if(q.n&&q.act<2.6){c.lineCap='round';line(c,[[82,52],[82,84]],'#4fb0e6',8);line(c,[[82,52],[82,84]],'#c9ecfb',4);for(let i=0;i<4;i++){const k=(q.act*2+i/4)%1;oval(c,82+(i-1.5)*9,84-sin(k*PI)*10,3,3,'#e3f4fb')}}}},
    thing('melkbus','melkbus',540,612,{snd:'klik',stand:[470,672],turn:.09}),
    {id:'tractor',x:352,y:640,z:640,hit:[[206,440,500,648]],mark:[352,420],stand:[540,676],snd:'tractor',wait:1.9,
      tap:q=>ride(5,()=>({x:300,y:566+sin(q.t*46)*1.6,r:0,k:.66,pose:'ground',z:639.5}),[540,690]),
      draw(c,q){const on=q.n&&q.act<5,j=on?sin(q.t*46)*1.8:0,roll=on?sin(q.act*1.25)*.6:0;shadow(c,352,638,150);
        if(on)for(let i=0;i<4;i++){const k=(q.act*.9+i/4)%1;c.save();c.globalAlpha*=(1-k)*.55;oval(c,408+k*26+sin(i)*4,470-k*84,9+k*20,8+k*17,'#e9eef2');c.restore()}
        c.translate(352-150,640-208);c.save();c.translate(0,j);piece(c,'tractor');c.restore();round(c,88,142,roll,()=>{c.translate(22,76);piece(c,'wiel')});round(c,244,170,roll*1.7,()=>{c.translate(206,132);piece(c,'wieltje')})}},
    beast('geit',1236,694,[132,72],{snd:'geit',wait:1.2,stand:[1370,770],up:56}),
    beast('varken',778,772,[180,102],{snd:'varken',rate:.92,wait:1.3,stand:[1040,776],up:44,tap:()=>spray(16,()=>({dot:['#6d4a2c','#8a5f3a','#5c3b22'][Math.floor(Math.random()*3)],r:5+Math.random()*7,x:700+Math.random()*150,y:766,vx:(Math.random()-.5)*300,vy:-120-Math.random()*200,g:760,life:.8}))}),
    beast('schaap',392,786,[166,88],{snd:'schaap',rate:1.08,wait:1.5,stand:[540,776],up:44}),
    {id:'eend',x:1650,y:738,z:738,hit:[[0,0,0,0]],mark:[1650,610],stand:[1880,770],snd:'eend',talks:true,wait:1.3,at:q=>[pond(q)+10,694],span:[94,66],
      draw(c,q){const x=pond(q),d=cos(q.t*.22)>0?1:-1;c.save();c.strokeStyle='#ffffffaa';c.lineWidth=3;for(let i=0;i<2;i++){const k=(q.t*.5+i*.5)%1;c.globalAlpha=.6*(1-k);c.beginPath();c.ellipse(x,741,70+k*46,10+k*9,0,0,TAU);c.stroke()}c.restore();
        c.translate(x,738+sin(q.t*2)*2.4-hop(q.act,16));c.scale(d,1);c.rotate(sin(q.t*1.6)*.02);c.translate(-92,-140);piece(c,'eend');round(c,146,90,sin(q.t*1.3)*.04,()=>piece(c,'eend-'+face(q)))}},
    beast('kip',2098,636,[78,66],{snd:'kip',rate:1.2,wait:1.6,stand:[2010,672],up:36,nod:.09}),
    {id:'kuikens',x:2262,y:656,z:656,hit:[[2168,576,2350,668]],mark:[2256,560],stand:[2130,690],snd:'kuiken',
      draw(c,q){[[2196,646],[2248,658],[2304,648]].forEach(([x,y],i)=>{const w=sin(q.t*.7+i*2)*12;c.save();shadow(c,x+w,y,22);c.translate(x+w,y-hop(q.act-i*.12,26,3,.24)-abs(sin(q.t*5+i))*2);c.rotate(q.t%3.2<.5&&!q.talk?.25*sin(q.t%3.2/.5*PI):0);stand(c,q.talk&&(q.t*6+i)%2<1?'kuiken-zeg':'kuiken');c.restore()})}},
    thing('eieren','eieren',1948,712,{snd:'plop',stand:[1870,770],turn:.06,high:8}),
    {id:'bijen',x:2322,y:566,z:566,hit:[[2246,420,2400,574]],mark:[2322,406],stand:[2230,606],snd:'bij',wait:1.2,
      draw(c,q){shadow(c,2322,562,62);c.save();c.translate(2322,566);c.rotate(shake(q.act,5)*.03);stand(c,'bijenkorf');c.restore();
        const wild=q.n&&q.act<4?1.7:1;for(let i=0;i<5;i++){const a=q.t*(1.1+i*.13)*(i%2?1:-1)+i*1.4,x=2318+cos(a)*(66+i*9)*wild,y=486+sin(a*1.3)*(34+i*5)*wild;c.save();c.translate(x,y);if(-sin(a)*(i%2?1:-1)<0)c.scale(-1,1);for(const s of [0,8]){c.save();c.translate(12+s,6);c.scale(1,.45+.55*abs(sin(q.t*34+i)));piece(c,'bijvleugel');c.restore()}piece(c,'bij');c.restore()}}},
    {id:'wortel',x:2255,y:738,z:739,hit:[[2100,684,2400,716],[2232,716,2264,784]],mark:[2250,668],stand:[1990,790],snd:'plop',
      draw(c,q){if(!q.n||q.act>2.4)return;[[2122,0],[2255,.15],[2368,.3]].forEach(([x,d])=>{const t=q.act-d;if(t<0||t>1.9)return;const h=sin(clamp(t/1.9,0,1)*PI)*92;c.save();c.beginPath();c.rect(x-60,560,120,178);c.clip();c.translate(x,738+72-h*1.5);c.rotate(sin(t*8)*.12);piece(c,'wortel');c.restore()})}},
    area('pompoen',[[1992,712,2110,790],[2128,712,2232,790],[2264,712,2360,790]],[2180,700],[1950,790],{snd:'plop',z:760,
      draw(c,q){if(q.n&&q.act<1)for(const x of [2060,2180,2310]){const s=hop(q.act,1,2,.4);c.save();c.globalAlpha*=s*.6;glow(c,x,750,90,'#fff3a8');c.restore()}},tap:()=>spray(15,i=>({dot:'#ffe98c',star:true,r:12+Math.random()*8,x:[2060,2180,2310][i%3]+(Math.random()-.5)*70,y:730,vx:(Math.random()-.5)*150,vy:-110-Math.random()*110,g:200,life:1}))}),
  ]};
  const B=LearnBank,all={straat,speeltuin,school,apenstad,boerderij};
  for(const p in all)for(const t of all[p].things){t.place=p;t.name=B.facts[p][t.id]?.[0];t.facts=B.facts[p][t.id]?.slice(1)||[]}
  return all;
};
