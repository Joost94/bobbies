'use strict';
// Stickers share the game's original sprite rectangles and drawing routines.
// Coordinates in each drawing are centered in a 256 x 256 transparent square.
function makeAlbum(){
  const pages=[],catalog=new Map();
  function page(title){pages.push({title,keys:[]})}
  function add(key,label,draw){
    // A sheet shows nine stickers. Any more continue on a sheet of their own.
    if(pages.at(-1).keys.length===9)page(pages.at(-1).title+' 2');
    catalog.set(key,{label,draw});pages.at(-1).keys.push(key);
  }
  function picture(key,label){
    const box=atlas[key],ratio=box[5]/box[6];
    add(key,label,c=>sprite(c,key,0,0,218*Math.min(1,ratio)));
  }
  function zoom(c,k,draw){c.save();c.scale(k,k);draw();c.restore()}
  function portrait(key,title,file,rect){
    const h=219*Math.min(1,rect[3]/rect[2]);
    add(key,title,c=>frame(c,file,rect,0,h*.5,h));
  }
  function scene(file,title){
    add(file,title,c=>{
      const img=art[file],h=214*img.naturalHeight/img.naturalWidth;
      const scale=Math.min(1,210/h);c.scale(scale,scale);c.drawImage(img,-107,-h*.5,214,h);
    });
  }
  function people(prefix,title,draw){
    roles.forEach((name,i)=>add(prefix+i,name+' '+title,c=>draw(c,i)));
  }
  page('Vriendjes');
  roles.forEach((name,i)=>picture(avatars[i],name));
  picture('unicorn','Eenhoorn');picture('rabbit','Konijn');picture('squirrel','Eekhoorn');
  picture('star','Ster');add('rainbow','Regenboog',c=>rainbow(c,0,45,111));picture('sun','Zon');

  page('Ballonvliegen');
  picture('cat','Roze ballon');picture('pups','Blauwe ballon');picture('cloud','Wolk');
  people('up','met ballon',(c,i)=>hero(c,i,-18,109,[.99,1.08,1.12][i],0));
  people('down','zweeft',(c,i)=>hero(c,i,-18,110,1,1,1,0,-1));

  page('Speelmaatjes');
  for(const [pose,label] of ['staat klaar','rent','stapt'].entries())
    roles.forEach((name,i)=>portrait('pose'+pose+i,name+' '+label,'poses',poses[i][pose]));
  page('Feest');
  roles.forEach((name,i)=>portrait('pose3'+i,name+' juicht','poses',poses[i][3]));
  roles.forEach((name,i)=>portrait('face0'+i,name+' als astronaut','crew',crew[0][i]));
  scene('logo','Arwen en River');

  page('Dromenland');
  picture('turf','Bloemeneiland');
  for(const [i,type] of ['flag','lift','spring'].entries()){
    add('isle'+i,['Vlag','Vliegend eiland','Springplank'][i],c=>
      Rescue.island(c,{x:-98,w:196,index:2,type},i?-29:56,.3,i===1?3:2));
  }
  add('puff','Witte wolk',c=>puff(c,0,0,221,1));
  add('grumpy','Paars wolkje',c=>zoom(c,2.38,()=>Rescue.puffling(c,0,10,1,.6)));

  page('Bellenpret');
  for(const [i,color] of ['Roze','Blauwe','Paarse','Groene','Oranje'].entries())
    add('bubble'+i,color+' bel',c=>Bubbles.orb(c,0,0,102,i));
  for(const [i,name] of ['Dubbele ster','Schild','Klok'].entries())
    add('gem'+i,name,c=>Bubbles.gem(c,0,0,i,3.54));
  add('beam','Sterrenstraal',c=>zoom(c,1.9,()=>Bubbles.ray(c,0,-40,53)));

  page('Toverland');
  add('portal','Regenboogpoort',c=>zoom(c,.88,()=>Rescue.portal(c,0,85,0,false)));
  for(const [i,name] of ['Bloem','Lolly','Torentje'].entries())
    add('prop'+i,name,c=>zoom(c,i===2?.62:1.04,()=>Rescue.decoration(c,i+4,1,0,i===2?4:-28,34,i===2?150:86)));
  add('halo','Regenboogschild',c=>halo(c,0,0,99,1));
  add('shine','Fonkelster',c=>{sparkle(c,0,0,110,'#ffb300');sparkle(c,0,0,77,'#fff78c')});

  page('Ruimtereis');
  people('rocket','in de raket',(c,i)=>Space.ship(c,0,-4,1.35,i,.2,.4));
  for(const [i,name] of ['Konijn','Eekhoorn','Eenhoorn'].entries())
    add('pod'+i,name+' in de ruimte',c=>Space.pod(c,0,0,93,i,.9));
  picture('visitor','Ruimtevriendje');picture('helicopter','Helikopter');picture('plane','Vliegtuig');

  page('Actie');
  for(const [i,kind] of Space.hazards.entries())
    add(kind,['Ruimtesteen','Satelliet','Komeet','Onweerswolk','Vuurbal','Stekelbol'][i],c=>
      zoom(c,[2.8,1.95,1.75,2,1.56,2.2][i],()=>Space.obstacle(c,kind,0,[0,0,26,0,34,0][i],1.1)));
  add('heart','Hartje',c=>{
    shape(c,'M0 94 C-44 62 -113 11 -104 -41 C-96 -99 -32 -107 0 -62 C38 -111 99 -92 105 -41 Q116 13 0 94Z',
      band(c,0,-93,0,94,['#ff96ba','#ff255d','#cb0053']),'#c1165d',4);
    oval(c,-54,-55,19,10,'#fff9');sparkle(c,-78,-35,12,'white');
  });
  add('guard','Sterrenwapen',c=>{
    shape(c,'M0 -108 Q37 -83 96 -77 Q100 58 0 109 Q-100 58 -96 -77 Q-37 -83 0 -108Z','#ffbf23','#ed8709',5);
    shape(c,'M0 -80 L72 -58 Q69 37 0 78 Q-69 37 -72 -58Z','#198aff','#fff8c0',6);star(c,0,-7,84);
  });

  page('Katapult schieten');
  Sling.stickers.forEach(([key,label,draw])=>add(key,label,draw));

  page('Autoracen');
  Circuit.stickers.forEach(([key,label,draw])=>add(key,label,draw));

  page('Graven');
  Dig.stickers.forEach(([key,label,draw])=>add(key,label,draw));

  page('Politie en boefje');
  City.stickers.forEach(([key,label,draw])=>add(key,label,draw));

  page('Glijbaan');
  SlideGame.stickers.forEach(([key,label,draw])=>add(key,label,draw));

  page('Bobbie versieren');
  Dressup.stickers.forEach(([key,label,draw])=>add(key,label,draw));

  page('Bouwen');
  BlockArt.stickers.forEach(([key,label,draw])=>add(key,label,draw));

  page('Leren');
  Learn.stickers.forEach(([key,label,draw])=>add(key,label,draw));

  page('Fietsen');
  Bike.stickers.forEach(([key,label,draw])=>add(key,label,draw));

  page('Planeten');
  for(const [n,name] of ['Blauw','Roze','Oranje','Indigo','Rood','Groen'].entries()){
    add('planet'+n,'Planeet '+name,c=>{
      const w=900,px=w*.5+w*.32*(n%2?-1:1);
      const scale=(n%3===1?104:60)/(95+25*Math.sin(n*2));
      c.scale(scale,scale);c.translate(-px,0);planets(c,643+146*n,0,w);
    });
  }
  picture('moon','Maan');
  for(const i of [0,2]){
    add('fly'+i,(i?'Blauwe':'Rode')+' raket',c=>trafficSprite(c,32,-14,1.08,1,.4,i));
  }

  page('Prentjes');
  scene('garden','Tuin');scene('stars','Melkweg');scene('cover','Samen op avontuur');
  page('Spelletjes'); // card0 to card10
  games.forEach((_,i)=>add('card'+i,titles[i],c=>{
    c.beginPath();c.roundRect(-107,-97,214,194,23);c.clip();
    c.fillStyle=['#7ddcff','#90edfc','#ffcbff','#392680'][i]||'#98e9ff';c.fillRect(-107,-97,214,194);
    c.drawImage($('thumb'+i),-107,-97,214,194);
  }));
  return {pages,catalog};
}
