'use strict';
let screenName='cover',ready=false,lastFrame=0,remainder=0;
const held=new Set(), pointers=new Map();
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const backTo={studio:'games',dressup:'games',games:'cover',heroes:'games',guide:'heroes',tracks:'guide',towns:'guide',lands:'guide',stunts:'guide',heights:'guide',run:'rest',rest:'resume',end:'heroes'};
const isField=s=>['run','rest','end'].includes(s);
// Saved scores use a game's number, so it never changes. Numbers 4 and 5 belonged
// to games that were removed. Assign a new game to the next free number, from 6 on.
const titles=['Ballonvliegen','Bellenpret','Red de eenhoorn','Ruimtereis'];
const games=[
  {start:startRun,resize:resizeGame,draw,update:(dt,inputs)=>step(dt,inputs[0].axis),
   result:()=>({points:run.meters+5*run.stars,detail:run.meters.toLocaleString('nl-NL')+' m',stars:run.stars})},
  Bubbles,Rescue,Space
];
titles[6]='Katapult schieten';games[6]=Sling;
titles[7]='Autoracen';games[7]=Circuit;
titles[8]='Graven';games[8]=Dig;
titles[11]='Bouwen';games[11]=Blocks;
titles[10]='Politie en boefje';games[10]=City;
titles[12]='Leren';games[12]=Learn;
titles[13]='Glijbaan';games[13]=SlideGame;
titles[14]='Fietsen';games[14]=Bike;
let mode=0,playerCount=1,boardFrom='games',second=1,pickingSecond=false;
const taps=new Set();
function choice(){
  $('team').hidden=mode!==1;
  $('who').textContent=playerCount===2?(pickingSecond?'Kies speler 2':'Kies speler 1'):mode===0?'Wie springt er mee?':mode===8?'Wie gaat er met Bobbie mee?':mode===11?'Wie gaat er bouwen?':mode===10?'Wie helpt de stad?':mode===12?'Wie gaat er op ontdekking?':mode===13?'Wie durft er mee?':mode===14?'Wie gaat er rijden?':'Wie speelt er mee?';
  for(const b of document.querySelectorAll('[data-players]'))b.setAttribute('aria-pressed',String(+b.dataset.players===playerCount));
  document.querySelectorAll('[data-hero]').forEach((el,i)=>{
    const taken=pickingSecond&&chosen===i;
    el.disabled=taken;el.querySelector('.caption').textContent=taken?roles[i]+' · 1':roles[i];
    const c=el.querySelector('canvas').getContext('2d');c.clearRect(0,0,480,604);
    for(const [x,y] of [[64,180],[386,358],[133,93],[87,442],[387,207]])sparkle(c,x,y,26,'#fffcdd');
    sprite(c,'cloud',240,548,455);
    choiceArt(c,i);
  });
}
function demo(t){
  if(mode===0)return previews(t);
  const c=$('demo').getContext('2d');c.clearRect(0,0,400,540);games[mode].preview(c,t);
}
function guide(){
  const touch=navigator.maxTouchPoints>0;
  $('keys').hidden=!!mode;
  let what,how,tip;
  if(mode===0){
    what=roles[chosen]+' springt vanzelf.';
    how=touch?'Tik op de pijltjes om te sturen.':'Stuur met de pijltjestoetsen.';
    tip='Pak de sterren! Vanaf de maan kost een val één hartje.';
  }else if(mode===1){
    what='Schiet de bellen stuk. Pas op voor de kleintjes!';
    how=touch?'Loop met de pijltjes. Houd de ster vast om te schieten.':playerCount===2?
      '1  ·  A en D + W of spatie\n2  ·  ← en → + ↑ of Enter':'Loop met ← en →. Houd de spatiebalk vast om te schieten.';
    tip='Eén straal tegelijk! Pak de regenboog voor een schild, trage bellen of twee stralen.';
  }else if(mode===2){
    what='Volg de sterren en red de eenhoorn!';
    how=touch?'Loop met de pijltjes. Houd de roze knop vast om door te springen.':'Loop met ← en →. Houd de spatiebalk vast om door te springen.';
    tip='Spring op de paarse wolkjes. Vlaggen zijn startpunten. De gele pijlen geven je een supersprong!';
  }else{
    [what,how,tip]=games[mode].guide(touch);
  }
  $('auto').textContent=what;$('steer').textContent=how;$('lesson').textContent=tip;demo(0);
}
// The menu shows eight tiles at a time. A new tile in index.html is enough: the next pages make themselves.
// The pages stand side by side. The nearest games of the pages beside it already show at the edges, faded.
const shelf={size:8,page:0,pages:[],turned:0,wait:0,fresh:false};
function turnPage(to){
  shelf.page=clamp(to,0,shelf.pages.length-1);
  shelf.pages.forEach((page,i)=>{
    page.inert=i!==shelf.page;page.classList.toggle('next',i===shelf.page+1);page.classList.toggle('prev',i===shelf.page-1);page.style.setProperty('--at',i-shelf.page);
  });
  [...$('dots').children].forEach((dot,i)=>dot.classList.toggle('on',i===shelf.page));
  $('peekBack').hidden=$('prevGames').disabled=!shelf.page;$('peek').hidden=$('nextGames').disabled=shelf.page===shelf.pages.length-1;
  clearTimeout(shelf.wait);shelf.wait=0;shelf.fresh=false;
}
// At the right edge those games stand under each other, one at the end of each row. This is how far that is from
// their own place on the page, counted in tiles, with four in a row (wide) and with two (tall).
// The left edge needs none of this: a page before this one is always full, so its last column stands there already.
function stack(tile,i,{length}){
  for(const [shape,cols] of [['wide',4],['tall',2]]){
    const row=Math.floor(i/cols),column=i%cols+(cols-Math.min(cols,length-row*cols))/2,above=(shelf.size/cols-Math.ceil(length/cols))/2;
    tile.style.setProperty(`--${shape}-x`,-column);tile.style.setProperty(`--${shape}-y`,i-row-above);
  }
}
function makePages(){
  const box=document.querySelector('#games .tiles'),tiles=[...box.querySelectorAll('.game')];
  shelf.pages=Array.from({length:Math.ceil(tiles.length/shelf.size)},(_,i)=>{
    const page=document.createElement('div');page.className='page';page.append(...tiles.slice(i*shelf.size,(i+1)*shelf.size));
    [...page.children].forEach(stack);return page;
  });
  const edges=[['peekBack','prevGames',-1],['peek','nextGames',1]].map(([id,arrow,step])=>{
    const edge=document.createElement('div');edge.id=id;return {edge,arrow,step};
  });
  box.replaceChildren(...shelf.pages,...edges.map(({edge})=>edge));
  $('dots').replaceChildren(...shelf.pages.map(()=>document.createElement('i')));
  $('pager').hidden=shelf.pages.length<2;$('games').classList.toggle('paged',shelf.pages.length>1);turnPage(0);
  $('prevGames').addEventListener('click',()=>turnPage(shelf.page-1));
  $('nextGames').addEventListener('click',()=>turnPage(shelf.page+1));
  // A sideways swipe turns the page too. The tile under the finger must not start then.
  let from=null;const menu=$('games');
  menu.addEventListener('pointerdown',e=>{from=e.isPrimary?[e.clientX,e.clientY]:null});
  menu.addEventListener('pointerup',e=>{
    if(!from||!e.isPrimary)return;
    const dx=e.clientX-from[0],dy=e.clientY-from[1];from=null;
    if(shelf.pages.length>1&&Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5){shelf.turned=performance.now();turnPage(shelf.page-Math.sign(dx))}
  });
  // Nor may a tile that is still gliding to its place, when the next click comes too soon.
  menu.addEventListener('click',e=>{
    const since=performance.now()-shelf.turned;
    if(shelf.turned&&(since<350||since<500&&e.target.closest('.tiles'))){e.preventDefault();e.stopPropagation()}
  },true);
  // The games at both edges turn the page as well, by a click or when the mouse rests on them for a moment.
  // The mouse has to come from elsewhere first, so one visit turns one page and a mouse that passes by turns none.
  const leave=()=>{clearTimeout(shelf.wait);shelf.wait=0;shelf.fresh=true};
  menu.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch')return;
    const at=edges.find(({edge})=>edge===e.target);
    if(!at||e.buttons)leave();
    else if(shelf.fresh&&!shelf.wait)shelf.wait=setTimeout(()=>{
      if(screenName==='games'){turnPage(shelf.page+at.step);shelf.turned=performance.now()}
    },180);
  });
  for(const {edge,arrow} of edges){
    edge.addEventListener('pointerleave',leave);
    edge.addEventListener('click',()=>{
      if(performance.now()-shelf.turned>700){$(arrow).click();shelf.turned=performance.now()}
    });
  }
}
makePages();
const toggleIcon=(id,icon,label)=>{
  const button=$(id);button.querySelector('use').setAttribute('href','#'+icon);
  button.title=label;button.setAttribute('aria-label',label);
};
function audioIcon(){
  for(const [id,name,icon,crossed] of [['music','Muziek','note','noteOff'],['effects','Geluidjes','sound','mute']]){
    const on=Sound.isOn(id);toggleIcon(id,on?icon:crossed,name+(on?' uit':' aan'));$(id).classList.toggle('off',!on);
  }
}
// The M key: everything quiet, or back to how it was.
function silence(){Sound.toggle();audioIcon()}
function release(){
  held.clear();pointers.clear();taps.clear();
  document.querySelectorAll('.down').forEach(el=>el.classList.remove('down'));
}
function go(name){
  if(!ready)return;
  if(name==='back')return back();
  const previous=screenName;
  if(name==='ranking')boardFrom=previous;
  const resume=name==='resume';
  if(resume)name='run';
  // Racing starts with a choice of course, building with a choice of island.
  if(name==='run'&&previous==='guide'&&games[mode].list)name=games[mode].lobby||'tracks';
  if(screenName===name)return;
  release();
  if(document.activeElement instanceof HTMLElement)document.activeElement.blur();
  $(screenName).hidden=true;$(name).hidden=false;
  screenName=name;$('app').dataset.screen=name;
  $('world').hidden=!isField(name)||mode===7||mode===10;
  $('circuit').hidden=$('race').hidden=!isField(name)||mode!==7;
  $('city').hidden=$('town').hidden=!isField(name)||mode!==10;
  $('magic').hidden=isField(name)||['studio','dressup'].includes(name);
  $('hold').hidden=name!=='run';
  $('redo').hidden=name!=='run'||mode!==7;
  $('return').hidden=!['heroes','games','guide','tracks','ranking','studio','dressup','towns','lands','heights','stunts'].includes(name);
  if(previous==='studio')Stickers.leave();
  if(name==='studio')Stickers.open();
  if(previous==='dressup')Dressup.leave();
  if(name==='dressup')Dressup.open();
  if(name!=='run')Sound.motor(0);
  Sound.quiet(name==='rest'||name==='end'||name==='ranking');
  if(name==='ranking')Scores.board(mode);
  if(name==='tracks')Circuit.list();
  if(name==='towns')City.list();
  if(name==='lands')Blocks.list();
  if(name==='stunts')Bike.list();
  if(name==='heights')SlideGame.list();
  if(name==='games')shelf.fresh=false;
  if(name==='heroes'){pickingSecond=false;choice()}
  if(name==='guide')guide();
  if(name==='run'){
    $('world').setAttribute('aria-label',titles[mode]);
    $('status').hidden=!mode||mode===7||mode===10;
    $('hud').hidden=games[mode].hearts===false;
    mapControls();
    if(!resume)games[mode].start();else games[mode].resize();
    lastFrame=performance.now();remainder=0;games[mode].draw();
  }
  if(name==='end'){
    if(previous==='ranking'){games[mode].resize();games[mode].draw()}
    else Scores.show(games[mode].result());
  }
}
function back(){
  if(screenName==='heroes'&&pickingSecond){pickingSecond=false;choice();return}
  if(screenName==='ranking')return go(boardFrom);
  if(backTo[screenName])go(backTo[screenName]);
}
function controls(){
  const down=new Set([...held,...pointers.values(),...taps]);
  const keys=(...names)=>names.some(key=>down.has(key)),duo=playerCount===2;
  return Array.from({length:playerCount},(_,i)=>{
    const arrows=!duo||i===1;
    const left=keys(i+'L')||arrows&&keys('ArrowLeft')||!i&&keys('KeyA');
    const right=keys(i+'R')||arrows&&keys('ArrowRight')||!i&&keys('KeyD');
    const fire=keys(i+'F')||arrows&&keys('ArrowUp','Enter','NumpadEnter')||!i&&keys('KeyW','Space');
    return {axis:Number(right)-Number(left),fire};
  });
}
function animate(now){
  const dt=clamp((now-lastFrame)/1000,0,.06);lastFrame=now;
  if(screenName==='guide'&&!reduced)demo(now/1000);
  if(screenName==='run'){
    const inputs=controls();
    remainder+=dt;
    while(remainder>=1/120&&screenName==='run'){
      games[mode].update(1/120,inputs);remainder-=1/120;taps.clear();
    }
    games[mode].draw();
  }
  requestAnimationFrame(animate);
}
document.addEventListener('click',e=>{
  const button=e.target.closest('button');
  if(!button||button.hasAttribute('data-key')||button.disabled)return;
  Sound.init();
  if(button.id==='music'||button.id==='effects'){Sound.toggle(button.id);audioIcon();return}
  // A hero answers with a voice. A tap at the same moment makes the word hard to hear.
  if(!button.dataset.hero)Sound.fx('tap');
  if(button.id==='full'){
    (document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen())
      .catch(()=>{$('full').hidden=true});
    return;
  }
  if(button.type==='submit'&&button.form)return;
  if(button.id==='return')return back();
  if(button.hasAttribute('data-game')){
    mode=Number(button.dataset.game);playerCount=1;$('app').dataset.game=mode;go('heroes');
  }else if(button.dataset.players){
    playerCount=Number(button.dataset.players);pickingSecond=false;choice();
  }else if(button.hasAttribute('data-hero')){
    const id=Number(button.dataset.hero);
    Sound.voice(id);
    if(pickingSecond)second=id;
    else if(playerCount===2){chosen=id;pickingSecond=true;choice();return}
    else chosen=id;
    go('guide');
  }
  else if(button.dataset.go)go(button.dataset.go);
});
document.addEventListener('fullscreenchange',()=>{
  if(document.fullscreenElement)toggleIcon('full','shrink','Volledig scherm sluiten');
  else toggleIcon('full','expand','Volledig scherm');
});
if(!document.fullscreenEnabled)$('full').hidden=true;
window.addEventListener('keydown',e=>{
  if(e.target instanceof HTMLInputElement){if(e.code==='Escape')e.target.blur();return}
  if(!ready)return;
  if(screenName==='studio'){
    if(e.code==='Escape')back();
    else Stickers.keydown(e);
    return;
  }
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  const key=e.code;
  if(screenName==='run'&&(['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(key)||mode&&['Space','KeyW','ArrowUp','Enter','NumpadEnter'].includes(key))){
    e.preventDefault();held.add(key);if(!e.repeat)taps.add(key);return;
  }
  if(e.repeat){if(key==='Space'||key==='Enter')e.preventDefault();return}
  if(key==='Escape'||key==='KeyP'&&['rest','run'].includes(screenName)){
    e.preventDefault();back();return;
  }
  if(key==='KeyM')return silence();
  const buttons=[...$(screenName).querySelectorAll('button:not([hidden]):not([type=submit])')].filter(b=>b.offsetWidth&&!b.disabled&&!b.closest('[inert]'));
  if(screenName!=='run'&&key.startsWith('Arrow')&&buttons.length){
    e.preventDefault();const index=buttons.indexOf(document.activeElement);
    const dir=key==='ArrowLeft'||key==='ArrowUp'?-1:1;
    buttons[index===-1?0:(index+dir+buttons.length)%buttons.length].focus({preventScroll:true});
  }
  if(key==='Space'||key==='Enter'||key==='NumpadEnter'){
    if(document.activeElement.matches('button:focus-visible')&&screenName!=='run')return;
    e.preventDefault();if(screenName==='run')go('rest');else buttons[0]?.click();
  }
});
window.addEventListener('keyup',e=>held.delete(e.code));
function point(e){
  const d=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-key]');
  if(d)return d.dataset.key;
  if([0,7,10,13].includes(mode))return e.clientX<innerWidth*.5?'0L':'0R';
  // On the bicycle a tap anywhere is a jump. A finger that slides off an arrow keeps that arrow.
  if(mode===14)return e.type==='pointermove'?null:'0F';
  return null;
}
function reflect(){
  document.querySelectorAll('[data-key]').forEach(b=>b.classList.toggle('down',[...pointers.values()].includes(b.dataset.key)));
}
$('run').addEventListener('pointerdown',e=>{
  if(screenName!=='run'||e.button>0)return;
  const key=point(e);if(!key)return;
  e.preventDefault();taps.add(key);pointers.set(e.pointerId,key);$('run').setPointerCapture(e.pointerId);reflect();
});
$('run').addEventListener('pointermove',e=>{
  if(!pointers.has(e.pointerId))return;
  const key=point(e);
  if(key&&key[0]===pointers.get(e.pointerId)[0]){pointers.set(e.pointerId,key);reflect()}
});
for(const event of ['pointerup','pointercancel','lostpointercapture']){
  $('run').addEventListener(event,e=>{pointers.delete(e.pointerId);reflect()});
}
function autopause(){
  release();if(screenName==='run')go('rest');
}
window.addEventListener('blur',autopause);
document.addEventListener('visibilitychange',()=>{if(document.hidden)autopause();Sound.visibility()});
window.addEventListener('resize',()=>{if(isField(screenName)){games[mode].resize();games[mode].draw()}});
document.addEventListener('contextmenu',e=>e.preventDefault());
for(let i=0;i<19;i++){
  const el=document.createElement('i');
  el.style.cssText='top:'+(7+i*47%86)+'%;left:'+(1.3+i*37%96)+'%;--size:'+(1.2+(i*29%30)/10)+'vmin;animation-delay:-'+(i*.74)+'s';
  $('magic').append(el);
}
async function load(){
  audioIcon();
  await Promise.all(['cover','logo','players','blue','pink','friends','garden','stars','sky','poses','crew','roadside','flyers','racepret','graven','grond','versieren','blokken','stad','leren','glijbaan','fietsers','fietsspullen','fietskaart'].map(async name=>{
    const a=art[name]=name==='cover'?$('scene'):name==='logo'?$('logo'):new Image();
    if(!a.src)a.src='assets/'+name+'.webp';
    await a.decode();
  }));
  thumbnails();
  await new Promise(resolve=>setTimeout(resolve,reduced?0:380));
  $('loader').hidden=true;$('start').hidden=false;ready=true;
  requestAnimationFrame(animate);
}
load().catch(error=>{
  console.error(error);
  $('loader').hidden=true;$('start').hidden=false;$('start').textContent='Opnieuw laden';
  $('start').onclick=()=>location.reload();
});
