'use strict';
// Bobbie versieren: a dressing room. Like the sticker studio it is a place to make things, without a score.
// Every drawing sits on one sheet of 1300 x 1400 units, with the paws on y = 1318. The drawings themselves are
// in dressup-art.js. That file is large, so it is fetched the first time this screen opens.
const Dressup=(()=>{
  const storeKey='bobbie-versieren-v1',stage=$('doll'),paper=stage.getContext('2d');
  const FLOORLINE=1318,CENTER=664,MAXPHOTOS=12;
  let A,ready=false,open=null,rack=0,part='all',busy=null,lastTime=0,clock=0;

  // ------------------------------------------------------------------ what is in the wardrobe
  // A coat has two scales of six colors, from deep shade to highlight: one for his black hair, one for his tan hair.
  // `marks` lays a second coat over it, in the shape of spots or stripes. `bands` runs through several coats.
  const coats=[
    {id:'zwart',name:'Zwart met bruin'},
    {id:'choco',name:'Chocoladebruin',dark:'170b07 34190f 5d311d 844b2c b0744a dba877',tan:'2a130a 8a4c22 cf8b45 f0bd74 fddca4 fff0d2'},
    {id:'blond',name:'Blond',dark:'3b2212 8d5a2a cb9350 e9bf7e f9dfae fff4d8',tan:'4a2c18 c08d52 edcb97 fbe8c6 fff5e2 ffffff'},
    {id:'wit',name:'Sneeuwwit',dark:'262330 6f7186 b9bdcc e6e8f0 f8f9fd ffffff',tan:'3a3040 a59aa8 ded6dc f7f2f3 ffffff ffffff'},
    {id:'rood',name:'Rood',dark:'2a0708 6d1212 b3241c df4731 fb7d5a ffb999',tan:'3a0f0a b85a2c f39a4b ffc677 ffe0a9 fff3d6'},
    {id:'roze',name:'Roze',dark:'3a0c28 8d2263 dc4a98 fb7dbb ffaed6 ffdcee',tan:'5a1c3c d778a6 ffb3d3 ffd6e7 ffeaf3 ffffff'},
    {id:'paars',name:'Paars',dark:'1c0c38 432282 6f43c4 9a6cec c3a0ff e6d6ff',tan:'3a1f58 a273cc d6adf2 ecd2ff f7eaff ffffff'},
    {id:'blauw',name:'Blauw',dark:'081a3c 113d86 1f6cd0 469cf4 8ac8ff cdeaff',tan:'153a5e 5fa6d4 a3daf4 cdeefd e8f9ff ffffff'},
    {id:'groen',name:'Groen',dark:'07260f 12582a 279245 54c25f 98e487 d6f9bd',tan:'2a4a14 8cb640 cfe576 e9f5a6 f7fccf ffffff'},
    {id:'regenboog',name:'Regenboog',bands:[
      ['3a0a14 a01438 f03a5c ff7a86 ffb0b0 ffe0dc','5a1c24 e0808a ffb8b8 ffd8d4 ffecea ffffff'],
      ['3a1804 a84a08 fb8420 ffae54 ffd294 fff0d4','5a3010 e0a060 ffd0a0 ffe6c6 fff4e4 ffffff'],
      ['3a2c04 a88408 f8cc22 ffe45c fff29c fffbd8','5a4a10 d8c060 fff0a0 fff8c8 fffce6 ffffff'],
      ['07300f 158034 34bc50 6cdc78 a8f4a4 e0ffd4','1c4a20 80c880 b8f0b0 d8fcd0 eeffe8 ffffff'],
      ['061c44 1254b4 2496f4 5cbcff 9cdcff d8f4ff','183c60 70b4e0 b0e0fc d4f2ff ecfaff ffffff'],
      ['1a0c48 4a28b4 7c54f0 a484ff ccb4ff ece2ff','38246a a48ce0 d4c4fc e8deff f6f0ff ffffff'],
      ['3c0a3c 962490 e050d4 fa86ee ffb6f6 ffe2fc','5c205c dc8cd4 ffc4f4 ffdef9 fff0fd ffffff']]},
    {id:'dalma',name:'Dalmatiër',dark:'262330 777a90 c6cad8 eceef4 fbfbfe ffffff',tan:'3a3040 a59aa8 e4dee4 f9f5f6 ffffff ffffff',
      marks:'spots',dark2:'08080c 16161c 26262e 3a3a46 5a5a6a 8a8a9c',tan2:'0c0c12 1e1e26 30303a 4a4a58 6a6a7a 9a9aac'},
    {id:'tijger',name:'Tijger',dark:'3a1402 a04408 e87a14 fb9c34 ffc06c ffe4b4',tan:'4a2a14 c9a27c f6e6cc fff8ea ffffff ffffff',
      marks:'stripes',dark2:'08080c 16161c 26262e 3a3a46 5a5a6a 8a8a9c',tan2:'0c0c12 1e1e26 30303a 4a4a58 6a6a7a 9a9aac'}
  ];
  // Iris colors: the edge, the middle and the light at the bottom.
  const eyes=[
    {id:'bruin',name:'Bruine ogen',iris:['#2e1205','#8a4a10','#d68f3c']},
    {id:'blauw',name:'Blauwe ogen',iris:['#0a2c78','#1f84ee','#a8ecff']},
    {id:'groen',name:'Groene ogen',iris:['#0b4a1e','#2fb24a','#ccff93']},
    {id:'goud',name:'Gouden ogen',iris:['#7c3d00','#ffb01a','#fff6a0']},
    {id:'paars',name:'Paarse ogen',iris:['#33107a','#8f4cf5','#e8caff']},
    {id:'roze',name:'Roze ogen',iris:['#8a0f4e','#ff4f9e','#ffd6ea']},
    {id:'zee',name:'Zeegroene ogen',iris:['#03505e','#10b9c0','#bafff0']},
    {id:'zilver',name:'Zilveren ogen',iris:['#3a4660','#9fb0cc','#ffffff']},
    {id:'regenboog',name:'Regenboogogen',iris:['#5a2a8a','#ffffff','#ffffff'],wheel:true},
    {id:'twee',name:'Twee kleuren ogen',iris:['#0a2c78','#1f84ee','#a8ecff'],other:['#7c3d00','#ffb01a','#fff6a0']},
    {id:'ster',name:'Sterrenogen',iris:['#132a86','#2f63e8','#9cd2ff'],pupil:'star'},
    {id:'hart',name:'Hartjesogen',iris:['#a3124e','#ff6aa8','#ffe0ee'],pupil:'heart'}
  ];
  const none=name=>({id:'',name});
  const list=text=>text.split(',').map(s=>{const [id,name]=s.split(':');return {id,name}});
  const racks=[
    {id:'fur',name:'Vacht',ask:'Kies een kleur voor Bobbie!',items:coats},
    {id:'eyes',name:'Ogen',ask:'Welke kleur ogen?',items:eyes},
    {id:'hat',name:'Hoeden',ask:'Kies een hoed!',items:[none('Geen hoed'),...list('feest:Feesthoed,kroon:Kroon,piraat:Piratenhoed,tover:Toverhoed,kok:Koksmuts,cowboy:Cowboyhoed,kerst:Kerstmuts,propeller:Propellerpet,eenhoorn:Eenhoorn,krans:Bloemenkrans,kikker:Kikkermuts')]},
    {id:'glasses',name:'Brillen',ask:'Kies een bril!',items:[none('Geen bril'),...list('zon:Zonnebril,hart:Hartjesbril,ster:Sterrenbril,rond:Ronde bril,duik:Duikbril,ski:Skibril,masker:Heldenmasker,lapje:Ooglapje,snor:Snorbril,drie:Filmbril,bloem:Bloemenbril')]},
    {id:'jacket',name:'Jassen',ask:'Kies een jas!',items:[none('Geen jas'),...list('dino:Dinojas van River,roze:Roze jas van Arwen,astro:Ruimtepak,held:Heldencape,piraat:Piratenjas,trui:Kersttrui,bij:Bijenpak,koning:Koningsmantel,regenboog:Regenboogtrui,smoking:Feestpak,hawai:Bloemenhemd')]},
    {id:'place',name:'Plek',ask:'Waar wil Bobbie heen?',items:list('kamer:Paskamer,tuin:Tuin,zee:Strand,kasteel:Kasteel,sneeuw:Sneeuw,ruimte:Ruimte')}
  ];
  const find=(kind,id)=>racks.find(r=>r.id===kind).items.find(i=>i.id===id);
  const furParts=['head','ears','body','tail'],owner={face:'head',earL:'ears',earR:'ears',body:'body',tail:'tail'};
  const bare=()=>({fur:{head:'zwart',ears:'zwart',body:'zwart',tail:'zwart'},eyes:'bruin',hat:'',glasses:'',jacket:'',place:'kamer'});
  let look=bare(),photos=[],past=[];

  // ------------------------------------------------------------------ saving
  // Only known names come back from storage, so an old or damaged entry can never break the screen.
  function tidy(o){
    const n=bare();if(!o||typeof o!=='object')return n;
    for(const p of furParts)if(find('fur',o.fur?.[p]))n.fur[p]=o.fur[p];
    for(const k of ['eyes','hat','glasses','jacket','place'])if(find(k,o[k]))n[k]=o[k];
    return n;
  }
  function restore(){
    try{
      const d=JSON.parse(localStorage.getItem(storeKey));
      look=tidy(d?.look);
      if(Array.isArray(d?.photos))photos=d.photos.slice(0,MAXPHOTOS).map(p=>({look:tidy(p?.look),guest:guests.includes(p?.guest)?p.guest:''}));
    }catch{}
  }
  function save(){try{localStorage.setItem(storeKey,JSON.stringify({look,photos}))}catch{}}

  // ------------------------------------------------------------------ coloring the coat
  const darkAt=[0,.16,.36,.6,.82,1],tanAt=[0,.2,.45,.72,.88,1],ramps=new Map();
  function ramp(text,at){
    if(ramps.has(text))return ramps.get(text);
    const out=new Uint8Array(768),rgb=text.split(' ').map(c=>[0,2,4].map(i=>parseInt(c.slice(i,i+2),16)));
    for(let i=0,k=0;i<256;i++){
      while(k<4&&i/255>at[k+1])k++;
      const f=clamp((i/255-at[k])/(at[k+1]-at[k]),0,1);
      for(let j=0;j<3;j++)out[i*3+j]=mix(rgb[k][j],rgb[k+1][j],f);
    }
    ramps.set(text,out);return out;
  }
  const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,w);c.height=Math.max(1,h);return c};
  const fine=c=>{c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';return c};
  // One part of Bobbie at the size it is shown: its picture, how dark and how light every point is, and what may change color.
  function hide(d,s){
    const w=Math.ceil(d.w/A.scale*s),h=Math.ceil(d.h/A.scale*s),n=w*h,x=fine(canvas(w,h).getContext('2d',{willReadFrequently:true}));
    x.drawImage(d.img,0,0,w,h);const src=x.getImageData(0,0,w,h),p=src.data;
    const map=k=>{x.drawImage(d.mapImg,k%2*d.w,(k>>1)*d.h,d.w,d.h,0,0,w,h);const q=x.getImageData(0,0,w,h).data,o=new Uint8Array(n);for(let i=0;i<n;i++)o[i]=q[i*4];return o};
    x.globalCompositeOperation='copy';
    const [weight,fixed,spots,stripes]=[0,1,2,3].map(map),dark=new Uint8Array(n),tan=new Uint8Array(n);
    for(let i=0;i<n;i++){
      const l=p[i*4]*.3+p[i*4+1]*.59+p[i*4+2]*.11;
      dark[i]=255*clamp((l-9)/87,0,1)**.82;tan[i]=255*clamp((l-22)/190,0,1);
    }
    const c=canvas(w,h),l={...d,s,w,h,src,out:x.createImageData(w,h),weight,fixed,spots,stripes,dark,tan,canvas:c,ctx:c.getContext('2d'),fur:'zwart'};
    l.ctx.putImageData(src,0,0);return l;
  }
  function dye(l,id){
    if(l.fur===id)return l.canvas;
    l.fur=id;const fur=coats.find(c=>c.id===id);
    if(!fur.dark&&!fur.bands){l.ctx.putImageData(l.src,0,0);return l.canvas}
    const p=l.src.data,o=l.out.data,{weight,fixed,dark,tan,w,h}=l,marks=fur.marks&&l[fur.marks];
    const many=(fur.bands||[[fur.dark,fur.tan]]).map(([a,b])=>[ramp(a,darkAt),ramp(b,tanAt)]);
    let [D,T]=many[0],D2,T2;if(marks)[D2,T2]=[ramp(fur.dark2,darkAt),ramp(fur.tan2,tanAt)];
    for(let y=0,i=0;y<h;y++){
      const my=l.y+y/l.s;
      for(let x=0;x<w;x++,i++){
        const q=i*4,al=p[q+3];o[q+3]=al;if(!al)continue;
        let f=marks?marks[i]/255:0;
        if(fur.bands){
          // The colors run from his tail to his nose, in soft waves.
          const u=((l.x+x/l.s)*.0067+my*.0034+.22*Math.sin(my*.021+x/l.s*.006)+14)%7,k=Math.floor(u);
          f=smooth((u-k-.18)/.64);[D,T]=many[k];[D2,T2]=many[(k+1)%7];
        }
        const v=weight[i]/255,e=fixed[i]/255,d=dark[i]*3,t=tan[i]*3;
        for(let j=0;j<3;j++){
          let c=T[t+j]+(D[d+j]-T[t+j])*v;
          if(f)c+=(T2[t+j]+(D2[d+j]-T2[t+j])*v-c)*f;
          o[q+j]=c+(p[q+j]-c)*e;
        }
      }
    }
    l.ctx.putImageData(l.out,0,0);return l.canvas;
  }

  // ------------------------------------------------------------------ the eyes
  const holes=[
    {x:766.5,y:477.5,r:26,shine:[7,-11.5],top:[727,489,733,470,742,455,755,444,768,441,780,444,792,456,803,471,810,481],low:[727,489,732,494,742,498,752,505,765,509,778,506,790,499,801,491,810,481]},
    {x:963.5,y:445.5,r:24.4,shine:[0,-13.5],top:[937,446,939,425,945,413,955,406,968,405,982,410,993,420,999,432,1001,442],low:[937,446,941,456,950,466,965,470,980,470,990,465,996,458,999,450,1001,442]}
  ];
  // A soft line through points that are given as x, y, x, y ...
  function through(c,p){
    for(let i=2;i<p.length-2;i+=2)c.quadraticCurveTo(p[i],p[i+1],i<p.length-4?(p[i]+p[i+2])/2:p[i+2],i<p.length-4?(p[i+1]+p[i+3])/2:p[i+3]);
  }
  const back=p=>{const o=[];for(let i=p.length-2;i>=0;i-=2)o.push(p[i],p[i+1]);return o};
  function hole(c,e){c.beginPath();c.moveTo(e.top[0],e.top[1]);through(c,e.top);through(c,back(e.low));c.closePath()}
  function heartPath(c,r){
    c.beginPath();c.moveTo(0,.92*r);c.bezierCurveTo(-.42*r,.58*r,-1.08*r,.12*r,-r,-.42*r);c.bezierCurveTo(-.92*r,-.98*r,-.28*r,-r,0,-.55*r);
    c.bezierCurveTo(.28*r,-r,.92*r,-.98*r,r,-.42*r);c.bezierCurveTo(1.08*r,.12*r,.42*r,.58*r,0,.92*r);
  }
  function starPath(c,r,inner=.5){
    c.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,q=i%2?r*inner:r;c.lineTo(Math.cos(a)*q,Math.sin(a)*q)}c.closePath();
  }
  // An iris around (0,0). The eyes in the wardrobe are drawn with it as well.
  function iris(c,r,eye,colors,shine){
    const [edge,mid,light]=colors;
    let g=c.createRadialGradient(0,r*.18,r*.12,0,0,r);
    for(const [at,color] of [[0,mid],[.55,mid],[.84,edge],[1,'#0a0404']])g.addColorStop(at,color);
    oval(c,0,0,r,r,g);
    if(eye.wheel){
      c.save();c.beginPath();c.arc(0,0,r*.93,0,TAU);c.clip();
      for(let i=0;i<14;i++){const a=i*TAU/14;c.beginPath();c.moveTo(0,0);c.arc(0,0,r,a,a+TAU/14+.02);c.fillStyle=['#ff3f62','#ff8a2a','#ffd93a','#48d468','#35b6ff','#6f63ff','#e45af0'][i%7];c.fill()}
      g=c.createRadialGradient(0,0,r*.5,0,0,r);g.addColorStop(0,'#0000');g.addColorStop(1,'#150622c0');c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);c.restore();
    }
    c.save();c.beginPath();c.arc(0,0,r*.9,0,TAU);c.clip();
    g=c.createRadialGradient(0,r*.62,0,0,r*.5,r*.78);g.addColorStop(0,light);g.addColorStop(.45,light+'99');g.addColorStop(1,light+'00');c.fillStyle=g;c.fillRect(-r,-r*.2,2*r,1.3*r);
    c.strokeStyle=light+'55';c.lineWidth=r*.035;
    for(let i=0;i<18;i++){const a=i*TAU/18+.1;c.beginPath();c.moveTo(Math.cos(a)*r*.5,Math.sin(a)*r*.5);c.lineTo(Math.cos(a)*r*.82,Math.sin(a)*r*.82);c.stroke()}
    c.restore();
    c.fillStyle='#070304';
    if(eye.pupil==='heart'){heartPath(c,r*.60);c.fill()}
    else if(eye.pupil==='star'){c.fillStyle='#ffe23d';starPath(c,r*.72,.48);c.fill();c.lineWidth=r*.09;c.lineJoin='round';c.strokeStyle='#8a4a05';c.stroke()}
    else{c.beginPath();c.arc(0,0,r*.53,0,TAU);c.fill()}
    // The upper lid throws a shadow, and a window shines in his eye.
    c.save();c.beginPath();c.arc(0,0,r,0,TAU);c.clip();g=c.createLinearGradient(0,-r,0,r*.1);g.addColorStop(0,'#050203e6');g.addColorStop(.45,'#05020370');g.addColorStop(1,'#05020300');c.fillStyle=g;c.fillRect(-r,-r,2*r,1.2*r);c.restore();
    oval(c,shine[0],shine[1],r*.34,r*.27,'#fff');oval(c,shine[0]-r*.42,shine[1]+r*.26,r*.13,r*.09,'#dff1ffd0');oval(c,r*.36,r*.46,r*.13,r*.09,'#ffffff80');
  }
  function drawEyes(c,o,pose,lids){
    const eye=eyes.find(e=>e.id===o.eyes);
    holes.forEach((e,i)=>{
      const q=pose.joy?1:clamp(pose.lid||0,0,1),l=lids[i],cover=()=>c.drawImage(l.canvas,l.x,l.y,l.w/l.s,l.h/l.s);
      const curve=(p,width)=>{c.lineCap='round';c.lineWidth=width;c.strokeStyle='#120a0b';c.beginPath();c.moveTo(p[0],p[1]);through(c,p);c.stroke()};
      c.save();
      if(q<.9){
        c.save();hole(c,e);c.clip();c.translate(e.x+(pose.gx||0),e.y+(pose.gy||0));
        iris(c,e.r,eye,i&&eye.other||eye.iris,e.shine.map((n,k)=>n-(k?pose.gy||0:pose.gx||0)*.55));c.restore();
        if(q>.03){
          const edge=e.top.map((n,k)=>mix(n,e.low[k],q));
          c.save();c.beginPath();c.moveTo(e.top[0],e.top[1]);through(c,e.top);through(c,back(edge));c.closePath();c.clip();cover();c.restore();curve(edge,6);
        }
      }else{
        cover();
        // A laughing eye is an arch, a sleeping one hangs down.
        const a=e.top,b=e.low,joy=[a[0]+5,mix(a[1],b[9],.62),a[4],mix(a[5],b[5],.20),a[8],mix(a[9],b[9],.06),a[12],mix(a[13],b[13],.20),a[16]-5,mix(a[17],b[9],.58)];
        if(pose.joy)curve(joy,8.5);else curve(a.map((n,k)=>mix(n,b[k],.86)),6.5);
      }
      c.restore();
    });
  }
  // An eyelid is a piece of the fur between his eyes, with soft edges, so that it gets every coat too.
  function lidOf(f,e,shift){
    const {s,src:{data:p}}=f,mx=(e.top[0]+e.top[16])/2,my=(e.top[9]+e.low[9])/2,w=Math.ceil(116*s),h=Math.ceil(108*s),n=w*h;
    const x0=Math.round((mx-58-f.x)*s),y0=Math.round((my-54-f.y)*s),sx=Math.round(shift[0]*s),sy=Math.round(shift[1]*s);
    const c=canvas(w,h),ctx=c.getContext('2d'),src=ctx.createImageData(w,h),l={s,w,h,x:f.x+x0/s,y:f.y+y0/s,src,out:ctx.createImageData(w,h),fixed:new Uint8Array(n),canvas:c,ctx,fur:''};
    for(const k of ['weight','spots','stripes','dark','tan'])l[k]=new Uint8Array(n);
    for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){
      const to=(y0+y)*f.w+x0+x,from=to+sy*f.w+sx,u=(x/s-58)/53,v=(y/s-54)/(e.r*1.98),r=Math.hypot(u,v),bulge=1+.20*(1-r*r)-.16*Math.max(0,v);
      for(let j=0;j<3;j++)src.data[i*4+j]=p[from*4+j]*bulge;
      src.data[i*4+3]=255*smooth((1-r)/.26);
      l.weight[i]=f.weight[from];l.spots[i]=f.spots[to];l.dark[i]=clamp(f.dark[from]*bulge,0,255);l.tan[i]=clamp(f.tan[from]*bulge,0,255);
    }
    return l;
  }

  // ------------------------------------------------------------------ Bobbie, at one size
  function makeDoll(s){
    const parts={},scaled=new Map();
    for(const k of Object.keys(owner))parts[k]=hide(A.parts[k],s);
    // Clothes are brought to size once. After that every frame only has to lay them down.
    function cloth(d){
      let c=scaled.get(d);if(c)return c;
      c=canvas(Math.ceil(d.w/A.scale*s),Math.ceil(d.h/A.scale*s));fine(c.getContext('2d')).drawImage(d.img,0,0,c.width,c.height);
      if(scaled.size>40)scaled.clear();
      scaled.set(d,c);return c;
    }
    const put=(c,d,img=cloth(d))=>c.drawImage(img,d.x,d.y,d.w/A.scale,d.h/A.scale);
    const turn=(c,x,y,a)=>{c.translate(x,y);c.rotate(a);c.translate(-x,-y)};
    const lids=[lidOf(parts.face,holes[0],[96,-20]),lidOf(parts.face,holes[1],[-100,14])];
    // Colors the parts for an outfit. Only what changed costs time.
    function wear(o){for(const k in owner)dye(parts[k],o.fur[owner[k]]);for(const l of lids)dye(l,o.fur.head)}
    function draw(c,o,pose={}){
      const {tail=0,earL=0,earR=0,tilt=0,bob=0,breathe=0,flap=0,spin=0,drop={}}=pose,jacket=o.jacket&&A.jackets[o.jacket];
      wear(o);
      c.save();turn(c,392,1165,tail);put(c,A.parts.tail,parts.tail.canvas);c.restore();
      c.save();c.translate(0,FLOORLINE);c.scale(1-breathe*.35,1+breathe);c.translate(0,-FLOORLINE);
      if(o.jacket==='bij'){
        for(const [x,y,a,k] of [[556,918,-.94,.86],[568,912,-.35,1]]){
          c.save();c.translate(x,y);c.rotate(a+flap*.10);c.scale(k*(1-Math.abs(flap)*.42),k);put(c,A.extra.wing);c.restore();
        }
      }
      if(jacket?.back)put(c,jacket.back);
      put(c,A.parts.body,parts.body.canvas);
      if(jacket){const k=drop.jacket||0;c.save();c.translate(690,960);c.scale(1+k*.16,1+k*.10);c.translate(-690,-960);put(c,jacket);c.restore()}
      if(!jacket||jacket.tag!==false)put(c,A.parts.collar);
      c.restore();
      c.save();c.translate(0,bob);turn(c,880,835,tilt);
      c.save();turn(c,712,392,earL);put(c,A.parts.earL,parts.earL.canvas);c.restore();
      c.save();turn(c,1038,384,earR);put(c,A.parts.earR,parts.earR.canvas);c.restore();
      put(c,A.parts.face,parts.face.canvas);drawEyes(c,o,pose,lids);
      c.translate(A.head[0],A.head[1]);c.rotate(A.head[2]*TAU/360);
      if(o.glasses){const k=drop.glasses||0;c.save();c.translate(0,-150*k);c.rotate(-.22*k);put(c,A.glasses[o.glasses]);c.restore()}
      if(o.hat){
        const k=drop.hat||0;c.translate(0,-250*k);c.rotate(.34*k);put(c,A.hats[o.hat]);
        if(o.hat==='propeller'){c.save();c.translate(-15,-298);c.transform(Math.cos(spin)||.01,Math.sin(spin)*.07,0,.62,0,0);put(c,A.extra.rotor);c.restore()}
      }
      c.restore();
    }
    return {s,parts,wear,draw};
  }

  // ------------------------------------------------------------------ places to go
  // Every place is painted once for a stage of w by h, with the floor at g. `live` adds what moves.
  const grass=(c,w,h,g,s,top,low)=>{c.fillStyle=band(c,0,g-90*s,0,h,[top,low]);c.beginPath();c.moveTo(0,h);c.lineTo(0,g-70*s);c.quadraticCurveTo(w*.5,g-130*s,w,g-64*s);c.lineTo(w,h);c.fill()};
  const places={
    kamer(c,w,h,g,s){
      const im=A.room.img,k=Math.max(w/im.naturalWidth,g/(im.naturalHeight*.86),(h-g)/(im.naturalHeight*.14)),W=im.naturalWidth*k,H=im.naturalHeight*k;
      c.drawImage(im,(w-W)/2,g-H*.86,W,H);
    },
    tuin(c,w,h,g){
      const a=art.garden,k=Math.max(w/(a.width*.62),h/a.height*1.02),W=a.width*k,H=a.height*k;c.drawImage(a,clamp(w*.5-W*.55,w-W,0),h-H,W,H);
    },
    zee(c,w,h,g,s){
      c.fillStyle=band(c,0,0,0,g,['#3fb2ff','#a5e8ff','#fff3cf']);c.fillRect(0,0,w,h);
      sprite(c,'sun',w*.17,h*.16,Math.min(w,h)*.24);for(const [x,y,k] of [[.52,.10,.30],[.90,.23,.26]])puff(c,w*x,h*y,w*k,.9);
      const y=g-330*s;c.fillStyle=band(c,0,y,0,g-60*s,['#1f8fe0','#2fc0e6','#8ef0e2']);c.fillRect(0,y,w,h-y);
      c.strokeStyle='#ffffff99';c.lineWidth=5*s;c.lineCap='round';
      for(let i=0;i<13;i++){const X=(i*.283+.05)%1*w,Y=y+(28+i*37%190)*s,q=(40+i%3*22)*s;c.beginPath();c.moveTo(X-q,Y);c.quadraticCurveTo(X-q/2,Y-10*s,X,Y);c.quadraticCurveTo(X+q/2,Y+10*s,X+q,Y);c.stroke()}
      roadside(c,w*.88,y+44*s,620*s,1,true);
      c.fillStyle='#fffbe8';c.beginPath();c.moveTo(0,g-108*s);c.bezierCurveTo(w*.3,g-150*s,w*.62,g-66*s,w,g-124*s);c.lineTo(w,h);c.lineTo(0,h);c.fill();
      c.fillStyle=band(c,0,g-110*s,0,h,['#ffe9ae','#f3c46d']);c.beginPath();c.moveTo(0,g-92*s);c.bezierCurveTo(w*.3,g-134*s,w*.62,g-50*s,w,g-108*s);c.lineTo(w,h);c.lineTo(0,h);c.fill();
      for(let i=0;i<34;i++)oval(c,(i*.377+.02)%1*w,g-40*s+(i*53%120)*s,4*s,2.6*s,i%3?'#d79c4a88':'#fff6d8');
      // Bucket, starfish and shells.
      const X=w*.11,Y=g+6*s;c.save();c.translate(X,Y);c.scale(s,s);
      shape(c,'M-62 -118 Q0 -196 62 -118',null,'#7a1030',12);shape(c,'M-62 -118 Q0 -196 62 -118',null,'#ffd23e',6);
      shape(c,'M-66 -118 L66 -118 L48 0 Q0 14 -48 0Z',band(c,-60,0,60,0,['#ff7a8a','#e8283f','#9a0f2c']),'#2a1016',5);oval(c,0,-118,66,15,'#ffb0b0','#2a1016',5);star(c,0,-58,58);c.restore();
      sprite(c,'star',w*.93,g+4*s,74*s);
    },
    kasteel(c,w,h,g,s){
      c.fillStyle=band(c,0,0,0,g,['#7a8cff','#c6b2ff','#ffd3e8','#fff2cf']);c.fillRect(0,0,w,h);
      rainbow(c,w*.5,g-120*s,Math.max(w*.62,620*s),.75);for(const [x,y,k] of [[.14,.13,.3],[.8,.09,.34],[.95,.33,.26]])puff(c,w*x,h*y,w*k,.92);
      grass(c,w,h,g-120*s,s,'#8fdc7a','#4fb04a');roadside(c,Math.max(w*.2,200*s),g-96*s,700*s,2,true);roadside(c,w-40*s,g-90*s,470*s,2);
      grass(c,w,h,g,s,'#a7ea6c','#3fa53a');
      c.fillStyle=band(c,0,g-60*s,0,h,['#ff6a9a','#c81f5a']);c.beginPath();c.moveTo(w*.5-330*s,g-34*s);c.lineTo(w*.5+330*s,g-34*s);c.lineTo(w*.5+470*s,h);c.lineTo(w*.5-470*s,h);c.fill();c.strokeStyle='#ffd23e';c.lineWidth=12*s;c.stroke();
    },
    sneeuw(c,w,h,g,s){
      c.fillStyle=band(c,0,0,0,g,['#5a9cf0','#a9d6ff','#e9f6ff']);c.fillRect(0,0,w,h);
      const hill=(y,a,b,k)=>{c.fillStyle=band(c,0,y-90*s,0,y+240*s,[a,b]);c.beginPath();c.moveTo(0,h);c.lineTo(0,y+k*40*s);c.bezierCurveTo(w*.28,y-110*s,w*.6,y+70*s,w,y-k*60*s);c.lineTo(w,h);c.fill()};
      const fir=(x,y,k)=>{c.save();c.translate(x,y);c.scale(k*s,k*s);panel(c,-16,-34,32,50,6,'#8a5530','#3a2010',5);
        for(const [t,q] of [[-40,122],[-118,100],[-190,76]]){
          shape(c,'M0 '+(t-126)+' Q'+q*.4+' '+(t-46)+' '+q+' '+t+' Q'+q*.5+' '+(t+20)+' 0 '+(t+6)+' Q'+-q*.5+' '+(t+20)+' '+-q+' '+t+' Q'+-q*.4+' '+(t-46)+' 0 '+(t-126)+'Z',band(c,-q,0,q,0,['#3fae7a','#1f8a5e','#0f5a44']),'#0d3a30',5);
          shape(c,'M0 '+(t-126)+' Q'+q*.3+' '+(t-70)+' '+q*.56+' '+(t-44)+' Q'+q*.3+' '+(t-34)+' '+q*.16+' '+(t-54)+' Q0 '+(t-30)+' '+-q*.2+' '+(t-54)+' Q'+-q*.34+' '+(t-34)+' '+-q*.56+' '+(t-44)+' Q'+-q*.3+' '+(t-70)+' 0 '+(t-126)+'Z','#fdfeff','#7fa8c8',3);
        }c.restore()};
      // Mountains far away, and a cottage with a warm light inside.
      const top=(x,y,b,k)=>{const Y=g-170*s;c.fillStyle=band(c,0,y,0,Y,['#9dbdec','#cfe2fb']);c.beginPath();c.moveTo(x-b,Y);c.lineTo(x-b*.08,y+4*s);c.quadraticCurveTo(x,y-8*s,x+b*.08,y+4*s);c.lineTo(x+b,Y);c.fill();
        c.fillStyle='#f7fbff';c.beginPath();c.moveTo(x-b*.36,y+(Y-y)*.34);c.lineTo(x-b*.08,y+4*s);c.quadraticCurveTo(x,y-8*s,x+b*.08,y+4*s);c.lineTo(x+b*.36,y+(Y-y)*.34);for(let i=1;i<=6;i++)c.lineTo(x+b*(.36-i*.12),y+(Y-y)*(i%2?.25:.38+k*.02*i));c.fill()};
      top(w*.10,g-900*s,430*s,1);top(w*.74,g-1010*s,520*s,0);top(w*.40,g-780*s,460*s,1);top(w*1.02,g-820*s,420*s,0);
      const sun=c.createRadialGradient(w*.16,h*.14,0,w*.16,h*.14,300*s);sun.addColorStop(0,'#fffbe0');sun.addColorStop(.22,'#fff3bd');sun.addColorStop(.26,'#fff3bd66');sun.addColorStop(1,'#fff3bd00');c.fillStyle=sun;c.fillRect(0,0,w,h);
      hill(g-300*s,'#dcecff','#b4d2f4',1);
      c.save();c.translate(Math.max(w*.13,150*s),g-268*s);c.scale(1.15*s,1.15*s);
      shape(c,'M34 -188 L34 -240 L64 -240 L64 -160Z','#a45a44','#4a2418',4);puff(c,72,-272,54,.75);puff(c,92,-312,74,.5);
      shape(c,'M-92 0 L-92 -96 L0 -176 L92 -96 L92 0Z',band(c,-92,0,92,0,['#c98a54','#a8683a','#8a4f2a']),'#4a2418',5);c.strokeStyle='#7a4424';c.lineWidth=2.5;for(const y of [-24,-48,-72,-96]){c.beginPath();c.moveTo(-90,y);c.lineTo(90,y);c.stroke()}
      shape(c,'M-18 0 L-18 -62 Q0 -80 18 -62 L18 0Z','#7a2a2a','#4a2418',4);for(const x of [-56,56]){panel(c,x-19,-70,38,36,5,'#ffe27a','#4a2418',4);c.beginPath();c.moveTo(x,-70);c.lineTo(x,-34);c.moveTo(x-19,-52);c.lineTo(x+19,-52);c.stroke()}
      shape(c,'M0 -196 Q8 -196 16 -188 L122 -94 Q130 -80 112 -78 Q98 -92 88 -76 Q76 -92 62 -98 L0 -152 L-62 -98 Q-74 -84 -88 -78 Q-100 -92 -112 -76 Q-132 -80 -122 -94 L-16 -188 Q-8 -196 0 -196Z','#fdfeff','#7fa8c8',4);c.restore();
      for(const [x,y,k] of [[.05,-250,1.1],[.93,-280,1.25],[.78,-262,.8],[.2,-268,.75]])fir(w*x,g+y*s,k);
      hill(g-130*s,'#f6fbff','#c6dcf6',-1);fir(w*.02,g-70*s,1.9);fir(w*.985,g-60*s,2.05);
      c.fillStyle=band(c,0,g-90*s,0,h,['#ffffff','#d3e4fa']);c.beginPath();c.moveTo(0,h);c.lineTo(0,g-50*s);c.quadraticCurveTo(w*.5,g-110*s,w,g-44*s);c.lineTo(w,h);c.fill();
      // A snowman with a carrot nose.
      c.save();c.translate(Math.min(w-128*s,w*.885),g-34*s);c.scale(s,s);
      const snow=(y,r)=>{const m=c.createRadialGradient(-r*.35,y-r*.4,r*.1,0,y,r*1.05);m.addColorStop(0,'#fff');m.addColorStop(.6,'#f3f8ff');m.addColorStop(1,'#a9c4ea');oval(c,0,y,r,r*.95,m,'#5a7aa8',5)};
      for(const q of [-1,1]){c.lineCap='round';for(const [k,color] of [[13,'#3a2010'],[7,'#9a6238']]){c.lineWidth=k;c.strokeStyle=color;c.beginPath();c.moveTo(q*70,-250);c.lineTo(q*150,-318);c.moveTo(q*122,-294);c.lineTo(q*134,-338);c.stroke()}}
      snow(-92,112);snow(-248,86);snow(-376,66);
      for(const y of [-282,-240,-198])oval(c,4,y,8,8,'#26303f');
      shape(c,'M-62 -330 Q0 -298 62 -330 L68 -302 Q0 -268 -68 -302Z',band(c,0,-330,0,-280,['#ff6a8a','#d41f4e']),'#6a1030',4);shape(c,'M26 -304 L62 -310 L72 -210 L36 -204Z',band(c,0,-310,0,-204,['#ff6a8a','#d41f4e']),'#6a1030',4);
      for(const x of [-23,23]){oval(c,x,-392,8,10,'#1c222e');oval(c,x-3,-396,2.6,3,'#fff')}
      shape(c,'M-2 -384 L-86 -366 Q-92 -360 -84 -358 L0 -362Z',band(c,0,-384,0,-358,['#ffb04a','#f0701a']),'#9a3c08',3.5);
      c.strokeStyle='#26303f';c.lineWidth=5;c.beginPath();c.arc(4,-366,34,.35,1.5);c.stroke();
      shape(c,'M-78 -430 Q0 -412 78 -432 L76 -418 Q0 -398 -76 -414Z','#2c3c63','#141c33',4);shape(c,'M-50 -424 L-46 -520 Q0 -534 46 -520 L50 -426 Q0 -414 -50 -424Z',band(c,-50,0,50,0,['#56699c','#2c3c63','#1a2442']),'#141c33',4);shape(c,'M-50 -448 Q0 -434 50 -450 L50 -428 Q0 -414 -50 -426Z','#ffc93a','#141c33',3);
      c.restore();
    },
    ruimte(c,w,h,g,s){
      scenery(c,art.stars,w,h);
      for(const [x,y,r,a,b] of [[.13,.2,120,'#ffd9a0','#e0603a'],[.9,.44,74,'#a8f0ff','#2a6ad8']]){
        const X=w*x,Y=h*y,R=r*s*1.1;c.save();c.translate(X,Y);c.rotate(-.35);
        const ring=(p,q)=>{for(const [l,k] of [[.30,'#2a1a5a'],[.2,'#ffe9a8'],[.07,'#ff9a5a']]){c.beginPath();c.ellipse(0,0,R*1.7,R*.4,0,p,q);c.lineWidth=R*l;c.strokeStyle=k;c.stroke()}};
        ring(Math.PI,TAU);const m=c.createRadialGradient(-R*.4,-R*.45,R*.1,0,0,R);m.addColorStop(0,'#fff');m.addColorStop(.3,a);m.addColorStop(1,b);oval(c,0,0,R,R,m,'#1a1040',5*s);ring(0,Math.PI);c.restore();
      }
      sprite(c,'visitor',w*.86,h*.15,230*s);
      const ball=c.createLinearGradient(0,g-150*s,0,h);ball.addColorStop(0,'#fbf3ff');ball.addColorStop(.5,'#cdbdf0');ball.addColorStop(1,'#8f7cc8');
      c.fillStyle=ball;c.strokeStyle='#3a2a6a';c.lineWidth=6*s;c.beginPath();c.moveTo(-20,h+20);c.lineTo(-20,g-60*s);c.quadraticCurveTo(w*.5,g-190*s,w+20,g-60*s);c.lineTo(w+20,h+20);c.closePath();c.fill();c.stroke();
      for(const [x,y,r] of [[.07,10,74],[.24,-62,40],[.92,2,86],[.76,-70,36],[.5,40,60]]){oval(c,w*x,g+y*s,r*s,r*.32*s,'#a392d8');oval(c,w*x,g+(y+r*.09)*s,r*.86*s,r*.22*s,'#bdaee8')}
    }
  };
  const live={
    sneeuw(c,w,h,g,s,t){
      c.fillStyle=c.strokeStyle='#ffffffee';c.lineCap='round';
      for(let i=0;i<54;i++){
        const v=.05+i%5*.016,y=((i*.618+t*v)%1.08-.04)*h,x=((i*.377+.03*Math.sin(t*.7+i))%1)*w,r=(5+i%4*3)*s;c.beginPath();
        if(i%6)c.arc(x,y,r,0,TAU),c.fill();
        else{c.lineWidth=4*s;for(let k=0;k<6;k++){const a=k*TAU/6+t*.4+i,q=r*1.5;c.moveTo(x,y);c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}c.stroke()}
      }
    },
    ruimte(c,w,h,g,s,t){for(let i=0;i<16;i++){c.globalAlpha=.35+.65*Math.abs(Math.sin(t*.9+i*1.7));sparkle(c,(i*.618+.04)%1*w,(i*.271+.03)%.62*h,(9+i%3*6)*s,'#fff')}c.globalAlpha=1},
    kamer(c,w,h,g,s,t){for(let i=0;i<5;i++){const p=(t*.10+i*.21)%1;c.globalAlpha=Math.sin(p*Math.PI)*.55;sparkle(c,(i*.37+.09)%1*w,h*(.72-p*.55),(9+i%3*4)*s,'#fff6c4')}c.globalAlpha=1}
  };

  // ------------------------------------------------------------------ the stage
  const view={w:0,h:0,s:1,x:0,g:0};
  let doll=null,small=null,scene=null,sceneName='';
  const pose={tail:0,earL:0,earR:0,tilt:0,bob:0,breathe:0,gx:0,gy:0,lid:0,joy:0,spin:0,flap:0,drop:{hat:0,glasses:0,jacket:0}};
  // How he feels: every value counts down to zero.
  const mood={joy:0,wag:0,hop:0,shake:0,giggle:0,spin:0,hat:0,glasses:0,jacket:0,blink:2,glance:3};
  const ears=[{a:0,v:0},{a:0,v:0}],gaze={x:0,y:0,tx:0,ty:0,until:0},sky={bits:[]};
  let floats=[],flash=0;
  // How the sheet lies on a stage: everything from hat to paws fits. A smaller zoom leaves room for a visitor.
  function frameOf(w,h,zoom=1){
    const s=Math.min(w/1130,h/1372)*zoom,g=h-Math.max(30*s,h*.035);return {w,h,s,x:w/2-CENTER*s,g};
  }
  let settle=0;
  function resize(){
    if(!ready||!open||!stage.clientWidth)return;
    const k=Math.min(devicePixelRatio||1,2,1500/stage.clientWidth),w=Math.round(stage.clientWidth*k),h=Math.round(stage.clientHeight*k);
    if(view.w===w&&view.h===h)return;
    stage.width=w;stage.height=h;Object.assign(view,frameOf(w,h));fine(paper);
    // A new Bobbie costs a moment, so he is only made again when he gets another size.
    const size=Math.min(A.scale,Math.ceil(view.s*50)/50);if(doll?.s!==size)doll=makeDoll(size);
    sceneName='';draw();
  }
  function backdrop(c,name,v,t=0){places[name](c,v.w,v.h,v.g,v.s);live[name]?.(c,v.w,v.h,v.g,v.s,t)}
  function shadow(c){
    const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'#1a0f3a70');g.addColorStop(.62,'#1a0f3a3c');g.addColorStop(1,'#1a0f3a00');
    c.save();c.translate(690,FLOORLINE-14);c.scale(500,56);c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
  }
  function draw(){
    if(!doll)return;
    const {w,h,s,x,g}=view,c=paper;
    if(sceneName!==look.place){
      sceneName=look.place;scene??=canvas(1,1);scene.width=w;scene.height=h;places[look.place](fine(scene.getContext('2d')),w,h,g,s);
    }
    c.setTransform(1,0,0,1,0,0);c.drawImage(scene,0,0);live[look.place]?.(c,w,h,g,s,reduced?1:clock);
    const hop=Math.abs(Math.sin(mood.hop*Math.PI*2.2))*Math.min(1,mood.hop)*74,land=mood.hop?.035*Math.cos(mood.hop*Math.PI*4.4)*Math.min(1,mood.hop*1.6):0;
    c.setTransform(s,0,0,s,x,g-FLOORLINE*s);
    c.save();c.globalAlpha=1-hop/200;shadow(c);c.restore();
    c.save();c.translate(CENTER+Math.sin(mood.giggle*42)*mood.giggle*9,FLOORLINE-hop);c.scale(1+land,1-land);c.translate(-CENTER,-FLOORLINE);
    doll.draw(c,look,pose);c.restore();
    for(const f of floats){
      c.save();c.globalAlpha=clamp(f.life*2,0,1);c.translate(f.x+Math.sin(f.life*5+f.turn)*16,f.y);c.rotate(Math.sin(f.life*4+f.turn)*.2);c.scale(f.size,f.size);
      heartPath(c,1);c.fillStyle=f.color;c.fill();c.lineWidth=.16;c.strokeStyle='#fff';c.stroke();c.restore();
    }
    drawBits(c,sky);
    c.setTransform(1,0,0,1,0,0);
    if(flash>0){c.fillStyle='rgba(255,255,255,'+clamp(flash,0,1)+')';c.fillRect(0,0,w,h)}
  }
  const cool=(k,dt)=>{mood[k]=Math.max(0,mood[k]-dt)};
  function step(dt){
    clock+=dt;for(const k of ['joy','wag','hop','shake','giggle','spin','hat','glasses','jacket'])cool(k,dt);
    // New clothes fall into place and bounce once.
    for(const k in pose.drop){const p=1-mood[k]/.42;pose.drop[k]=p>=1?0:p<.55?1-(p/.55)**2:Math.sin((p-.55)/.45*Math.PI)*.10}
    flash=Math.max(0,flash-dt*2.6);
    const t=clock,happy=mood.wag>0?1:0;
    pose.tail=Math.sin(t*(happy?15:3.3))*(happy?.17:.055)-.02;
    pose.breathe=.0055*Math.sin(t*2.1);
    const oldTilt=pose.tilt;
    pose.tilt=.014*Math.sin(t*.9)+.010*Math.sin(t*2.3)+Math.sin(mood.shake*26)*mood.shake*.11+Math.sin(mood.giggle*30)*mood.giggle*.05;
    pose.bob=3.2*Math.sin(t*2.1-.5)+(mood.hop?Math.sin(mood.hop*15)*mood.hop*9:0);
    // His ears are heavy: they come after his head and swing on for a while.
    const push=(pose.tilt-oldTilt)/Math.max(dt,.004);
    ears.forEach((e,i)=>{e.v+=(-e.a*95-e.v*5.2-push*7.5*(i?.9:1)+(mood.hop?Math.sin(mood.hop*14)*mood.hop*(i?-5:5):0))*dt;e.a=clamp(e.a+e.v*dt,-.26,.26)});
    pose.earL=ears[0].a+.010*Math.sin(t*1.7);pose.earR=ears[1].a-.010*Math.sin(t*1.9);
    pose.spin+=dt*(3.2+mood.spin*26);pose.flap=Math.sin(t*(happy?42:9))*(happy?1:.55);
    pose.joy=mood.joy>0;
    mood.blink-=dt;if(mood.blink<-.16)mood.blink=1.8+Math.random()*3.6;
    pose.lid=mood.blink<0?1-Math.abs(mood.blink+.08)/.08:0;
    if(t>gaze.until){mood.glance-=dt;if(mood.glance<0){mood.glance=1.6+Math.random()*3;const a=Math.random()*TAU,q=Math.random()<.45?0:1;gaze.tx=Math.cos(a)*4.6*q;gaze.ty=Math.sin(a)*3.2*q}}
    const f=1-Math.exp(-dt*11);gaze.x+=(gaze.tx-gaze.x)*f;gaze.y+=(gaze.ty-gaze.y)*f;pose.gx=gaze.x;pose.gy=gaze.y;
    tickBits(sky,dt);for(const p of sky.bits)p.y+=p.vy*dt*1.1;
    for(const p of floats){p.life-=dt;p.y-=p.up*dt}floats=floats.filter(p=>p.life>0);
  }
  // Every visit to the screen has its own loop, so leaving and coming back quickly never starts two.
  function loop(now,visit){
    if(open!==visit)return;
    const dt=clamp((now-lastTime)/1000,0,.05);lastTime=now;
    if($('photobook').hidden){step(dt);draw()}
    requestAnimationFrame(now=>loop(now,visit));
  }
  // Where something on the page lies on the sheet.
  function spot(e){const r=stage.getBoundingClientRect(),k=stage.width/Math.max(1,r.width);return {x:((e.clientX-r.left)*k-view.x)/view.s,y:((e.clientY-r.top)*k-view.g)/view.s+FLOORLINE,inside:e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom}}
  function watch(e,seconds=1.2){const p=spot(e),dx=p.x-868,dy=p.y-460,n=Math.hypot(dx,dy)||1,k=Math.min(1,n/320);gaze.tx=dx/n*6*k;gaze.ty=dy/n*4.6*k;gaze.until=clock+seconds}
  function stars(x,y,n=14){if(reduced)return;fireworks(sky,x,y,n);for(const p of sky.bits.slice(-n)){p.vx*=2.6;p.vy*=2.2;p.r*=2;p.life+=.25}}
  function love(x,y,n=5){if(reduced)return;for(let i=0;i<n;i++)floats.push({x:x+(Math.random()-.5)*230,y:y+(Math.random()-.5)*90,size:20+Math.random()*20,life:1+Math.random()*.7,up:150+Math.random()*130,turn:Math.random()*6,color:['#ff4f8b','#ff8ab5','#ff2f5d'][i%3]})}

  // ------------------------------------------------------------------ sounds
  // They go through the effects bus, so the button for sound effects works for them too.
  // LOUD brings them to the level of the other effects in music.js (measured with sounds.cjs).
  const LOUD=3.4;let hiss=null;
  function noise(at,d,from,to,volume,q=1.2,type='bandpass'){
    const e=Sound.effects;if(!e||Sound.isOn&&!Sound.isOn('effects'))return;
    const a=e.audio,t=a.currentTime+at;
    if(!hiss){hiss=a.createBuffer(1,a.sampleRate,a.sampleRate);const x=hiss.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1}
    const n=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();n.buffer=hiss;n.loop=true;f.type=type;f.Q.value=q;
    f.frequency.setValueAtTime(from,t);f.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(volume*LOUD,t+d*.18);g.gain.exponentialRampToValueAtTime(.0001,t+d);
    n.connect(f);f.connect(g);g.connect(e.out);n.start(t,Math.random()*.5);n.stop(t+d+.02);
  }
  function tone(at,d,from,to,volume,type='sine'){
    const e=Sound.effects;if(!e||Sound.isOn&&!Sound.isOn('effects'))return;
    const a=e.audio,t=a.currentTime+at,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(to,t+d);
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(volume*LOUD,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(e.out);o.start(t);o.stop(t+d+.02);
  }
  const play={
    fur(){noise(0,.34,2600,5200,.10,.8);noise(.2,.3,3000,6400,.08,.8);tone(.05,.3,420,760,.03)},
    eyes(){tone(0,.16,1180,1180,.05);tone(.09,.3,1760,1760,.05)},
    hat(){tone(0,.09,300,560,.12,'triangle');tone(.08,.13,560,840,.07)},
    glasses(){tone(0,.07,900,1300,.06,'triangle');tone(.07,.35,2093,2093,.045)},
    jacket(){for(let i=0;i<9;i++)noise(i*.026,.03,1800+i*330,2100+i*330,.24,4);tone(.25,.12,520,780,.07,'triangle')},
    place(){noise(0,.5,500,2400,.13,.7);tone(.12,.4,520,1040,.05)},
    off(){tone(0,.14,620,340,.07,'triangle')},
    dice(){for(let i=0;i<7;i++){noise(i*.09,.05,1500+i%3*500,1100,.36,1.6);tone(i*.09,.04,330+i%3*70,240,.05,'triangle')}},
    camera(){noise(0,.035,3600,2600,.3,1);noise(.075,.05,2200,1500,.26,1);tone(.14,.5,1480,1480,.03)},
    squeak(){tone(0,.10,900,1500,.10,'triangle');tone(.11,.14,1500,820,.09,'triangle')},
    giggle(){for(let i=0;i<4;i++)tone(i*.09,.07,520+i%2*120,640+i%2*120,.07,'triangle')}
  };
  const bark=()=>{if(Sound.voice)Sound.voice(2);else Sound.fx('bark')};

  // ------------------------------------------------------------------ dressing
  const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const clone=o=>({...o,fur:{...o.fur}});
  function change(next,quiet){
    if(same(next,look))return false;
    if(!quiet){past.push(look);if(past.length>60)past.shift()}
    look=next;save();sync();return true;
  }
  const spots={fur:[640,900],eyes:[868,460],hat:[820,250],glasses:[868,460],jacket:[760,1010],place:[664,700]};
  function cheer(kind,removed){
    const [x,y]=spots[kind];
    if(removed){play.off();mood.shake=.5;return}
    play[kind]();stars(x,y,kind==='place'?22:15);mood.wag=1.5;if(kind in pose.drop)mood[kind]=.42;
    if(kind==='hat'||kind==='glasses'){mood.shake=Math.max(mood.shake,.22);mood.spin=1.2}else mood.hop=.9;
    if(kind!=='eyes'&&kind!=='glasses')mood.joy=.75;
    if(kind==='eyes')mood.blink=-.02;
  }
  function wear(kind,id){
    if(!ready||busy)return;
    const next=clone(look);let removed=false;
    if(kind==='fur'){for(const p of furParts)if(part==='all'||part===p)next.fur[p]=id}
    else{
      // A second tap on what he already wears takes it off again.
      const can=['hat','glasses','jacket'].includes(kind);
      if(can&&look[kind]===id)id='';
      removed=can&&!id;next[kind]=id;
    }
    const item=find(kind,id);
    if(change(next)){cheer(kind,removed);say(item.name)}
    else if(kind!=='fur'||id){play.eyes();mood.wag=.6}
  }
  const pick=a=>a[Math.floor(Math.random()*a.length)];
  function chance(){
    const n=clone(look),one=pick(coats).id,two=pick(coats).id,wild=Math.random();
    // Mostly one coat, now and then his ears and tail get a color of their own.
    n.fur={head:one,ears:wild<.35?two:one,body:one,tail:wild<.35||wild>.85?two:one};
    n.eyes=pick(eyes).id;
    for(const [k,odds] of [['hat',.94],['glasses',.72],['jacket',.92]])n[k]=Math.random()<odds?pick(find2(k)).id:'';
    n.place=pick(racks[5].items).id;return n;
  }
  const find2=k=>racks.find(r=>r.id===k).items.filter(i=>i.id);
  // The surprise: a few quick changes, and then the outfit that stays.
  let rolled=null;
  function surprise(){
    if(!ready||busy)return;
    const before=rolled=look;let n=reduced?0:6;busy=1;play.dice();sync();
    const turn=()=>{
      const next=chance();
      if(n-->0){look={...next,fur:n%2?next.fur:look.fur,place:look.place};mood.shake=.2;busy=setTimeout(turn,115);return}
      busy=rolled=null;look=before;change(same(next,before)?chance():next);
      stars(700,420,20);stars(800,900,16);love(868,300,5);mood.joy=1;mood.hop=1;mood.wag=2.4;mood.spin=1.6;Sound.fx('bonus');setTimeout(bark,240);say('Verrassing!');
    };
    turn();
  }
  function undo(){if(busy||!past.length)return;look=past.pop();save();play.off();mood.shake=.25;sync()}
  function strip(){if(busy)return;const n=bare();n.place=look.place;if(change(n)){play.off();mood.shake=.7;mood.wag=1;say('Weer helemaal Bobbie!')}}

  // Touching Bobbie himself.
  function tickle(p){
    const near=(x,y,rx,ry=rx)=>((p.x-x)/rx)**2+((p.y-y)/ry)**2<1;
    mood.wag=Math.max(mood.wag,1.4);
    if(near(922,570,74,62)){play.squeak();mood.blink=-.02;mood.shake=.18;stars(922,560,8);say('Piep!')}
    else if(near(300,1010,190,240)){play.giggle();mood.wag=2.6;stars(300,960,8);say('Kwispel, kwispel!')}
    else if(near(660,640,130,290)||near(1090,610,100,270)){const i=p.x>868?1:0;ears[i].v+=i?-3.4:3.4;Sound.fx('squish');say('Flapoor!')}
    else if(near(868,470,240,210)){bark();mood.joy=1.1;love(868,300,4);say('Woef!')}
    else if(near(700,1080,360,260)){play.giggle();mood.giggle=.9;mood.joy=1;love(760,900,6);say('Dat kietelt!')}
    else return false;
    return true;
  }

  // ------------------------------------------------------------------ photos
  // A photo is only the outfit and the visitor in the picture, so twelve of them take hardly any room.
  const guests=['','arwen','river','both','rabbit','squirrel','unicorn'];
  let shown=0;
  // What a photo is called. The jacket gives the name, or else the hat, the glasses or the coat.
  const names={jacket:{dino:'Dino-Bobbie',roze:'Bobbie in het roze',astro:'Astronaut Bobbie',held:'Superbobbie',piraat:'Piraat Bobbie',trui:'Kerstbobbie',bij:'Bobbie de bij',koning:'Koning Bobbie',regenboog:'Regenboogbobbie',smoking:'Meneer Bobbie',hawai:'Vakantiebobbie'},
    hat:{feest:'Feestbobbie',kroon:'Koning Bobbie',piraat:'Piraat Bobbie',tover:'Tovenaar Bobbie',kok:'Kok Bobbie',cowboy:'Cowboy Bobbie',kerst:'Kerstbobbie',propeller:'Piloot Bobbie',eenhoorn:'Eenhoorn Bobbie',krans:'Bloemenbobbie',kikker:'Kikkerbobbie'},
    glasses:{zon:'Stoere Bobbie',duik:'Duiker Bobbie',ski:'Skibobbie',masker:'Superbobbie',lapje:'Piraat Bobbie',snor:'Meneer Bobbie',rond:'Professor Bobbie',ster:'Popster Bobbie'},
    fur:{regenboog:'Regenboogbobbie',dalma:'Dalmatiër Bobbie',tijger:'Tijger Bobbie'}};
  const nameOf=o=>names.jacket[o.jacket]||names.hat[o.hat]||names.glasses[o.glasses]||names.fur[o.fur.body]||'Bobbie';
  // A page opened from a folder may not save a photo with the pictures of the other games in it.
  const mayKeep=p=>location.protocol!=='file:'||p.look.place==='kamer'&&!p.guest;
  function guest(c,name){
    const kid=(id,x,h)=>frame(c,'poses',poses[id][3],x,FLOORLINE+8,h);
    if(name==='arwen'||name==='both')kid(0,1190,1010);
    if(name==='river'||name==='both')kid(1,150,930);
    if(name==='unicorn')sprite(c,name,290,330,470);
    if(name==='rabbit'||name==='squirrel')sprite(c,name,1140,FLOORLINE-180,410);
  }
  function picture(c,w,h,shot,d){
    const v=frameOf(w,h,shot.guest?.88:1);c.save();c.setTransform(1,0,0,1,0,0);c.beginPath();c.rect(0,0,w,h);c.clip();fine(c);backdrop(c,shot.look.place,v,2.4);
    c.setTransform(v.s,0,0,v.s,v.x,v.g-FLOORLINE*v.s);guest(c,shot.guest);shadow(c);
    d.draw(c,shot.look,{tail:-.08,tilt:.012,gx:0,gy:0,flap:.1,spin:.35,joy:0});c.restore();
  }
  function shoot(){
    if(!ready||busy)return;
    play.camera();flash=reduced?0:1;mood.wag=2;gaze.until=0;gaze.tx=gaze.ty=0;busy=1;
    photos.unshift({look:clone(look),guest:Math.random()<.5?'':pick(guests.slice(1))});photos.length=Math.min(photos.length,MAXPHOTOS);save();sync();
    busy=setTimeout(()=>{busy=null;sync();if(open)book(0,true)},reduced?0:420);
  }
  function book(i,fresh){
    shown=clamp(i,0,photos.length-1);$('photobook').hidden=false;$('salon').inert=true;$('photobook').classList.toggle('fresh',!!fresh);
    const c=$('photo'),strip=$('photoStrip');fine(c.getContext('2d'));
    picture(c.getContext('2d'),c.width,c.height,photos[shown],doll);
    $('photoName').textContent=nameOf(photos[shown].look);$('photoSave').hidden=!mayKeep(photos[shown]);
    if(fresh||strip.childElementCount!==photos.length){
      strip.replaceChildren(...photos.map((p,k)=>{
        const b=document.createElement('button'),t=canvas(150,150);b.type='button';b.setAttribute('aria-label','Foto '+(k+1)+': '+nameOf(p.look));picture(t.getContext('2d'),150,150,p,small);b.append(t);b.onclick=()=>book(k);return b;
      }));
    }
    [...strip.children].forEach((b,k)=>b.setAttribute('aria-pressed',String(k===shown)));
    strip.children[shown]?.scrollIntoView?.({block:'nearest',inline:'nearest'});
  }
  function shut(){$('photobook').hidden=true;$('salon').inert=false;lastTime=performance.now();draw()}
  function rewear(){const p=photos[shown];shut();if(change(clone(p.look))){play.jacket();stars(760,800,18);mood.wag=1.6;mood.hop=.8}}
  function toss(){photos.splice(shown,1);save();play.off();sync();if(photos.length){$('photoStrip').replaceChildren();book(Math.min(shown,photos.length-1))}else shut()}
  function download(){
    $('photo').toBlob(blob=>{
      if(!blob)return;
      const link=document.createElement('a');link.download=nameOf(photos[shown].look).replaceAll(' ','-')+'.png';link.href=URL.createObjectURL(blob);
      link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
    });
  }

  // ------------------------------------------------------------------ the wardrobe
  const press=(el,on)=>el.setAttribute('aria-pressed',String(on));
  let hush=0;
  function say(text){$('dollHint').textContent=text;clearTimeout(hush);hush=setTimeout(()=>{$('dollHint').textContent=racks[rack].ask},2600)}
  // Fits one drawing in the middle of a tile.
  function centered(c,d,w,h,pad=.07){
    const k=Math.min(w*(1-2*pad)/d.w,h*(1-2*pad)/d.h);fine(c).drawImage(d.img,(w-d.w*k)/2,(h-d.h*k)/2,d.w*k,d.h*k);
  }
  function head(c,w,h,furs,o={}){
    // Only his head, for the coats and for "nothing on".
    const s=Math.min(w/640,h/600);c.save();c.translate(w/2-858*s,h/2-612*s);c.scale(s,s);
    c.beginPath();c.rect(530,290,680,602);c.clip();
    small.draw(c,{...bare(),fur:furs,...o,jacket:''},{});c.restore();
  }
  // The picture on a tile. The first hat, pair of glasses and jacket is "none": Bobbie as he is now, with a cross from the style sheet.
  function icon(c,w,h,kind,item){
    c.clearRect(0,0,w,h);
    if(kind==='fur'){const f=item.id;head(c,w,h,{head:f,ears:f,body:f,tail:f})}
    else if(kind==='eyes'){
      // One big eye, or both when they differ.
      const two=!!item.other,r=w*(two?.21:.33);
      (two?[-1,1]:[0]).forEach((k,i)=>{
        c.save();c.translate(w/2+k*w*.225,h/2);c.beginPath();c.moveTo(-r*1.24,r*.12);c.bezierCurveTo(-r*.95,-r*1.3,r*.95,-r*1.3,r*1.24,r*.12);c.bezierCurveTo(r*.8,r*1.22,-r*.8,r*1.22,-r*1.24,r*.12);c.closePath();
        c.fillStyle='#fffaf0';c.fill();c.lineWidth=r*.17;c.lineJoin='round';c.strokeStyle='#1a1012';c.stroke();c.save();c.clip();iris(c,r*.88,item,i&&item.other||item.iris,[r*.22,-r*.42]);c.restore();c.lineWidth=r*.12;c.stroke();c.restore();
      });
    }else if(kind==='place'){
      const v=frameOf(w,h);c.save();fine(c);places[item.id](c,w,h,v.g,v.s);c.setTransform(v.s,0,0,v.s,v.x,v.g-FLOORLINE*v.s);small.draw(c,bare(),{});c.restore();
    }else if(kind==='jacket'){
      // A jacket says little by itself, so this is a photo of Bobbie in it, from his smile to his paws.
      const s=w/860;c.save();c.translate(w/2-728*s,h/2-968*s);c.scale(s,s);small.draw(c,{...bare(),...(item.id?{}:{fur:look.fur,eyes:look.eyes}),jacket:item.id},{tail:.10,flap:.1});c.restore();
    }else if(!item.id)head(c,w,h,look.fur,{eyes:look.eyes});
    else{
      const d=A[kind==='hat'?'hats':kind][item.id];centered(c,d,w,h);
      if(item.id==='propeller'){const k=Math.min(w*.86/d.w,h*.86/d.h)*A.scale;c.save();c.translate((w-d.w*k/A.scale)/2+(-15-d.x)*k,(h-d.h*k/A.scale)/2+(-298-d.y)*k);c.scale(k,k*.5);c.drawImage(A.extra.rotor.img,A.extra.rotor.x,A.extra.rotor.y,A.extra.rotor.w/A.scale,A.extra.rotor.h/A.scale);c.restore()}
    }
  }
  const tiles=new Map();let plain='';
  function repaintNone(){
    const r=racks[rack],b=$('clothes').firstChild,key=r.id+JSON.stringify([look.fur,look.eyes]);if(!b||r.items[0].id||key===plain)return;
    plain=key;const c=b.firstChild;icon(c.getContext('2d'),c.width,c.height,r.id,r.items[0]);
  }
  function showRack(i){
    rack=i;const r=racks[i];[...$('racks').children].forEach((b,k)=>{b.setAttribute('aria-selected',String(k===i));b.tabIndex=0});
    $('furParts').hidden=r.id!=='fur';$('wardrobe').dataset.rack=r.id;clearTimeout(hush);$('dollHint').textContent=r.ask;
    if(!tiles.has(r.id))tiles.set(r.id,r.items.map(item=>{
      const b=document.createElement('button'),c=canvas(168,168);b.type='button';b.dataset.wear=item.id;b.title=item.name;b.setAttribute('aria-label',item.name);b.append(c);
      if(r.id==='place')c.height=150;
      if(item.id)icon(c.getContext('2d'),c.width,c.height,r.id,item);
      b.onclick=()=>{if(!drag)wear(r.id,item.id)};return b;
    }));
    $('clothes').replaceChildren(...tiles.get(r.id));$('clothes').className='rack-'+r.id;plain='';sync();
  }
  // Everything on the page that depends on the outfit.
  function sync(){
    const r=racks[rack],now=r.id==='fur'?(part==='all'?(new Set(Object.values(look.fur)).size===1?look.fur.head:null):look.fur[part]):look[r.id];
    for(const b of $('clothes').children)press(b,b.dataset.wear===now);
    for(const b of $('furParts').children)press(b,b.dataset.part===part);
    $('undoLook').disabled=!past.length||!!busy;$('salon').classList.toggle('busy',!!busy);$('stripLook').disabled=!!busy||same({...look,place:''},{...bare(),place:''});
    $('luck').disabled=$('snap').disabled=!!busy;$('album').disabled=!photos.length||!!busy;
    if(!busy)repaintNone();
    const on=['hat','glasses','jacket'].filter(k=>look[k]).map(k=>find(k,look[k]).name.toLowerCase());
    stage.setAttribute('aria-label',on.length?'Bobbie met '+on.join(', '):'Bobbie zonder verkleedkleren');
    if(reduced)draw();
  }

  // Clothes can be tapped, or carried to Bobbie with a finger.
  let drag=null;
  function grab(e){
    if(e.button!==0||!e.isPrimary||busy)return;
    const b=e.target.closest('#clothes button');
    if(b)drag={id:b.dataset.wear,kind:racks[rack].id,x:e.clientX,y:e.clientY,pointer:e.pointerId,moved:false,button:b};
    else if(e.target===stage){Sound.init();watch(e,1.6);tickle(spot(e))}
  }
  function carry(e){
    if(ready&&!drag&&e.pointerType!=='touch')watch(e);
    if(!drag||e.pointerId!==drag.pointer)return;
    const g=$('carry');
    if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>10){
      drag.moved=true;Sound.init();const c=g.getContext('2d');c.clearRect(0,0,g.width,g.height);c.drawImage(drag.button.firstChild,0,0,g.width,g.height*drag.button.firstChild.height/168);g.hidden=false;
      $('dressup').setPointerCapture(e.pointerId);
    }
    if(drag.moved){g.style.left=e.clientX+'px';g.style.top=e.clientY+'px';$('salon').classList.toggle('target',spot(e).inside);watch(e)}
  }
  function drop(e){
    if(!drag||e.pointerId!==drag.pointer)return;
    const d=drag;$('carry').hidden=true;$('salon').classList.remove('target');
    if(!d.moved){drag=null;return}
    // The click that follows a drag must not count as a tap.
    setTimeout(()=>{drag=null},0);
    if(e.type==='pointerup'&&spot(e).inside&&!(look[d.kind]===d.id&&d.kind!=='fur')){drag=null;wear(d.kind,d.id)}
  }

  // ------------------------------------------------------------------ opening and closing
  async function fetchArt(){
    if(typeof DressupArt==='undefined'){
      const version=(document.currentScript||document.querySelector('script[src^="dressup.js"]'))?.src.split('?')[1];
      await new Promise((done,fail)=>{const s=document.createElement('script');s.src='dressup-art.js'+(version?'?'+version:'');s.onload=done;s.onerror=()=>{s.remove();fail(new Error('dressup-art.js'))};document.head.append(s)});
    }
    A=DressupArt;
    const picture=(d,from='src',to='img')=>{const i=d[to]=new Image();i.src=d[from];return i.decode()};
    const jobs=[picture(A.room)];
    for(const d of Object.values(A.parts)){jobs.push(picture(d));if(d.map)jobs.push(picture(d,'map','mapImg'))}
    for(const k of ['hats','glasses','jackets','extra'])for(const d of Object.values(A[k])){jobs.push(picture(d));if(d.back)jobs.push(picture(d.back))}
    await Promise.all(jobs);
  }
  function build(){
    small=makeDoll(.24);
    racks.forEach((r,i)=>{
      const b=document.createElement('button'),c=canvas(120,120);b.type='button';b.setAttribute('role','tab');b.title=r.name;b.innerHTML='<span>'+r.name+'</span>';b.prepend(c);
      const x=c.getContext('2d'),show={fur:coats[9],eyes:eyes[1],hat:find('hat','kroon'),glasses:find('glasses','zon'),place:find('place','kasteel')}[r.id];
      if(r.id==='place'){x.save();x.beginPath();x.roundRect(6,14,108,92,18);x.clip();x.translate(6,14);places.kasteel(x,108,92,84,.07);x.restore();x.beginPath();x.roundRect(6,14,108,92,18);x.lineWidth=6;x.strokeStyle='#fff';x.stroke()}
      else if(r.id==='jacket')centered(x,A.extra.coat,120,120,.02);
      else icon(x,120,120,r.id,show);
      b.onclick=()=>showRack(i);$('racks').append(b);
    });
    // Little Bobbies that show which part gets the color.
    for(const [id,name] of [['all','Hele Bobbie'],['head','Kop'],['ears','Oren'],['body','Lijf'],['tail','Staart']]){
      const b=document.createElement('button'),c=canvas(104,104),x=fine(c.getContext('2d')),s=104/1090;b.type='button';b.dataset.part=id;b.title=name;b.setAttribute('aria-label',name);
      x.translate(52-664*s,52-816*s);x.scale(s,s);
      for(const k of ['tail','body','earL','earR','face']){
        const d=A.parts[k],m=canvas(d.w,d.h),y=m.getContext('2d');y.drawImage(d.img,0,0);y.globalCompositeOperation='source-in';y.fillStyle=id==='all'||owner[k]===id?(k==='face'||k==='tail'?'#ff8a2a':k==='body'?'#ff9a3c':'#f2701a'):(k==='face'?'#c3d9ec':k==='body'?'#b3cce3':'#a4c0db');y.fillRect(0,0,d.w,d.h);
        x.drawImage(m,d.x,d.y,d.w/A.scale,d.h/A.scale);
      }
      b.append(c);b.onclick=()=>{part=id;sync();say(name)};$('furParts').append(b);
    }
    $('undoLook').onclick=undo;$('stripLook').onclick=strip;$('luck').onclick=surprise;$('snap').onclick=shoot;$('album').onclick=()=>book(0);
    $('photoShut').onclick=shut;$('photoWear').onclick=rewear;$('photoToss').onclick=toss;$('photoSave').onclick=download;
    const root=$('dressup');
    root.addEventListener('pointerdown',grab);root.addEventListener('pointermove',carry);root.addEventListener('pointerup',drop);root.addEventListener('pointercancel',drop);
    window.addEventListener('resize',()=>{clearTimeout(settle);settle=setTimeout(resize,90)});
    // Before main.js: Escape closes the photo first, and Ctrl+Z takes a step back.
    // The round button at the top does the same as Escape.
    window.addEventListener('click',e=>{if(open&&!$('photobook').hidden&&e.target.closest('#return')){e.stopImmediatePropagation();Sound.fx('tap');shut()}},true);
    window.addEventListener('keydown',e=>{
      if(!open)return;
      if(e.code==='Escape'&&!$('photobook').hidden){e.preventDefault();e.stopImmediatePropagation();shut()}
      else if((e.ctrlKey||e.metaKey)&&e.code==='KeyZ'){e.preventDefault();if($('photobook').hidden)undo()}
    },true);
  }
  let coming=null;
  async function enter(){
    const visit=open={};
    $('dollWait').hidden=ready;
    if(!ready){
      $('dollHint').textContent='Bobbie komt eraan!';
      // Leaving and coming back while the drawings are on their way must not fetch them twice.
      coming??=fetchArt().then(()=>{restore();build();ready=true;showRack(0)});
      try{await coming}
      catch(error){
        coming=null;console.error(error);
        if(open===visit){$('dollWait').hidden=true;$('dollHint').textContent='Dat lukt nu niet. Probeer het straks nog eens.'}
        return;
      }
      $('dollWait').hidden=true;
    }
    if(open!==visit)return;
    lastTime=performance.now();
    $('photobook').hidden=true;$('salon').inert=false;$('dollHint').textContent=racks[rack].ask;resize();sync();draw();mood.wag=1.6;
    if(!reduced)requestAnimationFrame(now=>loop(now,visit));
  }
  function leave(){open=null;clearTimeout(busy);busy=null;if(rolled){look=rolled;rolled=null}if(ready)sync();drag=null;$('carry').hidden=true;$('salon').classList.remove('target')}

  // ------------------------------------------------------------------ the menu and the sticker album
  // Nine dressed up Bobbies, in cells of 360 by 360. They are made by portraits.cjs.
  const cell=(c,n,x,y,size)=>{const a=art.versieren,k=a.width/3;c.drawImage(a,n%3*k,Math.floor(n/3)*k,k,k,x-size/2,y-size/2,size,size)};
  function tile(c){
    c.fillStyle=band(c,0,0,0,452,['#ffd0ec','#ffeeb8']);c.fillRect(0,0,500,452);
    c.save();c.globalAlpha=.5;for(let i=0;i<9;i++){c.beginPath();c.moveTo(250,250);c.arc(250,250,460,i*TAU/9,i*TAU/9+TAU/18);c.fillStyle='#fff';c.fill()}c.restore();
    cell(c,6,116,188,270);cell(c,7,398,192,276);
    c.save();c.translate(262,430);c.scale(210,20);const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'#7a2a6a66');g.addColorStop(1,'#7a2a6a00');c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
    cell(c,0,262,268,344);
    for(const [x,y] of [[36,52],[470,44],[252,46],[30,396],[474,392]])sparkle(c,x,y,22,'#fff');
  }
  const stickers=['Superheld','Piraat','Koning','Astronaut','Bijtje','Tovenaar','Eenhoorn','Feestbeest','Kerstbobbie'].map((name,i)=>['dress'+i,name,c=>cell(c,i,0,0,250)]);
  return {open:enter,leave,tile,stickers,
    // For the script that makes the portraits, and for the tests.
    paint(c,o,w,h){picture(c,w,h,{look:tidy(o),guest:''},doll)},
    portrait(c,o,size,pose){const s=size/1420;c.save();c.translate(size/2-664*s,size-(FLOORLINE+46)*s);c.scale(s,s);makeDoll(Math.min(A.scale,s)).draw(c,tidy(o),{tail:-.06,flap:.1,spin:.35,...pose});c.restore()},
    get state(){return {ready,look,photos,busy:!!busy,past:past.length,bits:sky.bits.length}},set look(o){change(tidy(o))}};
})();
