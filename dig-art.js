'use strict';
// Graven, part 1. All drawings: Bobbie and his gear, treasures, friends and the shop.
// assets/graven.webp holds Bobbie in loose parts, so his paws can scoop and his tail can spin.
const DigArt=(()=>{
  /* ---- Bobbie ---------------------------------------------------------------------------- */
  // Part of the sheet, then the point in Bobbie's own drawing where its top left corner belongs.
  const parts={
    body:[0,108,172,144,70,90],head:[176,108,189,113,87,11],sleep:[369,108,189,113,87,11],
    tail:[0,256,89,94,10,66],near:[93,256,72,38,-15,-15.5],far:[169,256,57,31,-12,-14],
    mast:[230,256,168,110],blade:[402,256,122,52],soft:[0,370,122,52]
  };
  const joint={neck:[205,102],tail:[86,136],near:[206,157],far:[224,150]};
  function part(c,name){const [x,y,w,h,u,v]=parts[name];c.drawImage(art.graven,x,y,w,h,u,v,w,h)}
  function turn(c,[x,y],angle,draw){c.save();c.translate(x,y);c.rotate(angle);c.translate(-x,-y);draw();c.restore()}
  const gearColors={
    helm:[['#ffe676','#ffb81c','#d97706'],['#8fe0ff','#2f8ff0','#1553b5'],['#ff9ac5','#f0357f','#a51255'],['#c9b3ff','#8453e0','#4f2ba3'],['#fff3a8','#ffcf2e','#e08700']],
    sack:[['#d99a5b','#a8642f','#6f3d1c'],['#8ad36a','#3f9e45','#1f6a33'],['#6fc3ff','#2f7fe0','#17499c'],['#ff9ac5','#e2387f','#981650'],['#ffe27a','#f5a81f','#b05f07']]
  };
  // The helmet sits on the skull of the running head. Level 0 to 4 changes its color.
  function helmet(c,level,t,glow=1){
    const [a,b,d]=gearColors.helm[level];
    c.save();c.translate(204,24);c.rotate(-.36);
    shape(c,'M-31 9 Q-33 -23 -2 -25 Q28 -24 29 6 Q-2 13 -31 9Z',band(c,-14,-25,10,12,[a,b,d]),'#4a2414',2.6);
    shape(c,'M-7 -24 Q-9 -6 -6 9 L5 9 Q6 -8 4 -24Z',band(c,0,-25,0,10,['#fffdf0aa','#ffffff22']),null);
    shape(c,'M-34 6 Q-3 15 33 3 Q43 3 44 8 Q22 19 -10 18 Q-33 16 -34 6Z',band(c,0,2,0,18,[a,d]),'#4a2414',2.4);
    if(level===4)star(c,-19,-7,17);
    oval(c,26,-8,10.5,10.5,'#6b6f86','#2c2038',2.4);oval(c,27.5,-8,7,7.4,'#fffbd0','#fff',1.4);
    c.restore();
    if(glow>0){
      c.save();c.globalCompositeOperation='lighter';c.translate(226,6);
      const g=c.createRadialGradient(0,0,1,0,0,30);g.addColorStop(0,'rgba(255,244,190,'+.75*glow+')');g.addColorStop(1,'rgba(255,220,120,0)');
      c.fillStyle=g;c.fillRect(-30,-30,60,60);c.restore();
    }
  }
  // Fill runs from 0, empty, to 1, bulging.
  function sack(c,level,fill,strap=true){
    const [a,b,d]=gearColors.sack[level],k=1+.09*level,p=fill*7;
    c.save();c.lineCap='round';
    if(strap)for(const [w,color] of [[11,'#35181a'],[7.5,d]]){c.beginPath();c.moveTo(126,112);c.quadraticCurveTo(133,146,143,172);c.lineWidth=w;c.strokeStyle=color;c.stroke()}
    c.translate(122,108);c.rotate(-.13);c.scale(k,k);
    shape(c,'M-26 1 Q-33 '+(-24-p)+' -21 '+(-31-p)+' Q0 '+(-39-p*1.5)+' 20 '+(-32-p)+' Q34 '+(-25-p)+' 28 0 Q2 9 -26 1Z',band(c,-14,-38,12,6,[a,b,d]),'#35181a',2.8);
    shape(c,'M-24 '+(-20-p*.6)+' Q-23 '+(-34-p)+' 0 '+(-36-p*1.4)+' Q24 '+(-34-p)+' 27 '+(-19-p*.6)+' Q3 '+(-8-p*.5)+' -24 '+(-20-p*.6)+'Z',band(c,0,-38,0,-9,[a,b]),'#35181a',2.4);
    panel(c,-5,-17-p*.5,10,13,3,'#ffd95e','#35181a',2);
    oval(c,-14,-29-p,5,2.6,'#ffffff77');c.restore();
  }
  // His tail as a helicopter. Two pieces, both bent from the painted tail: a mast that grows out of his back,
  // and a blade of the same fur that whirls around the top of it. Turning only squeezes the blade sideways.
  const tints=['#ffe3a6','#9be4ff','#b6f58a','#ffb0d6','#fff3a8'];
  function rotor(c,t,power,level=0){
    const q=t*31,R=108,flat=.21;
    const cell=(name,x,y)=>{const [u,v,w,h]=parts[name];c.drawImage(art.graven,u,v,w,h,x,y,w,h)};
    const blades=front=>{for(const k of [3,2,1,0]){
      const a=q-k*.42,wide=Math.cos(a);if((Math.sin(a)>0)!==front)continue;
      c.save();c.globalAlpha*=[1,.55,.34,.18][k];c.transform((wide<0?-1:1)*Math.max(.26,Math.abs(wide)),Math.sin(a)*flat,0,1,0,0);cell(k?'soft':'blade',-8,-34);c.restore();
    }};
    c.save();c.translate(...joint.tail);c.rotate(.022*Math.sin(t*6));
    c.save();c.translate(30,-136);blades(false);
    if(power>.2){
      const g=c.createRadialGradient(0,0,.12,0,0,1);
      for(const [at,color] of [[0,'#3a262000'],[.42,'#8a5b3440'],[.8,(level?tints[level]:'#f0a950')+'78'],[.95,tints[level]+'d0'],[1,tints[level]+'00']])g.addColorStop(at,color);
      c.save();c.globalAlpha*=clamp(power,0,1);c.scale(R,R*flat);oval(c,0,0,1,1,g);c.lineCap='round';c.lineWidth=.055;
      for(let i=0;i<3;i++){c.beginPath();c.arc(0,0,.95-.14*i,q*.9+i*2.1,q*.9+i*2.1+1.15);c.strokeStyle=(level===4?hues[(i*2+1)%7]:'#fffbe8')+['f2','cc','99'][i];c.stroke()}
      c.restore();
    }
    c.restore();
    c.save();c.rotate(-Math.PI/2);cell('mast',-16,-64);c.restore();
    c.translate(30,-136);blades(true);c.restore();
  }
  // Tail, and the three painted poses that Bobbie shares with the other games. Each has a place for his gear.
  const poseGear=[
    {box:[14,925,266,267],feet:140,helm:[-26,6,.02],sack:[-22,56,-.46],s:.0032},{box:[300,951,329,197],feet:176,helm:[38,2,0],sack:[12,-7,.09],s:.00345},
    {box:[646,931,286,243],feet:150,helm:[0,0,0],sack:[0,0,0],s:.0035},{box:[960,872,273,350],feet:122,helm:[-54,21,-.46],sack:[-11,83,-.66],s:.0029}
  ];
  // x and y are the middle of the tile and the drawing is about one tile of size T long.
  // Moves: sit, run, dig, fly, fall, sleep and cheer. Tilt turns the whole dog, nose down when positive.
  function dog(c,x,y,T,{move='sit',dir=1,tilt=0,t=0,walk=0,gear=[0,0,0],fill=0,power=1,nod=0,lamp=1,hover=false}={}){
    const [helm,bag,claws,tail=0]=gear;
    c.save();c.translate(x,y);c.scale(dir*T,T);c.rotate(tilt);
    if(move==='sit'||move==='run'||move==='cheer'){
      const k=move==='sit'?0:move==='cheer'?3:Math.sin(walk)>0?1:2,{box,feet,helm:[hx,hy,ha],sack:[sx,sy,sa],s}=poseGear[k],[bx,by,w,h]=box;
      // Feet on the floor of the tile, at .42 below its middle.
      const hop=move==='run'?Math.max(0,Math.sin(walk))*.07:move==='cheer'?Math.abs(Math.sin(t*7))*.1:0,breath=move==='sit'?1+.012*Math.sin(t*6):1;
      c.translate(0,.42-hop);c.scale(s,s*breath);c.translate(-feet,-h);
      c.drawImage(art.poses,bx,by,w,h,0,0,w,h);
      c.save();c.translate(sx+122,sy+108);c.rotate(sa);c.translate(-122,-108);sack(c,bag,fill);c.restore();
      c.save();c.translate(hx+204,hy+24);c.rotate(ha);c.translate(-204,-24);helmet(c,helm,t,lamp);c.restore();
      c.restore();return;
    }
    const s=.0035;c.scale(s,s);c.translate(-150,-128);
    const beat=t*27,dig=move==='dig',fly=move==='fly',fall=move==='fall',asleep=move==='sleep';
    const leg=(k,phase)=>dig?.12+.98*Math.sin(beat+phase)-.16*Math.sin(2*beat+phase):fly?1.02+.16*Math.sin(t*5+phase):fall?-.25+.2*Math.sin(t*9+phase):1.05+.05*Math.sin(t*2+phase);
    const headTurn=nod+(dig?.10+.055*Math.sin(beat):fly?-.24+.03*Math.sin(t*5):fall?.20+.04*Math.sin(t*11):asleep?.42+.03*Math.sin(t*1.6):0);
    if(fly||hover)rotor(c,t,power,tail);
    else turn(c,joint.tail,dig?.12+.26*Math.sin(t*21):fall?.5+.1*Math.sin(t*12):asleep?-.35:.1*Math.sin(t*8),()=>part(c,'tail'));
    const paw=(name,phase)=>{
      const a=leg(name,phase);
      c.save();c.translate(...joint[name]);
      if(dig){c.save();c.globalAlpha*=.28;c.rotate(leg(name,phase-.55));part(c,name);c.restore()}
      c.rotate(a);part(c,name);if(claws)claw(c,claws,name==='near');c.restore();
    };
    paw('far',Math.PI);
    turn(c,joint.neck,headTurn,()=>{part(c,asleep?'sleep':'head');helmet(c,helm,t,lamp)});
    part(c,'body');sack(c,bag,fill);paw('near',0);
    c.restore();
  }
  // Digging claws, from blue steel to a rainbow of diamond.
  function claw(c,level,near){
    const [a,b]=[['#fff','#fff'],['#dff1ff','#3f8fe0'],['#ffffff','#9aa7bf'],['#fff6b0','#f0a010'],['#e8fcff','#7f6bff']][level],k=near?1:.86;
    c.save();c.translate(near?50:41,near?14:4);c.rotate(.28);c.scale(k,k);
    for(const y of [-10,-1,8])shape(c,'M-4 '+(y-5)+' Q10 '+(y-6)+' 19 '+(y+3)+' Q8 '+(y+5)+' -4 '+(y+4)+'Z',band(c,-4,y,18,y,[b,a]),'#2b2347',2);
    shape(c,'M-9 -17 Q0 -19 1 -9 L0 9 Q-1 15 -9 14 Q-13 0 -9 -17Z',band(c,0,-17,0,14,[a,b]),'#2b2347',2.2);
    if(level===4)oval(c,-5,-2,3.4,3.4,'#ff5fa8','#fff',1.2);
    c.restore();
  }

  /* ---- Treasures ------------------------------------------------------------------------- */
  // All of these are drawn around 0,0 in a square of 100, the size of one tile.
  const LINE='#2b1230';
  function glint(c,x,y,r,t=0){sparkle(c,x,y,r*(1+.18*Math.sin(t*5)),'#fff');}
  // Several simple forms become one outline.
  function blob(c,parts,fill,width=8,line=LINE){
    c.lineJoin=c.lineCap='round';c.strokeStyle=line;c.lineWidth=width;
    const paths=parts.map(p=>{const q=new Path2D();p.length===3?q.arc(...p,0,TAU):p.length===5?q.roundRect(...p):q.addPath(new Path2D(p[0]));return q});
    for(const q of paths)c.stroke(q);c.fillStyle=fill;for(const q of paths)c.fill(q);
  }
  function bone(c,colors=['#ffffff','#fff3d3','#e3bf8a'],line='#4b2a20'){
    c.save();c.rotate(-.62);
    blob(c,[[-27,-9,11.5],[-29,8,11],[27,-8,11],[29,9,11.5],[-27,-8,54,16,3]],band(c,0,-20,0,20,colors),8,line);
    c.lineCap='round';c.lineWidth=4;c.strokeStyle='#ffffffcc';c.beginPath();c.moveTo(-17,-3);c.lineTo(15,-3);c.stroke();
    oval(c,-29,-13,4.5,3,'#fff');oval(c,25,-13,4,2.6,'#fff');c.restore();
  }
  function marble(c){
    const g=c.createRadialGradient(-9,-11,2,0,0,29);g.addColorStop(0,'#e6fffb');g.addColorStop(.45,'#5ed8d0');g.addColorStop(1,'#0f7c98');
    oval(c,0,0,28,28,g,LINE,4);c.save();c.beginPath();c.arc(0,0,25.5,0,TAU);c.clip();
    for(const [a,color,w] of [[0,'#ff5d9e',9],[.42,'#ffd84a',7],[-.4,'#ffffffdd',4]]){c.save();c.rotate(a-.5);c.beginPath();c.moveTo(-30,-8);c.bezierCurveTo(-8,-28,8,26,30,8);c.lineWidth=w;c.strokeStyle=color;c.stroke();c.restore()}
    c.restore();oval(c,-10,-13,8,5,'#ffffffe6');oval(c,12,13,6,3.4,'#ffffff66');
  }
  function coin(c,mark='star'){
    oval(c,1.5,3,29,29,'#a85a08',LINE,4);oval(c,-1,-1,28,28,band(c,-18,-22,18,22,['#fff6a6','#ffd23c','#f09a12']),'#a3570a',2.4);
    oval(c,-1,-1,21,21,band(c,-14,-18,14,18,['#ffc531','#ffe67a']),'#d98311',2.4);
    if(mark==='star')star(c,-1,-1.5,36);else paw(c,-1,1,.62,'#b9660b');
    c.lineCap='round';c.lineWidth=3.4;c.strokeStyle='#fffde0';c.beginPath();c.arc(-1,-1,24.6,3.5,4.5);c.stroke();
  }
  function paw(c,x,y,k,color){c.save();c.translate(x,y);c.scale(k,k);c.fillStyle=color;c.beginPath();c.ellipse(0,9,14,11.5,0,0,TAU);for(const [u,v,r] of [[-18,-4,6.6],[-7,-15,7.4],[7,-15,7.4],[18,-4,6.6]]){c.moveTo(u+r,v);c.ellipse(u,v,r*.86,r*1.16,u*.02,0,TAU)}c.fill();c.restore()}
  function ammonite(c){
    c.save();c.translate(-3,2);c.rotate(-.5);
    const all=Array.from({length:46},(_,i)=>{const a=.3-i*.27,r=22.5*Math.pow(.958,i);return [Math.cos(a)*r,Math.sin(a)*r,r*.46]});
    blob(c,all.slice(0,25),'#d98d4e',8);
    all.reverse().forEach(([x,y,r],i)=>{const g=c.createRadialGradient(x-r*.3,y-r*.5,r*.1,x,y,r*1.05),odd=i%4>1;g.addColorStop(0,odd?'#fff3d8':'#ffdcaa');g.addColorStop(1,odd?'#e2a067':'#bf7040');oval(c,x,y,r,r,g)});
    c.strokeStyle='#8a4527aa';c.lineWidth=1.5;c.lineCap='round';
    all.slice().reverse().forEach(([x,y,r],i)=>{if(i%2)return;const a=.3-i*.27,k=.86;c.beginPath();c.moveTo(x-Math.cos(a)*r*k,y-Math.sin(a)*r*k);c.quadraticCurveTo(x+Math.sin(a)*r*.5,y-Math.cos(a)*r*.5,x+Math.cos(a)*r*k,y+Math.sin(a)*r*k);c.stroke()});
    oval(c,0,0,3,3,'#8a4527');oval(c,24,3,6,8.4,'#8a4527','#5d2a18',1.6);c.restore();
  }
  function amber(c){
    shape(c,'M-4 -31 C14 -34 30 -18 29 3 C28 23 12 32 -5 30 C-24 28 -32 12 -29 -5 C-27 -20 -18 -29 -4 -31Z',band(c,-16,-28,14,30,['#ffe78a','#ffae24','#d95f08']),LINE,4);
    c.save();c.globalAlpha=.78;c.translate(1,3);c.rotate(.5);
    for(const a of [-.55,.55]){c.save();c.rotate(a);oval(c,0,-11,4.4,11,'#fff3c4aa','#7a3708',1.3);c.restore()}
    oval(c,0,3,4,11,'#6d2f0a');oval(c,0,-9,4.6,4.4,'#6d2f0a');c.lineWidth=1.8;c.strokeStyle='#6d2f0a';for(const y of [-1,4,9]){c.beginPath();c.moveTo(-9,y+3);c.lineTo(0,y);c.lineTo(9,y+3);c.stroke()}
    c.restore();oval(c,-12,-18,9,4.6,'#fffbe0d9');oval(c,15,17,5,8,'#fff0a066');
  }
  // Cut stones. Each facet catches the light in its own way.
  function gem(c,outer,inner,colors,flash=true){
    c.lineJoin='round';const n=outer.length,trace=pts=>{c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath()};
    trace(outer);c.lineWidth=8;c.strokeStyle=LINE;c.stroke();
    outer.forEach((p,i)=>{
      const q=outer[(i+1)%n],a=Math.atan2((p[1]+q[1])/2,(p[0]+q[0])/2),light=.5-.5*Math.cos(a-2.2-Math.PI)*-1;
      trace([p,q,inner[(i+1)%n],inner[i]]);c.fillStyle=colors[clamp(Math.round((1-light)*(colors.length-1)+(i%2?.6:-.4)),0,colors.length-1)];c.fill();c.lineWidth=1;c.strokeStyle='#ffffff66';c.stroke();
    });
    trace(inner);const ys=inner.map(p=>p[1]),y0=Math.min(...ys),y1=Math.max(...ys);c.fillStyle=band(c,-14,y0,14,y1,[colors[0],colors[Math.floor(colors.length/2)],colors[1]]);c.fill();c.lineWidth=1.6;c.strokeStyle='#ffffffaa';c.stroke();
    if(flash){c.save();trace(inner);c.clip();c.beginPath();c.moveTo(-20,y1);c.lineTo(-6,y0);c.lineTo(3,y0);c.lineTo(-11,y1);c.closePath();c.fillStyle='#ffffff77';c.fill();c.restore()}
  }
  const ring=(n,rx,ry,turn=0,dy=0)=>Array.from({length:n},(_,i)=>{const a=turn+TAU*i/n;return [Math.cos(a)*rx,Math.sin(a)*ry+dy]});
  function emerald(c){const o=(w,h,k,dy=0)=>[[-w+k,-h+dy],[w-k,-h+dy],[w,-h+k+dy],[w,h-k+dy],[w-k,h+dy],[-w+k,h+dy],[-w,h-k+dy],[-w,-h+k+dy]];gem(c,o(24,30,10),o(13,18,6,-1),['#d9ffe2','#8cf3ae','#3dd67c','#13a457','#057a45'])}
  function sapphire(c){gem(c,ring(10,30,29,.31),ring(10,16.5,15,.31,-3),['#e3f4ff','#9bd3ff','#4a9dff','#1f63e6','#1238a8'])}
  function ruby(c){
    const pts=[[0,-15],[10,-25],[21,-26],[30,-17],[30,-3],[20,13],[0,31],[-20,13],[-30,-3],[-30,-17],[-21,-26],[-10,-25]];
    gem(c,pts,pts.map(([x,y])=>[x*.56,y*.52-2]),['#ffe0ea','#ff9dbb','#ff4b7d','#e01850','#a00738']);
  }
  function diamond(c){
    const f=(pts,fill)=>{c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();if(fill){c.fillStyle=fill;c.fill();c.lineWidth=1.3;c.strokeStyle='#ffffffcc';c.stroke()}};
    c.save();c.translate(0,-2);c.scale(1.06,1.06);c.lineJoin='round';
    f([[-19,-25],[19,-25],[35,-6],[0,33],[-35,-6]]);c.lineWidth=8;c.strokeStyle=LINE;c.stroke();
    f([[-19,-25],[-35,-6],[-15,-6]],'#c9f1ff');f([[-19,-25],[0,-25],[-15,-6]],'#ffffff');f([[0,-25],[-15,-6],[15,-6]],'#e4f8ff');f([[0,-25],[19,-25],[15,-6]],'#b5e6ff');f([[19,-25],[35,-6],[15,-6]],'#7fc9f7');
    f([[-35,-6],[-15,-6],[0,33]],'#9be0ff');f([[-15,-6],[15,-6],[0,33]],'#e9fbff');f([[15,-6],[35,-6],[0,33]],'#58a9ee');
    f([[-15,-6],[0,-6],[0,33]],'#ffffffaa');f([[-12,-22],[-3,-22],[-13,-9],[-20,-9]],'#ffd9f3');c.restore();
  }
  function prism(c,x,y,w,h,tilt,k){
    c.save();c.translate(x,y);c.rotate(tilt);c.lineJoin='round';
    const poly=(pts,fill)=>{c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();if(fill){c.fillStyle=fill;c.fill()}};
    poly([[-w,0],[-w,-h+w],[0,-h],[w,-h+w],[w,0]]);c.lineWidth=7;c.strokeStyle=LINE;c.stroke();
    const list=hues.slice(k).concat(hues.slice(0,k));
    c.fillStyle=band(c,0,-h,0,0,list);c.fill();
    poly([[-w,0],[-w,-h+w],[0,-h],[-w*.15,-h+w*1.25],[-w*.15,0]],'#ffffff70');poly([[w*.5,0],[w*.5,-h+w*1.2],[0,-h],[w,-h+w],[w,0]],'#3a1a7033');
    c.lineWidth=1.6;c.strokeStyle='#ffffffcc';c.beginPath();c.moveTo(-w*.15,0);c.lineTo(-w*.15,-h+w*1.25);c.lineTo(0,-h);c.moveTo(-w,-h+w);c.lineTo(-w*.15,-h+w*1.25);c.lineTo(w*.5,-h+w*1.2);c.lineTo(w,-h+w);c.stroke();c.restore();
  }
  function crystal(c){prism(c,-14,26,9,40,-.5,2);prism(c,15,26,9.5,43,.46,4);prism(c,0,29,12,62,0,0)}
  function cookie(c,level=0,eaten=0){
    c.save();const p=new Path2D();for(let i=0;i<=72;i++){const a=TAU*i/72,r=28+1.9*Math.cos(a*12);p[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}p.closePath();
    c.lineJoin='round';c.fillStyle='#a8601f';c.fill(p);c.lineWidth=5;c.strokeStyle=LINE;c.stroke(p);
    c.save();c.translate(-1,-1.5);c.scale(.95,.95);c.fillStyle=band(c,-14,-24,14,26,['#ffdc97','#f2ac4e','#cf7a2a']);c.fill(p);c.restore();
    const icing=[null,['#ffd3ea','#ff7fba'],['#d2f1ff','#5db9ff'],['#e9d5ff','#a873ff'],null][level];
    if(icing||level===4){oval(c,-1,-1.5,20.5,20,icing?band(c,0,-20,0,20,icing):band(c,-20,-8,20,12),'#ffffffaa',2)}
    paw(c,-1,0,.68,level?'#fffdf2':'#8f4a17');
    if(level>1)for(let i=0;i<9;i++){const a=i*2.4,r=12+i%3*3.4;c.save();c.translate(Math.cos(a)*r*1.2-1,Math.sin(a)*r*1.2-1);c.rotate(a*2);c.fillStyle=hues[(i*3+level)%7];c.fillRect(-3.4,-1.2,6.8,2.4);c.restore()}
    oval(c,-13,-20,6,2.6,'#ffffff99');
    // Bites go from right to left. They cut through everything, so give a bitten cookie a canvas of its own.
    const bites=[[27,-14],[28,6],[13,-3],[17,22],[11,-25],[2,10],[-4,-14],[-6,27],[-18,2]].slice(0,Math.round(eaten*9));
    c.globalCompositeOperation='source-atop';for(const [x,y] of bites)oval(c,x,y,14.5,14.5,'#ffe9bd',LINE,2.6);
    c.globalCompositeOperation='destination-out';for(const [x,y] of bites)oval(c,x,y,11.5,11.5,'#000');
    c.restore();
  }
  const finds=[
    {name:'Botje',value:5,draw:c=>bone(c)},{name:'Knikker',value:10,draw:marble},{name:'Munt',value:20,draw:c=>coin(c)},
    {name:'Schelp',value:35,draw:ammonite},{name:'Barnsteen',value:60,draw:amber},{name:'Smaragd',value:100,draw:emerald},
    {name:'Saffier',value:150,draw:sapphire},{name:'Robijn',value:220,draw:ruby},{name:'Regenboogkristal',value:320,draw:crystal},{name:'Diamant',value:500,draw:diamond}
  ];

  /* ---- Things that friends have lost ------------------------------------------------------ */
  function acorn(c){
    c.save();c.rotate(.3);shape(c,'M-19 -6 C-22 16 -8 27 0 34 C8 27 22 16 19 -6Z',band(c,-16,0,16,20,['#fff6b0','#ffc72e','#e08a08']),LINE,4);
    shape(c,'M-25 -5 C-26 -24 -11 -29 0 -29 C11 -29 26 -24 25 -5 C12 2 -12 2 -25 -5Z',band(c,0,-28,0,0,['#ffdf5e','#d98a12','#a35a0a']),LINE,4);
    c.lineWidth=1.8;c.strokeStyle='#8a4a0999';for(const x of [-15,-5,5,15]){c.beginPath();c.moveTo(x*.5,-27);c.quadraticCurveTo(x*1.4,-16,x*1.3,-3);c.stroke()}
    c.beginPath();c.moveTo(-20,-17);c.quadraticCurveTo(0,-11,20,-17);c.stroke();shape(c,'M-3 -28 Q-4 -38 4 -40 L8 -36 Q3 -34 4 -28Z','#8a4a09',LINE,3);
    oval(c,-9,9,4,9,'#ffffffaa');c.restore();
  }
  function carrot(c){
    c.save();c.rotate(.55);
    for(const [a,l] of [[-.5,24],[.5,24],[0,30]]){c.save();c.translate(0,-18);c.rotate(a);shape(c,'M0 2 C-10 -8 -8 -20 0 '+-l+' C8 -20 10 -8 0 2Z',band(c,0,-l,0,0,['#b6f26a','#34a53a']),LINE,3.4);c.restore()}
    shape(c,'M-16 -17 C-10 -25 10 -25 16 -17 C19 2 6 28 0 38 C-6 28 -19 2 -16 -17Z',band(c,-14,0,14,6,['#ffc163','#ff8a1f','#e5590c']),LINE,4);
    c.lineWidth=2.4;c.lineCap='round';c.strokeStyle='#c4480a';for(const [x,y,w] of [[-13,-6,10],[4,1,9],[-9,11,8],[1,19,5]]){c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+w/2,y+2,x+w,y);c.stroke()}
    oval(c,-8,-13,3.4,5,'#ffffff99');c.restore();
  }
  function sunstone(c,t=0){
    c.save();c.rotate(t*.35);for(let i=0;i<10;i++){c.rotate(TAU/10);shape(c,'M-7 -25 L0 -40 L7 -25Z',i%2?'#ffd23c':'#ff9a1f',LINE,3)}c.restore();
    const g=c.createRadialGradient(-7,-9,2,0,0,27);g.addColorStop(0,'#fffde0');g.addColorStop(.5,'#ffd43a');g.addColorStop(1,'#ff8410');oval(c,0,0,26,26,g,LINE,4);
    for(const x of [-9,9]){oval(c,x,-3,3.2,4.4,'#7a2f0a');oval(c,x-1,-4.6,1.2,1.5,'#fff');oval(c,x*1.6,6,4.4,2.8,'#ff6f4d88')}
    c.lineWidth=2.8;c.lineCap='round';c.strokeStyle='#7a2f0a';c.beginPath();c.arc(0,2,8,.35,Math.PI-.35);c.stroke();oval(c,-11,-16,6,3.2,'#ffffffcc');
  }
  function moonflower(c,t=0){
    shape(c,'M-2 8 C2 20 -2 30 -6 40 L1 41 C6 30 8 18 4 8Z','#3fae6a',LINE,3.4);shape(c,'M1 30 C10 20 22 22 27 27 C18 35 8 36 1 30Z',band(c,2,24,26,34,['#8bf0a0','#2f9c5c']),LINE,3.2);
    c.save();c.translate(0,-9);for(let i=0;i<6;i++){c.save();c.rotate(TAU*i/6+.1*Math.sin(t*2));shape(c,'M0 -4 C-15 -14 -12 -31 0 -33 C12 -31 15 -14 0 -4Z',band(c,0,-32,0,-4,['#ffffff','#d5c9ff','#9b86ff']),LINE,3);c.restore()}
    oval(c,0,0,9,9,band(c,-5,-8,5,8,['#fff9c0','#ffc42e']),LINE,3);oval(c,-3,-3,2.6,1.8,'#fff');c.restore();
  }
  function teddy(c){
    const fur=band(c,-10,-34,12,36,['#e8b072','#c17f3f','#96582a']);
    for(const x of [-1,1]){oval(c,x*19,25,9.5,10.5,fur,LINE,4);oval(c,x*19,26,5.4,6.4,'#f6d9ab');oval(c,x*21,4,8,11,fur,LINE,4);oval(c,x*15,-31,8.5,8.5,fur,LINE,4);oval(c,x*15,-31,4.4,4.4,'#f3b7a0')}
    oval(c,0,14,18.5,19,fur,LINE,4);oval(c,0,16,11,12,'#f6d9ab');oval(c,0,-15,21,18.5,fur,LINE,4);oval(c,0,-9,9.5,7.6,'#f6d9ab');
    oval(c,0,-12.6,3.8,2.8,'#4a241a');c.lineWidth=2;c.lineCap='round';c.strokeStyle='#4a241a';c.beginPath();c.moveTo(0,-10);c.lineTo(0,-7);c.arc(0,-8.5,4.2,.5,Math.PI-.5);c.stroke();
    for(const x of [-9,9]){oval(c,x,-19,2.9,3.5,'#2d1420');oval(c,x-.8,-20.2,1.1,1.1,'#fff')}
    shape(c,'M-3 1 L-15 -5 L-14 9Z M3 1 L15 -5 L14 9Z','#ff4f8f',LINE,3);oval(c,0,1.5,4.2,4.2,'#ff86b3',LINE,2.6);oval(c,-9,-27,6,2.8,'#ffffff66');
  }
  const wishes={
    acorn:{name:'gouden eikel',draw:acorn},carrot:{name:'wortel',draw:carrot},sun:{name:'zonnesteen',draw:sunstone},
    star:{name:'ster',draw:c=>star(c,0,0,74)},flower:{name:'maanbloem',draw:moonflower},teddy:{name:'knuffelbeer',draw:teddy}
  };
  function goldenBone(c,t=0,shine=1){
    if(shine){c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(0,0,4,0,0,62);g.addColorStop(0,'#ffe06acc');g.addColorStop(1,'#ffb00000');c.fillStyle=g;c.fillRect(-62,-62,124,124);c.restore()}
    c.save();c.scale(1.12,1.12);bone(c,['#fffbd0','#ffd83a','#e68a06'],LINE);c.restore();
    for(let i=0;i<4;i++)sparkle(c,Math.cos(i*1.7+t)*36,Math.sin(i*2.3+t*.7)*26,5+3*Math.sin(t*4+i),'#fffef0');
  }

  /* ---- Friends, chests and the shop ------------------------------------------------------- */
  // Friends stand with their feet at 0,0 and are about 100 high.
  function eye(c,x,y,rx,ry,look=0,shut=0,color='#3a1d5c'){
    if(shut>.6){c.lineWidth=rx*.38;c.lineCap='round';c.strokeStyle=LINE;c.beginPath();c.arc(x,y-ry*.3,rx*.9,.35,Math.PI-.35);c.stroke();return}
    oval(c,x,y,rx,ry,'#fff',LINE,rx*.24);oval(c,x+rx*(.22+look*.2),y+ry*.08,rx*.66,ry*.72,color);oval(c,x+rx*(.36+look*.2),y+ry*.14,rx*.36,ry*.42,'#180a26');
    oval(c,x+rx*(.02+look*.2),y-ry*.26,rx*.28,ry*.25,'#fff');oval(c,x+rx*(.5+look*.2),y+ry*.38,rx*.13,ry*.12,'#fff');
  }
  function egg(c,t=0,crack=0){
    c.save();c.rotate(.07*Math.sin(t*3)*(crack?2:1));
    shape(c,'M0 -88 C28 -88 38 -48 36 -30 C34 -8 18 0 0 0 C-18 0 -34 -8 -36 -30 C-38 -48 -28 -88 0 -88Z',band(c,-22,-80,24,0,['#fffef0','#fff0c4','#e3bd7e']),LINE,4);
    c.save();c.clip(new Path2D('M0 -86 C27 -86 36 -48 34 -30 C32 -9 17 -2 0 -2 C-17 -2 -32 -9 -34 -30 C-36 -48 -27 -86 0 -86Z'));
    for(const [x,y,r] of [[-19,-58,9],[14,-68,8],[24,-34,10],[-6,-32,11],[-27,-17,8],[8,-8,8]])oval(c,x,y,r,r*1.15,band(c,x-r,y-r,x+r,y+r,['#9be86b','#4fb54a']));
    c.restore();oval(c,-15,-66,6,11,'#ffffffbb');
    if(crack){c.lineWidth=3.4;c.lineJoin='round';c.strokeStyle=LINE;c.beginPath();c.moveTo(-35,-40);for(const [x,y] of [[-24,-48],[-15,-37],[-3,-51],[8,-38],[18,-50],[26,-39],[35,-45]])c.lineTo(x,y);c.stroke()}
    c.restore();
  }
  function dino(c,t=0,happy=0){
    const skin=(x0,y0,x1,y1)=>band(c,x0,y0,x1,y1,['#c9f77a','#6fce4a','#2f9440']),bob=Math.sin(t*4)*1.2;
    c.save();c.translate(0,-Math.abs(Math.sin(t*6))*9*happy);c.scale(.52,.52);
    c.save();c.translate(-22,-34);c.rotate(.12*Math.sin(t*5));c.translate(22,34);
    for(const [x,y,a] of [[-62,-47,-.9],[-80,-62,-.7]]){c.save();c.translate(x,y);c.rotate(a);shape(c,'M-9 4 L0 -15 L9 4Z','#ff9b3d',LINE,5);c.restore()}
    shape(c,'M-22 -58 C-56 -52 -76 -62 -98 -90 C-100 -44 -66 -6 -18 -8Z',skin(-90,-80,-30,-5),LINE,7);c.restore();
    for(const [x,y,a] of [[-37,-84,-.75],[-26,-104,-.5]]){c.save();c.translate(x,y);c.rotate(a);shape(c,'M-11 5 L0 -19 L11 5Z','#ff9b3d',LINE,5);c.restore()}
    oval(c,-16,-9,19,11,skin(-30,-20,0,2),LINE,7);
    shape(c,'M-40 -34 C-46 -80 -24 -104 10 -104 C38 -104 48 -72 42 -36 C38 -8 20 -3 0 -3 C-24 -3 -38 -10 -40 -34Z',skin(-30,-100,34,0),LINE,7);
    c.save();c.clip(new Path2D('M-38 -34 C-43 -78 -22 -101 10 -101 C36 -101 45 -72 39 -36 C35 -10 20 -6 0 -6 C-22 -6 -36 -12 -38 -34Z'));oval(c,24,-42,25,42,'#fff6bd');c.lineWidth=3;c.strokeStyle='#d9c06e';for(const y of [-62,-46,-30,-15]){c.beginPath();c.moveTo(2,y);c.quadraticCurveTo(22,y+7,44,y);c.stroke()}
    for(const [x,y,r] of [[-24,-62,6],[-28,-40,5],[-17,-80,4]])oval(c,x,y,r,r,'#2f944088');c.restore();
    oval(c,22,-8,20,11.5,skin(6,-20,40,2),LINE,7);for(const x of [28,37])oval(c,x,-4,3.6,3.2,'#fffbe0');
    c.save();c.translate(30,-82);c.rotate(-.2+.25*Math.sin(t*6)*(.3+happy));shape(c,'M-8 -8 C8 -10 22 -4 25 5 C20 11 4 9 -8 6Z',skin(-8,-10,24,10),LINE,6);oval(c,22,6,3.4,3,'#fffbe0');c.restore();
    c.translate(0,bob);
    shape(c,'M-32 -138 C-34 -176 -4 -192 30 -188 C62 -186 92 -170 93 -141 C94 -114 70 -101 38 -100 C0 -98 -30 -106 -32 -138Z',skin(-24,-186,60,-98),LINE,7);
    oval(c,44,-117,42,15,'#d8fb9a55');oval(c,80,-154,3.6,4.6,'#1d6b2d');
    c.lineWidth=5;c.lineCap='round';c.strokeStyle='#174f25';c.beginPath();c.moveTo(86,-131);c.quadraticCurveTo(62,-112,34,-122);c.stroke();
    shape(c,'M66 -122 L72 -111 L77 -125Z M52 -118 L57 -108 L63 -120Z','#fff',LINE,2.6);
    if(happy>.5){c.beginPath();c.moveTo(80,-127);c.quadraticCurveTo(60,-96,38,-120);c.quadraticCurveTo(60,-114,80,-127);c.fillStyle='#8f1f3f';c.fill()}
    oval(c,24,-126,9,6,'#ff7f7f99');eye(c,33,-152,15,18.5,.3,Math.sin(t*1.3)>.985?1:0,'#7a3e12');oval(c,-10,-164,6,5,'#2f944088');oval(c,-19,-146,4,4,'#2f944088');
    c.translate(-9,-9);c.rotate(-.06);shape(c,'M-33 -158 L-20 -146 L-9 -162 L5 -149 L18 -168 L32 -157 L42 -176 C38 -206 14 -216 -5 -208 C-24 -200 -36 -182 -33 -158Z',band(c,-20,-206,20,-150,['#fffef0','#fff0c4','#e3bd7e']),LINE,6.4);
    oval(c,-9,-186,7,8,'#5fc04a');oval(c,17,-192,6,6.4,'#5fc04a');c.restore();
  }
  // The little dragon under the garden. flap: 0 is folded, otherwise the wings beat.
  function dragon(c,t=0,{flap=0,happy=0,shut=0,fly=0}={}){
    const skin=(x0,y0,x1,y1)=>band(c,x0,y0,x1,y1,['#ff9d92','#f2466a','#a3195a']),beat=flap?Math.sin(t*9)*flap:0,breath=1+.012*Math.sin(t*2.4);
    c.save();c.scale(.62,.62*breath);
    const wing=(x,y,far)=>{
      c.save();c.translate(x,y);c.rotate((far?.32:.06)+(flap?-.1-beat*.75:.03*Math.sin(t*2.4)));c.scale(flap?1.12:.8,flap?1.12-.2*beat:.8);
      shape(c,'M4 6 C-10 -54 -58 -98 -124 -96 C-110 -76 -108 -58 -114 -34 C-94 -46 -80 -38 -74 -12 C-58 -30 -42 -22 -34 4 C-24 -8 -8 -4 4 6Z',band(c,-90,-90,-10,10,far?['#e88a3a','#b84a35']:['#ffd884','#ff8a3f']),LINE,7);
      c.lineWidth=5;c.lineCap='round';c.strokeStyle=far?'#8a2f3a':'#d95a35';for(const [u,v] of [[-108,-42],[-72,-20],[-35,-2]]){c.beginPath();c.moveTo(-4,-4);c.quadraticCurveTo(u*.55-8,v*.9-26,u,v);c.stroke()}
      shape(c,'M6 8 C-8 -52 -56 -98 -124 -97 C-60 -88 -26 -46 -6 6Z',skin(-90,-90,0,6),LINE,5);c.restore();
    };
    wing(4,-104,true);
    c.save();c.translate(-30,-32);c.rotate(.1*Math.sin(t*2));c.translate(30,32);
    shape(c,'M-38 -66 C-74 -40 -106 -46 -110 -76 C-112 -88 -128 -88 -130 -74 C-134 -24 -84 -4 -34 -10Z',skin(-120,-80,-40,0),LINE,7);
    shape(c,'M-119 -70 C-154 -80 -150 -104 -124 -138 C-96 -108 -90 -84 -119 -70Z',band(c,-140,-130,-100,-76,['#ffd884','#ff8a3f']),LINE,6);c.restore();
    if(!fly)oval(c,-20,-10,24,13,skin(-40,-22,0,4),LINE,7);
    shape(c,'M-50 -40 C-56 -96 -28 -124 10 -124 C44 -124 56 -92 50 -44 C46 -10 26 -3 0 -3 C-30 -3 -48 -12 -50 -40Z',skin(-36,-120,40,0),LINE,7);
    c.save();c.clip(new Path2D('M-47 -40 C-53 -94 -26 -121 10 -121 C42 -121 53 -92 47 -44 C43 -13 26 -6 0 -6 C-28 -6 -45 -14 -47 -40Z'));
    oval(c,24,-52,29,52,band(c,0,-100,40,0,['#fff3b0','#ffc861']));c.lineWidth=3.4;c.strokeStyle='#e08a3a';for(const y of [-88,-70,-52,-34,-17]){c.beginPath();c.moveTo(-4,y);c.quadraticCurveTo(22,y+9,54,y);c.stroke()}c.restore();
    for(const [x,y,k] of [[fly?6:28,-9,1]]){oval(c,x,y,24*k,13*k,skin(4,-22,48,4),LINE,7);for(const u of [8,17])shape(c,'M'+(x+u-4)+' -7 L'+(x+u+6)+' 0 L'+(x+u-5)+' 3Z','#fffbe0',LINE,2.4)}
    wing(-26,-94,false);
    c.save();c.translate(34,-82);c.rotate(.1+.2*Math.sin(t*5)*happy-.5*happy);shape(c,'M-10 -10 C8 -14 28 -6 31 6 C26 14 4 12 -10 8Z',skin(-10,-12,30,12),LINE,6);shape(c,'M24 0 L36 2 L27 10Z','#fffbe0',LINE,2.4);c.restore();
    c.translate(0,Math.sin(t*2.4)*2);
    shape(c,'M-36 -184 L-76 -204 L-64 -174 L-80 -152 L-36 -146Z',band(c,-76,-200,-36,-150,['#ffd884','#ff8a3f']),LINE,6);
    for(const [x,a] of [[12,.12],[-14,-.18]]){c.save();c.translate(x,-212);c.rotate(a);shape(c,'M-13 8 C-22 -20 -14 -38 2 -48 C0 -28 6 -10 15 4Z',band(c,-10,-44,8,4,['#fffdf0','#f3d7a0','#cf9a5a']),LINE,6);c.restore()}
    shape(c,'M-44 -166 C-46 -210 -8 -230 30 -224 C62 -218 78 -198 98 -184 C116 -170 112 -142 92 -134 C66 -122 40 -118 14 -120 C-22 -121 -43 -132 -44 -166Z',skin(-34,-220,60,-118),LINE,7);
    oval(c,70,-140,34,14,'#ffb9a855');oval(c,96,-170,4.4,5.4,'#7a1044');oval(c,84,-176,3.4,4.4,'#7a104499');
    c.lineWidth=5.4;c.lineCap='round';c.strokeStyle='#6d0f3d';c.beginPath();c.moveTo(100,-146);c.quadraticCurveTo(72,-122+happy*4,36,-138);c.stroke();
    if(happy>.5){c.beginPath();c.moveTo(94,-144);c.quadraticCurveTo(70,-106,42,-136);c.quadraticCurveTo(70,-128,94,-144);c.fillStyle='#7d1236';c.fill()}
    shape(c,'M80 -138 L85 -124 L91 -141Z M52 -135 L57 -122 L63 -134Z','#fff',LINE,2.6);
    oval(c,22,-146,11,7,'#ff5d6d99');eye(c,32,-178,17,21,.3,shut||(Math.sin(t*1.1)>.985?1:0),'#1c8f7a');
    c.lineWidth=5;c.strokeStyle='#7a1044';c.beginPath();c.moveTo(14,-203);c.quadraticCurveTo(30,-216,46,-206);c.stroke();
    for(const [x,y] of [[-22,-186],[-28,-168],[-12,-200]])oval(c,x,y,5,4,'#a3195a77');
    c.restore();
  }
  function bubble(c,x,y,k,t,draw,tail=-1){
    c.save();c.translate(x,y+Math.sin(t*2.2)*2);c.scale(k,k);
    const g=band(c,0,-46,0,46,['#ffffff','#e6f3ff']);
    blob(c,[[-26,-8,25],[0,-20,29],[27,-8,25],[-15,14,25],[17,14,25],[0,0,30]],g,8);oval(c,tail*32,47,9,8,'#f3faff',LINE,4);oval(c,tail*46,63,5.4,5,'#f3faff',LINE,3.4);
    c.scale(.86,.86);draw(c);c.restore();
  }
  function chest(c,open=0,shine=1){
    c.save();c.translate(0,34);
    if(open){if(shine){c.translate(0,-34);glow(c,78,'#ffe06a',.8);c.translate(0,34)}c.save();c.translate(0,-30);c.rotate(-.12);shape(c,'M-37 0 C-38 -26 -24 -32 0 -32 C24 -32 38 -26 37 0Z',band(c,0,-32,0,0,['#c98242','#8a4a22','#5c2c18']),LINE,4);panel(c,-6,-33,12,33,2,'#ffc62f',LINE,3);c.restore();
      for(const [x,y] of [[-20,-33],[-4,-38],[14,-34],[24,-30],[4,-31],[-11,-29]]){c.save();c.translate(x,y);c.scale(.36,.36);coin(c);c.restore()}}
    else shape(c,'M-37 -30 C-38 -58 -24 -62 0 -62 C24 -62 38 -58 37 -30Z',band(c,0,-62,0,-30,['#f0aa5e','#b0662e','#80431f']),LINE,4);
    panel(c,-37,-32,74,33,4,band(c,0,-32,0,0,['#d98a45','#8f4d24']),LINE,4);
    c.lineWidth=2;c.strokeStyle='#6a351a88';c.beginPath();c.moveTo(-34,-20);c.lineTo(34,-20);c.moveTo(-34,-9);c.lineTo(34,-9);c.stroke();
    for(const x of [-30,20])panel(c,x,open?-32:-58,10,open?33:59,2,band(c,x,0,x+10,0,['#ffe27a','#ffb21f','#c97a0a']),LINE,3);
    panel(c,-10,-38,20,20,5,band(c,0,-38,0,-18,['#fff0a0','#ffb21f']),LINE,3.4);oval(c,0,-30,3,3.6,LINE);panel(c,-1.4,-29,2.8,7,1,LINE,null);
    c.restore();
  }
  // Wicker basket for four, 150 wide, with its bottom at 0,0.
  function basket(c){
    const d='M-76 -66 L76 -66 L62 -8 Q60 0 50 0 L-50 0 Q-60 0 -62 -8Z';shape(c,d,band(c,0,-66,0,0,['#f0b765','#c8813a','#8f5325']),LINE,5);
    c.save();c.clip(new Path2D(d));c.lineCap='round';
    for(let r=0;r<4;r++)for(let i=-6;i<=6;i++){const x=i*14+(r%2)*7,y=-52+r*15;c.beginPath();c.moveTo(x-6,y+3);c.quadraticCurveTo(x,y-5,x+6,y+3);c.lineWidth=5;c.strokeStyle='#ffdc98';c.stroke();c.beginPath();c.moveTo(x-6,y+8);c.quadraticCurveTo(x,y+1,x+6,y+8);c.lineWidth=2.2;c.strokeStyle='#7a431c88';c.stroke()}
    c.restore();panel(c,-83,-74,166,15,8,band(c,0,-74,0,-59,['#ffe0a0','#d08a42']),LINE,5);
    for(const x of [-54,-18,18,54])shape(c,'M'+x+' -60 q-7 14 -14 2 M'+x+' -60 q7 14 14 2',null,'#ff5a92',5);
  }
  // A cheeky little cloud that smells, but does no real harm.
  function stink(c,t=0){
    c.save();c.translate(0,Math.sin(t*2)*2);c.rotate(.05*Math.sin(t*1.4));
    blob(c,[[-21,4,16],[-6,-13,19],[17,-7,18],[22,10,13],[0,12,18]],band(c,0,-30,0,28,['#f0ff9a','#b2e24a','#6fae2e']),8,'#2f4a1a');
    for(const x of [-8,10]){oval(c,x,-4,4.6,6,'#fff','#2f4a1a',2);oval(c,x+1,-3,2.4,3.4,'#22351a')}
    c.lineWidth=3;c.lineCap='round';c.strokeStyle='#2f4a1a';c.beginPath();c.moveTo(-14,-15);c.lineTo(-4,-11);c.moveTo(16,-15);c.lineTo(6,-11);c.stroke();c.beginPath();c.arc(1,8,6,.2,Math.PI-.2);c.stroke();
    oval(c,-14,-21,6,3,'#ffffffaa');
    for(let i=0;i<3;i++){const y=-30-(t*14+i*9)%24;c.globalAlpha=clamp(1-(-y-30)/24,0,1);c.lineWidth=3;c.strokeStyle='#8fc93a';c.beginPath();c.moveTo(-16+i*16,y);c.quadraticCurveTo(-11+i*16,y-5,-16+i*16,y-10);c.stroke()}
    c.restore();
  }
  function lava(c,t=0){
    c.save();const k=1+.03*Math.sin(t*3);c.scale(k,1/k);glow(c,62,'#ff8a1f',.6);
    blob(c,[[-20,6,17],[-4,-10,21],[19,-3,17],[4,14,19]],band(c,0,-32,0,34,['#fff27a','#ff9a1f','#e2330f']),9,'#6d0f14');
    for(const [x,y,r,f] of [[-12,-6,7,0],[12,2,9,1.6],[-4,14,6,3]]){const s=1+.3*Math.sin(t*4+f);oval(c,x,y,r*s,r*s*.8,'#fff6b0aa')}
    oval(c,-13,-19,7,3,'#ffffffb0');c.restore();
  }
  function lantern(c,t=0){
    c.save();c.rotate(.07*Math.sin(t*1.7));c.lineWidth=3;c.strokeStyle=LINE;c.beginPath();c.moveTo(0,-4);c.lineTo(0,18);c.stroke();c.translate(0,30);
    glow(c,86,'#ffd36a',.42+.05*Math.sin(t*7));shape(c,'M-10 -10 L10 -10 L13 12 L-13 12Z',band(c,0,-10,0,12,['#fffbd0','#ffd04a','#ff9a2a']),LINE,3.4);shape(c,'M-13 -9 L0 -18 L13 -9Z M-14 12 L14 12 L12 17 L-12 17Z','#7a4a2a',LINE,3);c.restore();
  }
  // The shop is 380 wide. Its floor is at 0,0. people() draws whoever stands behind the counter.
  function stall(c,t=0,people=()=>{},near=0){
    const wood=(x0,y0,x1,y1)=>band(c,x0,y0,x1,y1,['#f3b673','#c97f40','#8d4f27']);
    c.save();oval(c,0,2,205,13,'#1b3a1a44');
    panel(c,-160,-222,320,222,10,band(c,0,-222,0,0,['#6b3a2a','#4a2428']),LINE,5);
    c.lineWidth=2.4;c.strokeStyle='#2b123055';for(let x=-128;x<150;x+=32){c.beginPath();c.moveTo(x,-218);c.lineTo(x,-4);c.stroke()}
    panel(c,-150,-166,300,9,3,wood(0,-166,0,-157),LINE,3);
    for(const [x,f] of [[-128,0],[-92,1],[96,2],[132,3]]){c.save();c.translate(x,-181);c.scale(.42,.42);[()=>cookie(c,1),()=>finds[4].draw(c),()=>cookie(c,2),()=>finds[6].draw(c)][f]();c.restore()}
    people();
    // Counter with planks, a paw, and a cookie jar on top.
    panel(c,-176,-84,352,84,9,wood(0,-84,0,0),LINE,5);c.lineWidth=3;c.strokeStyle='#6d391c88';for(const x of [-118,-60,60,118]){c.beginPath();c.moveTo(x,-66);c.lineTo(x,-4);c.stroke()}
    panel(c,-186,-94,372,21,9,band(c,0,-94,0,-73,['#ffd79a','#d98f4d']),LINE,5);
    oval(c,0,-37,31,31,band(c,0,-68,0,-6,['#fff6d0','#ffd66a']),LINE,4);paw(c,0,-36,1,'#ff5a92');
    c.save();c.translate(-124,-96);panel(c,-24,-44,48,46,10,'#dff6ffcc',LINE,4);for(const [x,y] of [[-10,-9],[11,-8],[1,-22],[-12,-28],[13,-29]]){c.save();c.translate(x,y);c.scale(.36,.36);cookie(c,0);c.restore()}panel(c,-26,-55,52,13,5,'#ff5a92',LINE,4);oval(c,0,-58,6,5,'#ff5a92',LINE,3.4);oval(c,-15,-25,3.4,13,'#ffffffbb');c.restore();
    c.save();c.translate(122,-107);c.rotate(.33);c.scale(.95,.95);c.translate(-204,-24);helmet(c,1,t,0);c.restore();
    for(const x of [-172,172]){panel(c,x-9,-262,18,262,5,wood(x-9,0,x+9,0),LINE,4)}
    // Striped awning.
    const n=9,w=412/n;c.lineJoin='round';
    for(let i=0;i<n;i++){
      const x=-206+i*w,d='M'+(x*.86)+' -296 L'+((x+w)*.86)+' -296 L'+(x+w)+' -228 A'+w/2+' '+w*.46+' 0 0 1 '+x+' -228Z';
      shape(c,d,i%2?band(c,0,-296,0,-206,['#ffffff','#fff3dd','#e8d3c4']):band(c,0,-296,0,-206,['#ff86b4','#f0357f','#b9155e']),LINE,4);
    }
    panel(c,-184,-304,368,16,7,wood(0,-304,0,-288),LINE,4);c.fillStyle='#ffffff55';c.fillRect(-168,-284,336,5);
    c.save();c.translate(0,-316);c.rotate(.03*Math.sin(t*2));for(const x of [-34,34]){c.lineWidth=4;c.strokeStyle=LINE;c.beginPath();c.moveTo(x,2);c.lineTo(x,14);c.stroke()}panel(c,-56,-50,112,54,14,band(c,0,-50,0,4,['#ffe98a','#ffb421']),LINE,5);c.translate(0,-23);c.scale(.72,.72);bone(c);c.restore();
    for(let i=0;i<8;i++){const x=-180+i*51.4,y=-206+8*Math.sin(i*1.9);oval(c,x,y+4,4.6,5.6,hues[i%7],LINE,2.4);if(near)sparkle(c,x,y+4,8+4*Math.sin(t*5+i),'#fffbe0')}
    c.restore();
  }
  // Pictures for the shop: paws, cookies, backpack, tail and helmet, all in five versions.
  function ware(c,kind,level,t=0){
    c.save();
    if(kind===0){c.translate(-8,-6);c.rotate(.42);c.scale(1.5,1.5);c.translate(-22-6*(level>0),-6);part0(c);if(level)claw(c,level,true)}
    else if(kind===1){for(const [x,y,k] of [[17,-10,.78],[-13,9,1]]){c.save();c.translate(x,y);c.scale(k,k);cookie(c,level);c.restore()}}
    else if(kind===2){c.scale(1.4-.07*level,1.4-.07*level);c.translate(-122,-91);sack(c,level,.4,false)}
    else if(kind===3)dog(c,2,10,92,{move:'fly',t:.012,power:.6,gear:[0,0,0,level]});
    else{c.scale(1.32,1.32);c.translate(-206,-22);helmet(c,level,t,.8)}
    c.restore();
  }
  function part0(c){const [x,y,w,h]=parts.near;c.drawImage(art.graven,x,y,w,h,-15,-15.5,w,h)}
  // Soft light behind something that must not be missed.
  function glow(c,r,color='#ffe38a',alpha=.8){const g=c.createRadialGradient(0,0,r*.1,0,0,r);g.addColorStop(0,color+Math.round(alpha*255).toString(16).padStart(2,'0'));g.addColorStop(1,color+'00');c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r)}
  return {dog,helmet,sack,claw,rotor,gearColors,finds,wishes,cookie,coin,bone,paw,goldenBone,egg,dino,dragon,bubble,chest,stink,lava,lantern,stall,ware,basket,glow,LINE};
})();
