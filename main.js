'use strict';
let screenName='cover',ready=false,lastFrame=0,remainder=0;
const held=new Set(), pointers=new Map();
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const backTo={studio:'games',games:'cover',heroes:'games',guide:'heroes',run:'rest',rest:'resume',end:'heroes'};
const isField=s=>['run','rest','end'].includes(s);
const titles=['Ballonpret','Bellenpret','Red de eenhoorn','Ruimteredding','Sterrensprint'];
const games=[
  {start:startRun,resize:resizeGame,draw,update:(dt,inputs)=>step(dt,inputs[0].axis),
   result:()=>({points:run.meters+5*run.stars,detail:run.meters.toLocaleString('nl-NL')+' m',stars:run.stars})},
  Bubbles,Rescue,Space,Race
];
let mode=0,playerCount=1,boardFrom='games',second=1,pickingSecond=false;
const taps=new Set();
function choice(){
  $('team').hidden=mode!==1;
  $('who').textContent=playerCount===2?(pickingSecond?'Kies speler 2':'Kies speler 1'):mode===0?'Wie springt er mee?':'Wie speelt er mee?';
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
    tip='Pak de regenboog voor een schild, trage bellen of twee stralen.';
  }else if(mode===2){
    what='Volg de sterren en red de eenhoorn!';
    how=touch?'Loop met de pijltjes. Houd de roze knop vast om door te springen.':'Loop met ← en →. Houd de spatiebalk vast om door te springen.';
    tip='Spring op de paarse wolkjes. Vlaggen zijn startpunten. De gele pijlen geven je een supersprong!';
  }else{
    [what,how,tip]=games[mode].guide(touch);
  }
  $('auto').textContent=what;$('steer').textContent=how;$('lesson').textContent=tip;demo(0);
}
const toggleIcon=(id,icon,label)=>{
  const button=$(id);button.querySelector('use').setAttribute('href','#'+icon);
  button.title=label;button.setAttribute('aria-label',label);
};
function audioIcon(){
  toggleIcon('music',Sound.muted?'mute':'sound',Sound.muted?'Geluid aan':'Geluid uit');
}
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
  if(screenName===name)return;
  release();
  if(document.activeElement instanceof HTMLElement)document.activeElement.blur();
  $(screenName).hidden=true;$(name).hidden=false;
  screenName=name;$('app').dataset.screen=name;
  $('world').hidden=!isField(name);
  $('magic').hidden=isField(name)||name==='studio';
  $('hold').hidden=name!=='run';
  $('return').hidden=!['heroes','games','guide','ranking','studio'].includes(name);
  if(previous==='studio')Stickers.leave();
  if(name==='studio')Stickers.open();
  if(name!=='run')Sound.motor(0);
  Sound.quiet(name==='rest'||name==='end'||name==='ranking');
  if(name==='ranking')Scores.board(mode);
  if(name==='heroes'){pickingSecond=false;choice()}
  if(name==='guide')guide();
  if(name==='run'){
    $('world').setAttribute('aria-label',titles[mode]);
    $('status').hidden=!mode;
    $('hud').hidden=mode>=4;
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
  if(button.id==='music'){Sound.toggle();audioIcon();return}
  Sound.fx('tap');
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
    if(id===2)Sound.fx('bark');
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
  if(key==='KeyM')return $('music').click();
  const buttons=[...$(screenName).querySelectorAll('button:not([hidden]):not([type=submit])')].filter(b=>b.offsetWidth&&!b.disabled);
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
  if(mode===0)return e.clientX<innerWidth*.5?'0L':'0R';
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
  await Promise.all(['cover','logo','players','blue','pink','friends','garden','stars','sky','poses','crew','roadside'].map(async name=>{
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
