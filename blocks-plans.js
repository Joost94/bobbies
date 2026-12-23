'use strict';
// Bobbies Blokkenwereld, part 10: examples that are half built. The rest is up to the child: with the magic block, or in their own way.
// put(x,y,z,kind,{r:turn,t:paint,todo:still missing,whole:cells that belong to one piece}). The ground is at y 9, building starts at 10.
const BlockPlans=(()=>{
  const T=BlockWorld.TOP,id=BlockWorld.id;
  const door=(put,x,y,z,r,todo)=>{if(todo)put(x,y,z,'deur',{r,todo,whole:[[x,y,z,id.deur,r,0],[x,y+1,z,id.deurtop,r,0]]});else{put(x,y,z,'deur',{r});put(x,y+1,z,'deurtop',{r})}};
  const tree=(put,x,z,v)=>{put(x,T,z,'boom',{r:v});put(x,T+1,z,'boomtop',{r:v});put(x,T+2,z,'boomtop',{r:v})};
  const flowers=(put,...list)=>{for(const [x,z] of list)put(x,T-1,z,'bloemen')};
  const each=(x0,x1,z0,z1,work)=>{for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++)work(x,z)};
  // A roof that gets one step smaller with every layer.
  const roof=(put,x0,x1,z0,z1,y,o,from=0)=>{for(let q=0;x0+q<=x1-q&&z0+q<=z1-q;q++)each(x0+q,x1-q,z0+q,z1-q,(x,z)=>put(x,y+q,z,'dak',{...o,todo:q>=from}))};
  return [
    {key:'hondenhok',label:'Hondenhok',soil:'gras',yaw:.55,build(put){
      each(10,14,8,11,(x,z)=>{put(x,T-1,z,'hout');if(x>10&&x<14&&z>8&&z<11)return;for(let y=0;y<2;y++){if(x===12&&z===11)continue;const side=x===14&&z===10&&y===1;put(x,T+y,z,side?'raam':'hout',{todo:y===1&&(z===11||x===14)})}});
      put(12,T,9,'mand',{r:0,t:1,todo:true});roof(put,10,14,8,11,T+2,{t:1},0);
      for(const [x,z] of [[7,13],[7,14],[7,15],[8,16],[9,16],[10,16],[14,16],[15,16],[16,15],[17,14],[17,13]])put(x,T,z,'hek',{t:12});
      each(14,15,13,14,(x,z)=>put(x,T-1,z,'water'));for(let z=12;z<17;z++)put(12,T-1,z,'zand');flowers(put,[9,13],[10,14],[9,15],[16,12],[13,15]);tree(put,7,9,0);put(16,T,10,'lamp');put(9,T,12,'trampoline',{t:7});
    }},
    {key:'kasteel',label:'Kasteel',soil:'gras',yaw:.5,build(put){
      const tower=(cx,cz,roofs,late)=>{
        for(let y=0;y<5;y++)for(const [a,b] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]])put(cx+a,T+y,cz+b,y===2&&(b===1||a===1)?'raam':'steen',{todo:late&&y>2});
        for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])put(cx+a,T+5,cz+b,'hek',{t:roofs,todo:late});put(cx,T+5,cz,'steen',{t:roofs,todo:late});put(cx,T+6,cz,'torendak',{t:roofs,todo:true});
      };
      tower(8,8,10);tower(16,8,9);tower(8,16,9);tower(16,16,10,true);
      for(let q=10;q<15;q++)for(let y=0;y<4;y++){
        if(y===3&&q%2)continue;const top=y===3;
        put(q,T+y,8,'steen',{});put(8,T+y,q,'steen',{});if(!(q===12&&y<2))put(q,T+y,16,'steen',{todo:top,t:top?10:0});put(16,T+y,q,'steen',{todo:top,t:top?10:0});
      }
      door(put,12,T,16,0,true);for(let z=17;z<20;z++)put(12,T-1,z,'zand');for(let z=11;z<16;z++)put(12,T-1,z,'zand');
      put(12,T,10,'regenboog');put(12,T+1,10,'vlag',{t:2});put(10,T,10,'schat',{r:0});tree(put,14,10,2);flowers(put,[10,12],[10,13],[14,13],[14,14],[10,18],[14,18]);put(11,T,18,'lamp');put(13,T,18,'lamp');
    }},
    {key:'boomhut',label:'Boomhut',soil:'gras',yaw:.62,build(put){
      each(8,9,8,9,(x,z)=>{for(let y=0;y<8;y++)put(x,T+y,z,'hout',{t:11})});
      // The crown is made of green clouds.
      for(let y=-2;y<3;y++)for(let z=-3;z<4;z++)for(let x=-3;x<4;x++)if((x*x+z*z)/9.4+y*y/5.4<1&&!(x>=0&&x<2&&z>=0&&z<2&&y<1))put(8+x,T+9+y,8+z,'wolk',{t:(x*7+y*5+z*3)%4?5:4,todo:y>0});
      each(8,14,8,13,(x,z)=>{if(x<10&&z<10)return;put(x,T+3,z,'hout')});for(const [x,z] of [[14,8],[14,13],[8,13]])for(let y=0;y<3;y++)put(x,T+y,z,'hout',{t:11});
      each(11,14,8,11,(x,z)=>{for(let y=4;y<6;y++){if(x>11&&x<14&&z>8&&z<11)continue;if(z===11&&x===12)continue;put(x,T+y,z,y===5&&(x===14&&z===9||z===11&&x===13)?'raam':'hout',{t:7,todo:y===5&&z===11&&x===13})}});
      roof(put,11,14,8,11,T+6,{t:3},0);
      for(let y=0;y<4;y++)put(10,T+y,14,'klimrek',{t:1,todo:true});for(const x of [8,9,11,12,13,14])put(x,T+4,13,'hek',{t:12});put(8,T+4,12,'hek',{t:12});
      const slide=[0,1,2,3].map(q=>[15+q,T+3-q,12,id.glijbaan,1,2]);put(15,T+3,12,'glijbaan',{r:1,t:2,todo:true,whole:slide});
      for(let q=1;q<4;q++)put(...slide[q].slice(0,3),'glijbaan',{r:1,t:2,todo:'hidden'});
      flowers(put,[7,12],[6,13],[13,16],[14,17],[11,17]);tree(put,16,8,0);put(9,T,16,'tafel');put(8,T,16,'stoel',{r:1,t:10});put(10,T,16,'stoel',{r:3,t:6});put(13,T+4,12,'lamp');
    }},
    {key:'raket',label:'Raket',soil:'zand',yaw:.5,build(put){
      each(9,15,9,15,(x,z)=>put(x,T-1,z,'steen',{t:(x+z)%2?12:13}));
      // The fire under the engine, and four legs around it.
      put(12,T,12,'ster',{t:2});for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){put(12+a,T,12+b,'glas',{t:3});put(12+a,T+1,12+b,'steen',{t:13})}put(12,T+1,12,'steen',{t:13});
      const M=T+2;
      for(let y=0;y<8;y++)each(11,13,11,13,(x,z)=>{
        if(x===12&&z===12&&y>0||x===12&&z===13&&y<3&&y>0)return;
        const red=y===3||y===7,win=y===5&&(x===12&&z===13||x===13&&z===12);put(x,M+y,z,win?'raam':'steen',{t:win?3:red?1:12,todo:y>4});
      });
      door(put,12,M+1,13,0,true);each(11,13,11,13,(x,z)=>put(x,M+8,z,x===12&&z===12?'steen':'dak',{t:1,todo:true}));put(12,M+9,12,'torendak',{t:1,todo:true});
      for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]])for(let y=0;y<4;y++)put(12+2*a,T+y,12+2*b,y===3?'torendak':'steen',{t:y===3?3:1});for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]])put(12+2*a-a,T+2,12+2*b,'steen',{t:1});
      for(let y=0;y<4;y++)put(12,T+y,14,'klimrek',{t:3,todo:y>1});
      for(let y=0;y<9;y++)put(9,T+y,9,'klimrek',{t:2});put(9,T+9,9,'vlag',{t:7,todo:true});
      for(const [x,z] of [[9,15],[15,9],[15,15]])put(x,T,z,'lamp');put(6,T,12,'ster');put(17,T,7,'ster',{t:10});put(18,T,14,'ster',{t:7});tree(put,7,7,3);tree(put,17,17,3);
    }},
    {key:'boot',label:'Piratenboot',soil:'zand',yaw:.35,build(put){
      for(let z=7;z<18;z++)for(let x=5;x<20;x++)if(((x-12)/7.4)**2+((z-12.5)/5.0)**2<1)put(x,T-1,z,'water');
      const wide=x=>x>16?-1:x===16?0:x===15?1:x>8?2:x===8?1:-1;
      for(let x=8;x<17;x++)for(let q=-wide(x);q<=wide(x);q++){
        const z=13+q,edge=Math.abs(q)===wide(x)||x===8;put(x,T-1,z,'hout',{t:11});if(edge)put(x,T,z,'hout',{t:x%2?0:11,todo:x>12});
      }
      put(17,T,13,'hout',{todo:true});put(16,T+1,13,'hout',{todo:true});
      each(9,10,12,14,(x,z)=>{put(x,T,z,z===13&&x===10?'schat':'hout',{r:1});put(x,T+1,z,'hout',{todo:false})});each(8,10,11,15,(x,z)=>{if(x===8||z===11||z===15)put(x,T+1,z,'hek',{t:3})});put(9,T+2,13,'lamp');
      for(let y=0;y<8;y++)put(12,T+y,13,'hout');put(12,T+8,13,'vlag',{t:13,todo:true});
      // Striped sails on both sides of the mast.
      for(let y=2;y<8;y++){for(let x=13;x<=13+Math.max(0,Math.round((7-y)*.75));x++)put(x,T+y,13,'sneeuw',{t:y%2?1:0,todo:true});for(let x=11;x>=11-Math.max(0,Math.round((6-y)*.5));x--)if(y<7&&y>2)put(x,T+y,13,'sneeuw',{t:y%2?1:0,todo:true})}
      tree(put,6,7,3);tree(put,17,6,3);tree(put,5,16,3);put(15,T,5,'schat',{r:0});put(9,T,18,'trampoline',{t:3});put(14,T,19,'steen');put(8,T,5,'steen');
    }},
    {key:'snoephuis',label:'Snoephuisje',soil:'sneeuw',yaw:.45,build(put){
      const x0=9,x1=14,z0=9,z1=13;
      each(x0,x1,z0,z1,(x,z)=>{
        put(x,T-1,z,'koek');const corner=(x===x0||x===x1)&&(z===z0||z===z1);if(x>x0&&x<x1&&z>z0&&z<z1)return;
        for(let y=0;y<3;y++){if(x===12&&z===z1&&y<2)continue;const win=y===1&&(z===z1&&x===10||x===x1&&z===11);put(x,T+y,z,win?'raam':corner?'snoep':'koek',{t:win?10:0,todo:corner&&z===z1||win})}
      });
      door(put,12,T,z1,0,true);
      each(x0,x1,z0,z1,(x,z)=>put(x,T+3,z,z===z1||x===x1?'snoep':'koek',{todo:z===z1}));
      roof(put,x0,x1,z0,z1,T+4,{t:10},1);put(10,T+5,10,'snoep',{todo:true});put(10,T+6,10,'wolk',{todo:true});
      for(let z=z1+1;z<19;z++)put(12,T-1,z,'regenboog');
      // Lollipops: a stick with a sweet on top.
      for(const [x,z,t] of [[9,16,0],[15,16,7],[17,12,3],[7,11,5]]){put(x,T,z,'hek',{t:12});put(x,T+1,z,'hek',{t:12});put(x,T+2,z,'snoep',{t,todo:true})}
      tree(put,6,14,5);tree(put,17,8,1);put(14,T,16,'taart');put(10,T,17,'lamp',{t:10});flowers(put,[16,14],[8,14],[16,10]);
    }}
  ];
})();
