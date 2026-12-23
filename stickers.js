'use strict';
const Stickers=(()=>{
  const sheet=$('sheet'),ctx=sheet.getContext('2d'),W=sheet.width,H=sheet.height;
  const empty=()=>({items:[],lines:[]});
  const storeKey='arwen-river-stickers-v1';
  const swatches=['Regenboog','Roze','Oranje','Geel','Groen','Blauw','Paars','Lila','Gum'];
  const widths=[16,36,70];
  let book,page=0,paint=false,ink=0,width=36,active='unicorn',selected=null;
  let state=empty(),drag=null,ready=false,canRead=true,scheduled=false,dirty=false;
  const undo=[],redo=[],images=new Map();
  function canvas(w,h){
    const c=document.createElement('canvas');c.width=w;c.height=h;return c;
  }
  const layer=canvas(W,H),pen=layer.getContext('2d');
  function tile(c){
    c.save();c.translate(250,229);c.rotate(-.11);
    panel(c,-187,-173,374,346,26,'#ffb342','#e7862b',8);
    panel(c,-194,-183,383,348,24,'#fff','#ffe386',6);
    rainbow(c,22,57,152,.74);
    for(let i=0;i<5;i++)panel(c,-213,i*64-142,47,19,10,'#4ab7ff','#135eaf',4);
    c.shadowColor='#44317c4d';c.shadowBlur=6;c.shadowOffsetY=6;
    sprite(c,'bobbie',20,49,245);star(c,-103,-86,91,-.33);Bubbles.orb(c,128,-98,45,0);
    c.restore();c.save();c.translate(402,283);c.rotate(.52);
    panel(c,-19,-141,38,195,18,band(c,-19,0,19,0,['#ce2162','#ff93bb','#f93179']),'#873568',4);
    panel(c,-22,27,44,55,7,band(c,-22,0,22,0,['#f99017','#fff8aa','#ff9904']),'#ad5b2a',4);
    shape(c,'M-19 80 Q-52 113 -18 148 Q-16 132 6 127 Q40 119 19 80Z',band(c,0,80,0,144,['#6854dc','#12cffa','#65f3dc']),'#214183',4);
    sparkle(c,-9,105,19,'white');c.restore();
  }

  // Cache cutouts, including the white sticker edge. Original art stays untouched.
  function image(key){
    if(images.has(key))return images.get(key);
    const raw=canvas(320,320),r=raw.getContext('2d');
    r.translate(160,160);r.scale(1.25,1.25);
    book.catalog.get(key).draw(r);
    const out=canvas(320,320),c=out.getContext('2d');
    for(let i=0;i<12;i++){
      const angle=i*TAU/12;
      c.drawImage(raw,Math.cos(angle)*6,Math.sin(angle)*6);
    }
    c.globalCompositeOperation='source-in';c.fillStyle='#fff';c.fillRect(0,0,320,320);
    c.globalCompositeOperation='source-over';c.drawImage(raw,0,0);
    // Hosted canvases allow pixel hit tests. Local file URLs can be origin-restricted.
    let mask=null;
    if(canRead){
      const small=canvas(48,48).getContext('2d');small.drawImage(out,0,0,48,48);
      try{mask=small.getImageData(0,0,48,48).data}
      catch{canRead=false;$('saveArt').hidden=true}
    }
    const asset={out,mask};images.set(key,asset);
    return asset;
  }
  function hit(x,y){
    for(let i=state.items.length-1;i>=0;i--){
      const item=state.items[i],u=(x-item.x)/item.size+.5,v=(y-item.y)/item.size+.5;
      if(u<0||u>=1||v<0||v>=1)continue;
      const {mask}=image(item.key);
      if(!mask||mask[(Math.floor(v*48)*48+Math.floor(u*48))*4+3]>16||
         Math.abs(u-.5)<.15&&Math.abs(v-.5)<.15)return item;
    }
  }
  function position(item,x,y){
    const pad=item.size*.45;
    return {...item,x:clamp(x,pad,W-pad),y:clamp(y,pad,H-pad)};
  }
  function draw(){
    ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);ctx.drawImage(layer,0,0);
    ctx.save();ctx.shadowColor='#24316754';ctx.shadowOffsetY=4;ctx.shadowBlur=8;
    for(const {key,x,y,size} of state.items)ctx.drawImage(image(key).out,x-size/2,y-size/2,size,size);
    ctx.restore();
    const box=$('selection');
    box.hidden=!selected||paint;
    if(!box.hidden){
      box.style.left=selected.x/W*100+'%';box.style.top=selected.y/H*100+'%';
      box.style.width=selected.size/W*100+'%';
    }
  }
  function requestDraw(){
    if(scheduled)return;
    scheduled=true;requestAnimationFrame(()=>{scheduled=false;draw()});
  }

  // The ink is a separate layer so rubbing out paint never removes stickers.
  // Interpolation keeps the gel highlight continuous even on a quick swipe.
  const nibs=new Map();
  function nib(color){
    if(nibs.has(color))return nibs.get(color);
    const tip=canvas(80,80),c=tip.getContext('2d');
    const g=c.createRadialGradient(31,27,1,39,39,41);
    g.addColorStop(0,'#ffffffc0');g.addColorStop(.33,'#ffffff35');
    g.addColorStop(.65,'#ffffff00');g.addColorStop(1,'#4312634f');
    oval(c,40,40,39,39,color);oval(c,40,40,39,39,g);
    nibs.set(color,tip);return tip;
  }
  function strokePoint(line,x,y,distance){
    const w=line.w;
    if(line.ink===8){
      pen.globalCompositeOperation='destination-out';oval(pen,x,y,w*.63,w*.63,'#000');
      pen.globalCompositeOperation='source-over';return;
    }
    const color=line.ink?hues[line.ink-1]:'hsl('+Math.floor((distance*.68+334)%360)+',94%,61%)';
    pen.drawImage(nib(color),x-w/2,y-w/2,w,w);
  }
  function trace(line,x,y){
    x=Math.round(clamp(x,0,W));y=Math.round(clamp(y,0,H));
    const ps=line.xy,n=ps.length,w=line.w;
    if(!n){ps.push(x,y);line.len=0;strokePoint(line,x,y,0);return}
    const x0=ps[n-2],y0=ps[n-1],len=Math.hypot(x-x0,y-y0);
    if(len<2)return;
    ps.push(x,y);
    const count=Math.ceil(len/(w*.13));
    for(let j=1;j<=count;j++)strokePoint(line,mix(x0,x,j/count),mix(y0,y,j/count),line.len+len*j/count);
    line.len+=len;
  }
  function glitter(line){
    if(line.ink===8)return;
    let left=0;
    for(let i=0;i<line.xy.length;i+=2){
      const [x,y]=[line.xy[i],line.xy[i+1]];
      if(i)left-=Math.hypot(x-line.xy[i-2],y-line.xy[i-1]);
      if(left>0)continue;
      const r=line.w*.32+3;
      sparkle(pen,x,y,r,'#fffcea');
      oval(pen,x-r*.8,y+r*.49,r*.14,r*.14,'white');
      left=26+line.w*.97;
    }
  }
  function rebuild(){
    pen.clearRect(0,0,W,H);
    for(const line of state.lines){
      const copy={ink:line.ink,w:line.w,xy:[]};
      for(let i=0;i<line.xy.length;i+=2)trace(copy,line.xy[i],line.xy[i+1]);
      glitter(copy);
    }
  }
  function save(){
    try{localStorage.setItem(storeKey,JSON.stringify(state));dirty=false}
    catch{dirty=true}
  }
  function restore(){
    try{
      const data=JSON.parse(localStorage.getItem(storeKey));
      if(!Array.isArray(data?.items)||!Array.isArray(data.lines))return;
      state={
        items:data.items.filter(p=>p&&book.catalog.has(p.key)&&[p.x,p.y,p.size].every(Number.isFinite)&&p.size>=115&&p.size<=670),
        lines:data.lines.filter(l=>l&&widths.includes(l.w)&&swatches[l.ink]&&Array.isArray(l.xy)&&l.xy.length%2===0&&l.xy.every(Number.isFinite))
      };
      rebuild();
    }catch{state=empty()}
  }
  function sync(){
    $('undoArt').disabled=!undo.length;$('redoArt').disabled=!redo.length;
    $('removeArt').disabled=!selected||paint;
    $('smaller').disabled=!selected||paint||selected.size<=115;
    $('bigger').disabled=!selected||paint||selected.size>=670;
    $('newArt').disabled=$('saveArt').disabled=!(state.lines.length||state.items.length);
    $('artHint').textContent=dirty?'De tekening blijft alleen hier open.':
      paint?(ink===8?'Veeg met de gum over de verf.':'Teken met glitterverf op het witte vel!'):
      selected?'Sleep je sticker of tik op de prullenbak.':'Kies een sticker en tik op het vel.';
    draw();
  }
  function commit(next,previous=state){
    undo.push(previous);if(undo.length>50)undo.shift();
    redo.length=0;state=next;save();sync();
  }
  function history(from,to){
    if(!from.length||drag)return;
    const prev=state;to.push(prev);state=from.pop();selected=null;
    if(prev.lines!==state.lines)rebuild();
    save();sync();
  }
  function paste(key,x,y){
    selected=position({key,size:['cover','stars','garden','logo'].includes(key)?495:295},x,y);
    commit({...state,items:[...state.items,selected]});Sound.fx('paste');
  }
  function move(item){
    const items=state.items.filter(s=>s!==selected);selected=item;
    commit({...state,items:[...items,item]});
  }
  function resize(delta){
    if(!selected||drag)return;
    move(position({...selected,size:clamp(selected.size+delta,115,670)},selected.x,selected.y));
  }
  function remove(){
    if(!selected||drag)return;
    const items=state.items.filter(s=>s!==selected);selected=null;
    commit({...state,items});Sound.fx('peel');
  }
  function local(e){
    const rect=sheet.getBoundingClientRect();
    const x=(e.clientX-rect.left)*W/rect.width,y=(e.clientY-rect.top)*H/rect.height;
    return {x,y,inside:x>=0&&x<=W&&y>=0&&y<=H};
  }
  function begin(e){
    if(drag||e.button!==0||!e.isPrimary)return;
    const button=e.target.closest('[data-stamp]');
    if(!button&&e.target!==sheet)return;
    e.preventDefault();Sound.init();
    const {x,y}=local(e);
    drag={id:e.pointerId,from:state,old:selected,startX:e.clientX,startY:e.clientY};
    if(button){
      drag.kind='pick';drag.key=button.dataset.stamp;
      const ghost=$('dragStamp').getContext('2d');
      ghost.clearRect(0,0,240,240);ghost.drawImage(image(drag.key).out,0,0,240,240);
    }else if(paint){
      drag.kind='paint';drag.line={ink,w:width,xy:[]};
      trace(drag.line,x,y);Sound.fx('paint',ink);requestDraw();
    }else{
      const item=hit(x,y);
      if(item){
        drag.kind='move';drag.picked=item;selected=item;drag.dx=x-item.x;drag.dy=y-item.y;
        drag.base=state.items.filter(s=>s!==selected);
        state={...state,items:[...drag.base,item]};sync();
      }else drag.kind='stamp';
    }
    $('studio').setPointerCapture(e.pointerId);
  }
  function motion(e){
    if(!drag||drag.id!==e.pointerId)return;
    const {x,y}=local(e);
    if(drag.kind==='pick'){
      const ghost=$('dragStamp');
      if(Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)>6)ghost.hidden=false;
      ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px';
    }else if(drag.kind==='paint'){
      trace(drag.line,x,y);requestDraw();
    }else if(drag.kind==='move'){
      selected=position(selected,x-drag.dx,y-drag.dy);
      state={...state,items:[...drag.base,selected]};requestDraw();
    }
  }
  function finish(e){
    if(!drag||drag.id!==e.pointerId)return;
    motion(e);
    const d=drag;drag=null;$('dragStamp').hidden=true;
    const {x,y,inside}=local(e);
    if(d.kind==='pick'){
      choose(d.key);if(inside)paste(active,x,y);else Sound.fx('tap');
    }else if(d.kind==='paint'){
      glitter(d.line);commit({...state,lines:[...state.lines,d.line]});
    }else if(d.kind==='stamp'){
      if(inside)paste(active,x,y);
    }else{
      const trash=$('removeArt').getBoundingClientRect();
      if(e.clientX>=trash.left&&e.clientX<=trash.right&&e.clientY>=trash.top&&e.clientY<=trash.bottom){
        selected=null;commit({...state,items:d.base},d.from);Sound.fx('peel');
      }else if(d.from.items.at(-1)!==d.picked||d.picked.x!==selected.x||d.picked.y!==selected.y){
        commit(state,d.from);
      }else sync();
    }
  }
  function cancel(e){
    if(!drag||e?.pointerId!==undefined&&e.pointerId!==drag.id)return;
    state=drag.from;selected=drag.old;if(drag.kind==='paint')rebuild();
    drag=null;$('dragStamp').hidden=true;sync();
  }

  function pressed(el,value){el.setAttribute('aria-pressed',String(value))}
  function choose(key){
    selected=null;active=key;
    for(const el of $('stamps').children)pressed(el,el.dataset.stamp===key);
    sync();
  }
  function showPage(index){
    page=(index+book.pages.length)%book.pages.length;
    const group=book.pages[page];
    $('sheetsList').hidden=true;$('stamps').hidden=false;
    $('albumTitle').textContent=group.title+' ▾';
    $('stamps').replaceChildren();
    for(const key of group.keys){
      const label=book.catalog.get(key).label;
      const b=document.createElement('button');b.dataset.stamp=key;b.title=label;b.setAttribute('aria-label',label);
      const thumb=canvas(180,180);thumb.getContext('2d').drawImage(image(key).out,0,0,180,180);
      b.append(thumb);b.onclick=e=>{if(!e.detail)choose(key)};
      $('stamps').append(b);
    }
    choose(group.keys.includes(active)?active:group.keys[0]);
  }
  function setMode(value){
    paint=value;selected=null;pressed($('brushTab'),paint);pressed($('stampTab'),!paint);
    $('paintBox').hidden=!paint;$('stickerBox').hidden=paint;
    sheet.classList.toggle('paint',paint);sync();
  }
  function palette(){
    swatches.forEach((name,i)=>{
      const b=document.createElement('button');b.title=name;b.setAttribute('aria-label',name);
      b.style.setProperty('--ink',hues[i-1]||'#fff');
      if(i===8)b.innerHTML='<svg><use href="#rubber"/></svg>';
      b.onclick=()=>{ink=i;for(const el of $('inks').children)pressed(el,el===b);sync()};
      pressed(b,i===ink);$('inks').append(b);
    });
    widths.forEach((w,i)=>{
      const b=document.createElement('button');b.setAttribute('aria-label',['Dunne kwast','Gewone kwast','Dikke kwast'][i]);
      b.style.setProperty('--dot',(21+i*20)+'%');
      b.onclick=()=>{width=w;for(const el of $('widths').children)pressed(el,el===b)};
      pressed(b,w===width);$('widths').append(b);
    });
  }
  function download(){
    draw();
    sheet.toBlob(blob=>{
      if(!blob)return;
      const link=document.createElement('a');link.download='Mijn-stickers.png';link.href=URL.createObjectURL(blob);
      link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
    });
  }
  function open(){
    if(!ready){
      book=makeAlbum();ready=true;palette();restore();
      book.pages.forEach(({title},i)=>{
        const b=document.createElement('button');b.textContent=title;b.onclick=()=>showPage(i);$('sheetsList').append(b);
      });
      $('albumTitle').onclick=()=>{
        $('sheetsList').hidden=!$('sheetsList').hidden;$('stamps').hidden=!$('sheetsList').hidden;
        $('albumTitle').textContent=$('sheetsList').hidden?book.pages[page].title+' ▾':'Kies een vel ▴';
      };
      $('prevSet').onclick=()=>showPage(page-1);$('nextSet').onclick=()=>showPage(page+1);
      $('stampTab').onclick=()=>setMode(false);$('brushTab').onclick=()=>setMode(true);
      $('undoArt').onclick=()=>history(undo,redo);$('redoArt').onclick=()=>history(redo,undo);
      $('bigger').onclick=()=>resize(55);$('smaller').onclick=()=>resize(-55);
      $('removeArt').onclick=remove;$('saveArt').onclick=download;
      $('newArt').onclick=()=>{if(drag)return;selected=null;pen.clearRect(0,0,W,H);commit(empty())};
      const root=$('studio');
      // Keep another finger from switching tools or pages mid-drag.
      root.addEventListener('click',e=>{
        if(drag){e.preventDefault();e.stopPropagation()}
      },true);
      root.addEventListener('pointerdown',begin);root.addEventListener('pointermove',motion);
      root.addEventListener('pointerup',finish);root.addEventListener('pointercancel',cancel);
      root.addEventListener('lostpointercapture',cancel);window.addEventListener('blur',cancel);
    }
    showPage(page);setMode(false);
  }
  function keydown(e){
    if(drag)return;
    const cmd=e.ctrlKey||e.metaKey,code=e.code;
    if(cmd&&code==='KeyZ')e.shiftKey?history(redo,undo):history(undo,redo);
    else if(cmd&&code==='KeyY')history(redo,undo);
    else if(cmd)return;
    else if(code==='Delete'||code==='Backspace')remove();
    else if(code==='KeyM')$('music').click();
    else if(selected&&code.startsWith('Arrow')){
      const step=e.shiftKey?36:12;
      move(position(selected,selected.x+step*((code==='ArrowRight')-(code==='ArrowLeft')),
        selected.y+step*((code==='ArrowDown')-(code==='ArrowUp'))));
    }else if(!paint&&e.target===sheet&&(code==='Space'||code==='Enter'))paste(active,W/2,H/2);
    else return;
    e.preventDefault();
  }
  return {open,leave:()=>cancel(),tile,keydown};
})();
