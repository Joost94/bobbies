'use strict';
// Bobbies Blokkenwereld, part 9: some combinations come to life. Everything that can be discovered is in the magic book.
const BlockMagic=(()=>{
  const {N,H,TOP,id,at,spot,inside,sides}=BlockWorld,S=BlockScene,B=BlockHerd,play=BlockSound.play,{random,min,max,sin,cos,PI,floor}=Math;
  // parts: what you need for it, as pictures. pile: they go on top of each other. how: the hint.
  const list=[
    {key:'waterval',label:'Een waterval!',parts:['steen','water'],how:'Zet water hoog op de rand.'},
    {key:'limonade',label:'Roze limonade!',parts:['water','snoep'],how:'Zet water naast snoep.'},
    {key:'regen',label:'Regen en een regenboog!',parts:['wolk','water'],how:'Zet een wolk naast water.'},
    {key:'vlinders',label:'Vlinders op bezoek!',parts:['bloemen','bloemen','bloemen'],how:'Zet drie bloemen neer.'},
    {key:'piano',label:'Een regenboogpiano!',parts:['regenboog','regenboog','regenboog','regenboog','regenboog'],how:'Leg vijf regenbogen op een rij.'},
    {key:'sneeuwpop',label:'Een levende sneeuwpop!',parts:['sneeuw','sneeuw','sneeuw'],how:'Stapel drie sneeuwblokken.',pile:true},
    {key:'kerst',label:'Een kerstboom!',parts:['boom1','ster'],how:'Zet een ster op de boom.',pile:true},
    {key:'taart',label:'Taartfeest!',parts:['taart'],how:'Zet een taart neer.'},
    {key:'ei',label:'Een babydino!',parts:['poot','ei'],how:'Graaf in de aarde.'},
    {key:'schat',label:'Een schat!',parts:['poot','schat'],how:'Graaf in de aarde.'},
    {key:'mand',label:'Welterusten, Bobbie!',parts:['maan','mand'],how:'Zet een mand neer in de nacht.'},
    {key:'lampjes',label:'Vuurvliegjes!',parts:['maan','lamp'],how:'Zet een lamp neer in de nacht.'}
  ];
  let link={found(){},merge(){},redraw(){},born(){}},rain=[],grow=0,arc=null,strong=0,dusk=0,melody=[];
  const beside=(w,x,y,z,k)=>sides.find(([a,b,c])=>w.get(x+a,y+b,z+c)===k);
  const middle=([x,y,z])=>({x:x+.5,y:y+.5,z:z+.5}),found=(key,p)=>link.found(key,p);

  // Clouds that touch water give rain.
  function clouds(w){
    rain=[];for(let i=at(0,TOP,0);i<w.kind.length&&rain.length<7;i++)if(w.kind[i]===id.wolk){const c=spot(i);if(beside(w,...c,id.water)){let low=c[1];while(low>0&&!w.get(c[0],low-1,c[2]))low--;rain.push({c,low,next:random()*.2,left:9})}}
  }
  // After every change: does it make something new?
  function check(w,cells,falls){
    const had=rain;clouds(w);for(const r of rain){const old=had.find(o=>o.c.join()===r.c.join());if(old)r.left=old.left}
    if(rain.length)found('regen',middle(rain[0].c));
    if(falls.length)found('waterval',{x:falls[0].x+.5,y:falls[0].y+.6,z:falls[0].z+.5});
    for(const i of cells){
      const k=w.kind[i],c=spot(i),[x,y,z]=c;if(!k)continue;
      if(k===id.water&&beside(w,x,y,z,id.snoep)||k===id.snoep&&beside(w,x,y,z,id.water)&&y>=TOP-2)found('limonade',middle(c));
      if(k===id.bloemen&&!w.night&&B.spots.flowers.length>=3)found('vlinders',middle(c));
      if(k===id.taart)found('taart',middle(c));
      if(k===id.regenboog)for(const [a,b] of [[1,0],[0,1]]){let from=0,n=1;while(w.get(x-(from+1)*a,y,z-(from+1)*b)===k)from++;while(w.get(x+n*a,y,z+n*b)===k)n++;
        if(from+n===5){melody=Array.from({length:5},(_,q)=>({at:.35+q*.17,c:[x+(q-from)*a,y,z+(q-from)*b]}));found('piano',middle(c))}}
      if(k===id.ster&&w.get(x,y-1,z)===id.boomtop){const tree=w.whole(at(x,y-1,z)),r=w.turn[tree[0]];
        if((r&3)===1&&!(r&4)){link.merge(w.step(()=>{w.set(i,0);for(const j of tree)w.set(j,w.kind[j],w.tint[j],r|4)}));found('kerst',{x:x+.5,y:y+.2,z:z+.5});play('wonder');return}}
      if(k===id.sneeuw&&snowman(w,x,y,z))return;
    }
  }
  // Three blocks of snow on their own, on top of each other, are a snowman.
  function snowman(w,x,y,z){
    let low=y;while(w.get(x,low-1,z)===id.sneeuw&&y-low<3)low--;
    if(low<TOP||w.get(x,low+3,z)||!w.get(x,low-1,z))return false;
    for(let q=0;q<3;q++){if(w.get(x,low+q,z)!==id.sneeuw)return false;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])if(w.get(x+a,low+q,z+b))return false}
    const cells=w.step(()=>{for(let q=0;q<3;q++)w.set(at(x,low+q,z),0)});
    link.merge(cells,B.enter('sneeuwpop',x+.5,low,z+.5,{joy:2.4,yaw:S.gl?Math.atan2(S.gl.camera.position.x-x,S.gl.camera.position.z-z)+PI:0,size:1}));
    S.burst([x+.5,low+1.2,z+.5],26,{form:7,color:'#ffffff',size:.4,life:.8,power:2.6,up:.8,wide:1.2,alpha:.9});play('voice','sneeuwpop');found('sneeuwpop',{x:x+.5,y:low+1.4,z:z+.5});return true;
  }

  /* ---- Rain, a rainbow and flowers ---------------------------------------------------------- */
  function bow(on,dt){
    strong+=((on?1:0)-strong)*(1-Math.exp(-dt*1.1));
    if(!arc){
      if(strong<.02)return;
      const P=[],C=[],I=[],n=56,colors=['#ff4f63','#ff9a35','#ffe04a','#5fd873','#48b9ff','#5a66f2','#b06bf5'].map(S.hex);
      for(let b=0;b<7;b++)for(let k=0;k<=n;k++){const a=PI*k/n;for(const q of [0,1]){const r=1-(b+q)*.034;P.push(cos(a)*r,sin(a)*r,0);C.push(colors[b].r,colors[b].g,colors[b].b,Math.min(1,sin(a)*3.2)*(b===0&&!q||b===6&&q?0:1))}if(k<n){const v=(b*(n+1)+k)*2;I.push(v,v+1,v+2,v+1,v+3,v+2)}}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));g.setAttribute('shade',new THREE.BufferAttribute(new Float32Array(C),4));g.setIndex(I);
      arc=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{strong:{value:0}},vertexShader:'attribute vec4 shade;varying vec4 v;void main(){v=shade;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float strong;varying vec4 v;void main(){gl_FragColor=vec4(v.rgb,v.a*strong);\n#include <colorspace_fragment>\n}'}));
      arc.frustumCulled=false;arc.renderOrder=-5;S.gl.scene.add(arc);
    }
    // It stands far behind the island, as wide as the picture allows, with the feet out of sight.
    const c=S.gl.camera,far=Math.hypot(c.position.x-N/2,c.position.y-TOP,c.position.z-N/2)+22,high=2*far*Math.tan(c.fov*PI/360),wide=high*S.gl.w/S.gl.h,r=min(wide*.44,high*.66);
    arc.quaternion.copy(c.quaternion);arc.position.set(0,high*.385-r,-far).applyQuaternion(c.quaternion).add(c.position);arc.scale.setScalar(r);arc.visible=strong>.02;arc.material.uniforms.strong.value=strong*.72;
  }
  function wet(dt,w){
    for(const r of rain){
      const [x,y,z]=r.c;r.next-=dt;
      while(r.next<0){r.next+=.055;const high=y-r.low,fast=7;if(high<=0)break;S.spark({p:[x-.35+random()*1.7-.35,y-.05,z-.35+random()*1.7-.35],v:[0,-fast,0],form:4,size:.17,color:'#7fd0ff',life:high/fast,drag:0,alpha:.95})}
    }
    // Where it rains on grass or earth, flowers come up one by one.
    grow-=dt;if(grow>0||!rain.length)return;grow=.9;
    const r=rain[floor(random()*rain.length)];if(r.left<=0)return;
    const x=r.c[0]+floor(random()*3)-1,z=r.c[2]+floor(random()*3)-1;if(!inside(x,0,z))return;
    let y=r.c[1]-1;while(y>0&&!w.get(x,y,z))y--;const i=at(x,y,z),k=w.kind[i];
    if(k!==id.gras&&k!==id.aarde)return;r.left--;w.set(i,id.bloemen);link.redraw([i]);play('pop');S.burst([x+.5,y+1.1,z+.5],5,{form:1,color:'#fff2a0',size:.22,life:.6,power:1.4});
  }

  function update(dt,w,time){
    if(rain.length)wet(dt,w);bow(rain.length>0&&!w.night,dt);
    if(melody.length){for(const m of melody)m.at-=dt;while(melody.length&&melody[0].at<=0){const {c:[x,y,z]}=melody.shift();play('note',x+z+(y-TOP)*2+100);S.burst([x+.5,y+1.1,z+.5],4,{form:3,colors:['#ff527e','#ffde3d','#46cbff'],size:.34,life:.9,power:1,up:1.6,fall:-.6})}}
    // At night the lamps call the fireflies, and Bobbie finds his basket.
    dusk=w.night?dusk+dt:0;
    if(dusk>2.2){
      for(const p of S.gl.pieces.values())if(p.k===id.lamp){found('lampjes',{x:p.x+.5,y:p.y+.8,z:p.z+.5});if(random()<dt*1.1)S.spark({p:[p.x+.5+(random()-.5)*1.6,p.y+.5+random(),p.z+.5+(random()-.5)*1.6],v:[(random()-.5)*.5,.12,(random()-.5)*.5],form:0,size:.2,color:'#ffe98a',life:3,drag:.05})}
      const b=B.heroes[2];if(b?.napping&&b.sleep>.8&&B.spots.beds.some(p=>Math.hypot(p[0]+.5-b.x,p[2]+.5-b.z)<.6))found('mand',b);
    }
    // Sterre leaves a trail of stars.
    for(const b of w.beasts)if(b.kind==='eenhoorn'&&b.go>.5&&random()<dt*7)S.spark({p:[b.x+sin(b.yaw)*.6,b.y+.25+random()*.5,b.z+cos(b.yaw)*.6],v:[0,.25,0],form:1,size:.24,color:['#ff8fc4','#ffe355','#7fd6ff','#b79bff'][floor(random()*4)],life:1.1,spin:2});
  }
  function open(w,o){link=o;arc=null;strong=0;dusk=0;melody=[];clouds(w)}
  return {list,open,check,update,found,get rain(){return rain}};
})();
