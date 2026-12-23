'use strict';
// A new run is saved immediately, even if the player skips the optional name.
const Scores=(()=>{
  const memory=new Map(), format=n=>n.toLocaleString('nl-NL');
  let sessionOnly=false, current=null;
  function rows(game){
    const key='avonturen-top10-'+game;
    if(!sessionOnly)try{
      const data=localStorage.getItem(key);
      if(data){
        const arr=JSON.parse(data);
        if(Array.isArray(arr))return arr.filter(x=>x&&Number.isSafeInteger(x.points)&&x.points>=0&&typeof x.name==='string')
          .sort((a,b)=>b.points-a.points).slice(0,10);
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
  function show({points,detail,stars,win=false}){
    const duo=mode===1&&playerCount===2;
    const list=rows(mode),record=points>(list[0]?.points||0);
    const id=Date.now().toString(36)+Math.random().toString(36).slice(2);
    const item={id,points,name:duo?'Team van twee':'Anoniem'};
    list.push(item);list.sort((a,b)=>b.points-a.points);list.splice(10);
    const rank=list.indexOf(item)+1;
    current={id,game:mode,rank,duo};
    if(rank)save(mode,list);
    const prize=$('prize').getContext('2d');prize.clearRect(0,0,380,300);
    if(mode===2)sprite(prize,'unicorn',190,150,352);
    else if(mode>=3)games[mode].prize(prize);
    else actor(prize,chosen,190,285,237,1,0,0,'cheer');
    $('congrats').textContent=win?['','','Eenhoorn gered!','Iedereen gered!','Finish!'][mode]:
      record?'Nieuw record!':'Goed gedaan!';
    $('score').textContent=format(points);
    $('best').textContent=format(list[0].points);
    $('height').textContent=detail;
    $('stars').textContent=format(stars);
    $('names').reset();$('names').hidden=!rank;
    $('nameLabel').textContent=duo?'Namen (mag ook leeg)':'Naam (mag ook leeg)';
    $('name1').placeholder=duo?'Speler 1':'Jouw naam';
    $('name2').hidden=!duo;
    $('saved').textContent=rank?'Plek '+rank+' in de top 10'+(sessionOnly?' · alleen deze sessie':''):'';
    Sound.fx(record||win?'record':'finish');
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
    const tabs=$('charts');tabs.replaceChildren();
    titles.forEach((title,i)=>{
      const b=document.createElement('button');b.textContent=title;b.setAttribute('aria-pressed',String(game===i));
      b.addEventListener('click',()=>board(i));tabs.append(b);
    });
    const list=rows(game),ol=$('ranks');ol.replaceChildren();
    list.forEach((entry,i)=>{
      const li=document.createElement('li');
      if(entry.id===current?.id)li.className='mine';
      for(const value of [i+1,entry.name,format(entry.points)]){
        const span=document.createElement('span');span.textContent=value;li.append(span);
      }
      ol.append(li);
    });
    if(!list.length)ol.textContent='Speel mee voor de eerste plek!';
    $('where').textContent=sessionOnly?'Alleen deze speelsessie':'Scores op dit apparaat';
  }
  $('names').addEventListener('input',rename);
  $('names').addEventListener('submit',e=>{e.preventDefault();rename();go('ranking')});
  return {show,board};
})();
