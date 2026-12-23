'use strict';
// Katapult schieten. Pull a hero back, let go and tumble the toy blocks, so every grumpy
// cloud cheers up. World units, x to the right and y downward, with the grass at y = 0.
const Sling=(()=>{
  const G=850,R=32;                 // gravity and the size of a hero
  const DRAG=205;                   // how far a finger moves for a full pull
  const TIP=158;                    // height of the pouch above the grass
  let a;

  /* ---------- the three flyers ---------- */
  // Cells in assets/flyers.webp. A source rectangle, then the anchor inside it.
  const cells={
    unicorn:[[0,0,401,338,213,198],[407,0,405,323,213,198],[818,0,401,338,213,198],[0,344,394,352,214,198]],
    rider:[[0,702,177,258,108,181],[1220,344,170,253,99,175]],
    plane:[[400,344,404,319,209,154],[810,344,404,325,209,160]],
    dog:[[183,702,212,225,16,128],[401,702,212,223,16,128],[619,702,212,229,16,128],[837,702,212,230,16,128]],
    tail:[[1055,702,161,120,21,115],[1222,702,127,71,-13,115]]
  };
  const cell=(c,[sx,sy,w,h,ax,ay],x=0,y=0)=>c.drawImage(art.flyers,sx,sy,w,h,x-ax,y-ay,w,h);
  // River's propeller, seen three quarters from the front.
  function propeller(c,x,y,spin,power){
    c.save();c.translate(x,y);
    const angle=spin*9,fast=power>.2;
    if(fast){
      const g=c.createRadialGradient(0,0,.12,0,0,1);
      for(const [at,color] of [[0,'#fff0'],[.35,'#ffeec22e'],[.86,'#ffd98a66'],[.95,'#fff6'],[1,'#fff0']])g.addColorStop(at,color);
      c.save();c.scale(37,88);oval(c,0,0,1,1,g);c.restore();
    }
    for(let k=0;k<(fast?3:1);k++){
      c.save();c.globalAlpha*=[1,.36,.16][k]*(fast?.72:1);
      for(const half of [0,Math.PI]){
        const q=angle-k*.42+half,px=Math.cos(q)*34,py=Math.sin(q)*85,n=Math.hypot(px,py),u=-py/n,v=px/n;
        c.beginPath();c.moveTo(u*4,v*4);
        c.bezierCurveTo(px*.35+u*11,py*.35+v*11,px*.9+u*14,py*.9+v*14,px,py);
        c.bezierCurveTo(px*.9-u*11,py*.9-v*11,px*.35-u*9,py*.35-v*9,-u*4,-v*4);c.closePath();
        c.fillStyle='#c9752f';c.strokeStyle='#6b3417';c.lineWidth=3;c.fill();c.stroke();
        c.beginPath();c.moveTo(px*.25+u*3,py*.25+v*3);c.lineTo(px*.85+u*4,py*.85+v*4);c.strokeStyle='#f2ad62';c.stroke();
      }
      c.restore();
    }
    const g=c.createRadialGradient(-5,-6,1,0,0,17);
    g.addColorStop(0,'#fff');g.addColorStop(.35,'#d6d6da');g.addColorStop(1,'#77757f');
    oval(c,0,0,16.5,16,g,'#4b4750',2.5);c.restore();
  }
  // Bobbie's tail is one drawing: up from his back, around a bend and out like a rotor blade.
  // The direction q is seen from above: 0 points right, a quarter turn points at the player.
  // Turning only squeezes the drawing sideways and tips it, so the tail always stays whole.
  const MAST=66,BLADE=141,TILT=.2,FOLD=20;
  function tail(c,q,fast,part){
    const [sx,sy,w,h,ax,ay]=cells.tail[+(part==='soft')],wide=Math.abs(Math.cos(q)),root=mix(.72,1,wide);
    const from=part==='mast'?-ax:part==='soft'?-ax:FOLD-1,to=part==='mast'?FOLD:w-ax;
    c.save();if(Math.cos(q)<0)c.scale(-1,1);
    if(part==='mast')c.scale(root,1);
    else{c.transform(mix(.3,1,wide),Math.sin(q)*TILT+mix(.09,-.04,fast),0,1,FOLD*root,0);c.translate(-FOLD,0)}
    c.drawImage(art.flyers,sx+ax+from,sy,to-from,h,from,-ay,to-from,h);c.restore();
  }
  // Drawn twice: first what is behind Bobbie, then what turns in front of him. A fast tail
  // leaves softer tails behind and a shimmering disc.
  function rotor(c,spin,power,lean,front){
    const q=spin*5.4,fast=smooth((power-.1)/.6),size=BLADE+9,near=k=>Math.sin(q-k*.4)>0;
    c.save();c.translate(9,11);c.rotate(lean);
    if(!front&&fast>.05){
      const g=c.createRadialGradient(0,0,.1,0,0,1);
      for(const [at,color] of [[0,'#4a322a00'],[.4,'#7a4c2c55'],[.8,'#eda04c80'],[.95,'#ffdf9ccc'],[1,'#ffdf9c00']])g.addColorStop(at,color);
      c.save();c.globalAlpha*=fast;c.translate(0,-MAST);c.scale(size,size*TILT);oval(c,0,0,1,1,g);c.lineCap='round';
      for(let i=0;i<4;i++){
        const p=q*1.1+i*1.7;c.beginPath();c.arc(0,0,.97-.13*i,p,p+1.05);
        c.lineWidth=.045;c.strokeStyle='#fffdf0'+['ff','cc','99','77'][i];c.stroke();
      }
      c.restore();
    }
    for(let k=3;k>0;k--)if(fast&&near(k)===front){c.save();c.globalAlpha*=[0,.6,.38,.2][k]*fast;tail(c,q-k*.4,fast,'soft');c.restore()}
    if(near(0)===front)tail(c,q,fast,'blade');
    if(!front)tail(c,q,fast,'mast');
    c.restore();
  }
  // A soft light keeps everyone easy to see in front of the Milky Way.
  function glow(c,x,y,r){
    if(a?.theme!==2)return;
    const g=c.createRadialGradient(x,y,r*.2,x,y,r);g.addColorStop(0,'#cfe6ffcc');g.addColorStop(.55,'#a9c8ff66');g.addColorStop(1,'#a9c8ff00');
    c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
  }
  // x and y are the middle of the round body that bumps into things. At size 1 the
  // drawing is about 400 units wide. Power runs from 0, waiting, to 1, flying. Rotor and
  // propeller follow `spin`, legs and paws follow `step`. A game that changes the power
  // counts them itself, so that nothing jumps.
  function flyer(c,id,x,y,size,t,{angle=0,power=0,swing=0,joy=power>.4,spin=t*(1+4*power),step=t*(1+1.5*power)}={}){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size);c.imageSmoothingQuality='high';
    if(id===0){
      const pace=step*1.1,hop=Math.sin(pace*TAU);
      c.translate(-6,hop*5-4);c.rotate(-.045*hop);
      cell(c,cells.unicorn[Math.floor(pace*4)&3]);
      c.translate(0,3-5*Math.max(0,Math.sin(pace*TAU+.9)));c.rotate(.05*hop);
      cell(c,cells.rider[+joy],0,2);
    }else if(id===1){
      c.translate(0,Math.sin(t*5)*2.5);c.rotate(.03*Math.sin(t*3.7));
      cell(c,cells.plane[+joy],2,8);propeller(c,155,10,spin,power);
    }else{
      const tilt=-.12-angle*.5;
      c.scale(1.2,1.2);c.translate(-42,-52);rotor(c,spin,power,tilt,false);
      c.save();c.rotate(.62+swing+.06*Math.sin(t*4.1));c.scale(1,-1);
      cell(c,cells.dog[Math.floor(step*5)&3]);c.restore();
      rotor(c,spin,power,tilt,true);
    }
    c.restore();
  }

  /* ---------- clouds ---------- */
  const lumps=[[0,3,20],[-17,7,13],[17,7,13],[-10,-9,14],[9,-10,14],[0,-14,11],[-8,14,10],[9,14,10]];
  // A cloud of radius 27. Mood 0 is happy, 1 is grumpy, 2 still wears its acorn cap.
  function cloud(c,x,y,r,t,{mood=1,look=0,scared=0,angle=0,big=false,night=false}={}){
    c.save();c.translate(x,y);c.scale(r/27,r/27);c.rotate(angle);
    const happy=mood===0,rim=happy?'#4f9fdb':'#38275f',breathe=1+.025*Math.sin(t*3+x);
    c.scale(breathe,2-breathe);
    if(!happy)for(const s of [-1,1])oval(c,s*11+Math.sin(t*5+x)*1.5,24,7,4,'#423068');
    c.beginPath();for(const [u,v,q] of lumps){c.moveTo(u+q,v);c.arc(u,v,q,0,TAU)}
    if(night){c.lineWidth=10;c.strokeStyle='#d9ccffdd';c.stroke()}
    c.lineWidth=5.4;c.strokeStyle=rim;c.stroke();
    c.fillStyle=band(c,0,-26,0,24,happy?['#ffffff','#ffffff','#b9e4ff']:big?['#a58be8','#5f4bb0','#2c2467']:['#d5bbff','#8b70d6','#4a3d94']);c.fill();
    for(const [u,v,q] of [[-12,-14,5],[6,-18,4]])oval(c,u,v,q,q*.6,'#ffffff'+(happy?'':'66'));
    const eye=scared?1.28:1,blink=!scared&&Math.sin(t*1.9+x*.7)>.985;
    for(const s of [-1,1]){
      oval(c,s*17,7,4.4,2.6,happy?'#ff9dbb':'#ffb0bf');
      c.lineCap='round';c.strokeStyle=happy?'#2b5f9b':'#271755';c.lineWidth=2.6;
      if(happy||blink){
        c.beginPath();
        if(happy)c.arc(s*9,1,5,Math.PI*1.08,Math.PI*1.92);else{c.moveTo(s*9-5,0);c.lineTo(s*9+5,0)}
        c.stroke();continue;
      }
      oval(c,s*9,-1,5.2*eye,7*eye,'#fff');oval(c,s*9+look*2.2,0,3,4.8*(scared?.8:1),'#271755');
      oval(c,s*9+look*2.2+1,-2,1.3,1.5,'#fff');
      c.beginPath();c.moveTo(s*3.5,scared?-12:-8);c.lineTo(s*15,scared?-14:-12.5);c.lineWidth=3.2;c.strokeStyle='#33215c';c.stroke();
    }
    c.lineWidth=2.6;c.strokeStyle=happy?'#2b5f9b':'#271755';c.beginPath();
    if(happy){c.arc(0,6,7,.12*Math.PI,.88*Math.PI);c.closePath();c.fillStyle='#ff7f9e';c.fill()}
    else if(scared)c.ellipse(0,12,3,4,0,0,TAU);
    else c.arc(0,15,5,Math.PI*1.12,Math.PI*1.88);
    c.stroke();
    if(mood>1&&!big)acorn(c,0,-20,1);
    c.restore();
  }
  function acorn(c,x,y,k){
    c.save();c.translate(x,y);c.scale(k,k);
    shape(c,'M-21 4 Q-22 -14 0 -16 Q22 -14 21 4 Q0 11 -21 4Z',band(c,0,-16,0,8,['#d79a55','#a86a2f','#7c4a20']),'#4f2d16',3);
    c.beginPath();for(let i=-2;i<2;i++){c.moveTo(i*8-3,5);c.quadraticCurveTo(i*8+5,-3,i*5+6,-12)}
    c.lineWidth=1.6;c.strokeStyle='#5f371a99';c.stroke();
    shape(c,'M-2 -15 Q-4 -23 3 -25 L6 -22 Q2 -20 3 -15Z','#8a5527','#4f2d16',2.4);c.restore();
  }
  function balloon(c,x,y,n,t){
    c.save();c.translate(x,y);c.rotate(.06*Math.sin(t*1.7+n));
    c.beginPath();c.moveTo(0,33);c.quadraticCurveTo(7*Math.sin(t*2+n),50,0,66);c.strokeStyle='#fff';c.lineWidth=2.5;c.stroke();
    const g=c.createRadialGradient(-9,-13,2,0,0,36);
    g.addColorStop(0,'#fff');g.addColorStop(.28,hues[n%7]);g.addColorStop(1,hues[n%7]);
    shape(c,'M0 34 C-22 22 -29 7 -28 -6 A28 29 0 0 1 28 -6 C29 7 22 22 0 34Z',g,'#263260',2.6);
    shape(c,'M-5 38 L0 32 L5 38Z',hues[n%7],'#263260',2);
    c.restore();
  }

  /* ---------- toy blocks ---------- */
  // Weight per surface, damage it can take, blows it ignores, points and grip.
  const stuff={
    koek:{weight:.72,hp:120,skip:62,points:10,grip:.6,crumbs:['#f3c179','#d99a50','#7a4226']},
    hout:{weight:1,hp:330,skip:115,points:15,grip:.55,crumbs:['#ffcf86','#d98d42','#8f5426']},
    ijs:{weight:.85,hp:90,skip:52,points:10,grip:.17,crumbs:['#ffffff','#bdf0ff','#6fcdf5']},
    steen:{weight:2,hp:1150,skip:270,points:30,grip:.7,crumbs:['#d9d6ea','#a29dbf','#67628b']}
  };
  const rims={koek:'#87501f',hout:'#713d1b',ijs:'#3d9bd3',steen:'#47426b'};
  const skins=new Map();
  // Draw each kind of block once, at double size, and reuse the picture.
  function skin(kind,material,w,h,look,crack){
    const key=[kind,material,w,h,look,crack].join();
    let img=skins.get(key);
    if(!img){
      img=document.createElement('canvas');img.width=(w+12)*2;img.height=(h+12)*2;
      const c=img.getContext('2d');c.scale(2,2);c.translate(w/2+6,h/2+6);
      paint(c,kind,material,w,h,look);if(crack)cracks(c,kind,w,h,look);
      skins.set(key,img);
    }
    return img;
  }
  function outline(c,kind,w,h,material){
    c.beginPath();
    if(kind==='wiel')c.arc(0,0,w/2,0,TAU);
    else if(kind==='dak'){
      const x=w/2,y=h/2;c.moveTo(0,-y);c.lineTo(x-3,y-5);c.quadraticCurveTo(x,y,x-6,y);
      c.lineTo(6-x,y);c.quadraticCurveTo(-x,y,3-x,y-5);c.closePath();
    }else c.roundRect(-w/2,-h/2,w,h,material==='koek'?Math.min(9,h*.42):material==='steen'?5:Math.min(7,h*.32));
  }
  function paint(c,kind,material,w,h,look){
    const dots=(n,draw)=>{for(let i=0;i<n;i++){const u=(i*.618+look*.37+.13)%1,v=(i*.414+look*.23+.21)%1;draw((u-.5)*(w-12),(v-.5)*(h-10),i)}};
    c.lineJoin='round';c.lineCap='round';outline(c,kind,w,h,material);
    if(kind==='doos'){present(c,w,look);return}
    c.fillStyle=band(c,0,-h/2,0,h/2,{koek:['#ffdc9c','#edb468','#c8823a'],hout:['#ffd590','#eda857','#c67a32'],
      ijs:['#f6feff','#b9efff','#74cbf6'],steen:['#dedbee','#b0acca','#817ca2']}[material]);
    if(kind==='dak')c.fillStyle=band(c,0,-h/2,0,h/2,{koek:['#e9a35b','#b9692f'],hout:['#ff9277','#e9503f','#ba342f'],
      ijs:['#ffffff','#a9ecff','#63bff0'],steen:['#a99be0','#7a69bd','#574894']}[material]);
    if(material==='ijs')c.globalAlpha=.86;
    c.fill();c.globalAlpha=1;
    c.save();outline(c,kind,w,h,material);c.clip();
    if(kind==='wiel'){
      // A syrup waffle, straight from the market.
      c.lineWidth=2.6;c.strokeStyle='#a9622a';
      for(let i=-4;i<=4;i++)for(const s of [-1,1]){c.beginPath();c.moveTo(i*9-w*s,-w);c.lineTo(i*9+w*s,w);c.stroke()}
      c.lineWidth=5;c.strokeStyle='#d9893f';c.beginPath();c.arc(0,0,w/2-3,0,TAU);c.stroke();
    }else if(kind==='dak'){
      if(material==='koek'){
        c.strokeStyle='#fffdf5';c.lineWidth=5;c.beginPath();c.moveTo(-w/2,h*.44);
        for(let i=0;i<=10;i++)c.lineTo(-w/2+i*w/10,h*(i%2?.18:.4));c.stroke();
        dots(5,(x,y,i)=>oval(c,x*.45,y*.3+2,3.4,3.4,hues[i%7]));
      }else if(material==='ijs')for(const s of [-1,1])shape(c,'M0 '+-h/2+' L'+s*w*.18+' '+h/2+' L'+s*w*.34+' '+h/2+'Z','#ffffff88',null);
      else{
        c.strokeStyle=material==='hout'?'#9c2826':'#43367c';c.lineWidth=2;
        for(let j=0;j<4;j++)for(let i=-5;i<6;i++){c.beginPath();c.arc(i*15+(j%2)*7.5,-h/2+j*14+8,7.5,0,Math.PI);c.stroke()}
      }
    }else if(material==='hout'){
      const flat=w>=h;c.strokeStyle='#a4602a77';c.lineWidth=1.6;
      for(let i=0;i<4;i++){
        const f=(i+.6)/4-.5,l=flat?w:h,s=flat?h:w;c.beginPath();
        for(let j=0;j<=8;j++){
          const p=(j/8-.5)*l,q=f*s+Math.sin(j*1.4+i*2+look)*s*.045;
          if(flat)c.lineTo(p,q);else c.lineTo(q,p);
        }
        c.stroke();
      }
      if(w!==h)for(const s of [-1,1])oval(c,flat?s*(w/2-9):0,flat?0:s*(h/2-9),2.7,2.7,'#8a5a34','#ffe9b8',1);
    }else if(material==='koek'){
      dots(Math.round(w*h/170),(x,y,i)=>oval(c,x,y,1.3+i%2,1.1,i%3?'#b06f30':'#fff0c4'));
      if(h<30&&w>60){
        c.fillStyle='#ff86b4';c.beginPath();c.moveTo(-w/2,-h/2);
        for(let i=0;i<=8;i++)c.quadraticCurveTo(-w/2+(i-.5)*w/8,(i%2?h*.2:h*.02),-w/2+i*w/8,-h*.08);
        c.lineTo(w/2,-h/2);c.closePath();c.fill();
        dots(Math.round(w/9),(x,y,i)=>{c.save();c.translate(x,-h*.27);c.rotate(i*1.9);panel(c,-3,-1,6,2.2,1,hues[(i*3)%7],null);c.restore()});
      }else dots(w*h>1500?6:3,(x,y)=>{oval(c,x*.86,y*.86,4.2,3.5,'#5b2f20');oval(c,x*.86-1,y*.86-1.2,1.4,.9,'#a4694d')});
    }else if(material==='ijs'){
      c.strokeStyle='#ffffffcc';
      for(const [f,l] of [[-.26,5],[-.12,2],[.24,3]]){c.lineWidth=l;c.beginPath();c.moveTo(w*f+h*.3,-h*.36);c.lineTo(w*f-h*.3,h*.36);c.stroke()}
      if(w*h>1500)sparkle(c,w*.2,-h*.18,8,'#fff');
    }else{
      dots(Math.round(w*h/240),(x,y,i)=>oval(c,x,y,2+i%3,1.6+i%2,i%2?'#ffffff55':'#5d587f44'));
      if(h>30){c.fillStyle='#79bd3f';c.beginPath();c.moveTo(-w/2,-h/2);for(let i=0;i<=6;i++)c.quadraticCurveTo(-w/2+(i-.5)*w/6,-h/2+9+4*(i%2),-w/2+i*w/6,-h/2+4);c.lineTo(w/2,-h/2);c.fill()}
    }
    c.restore();
    // Painted toy cubes carry the first letters of the friends, a star or a heart.
    if(kind==='blok'&&w===h&&w>40&&(material==='hout'||material==='steen')){
      const color=material==='hout'?['#f0357f','#187fe6','#f07a12','#22a861','#8453e0'][look%5]:'#6a6590';
      c.beginPath();c.roundRect(-w*.31,-h*.31,w*.62,h*.62,6);c.fillStyle=material==='hout'?'#fff3d3':'#cbc7e0';c.fill();c.lineWidth=2.2;c.strokeStyle=color;c.stroke();
      if(look%5<3){
        c.fillStyle=color;c.font='900 '+w*.5+'px "Comic Sans MS","Chalkboard SE",system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';
        c.fillText('ARB'[look%5],0,h*.035);
      }else if(look%5===3)shape(c,'M0 -12 L4 -4 L12 -3 L6 3 L8 11 L0 7 L-8 11 L-6 3 L-12 -3 L-4 -4Z',color,null);
      else shape(c,'M0 11 C-15 1 -13 -10 -6 -10 Q-2 -10 0 -5 Q2 -10 6 -10 C13 -10 15 1 0 11Z',color,null);
    }
    outline(c,kind,w,h,material);c.lineWidth=3;c.strokeStyle=kind==='dak'?{koek:'#87501f',hout:'#7d2323',ijs:'#3d9bd3',steen:'#3c3070'}[material]:rims[material];c.stroke();
    if(kind==='blok'){
      c.beginPath();c.moveTo(-w/2+8,-h/2+3.4);c.lineTo(w/2-8,-h/2+3.4);c.lineWidth=2;c.strokeStyle='#fff9';c.stroke();
    }
  }
  function present(c,w,look){
    const k=w/46,[box,shade,bow]=[['#ff7eb0','#e2317b','#ffd83d'],['#5cc8ff','#1e78dc','#fff3f8'],['#9b7dff','#5b3fc9','#ffd83d']][look%3];
    c.save();c.scale(k,k);
    panel(c,-21,-12,42,35,4,band(c,0,-12,0,23,[box,shade]),'#3a2354',3);
    panel(c,-23,-19,46,12,4,box,'#3a2354',3);panel(c,-5,-19,10,41,1,bow,null);
    panel(c,-23,-19,46,12,4,null,'#3a2354',3);
    for(const s of [-1,1]){c.save();c.scale(s,1);shape(c,'M1 -18 Q14 -34 19 -25 Q21 -18 1 -18Z',bow,'#3a2354',2.4);c.restore()}
    oval(c,0,-19,4.5,4,bow,'#3a2354',2.4);c.restore();
  }
  function cracks(c,kind,w,h,look){
    c.save();outline(c,kind,w,h);c.clip();
    for(let pass=0;pass<2;pass++){
      c.beginPath();
      for(let i=0;i<3;i++){
        let x=((look*.37+i*.41)%1-.5)*w,y=(i%2?-.5:.5)*h;c.moveTo(x+pass*1.4,y);
        for(let j=1;j<4;j++){x+=Math.sin(look*3+i*7+j*5)*Math.min(w,34)*.22;y-=(i%2?-1:1)*h*.2;c.lineTo(x+pass*1.4,y+pass)}
      }
      c.lineWidth=pass?1.2:2.6;c.strokeStyle=pass?'#ffffff88':'#3a201caa';c.lineJoin='round';c.stroke();
    }
    c.restore();
  }
  function block(c,b){
    const {w,h}=b.size;
    c.save();c.translate(b.x,b.y);c.rotate(b.a);if(b.kind==='dak')c.translate(0,-h/6);
    const pop=b.pop<1?clamp(1-(1-b.pop)**3+.12*Math.sin(b.pop*Math.PI),0,1.1):1;
    c.scale(pop,pop);
    c.drawImage(skin(b.kind,b.material,w,h,b.look,b.hp<b.full*.55),-w/2-6,-h/2-6,w+12,h+12);c.restore();
  }

  /* ---------- the slingshot ---------- */
  function wood(c,path,width){
    c.lineCap=c.lineJoin='round';
    for(const [color,w,x] of [['#5f3318',width+6,0],['#b26a31',width,0],['#dc9750',width*.52,-width*.16],['#f8c986',width*.16,-width*.3]]){
      c.save();c.translate(x,0);c.lineWidth=w;c.strokeStyle=color;c.stroke(new Path2D(path));c.restore();
    }
  }
  function forkBack(c){wood(c,'M2 -62 Q-26 -92 -25 -'+(TIP+4),15);oval(c,-25,-TIP-7,9,6,'#f2bd79','#5f3318',2.5)}
  function forkFront(c){
    oval(c,3,3,42,8,'#1c3a2333');
    wood(c,'M2 0 L2 -64 Q28 -92 27 -'+(TIP-4),17);oval(c,27,-TIP+1,10,6.5,'#f8c987','#5f3318',2.5);
    shape(c,'M4 -38 Q22 -56 32 -44 Q24 -30 4 -38Z','#79c942','#35702a',2.4);
    shape(c,'M-2 -26 Q-22 -38 -28 -24 Q-16 -14 -2 -26Z','#94dc4f','#35702a',2.4);
    for(let i=0;i<5;i++)oval(c,-18+7*Math.cos(i*TAU/5),2+7*Math.sin(i*TAU/5)-6,5,5,'#ff8fbd','#fff',1.4);
    oval(c,-18,-4,4,4,'#ffd93b');
  }
  function bandage(c,x1,y1,x2,y2,color,w=11){
    c.lineCap='round';
    for(const [stroke,k] of [['#40204a',w+5],[color,w],['#ffffff66',w*.3]]){
      c.beginPath();c.moveTo(x1,y1-(k<w?2:0));c.lineTo(x2,y2-(k<w?2:0));c.lineWidth=k;c.strokeStyle=stroke;c.stroke();
    }
  }
  // Fork, rubber band and hero belong together: the band runs behind and in front of the hero.
  function sling(c,x,id,px,py,drawHero,taut=1){
    c.save();c.translate(x,0);
    const far=[px-R*.82*taut,py+4];
    forkBack(c);bandage(c,-25,-TIP+7,...far,paints[id],9);
    c.save();drawHero?.();c.restore();
    if(taut>.05)panel(c,far[0]-7,far[1]-13,13,27,5,'#8a4a2a','#40204a',3);
    bandage(c,far[0],far[1],27,-TIP+13,paints[id]);forkFront(c);
    c.restore();
  }

  /* ---------- building a level ---------- */
  // A seeded generator lets a test replay the very same level.
  function rnd(lo=0,hi=1){
    a.seed=(a.seed+0x6d2b79f5)|0;
    let t=Math.imul(a.seed^a.seed>>>15,1|a.seed);t=t+Math.imul(t^t>>>7,61|t)^t;
    return lo+(hi-lo)*(((t^t>>>14)>>>0)/4294967296);
  }
  const pick=list=>list[Math.floor(rnd()*list.length)];
  const S=46,POST=22,FLOOR=66,BEAM=18,CLOUD=25;
  // Kits stack upward from the middle of a spot: k.cube(x, height above the spot).
  // From is the first level they appear in. A house that is shut on all sides is hard
  // to open high up in the air, so it waits a few more levels before it goes there.
  const FIRST=FLOOR+BEAM;
  const kits=[
    {name:'bankje',from:1,wide:134,high:114,make(k){
      k.cube(-40,0);k.cube(40,0);k.beam(0,S,134);k.cloud(0,S+BEAM)}},
    {name:'huisje',from:2,shut:5,wide:132,high:140,make(k){
      k.post(-50,0);k.post(50,0);k.beam(0,FLOOR,132);k.roof(0,FIRST,132);k.cloud(0,0)}},
    {name:'stapel',from:3,wide:60,high:190,make(k){
      const n=2+(rnd()<.55);for(let i=0;i<n;i++)k.cube(0,i*S);k.cloud(0,n*S)}},
    {name:'piramide',from:3,wide:146,high:190,make(k){
      for(let i=0;i<3;i++)for(let j=0;j<3-i;j++)k.cube((j-(2-i)/2)*(S+3),i*S);
      k.cloud(0,3*S)}},
    {name:'ijskooi',from:4,shut:3,wide:104,high:130,frame:'ijs',make(k){
      k.post(-41,0);k.post(41,0);k.beam(0,FLOOR,104);k.cloud(0,0);
      if(rnd()<.6)k.cloud(0,FIRST);else k.roof(0,FIRST,104)}},
    {name:'poort',from:5,wide:176,high:170,make(k){
      for(const s of [-1,1])for(let i=0;i<2;i++)k.cube(s*64,i*S);
      k.beam(0,2*S,176);k.roof(-62,2*S+BEAM,48,38);k.roof(62,2*S+BEAM,48,38);
      k.cloud(0,2*S+BEAM);k.gift(0,0)}},
    {name:'toren',from:6,shut:5,wide:120,high:225,make(k){
      for(const y of [0,FIRST]){k.post(-46,y);k.post(46,y);k.beam(0,y+FLOOR,120);k.cloud(0,y)}
      k.roof(0,2*FIRST,120)}},
    {name:'wafels',from:7,wide:190,high:130,make(k){
      k.cube(-71,0);k.wheel(-24,0);k.wheel(24,0);k.cube(71,0);k.beam(0,S+2,190);
      k.cloud(-30,S+2+BEAM);k.cloud(34,S+2+BEAM)}},
    {name:'trap',from:7,wide:190,high:190,make(k){
      for(let i=0;i<3;i++)for(let j=0;j<=i;j++)k.cube((i-1)*(S+3),j*S);
      k.cloud(-S-3,S);k.cloud(S+3,3*S)}},
    {name:'brug',from:8,wide:236,high:210,make(k){
      for(const s of [-1,1])for(let i=0;i<3;i++)k.cube(s*92,i*S);
      k.beam(0,3*S,236);k.cloud(0,3*S+BEAM);if(rnd()<.5)k.gift(0,0);else k.cloud(0,0)}},
    {name:'kuil',from:9,wide:156,high:150,make(k){
      for(const s of [-1,1])for(let i=0;i<3;i++)k.cube(s*54,i*S);
      k.cloud(0,0)}},
    {name:'dubbelhuis',from:10,shut:4,wide:204,high:225,make(k){
      for(const x of [-88,0,88])k.post(x,0);
      k.beam(-50.5,FLOOR,100);k.beam(50.5,FLOOR,100);k.cloud(-44,0);k.cloud(44,0);
      k.post(-46,FIRST);k.post(46,FIRST);k.beam(0,FIRST+FLOOR,120);k.cloud(0,FIRST);k.roof(0,2*FIRST,120)}},
    {name:'pakhuis',from:11,wide:176,high:200,make(k){
      k.post(-46,0);k.post(46,0);k.beam(0,FLOOR,120);k.gift(0,0);
      k.cube(-34,FIRST);k.cube(34,FIRST);k.beam(0,FIRST+S,120);k.cloud(0,FIRST+S+BEAM)}},
    {name:'kasteel',from:13,shut:3,wide:220,high:140,make(k){
      for(const s of [-1,1]){k.cube(s*84,0);k.cube(s*84,S);k.roof(s*84,2*S,48,38);k.post(s*40,0)}
      k.beam(0,FLOOR,104);k.cloud(0,0);k.cloud(0,FIRST)}}
  ];
  // Biscuit crumbles easily. Wood, ice and stone join in later, and stone keeps growing.
  function material(n){
    const list=[['koek',Math.max(.18,1-.08*n)],['hout',n>1?.65:0],['ijs',n>4?.42:0],['steen',n>7?Math.min(.75,.07*(n-6)):0]];
    let u=rnd()*list.reduce((sum,[,part])=>sum+part,0);
    return (list.find(([,part])=>(u-=part)<0)||list[0])[0];
  }
  function put(kind,name,x,y,w,h,extra={}){
    const m=stuff[name],area=kind==='dak'?w*h/2:kind==='wiel'?Math.PI*w*w/4:w*h;
    const b=Tumble.add(a.world,{x,y,mass:area/2100*m.weight,grip:m.grip,kind,material:name,size:{w,h},
      look:Math.floor(rnd()*10),hp:m.hp,full:m.hp,pop:1,...(kind==='wiel'?{r:w/2}:{pts:kind==='dak'?Tumble.roof(w,h):Tumble.box(w,h)}),...extra});
    b.pop=-.25-.5*a.world.bodies.length/40;
    return b;
  }
  function addCloud(x,bottom,r=CLOUD,mood=1){
    const b=Tumble.add(a.world,{x,y:bottom-r,r,mass:.5*(r/CLOUD)**2,grip:.7,drag:6,kind:'wolk',mood,shy:0});
    a.clouds++;return b;
  }
  function kit(x,base,frame,fill,hats){
    const at=y=>base-y;
    return {
      cube:(u,y)=>put('blok',fill,x+u,at(y)-S/2,S,S),
      post:(u,y)=>put('blok',frame,x+u,at(y)-FLOOR/2,POST,FLOOR),
      beam:(u,y,w)=>put('blok',frame,x+u,at(y)-BEAM/2,w,BEAM),
      roof:(u,y,w,h=52)=>put('dak',fill,x+u,at(y)-h/3,w,h),
      wheel:(u,y)=>put('wiel','koek',x+u,at(y)-(S+2)/2,S+2,S+2),
      gift:(u,y)=>put('doos','hout',x+u,at(y)-S/2,S,S,{mass:.5,hp:55,full:0}),
      cloud:(u,y)=>addCloud(x+u,at(y),CLOUD,rnd()<hats?2:1)
    };
  }
  function island(x,height,w){
    const b=Tumble.add(a.world,{x,y:-height+17,pts:Tumble.box(w,34),fixed:true,grip:.8,kind:'eiland',size:{w,h:34}});
    return b;
  }
  const headroom=()=>arcade.w<arcade.h?196:80;
  // Fit the whole playground on the screen, however the device is held.
  function fit(){a.scale=Math.min(arcade.w/a.wide,(arcade.floor-headroom())/a.tall);a.zoom=a.scale}
  // How far the screen shows more than the playground, on both sides.
  const margin=zoom=>(arcade.w/zoom-a.wide)/2;
  // Where can something stand? Side by side on a wide screen, and on islands above
  // each other when there is more sky than ground.
  function places(from,to,top){
    const columns=clamp(Math.floor((to-from)/255),1,3),rows=clamp(Math.floor(top/270),1,3),list=[];
    const w=(to-from)/columns,h=top/rows;
    for(let j=0;j<rows;j++)for(let i=0;i<columns;i++)
      list.push({x:from+(i+.5)*w,base:-j*h,wide:w-14,high:h-(rows>1?60:20)});
    // Begin with a target on the grass that is easy to reach.
    const first=list.splice(columns-1>>1,1);
    if(a.level<2)return first;
    return a.level<4?[...first,...list]:[...first,...list].map(s=>[rnd(),s]).sort((p,q)=>p[0]-q[0]).map(p=>p[1]);
  }
  function build(){
    const n=a.level,ratio=arcade.w/arcade.h,want=Math.min(7,Math.round(1.1+n*.33));
    const world=a.world=Tumble.world(G);world.touch=touch;world.hit=hit;
    if(skins.size>160)skins.clear();
    a.wide=clamp(640+(ratio-.46)*472,640,1400);a.x=clamp(a.wide*.155,128,195);
    const from=a.x+clamp(a.wide*.2,205,275),to=a.wide-34,top=Math.min(840,(arcade.floor-headroom())*a.wide/arcade.w);
    Object.assign(a,{turn:'aim',hop:1,clear:0,intro:1.5,help:false,shake:0,idle:0,wobble:0,theme:Math.floor((n-1)/3)%3,
      clouds:0,cheered:0,combo:0,hero:null,drag:null,key:null,pull:[0,0],
      balloons:[],treats:[],happy:[],caps:[],trail:[],old:[],tips:[],tall:330,
      force:Math.max(1150,Math.sqrt(2*G*(top+70)))});  // a full pull reaches every corner
    Tumble.add(world,{x:a.wide/2,y:300,pts:Tumble.box(9000,600),fixed:true,grip:.8,kind:'gras'});
    const slots=places(from,to,top),used=new Set(),hats=n>8?Math.min(.5,(n-7)*.06):0;
    while(slots.length&&(!used.size||a.clouds<want)){
      const slot=slots.shift(),fits=kits.filter(k=>k.from+(slot.base?k.shut||0:0)<=n&&k.wide<=slot.wide&&k.high<=slot.high&&!used.has(k));
      if(!fits.length)continue;
      // A new kit gets a level of its own. The simplest ones slowly make room for the others.
      const debut=!used.size&&fits.find(k=>k.from===n),recent=fits.filter(k=>k.from>Math.min(n-7,5)),k=debut||pick(recent.length?recent:fits);
      used.add(k);
      const x=slot.x+rnd(-.5,.5)*(slot.wide-k.wide)*.8;let base=slot.base;
      // On a wide screen, some of them float a little above the grass.
      if(!base&&n>3&&slot.high-k.high>150&&rnd()<.4)base=-rnd(95,Math.min(230,slot.high-k.high-30));
      if(base)island(x,-base,Math.max(150,k.wide+34));
      k.make(kit(x,base,k.frame||material(n),n===1?'koek':material(n),hats));
      a.tall=Math.max(a.tall,k.high-base+45);
    }
    // Every fifth level has one enormous grump to deal with.
    if(n%5===0)for(let x=from-10;x<to-30;x+=24)if(free(x,-43,45)){Object.assign(addCloud(x,0,41),{big:true,mood:2});break}
    // The other clouds hang from a balloon.
    for(let i=n>3?Math.max(want-a.clouds,rnd()<.45?1:0):0,tries=0;i>0&&tries<60;tries++){
      const x=rnd(from-50,to-30),y=-rnd(top*.36,top*.9);
      if(!free(x,y,100)||a.balloons.some(b=>Math.hypot(b.x-x,b.y0-y)<150))continue;
      a.balloons.push({x,y,x0:x,y0:y,sway:clamp((n-9)*8,0,60),n:Math.floor(rnd()*7),phase:rnd(0,TAU)});a.clouds++;i--;a.tall=Math.max(a.tall,95-y);
    }
    // Stars show a good way to one of the clouds. Later on they are a detour for fans.
    const goals=[...world.bodies.filter(b=>b.kind==='wolk'),...a.balloons];
    for(let tries=0;tries<24&&!a.treats.length;tries++){
      const goal=pick(goals),[vx,vy]=aimAt(goal.x,goal.y,n<4?.9-tries*.03:rnd(.35,1.15));
      const arc=(n<4?[.34,.52,.7]:[.4,.6]).map(f=>{
        const s=f*(goal.x-a.x)/vx;return {x:a.x+vx*s,y:-TIP+vy*s+G*s*s/2};
      });
      if(arc.every(({x,y})=>y<-60&&y>35-top&&free(x,y,46)))a.treats=arc;
    }
    a.shots=a.quiver=clamp(Math.round(a.clouds*Math.max(.4,.68-.011*n))+1,n<7?4:3,5);
    a.tall=Math.min(a.tall,Math.max(top,330));a.see=n<4?1:clamp(1.02-.05*n,.45,.85);
    Tumble.sleep(world);fit();livesUI(a);scoreUI(a);
  }
  const free=(x,y,room)=>a.world.bodies.every(b=>b.kind==='gras'||x<b.x0-room||x>b.x1+room||y<b.y0-room||y>b.y1+room);
  // The speed that hits a point at a given angle.
  function aimAt(x,y,angle){
    const dx=x-a.x,dy=-TIP-y;
    for(let q=angle;q<1.5;q+=.06){
      const room=dx*Math.tan(q)-dy;
      if(room<=0)continue;
      const v=Math.sqrt(G*dx*dx/(2*Math.cos(q)**2*room));
      if(v<=a.force)return [v*Math.cos(q),-v*Math.sin(q)];
    }
    return [a.force*.5,-a.force*.86];
  }

  /* ---------- playing ---------- */
  function start(){
    fitArcade();
    a={level:1,clock:0,power:0,spin:0,step:0,lives:5,points:0,stars:0,tricks:0,combo:0,bits:[],over:0,ready:false,seed:Math.floor(Math.random()*2**31)};
    build();
    // Calculate the recording now, so the first launch does not have to wait for it.
    hush();if(Sound.effects)tape(Sound.effects.audio);
  }
  function resize(){
    fitArcade();if(!a)return;
    a.drag=a.key=null;a.pull=[0,0];a.ready=false;fit();
  }
  function say(x,y,text,color='#cc266f',size=30){a.tips.push({x,y,text,color,size,life:1.15})}
  function cheer(b){
    // A cap or a very bad temper takes more than one bump.
    if(b.shy>0)return false;
    if(b.mood>1){
      b.mood--;b.shy=.5;Sound.fx('squish');fireworks(a,b.x,b.y-b.r,9);
      if(b.big){b.r=31;b.reach=31;b.big=false;b.mood=1;Tumble.place(b)}
      else a.caps.push({x:b.x,y:b.y-b.r,vx:a.hero?.vx*.25||60,vy:-330,a:0,life:1.6});
      Tumble.wake(a.world);return false;
    }
    a.cheered++;a.combo++;
    const points=50+50*a.combo;
    a.points+=points;scoreUI(a);say(b.x,b.y-26,'+'+points,['#cc266f','#cc266f','#8b3fd1','#0b78d8'][Math.min(3,a.combo)],24+4*Math.min(5,a.combo));
    fireworks(a,b.x,b.y,20);Sound.fx('rescue');
    a.happy.push({x:b.x,y:b.y,r:b.r,age:0,slot:a.happy.length});
    if(b.kind){Tumble.remove(a.world,b);Tumble.wake(a.world)}
    if(a.cheered===a.clouds)finish();
    return true;
  }
  function finish(){
    a.clear=2.7;a.turn='clear';a.bonus=.55;a.drag=a.key=null;
    a.points+=25*a.level;scoreUI(a);Sound.fx('bonus');
    if(a.level%3===0&&a.lives<5){a.lives++;livesUI(a);say(a.x+70,-TIP-115,'+1 hartje','#e01f4f',32)}
  }
  // A cloud below a balloon.
  const BASKET=62;
  function pop(o){
    a.balloons=a.balloons.filter(b=>b!==o);fireworks(a,o.x,o.y,10);Sound.fx('pop',1);
    cheer({x:o.x,y:o.y+BASKET,r:CLOUD-2,mood:1});
  }
  function burst(b){
    // The surprise box pops open and pushes everything around it away.
    Tumble.remove(a.world,b);Tumble.wake(a.world);Sound.fx('bonus');Sound.fx('impact');a.shake=1;
    fireworks(a,b.x,b.y,46);
    for(let i=0;i<26;i++)a.bits.push({x:b.x,y:b.y,vx:rnd(-330,330),vy:rnd(-520,-60),life:rnd(.7,1.5),color:hues[i%7],r:4,strip:rnd(0,TAU)});
    for(const o of a.world.bodies.slice()){
      if(o.fixed||o.gone||o===a.hero)continue;
      const dx=o.x-b.x,dy=o.y-b.y,d=Math.hypot(dx,dy),f=1-d/185;
      if(f<=0)continue;
      if(o.kind==='wolk'){cheer(o);continue}
      const push=(130+430*f)/Math.max(1,Math.sqrt(o.mass));
      o.vx+=dx/(d||1)*push;o.vy+=dy/(d||1)*push-90*f;o.w+=rnd(-3,3)*f;
      if(o.kind==='doos')o.fuse=.16;else hurt(o,f*330);
    }
    for(const o of a.balloons)if(Math.hypot(o.x-b.x,o.y+BASKET-b.y)<170)pop(o);
  }
  function crumble(b){
    const m=stuff[b.material],{w,h}=b.size;
    Tumble.remove(a.world,b);a.points+=m.points;scoreUI(a);
    Sound.fx(b.material==='steen'?'impact':b.material==='ijs'?'star':'pop',b.material==='hout'?0:2);
    const c=Math.cos(b.a),s=Math.sin(b.a);
    for(let i=0;i<Math.min(14,5+w*h/260);i++){
      const u=rnd(-w/2,w/2),v=rnd(-h/2,h/2);
      a.bits.push({x:b.x+u*c-v*s,y:b.y+u*s+v*c,vx:b.vx*.4+rnd(-130,130),vy:b.vy*.4+rnd(-230,30),life:rnd(.4,.95),color:m.crumbs[i%3],r:rnd(4,9),chip:rnd(0,TAU)});
    }
  }
  function hurt(b,amount){
    b.hp-=amount;
    if(b.hp>0)return false;
    if(b.kind==='doos')burst(b);else crumble(b);
    return true;
  }
  // Clouds are soft, so a hero flies right through them.
  function touch(p,q){
    const other=p.kind==='held'?q:q.kind==='held'?p:null;
    if(!other)return false;
    if(other.kind==='wolk'){
      const soft=other.mood<2&&!(other.shy>0);
      if(soft){cheer(other);a.hero.vx*=.93;a.hero.vy*=.93;return true}
      if(other.shy>0)return true;
      cheer(other);a.hero.vx*=-.25;a.hero.vy=-190;a.hero.bumped=true;return true;
    }
    if(other.kind==='doos'){burst(other);return true}
    return false;
  }
  function hit(p,q,force){
    const hero=p.kind==='held'?p:q.kind==='held'?q:null;
    if(hero&&!hero.bumped&&force>40){hero.bumped=true;hero.w=clamp(hero.vx/90,-7,7)}
    for(const [b,o] of [[p,q],[q,p]]){
      if(b.gone)continue;
      if(b.kind==='wolk'){if(o!==hero&&force>(b.mood>1?80:40))cheer(b);continue}
      const m=stuff[b.material];if(!m)continue;
      const blow=force*(o===hero?1.8:1)-m.skip;
      if(blow>0&&hurt(b,blow)&&o===hero){
        // Smashing through something costs only part of the speed.
        hero.vx=mix(hero.vx,hero.ox,.74);hero.vy=mix(hero.vy,hero.oy,.74);
      }
    }
    if(force>150&&!hero)Sound.fx('land',2);
    if(hero&&force>120){Sound.fx(force>500?'impact':'land',0);a.shake=Math.max(a.shake,clamp(force/1500,0,.8))}
  }
  const pouch=()=>{
    // The pouch follows the finger like elastic: easy at first, then heavier.
    const [x,y]=a.pull,d=Math.hypot(x,y),f=Math.min(1,d/DRAG),k=d?Math.min(122,a.x-34)*(1-(1-f)**1.7)/d:0;
    return {x:x*k,y:Math.min(y*k,TIP-R-6),power:f};
  };
  const speed=()=>{
    const [x,y]=a.pull,d=Math.hypot(x,y)||1,f=Math.min(1,d/DRAG);
    return [-x/d*a.force*f,-y/d*a.force*f];
  };
  /* ---------- the sound of a flight ---------- */
  // Bobbie sounds like a helicopter, River like a propeller plane and Arwen like magic. Each
  // sound is a short recording that is calculated here, so there is nothing to download.
  const RATE=22050,tapes=[];
  // Soft noise that repeats without a click, because the filters run around the loop twice.
  // The dice always fall the same way, so what was tested is what children hear.
  function breeze(n,low,high,dice){
    const w=Float32Array.from({length:n},()=>(dice=dice*16807%2147483647)/2**30-1),d=new Float32Array(n);
    const k=1-Math.exp(-TAU*low/RATE),j=1-Math.exp(-TAU*high/RATE);let u=0,v=0,x=0;
    for(let i=0;i<n*2;i++){u+=(w[i%n]-u)*k;v+=(u-v)*k;x+=(v-x)*j;d[i%n]=v-x}
    const level=Math.sqrt(d.reduce((s,q)=>s+q*q,0)/n);return d.map(q=>q/level);
  }
  const recipes=[
    // A wand sweeps along six bells. A warm chord swells and fairy dust sparkles behind it.
    ()=>{
      const d=new Float32Array(RATE*1.9),pitch=n=>440*2**((n-69)/12),odd=n=>(Math.sin(n*127.1+3)*43758.5453%1+1)%1;
      // A tone that dies away: the tip of an arrow that turns round and gets shorter.
      const tone=(f,at,v,fade,swell)=>{
        const k=Math.exp(-1/fade/RATE),c=Math.cos(TAU*f/RATE)*k,s=Math.sin(TAU*f/RATE)*k,from=Math.round(at*RATE),n=Math.min(d.length-from,fade*RATE*7);
        for(let i=0,x=0,y=v;i<n;i++){d[from+i]+=swell?x*Math.min(1,i/RATE/swell):x;[x,y]=[x*c+y*s,y*c-x*s]}
      };
      [79,83,86,91,95,98].forEach((n,i)=>{
        const f=pitch(n),v=.6+.07*i;tone(f,i*.035,v*.62,.41);tone(f*2.756,i*.035,v*.18,.16);tone(f*5.404,i*.035,v*.03,.06);
      });
      for(const n of [67,71,74,79,81])tone(pitch(n),0,.17,.6,.35);
      for(let i=0;i<46;i++){
        const f=2100*2.5**odd(i),at=.18+i*.036+.04*odd(i+300),v=.16*(.5+odd(i+500))*(1-i/92);
        tone(f,at,v,.05+.04*odd(i+900));tone(f*1.52,at,v*.5,.035);
      }
      return d.map((x,i)=>x*Math.min(1,(d.length-i)/RATE*8));
    },
    // Two engine tones that lie close together make the throb of an old airplane, and every
    // puff of the engine brings some air along.
    ()=>{
      const n=RATE/2,puff=Float32Array.from({length:512},(_,i)=>{
        let x=0;for(let h=1;h<10;h++)x+=Math.sin(TAU*h*i/512+.7*h*h)*h**-.83*(1+.72*Math.exp(-(((h-10)/3.6)**2)));return x;
      });
      const tone=(turns,i)=>puff[Math.floor(turns*i/n*512)%512];
      return breeze(n,1580,20,36).map((air,i)=>{
        const beat=Math.sin(TAU*45*i/n);
        return 1.6*Math.tanh(.145*(1+.26*beat)*(tone(42,i)+.3*tone(43,i+80))+.08*(1+.73*beat)*air);
      });
    },
    // Twelve chops of air. They swell and fade, because sharp ones sound like a gun.
    ()=>{
      const n=RATE*.8;
      return breeze(n,890,200,26).map((air,i)=>{
        const p=i/n*12%1/.18,chop=(p*Math.exp(1-p))**3.4*(Math.floor(i/n*12)%2?.77:1);
        return Math.tanh(.6*air*(.35+.65*chop));
      });
    }
  ];
  function tape(audio){
    if(!tapes[chosen]){const d=recipes[chosen]();(tapes[chosen]=audio.createBuffer(1,d.length,RATE)).getChannelData(0).set(d)}
    return tapes[chosen];
  }
  // The magic plays once, the engines go round. `voice` is what sounds at the moment.
  let voice=null;
  function sound(rate,volume,loop=false){
    if(!Sound.effects)return;
    const {audio,out}=Sound.effects,source=audio.createBufferSource(),gain=audio.createGain();
    source.buffer=tape(audio);source.loop=loop;source.playbackRate.value=rate;gain.gain.value=volume;
    source.connect(gain);gain.connect(out);source.start();voice={audio,source,level:gain.gain,at:-1};
  }
  function hush(){
    if(!voice)return;
    const {audio,source,level}=voice,t=audio.currentTime;voice=null;
    level.cancelScheduledValues(t);level.setTargetAtTime(0,t,.07);source.stop(t+.5);
  }
  // Every step of a flight says how fast and how loud the engine is. Without a new step, on the
  // pause screen for example, it fades out by itself.
  function engine(rate,volume){
    if(!voice)sound(rate,0,true);
    if(!voice||voice.audio.currentTime<voice.at+.04)return;
    const {audio,source,level}=voice,t=voice.at=audio.currentTime;
    source.playbackRate.setTargetAtTime(rate,t,.06);
    level.cancelScheduledValues(t);level.setTargetAtTime(volume,t,.03);level.setTargetAtTime(0,t+.16,.05);
  }
  function hum(){
    const b=a.hero;
    if(!b||!chosen&&b.bumped)return hush();
    if(!chosen)return;
    // Softer after a bump, and softer again while the hero leaves the scene.
    const fade=Math.max(0,1-a.since*1.6)*(1-.8*clamp((b.x-a.wide)/220,0,1)),fast=clamp(Math.hypot(b.vx,b.vy)/1000,0,1.2);
    if(chosen===1)engine(b.bumped?.6:.7+.3*fast+(a.hover>0?.14:0),fade*.32);
    else engine(.3+.8*a.power,fade*.255);
  }

  function launch(){
    const p=pouch(),[vx,vy]=speed();
    a.drag=a.key=null;a.pull=[0,0];
    if(p.power<.13){a.wobble=.5;return}
    a.hero=Tumble.add(a.world,{x:a.x+p.x,y:-TIP+p.y,vx,vy,r:R,mass:2.1,grip:.5,bounce:.24,drag:3.4,kind:'held',lively:true});
    // The band guides the hero to the fork in a straight line. Gravity joins in from there.
    Object.assign(a,{turn:'fly',band:Math.hypot(p.x,p.y)/Math.hypot(vx,vy),flight:0,still:0,since:0,boost:1,hover:0,combo:0,trail:[],angle:0,wobble:.6});
    a.shots--;a.idle=0;Sound.fx('spring');if(!chosen)sound(1,.12);
  }
  // One extra trick in the air, different for each hero.
  function trick(){
    const b=a.hero;
    if(!b||a.turn!=='fly'||!a.boost||b.bumped)return;
    a.boost=0;a.tricks++;fireworks(a,b.x,b.y,14);
    if(chosen===0){b.vy=Math.min(b.vy,0)*.35-470;b.vx=Math.max(b.vx,300);sound(1.5,.12)}
    else if(chosen===1){const v=Math.hypot(b.vx,b.vy),k=Math.max(v*1.35,960)/v;b.vx*=k;b.vy*=k;a.hover=.45;Sound.fx('boost')}
    else{a.hover=1.15;b.vx=Math.max(b.vx,360);Sound.fx('lift')}
  }
  function land(){
    // Puff! Back to the slingshot for the next turn.
    const b=a.hero;
    if(b){fireworks(a,clamp(b.x,0,a.wide),Math.min(b.y,-20),16);Tumble.remove(a.world,b);a.old=a.trail.filter((_,i)=>i%3===0)}
    a.hero=null;a.hop=0;
    if(a.turn!=='fly')return;
    if(a.shots>0){a.turn='aim';Sound.fx('tap')}
    else{a.turn='wait';a.patience=0}
  }
  function lose(){
    a.lives--;livesUI(a);Sound.fx('lost');
    if(!a.lives){a.over=1.2;a.turn='over';return}
    a.shots=a.quiver;a.turn='aim';a.hop=0;a.help=true;
    say(a.x+60,-TIP-120,'Nog een keer!','#cc266f',34);
  }
  function update(dt,[input]){
    a.clock+=dt;tickBits(a,dt);
    // The rotor, the propeller and the legs speed up and slow down without a jump.
    const pace=a.hero?a.hero.bumped?.35:a.hover>0?1.25:1:Math.max(pouch().power*.55,a.turn==='clear'?.7:0);
    a.power=mix(a.power,pace,1-Math.exp(-dt*9));a.spin+=dt*(1+4*a.power);a.step+=dt*(1+1.5*a.power);
    for(const b of a.bits)if(b.y>-3&&b.vy>0&&(b.chip||b.strip)){b.y=-3;b.vy*=-.25;b.vx*=.6}
    a.intro=Math.max(0,a.intro-dt);a.shake=Math.max(0,a.shake-dt*2.6);a.wobble=Math.max(0,a.wobble-dt);a.hop=Math.min(1,a.hop+dt*2.6);
    a.caps=a.caps.filter(q=>(q.life-=dt)>0);for(const q of a.caps){q.vy+=G*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.a+=6*dt}
    for(const p of a.tips){p.life-=dt;p.y-=38*dt}a.tips=a.tips.filter(p=>p.life>0);
    for(const h of a.happy)h.age+=dt;
    for(const b of a.world.bodies){if(b.pop<1)b.pop=Math.min(1,b.pop+dt*2.8);if(b.shy>0)b.shy-=dt;if(b.fuse&&(b.fuse-=dt)<=0){burst(b);break}}
    for(const b of a.balloons){b.y=b.y0+26*Math.sin(a.clock*1.1+b.phase);b.x=b.x0+b.sway*Math.sin(a.clock*.7+b.phase)}
    if(a.over>0){if((a.over-=dt)<=0)go('end');return}
    steer(dt,input);
    fly(dt);
    hum();
    Tumble.step(a.world,dt);
    // A cloud that is out of reach had enough of a ride to be happy again.
    const side=margin(a.scale)+45;
    for(const b of a.world.bodies.slice()){
      if(b.kind==='wolk'&&(b.x<a.x+25||b.x>a.wide+side)){b.mood=1;b.shy=0;cheer(b)}
      else if(b.size&&!b.fixed&&(b.x<-side||b.x>a.wide+side))Tumble.remove(a.world,b);
    }
    if(a.turn==='clear'){
      a.bonus-=dt;
      // Turns that are left over become extra points, one by one.
      if(a.bonus<=0&&a.shots>0){a.shots--;a.points+=75;a.bonus=.32;scoreUI(a);Sound.fx('star');say(48+a.shots*78,34,'+75','#d97b00',26);a.clear=Math.max(a.clear,1.25)}
      if((a.clear-=dt)<=0){a.level++;build();a.hop=0}
    }else if(a.turn==='wait'){
      a.patience+=dt;
      if(a.world.bodies.every(b=>b.fixed||b.rest)||a.patience>4)lose();
    }
    const b=a.hero,room=b?Math.min(a.scale,(arcade.floor-70)/Math.max(1,-b.y+70)):a.scale;
    a.zoom=mix(a.zoom,Math.max(room,a.scale*.5),1-Math.exp(-dt*(room<a.zoom?9:3)));
  }
  // Keyboard: turn with the arrows, hold to stretch, release to fly.
  function steer(dt,{axis,fire}){
    if(!fire)a.ready=true;
    if(a.turn==='fly'){if(fire&&a.ready){a.ready=false;trick()}return}
    if(a.turn!=='aim'||a.drag)return;
    a.idle+=dt;
    if(!a.key){if(!axis&&!(fire&&a.ready))return;a.key={angle:.72,power:.5,held:0,way:1}}
    const k=a.key;a.idle=0;
    k.angle=clamp(k.angle-axis*dt*.75,-.45,1.5);
    if(fire&&a.ready){
      if(!k.held)k.power=.2;
      k.held+=dt;k.power+=k.way*dt*.62;
      if(k.power>=1){k.power=1;k.way=-1}else if(k.power<.2)k.way=1;
    }
    a.pull=[-Math.cos(k.angle)*DRAG*k.power,Math.sin(k.angle)*DRAG*k.power];
    if(!fire&&k.held>0)launch();
  }
  function fly(dt){
    const b=a.hero;if(!b)return;
    a.flight+=dt;a.hover=Math.max(0,a.hover-dt);
    b.float=a.band>0?0:a.hover>0&&!b.bumped?chosen===1?.25:0:1;a.band-=dt;
    if(a.hover>0&&chosen===2&&!b.bumped)b.vy=mix(b.vy,-70,1-Math.exp(-dt*7));
    // Small hands get some help: a cloud nearby pulls a little in the first levels.
    const help=a.help?1500:Math.max(0,1700-250*a.level);
    if(help&&!b.bumped&&a.band<=0)for(const o of a.world.bodies){
      const d=o.kind==='wolk'?Math.hypot(o.x-b.x,o.y-b.y):999;
      if(d<130){b.vx+=(o.x-b.x)/d*help*dt;b.vy+=(o.y-b.y)/d*help*dt}
    }
    if(Math.floor(a.flight*40)!==Math.floor((a.flight-dt)*40)&&!b.bumped)a.trail.push([b.x,b.y]);
    if(b.bumped)a.angle+=b.w*dt;
    else{
      const aim=Math.atan2(b.vy,b.vx)*[.62,.85,.16][chosen];
      a.angle=mix(a.angle,aim,1-Math.exp(-dt*12));
    }
    for(const s of a.treats)if(!s.taken&&Math.hypot(s.x-b.x,s.y-b.y)<R+30){
      s.taken=true;a.stars++;a.points+=25;scoreUI(a);Sound.fx('star');fireworks(a,s.x,s.y,9);
    }
    for(const o of a.balloons)if(Math.min(Math.hypot(o.x-b.x,o.y+BASKET-b.y),Math.hypot(o.x-b.x,o.y-b.y))<R+28)pop(o);
    const slow=Math.hypot(b.vx,b.vy)<38;
    a.still=b.bumped&&slow?a.still+dt:0;
    const side=margin(a.zoom)+75;
    if(b.bumped)a.since+=dt;
    if(a.still>.4||a.since>3.6||b.x>a.wide+side||b.x<-side||a.flight>9)land();
  }

  /* ---------- touch and mouse ---------- */
  const unit=()=>arcade.w/field.clientWidth/a.zoom;
  const playing=()=>screenName==='run'&&games[mode]===Sling;
  $('run').addEventListener('pointerdown',e=>{
    if(!playing()||e.button>0||e.target.closest('button'))return;
    if(a.turn==='fly')return trick();
    if(a.turn!=='aim'||a.drag||a.hop<.5)return;
    e.preventDefault();a.key=null;a.pull=[0,0];
    a.drag={id:e.pointerId,x:e.clientX,y:e.clientY,way:0,tick:0};$('run').setPointerCapture(e.pointerId);
  });
  $('run').addEventListener('pointermove',e=>{
    if(!playing()||a.drag?.id!==e.pointerId)return;
    const d=a.drag;let x=(e.clientX-d.x)*unit(),y=(e.clientY-d.y)*unit();
    // Pulling back and throwing forward both work, whichever comes first.
    if(!d.way&&Math.hypot(x,y)>16)d.way=x>10&&x>Math.abs(y)*.35?-1:1;
    if(d.way){x*=d.way;y*=d.way}
    a.pull=[Math.min(x,-1),y];a.idle=0;
    const step=Math.floor(pouch().power*8);if(step!==d.tick){if(step>d.tick)Sound.fx('paint',step-3);d.tick=step}
  });
  $('run').addEventListener('pointerup',e=>{if(playing()&&a.drag?.id===e.pointerId)launch()});
  for(const type of ['pointercancel','lostpointercapture'])$('run').addEventListener(type,e=>{
    if(a?.drag?.id===e.pointerId){a.drag=null;a.pull=[0,0]}
  });

  /* ---------- drawing the playground ---------- */
  function hand(c,x,y,k=1){
    c.save();c.translate(x,y);c.rotate(-.35);c.scale(k,k);
    shape(c,'M-6 -4 V-30 Q-6 -37 0 -37 Q6 -37 6 -30 V-12 L24 -7 Q31 -5 30 3 L26 24 Q25 32 17 32 H-1 Q-8 32 -12 26 L-24 7 Q-27 1 -21 -3 Q-16 -5 -12 1 L-6 9Z','#fff','#274a86',3.4);
    c.restore();
  }
  function dots(c,x,y,vx,vy,t,limit,stop){
    // The same steps as the simulation, so the hero really follows the dots.
    for(let i=1;i<60;i++){
      const s=i*.052+(t*.9%1)*.052;
      if(s>limit)break;
      const u=x+vx*s,v=y+vy*s+G*s*(s+1/120)/2;
      if(v>-8||stop(u,v))break;
      const r=8.5*(1-.55*s/limit);
      oval(c,u,v,r,r,'#fff','#2c63b5',2.4);
    }
  }
  const blocked=(x,y)=>a.world.bodies.some(b=>b.kind!=='gras'&&b.kind!=='wolk'&&x>b.x0-R*.6&&x<b.x1+R*.6&&y>b.y0-R*.6&&y<b.y1+R*.6);
  function ribbon(c,list,id,t){
    if(list.length<2)return;
    const n=list.length;c.save();c.lineCap=c.lineJoin='round';
    if(id===0){
      for(let k=0;k<7;k++){
        c.beginPath();
        list.forEach(([x,y],i)=>{
          const [u,v]=list[Math.min(i+1,n-1)],[p,q]=list[Math.max(i-1,0)],l=Math.hypot(u-p,v-q)||1,o=(k-3)*5.2;
          c.lineTo(x-(v-q)/l*o,y+(u-p)/l*o);
        });
        c.strokeStyle=hues[k];c.globalAlpha=.8;c.lineWidth=6;c.stroke();
      }
    }else list.forEach(([x,y],i)=>{
      const age=(n-i)/n;
      if(id===1){if(i%2===0){c.globalAlpha=.85*(1-age);puff(c,x,y+4*Math.sin(i),44+34*age,1)}}
      else if(i%2===0){c.globalAlpha=.9*(1-age);oval(c,x,y-26,26-12*age,7-3*age,null,i%4?'#ffd27a':'#fff',4)}
    });
    c.restore();
  }
  function ground(c,from,to,theme){
    c.fillStyle=band(c,0,0,0,220,[['#8bd13c','#407d60'],['#ffb46b','#a7508a'],['#70c6fe','#2554ab']][theme]);c.fillRect(from-40,4,to-from+80,1200);
    for(let x=from-60;x<to+60;x+=356)sprite(c,theme===0?'turf':'cloud',x+178,26,392,70);
  }
  function draw(){
    const c=ctx,{w,h,floor}=arcade,t=a.clock,z=a.zoom,left=-margin(z),right=a.wide-left;
    skyScene(c,w,h,t,a.theme);
    c.save();c.translate((w-a.wide*z)/2,floor);
    if(a.shake>0&&!reduced)c.translate(Math.sin(t*71)*5*a.shake,Math.cos(t*83)*5*a.shake);
    c.scale(z,z);
    // Far away, a tree and a building of the season.
    c.save();c.globalAlpha=.62;roadside(c,a.wide*.985-60,10,a.wide>900?300:230,a.theme,true);roadside(c,a.x-105,8,a.wide>900?250:190,a.theme);c.restore();
    ground(c,left,right,a.theme);
    for(const b of a.world.bodies)if(b.kind==='eiland'){
      sprite(c,a.theme===0?'turf':'cloud',b.x,b.y+(a.theme===0?6:4),b.size.w+26,a.theme===0?66:60);
    }
    for(const [x,y] of a.old)oval(c,x,y,4,4,'#ffffffaa','#3f7fc455',1.5);
    for(const s of a.treats)if(!s.taken)star(c,s.x,s.y+3*Math.sin(t*3+s.x),44,.2*Math.sin(t*2.4+s.x));
    for(const b of a.balloons){balloon(c,b.x,b.y,b.n,t);face(c,b.x,b.y+BASKET,CLOUD-2,b,t)}
    if(a.hero)ribbon(c,a.trail.slice(-34).concat(a.hero.bumped?[]:[[a.hero.x,a.hero.y]]),chosen,t);
    const p=pouch(),aiming=a.turn==='aim'&&(a.drag||a.key)&&p.power>=.13;
    if(aiming)dots(c,a.x,-TIP,...speed(),t,(a.help?1:a.see)*2.3,blocked);
    for(const b of a.world.bodies)if(b.size&&b.kind!=='eiland')block(c,b);
    for(const b of a.world.bodies)if(b.kind==='wolk')face(c,b.x,b.y,b.r,b,t);
    for(const q of a.caps){c.save();c.translate(q.x,q.y);c.rotate(q.a);c.globalAlpha=clamp(q.life*2,0,1);acorn(c,0,0,.95);c.restore()}
    // The hero in the pouch, or an empty band that swings back.
    const waiting=a.turn==='aim'||a.turn==='clear'&&!a.hero,hop=1-a.hop,joy=a.turn==='clear';
    const swing=a.wobble>0?Math.sin(a.wobble*42)*26*a.wobble:0,moving={power:a.power,spin:a.spin,step:a.step};
    sling(c,a.x,chosen,waiting?p.x:swing,-TIP+(waiting?p.y:8),waiting?()=>{
      const lean=p.power*Math.atan2(speed()[1],speed()[0])*[.6,.8,.2][chosen];
      const x=p.x-hop*150,y=p.y-TIP-Math.sin(hop*Math.PI)*90+hop*40-(joy?Math.abs(Math.sin(t*6))*24:0);
      glow(c,x,y,92);flyer(c,chosen,x,y,HERO,t,{...moving,angle:lean,swing:p.power*.25,joy});
    }:null,waiting?1:.2);
    if(a.hero){
      const b=a.hero,push=clamp((b.vx-300)/1500,-.3,.4);
      glow(c,b.x,b.y,92);flyer(c,chosen,b.x,b.y,HERO,t,{...moving,angle:a.angle,swing:push,joy:!b.bumped});
      if(b.bumped)for(let i=0;i<3;i++)sparkle(c,b.x+Math.cos(t*6+i*2.1)*36,b.y-50+Math.sin(t*6+i*2.1)*9,9,'#fff17a');
      else if(a.boost&&a.flight>.25){c.save();c.globalAlpha=.55+.4*Math.sin(t*14);oval(c,b.x,b.y,70,70,null,'#fffbd0',4);c.restore();
        // Until someone tries it, tell them about the extra trick.
        if(!a.tricks&&a.level<4)label(c,navigator.maxTouchPoints>0?'Tik!':'Klik!',b.x,b.y-88,30,'#cc266f')}
    }
    queue(c,t);
    for(const f of a.happy)rise(c,f,t);
    c.save();
    for(const b of a.bits){
      c.globalAlpha=clamp(b.life*3,0,1);
      if(b.chip||b.strip){c.save();c.translate(b.x,b.y);c.rotate((b.chip||b.strip)+t*7);c.fillStyle=b.color;c.fillRect(-b.r,-b.r*.4,b.r*2,b.strip?b.r:b.r*1.3);c.restore()}
      else sparkle(c,b.x,b.y,b.r,b.color);
    }
    c.restore();
    for(const s of a.tips){c.save();c.globalAlpha=clamp(s.life*3,0,1);label(c,s.text,s.x,s.y,s.size/Math.max(.7,z)*.9,s.color);c.restore()}
    if(a.turn==='aim'&&!a.drag&&!a.key&&(a.level===1&&a.hop>=1&&a.intro<=0||a.idle>7))lesson(c,t);
    c.restore();
    if(a.intro>0||a.clear>0)label(c,a.clear>0?'Alle wolkjes blij!':'Level '+a.level,w/2,floor*(w<h?.36:.34),Math.min(w*.074,60),'#d92261');
  }
  // In a still picture Bobbie's tail points forward.
  const HERO=.32,STILL=[,,.065];
  function face(c,x,y,r,b,t){
    const hero=a.hero,near=hero&&!hero.bumped&&Math.hypot(hero.x-x,hero.y-y)<270;
    cloud(c,x,y,r,t,{mood:b.mood??1,big:b.big,night:a.theme===2,scared:near||b.shy>0||a.world.calm===0&&b.vy>60?1:0,look:hero?clamp((hero.x-x)/160,-1,1):-1,angle:b.a||0});
  }
  // Friends that cheered up float to the sky and keep watching from there.
  function rise(c,f,t){
    const top=-(arcade.floor-(arcade.w<arcade.h?235:120))/a.zoom;
    const e=smooth(f.age/2.4),x=mix(f.x,a.wide*(.3+.4*((f.slot*.38)%1))+18*Math.sin(t+f.slot),e),y=mix(f.y,top+38*(f.slot%3),e);
    c.save();c.globalAlpha=mix(1,.94,e);cloud(c,x,y+4*Math.sin(t*2+f.slot),f.r*(1+.35*Math.sin(Math.min(1,f.age*2.5)*Math.PI)),t,{mood:0});c.restore();
    if(e<1)for(let i=0;i<3;i++)sparkle(c,x+34*Math.cos(t*4+i*2.1),y+34*Math.sin(t*4+i*2.1),8,'#fff6a0');
  }
  function queue(c,t){
    // How many turns are left? Count the little friends that wait on the grass.
    const left=a.turn==='aim'?a.shots-1:a.shots;
    for(let i=0;i<left;i++){const x=48+i*78,y=80+3*Math.sin(t*3+i);glow(c,x,y,44);flyer(c,chosen,x,y,.16,t+i*.4)}
  }
  function lesson(c,t){
    const f=(t*.45)%1,k=smooth(f/.55),x=a.x-k*104,y=-TIP+k*62;
    c.save();c.globalAlpha=clamp(Math.min(f*8,(1-f)*5),0,1);
    c.setLineDash([4,13]);c.lineCap='round';c.lineWidth=6;c.strokeStyle='#fff';c.beginPath();c.moveTo(a.x-10,-TIP+6);c.lineTo(a.x-104,-TIP+62);c.stroke();c.setLineDash([]);
    if(f>.55)oval(c,x,y,20+(f-.55)*90,20+(f-.55)*90,null,'#fff',5);
    hand(c,x+6,y+36,1.25);c.restore();
  }

  /* ---------- menu, guide and results ---------- */
  function stack(c,x,base,k,t){
    c.save();c.translate(x,base);c.scale(k,k);
    const b=(kind,m,u,y,w,h,look)=>c.drawImage(skin(kind,m,w,h,look,false),u-w/2-6,-y-h-6,w+12,h+12);
    b('blok','hout',-40,0,S,S,0);b('blok','hout',40,0,S,S,1);b('blok','koek',0,S,134,BEAM,2);
    cloud(c,0,-S-BEAM-CLOUD,CLOUD,t,{look:-1});c.restore();
  }
  function tile(c){
    skyScene(c,500,452,2,0);c.save();c.translate(0,372);ground(c,0,500,0);c.restore();
    c.save();c.translate(96,392);c.scale(1.35,1.35);forkBack(c);bandage(c,-25,-TIP+7,30,-TIP+22,paints[1],9);forkFront(c);c.restore();
    c.save();c.globalAlpha=.9;for(let i=0;i<5;i++)puff(c,120+i*24,246-i*17,46-i*3,.9);c.restore();
    stack(c,410,386,1.05,1.2);flyer(c,1,268,152,.66,.42,{angle:-.22,power:1});
    star(c,428,86,58,.2);sparkle(c,60,92,20);sparkle(c,352,266,16);
  }
  function portrait(c,id){
    oval(c,240,290,207,207,band(c,0,74,0,502,['#2f9dfb','#c6f1ff']),'white',11);
    c.save();c.beginPath();c.arc(240,290,202,0,TAU);c.clip();
    puff(c,90,420,250,.9);puff(c,400,440,270,.9);puff(c,390,150,150,.7);c.restore();
    flyer(c,id,[226,232,246][id],[318,300,306][id],[.98,.98,.92][id],[.3,.42,.36][id],{angle:[-.1,-.13,0][id],power:1,spin:STILL[id]});
    star(c,92,170,58,-.3);star(c,402,478,66,.2);
  }
  function preview(c,t){
    // One turn in 3.4 seconds. Time zero shows the hero pulled back and ready.
    const s=t%3.4,x=128,base=462,k=.86,f=s<2.9?Math.max(0,s-.9):0;
    const back=f?0:s<.9?1:smooth((s-2.9)/.5),px=-70*back,py=42*back,vx=282,vy=-434,moving={spin:t*3.4,step:t*1.8};
    const glad=f>.95,u=f-.95,land=[322,-S-BEAM-CLOUD];
    // Through the air to the cloud, and off with a happy hop.
    const [hx,hy]=glad?[land[0]+250*u,land[1]-260*u+330*u*u]:[x+(vx*f-70)*k,(42-TIP+vy*f+G*f*f/2)*k];
    skyScene(c,400,540,t,0);c.save();c.translate(0,base);ground(c,0,400,0);
    c.save();c.translate(x,0);c.scale(k,k);
    if(s<.9)dots(c,px,py-TIP,vx,vy,t,.95,()=>false);
    if(f)sling(c,0,chosen,6*Math.sin(f*30)*Math.exp(-f*4),8-TIP,null,.2);
    else sling(c,0,chosen,px,py-TIP,()=>flyer(c,chosen,px,py-TIP,.33,t,{...moving,angle:-.3*back,power:.4*back}));
    c.restore();
    const b=(kind,name,u,y,w,h,look)=>c.drawImage(skin(kind,name,w,h,look,false),land[0]+u-w/2-6,-y-h-6,w+12,h+12);
    b('blok','hout',-34,0,S,S,0);b('blok','hout',34,0,S,S,2);b('blok','koek',0,S,118,BEAM,2);
    if(glad){
      const y=land[1]-120*smooth((f-.95)/.9);cloud(c,land[0],y,CLOUD+4,t,{mood:0});
      for(let i=0;i<6;i++)sparkle(c,land[0]+48*Math.cos(i+t*3),y+44*Math.sin(i+t*3),10,hues[i]);
    }else cloud(c,...land,CLOUD+2,t,{look:-1,scared:f>.4});
    if(f&&hx<470)flyer(c,chosen,hx,hy,.29,t,{...moving,angle:glad?-.1:Math.atan2(vy+G*f,vx)*[.6,.85,.16][chosen],power:1,swing:.15});
    if(!f)hand(c,x+px*k-12,(py-TIP)*k+62,1.05);
    c.restore();
  }
  function guide(touch){
    return ['Maak alle mopperwolkjes blij!',
      touch?'Sleep je vriendje naar achteren en laat los.':'Sleep naar achteren en laat los. Of richt met ← en → en houd de spatiebalk vast.',
      (touch?'Tik':'Klik')+' in de lucht: '+['Sterre springt nog een keer!','het vliegtuig geeft extra gas!','Bobbies staart draait nog harder!'][chosen]];
  }
  function prize(c){
    cloud(c,322,74,34,1,{mood:0});cloud(c,56,92,26,2,{mood:0});
    flyer(c,chosen,[186,186,196][chosen],[168,164,158][chosen],[.68,.7,.6][chosen],.42,{power:1,spin:STILL[chosen]});star(c,330,226,56,.2);
  }
  // The sticker book draws in a square of 256 around the middle.
  const toy=(c,kind,name,w,h,k,look,x=0,y=0)=>{
    c.save();c.translate(x,y);c.scale(k,k);c.drawImage(skin(kind,name,w,h,look,false),-w/2-6,-h/2-6,w+12,h+12);c.restore();
  };
  const stickers=[
    ['flyer0','Arwen op de eenhoorn',c=>flyer(c,0,6,18,.6,.3,{power:1})],
    ['flyer1','River in het vliegtuig',c=>flyer(c,1,2,12,.58,.42,{power:1})],
    ['flyer2','Bobbie de helikopter',c=>flyer(c,2,6,18,.52,.36,{power:1,spin:STILL[2]})],
    ['slingshot','Katapult',c=>{c.translate(0,104);c.scale(1.18,1.18);forkBack(c);bandage(c,-25,7-TIP,0,34-TIP,paints[0],9);bandage(c,0,34-TIP,27,13-TIP,paints[0]);forkFront(c)}],
    ['grump','Mopperwolkje',c=>cloud(c,0,4,88,1,{look:-.6})],
    ['capped','Eikelhoedje',c=>cloud(c,0,26,76,1,{mood:2,look:.5})],
    ['glad','Blije wolk',c=>cloud(c,0,2,88,1,{mood:0})],
    ['waffle','Stroopwafel',c=>toy(c,'wiel','koek',48,48,4.1,3)],
    ['gift','Verrassing',c=>toy(c,'doos','hout',S,S,4,0,0,16)]
  ];
  return {buttons:false,start,resize,update,draw,tile,preview,guide,prize,portrait,stickers,
    result:()=>({points:a.points,stars:a.stars,detail:'Level '+a.level})};
})();
