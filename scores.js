'use strict';
// A new run is saved immediately, even if the player skips the optional name.
const Scores=(()=>{
  const memory=new Map(), format=n=>n.toLocaleString('nl-NL');
  let sessionOnly=false, current=null;
  // Autoracen keeps the times of every course apart, as in '7-tuinpad'. There the lowest number wins.
  const timed=game=>typeof game==='string';
  const order=game=>(a,b)=>timed(game)?a.points-b.points:b.points-a.points;
  const write=(game,n)=>timed(game)?Circuit.clock(n):format(n);
  // heroes lists who was played, such as [1], or [0,2] for a team. Scores from before 23 December 2026 have none.
  const team=({heroes})=>Array.isArray(heroes)?heroes.filter(id=>roles[id]):[];
  const who=entry=>team(entry).map(id=>roles[id]).join(' & ');
  function portraits(entry){
    const ids=team(entry);
    return (ids.length?ids:[null]).map(id=>{
      const c=document.createElement('canvas');c.width=c.height=96;face(c.getContext('2d'),id,48,48,96);return c;
    });
  }
  function rows(game){
    const key='avonturen-top10-'+game;
    if(!sessionOnly)try{
      const data=localStorage.getItem(key);
      if(data){
        const arr=JSON.parse(data);
        if(Array.isArray(arr))return arr.filter(x=>x&&Number.isSafeInteger(x.points)&&x.points>=0&&typeof x.name==='string')
          .sort(order(game)).slice(0,10);
      }else if(game===0){
        const old=Number(localStorage.getItem('ballonpret-endless-highscore'));
        if(Number.isSafeInteger(old)&&old>0)return [{id:'old',points:old,name:'Anoniem'}];
      }
    }catch{}
    return memory.get(game)||[];
  }
  function save(game,list){
    memory.set(game,list);
    try{localStorage.setItem('avonturen-top10-'+game,JSON.stringify(list))}catch{sessionOnly=true}
  }
  function show({points,detail,stars,win=false,table=mode,title,labels=['Jouw score','Highscore'],id:own}){
    const duo=mode===1&&playerCount===2;
    const list=rows(table).filter(e=>e.id!==own),record=timed(table)?!list.length||points<list[0].points:points>(list[0]?.points||0);
    const id=own||Date.now().toString(36)+Math.random().toString(36).slice(2);
    const item={id,points,name:duo?'Team van twee':'Anoniem',heroes:duo?[chosen,second]:[chosen]};
    list.push(item);list.sort(order(table));list.splice(10);
    const rank=list.indexOf(item)+1;
    current={id,game:table,rank,duo};
    if(rank)save(table,list);
    const prize=$('prize').getContext('2d');prize.clearRect(0,0,380,300);
    if(mode===2)sprite(prize,'unicorn',190,150,352);
    else if(mode>=3)games[mode].prize(prize);
    else actor(prize,chosen,190,285,237,1,0,0,'cheer');
    $('congrats').textContent=title||(win?{2:'Eenhoorn gered!'}[mode]:
      record?'Nieuw record!':'Goed gedaan!');
    $('scoreLabel').textContent=labels[0];$('bestLabel').textContent=labels[1];
    $('score').textContent=write(table,points);
    $('best').textContent=write(table,list[0].points);
    $('holder').replaceChildren(...portraits(list[0]));$('holder').setAttribute('aria-label',who(list[0])||'Onbekend');
    $('height').textContent=detail;
    // A game without stars leaves them out of its result.
    $('gold').hidden=$('stars').hidden=stars===undefined;$('stars').textContent=stars===undefined?'':format(stars);
    $('names').reset();$('names').hidden=!rank;
    $('nameLabel').textContent=duo?'Namen (mag ook leeg)':'Naam (mag ook leeg)';
    $('name1').placeholder=duo?'Speler 1':'Jouw naam';
    $('name2').hidden=!duo;
    $('saved').textContent=rank?'Plek '+rank+' in de top 10'+(sessionOnly?' · alleen deze sessie':''):'';
    Sound.fx(record||win?'record':'finish');
  }
  // Graven has no end of a round. Its place in the list grows along with the garden.
  function keep(game,{id,points,...rest}){
    const list=rows(game),old=list.find(e=>e.id===id);
    if(old)old.points=Math.max(old.points,points);else list.push({id,points,...rest});
    list.sort(order(game));list.splice(10);if(list.some(e=>e.id===id))save(game,list);
  }
  function rename(){
    if(!current?.rank)return;
    const {id,game,duo}=current,list=rows(game),entry=list.find(e=>e.id===id);
    if(!entry)return;
    const a=$('name1').value.trim(),b=$('name2').value.trim();
    entry.name=duo?(a||b?(a||'Speler 1')+' & '+(b||'Speler 2'):'Team van twee'):a||'Anoniem';
    save(game,list);
  }
  function board(game){
    if(games[game]?.scored===false)game=0;
    if(game===7)game=Circuit.table();
    const tabs=$('charts'),scrolled=tabs.scrollTop,focused=tabs.contains(document.activeElement);tabs.replaceChildren();
    titles.forEach((title,i)=>{
      // A game without a score has no list.
      if(games[i].scored===false)return;
      const b=document.createElement('button');b.textContent=title;b.setAttribute('aria-pressed',String(parseInt(game)===i));
      b.addEventListener('click',()=>board(i));tabs.append(b);
    });
    // The names take as much room as they need. Where they do not all fit, the chosen one is scrolled into view.
    const open=tabs.querySelector('[aria-pressed=true]');$('ranking').style.setProperty('--rows',Math.ceil(tabs.children.length/3));
    tabs.scrollTop=scrolled;open?.scrollIntoView({block:'nearest'});if(focused)open?.focus({preventScroll:true});
    const courses=$('courses');courses.replaceChildren();courses.hidden=!timed(game);
    if(timed(game))Circuit.levels.forEach(({id,name},i)=>{
      const b=document.createElement('button');b.textContent=i+1;b.title=name;b.setAttribute('aria-label','Baan '+(i+1)+', '+name);
      b.setAttribute('aria-pressed',String(game==='7-'+id));b.addEventListener('click',()=>board('7-'+id));courses.append(b);
    });
    const list=rows(game),ol=$('ranks');ol.replaceChildren();
    list.forEach((entry,i)=>{
      const li=document.createElement('li'),as=document.createElement('small');
      if(entry.id===current?.id)li.className='mine';
      as.textContent=who(entry)&&' als\u00a0'+who(entry);
      for(const parts of [[i+1],portraits(entry),[entry.name,as],[write(game,entry.points)]]){
        const span=document.createElement('span');span.append(...parts);li.append(span);
      }
      ol.append(li);
    });
    if(!list.length)ol.textContent='Speel mee voor de eerste plek!';
    const course=timed(game)?Circuit.levels.findIndex(({id})=>game==='7-'+id):-1;
    $('where').textContent=(course<0?'':'Baan '+(course+1)+' · '+Circuit.levels[course].name+' · ')+(sessionOnly?'Alleen deze speelsessie':'Scores op dit apparaat')
      +(list.every(who)?'':'. Bij een ? weten we niet wie er meespeelde.');
  }
  // Arrow keys can reach a name that is scrolled out of view.
  $('charts').addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))e.target.scrollIntoView({block:'nearest'})});
  $('names').addEventListener('input',rename);
  $('names').addEventListener('submit',e=>{e.preventDefault();rename();go('ranking')});
  return {show,board,keep};
})();
