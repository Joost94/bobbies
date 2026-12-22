'use strict';
let screenName='cover',ready=false,lastFrame=0,remainder=0;
const held=new Set(), pointers=new Map();
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const backTo={games:'cover',heroes:'games',guide:'heroes',run:'rest',rest:'resume',end:'heroes'};
const isField=s=>['run','rest','end'].includes(s);
const RECORD_KEY='ballonpret-endless-highscore';
let sessionBest=0;
function showScore(){
  const score=run.meters+5*run.stars;
  try{
    const saved=Number(localStorage.getItem(RECORD_KEY));
    if(Number.isSafeInteger(saved))sessionBest=Math.max(sessionBest,saved);
  }catch{}
  const record=score>sessionBest;
  if(record){
    sessionBest=score;
    try{localStorage.setItem(RECORD_KEY,score)}catch{}
  }
  $('congrats').textContent=record?'Nieuw record!':'Goed gedaan!';
  $('score').textContent=score.toLocaleString('nl-NL');
  $('best').textContent=sessionBest.toLocaleString('nl-NL');
  $('height').textContent=run.meters.toLocaleString('nl-NL')+' m';
  $('stars').textContent=run.stars.toLocaleString('nl-NL');
  Sound.fx(record?'record':'finish');
}
const toggleIcon=(id,icon,label)=>{
  const button=$(id);button.querySelector('use').setAttribute('href','#'+icon);
  button.title=label;button.setAttribute('aria-label',label);
};
function audioIcon(){
  toggleIcon('music',Sound.muted?'mute':'sound',Sound.muted?'Geluid aan':'Geluid uit');
}
function release(){
  held.clear();pointers.clear();
  document.querySelectorAll('.down').forEach(el=>el.classList.remove('down'));
}
function go(name){
  if(!ready)return;
  const resume=name==='resume';
  if(resume)name='run';
  if(screenName===name)return;
  release();
  if(document.activeElement instanceof HTMLElement)document.activeElement.blur();
  $(screenName).hidden=true;$(name).hidden=false;
  screenName=name;$('app').dataset.screen=name;
  $('world').hidden=!isField(name);
  $('magic').hidden=isField(name);
  $('hold').hidden=name!=='run';
  $('return').hidden=!['heroes','games','guide'].includes(name);
  Sound.quiet(name==='rest'||name==='end');
  if(name==='guide'){
    $('auto').textContent=roles[chosen]+' springt vanzelf.';
    $('steer').textContent=navigator.maxTouchPoints?'Tik op de pijltjes om te sturen.':'Stuur met de pijltjestoetsen.';
    previews(0);
  }
  if(name==='run'){
    if(!resume)startRun();else resizeGame();
    lastFrame=performance.now();remainder=0;draw();
  }
  if(name==='end')showScore();
}
function back(){
  if(backTo[screenName])go(backTo[screenName]);
}
function animate(now){
  const dt=clamp((now-lastFrame)/1000,0,.06);lastFrame=now;
  if(screenName==='guide'&&!reduced)previews(now/1000);
  if(screenName==='run'){
    const left=held.has('ArrowLeft')||held.has('KeyA')||[...pointers.values()].includes(-1);
    const right=held.has('ArrowRight')||held.has('KeyD')||[...pointers.values()].includes(1);
    const axis=Number(right)-Number(left);
    remainder+=dt;
    while(remainder>=1/120&&screenName==='run'){step(1/120,axis);remainder-=1/120}
    draw();
  }
  requestAnimationFrame(animate);
}
document.addEventListener('click',e=>{
  const button=e.target.closest('button');
  if(!button||button.hasAttribute('data-dir'))return;
  Sound.init();
  if(button.id==='music'){Sound.toggle();audioIcon();return}
  Sound.fx('tap');
  if(button.id==='full'){
    (document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen())
      .catch(()=>{$('full').hidden=true});
    return;
  }
  if(button.id==='return')return back();
  if(button.hasAttribute('data-hero')){chosen=Number(button.dataset.hero);go('guide')}
  else if(button.dataset.go)go(button.dataset.go);
});
document.addEventListener('fullscreenchange',()=>{
  if(document.fullscreenElement)toggleIcon('full','shrink','Volledig scherm sluiten');
  else toggleIcon('full','expand','Volledig scherm');
});
if(!document.fullscreenEnabled)$('full').hidden=true;
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||!ready)return;
  const key=e.code;
  if(screenName==='run'&&['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(key)){
    e.preventDefault();held.add(key);return;
  }
  if(e.repeat){if(key==='Space'||key==='Enter')e.preventDefault();return}
  if(key==='Escape'||key==='KeyP'&&['rest','run'].includes(screenName)){
    e.preventDefault();back();return;
  }
  if(key==='KeyM')return $('music').click();
  const buttons=[...$(screenName).querySelectorAll('button:not([hidden])')];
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
  const d=e.target.closest('[data-dir]');
  return d?Number(d.dataset.dir):e.clientX<innerWidth*.5?-1:1;
}
function reflect(){
  document.querySelectorAll('[data-dir]').forEach(b=>b.classList.toggle('down',[...pointers.values()].includes(+b.dataset.dir)));
}
$('run').addEventListener('pointerdown',e=>{
  if(screenName!=='run'||e.button>0)return;
  e.preventDefault();pointers.set(e.pointerId,point(e));$('run').setPointerCapture(e.pointerId);reflect();
});
$('run').addEventListener('pointermove',e=>{
  if(pointers.has(e.pointerId)){pointers.set(e.pointerId,point(e));reflect()}
});
for(const event of ['pointerup','pointercancel','lostpointercapture']){
  $('run').addEventListener(event,e=>{pointers.delete(e.pointerId);reflect()});
}
function autopause(){
  release();if(screenName==='run')go('rest');
}
window.addEventListener('blur',autopause);
document.addEventListener('visibilitychange',()=>{if(document.hidden)autopause();Sound.visibility()});
window.addEventListener('resize',()=>{if(isField(screenName)){resizeGame();draw()}});
document.addEventListener('contextmenu',e=>e.preventDefault());
for(let i=0;i<19;i++){
  const el=document.createElement('i');
  el.style.cssText='top:'+(7+i*47%86)+'%;left:'+(1.3+i*37%96)+'%;--size:'+(1.2+(i*29%30)/10)+'vmin;animation-delay:-'+(i*.74)+'s';
  $('magic').append(el);
}
async function load(){
  audioIcon();
  await Promise.all(['cover','logo','players','blue','pink','friends','garden','stars','sky'].map(async name=>{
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
