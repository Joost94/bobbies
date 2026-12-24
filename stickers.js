'use strict';
const Stickers=(()=>{
  const sheet=$('sheet'),ctx=sheet.getContext('2d'),W=sheet.width,H=sheet.height;
  const empty=()=>({items:[],lines:[]});
  const storeKey='arwen-river-stickers-v1';
  const swatches=['Regenboog','Roze','Oranje','Geel','Groen','Blauw','Paars','Lila','Gum'];
  const widths=[16,36,70];
  let book,page=0,paint=false,ink=0,width=36,active='unicorn',selected=null;
  let state=empty(),drag=null,ready=false,canRead=true,scheduled=false,dirty=false,corner=0;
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
    c.restore();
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
  const angle=turn=>turn*TAU/360;
  function rotated(x,y,turn){
    const c=Math.cos(angle(turn)),s=Math.sin(angle(turn));
    return [x*c-y*s,x*s+y*c];
  }
  function hit(x,y){
    for(let i=state.items.length-1;i>=0;i--){
      const item=state.items[i];
      const [u,v]=rotated(x-item.x,y-item.y,-item.turn).map(n=>n/item.size+.5);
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
    for(const {key,x,y,size,turn} of state.items){
      ctx.save();ctx.translate(x,y);ctx.rotate(angle(turn));
      ctx.drawImage(image(key).out,-size/2,-size/2,size,size);ctx.restore();
    }
    ctx.restore();
    const box=$('selection');
    box.hidden=!selected||paint;
    if(!box.hidden){
      box.style.left=selected.x/W*100+'%';box.style.top=selected.y/H*100+'%';
      box.style.width=selected.size/W*100+'%';box.style.rotate=selected.turn+'deg';
      placeKnob();
    }
  }
  // The turning knob starts at the top right. Near the edge of the paper it hops to
  // another corner, but it never lets go of the finger that is turning it.
  function placeKnob(){
    const corners=[[1,-1],[1,1],[-1,1],[-1,-1]],{x,y,size,turn}=selected;
    const onPaper=([u,v])=>{
      const [dx,dy]=rotated(u*size*.55,v*size*.55,turn);
      return x+dx>25&&x+dx<W-25&&y+dy>25&&y+dy<H-25;
    };
    if(drag?.kind!=='turn'&&!onPaper(corners[corner]))corner=Math.max(0,corners.findIndex(onPaper));
    const [u,v]=corners[corner],knob=$('turner');
    knob.style.left=u>0?'calc(100% + .24em)':'-.24em';
    knob.style.top=v>0?'calc(100% + .24em)':'-.24em';
  }
  function requestDraw(){
    if(scheduled)return;
    scheduled=true;requestAnimationFrame(()=>{scheduled=false;draw()});
  }

  // The paint is a separate layer so rubbing it out never removes stickers.
  // A soft round brush, as in a photo editor. One dab is see-through and fades to
  // nothing at its edge. Evenly spaced dabs add up to a stroke with a solid heart
  // and a soft outside, equally wide for a slow and a quick hand.
  const tips=new Map(),spacing=.16;
  function tip(color,flow){
    const name=color+flow;
    if(tips.has(name))return tips.get(name);
    const dab=canvas(128,128),c=dab.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64);
    // The eraser has a wider heart, so it wipes a stroke in one go.
    const alpha=r=>1-Math.exp(-flow*Math.exp(-(color==='gum'?(r/.72)**4:(r/.4)**2)));
    for(let i=0;i<=24;i++)g.addColorStop(i/24,'rgba(0,0,0,'+(alpha(i/24)-alpha(1))+')');
    c.fillStyle=g;c.fillRect(0,0,128,128);
    if(color!=='gum'){c.globalCompositeOperation='source-in';c.fillStyle=color;c.fillRect(0,0,128,128)}
    tips.set(name,dab);return dab;
  }
  // Follow a stroke as it grows. Curves run through the middle of each pair of points,
  // which turns the corners of a fast swipe into a flowing line.
  function stroke(line){
    const {ink,w,xy}=line,gap=w*spacing;
    let x0,y0,far=0,next=gap;
    function dab(x,y,flow=1.2){
      const color=ink===8?'gum':ink?hues[ink-1]:'hsl('+Math.floor((far*.68+334)%360/5)*5+',94%,61%)';
      if(ink===8)pen.globalCompositeOperation='destination-out';
      pen.drawImage(tip(color,flow),x-w,y-w,w*2,w*2);
      pen.globalCompositeOperation='source-over';
    }
    function curve(cx,cy,x,y){
      const parts=Math.ceil((Math.hypot(cx-x0,cy-y0)+Math.hypot(x-cx,y-cy))/3)||1;
      let ax=x0,ay=y0;
      for(let i=1;i<=parts;i++){
        const f=i/parts,bx=mix(mix(x0,cx,f),mix(cx,x,f),f),by=mix(mix(y0,cy,f),mix(cy,y,f),f);
        const len=Math.hypot(bx-ax,by-ay);
        for(;next<=len;next+=gap){
          far+=gap;dab(mix(ax,bx,next/len),mix(ay,by,next/len));
        }
        next-=len;ax=bx;ay=by;
      }
      x0=x;y0=y;
    }
    return {
      to(x,y){
        // Just outside the paper still counts, so a stroke can run off the edge.
        x=Math.round(clamp(x,-150,W+150));y=Math.round(clamp(y,-150,H+150));
        const n=xy.length,px=xy[n-2],py=xy[n-1];
        if(n&&Math.hypot(x-px,y-py)<4)return;
        xy.push(x,y);
        if(!n){x0=x;y0=y;dab(x,y,2.7)}
        else curve(px,py,(px+x)/2,(py+y)/2);
      },
      // A richer dab at both ends makes them as full as the middle. In a rainbow it
      // would hide the last colors, so that one ends lightly.
      end(){const [x,y]=xy.slice(-2);curve(x,y,x,y);dab(x,y,ink?2.7:1.2)}
    };
  }
  function rebuild(){
    pen.clearRect(0,0,W,H);
    for(const {ink,w,xy} of state.lines){
      const copy=stroke({ink,w,xy:[]});
      for(let i=0;i<xy.length;i+=2)copy.to(xy[i],xy[i+1]);
      copy.end();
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
        items:data.items.filter(p=>p&&book.catalog.has(p.key)&&[p.x,p.y,p.size].every(Number.isFinite)&&p.size>=115&&p.size<=670)
          .map(p=>({...p,turn:tidy(Number(p.turn)||0)})),
        lines:data.lines.filter(l=>l&&widths.includes(l.w)&&swatches[l.ink]&&Array.isArray(l.xy)&&l.xy.length%2===0&&l.xy.every(Number.isFinite))
      };
      rebuild();
    }catch{state=empty()}
  }
  function sync(){
    $('undoArt').disabled=!undo.length;$('redoArt').disabled=!redo.length;
    $('removeArt').disabled=$('turnArt').disabled=!selected||paint;
    $('smaller').disabled=!selected||paint||selected.size<=115;
    $('bigger').disabled=!selected||paint||selected.size>=670;
    $('newArt').disabled=$('saveArt').disabled=!(state.lines.length||state.items.length);
    $('artHint').textContent=dirty?'De tekening blijft alleen hier open.':
      paint?(ink===8?'Veeg met de gum over de verf.':'Teken op het witte vel!'):
      selected?'Sleep je sticker of draai aan het knopje.':'Kies een sticker en tik op het vel.';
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
    selected=position({key,size:['cover','stars','garden','logo'].includes(key)?495:295,turn:0},x,y);corner=0;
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
  // Whole degrees, with a little pull towards upright and the quarter turns.
  function tidy(turn){
    const quarter=Math.round(turn/90)*90;
    return (Math.round(Math.abs(turn-quarter)<4?quarter:turn)%360+360)%360;
  }
  function turnBy(step){
    if(selected&&!drag)move({...selected,turn:tidy(selected.turn+step)});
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
  // Show a sticker while a finger moves, turns or resizes it. Letting go saves it.
  function adjust(item){
    selected=item;state={...state,items:[...drag.base,item]};requestDraw();
  }
  function grab(item){
    if(item!==selected)corner=0;
    drag.start=item;drag.base=state.items.filter(s=>s!==item);adjust(item);
  }
  // Where two fingers are, how far apart, and at which angle.
  function grip(){
    const [p,q]=drag.fingers.values();
    return {x:(p.x+q.x)/2,y:(p.y+q.y)/2,len:Math.max(30,Math.hypot(q.x-p.x,q.y-p.y)),turn:Math.atan2(q.y-p.y,q.x-p.x)*360/TAU};
  }
  function secondFinger(e){
    if(e.pointerType!=='touch'||e.target!==sheet||!['move','stamp'].includes(drag.kind))return;
    const [p]=drag.fingers.values(),q=local(e);
    const held=drag.kind==='move'?selected:hit((p.x+q.x)/2,(p.y+q.y)/2);
    if(!held&&!drag.old)return;
    e.preventDefault();drag.fingers.set(e.pointerId,q);drag.kind='twist';
    grab(held||drag.old);drag.grip=grip();
    // A sticker turns around the fingers that hold it, or else around its own middle.
    drag.hub=held?drag.grip:drag.start;sync();
    $('studio').setPointerCapture(e.pointerId);
  }
  // Keep turning for as long as the button is held.
  function spin(now){
    if(drag?.kind!=='spin')return;
    const held=now-drag.time-380;
    if(held>0)adjust({...selected,turn:tidy(drag.start.turn+15+held*.14)});
    requestAnimationFrame(spin);
  }
  function begin(e){
    if(drag)return secondFinger(e);
    if(e.button!==0||!e.isPrimary)return;
    const button=e.target.closest('[data-stamp]'),knob=e.target.closest('#turner'),turner=e.target.closest('#turnArt:enabled');
    if(!button&&!knob&&!turner&&e.target!==sheet)return;
    e.preventDefault();Sound.init();
    const {x,y}=local(e);
    drag={fingers:new Map([[e.pointerId,{x,y}]]),from:state,old:selected,startX:e.clientX,startY:e.clientY};
    if(knob){
      drag.kind='turn';grab(selected);
      drag.offset=selected.turn-Math.atan2(y-selected.y,x-selected.x)*360/TAU;knob.classList.add('down');
    }else if(turner){
      drag.kind='spin';grab(selected);drag.time=performance.now();Sound.fx('tap');
      adjust({...selected,turn:tidy(selected.turn+15)});requestAnimationFrame(spin);
    }else if(button){
      drag.kind='pick';drag.key=button.dataset.stamp;
      const ghost=$('dragStamp').getContext('2d');
      ghost.clearRect(0,0,240,240);ghost.drawImage(image(drag.key).out,0,0,240,240);
    }else if(paint){
      drag.kind='paint';drag.line={ink,w:width,xy:[]};drag.stroke=stroke(drag.line);
      drag.stroke.to(x,y);Sound.fx('paint',ink);requestDraw();
    }else{
      const item=hit(x,y);
      if(item){
        drag.kind='move';drag.dx=x-item.x;drag.dy=y-item.y;grab(item);sync();
      }else drag.kind='stamp';
    }
    $('studio').setPointerCapture(e.pointerId);
  }
  function motion(e){
    if(!drag?.fingers.has(e.pointerId))return;
    const {x,y}=local(e);
    drag.fingers.set(e.pointerId,{x,y});
    if(drag.kind==='pick'){
      const ghost=$('dragStamp');
      if(Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)>6)ghost.hidden=false;
      ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px';
    }else if(drag.kind==='paint'){
      // Between two frames a quick hand leaves more points than one event tells.
      const steps=e.getCoalescedEvents?.()||[];
      for(const p of steps.length?steps.map(local):[{x,y}])drag.stroke.to(p.x,p.y);
      requestDraw();
    }else if(drag.kind==='move'){
      adjust(position(selected,x-drag.dx,y-drag.dy));
    }else if(drag.kind==='turn'){
      adjust({...selected,turn:tidy(drag.offset+Math.atan2(y-selected.y,x-selected.x)*360/TAU)});
    }else if(drag.kind==='twist'){
      const {start,hub,grip:was}=drag,now=grip(),turn=now.turn-was.turn;
      const size=clamp(start.size*now.len/was.len,115,670),zoom=size/start.size;
      const [dx,dy]=rotated((start.x-hub.x)*zoom,(start.y-hub.y)*zoom,turn);
      adjust(position({...start,size,turn:tidy(start.turn+turn)},hub.x+now.x-was.x+dx,hub.y+now.y-was.y+dy));
    }
  }
  function finish(e){
    if(!drag?.fingers.has(e.pointerId))return;
    motion(e);
    if(drag.kind==='twist'){
      // The finger that stays down keeps hold of the sticker.
      drag.fingers.delete(e.pointerId);
      const [p]=drag.fingers.values();
      drag.kind='move';drag.dx=p.x-selected.x;drag.dy=p.y-selected.y;return;
    }
    const d=drag;drag=null;$('dragStamp').hidden=true;$('turner').classList.remove('down');
    const {x,y,inside}=local(e);
    if(d.kind==='pick'){
      choose(d.key);if(inside)paste(active,x,y);else Sound.fx('tap');
    }else if(d.kind==='paint'){
      d.stroke.end();commit({...state,lines:[...state.lines,d.line]});
    }else if(d.kind==='stamp'){
      if(inside)paste(active,x,y);
    }else{
      const trash=$('removeArt').getBoundingClientRect();
      if(d.kind==='move'&&e.clientX>=trash.left&&e.clientX<=trash.right&&e.clientY>=trash.top&&e.clientY<=trash.bottom){
        selected=null;commit({...state,items:d.base},d.from);Sound.fx('peel');
      }else if(d.from.items.at(-1)!==d.start||['x','y','size','turn'].some(k=>d.start[k]!==selected[k])){
        commit(state,d.from);
      }else sync();
    }
  }
  function cancel(e){
    if(!drag||e?.pointerId!==undefined&&!drag.fingers.has(e.pointerId))return;
    state=drag.from;selected=drag.old;if(drag.kind==='paint')rebuild();
    drag=null;$('dragStamp').hidden=true;$('turner').classList.remove('down');sync();
  }

  function pressed(el,value){el.setAttribute('aria-pressed',String(value))}
  function choose(key){
    selected=null;active=key;
    for(const el of $('stamps').children)pressed(el,el.dataset.stamp===key);
    sync();
  }
  // The title above the stickers. A long one gets smaller letters, so that it stays on one line.
  function entitle(text){const t=$('albumTitle');t.textContent=text;t.classList.toggle('long',text.length>17)}
  function showPage(index){
    page=(index+book.pages.length)%book.pages.length;
    const group=book.pages[page];
    $('sheetsList').hidden=true;$('stamps').hidden=false;
    entitle(group.title+' ▾');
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
    sheet.classList.toggle('paint',paint);ring();sync();
  }
  // Like in a paint program, the mouse shows a ring as wide as the brush.
  function ring(){
    const d=clamp(Math.round(width*(ink===8?1.7:1.15)*sheet.clientWidth/W),7,124),r=d/2,m=r+2;
    const circle=(color,w)=>"<circle cx='"+m+"' cy='"+m+"' r='"+r+"' fill='none' stroke='"+color+"' stroke-width='"+w+"'/>";
    const svg="<svg xmlns='http://www.w3.org/2000/svg' width='"+m*2+"' height='"+m*2+"'>"+circle('white',3.4)+circle('#13467c',1.4)+'</svg>';
    sheet.style.cursor=paint?'url("data:image/svg+xml,'+encodeURIComponent(svg)+'") '+m+' '+m+',crosshair':'';
  }
  function palette(){
    swatches.forEach((name,i)=>{
      const b=document.createElement('button');b.title=name;b.setAttribute('aria-label',name);
      b.style.setProperty('--ink',hues[i-1]||'#fff');
      if(i===8)b.innerHTML='<svg><use href="#rubber"/></svg>';
      b.onclick=()=>{ink=i;for(const el of $('inks').children)pressed(el,el===b);ring();sync()};
      pressed(b,i===ink);$('inks').append(b);
    });
    widths.forEach((w,i)=>{
      const b=document.createElement('button');b.setAttribute('aria-label',['Dunne kwast','Gewone kwast','Dikke kwast'][i]);
      b.style.setProperty('--dot',(32+i*27)+'%');
      b.onclick=()=>{width=w;for(const el of $('widths').children)pressed(el,el===b);ring()};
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
        entitle($('sheetsList').hidden?book.pages[page].title+' ▾':'Kies een vel ▴');
      };
      $('prevSet').onclick=()=>showPage(page-1);$('nextSet').onclick=()=>showPage(page+1);
      $('stampTab').onclick=()=>setMode(false);$('brushTab').onclick=()=>setMode(true);
      $('undoArt').onclick=()=>history(undo,redo);$('redoArt').onclick=()=>history(redo,undo);
      $('bigger').onclick=()=>resize(55);$('smaller').onclick=()=>resize(-55);
      // A finger or mouse turns through `begin`. This click comes from the keyboard.
      $('turnArt').onclick=e=>{if(!e.detail)turnBy(15)};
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
      window.addEventListener('resize',ring);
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
    else if(code==='KeyM')silence();
    else if(code==='KeyR')turnBy(e.shiftKey?-15:15);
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
