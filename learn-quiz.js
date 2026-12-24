'use strict';
// Leren: makes the questions. learn-questions.js holds the words and sentences; this file picks one that suits the
// age of the child, chooses wrong answers and draws the picture that belongs to it.
// A question is {kind,id,ask,cards,mode,prompt,after,names,hint}:
//   ask     what Juf Mol says, in parts for LearnVoice.say
//   cards   the answers: {w} is a picture, {text} a word or number, or draw(c,w,h) for anything else. ok marks a right one
//   mode    'one' right answer, 'order' to tap them all in the order of card.nr, or 'pairs' with the same card.pair
//   prompt  a drawing beside the answers, 400 high and 400*ratio wide. tap(x,y) answers a finger on it
//   after   what is said when it is solved, hint what is said after two mistakes
const LearnQuiz=E=>{
  const B=LearnBank,{card,level,place,past,audible}=E;
  const any=list=>list[Math.floor(Math.random()*list.length)];
  const whole=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
  const shuffle=list=>{const a=[...list];for(let i=a.length-1;i>0;i--){const j=whole(0,i);[a[i],a[j]]=[a[j],a[i]]}return a};
  const some=(list,n)=>shuffle(list).slice(0,n);
  const choices=()=>{const l=level();return l<3.7?2:l<6?3:4};
  const animals=Object.keys(B.words).filter(w=>B.words[w][2]==='dier');
  const pics=(list,ok)=>shuffle(list).map(w=>B.words[w]?{w,say:B.name(w),ok:w===ok}:{text:/^\d+$/.test(w)?w:w[0].toUpperCase()+w.slice(1),say:B.name(w),ok:w===ok});
  // Number cards: the answer and others close to it. Small children also see dots to count.
  function numbers(n,lo,hi,k=choices()){
    const near=[];for(let i=lo;i<=hi;i++)if(i!==n)near.push(i);
    const rest=near.sort((a,b)=>Math.abs(a-n)+Math.random()*2.4-Math.abs(b-n)-Math.random()*2.4).slice(0,k-1);
    return shuffle([n,...rest]).map(i=>({text:String(i),nr:i,say:B.numbers[i],ok:i===n,dots:level()<4.8&&i<7?i:0}));
  }
  const write=(c,text,x,y,size,color='#154ca3',edge='#fffef4')=>{
    c.save();c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.font='900 '+size+'px "Comic Sans MS","Chalkboard SE",system-ui,sans-serif';
    if(edge){c.lineWidth=size*.17;c.strokeStyle=edge;c.strokeText(text,x,y)}c.fillStyle=color;c.fillText(text,x,y);c.restore();
  };

  // ---- Drawings beside the question ------------------------------------------------------------------------------
  const still=(w,ratio=1)=>({ratio,draw:(c,W,H)=>card(c,w,W/2,H/2,Math.min(W,H)*.92)});
  // Spreads n things over a sheet of w by h, in loose rows.
  function scatter(n,w=520,h=400,x0=0,y0=0){
    let best=0,cols=1;for(let k=1;k<=n;k++){const s=Math.min(w/k,h/Math.ceil(n/k));if(s>best){best=s;cols=k}}
    const rows=Math.ceil(n/cols),out=[];
    for(let i=0;i<n;i++){
      const r=Math.floor(i/cols),inRow=r===rows-1?n-cols*(rows-1):cols,s=Math.min(w/cols,h/rows,190),loose=s*.07;
      out.push({x:x0+w/2+(i%cols-(inRow-1)/2)*(w/cols)+(Math.random()-.5)*2*loose,y:y0+(r+.5)*h/rows+(Math.random()-.5)*2*loose,s:s*.84,r:(Math.random()-.5)*.22,lit:-9});
    }
    return out;
  }
  // Things to count. A finger counts along; count() says them all, one by one.
  function crowd(w,items,ratio=1.3,more){
    let told=0;
    const p={ratio,items,draw(c,W,H,t){
      more?.(c,W,H,t);
      for(const i of items){
        const age=t-i.lit,k=age<.5?1+.22*Math.sin(age/.5*Math.PI):1;
        c.save();c.translate(i.x,i.y);if(i.nr&&age<60){c.fillStyle='#ffe667';c.beginPath();c.arc(0,0,i.s*.58,0,TAU);c.fill()}c.rotate(i.r);c.scale(k,k);if(i.away)c.globalAlpha=.28;card(c,i.w||w,0,0,i.s);c.restore();
        if(i.nr)write(c,String(i.nr),i.x+i.s*.32,i.y-i.s*.3,Math.max(40,i.s*.42),'#e8372c');
        if(i.away){c.save();c.strokeStyle='#e8372c';c.lineWidth=9;c.lineCap='round';c.globalAlpha=.85;c.beginPath();c.moveTo(i.x-i.s*.34,i.y-i.s*.34);c.lineTo(i.x+i.s*.34,i.y+i.s*.34);c.moveTo(i.x+i.s*.34,i.y-i.s*.34);c.lineTo(i.x-i.s*.34,i.y+i.s*.34);c.stroke();c.restore()}
      }
    },
    tap(x,y,t){
      const i=items.filter(i=>!i.nr&&!i.away&&Math.hypot(i.x-x,i.y-y)<i.s*.75).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];
      if(!i){if(items.every(i=>i.nr||i.away)){items.forEach(i=>{i.nr=0});told=0}return}
      i.nr=++told;i.lit=t;return{say:B.numbers[told],show:false};
    },
    count(time){
      const list=items.filter(i=>!i.away);list.forEach(i=>{i.nr=0});told=0;
      return list.map((i,n)=>({say:B.numbers[n+1],show:false,gap:.03,start(){i.nr=told=n+1;i.lit=time()}}));
    }};
    return p;
  }
  function clockFace(c,x,y,r,h,m){
    oval(c,x,y,r,r,'#fffdf4','#2b2230',r*.09);oval(c,x,y,r*.955,r*.955,null,'#f0483e',r*.07);
    for(let i=1;i<13;i++){const a=i*TAU/12;write(c,String(i),x+Math.sin(a)*r*.72,y-Math.cos(a)*r*.72,r*.25,i%3?'#3a5a8c':'#d32f2f',null)}
    for(let i=0;i<60;i++){const a=i*TAU/60;if(i%5)oval(c,x+Math.sin(a)*r*.87,y-Math.cos(a)*r*.87,r*.012,r*.012,'#8a93a5')}
    const hand=(a,l,w,color)=>{c.save();c.translate(x,y);c.rotate(a);c.lineCap='round';c.lineWidth=w;c.strokeStyle=color;c.beginPath();c.moveTo(0,r*.1);c.lineTo(0,-l);c.stroke();c.restore()};
    hand((h%12+m/60)*TAU/12,r*.42,r*.11,'#1f6fd0');hand(m/60*TAU,r*.68,r*.07,'#2b2230');oval(c,x,y,r*.075,r*.075,'#f0483e','#2b2230',r*.02);
  }
  const cakeOf=n=>({ratio:1.12,draw:(c,W,H,t)=>E.cake(c,W/2,H*.93,W*.86,n,t)});

  // ---- The kinds -------------------------------------------------------------------------------------------------
  const pairUp=(list,make)=>shuffle(list.flatMap((p,i)=>p.map((w,j)=>({...make(w,j),pair:i}))));
  const kinds={
    pick(){
      const l=level(),list=B.pick[place()].filter(([ages,q])=>+ages[0]<=l+.4&&l<=+ages[1]+1&&!past(q));if(!list.length)return;
      const [,q,ok,no,x,picture]=any(list),[right,...rest]=B.options(ok,no);
      const cards=pics([right,...some(rest,choices()-1)],right);
      return{id:q,ask:[q],cards:cards.every(c=>/^\d+$/.test(c.text))?cards.sort((a,b)=>a.text-b.text):cards,after:[x],prompt:picture&&(picture==='molen'||!cards.some(c=>c.w===picture))?still(picture):null};
    },
    find(){
      const list=E.things().filter(t=>t.name&&!past('find '+t.id));if(!list.length)return;
      const t=any(list);return{id:'find '+t.id,hunt:t,ask:[B.find(t.name)],after:[B.lines.find]};
    },
    count(){
      const l=level(),w=any(B.counts[place()]),top=l<3.7?3:l<4.8?5:l<5.8?8:12,n=whole(top>5?3:1,top),p=crowd(w,scatter(n));
      return{id:'count '+w+n,ask:[B.say.count(w)],prompt:p,cards:numbers(n,1,top+1),names:l<5,hint:p.count,after:[]};
    },
    most(){
      const l=level(),w=any(B.counts[place()]),k=choices(),gap=l<4?2:1,counts=[whole(1,2)];while(counts.length<k)counts.push(counts.at(-1)+gap+whole(0,1));
      const n=counts.at(-1);
      return{id:'most '+w,ask:[B.say.most(w)],ratio:1.15,cards:shuffle(counts).map(i=>({...crowdCard(w,i),say:B.numbers[i],ok:i===n})),names:false,after:[B.numbers[n]]};
    },
    colour(){
      const list=some(Object.keys(B.colours),Math.max(3,choices())),ok=any(list);if(past('colour '+ok))return;
      return{id:'colour '+ok,ask:[B.say.colour(B.colours[ok])],cards:pics(list.map(c=>'ballon-'+c),'ballon-'+ok),names:false,after:[]};
    },
    shape(){
      const list=some(['cirkel','vierkant','driehoek','rechthoek'],Math.max(3,choices())),ok=any(list);if(past('shape '+ok))return;
      return{id:'shape '+ok,ask:[B.say.shape(ok)],cards:pics(list,ok),names:false,after:[]};
    },
    number(){
      const l=level(),n=whole(1,l<4.6?6:l<5.6?10:20);if(past('number '+n))return;
      return{id:'number '+n,ask:[B.say.number(n)],cards:numbers(n,1,n>10?20:Math.max(6,Math.min(10,n+4)),Math.max(3,choices())).map(c=>({...c,dots:0})),names:false,after:[]};
    },
    after(){
      const n=whole(level()<6?1:5,level()<6?9:19);
      return{id:'after '+n,ask:[B.say.after(n)],cards:numbers(n+1,Math.max(1,n-2),Math.min(20,n+4)),names:false,after:[],prompt:{ratio:2.1,draw(c,W,H){[n-1,n].forEach((i,j)=>{if(i<1)return;box(c,W*(j*.33+.17),H/2,W*.29);write(c,String(i),W*(j*.33+.17),H*.52,W*.17)});box(c,W*.83,H/2,W*.29,'#ffe667');write(c,'?',W*.83,H*.52,W*.19,'#e8372c')}}};
    },
    biggest(){
      const list=some(Array.from({length:20},(_,i)=>i+1),choices()),n=Math.max(...list);
      return{id:'biggest '+n,ask:[B.say.biggest],cards:list.map(i=>({text:String(i),say:B.numbers[i],ok:i===n})),names:false,after:[B.numbers[n]]};
    },
    pairs(){
      const list=B.pairs[place()];if(!list||place()==='school'||place()==='boerderij')return;
      return{id:'pairs',mode:'pairs',ask:[B.say.pair],cards:pairUp(some(list,level()<6?3:4),w=>({w,say:B.name(w)})),names:false,after:[B.say.paired]};
    },
    young(){return{id:'young',mode:'pairs',ask:[B.say.young],cards:pairUp(some(B.young,level()<5?3:4),(w,j)=>({w,small:j===1,say:B.name(w)})),names:false,after:[B.say.paired]}},
    twins(){
      const list=some(B.counts[place()].concat(some(animals,3)),level()<4?2:3);
      return{id:'twins',mode:'pairs',ask:[B.say.twins],cards:pairUp(list.map(w=>[w,w]),w=>({w,say:B.name(w)})),names:false,after:[B.say.paired]};
    },
    cases(){return{id:'cases',mode:'pairs',ask:[B.say.cases],cards:pairUp(some(B.pairs.school,level()<6.5?3:4),(w,j)=>({text:w,letter:true,tone:j})),names:false,after:[B.say.paired]}},
    rows(){
      const l=level(),list=B.rows[place()].filter(([ages,q])=>+ages[0]<=l+.4&&!past(q));if(!list.length)return;
      const [,q,order,x]=any(list),row=order.split(' ');
      return{id:q,mode:'order',ask:[q],cards:shuffle(row.map((w,i)=>({w,nr:i,say:B.name(w)}))),after:[x]};
    },
    size(){
      const w=any(['bal','beer','ster','boom','vis','cadeau','olifant','laars','bloem','kasteel','appel','emmer','huis','sneeuwpop'].filter(w=>B.words[w])),n=level()<5?3:4,sizes=n===3?[.36,.62,.95]:[.32,.52,.74,.98];
      return{id:'size '+w,mode:'order',ask:[B.say.small],cards:shuffle(sizes.map((s,i)=>({nr:i,draw:(c,W,H)=>card(c,w,W/2,H/2,Math.min(W,H)*.9*s)}))),names:false,after:[B.say.smalled]};
    },
    pattern(){
      const l=level(),sets=[['ballon-rood','ballon-geel','ballon-blauw'],['cirkel','vierkant','driehoek'],['appel','banaan','peer'],['zon','maan','ster'],['bal','auto','boot'],['aap','papegaai','olifant']],three=some(any(sets),3);
      const plan=any(l<5?['01010']:l<6?['01010','01201']:['01201','001100','011011','01201']),row=[...plan].map(i=>three[i]);
      // What comes next follows from the length of the part that repeats.
      const ok=three[{'01010':1,'01201':2,'001100':1,'011011':0}[plan]];
      return{id:'pattern '+row.join(''),ask:[B.say.row],cards:pics(l<5?three.slice(0,2):three,ok),names:false,after:[],prompt:{ratio:row.length>5?4.1:3.6,draw(c,W,H){const s=W/(row.length+1);row.forEach((w,i)=>card(c,w,(i+.5)*s,H/2,Math.min(s*.88,H*.9)));box(c,(row.length+.5)*s,H/2,s*.86,'#ffe667');write(c,'?',(row.length+.5)*s,H*.52,s*.6,'#e8372c')}}};
    },
    gone(){
      const l=level(),n=l<4.7?3:l<6?4:5,list=some(B.counts[place()].concat(some(animals,4),['zon','lepel','sleutel','jas','boek']).filter((w,i,a)=>a.indexOf(w)===i),n),ok=any(list),wait=l<5?3.6:3;
      const p={ratio:n*.62,lines:1,hidden:false,shut:0,
        // Two or three lines when that makes the pictures bigger on this screen.
        fold(W,H){const big=r=>Math.min(W/Math.ceil(n/r),H/r/(r>1?1:1.6));p.lines=[1,2,3].reduce((a,r)=>big(r)>big(a)*1.1?r:a);p.ratio=p.lines>1?Math.ceil(n/p.lines)/p.lines:n*.62},
        draw(c,W,H,t){
        const k=Math.ceil(n/p.lines),s=W/k,v=H/p.lines;list.forEach((w,i)=>{const r=Math.floor(i/k),x=(i%k+.5+(k-Math.min(k,n-r*k))/2)*s,y=(r+.5)*v;if(p.hidden&&w===ok){c.save();c.setLineDash([14,12]);c.lineWidth=5;c.strokeStyle='#8fa9c9';c.beginPath();c.arc(x,y,s*.36,0,TAU);c.stroke();c.restore();write(c,'?',x,y+v*.02,s*.5,'#e8372c')}else card(c,w,x,y,Math.min(s*.88,v*.86))});
        if(p.shut>0){const h=H*p.shut;c.fillStyle='#d9342b';c.fillRect(0,0,W,h);c.fillStyle='#ff6a5c';for(let i=0;i<n*2;i++)c.fillRect((i+.18)*W/n/2,0,W/n/7,h);c.fillStyle='#ffd23f';c.fillRect(0,h-12,W,12)}
      }};
      return{id:'gone '+ok,ask:[{say:B.say.gone},{pause:wait}],prompt:p,cards:pics(list,ok),names:false,after:[],
        curtain:{ask:[B.say.gone2],hide(){p.hidden=true}},closed:true};
    },
    odd(){
      const groups={};for(const w in B.words){const g=B.words[w][2];if(g&&g!=='plant'&&g!=='speelgoed')(groups[g]??=[]).push(w)}
      const [a,b]=some(Object.keys(groups).filter(g=>groups[g].length>2),2),ok=any(groups[b]);if(!a||past('odd '+ok))return;
      return{id:'odd '+ok,ask:[B.say.odd],cards:pics([...some(groups[a],level()<5?2:3),ok],ok),after:[]};
    },
    shadow(){
      const pool=place()==='boerderij'?['koe','geit','schaap','varken','kip','haan','eend','ezel','konijn','kat']:animals.filter(w=>!/tje|kalf|lam|big|kitten|kuiken/.test(w)),ok=any(pool);if(past('shadow '+ok))return;
      return{id:'shadow '+ok,ask:[B.say.shadow(ok)],prompt:still(ok),cards:shuffle([ok,...some(pool.filter(w=>w!==ok),choices()-1)]).map(w=>({w,shade:true,ok:w===ok})),names:false,after:[],bare:true};
    },
    noise(){
      if(!audible())return;const pool=B.noises[place()],ok=any(pool);if(past('noise '+ok))return;
      return{id:'noise '+ok,noise:ok,ask:[B.say.noise,{pause:2.1,start:()=>E.play(ok)}],prompt:{ratio:1,draw(c,W,H,t){E.ear(c,W/2,H/2,H*.86,t)},tap(){E.play(ok)}},cards:pics([ok,...some(pool.filter(w=>w!==ok),choices()-1)],ok),names:level()<4.5,after:[B.name(ok)]};
    },
    letter(){
      const w=any(B.letters);if(past('letter '+w))return;const l=w[0],alike={f:'v',v:'f',s:'z',z:'s',b:'dp',p:'b',m:'n',n:'m'}[l]||'';
      const rest=some([...new Set(B.letters.map(x=>x[0]))].filter(x=>x!==l&&!alike.includes(x)),choices()-1);
      return{id:'letter '+w,ask:[B.say.letter(w)],prompt:still(w),cards:shuffle([l,...rest]).map(x=>({text:x,letter:true,ok:x===l})),names:false,after:[B.say.of(w)]};
    },
    read(){
      const w=any(B.reads);if(past('read '+w))return;const near=B.reads.filter(x=>x!==w&&(x[0]===w[0]||x.length===w.length)),rest=some(near.length>=choices()-1?near:B.reads.filter(x=>x!==w),choices()-1);
      return{id:'read '+w,ask:[B.say.read],prompt:{ratio:2,draw(c,W,H){write(c,w,W/2,H*.5,Math.min(H*.62,W*1.5/w.length),'#154ca3')}},cards:pics([w,...rest],w),names:false,after:[B.name(w)],bare:true};
    },
    spell(){
      const [ok,...no]=any(B.spell);if(past('spell '+ok))return;
      return{id:'spell '+ok,ask:[B.say.word('')],prompt:still(ok),cards:shuffle([ok,...no]).map(x=>({text:x,ok:x===ok})),names:false,after:[B.name(ok)]};
    },
    rhyme(){
      const [a,ok,no]=any(B.rhymes);if(past('rhyme '+a))return;
      return{id:'rhyme '+a,ask:[B.say.rhyme(a)],prompt:still(a),cards:pics([ok,...some(no.split(' '),choices()-1)],ok),after:[B.say.rhymed(a,ok)]};
    },
    clap(){
      const [w,n]=any(B.claps);if(past('clap '+w))return;
      return{id:'clap '+w,ask:[B.say.clap(w)],prompt:still(w),cards:[1,2,3,4].slice(0,Math.max(3,n)).map(i=>({text:String(i),say:B.numbers[i],ok:i===n,dots:i})),names:false,after:[]};
    },
    sum(){
      const l=level(),top=l<6?5:l<7?10:20,minus=l>=6.3&&Math.random()<.4,total=whole(l<5.5?2:4,top),a=minus?total:whole(1,total-1),b=minus?whole(1,Math.max(1,Math.min(total-1,9))):total-a,n=minus?a-b:total,w=any(B.counts[place()]);
      const text=(c,W,y,s)=>write(c,a+(minus?' − ':' + ')+b+' = ?',W/2,y,s);let p;
      if(a+(minus?0:b)>12)p={ratio:2.3,draw:(c,W,H)=>text(c,W,H/2,H*.42)};
      else if(minus){const items=scatter(a,600,290,0,110);items.slice(-b).forEach(i=>{i.away=true});p=crowd(w,items,1.5,(c,W)=>text(c,W,58,84))}
      else p=crowd(w,[...scatter(a,270,280,10,115),...scatter(b,270,280,320,115)],1.5,(c,W)=>{text(c,W,58,84);write(c,'+',W/2,255,90,'#e8372c')});
      return{id:'sum '+a+(minus?'-':'+')+b,ask:[{say:B.numbers[a]},{say:minus?B.say.minus:B.say.plus,show:false},{say:B.numbers[b],show:false},minus?B.say.left:B.say.together],show:minus?B.say.left:B.say.together,prompt:p,cards:numbers(n,0,Math.min(20,Math.max(n+3,5))),names:false,hint:p.count,after:[B.numbers[n]]};
    },
    clock(){
      const half=level()>=7&&Math.random()<.5,h=whole(1,12),told=i=>half?B.say.halfpast(i):B.say.hour(i);if(past('clock '+h+half))return;
      const list=[h,...some([1,2,3,4,5,6,7,8,9,10,11,12].filter(i=>i!==h),choices()-1)];
      return{id:'clock '+h+half,ask:[B.say.clock],prompt:{ratio:1,draw:(c,W,H)=>clockFace(c,W/2,H/2,H*.46,half?h+11:h,half?30:0)},cards:shuffle(list).map(i=>({text:half?'half '+i:i+' uur',say:told(i),ok:i===h})),after:[told(h)]};
    },
    candles(){
      const l=level(),top=l<3.7?3:5,n=whole(1,top);if(past('candles '+n))return;
      return{id:'candles '+n,ask:[B.say.candles()],prompt:cakeOf(n),cards:numbers(n,1,top),after:[]};
    }
  };
  function box(c,x,y,s,fill='#ffffff'){c.beginPath();c.roundRect(x-s/2,y-s/2,s,s,s*.2);c.fillStyle=fill;c.fill();c.lineWidth=5;c.strokeStyle='#9cc7ee';c.stroke()}
  const crowdCard=(w,n)=>{const items=scatter(n,440,380);return{wide:true,draw(c,W,H){const k=Math.min(W/470,H/400);c.save();c.translate(W/2-220*k,H/2-190*k);c.scale(k,k);items.forEach(i=>{c.save();c.translate(i.x,i.y);c.rotate(i.r);card(c,w,0,0,i.s);c.restore()});c.restore()}}};
  // From which level to which level a kind is asked, and how often in each place.
  const span={pick:[3,9],find:[3,9],count:[3,8],most:[3,5.4],colour:[3,5],shape:[3,6],number:[3.8,8],after:[5,9],biggest:[6,9],pairs:[4.5,9],young:[4,7.5],twins:[3,5.5],cases:[5.6,9],rows:[4,9],size:[3.8,7],pattern:[4,9],gone:[4,9],odd:[4,8],shadow:[3,6],noise:[3,6.5],letter:[5,9],read:[5.8,9],spell:[6.2,9],rhyme:[5,9],clap:[5,8],sum:[5,9],clock:[5.8,9],candles:[3,5.5]};
  const weight={
    straat:{pick:5,find:3,count:2,colour:1,shape:1,number:2,after:1,pairs:2,odd:1,size:1,biggest:1,noise:1,most:1},
    speeltuin:{pick:5,find:3,count:2,most:2,size:2,rows:2,sum:1,shadow:1,odd:1,pairs:1,clap:1},
    school:{pick:4,find:2,letter:3,read:3,spell:2,rhyme:2,clap:1,sum:3,clock:3,number:2,after:1,cases:2,pattern:1,count:1,shape:1,colour:1,twins:1},
    apenstad:{pick:5,find:2,colour:2,shape:2,pattern:3,gone:3,noise:2,candles:1,twins:2,count:1,sum:1,pairs:1},
    boerderij:{pick:5,find:3,young:2,noise:3,shadow:2,count:2,most:1,rows:1,sum:1,odd:1,twins:1}
  };
  function make(last,want){
    const l=level(),w=weight[place()],open=Object.keys(w).filter(k=>k!==last&&l>=span[k][0]&&l<=span[k][1]);
    for(let i=0;i<60;i++){
      let r=Math.random()*open.reduce((s,k)=>s+w[k],0),kind=want||open.find(k=>(r-=w[k])<=0)||'pick';
      const q=kinds[kind]();
      if(q&&(!past(q.id)||i>30||want))return{kind,mode:'one',...q};
    }
    // Everything was asked lately: then a question may come back.
    E.forget();return{mode:'one',kind:'count',...kinds.count()};
  }
  const ages=()=>({kind:'age',id:'age',mode:'one',ask:[B.lines.age],cards:[3,4,5,6,7].map(n=>({age:n,say:B.numbers[n],ok:true,draw:(c,W,H,t)=>{E.cake(c,W/2,H*.72,W*.8,n,t||0);write(c,String(n),W/2,H*.86,H*.24,'#e8372c')}})),after:[]});
  return{make,ages,kinds:Object.keys(kinds),span,weight,write,clockFace};
};
