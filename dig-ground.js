'use strict';
// Graven, part 2. Paints the ground: layers, boulders and the tunnels that Bobbie digs.
// The picture is kept in blocks of 6 by 6 tiles. After a dig only the tiles around it are painted again.
const DigGround=(()=>{
  const SIDE=6;
  // First row, texture, and the colors for the lit edge of a floor and for the shade in a tunnel.
  const layers=[
    {row:0,tex:0,lit:'#e0a066',shade:'#2f1418',dim:.60},
    {row:14,tex:1,lit:'#ffb07a',shade:'#3a1220',dim:.60},
    {row:30,tex:2,lit:'#ffe9a8',shade:'#4a2412',dim:.62},
    {row:47,tex:3,lit:'#f2ffff',shade:'#12285a',dim:.62},
    {row:64,tex:4,lit:'#ffd9ff',shade:'#241050',dim:.64},
    {row:81,tex:5,lit:'#ffc25a',shade:'#2a0a14',dim:.62},
    {row:96,tex:7,lit:'#b9c6ff',shade:'#0a0c30',dim:.80}
  ];
  const at=y=>{let i=layers.length-1;while(i&&y<layers[i].row)i--;return i};
  // The same place always gives the same number, from 0 up to 1.
  function noise(x,y,k=0){let n=Math.imul(x+517,374761393)^Math.imul(y+911,668265263)^Math.imul(k+37,1274126177);n=Math.imul(n^n>>>13,1274126177);return ((n^n>>>16)>>>0)/4294967296}
  const wave=(i,x)=>layers[i].row+(i?.17*Math.sin(x*1.7+i*2.1)+.1*Math.sin(x*3.9+i)+.05*Math.sin(x*8.3+i*3):0);
  let P=0,world,blocks=new Map(),clock=0,partial=null;
  const textures=new Map();
  // Textures are resized once for each size of tile, so that one of them covers exactly four tiles.
  function texture(i,dark,size=P){
    const key=i+(dark?'d':'l')+size;
    if(!textures.has(key)){
      const k=document.createElement('canvas');k.width=k.height=Math.max(4,size*4);
      const c=k.getContext('2d');c.imageSmoothingQuality='high';
      const big=art.grond.naturalWidth/4,from=[i%4*big,Math.floor(i/4)*big,big,big];
      if(!dark)c.drawImage(art.grond,...from,0,0,k.width,k.height);
      else{
        // The wall at the back of a tunnel is dark and out of focus, so that everything in front stands out.
        const small=document.createElement('canvas'),n=64;small.width=small.height=n;
        const s=small.getContext('2d');s.imageSmoothingQuality='high';s.drawImage(art.grond,...from,0,0,n,n);
        const q=k.width/n;c.drawImage(art.grond,...from,0,0,k.width,k.height);c.globalAlpha=.62;
        for(let y=-1;y<2;y++)for(let x=-1;x<2;x++){c.save();c.beginPath();c.rect(0,0,k.width,k.height);c.clip();c.drawImage(small,x*n*q,y*n*q,n*q,n*q);c.restore()}
        const layer=layers.find(l=>l.tex===i)||layers[0];
        c.globalCompositeOperation='multiply';c.globalAlpha=layer.dim;c.fillStyle=mixed(layer.shade,'#ffffff',.18);c.fillRect(0,0,k.width,k.height);
      }
      textures.set(key,k);
    }
    return textures.get(key);
  }
  function mixed(a,b,f){
    const v=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),[p,q]=[v(a),v(b)];
    return 'rgb('+p.map((n,i)=>Math.round(mix(n,q[i],f)))+')';
  }
  /* The outline around all cells for which inside() holds, with round and slightly wobbly corners.
     While Bobbie digs, `partial` moves the far side of that one cell along with him. */
  function contour(x0,y0,x1,y1,inside,round=.31,rough=1,partial){
    const starts=new Map(),edges=[],here=(x,y)=>x>=x0&&x<=x1&&y>=y0&&y<=y1&&inside(x,y);
    const blocked=(x,y,u,v)=>partial&&partial.p<1&&(x===partial.x&&y===partial.y&&u===partial.dx&&v===partial.dy||x+u===partial.x&&y+v===partial.y&&u===-partial.dx&&v===-partial.dy);
    const add=(x,y,ax,ay,bx,by)=>{const e={x,y,ax,ay,bx,by,used:false};edges.push(e);const k=ax+','+ay;if(starts.has(k))starts.get(k).push(e);else starts.set(k,[e])};
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
      if(!here(x,y))continue;
      if(!here(x,y-1)||blocked(x,y,0,-1))add(x,y,x,y,x+1,y);
      if(!here(x+1,y)||blocked(x,y,1,0))add(x,y,x+1,y,x+1,y+1);
      if(!here(x,y+1)||blocked(x,y,0,1))add(x,y,x+1,y+1,x,y+1);
      if(!here(x-1,y)||blocked(x,y,-1,0))add(x,y,x,y+1,x,y);
    }
    const spot=(e,vx,vy)=>{
      let x=vx+(noise(vx,vy,1)-.5)*.13*rough,y=vy+(noise(vx,vy,2)-.5)*.11*rough;
      if(partial&&e.x===partial.x&&e.y===partial.y){
        if(partial.dx&&vx===partial.x+(partial.dx>0?1:0))x-=partial.dx*(1-partial.p);
        if(partial.dy&&vy===partial.y+(partial.dy>0?1:0))y-=partial.dy*(1-partial.p);
      }
      return [x,y];
    };
    const path=new Path2D();
    for(const first of edges){
      if(first.used)continue;
      const pts=[];let e=first;
      while(e&&!e.used){
        e.used=true;
        for(const p of [spot(e,e.ax,e.ay),spot(e,e.bx,e.by)]){const q=pts.at(-1);if(!q||Math.hypot(q[0]-p[0],q[1]-p[1])>.02)pts.push(p)}
        const next=starts.get(e.bx+','+e.by)?.filter(n=>!n.used)||[];
        // Where two cells only touch at a corner, stay with the same cell.
        const own=e;e=next.find(n=>n.x===own.x&&n.y===own.y)||next[0];
      }
      const q=pts.at(-1);if(pts.length>1&&Math.hypot(q[0]-pts[0][0],q[1]-pts[0][1])<.02)pts.pop();
      const n=pts.length;if(n<3)continue;
      const side=i=>{
        const [ax,ay]=pts[i],[bx,by]=pts[(i+1)%n],l=Math.hypot(bx-ax,by-ay)||1,r=Math.min(round,l/2)/l;
        const w=l>.5?(noise(Math.round((ax+bx)*2),Math.round((ay+by)*2),3)-.5)*.13*rough:0;
        return [mix(ax,bx,r),mix(ay,by,r),mix(ax,bx,1-r),mix(ay,by,1-r),(ax+bx)/2-(by-ay)/l*w,(ay+by)/2+(bx-ax)/l*w];
      };
      let s=side(0);path.moveTo(s[0],s[1]);
      for(let i=0;i<n;i++){
        path.quadraticCurveTo(s[4],s[5],s[2],s[3]);
        const corner=pts[(i+1)%n];s=side((i+1)%n);path.quadraticCurveTo(corner[0],corner[1],s[0],s[1]);
      }
      path.closePath();
    }
    return path;
  }
  function bandPath(i,x0,x1,y1){
    const path=new Path2D(),bottom=i+1<layers.length;
    path.moveTo(x0,i?wave(i,x0):0);
    if(i)for(let x=x0;x<=x1+.01;x+=.125)path.lineTo(x,wave(i,x));else path.lineTo(x1,0);
    if(bottom)for(let x=x1;x>=x0-.01;x-=.125)path.lineTo(x,wave(i+1,x));else{path.lineTo(x1,y1+3);path.lineTo(x0,y1+3)}
    path.closePath();return path;
  }
  // Fills with a texture, in tile units. The pattern itself is counted in real pixels.
  function pattern(c,i,dark,size){const p=c.createPattern(texture(i,dark,size),'repeat');p.setTransform(new DOMMatrix().scale(1/size));return p}
  function paint(c,x0,y0,x1,y1,world,partial,size=P){
    c.save();c.beginPath();c.rect(x0,y0,x1-x0,y1-y0);c.clip();if(size===P)c.clearRect(x0,y0,x1-x0,y1-y0);
    if(y1<=0){c.restore();return}
    c.lineJoin=c.lineCap='round';
    const from=at(Math.max(0,y0-1)),to=at(y1+1),L=layers[at(Math.max(0,(y0+y1)/2))];
    const bands=[];for(let i=from;i<=to;i++)bands.push([layers[i],bandPath(i,x0-1,x1+1,y1)]);
    for(const [l,path] of bands){c.fillStyle=pattern(c,l.tex,false,size);c.fill(path)}
    // A seam between two layers.
    for(let i=Math.max(1,from);i<=to;i++){
      if(layers[i].row<y0-1||layers[i].row>y1+1)continue;
      const line=new Path2D();for(let x=x0-1;x<=x1+1;x+=.125)x===x0-1?line.moveTo(x,wave(i,x)):line.lineTo(x,wave(i,x));
      c.strokeStyle=layers[i].shade;c.globalAlpha=.32;c.lineWidth=.26;c.stroke(line);c.globalAlpha=.8;c.lineWidth=.045;c.stroke(line);
      c.translate(0,.055);c.strokeStyle=layers[i].lit;c.globalAlpha=.6;c.lineWidth=.05;c.stroke(line);c.translate(0,-.055);c.globalAlpha=1;
      for(let x=Math.floor(x0)-1;x<=x1;x++)if(noise(x,i,9)>.45){
        const u=x+noise(x,i,5),v=wave(i,u)+.03,r=.05+.07*noise(x,i,6);
        oval(c,u,v,r*1.35,r,layers[noise(x,i,7)>.5?i:i-1].lit,layers[i].shade,.03);
      }
    }
    const X0=Math.floor(x0)-2,X1=Math.ceil(x1)+1,Y0=Math.floor(y0)-2,Y1=Math.ceil(y1)+1;
    // Boulders and the rocky edges of the garden.
    const rock=contour(X0,Y0,X1,Y1,(x,y)=>world.stone(x,y),.36,1.15);
    c.strokeStyle=L.shade;c.globalAlpha=.3;c.lineWidth=.24;c.stroke(rock);c.globalAlpha=1;
    c.save();c.clip(rock);c.fillStyle=pattern(c,6,false,size);c.fillRect(x0,Math.max(0,y0),x1-x0,y1-y0);
    c.translate(0,-.07);c.strokeStyle='#2a2140';c.globalAlpha=.22;for(const w of [.42,.26]){c.lineWidth=w;c.stroke(rock)}
    c.translate(0,.14);c.strokeStyle='#ffffff';c.globalAlpha=.36;c.lineWidth=.1;c.stroke(rock);c.restore();
    c.strokeStyle='#2d1c3a';c.lineWidth=.06;c.stroke(rock);
    // Tunnels.
    const hole=contour(X0,Y0,X1,Y1,(x,y)=>world.open(x,y),.31,1,partial);
    c.strokeStyle=L.shade;for(const [w,a] of [[.42,.13],[.24,.2]]){c.lineWidth=w;c.globalAlpha=a;c.stroke(hole)}
    c.translate(0,.05);c.strokeStyle=L.lit;c.globalAlpha=.72;c.lineWidth=.12;c.stroke(hole);c.translate(0,-.05);c.globalAlpha=1;
    c.save();c.clip(hole);c.beginPath();c.rect(x0,0,x1-x0,y1);c.clip();
    for(const [l,path] of bands){c.fillStyle=pattern(c,l.tex,true,size);c.fill(path)}
    if(y0<4){const g=c.createLinearGradient(0,0,0,4);g.addColorStop(0,'#fff0b066');g.addColorStop(1,'#fff0b000');c.fillStyle=g;c.fillRect(x0,0,x1-x0,4)}
    c.translate(0,.09);c.strokeStyle=L.shade;for(const [w,a] of [[.74,.14],[.5,.17],[.28,.24]]){c.lineWidth=w;c.globalAlpha=a;c.stroke(hole)}
    c.restore();
    c.strokeStyle='#2b1230';c.lineWidth=.062;c.stroke(hole);
    c.restore();
  }
  function block(bx,by){
    const key=bx+','+by;let b=blocks.get(key);
    if(!b){
      // Reuse the block that was out of sight the longest.
      if(blocks.size>=limit){let old,k;for(const [n,v] of blocks)if(!old||v.used<old.used){old=v;k=n}blocks.delete(k);b=old}
      else{const canvas=document.createElement('canvas');canvas.width=canvas.height=SIDE*P;b={canvas,c:canvas.getContext('2d')}}
      blocks.set(key,b);b.c.setTransform(P,0,0,P,-bx*SIDE*P,-by*SIDE*P);
      paint(b.c,bx*SIDE,by*SIDE,(bx+1)*SIDE,(by+1)*SIDE,world,partial);
    }
    b.used=clock;return b;
  }
  let limit=20;
  // tile: size of a tile in real pixels. cols and rows: how many tiles fit on the screen.
  function setup(w,tile,cols,rows){
    const q=Math.round(tile);
    if(q!==P){for(const key of textures.keys())if(key.endsWith(String(P)))textures.delete(key);forget()}
    if(w!==world)forget();
    world=w;P=q;limit=(Math.ceil(cols/SIDE)+1)*(Math.ceil(rows/SIDE)+3);
  }
  // An empty canvas gives its memory back right away.
  function forget(){for(const b of blocks.values())b.canvas.width=0;blocks.clear();partial=null}
  // x and y: the tile at the top left of the screen. T: size of a tile on the canvas.
  function draw(c,x,y,cols,rows,T,moving=0){
    clock++;
    const q=SIDE*T,x0=Math.floor(x/SIDE),x1=Math.ceil((x+cols)/SIDE)-1,y0=Math.max(0,Math.floor(y/SIDE)),y1=Math.ceil((y+rows)/SIDE)-1;
    for(let by=y0;by<=y1;by++)for(let bx=x0;bx<=x1;bx++)c.drawImage(block(bx,by).canvas,(bx*SIDE-x)*T,(by*SIDE-y)*T,q+.6,q+.6);
    // Paint one block ahead in the direction of travel, so that a fast ride stays smooth.
    if(moving)for(let bx=x0;bx<=x1;bx++){const by=moving>0?y1+1:y0-1;if(by>=0&&!blocks.has(bx+','+by)){block(bx,by);break}}
  }
  // Paint the tiles from x0,y0 up to x1,y1 again. `now` is the tile that Bobbie is digging.
  function renew(x0,y0,x1,y1,now=null){
    partial=now;
    for(let by=Math.floor(y0/SIDE);by<=Math.floor(y1/SIDE);by++)for(let bx=Math.floor(x0/SIDE);bx<=Math.floor(x1/SIDE);bx++){
      const b=blocks.get(bx+','+by);if(!b)continue;
      paint(b.c,Math.max(x0,bx*SIDE),Math.max(y0,by*SIDE),Math.min(x1+1,(bx+1)*SIDE),Math.min(y1+1,(by+1)*SIDE),world,partial);
    }
  }
  // A small piece of ground for the menu, the guide and other pictures. One tile is T pixels.
  function scene(c,w,x,y,cols,rows,T,now){
    const size=Math.round(T);c.save();c.scale(T,T);c.translate(-x,-y);paint(c,x,Math.max(y,0),x+cols,y+rows,w,now,size);c.restore();
  }
  return {layers,at,noise,setup,draw,renew,scene,texture,forget};
})();
