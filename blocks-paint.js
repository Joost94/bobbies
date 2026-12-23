'use strict';
// Bobbies Blokkenwereld, part 2: the painted sides of the blocks. All of it is drawn here in code,
// because a page that is opened from a folder may not hand image files to WebGL.
const BlockPaint=(()=>{
  // One sheet of 8 by 4 pictures. Each picture runs on a little past its edge, so far blocks do not show their neighbours.
  const COLS=8,ROWS=4,SIZE=256,EDGE=12,IN=SIZE-2*EDGE;
  const names=['gras','gras2','grasrand','aarde','aarde2','rots','hout','hout2','baksteen','steen','steen2','glas','haag','haag2','snoep','snoeptop',
    'regenboog','wolk','wolklach','koek','ster','zand','sneeuw','dak','gras3','houtkop','zandrand','sneeuwrand','baksteen2','koektop'];
  const cell=Object.fromEntries(names.map((n,i)=>[n,i]));
  const rnd=seed=>()=>(seed=(seed*16807)%2147483647)/2147483647;
  const TAU=Math.PI*2,rainbow=['#ff4f6d','#ff9836','#ffe04a','#74dd6a','#3fc4ff','#7472fb','#d676f3'];

  /* Small brushes. Every picture is 100 wide and may paint from -6 to 106. */
  const fill=(c,color)=>{c.fillStyle=color;c.fillRect(-6,-6,112,112)};
  function patches(c,r,n,colors,size,alpha){
    for(let i=0;i<n;i++){
      const x=r()*112-6,y=r()*112-6,s=size*(.5+r()),color=colors[i%colors.length],g=c.createRadialGradient(x,y,0,x,y,s);
      g.addColorStop(0,color+Math.round(alpha*255).toString(16).padStart(2,'0'));g.addColorStop(1,color+'00');c.fillStyle=g;c.fillRect(x-s,y-s,2*s,2*s);
    }
  }
  function blob(c,x,y,rx,ry,color,wobble=.08,seed=1,turn=0){
    c.save();c.translate(x,y);c.rotate(turn);c.beginPath();
    for(let k=0;k<=14;k++){const a=k/14*TAU,q=1+wobble*Math.sin(a*3+seed)+wobble*.6*Math.sin(a*5+seed*2),u=Math.cos(a)*rx*q,v=Math.sin(a)*ry*q;k?c.lineTo(u,v):c.moveTo(u,v)}
    c.closePath();c.fillStyle=color;c.fill();c.restore();
  }
  function round(c,x,y,w,h,q,color){c.beginPath();c.roundRect(x,y,w,h,q);c.fillStyle=color;c.fill()}
  const line=(c,color,width,...p)=>{c.strokeStyle=color;c.lineWidth=width;c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=4)c.quadraticCurveTo(p[i],p[i+1],p[i+2],p[i+3]);c.stroke()};
  function flower(c,x,y,s,petal,heart='#ffcf33',n=5,turn=0){
    c.fillStyle='#1d5b3155';c.beginPath();c.ellipse(x+s*.1,y+s*.22,s*1.02,s*.98,0,0,TAU);c.fill();
    c.fillStyle=petal;for(let k=0;k<n;k++){const a=turn+k/n*TAU;c.beginPath();c.ellipse(x+Math.cos(a)*s*.58,y+Math.sin(a)*s*.58,s*.5,s*.38,a,0,TAU);c.fill()}
    c.fillStyle='#ffffff55';for(let k=0;k<n;k++){const a=turn+k/n*TAU;c.beginPath();c.ellipse(x+Math.cos(a)*s*.66-s*.06,y+Math.sin(a)*s*.66-s*.08,s*.2,s*.14,a,0,TAU);c.fill()}
    c.fillStyle=heart;c.beginPath();c.arc(x,y,s*.3,0,TAU);c.fill();c.fillStyle='#ffffff88';c.beginPath();c.arc(x-s*.09,y-s*.1,s*.1,0,TAU);c.fill();
  }
  function star(c,x,y,r,color,inner=.52,turn=0){
    c.fillStyle=color;c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+turn+i*Math.PI/5,q=i%2?r*inner:r;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}c.closePath();c.fill();
  }
  function glint(c,x,y,r,color='#ffffff'){c.fillStyle=color;c.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,q=i%2?r*.24:r;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}c.closePath();c.fill()}
  function blades(c,r,n,colors,long=6){
    for(let i=0;i<n;i++){
      const x=r()*112-6,y=r()*112-3,l=long*(.6+r()*.8);c.globalAlpha=.35+r()*.45;
      line(c,colors[i%colors.length],1.1+r()*1.1,x,y,x+r()*2-1,y-l*.6,x+r()*4-2,y-l);
    }
    c.globalAlpha=1;
  }
  function lawn(c,r,extra){
    fill(c,'#7ccf45');patches(c,r,14,['#98e05a','#5fb93a','#b4ea6a'],34,.42);blades(c,r,95,['#5cb338','#a4e863','#69c23e'],6);
    extra?.(c,r);
  }
  function soil(c,r){
    fill(c,'#b07447');patches(c,r,12,['#c98d5a','#94593a','#d29a63'],32,.5);
    for(let i=0;i<15;i++){const x=r()*108-4,y=r()*108-4,s=1.6+r()*2.8;blob(c,x+.5,y+.9,s,s*.74,'#7e4a30',.1,i);blob(c,x,y,s,s*.74,['#d9a470','#c58a5c','#e2b483'][i%3],.1,i)}
    for(let i=0;i<26;i++){c.fillStyle=i%2?'#8b5436':'#cf9763';c.globalAlpha=.6;c.beginPath();c.arc(r()*110-5,r()*110-5,.6+r()*.8,0,TAU);c.fill()}c.globalAlpha=1;
  }
  // Grass, sand or snow that hangs over the edge of the earth.
  function fringe(c,colors,deep,seed){
    const r=rnd(seed),edge=[];
    for(let i=-1;i<=10;i++)edge.push([i*10,17+(i%2?8:0)+r()*7]);
    const path=(dy)=>{c.beginPath();c.moveTo(-12,-8);c.lineTo(-12,20+dy);edge.forEach(([x,y],i)=>{const n=edge[i+1]||[x+10,20];c.quadraticCurveTo(x,y+dy+5,(x+n[0])/2,(y+n[1])/2+dy-4)});c.lineTo(112,-8);c.closePath()};
    path(3.4);c.fillStyle=deep;c.fill();path(0);const g=c.createLinearGradient(0,-4,0,30);colors.forEach((q,i)=>g.addColorStop(i/(colors.length-1),q));c.fillStyle=g;c.fill();
    c.save();path(0);c.clip();return ()=>c.restore();
  }
  function stones(c,r,rows,colors,gap,moss){
    fill(c,gap);
    rows.forEach((row,j)=>{
      const h=100/rows.length,y=j*h;let x=row[0];
      row.slice(1).forEach((w,i)=>{
        const color=colors[(i*3+j*5)%colors.length];
        for(const dx of [-100,0,100]){
          if(x+dx>108||x+dx+w<-8)continue;
          round(c,x+dx+1.5,y+1.6,w-3,h-3.2,7,color[1]);round(c,x+dx+1.5,y+1.6,w-3,h-6,7,color[0]);
          c.fillStyle='#ffffff4d';c.beginPath();c.roundRect(x+dx+5,y+4,Math.max(4,w*.42),2.6,1.3);c.fill();
        }
        x+=w;
      });
    });
    patches(c,r,8,['#ffffff','#5d5390'],26,.13);
    if(moss)for(let i=0;i<12;i++){const x=r()*100,y=r()*100;blob(c,x,y+.8,3+r()*4,2+r()*2.4,'#3f9a45',.2,i);blob(c,x,y,3+r()*4,2+r()*2,'#7bcb52',.2,i)}
  }

  const draw={
    gras(c,r){lawn(c,r)},
    gras2(c,r){lawn(c,r,()=>{for(const [x,y,s,p] of [[24,28,6.5,'#ffffff'],[71,66,7,'#ffffff'],[62,22,4.6,'#ffe37a'],[30,76,5,'#ffb3d6']])flower(c,x,y,s,p,'#ffc928',6,x)})},
    gras3(c,r){lawn(c,r,()=>{for(const [x,y] of [[28,62],[66,36]]){c.fillStyle='#4fa833';for(let k=0;k<3;k++){const a=k/3*TAU-.5;c.beginPath();c.arc(x+Math.cos(a)*4.6,y+Math.sin(a)*4.6,4.6,0,TAU);c.fill()}c.fillStyle='#8fdc55';for(let k=0;k<3;k++){const a=k/3*TAU-.5;c.beginPath();c.arc(x+Math.cos(a)*4.6-.6,y+Math.sin(a)*4.6-.8,2.6,0,TAU);c.fill()}}})},
    grasrand(c,r){soil(c,r);const done=fringe(c,['#a5e863','#7ccf45','#58b238'],'#6f452e',5);blades(c,rnd(8),60,['#4fa634','#c2f07f','#69c23e'],7);done()},
    aarde(c,r){soil(c,r)},
    aarde2(c,r){
      soil(c,r);
      // An old dinosaur bone, for those who dig.
      c.save();c.translate(52,54);c.rotate(-.5);for(const [dx,dy,color] of [[.8,1.8,'#7e4a30'],[0,0,'#fff1d2']]){c.fillStyle=color;c.beginPath();c.roundRect(-17+dx,-3.6+dy,34,7.2,3);c.fill();for(const [x,y] of [[-18,-4],[-18,4],[18,-4],[18,4]]){c.beginPath();c.arc(x+dx,y+dy,5.4,0,TAU);c.fill()}}
      c.fillStyle='#ffffffb0';c.beginPath();c.roundRect(-14,-2.4,20,1.8,.9);c.fill();c.restore();
    },
    rots(c,r){
      // Big round boulders, darker towards the gaps.
      fill(c,'#554d80');
      for(const [x,y,w,h,q] of [[-8,-8,44,36,0],[38,-8,34,30,2],[74,-8,38,40,1],[-8,30,30,38,2],[24,24,46,42,1],[72,34,40,34,0],[-8,70,42,40,1],[36,68,34,42,0],[72,70,40,40,2]]){
        const [light,mid,dark]=[['#b9b2dc','#9890c2','#756da2'],['#aaa2d0','#8a82b5','#6a6297'],['#c6c0e4','#a59dcb','#7f77ab']][q];
        round(c,x+1.6,y+1.8,w-3.2,h-3,11,dark);round(c,x+1.6,y+1.8,w-3.2,h-7,11,mid);round(c,x+4,y+3.4,w-10,h*.42,8,light);
        for(let i=0;i<3;i++)glint(c,x+6+r()*(w-12),y+6+r()*(h-14),1+r(),'#ffffff66');
      }
    },
    hout(c,r){planks(c,r,['#d99b5c','#cf8f51','#e0a566'])},
    hout2(c,r){planks(c,r,['#cf8f51','#e0a566','#d4955a'],3)},
    houtkop(c){
      fill(c,'#c98a4e');for(let i=0;i<6;i++){c.strokeStyle=i%2?'#a56a39':'#e8b67a';c.lineWidth=3;c.beginPath();c.ellipse(50,50,8+i*8,7.4+i*7.6,.2,0,TAU);c.stroke()}
      blob(c,50,50,5,4.6,'#a56a39',.1,2);line(c,'#a56a39',1.6,50,50,60,62,74,70);line(c,'#a56a39',1.4,50,50,38,42,30,28);
    },
    baksteen(c,r){bricks(c,r,['#e8694a','#dd5a40','#f07c58','#e4614a'],'#f6dcc0','#b63f32')},
    baksteen2(c,r){bricks(c,r,['#ea6c4c','#f07c58','#dd5a40','#e8694a'],'#f6dcc0','#b63f32',true)},
    steen(c,r){stones(c,r,[[-14,34,30,36],[4,36,32,32],[-8,30,38,32]],[['#c9c5df','#8f89b3'],['#d8d5ea','#9d97c0'],['#bdb8d6','#857fab'],['#d1cce6','#958fb9']],'#7a7399')},
    steen2(c,r){stones(c,r,[[-14,34,30,36],[4,36,32,32],[-8,30,38,32]],[['#d1cce6','#958fb9'],['#bdb8d6','#857fab'],['#d8d5ea','#9d97c0']],'#7a7399',true)},
    glas(c){
      c.clearRect(-6,-6,112,112);
      // The bright rim is drawn by the block itself, here is only the shine.
      c.fillStyle='#bfeaff';c.globalAlpha=.30;c.fillRect(-6,-6,112,112);c.globalAlpha=.62;c.fillStyle='#ffffff';
      for(const [x,w] of [[24,13],[43,5]]){c.beginPath();c.moveTo(x+38,14);c.lineTo(x+38+w,14);c.lineTo(x-20+w,78);c.lineTo(x-20,78);c.closePath();c.fill()}
      c.globalAlpha=.4;c.beginPath();c.moveTo(88,52);c.lineTo(93,52);c.lineTo(72,86);c.lineTo(67,86);c.closePath();c.fill();c.globalAlpha=1;
    },
    haag(c,r){hedge(c,r,1)},
    haag2(c,r){hedge(c,r,2)},
    snoep(c,r){
      fill(c,'#fff3f7');c.fillStyle='#ff5f9e';for(let i=-3;i<6;i++){c.beginPath();c.moveTo(i*33.33,-6);c.lineTo(i*33.33+16.7,-6);c.lineTo(i*33.33+16.7-37.3,106);c.lineTo(i*33.33-37.3,106);c.closePath();c.fill()}
      c.fillStyle='#ff93bf';for(let i=-3;i<6;i++){c.beginPath();c.moveTo(i*33.33+1,-6);c.lineTo(i*33.33+5,-6);c.lineTo(i*33.33+5-37.3,106);c.lineTo(i*33.33+1-37.3,106);c.closePath();c.fill()}
      for(let i=0;i<20;i++)glint(c,r()*100,r()*100,1.5+r()*2,'#ffffffd0');
    },
    snoeptop(c,r){
      fill(c,'#ff7fb0');c.save();c.beginPath();c.arc(50,50,43,0,TAU);c.fillStyle='#e9478a';c.fill();c.beginPath();c.arc(50,49,41,0,TAU);c.clip();
      const n=12;for(let k=0;k<n;k++){c.fillStyle=k%2?'#ff5f9e':'#fff6f9';c.beginPath();c.moveTo(50,49);for(let q=0;q<=12;q++){const a=k/n*TAU+q*.11,s=q/12*46;c.lineTo(50+Math.cos(a)*s,49+Math.sin(a)*s)}for(let q=12;q>=0;q--){const a=(k+1)/n*TAU+q*.11,s=q/12*46;c.lineTo(50+Math.cos(a)*s,49+Math.sin(a)*s)}c.closePath();c.fill()}
      c.restore();c.fillStyle='#ffffff99';c.beginPath();c.ellipse(34,30,13,6,-.7,0,TAU);c.fill();for(let i=0;i<9;i++)glint(c,r()*100,r()*100,2,'#ffffffc0');
    },
    regenboog(c,r){
      rainbow.forEach((q,i)=>{c.fillStyle=q;c.fillRect(-6,i?i*100/7:-6,112,100/7+(i===6?7:.6+(i?0:6)))});
      const g=c.createLinearGradient(0,0,100,0);g.addColorStop(0,'#ffffff44');g.addColorStop(.5,'#ffffff00');g.addColorStop(1,'#ffffff30');c.fillStyle=g;c.fillRect(-6,-6,112,112);
      rainbow.forEach((_,i)=>{c.fillStyle='#ffffff4a';c.fillRect(-6,i*100/7+1.6,112,2.2)});
      for(const [x,y,s] of [[20,26,5],[74,58,6],[42,82,4],[84,16,3.6]])glint(c,x,y,s);
    },
    wolk(c,r){cloud(c,r)},
    wolklach(c,r){
      cloud(c,r);for(const s of [-1,1]){c.fillStyle='#3b3672';c.beginPath();c.ellipse(50+s*17,48,4.6,6.6,0,0,TAU);c.fill();c.fillStyle='#ffffff';c.beginPath();c.arc(50+s*17-1.5,45,1.9,0,TAU);c.fill();c.fillStyle='#ff9fc6a8';c.beginPath();c.ellipse(50+s*28,59,6.4,4.4,0,0,TAU);c.fill()}
      line(c,'#3b3672',3,40,58,50,68,60,58);
    },
    koek(c,r){cookie(c,r)},
    koektop(c,r){
      cookie(c,r);const done=(()=>{c.save();c.beginPath();for(let k=0;k<=40;k++){const a=k/40*TAU,q=38+3.4*Math.sin(a*7);c.lineTo(50+Math.cos(a)*q,50+Math.sin(a)*q)}c.closePath();c.fillStyle='#d44d86';c.save();c.translate(0,2.6);c.fill();c.restore();c.fillStyle='#ff9cc4';c.fill();c.clip();return ()=>c.restore()})();
      patches(c,r,6,['#ffd0e4'],26,.7);for(let i=0;i<26;i++){c.save();c.translate(r()*84+8,r()*84+8);c.rotate(r()*3);c.fillStyle=rainbow[i%7];c.beginPath();c.roundRect(-3.4,-1.1,6.8,2.2,1.1);c.fill();c.restore()}done();
    },
    ster(c,r){
      const g=c.createLinearGradient(0,0,0,100);g.addColorStop(0,'#ffd93f');g.addColorStop(1,'#ffab1e');fill(c,'#ffc52c');c.fillStyle=g;c.fillRect(-6,-6,112,112);patches(c,r,8,['#fff0a0','#ff9d1a'],30,.35);
      star(c,51,56,36,'#e98a10');star(c,50,52,36,'#fff3a6');star(c,50,53,29,'#ffe25a');c.fillStyle='#ffffffc0';c.beginPath();c.ellipse(41,40,6,3.4,-.7,0,TAU);c.fill();
      for(const [x,y,s] of [[13,14,5],[87,17,4],[14,86,4],[86,86,5.4]])glint(c,x,y,s,'#fffbe0');
    },
    zand(c,r){sand(c,r);c.fillStyle='#ff9f8a';},
    zandrand(c,r){sand(c,r);for(let i=0;i<5;i++)line(c,'#d9a95c',1.6,-6,14+i*20,30,8+i*20+r()*6,106,15+i*20)},
    sneeuw(c,r){snow(c,r)},
    sneeuwrand(c,r){soil(c,r);const done=fringe(c,['#ffffff','#f0f8ff','#c9e2fb'],'#7b5a62',9);for(let i=0;i<14;i++)glint(c,rnd(i*71+3)()*100,rnd(i*31+9)()*30,2);done()},
    dak(c){
      // Overlapping tiles, three wide and four high, painted from the gutter to the ridge.
      fill(c,'#c23a34');
      for(let j=4;j>-2;j--)for(let i=-1;i<5;i++){
        const x=(i+(j&1?.5:0))*33.33,y=j*25;c.beginPath();c.roundRect(x+1,y-9,31.4,36,[0,0,15,15]);c.fillStyle='#8f2230';c.fill();
        c.beginPath();c.roundRect(x+1.6,y-9,30.2,32.4,[0,0,14,14]);const g=c.createLinearGradient(0,y-4,0,y+24);g.addColorStop(0,'#d8443a');g.addColorStop(1,['#ff7a57','#f96a4c','#ff8560'][(i*2+j+9)%3]);c.fillStyle=g;c.fill();
        c.fillStyle='#ffffff40';c.beginPath();c.roundRect(x+7,y+13,10,3,1.5);c.fill();
      }
    }
  };
  function planks(c,r,colors,seed=0){
    for(let j=0;j<4;j++){
      const y=j*25,color=colors[(j+seed)%colors.length];c.fillStyle=color;c.fillRect(-6,y-(j?0:6),112,25+(j===3?6:j?0:6));
      c.save();c.beginPath();c.rect(-6,y-(j?0:6),112,25+(j===3?6:j?0:6));c.clip();
      for(let i=0;i<5;i++){const q=y+3+i*5+r()*2;line(c,i%2?'#b57740':'#edbd84',1+r()*.8,-6,q,20+r()*20,q+r()*5-2.5,50,q,75,q+r()*5-2.5,106,q)}
      if((j+seed)%2===0){const x=26+r()*48;c.fillStyle='#a5683a';c.beginPath();c.ellipse(x,y+13,5.6,3.6,0,0,TAU);c.fill();c.strokeStyle='#8a5230';c.lineWidth=1.2;c.beginPath();c.ellipse(x,y+13,3,1.8,0,0,TAU);c.stroke()}
      c.restore();c.fillStyle='#7c4726';c.fillRect(-6,y-1.3,112,2.6);c.fillStyle='#ffe2b566';c.fillRect(-6,y+1.6,112,1.7);
      const x=j%2?34:70;c.fillStyle='#7c4726';c.fillRect(x+seed*5,y,2,25);
      for(const n of [x+seed*5-5,x+seed*5+6]){c.fillStyle='#6b3b20';c.beginPath();c.arc(n,y+12.5,1.7,0,TAU);c.fill();c.fillStyle='#ffe8c4';c.beginPath();c.arc(n-.5,y+12,.6,0,TAU);c.fill()}
    }
  }
  function bricks(c,r,colors,mortar,dark,alt){
    fill(c,mortar);patches(c,r,8,['#e2bf9c','#fff2dd'],24,.5);
    for(let j=0;j<4;j++)for(let i=-1;i<3;i++){
      const x=(i+(j%2===(alt?1:0)?0:.5))*50,y=j*25,q=colors[(i*2+j*3+8)%colors.length];
      round(c,x+1.8,y+2,46.4,21.4,4.4,dark);round(c,x+1.8,y+2,46.4,18.6,4.4,q);
      c.fillStyle='#ffffff4a';c.beginPath();c.roundRect(x+6,y+4.4,19+r()*12,2.5,1.2);c.fill();
      for(let k=0;k<4;k++){c.fillStyle=k%2?'#ffffff30':'#8f2a2430';c.beginPath();c.arc(x+7+r()*36,y+7+r()*11,.9+r()*1.4,0,TAU);c.fill()}
    }
  }
  function hedge(c,r,seed){
    fill(c,'#3f9c43');
    for(let i=0;i<70;i++){const x=r()*108-4,y=r()*108-4,s=5+r()*4.4,a=r()*3;blob(c,x+.4,y+1.3,s,s*.6,'#2a7a3a',.06,i,a);blob(c,x,y,s,s*.6,['#5fbf49','#4fae44','#7ad157'][i%3],.06,i,a);line(c,'#ffffff30',.8,x-s*.6*Math.cos(a),y-s*.6*Math.sin(a),x,y,x+s*.6*Math.cos(a),y+s*.6*Math.sin(a))}
    const spots=seed===1?[[20,22],[56,15],[84,34],[36,50],[70,62],[16,76],[48,86],[86,88]]:[[26,30],[68,20],[48,56],[84,62],[16,68],[60,86],[34,90],[92,24]];
    const petals=['#ff6fa8','#ffffff','#ffd93f','#b98cff','#ff9d4a'];spots.forEach(([x,y],i)=>flower(c,x,y,9.4-(i%3)*1.4,petals[(i+seed)%5],i%5===(5-seed+2)%5?'#ff9f1e':'#ffc928',i%2?5:6,i));
  }
  function cloud(c,r){
    fill(c,'#f3f8ff');patches(c,r,10,['#ffffff','#c6dcfb','#dfeaff'],36,.6);
    for(const [x,y,s] of [[24,28,13],[70,22,11],[52,70,15],[86,74,10],[12,78,9]]){c.fillStyle='#bcd3f6';c.beginPath();c.arc(x+1,y+3,s,0,TAU);c.fill();c.fillStyle='#ffffff';c.beginPath();c.arc(x,y,s,0,TAU);c.fill();line(c,'#cfe0fa',1.8,x-s*.45,y+s*.1,x-s*.3,y-s*.5,x+s*.2,y-s*.45,x+s*.55,y-s*.1,x+s*.15,y+s*.15)}
  }
  function cookie(c,r){
    fill(c,'#dfa257');patches(c,r,14,['#f0bd76','#c4823c','#f7cf90'],28,.5);
    for(let i=0;i<44;i++){c.fillStyle=i%2?'#c1813f':'#f3c684';c.globalAlpha=.55;c.beginPath();c.arc(r()*110-5,r()*110-5,.8+r()*1.3,0,TAU);c.fill()}c.globalAlpha=1;
    for(const [x,y,s] of [[22,20,7],[62,16,5.6],[84,42,7],[42,44,6.4],[16,62,6],[64,70,7.4],[36,84,5.6],[88,88,6]]){blob(c,x+.4,y+1.6,s,s*.86,'#a8692f',.12,x);blob(c,x,y,s,s*.84,'#5b2f1e',.12,x);blob(c,x-s*.25,y-s*.3,s*.34,s*.2,'#a5694a',.1,x)}
  }
  function sand(c,r){
    fill(c,'#f7d58c');patches(c,r,12,['#ffe7ab','#eab968','#fff0c4'],34,.5);
    for(let i=0;i<120;i++){c.fillStyle=['#e0ad5c','#fff6d8','#d79f55'][i%3];c.globalAlpha=.55;c.beginPath();c.arc(r()*110-5,r()*110-5,.5+r()*.8,0,TAU);c.fill()}c.globalAlpha=1;
  }
  function snow(c,r){fill(c,'#f5fbff');patches(c,r,12,['#ffffff','#cfe4fb','#e3ecff'],36,.55);for(let i=0;i<16;i++)glint(c,r()*100,r()*100,1.4+r()*2.2,i%3?'#ffffff':'#bfe0ff')}

  // Draws the sheet and measures how light every picture is, so paint keeps the right strength.
  function sheet(){
    const canvas=document.createElement('canvas');canvas.width=COLS*SIZE;canvas.height=ROWS*SIZE;
    const c=canvas.getContext('2d',{willReadFrequently:true}),mean=[];
    names.forEach((name,i)=>{
      const x=i%COLS*SIZE,y=(i/COLS|0)*SIZE;c.save();c.beginPath();c.rect(x,y,SIZE,SIZE);c.clip();c.translate(x+EDGE,y+EDGE);c.scale(IN/100,IN/100);
      draw[name](c,rnd(i*131+17));c.restore();
    });
    const tiny=document.createElement('canvas');tiny.width=COLS*4;tiny.height=ROWS*4;const t=tiny.getContext('2d',{willReadFrequently:true});t.imageSmoothingQuality='high';t.drawImage(canvas,0,0,tiny.width,tiny.height);
    const linear=v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4};
    names.forEach((_,i)=>{
      const d=t.getImageData(i%COLS*4,(i/COLS|0)*4,4,4).data;let s=0;for(let k=0;k<64;k+=4)s+=.3*linear(d[k])+.59*linear(d[k+1])+.11*linear(d[k+2]);mean.push(s/16);
    });
    return {canvas,mean};
  }
  // Where a point (u, v) of a picture sits on the sheet. v runs up.
  const place=(name,u,v)=>{const i=cell[name];return [((i%COLS)*SIZE+EDGE+u*IN)/(COLS*SIZE),1-((i/COLS|0)*SIZE+EDGE+(1-v)*IN)/(ROWS*SIZE)]};
  return {sheet,cell,names,place,COLS,ROWS,SIZE,EDGE,IN,rainbow,star,glint,flower,blob};
})();
