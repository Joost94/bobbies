'use strict';
// Source rectangles in the pose and cockpit atlases. Frames anchor at the feet.
const poses=[
  [[46,24,215,390],[315,60,338,308],[668,51,237,361],[973,12,249,404]],
  [[71,443,193,381],[306,460,327,317],[691,457,206,363],[977,445,232,381]],
  [[14,925,266,267],[300,951,329,197],[646,931,286,243],[960,872,273,350]]
];
const crew=[
  [[6,6,412,402],[446,4,363,404],[831,24,405,385]],
  [[0,423,427,390],[439,425,375,388],[816,438,438,375]]
];
function frame(c,file,box,x,y,h){
  const [sx,sy,sw,sh]=box,w=h*sw/sh;
  c.drawImage(art[file],sx,sy,sw,sh,x-w*.5,y-h,w,h);
}
const paints=['#ff3883','#1889fa','#ff8316'];
function actor(c,id,x,y,size,dir,t,walk=0,state='ground',power=0){
  const dog=id===2,h=size*[1,.93,.69][id],angle=t*[3.7,4.7,6.1][id];
  const jump=state==='jump',cast=state==='cast',cheer=state==='cheer';
  const gait=walk*[.91,1.08,1.28][id],stride=Math.sin(gait);
  c.save();c.translate(x,y);c.scale(dir,1);
  if(jump){
    // Arwen glides, River tucks his knees, Bobbie bounds paws first.
    const lift=clamp(power/800,-1,1);
    c.rotate([-lift*.14,-lift*.22+.09,-lift*.32][id]);
    if(id===1&&lift<-.1)frame(c,'poses',poses[1][2],0,0,h*.88);
    else sprite(c,avatars[id],0,-h/2,h*[.74,.70,1.4][id],h);
  }else if(cast||cheer){
    const kick=cast?Math.sin(clamp(power/.28,0,1)*Math.PI):Math.abs(Math.sin(angle));
    c.translate(0,-kick*h*(cheer?.24:.08));c.rotate((dog?-.115:id?.09:-.055)*kick);
    frame(c,'poses',poses[id][3],0,0,h*(dog?1.23:1.04));
    if(cast){
      const x=h*[.246,.21,.23][id],y=-h*(dog?1.21:.99);
      sparkle(c,x,y,6+kick*9,'#ffec3c');sparkle(c,x,y,4+kick*5,'white');
      if(id===1)sparkle(c,-x,y,6+kick*8,'#ffef7a');
    }
  }else if(walk){
    const extended=stride>0;
    c.translate(0,-Math.max(0,stride)*h*[.13,.19,.15][id]);
    c.rotate(stride*(dog?.06:.025));
    frame(c,'poses',poses[id][extended?1:2],0,0,h*(extended?[.81,.84,.71]:[.91,.95,.90])[id]);
  }else{
    c.rotate(Math.sin(angle)*(dog?.048:.017));
    frame(c,'poses',poses[id][0],0,0,h*(1+.013*Math.sin(angle)));
  }
  c.restore();
}
// A round portrait from the cover, with a ring in the color of the hero. Without a hero it shows a question mark.
function face(c,id,x,y,size){
  const box=[[954,150,226],[1236,200,222],[1040,494,232]][id];
  if(box){
    c.save();c.beginPath();c.arc(x,y,size*.46,0,TAU);c.clip();
    c.drawImage(art.cover,box[0],box[1],box[2],box[2],x-size/2,y-size/2,size,size);c.restore();
  }else{oval(c,x,y,size*.46,size*.46,'#e8f1fa');label(c,'?',x,y+size*.03,size*.62,'#5a7898')}
  oval(c,x,y,size*.475,size*.475,null,'#ffffff',size*.05);
  oval(c,x,y,size*.42,size*.42,null,paints[id]||'#7d98b5',size*.07);
}
// The body, steering wheel and cockpit move about separate pivots.
function pilot(c,role,id,x,y,h,t,turn=0,joy=0){
  const nod=Math.sin(t*[3.6,4.8,6][id]),dog=id===2;
  c.save();c.translate(x+turn*h*.044,y+nod*h*.015);
  c.rotate(turn*[.13,.19,.25][id]+(dog?.052:.015)*nod);
  c.translate(0,-joy*h*[.07,.12,.16][id]);
  frame(c,'crew',crew[role][id],0,h*.5,h);
  c.translate(0,h*.463);c.rotate(turn*.82);
  c.lineCap='round';
  for(const [color,width] of [['#222341',.073],['#78514c',.041]]){
    c.beginPath();c.arc(0,0,h*.188,Math.PI,TAU);c.strokeStyle=color;c.lineWidth=h*width;c.stroke();
  }
  oval(c,0,-h*.19,h*.03,h*.024,'#ffce32');c.restore();
}
function panel(c,x,y,w,h,r,fill,stroke='#263260',width=3){
  c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();
  if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
}
function shape(c,d,fill,stroke='#263260',width=3){
  const p=new Path2D(d);c.fillStyle=fill;c.fill(p);
  if(stroke){c.lineJoin='round';c.lineWidth=width;c.strokeStyle=stroke;c.stroke(p)}
}
function roadside(c,x,base,h,n,building=false){
  const box=building?[n*512,504,512,515]:[n*512,0,512,453];
  frame(c,'roadside',box,x,base,h);
}
function choiceArt(c,id){
  if(mode===0)return hero(c,id,221,519,[2.27,2.4,2.69][id],0);
  if(mode===1){
    Bubbles.orb(c,80,138,63,id);Bubbles.orb(c,375,65,41,id+1);
    actor(c,id,238,519,396,1,0,0,'cast',.1);
  }else if(mode===2){
    rainbow(c,210,345,308,.6);actor(c,id,235,514,385,1,0,0,'jump',320);
  }else if(mode===6){
    Sling.portrait(c,id);
  }else if(mode===7){
    Circuit.portrait(c,id);
  }else if(mode===14){
    Bike.portrait(c,id);
  }else if(mode===8){
    Dig.portrait(c,id);
  }else if(mode===11){
    Blocks.portrait(c,id);
  }else if(mode===10){
    City.portrait(c,id);
  }else if(mode===13){
    SlideGame.portrait(c,id);
  }else if(mode===12){
    Learn.portrait(c,id);
  }else{
    oval(c,240,290,207,207,band(c,0,74,0,502,['#1575de','#8ae7ff']),'white',11);
    c.save();c.clip();pilot(c,0,id,240,330,375,0);c.restore();
    for(let i=0;i<3;i++)star(c,159+i*81,493-(i%2)*18,72);
  }
}
