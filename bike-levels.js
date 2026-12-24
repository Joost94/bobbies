'use strict';
// Fietsen: the ten worlds and their sixty rides. Every ride is drawn from left to right with the pen of bike-ride.js.
// A star is always within reach: 1 lies on the way or asks for one jump, 2 asks for a double jump or a clever route.
const BikeLevels=(()=>{
  const worlds=[
    {id:'bloemen',name:'Bloemenland',color:'#3fa63a',look:{
      dust:'#dcc09a',pool:'water',midLine:330,horizon:575,floor:'#7cc242',ink:'#4a2412',
      crash:{kind:'hooi',w:130,h:84},bump:{kind:'bult',w:96,h:58},friend:{kind:'koe',k:.62},boat:{kind:'boot',w:290},
      turning:[{name:'wieken',x:1330,y:60,k:.86,speed:.35}],
      decor:[{name:'boom2',every:1500,size:[.85,1.05],wide:120,back:2,sink:12},{name:'boom1',every:1250,size:[.8,1.05],wide:120,back:2,sink:12},{name:'struik',every:620,size:[.7,1.05],wide:70,back:1,sink:10},
        {name:'bloem',every:330,size:[.62,.86],wide:60,sink:12,steep:.3},{name:'hek',every:1700,size:[.9,1],wide:90,sink:9,steep:.12}]},
     levels:[
      {name:'Op weg!',build:b=>b.flat(360).row(4).flat(300).hill(560,64).star(95,-280).flat(260).row(3).flat(230).hill(640,96).flat(240).hop(1).flat(560).crash().flat(460)
        .waves(3,420,52).row(9,95,126,-1200).flat(340).hop().flat(420).friend(60).flat(260).hill(700,120).flat(300).arc2().flat(700).hill(520,70).row(4).flat(250)},
      {name:'Over de sloot',build:b=>b.flat(420).row(3).flat(330).gap(150).flat(560).hill(520,70).flat(240).gap(180,{star:1}).flat(620).row(4).flat(250).gap(165,{up:36}).flat(440).gap(165,{up:36}).flat(420)
        .star(95,-120).down(520,72).flat(320).gap(200).flat(420).friend(-40).flat(260).arc2().flat(700).gap(250,{balloons:5}).flat(420)},
      {name:'Hooi, hooi, hooi!',build:b=>b.flat(420).crash().flat(420).crashes(2,250).flat(720).hill(600,80).flat(280).hop().deck(260,112,640,{},p=>p.row(3,95,70,40).crash(330).star(95,540)).flat(1100)
        .crashes(3,210).flat(900).kick(240,72).flat(20).gap(260,{sign:false,v:380}).land(300,72).flat(420).hop(1).flat(520).arc2(3).flat(330).crashes(4,190).flat(1050)},
      {name:'Bootje varen',build:b=>b.flat(420).row(3).flat(300).boat(1000,0,{balloons:5}).flat(520).hill(560,80).flat(260).hop(1).flat(560).boat(900,0,{star:.5}).flat(460).crash().flat(380).gap(180).flat(520)
        .waves(2,460,60).flat(260).pads(3,{balloon:true}).flat(420).boat(1100,0,{balloons:6}).flat(220).arc2().flat(640)},
      {name:'Boing!',build:b=>b.flat(420).row(3).flat(300).spring(1080,0,{star:1,balloons:3}).flat(760).hill(520,60).flat(260).spring(1080,0,{balloons:3}).deck(250,300,560,{},p=>p.row(6,95,80,40)).flat(1150)
        .crash().flat(420).spring(1080,0,{balloons:2}).deck(260,290,330,{},p=>p.row(3,95,80,40)).deck(720,380,330,{},p=>p.star(95,180)).flat(1300).gap(170).flat(420).friend(-60).spring(1080,120,{balloons:3}).flat(900).crash().flat(380).spring(1200,0,{balloons:4,star:1}).flat(900).hill(520,80).flat(200)},
      {name:'De looping',build:b=>b.flat(420).row(3).hill(620,100).flat(300).boost().flat(270).loop(235).flat(520).star(95,-160).hill(560,80).flat(280).crash().flat(340).kick(240,74).gap(330,{sign:'snel',v:400,star:1}).land(320,74).flat(480)
        .boost().flat(260).loop(250).flat(420).gap(180).flat(520).spring(1080,0,{balloons:3}).deck(260,300,420,{},p=>p.star(95,300)).flat(1100).boost().flat(250).loop(235).loop(235).flat(620)}
     ]},
    {id:'herfst',name:'Herfstbos',color:'#d9762a',look:{
      dust:'#dc9a4c',pool:'water',midLine:420,horizon:640,floor:'#d9a13c',mist:'rgba(255,240,214,.34)',haze:'rgba(255,238,208,.24)',post:['#a87848','#6b4526','#3a2010'],
      crash:{kind:'bladeren',w:190,h:96},bump:{kind:'egel',w:76,h:50},friend:{kind:'uil',k:.8},boat:{kind:'boot',w:310,level:22},wind:'blad',
      decor:[{name:'boom1',every:1200,size:[.8,1.05],wide:120,back:2,sink:12},{name:'boom2',every:1500,size:[.85,1.05],wide:120,back:2,sink:12},{name:'boom3',every:1350,size:[.85,1.05],wide:100,back:2,sink:10},
        {name:'struik',every:640,size:[.75,1.05],wide:70,back:1,sink:10},{name:'plant',every:420,size:[.6,.85],wide:60,sink:10,steep:.3}]},
     levels:[
      {name:'Bladerhopen',build:b=>b.flat(400).row(3).flat(200).crash().flat(480).waves(2,460,70).crashes(2,300,{}).flat(760).hop(1).flat(560).hill(760,140).crash(-380).star(210,-380).flat(420).crash().flat(360).crash().flat(420).friend(-60)
        .deck(240,120,520,{},p=>p.crash(270).row(2,95,80,20)).flat(1020).arc2().flat(660).waves(3,400,60).flat(260)},
      {name:'Op het vlot',build:b=>b.flat(420).row(3).flat(280).boat(900,0,{balloons:5}).flat(480).pads(4,{balloon:true,w:170}).flat(520).hop(1).flat(520).crash().flat(380).boat(1000,0,{star:.45}).flat(420).gap(180).flat(480)
        .pads(5,{w:160,zig:46,star:2,balloon:true}).flat(620)},
      {name:'De holle boom',build:b=>b.flat(420).row(3).flat(440).prop('holte').star(95,0).flat(560).hill(560,80).flat(340).crash().flat(520).prop('holte').row(4,95,70,-140).deck(-216,238,430,{skin:'geen'},p=>p.row(3,95,80,60)).flat(760).hop().flat(560)
        .spring(1080,0,{balloons:2}).flat(420).prop('holte').deck(-216,238,430,{skin:'geen'},p=>p.star(95,240)).flat(900).gap(190).flat(560).prop('holte').prop('holte',470).row(8,95,80,-90).flat(1040).arc2().flat(700)},
      {name:'Hangbruggen',build:b=>b.flat(420).row(3).flat(260).on('deck').dip(700,70).row(6,95,90,-620).on('soil').flat(480).hop(1).flat(480).on('deck').dip(820,90).on('soil').flat(380).pads(4,{moves:'fall',w:170,space:58}).flat(560)
        .crash().flat(380).on('deck').dip(620,60).star(235,-310).dip(620,60).on('soil').flat(420).friend(-60).pads(5,{moves:'fall',w:160,space:62,up:90,star:3,high:240}).flat(420).down(480,90).flat(300)},
      {name:'Vliegende blaadjes',build:b=>b.flat(420).row(3).flat(300).wind(230,420).row(3,300,70,20).flat(280).deck(0,330,560,{},p=>p.row(5,95,90,40)).flat(1050).hill(520,70).flat(240).wind(230,520,{}).flat(250).deck(0,420,360,{},p=>p.star(95,200)).deck(560,330,360,{},p=>p.row(3,95,90,40)).flat(1500)
        .gap(520,{sign:false,pool:false,balloons:false,deep:520}).wind(380,440,{dx:-440}).star(420,-250).flat(520).crash().flat(420).wind(260,460).flat(260).deck(0,380,420,{},p=>p.row(4,95,90,20)).deck(640,250,460,{},p=>p.crash(300)).flat(1260).friend(-60).hill(560,80).flat(260).hop(1).flat(560).crashes(2,260).flat(720)},
      {name:'Wippen maar!',build:b=>b.flat(420).row(3).flat(280).seesaw().flat(520).hill(560,80).flat(260).hop(1).flat(520).seesaw(520,{h:120}).flat(420).crash().flat(420).boost().flat(260).loop(235).flat(520).star(95,-200).seesaw(430).flat(300)
        .gap(190).flat(480).steps(3,420,60).arc2(3,{dx:-40}).flat(560).down(620,180).flat(420)}
     ]},
    {id:'strand',name:'Strand',color:'#1fa7cf',look:{
      dust:'#f6e0a8',pool:'zee',midLine:330,horizon:562,lift:.24,floor:'#f3dca6',mist:'rgba(255,248,224,.22)',mud:'zand',post:['#e0c08a','#a8804a','#5a3a18'],
      crash:{kind:'kasteel',w:120,h:120},bump:{kind:'krab',w:96,h:62},friend:{kind:'zeehond',k:.8},boat:{kind:'boot',w:270},
      decor:[{name:'parasol1',every:1300,size:[.95,1.15],wide:100,back:2,sink:10},{name:'parasol2',every:1500,size:[.95,1.15],wide:100,back:2,sink:10},{name:'huisje1',every:1900,size:[1,1.15],wide:100,back:2,sink:8,turn:false,steep:.12},{name:'huisje2',every:2100,size:[1,1.15],wide:100,back:2,sink:8,turn:false,steep:.12},
        {name:'gras',every:460,size:[.7,1],wide:60,sink:9},{name:'stoel',every:1200,size:[.85,.95],wide:60,sink:8,steep:.12}]},
     levels:[
      {name:'Zandkastelen',build:b=>b.flat(420).crash().flat(420).hill(560,80).flat(240).crashes(2,260).flat(700).hop(1).flat(560).waves(2,500,80).star(95,-250).flat(280).crash().flat(360).friend(0).flat(220).deck(200,118,560,{},p=>p.crash(200).crash(420)).flat(1050)
        .gap(180).flat(420).arc2().flat(620).crashes(3,200).flat(900)},
      {name:'Luchtbedden',build:b=>b.flat(420).row(3).flat(280).pads(3,{balloon:true}).flat(540).hill(560,90).flat(240).pads(4,{balloon:true,star:2}).flat(520).crash().flat(420).hop(1).flat(520).pads(5,{space:86,zig:40,balloon:true}).flat(480).friend(-60)
        .pads(4,{space:80,up:70,star:3,high:250}).flat(380).down(420,70).flat(360)},
      {name:'De reuzeneend',build:b=>b.flat(420).row(3).flat(300).boat(1200,0,{balloons:6}).flat(540).crash().flat(380).hill(620,100).flat(260).boat(1100,0,{star:.5}).flat(420).zone('slow',300).flat(420).hop(1).flat(520).pads(2,{balloon:true}).flat(360)
        .boat(1300,0,{balloons:7}).flat(300).arc2().flat(700)},
      {name:'Strandballen',build:b=>b.flat(420).row(3).flat(280).spring(1080,0,{balloons:3}).flat(560).spring(1080,0,{star:1}).flat(700).crash().flat(420).gap(190).flat(440).spring(1080,0,{balloons:2}).deck(260,280,300,{},p=>p.spring(980,170,{balloons:3})).deck(840,430,380,{},p=>p.star(95,210)).flat(1500)
        .bump().flat(420).hill(560,80).flat(260).gap(620,{sign:'spring',balloons:false}).spring(1140,-690,{far:1.7,balloons:5}).flat(520).hop(1).flat(560)},
      {name:'Duinen',build:b=>b.flat(420).row(3).flat(200).hill(900,190).row(5,95,120,-760).flat(200).zone('slow',340).flat(260).hill(1000,240).star(230,-500).flat(300).boost().flat(260).hill(700,130).hill(700,130).flat(420).gap(200).flat(420).zone('slow',380).row(4,95,90,-370).flat(300)
        .up(700,200).flat(260).hop(1).flat(420).down(900,240).flat(240).kick(240,76).gap(420,{sign:'snel',v:520,star:1,balloons:5}).land(320,76).flat(560)},
      {name:'Springvloed',build:b=>b.flat(420).row(3).flat(280).pads(3,{balloon:true}).flat(420).boost().flat(260).loop(235).flat(500).boat(900,0,{balloons:4}).flat(380).spring(1080,0,{star:1,balloons:3}).flat(760).crashes(2,240).flat(660).pads(4,{zig:50,balloon:true}).flat(420)
        .kick(240,76).gap(360,{sign:'snel',v:430,star:1}).land(320,76).flat(480).boat(1000,0,{star:.55,balloons:4}).flat(460).boost().flat(250).loop(250).flat(620)}
     ]},
    {id:'stad',name:'Stad',color:'#7a6ad0',look:{
      dust:'#d6d2da',pool:'schuim',midLine:430,horizon:606,floor:'#cfc4b8',mist:'rgba(240,240,255,.34)',post:['#9aa6b8','#5f6b80','#2a3040'],
      crash:{kind:'dozen',w:130,h:130},bump:{kind:'pion',w:58,h:62},friend:{kind:'kat',k:.8},up:{kind:'bak',w:280},fly:{kind:'kraan',w:290},boat:{kind:'kraan',w:290,pool:null,arc:40},loop:'looping',ropes:{kraan:[0],bak:[-130,130],color:'#4a4456'},
      decor:[{name:'boom1',every:1200,size:[.85,1],wide:100,back:2,sink:7,steep:.1},{name:'boom2',every:1400,size:[.9,1.05],wide:100,back:2,sink:7,steep:.1},{name:'lantaarn',every:760,size:[1,1.1],wide:50,back:1,sink:7,steep:.1},
        {name:'bank',every:1300,size:[.8,.9],wide:80,back:1,sink:7,steep:.06},{name:'bloembak',every:900,size:[.75,.85],wide:70,back:1,sink:7,steep:.06},{name:'duif',every:1100,size:[.5,.6],wide:40,sink:6,steep:.1}]},
     levels:[
      {name:'Van dak naar dak',build:b=>b.flat(420).row(3).flat(300).gap(170,{up:30}).flat(460).gap(180,{up:40}).flat(440).crash().flat(380).gap(190,{up:-60,star:1}).flat(520).gap(180,{up:50}).flat(420).hop(1).flat(440).gap(230,{up:-90}).flat(520).friend(-60)
        .crashes(2,230).flat(620).gap(180,{up:60}).flat(380).gap(180,{up:60}).flat(380).arc2().flat(520).gap(300,{up:-160,balloons:5}).flat(520)},
      {name:'Het skatepark',build:b=>b.flat(420).row(3).flat(260).bowl(900,150).row(6,95,110,-780).flat(320).hop(1).flat(420).bowl(1000,190).star(95,-500).flat(300).kick(230,74).gap(300,{sign:'snel',v:380}).land(300,74).flat(420).boost().flat(260).loop(235).flat(440)
        .bowl(860,150).flat(260).crash().flat(360).bowl(860,150).flat(180).arc2().flat(700)},
      {name:'De hijskraan',build:b=>b.flat(420).row(3).flat(300).fly(1000,160,{balloons:5}).flat(420).crash().flat(380).gap(180).flat(420).hop(1).flat(420).lift(320).flat(420).row(3,95,70,-260).gap(200).flat(380).fly(1200,-240,{star:.5,balloons:4}).flat(520).spring(1080,0,{balloons:3}).deck(260,300,420,{},p=>p.star(95,300)).flat(1000)
        .down(560,160).flat(360)},
      {name:'Looping, looping!',build:b=>b.flat(420).row(3).flat(200).boost().flat(260).loop(235).flat(420).hop(1).flat(420).boost().flat(260).loop(220).loop(260).flat(520).crash().flat(360).gap(190).flat(420).star(95,-200).boost().flat(260).loop(300).flat(560)
        .kick(230,74).gap(340,{sign:'snel',v:410,star:1}).land(300,74).flat(380).boost().flat(260).loop(220).loop(220).loop(220).flat(620)},
      {name:'Trappen en daken',build:b=>b.flat(420).row(3).flat(260).steps(4,320,62).flat(260).deck(200,120,420,{},p=>p.row(4,95,90,30)).deck(760,220,420,{},p=>p.row(4,95,90,30)).deck(1320,320,360,{},p=>p.star(95,200)).flat(1750).crash().flat(320).gap(200,{up:-120}).flat(420).gap(200,{up:-128}).flat(420)
        .hop(1).flat(420).steps(3,330,70).flat(200).gap(180).flat(320).crashes(2,240).flat(640).star(235,-140).down(900,210).flat(420)},
      {name:'Stuntshow',build:b=>b.flat(420).row(3).flat(260).boost().flat(240).kick(240,80).gap(380,{sign:'snel',v:500,balloons:5}).land(320,80).flat(420).crash().flat(360).spring(1080,0,{balloons:3}).deck(260,300,520,{},p=>p.row(3,95,90,30).boost(420)).flat(300).deck(700,300,360,{},p=>p.star(95,240)).flat(1250)
        .boost().flat(260).loop(250).flat(420).crashes(2,230).flat(660).bowl(920,170).flat(260).hop(1).flat(420).cannon(1300,{star:.55}).flat(560).boost().flat(240).kick(240,84).gap(460,{sign:'snel',v:560,balloons:6}).land(340,84).flat(420).friend(-60).boost().flat(260).loop(220).loop(270).flat(460).crashes(3,200).flat(860)}
     ]},
    {id:'sneeuw',name:'Sneeuwberg',color:'#4a8fe0',look:{
      dust:'#ffffff',pool:'ijswater',midLine:430,horizon:636,floor:'#eef5ff',mist:'rgba(214,232,255,.34)',shade:'rgba(38,58,140,.05)',deep:'rgba(24,34,110,.5)',ink:'#34508f',post:['#a87848','#6b4526','#3a2010'],
      crash:{kind:'sneeuwpop',w:100,h:130},bump:{kind:'ballen',w:96,h:56},friend:{kind:'pinguin',k:.8},boat:{kind:'boot',w:320,level:24},fly:{kind:'gondel',w:280,arc:0},ropes:{color:'#4a5478'},
      decor:[{name:'den1',every:900,size:[.75,1],wide:110,back:2,sink:12},{name:'den2',every:1100,size:[.75,1],wide:110,back:2,sink:12},{name:'struik',every:800,size:[.75,1],wide:70,back:1,sink:10},{name:'iglo',every:2600,size:[1,1.15],wide:120,back:1,sink:9,turn:false,steep:.12}]},
     levels:[
      {name:'De berg af',build:b=>b.flat(420).row(3).down(700,130).flat(240).hop(1).down(620,120).flat(260).crash().down(760,170).flat(200).gap(200).down(560,110).star(95,-200).flat(300).crashes(2,250).flat(600).down(900,220).waves(3,420,60).row(9,95,130,-1230).flat(320).friend(-80).arc2().flat(700)},
      {name:'IJsbaan',build:b=>b.flat(420).row(3).flat(200).zone('ice',700).row(6,95,100,-660).flat(380).hill(560,80).flat(200).zone('ice',600).hop(1,{dx:-330}).flat(420).gap(220,{v:380}).zone('ice',460).flat(320).crash().flat(300).zone('ice',900).crash(-600).crash(-200).flat(420)
        .up(420,90).zone('ice',420).gap(300,{v:420,star:1,up:-90}).zone('ice',500).flat(200).arc2().flat(640)},
      {name:'IJsschotsen',build:b=>b.flat(420).row(3).flat(260).pads(3,{balloon:true}).flat(460).boat(1000,0,{balloons:5}).flat(420).hop(1).flat(440).pads(5,{space:76,balloon:true,star:2}).flat(420).crash().flat(360).pads(4,{zig:56,space:80,balloon:true}).flat(420).friend(-60).boat(1100,0,{star:.5}).flat(520)},
      {name:'De gondel',build:b=>b.flat(420).row(3).flat(260).fly(1000,420,{balloons:6}).flat(420).crash().flat(300).down(700,150).flat(240).hop(1).flat(420).gap(200,{up:-60}).down(620,150).flat(420).fly(1200,520,{star:.6,balloons:5}).flat(360).zone('ice',380).kick(230,70).gap(380,{sign:'snel',v:470,star:1,balloons:5}).land(320,70).down(900,260).flat(420)},
      {name:'De reuzensneeuwbal',build:b=>b.flat(420).row(3).flat(360).chase('sneeuwbal').flat(500).down(900,200).row(6,95,120,-800).flat(260).crash().waves(2,460,70).flat(200).hop(1).flat(360).crash().down(900,220).waves(3,440,70).star(95,-660).flat(260).crashes(2,300).flat(760).down(620,130).flat(300).calm().flat(420).arc2().flat(700)},
      {name:'Schansspringen',build:b=>b.flat(420).row(3).down(700,190).flat(140).kick(240,82).gap(420,{sign:'snel',v:560,balloons:5}).land(420,110).flat(420).hop(1).flat(380).lift(260,{kind:'gondel',w:280,sprite:'gondel'}).flat(320).down(800,240).flat(140).kick(250,90).gap(520,{sign:'snel',v:620,balloons:6}).land(480,150).flat(420).crash().flat(300)
        .down(900,280).flat(120).boost().flat(140).kick(260,96).gap(640,{sign:'snel',v:700,star:1,balloons:7}).land(520,170).flat(480).star(95,-200).flat(260)}
     ]},
    {id:'dino',name:'Dinoland',color:'#2f9d5a',look:{
      dust:'#d2a878',pool:'modder',midLine:440,horizon:618,floor:'#6bb036',mist:'rgba(232,248,214,.34)',post:['#b98a3a','#7f5a20','#3a2a0c'],
      crash:{kind:'nest',w:150,h:84},bump:{kind:'schild',w:130,h:64},friend:{kind:'babydino',k:.86},boat:{kind:'dino',w:240,level:150},wind:'stoom',ribbon:'deck',
      decor:[{name:'varenboom1',every:1300,size:[.8,1],wide:120,back:2,sink:12},{name:'varenboom2',every:1200,size:[.85,1.05],wide:110,back:2,sink:12},{name:'varen',every:520,size:[.6,.95],wide:70,back:1,sink:12},{name:'blad',every:560,size:[.6,.85],wide:60,sink:10,steep:.3},{name:'babydino2',every:3200,size:[.7,.8],wide:60,sink:6,steep:.12}]},
     levels:[
      {name:'Voetstappen',build:b=>b.flat(420).row(3).flat(240).waves(2,520,90).flat(240).crash().flat(420).hop(1).flat(480).bump().flat(480).hill(760,150).star(95,-380).flat(280).crashes(2,260).flat(680).gap(190).flat(420).friend(-40).deck(240,120,520,{},p=>p.row(3,95,80,20).crash(380)).flat(1000).bump().flat(420).arc2().flat(700)},
      {name:'Rijden op een dino',build:b=>b.flat(420).row(3).flat(300).boat(1200,0,{balloons:6}).flat(520).crash().flat(360).hop(1).flat(460).hill(560,90).flat(240).boat(1300,0,{star:.5,balloons:5}).flat(420).gap(190).flat(460).bump().flat(480).boat(1100,0,{balloons:5}).flat(300).arc2().flat(700)},
      {name:'Geisers',build:b=>b.flat(420).row(3).flat(260).wind(170,430).row(2,320,80,0).flat(230).deck(0,330,460,{},p=>p.row(4,95,95,30)).flat(900).hop().flat(420).wind(170,520).flat(220).deck(0,430,380,{},p=>p.star(95,200)).flat(860).crash().flat(360).gap(560,{sign:false,balloons:false}).wind(360,430,{dx:-460}).star(420,-280).flat(560).boat(1100,0,{balloons:5}).flat(460).wind(170,500).flat(220).deck(0,410,740,{},p=>p.crash(330).row(3,95,80,470)).flat(1120)
        .wind(170,430).flat(220).deck(0,320,300,{},p=>p.row(3,95,80,20)).deck(440,240,300,{},p=>p.row(3,95,80,20)).flat(1100).hop(1).flat(560)},
      {name:'De brug valt!',build:b=>b.flat(420).row(3).flat(260).pads(4,{moves:'fall',w:170,space:56,balloon:true}).flat(480).crash().flat(360).on('deck').dip(640,60).on('soil').flat(380).hop(1).flat(420).pads(6,{moves:'fall',w:150,space:62,zig:30,balloon:true,star:3}).flat(480).bump().flat(420).gap(200).flat(380)
        .pads(6,{moves:'fall',w:150,space:60,up:170,star:5,high:240}).flat(320).down(620,170).flat(420)},
      {name:'De rollende rots',build:b=>b.flat(420).row(3).flat(360).chase('rotsblok').flat(480).down(820,170).row(6,95,110,-740).flat(220).hop(1).flat(380).crash().waves(2,480,80).flat(220).crash().down(820,180).star(95,-420).flat(220).crashes(2,320).flat(760).waves(3,420,64).flat(260).hill(760,150).crash(-380).flat(280).down(640,130).row(5,95,110,-560).flat(420).calm().flat(380).arc2().flat(700)},
      {name:'De vulkaan',build:b=>b.flat(420).row(3).flat(200).steps(4,360,70).flat(260).gap(200,{pool:'lava',star:1}).flat(420).steps(3,360,70).flat(200).pads(4,{moves:'fall',w:160,space:60,pool:'lava',balloon:true}).flat(380).spring(1080,0,{balloons:3}).deck(260,300,400,{},p=>p.star(95,260)).flat(960).crash().flat(300)
        .down(900,300).flat(120).boost().flat(160).kick(260,90).gap(560,{sign:'snel',v:640,pool:'lava',star:1,balloons:6}).land(460,130).flat(420).down(620,160).flat(420)}
     ]},
    {id:'snoep',name:'Snoepland',color:'#e8508f',look:{
      dust:'#ffcfe2',pool:'choco',midLine:420,horizon:606,floor:'#f59ac4',mist:'rgba(255,232,244,.3)',mud:'siroop',ink:'#4a1a2a',post:['#ffffff','#e0a8c4','#7a2450'],
      crash:{kind:'donuts',w:140,h:130},bump:{kind:'gom',w:120,h:44},friend:{kind:'koekman',k:.86},boat:{kind:'boot',w:300,level:46},loop:'looping',
      decor:[{name:'lolly1',every:1300,size:[.85,1.05],wide:110,back:2,sink:10},{name:'lolly2',every:1250,size:[.85,1.1],wide:100,back:2,sink:10},{name:'lolly3',every:1400,size:[.9,1.1],wide:100,back:2,sink:10},{name:'stok',every:900,size:[.8,1],wide:60,back:1,sink:9},{name:'cupcake',every:1500,size:[.85,1],wide:80,back:1,sink:7,turn:false,steep:.14},{name:'gompje',every:520,size:[.8,1.1],wide:50,sink:7,steep:.3}]},
     levels:[
      {name:'Donuts!',build:b=>b.flat(420).crash().flat(420).waves(2,480,76).flat(240).crashes(2,250).flat(700).hop(1).flat(500).hill(640,110).crash(-320).star(230,-320).flat(340).bump().flat(440).friend(-60).deck(220,118,640,{},p=>p.crash(210).crash(480)).flat(1150).gap(180).flat(420).arc2().flat(620).crashes(4,190).flat(1020)},
      {name:'Puddingsprong',build:b=>b.flat(420).row(3).flat(260).spring(1080,0,{balloons:3}).flat(600).spring(1080,0,{star:1}).flat(660).gap(600,{sign:'spring',balloons:false}).spring(1140,-670,{far:1.7,balloons:5}).flat(520).crash().flat(380).spring(1080,0,{balloons:2}).deck(260,290,260,{},p=>p.spring(1000,150,{balloons:3})).deck(830,440,420,{},p=>p.star(95,240)).flat(1550)
        .hop(1).flat(420).bump().flat(420).waves(2,460,74).flat(260).spring(1080,0,{balloons:3}).flat(680).friend(-60).crash(160).flat(520)},
      {name:'Chocoladerivier',build:b=>b.flat(420).row(3).flat(280).boat(1100,0,{balloons:6}).flat(480).hop(1).flat(460).gap(190).flat(420).crash().flat(380).boat(1000,0,{star:.5}).flat(420).hill(560,90).flat(220).pads(4,{w:170,balloon:true,star:3,high:240}).flat(480).boat(1200,0,{balloons:7}).flat(560)},
      {name:'Zuurstokloopings',build:b=>b.flat(420).row(3).flat(200).boost().flat(260).loop(235).flat(440).hop(1).flat(420).boost().flat(260).loop(250).loop(200).flat(480).crash().flat(380).waves(2,460,76).flat(260).gap(190).flat(420).boost().flat(260).loop(210).loop(210).loop(210).flat(480).friend(-60).crash(160).flat(500).boost().flat(240).kick(230,76).gap(360,{sign:'snel',v:470,star:1}).land(320,76).flat(380).star(95,-120).boost().flat(260).loop(300).flat(420).spring(1080,0,{balloons:3}).flat(760)},
      {name:'Plakkerige siroop',build:b=>b.flat(420).row(3).flat(200).zone('slow',420).row(4,95,90,-390).flat(320).boost().flat(300).hill(620,110).flat(260).zone('slow',380).flat(240).hop(1).flat(420).deck(200,120,900,{},p=>p.row(4,95,90,30).boost(480).star(95,820)).zone('slow',900).flat(460).gap(200).flat(320).zone('slow',300).flat(200).boost().flat(300)
        .kick(230,70).gap(330,{sign:'snel',v:470}).land(300,70).flat(420).arc2().flat(700)},
      {name:'De rollende lolly',build:b=>b.flat(420).row(3).flat(360).chase('snoepbal').flat(460).waves(2,460,76).crash().flat(300).down(820,180).row(6,95,110,-740).flat(200).hop(1).flat(360).crashes(2,300).flat(720).waves(3,430,70).star(95,-640).flat(220).down(700,150).flat(200).crash().flat(380).hill(780,150).row(4,95,110,-600).flat(240).crash().flat(300).down(640,140).flat(360).calm().flat(400).spring(1080,0,{star:1,balloons:3}).flat(800)}
     ]},
    {id:'tover',name:'Toverbos',color:'#8f4fe0',look:{
      dust:'#c4a8f4',pool:'tover',midLine:470,horizon:610,floor:'#287a78',mist:'rgba(60,36,130,.34)',shade:'rgba(20,8,60,.07)',deep:'rgba(12,4,50,.55)',ink:'#170d33',post:['#8a6ac0','#523a8a','#22123f'],
      crash:{kind:'pompoenen',w:160,h:110},bump:{kind:'pad',w:110,h:66},friend:{kind:'eenhoorn',k:.8},boat:{kind:'tapijt',w:320,pool:null,arc:130},fly:{kind:'tapijt',w:320,arc:150},wind:'ster',
      decor:[{name:'boom1',every:1500,size:[.8,1],wide:130,back:2,sink:10},{name:'boom2',every:1600,size:[.85,1],wide:130,back:2,sink:10},{name:'boom3',every:1550,size:[.8,1],wide:130,back:2,sink:10},{name:'paddo1',every:1300,size:[.7,1],wide:90,back:1,sink:8},{name:'paddo2',every:1000,size:[.7,1.05],wide:70,back:1,sink:8},{name:'paddo3',every:700,size:[.7,1],wide:50,sink:8},{name:'lampje',every:700,size:[.9,1.15],wide:50,sink:8,sway:.04},{name:'kristal',every:900,size:[.8,1.1],wide:50,sink:8}]},
     levels:[
      {name:'Paddenstoelen',build:b=>b.flat(420).row(3).flat(260).spring(1080,0,{balloons:3}).flat(620).crash().flat(380).spring(1080,0,{balloons:2}).deck(250,300,420,{},p=>p.star(95,220)).flat(900).hop(1).flat(440).bump().flat(440).hill(620,110).flat(260).spring(1150,0,{star:1,balloons:3}).flat(820).gap(200).flat(420).crashes(2,250).flat(680).friend(-60).flat(200)},
      {name:'Regenboogbrug',build:b=>b.flat(420).row(3).flat(260).on('regenboog').hill(1100,260).row(8,95,110,-990).on('soil').flat(420).hop(1).flat(420).crash().flat(360).on('regenboog').hill(900,200).dip(600,80).hill(900,240).star(230,-450).on('soil').flat(420).spring(1080,0,{balloons:3}).deck(260,300,900,{skin:'regenboog',curve:p=>p.hill(900,120)},p=>p.row(7,120,100,60)).flat(1500).arc2().flat(700)},
      {name:'Toverdeuren',build:b=>b.flat(420).row(3).flat(380).door(900,{up:260}).flat(120).hop(1).flat(420).crash().flat(480).door(1000,{up:-300}).row(4,95,90,-300).flat(260).gap(190).flat(520).deck(-60,238,360,{},p=>p.star(95,200)).flat(520).door(800,{up:320}).bump(0).flat(460).door(900,{up:-280}).flat(300).crash().flat(520).door(1000,{up:300}).row(4,95,90,-320).friend(-20).flat(520).door(900,{up:-300}).flat(200).arc2().flat(700)},
      {name:'Vliegend tapijt',build:b=>b.flat(420).row(3).flat(300).fly(1300,120,{balloons:7}).flat(440).crash().flat(360).hop(1).flat(420).gap(200,{up:-60}).flat(420).fly(1400,-60,{star:.5,balloons:6}).flat(420).spring(1080,0,{balloons:3}).flat(620).fly(1200,200,{star:.72,balloons:5}).flat(420).down(520,120).flat(420)},
      {name:'Toverwind',build:b=>b.flat(420).row(3).flat(260).wind(220,520).flat(240).deck(0,430,460,{skin:'regenboog'},p=>p.row(4,95,95,30)).deck(640,340,420,{},p=>p.row(4,95,90,20)).flat(1300).crash().flat(360).gap(760,{sign:false,balloons:false}).wind(560,440,{dx:-660}).star(430,-380).row(5,380,110,-640).flat(520).hop(1).flat(440).friend(-60).wind(220,470,{dx:120}).flat(580).deck(0,390,300,{},p=>p.row(3,95,80,20)).deck(470,280,300,{},p=>p.row(3,95,80,20)).deck(940,400,300,{skin:'regenboog'},p=>p.row(3,95,80,20)).flat(1480).crash().flat(380)
        .wind(220,600).flat(240).deck(0,520,360,{skin:'regenboog'},p=>p.star(95,220)).flat(900).bump().flat(460)},
      {name:'Naar het kasteel',build:b=>b.flat(420).row(3).flat(260).boost().flat(260).loop(235,{skin:'regenboog'}).flat(420).spring(1080,0,{balloons:3}).flat(1100).door(900,{up:240}).hop(1).flat(420).fly(1200,160,{balloons:6}).flat(380).crash().flat(320).on('regenboog').down(1100,340).on('soil').flat(200).boost().flat(200).kick(250,84).gap(420,{sign:'snel',v:560,star:1,balloons:5}).land(340,84).flat(420)
        .wind(200,430).flat(240).deck(0,330,420,{},p=>p.star(95,240)).flat(900)}
     ]},
    {id:'speelkamer',name:'Speelkamer',color:'#f08a1c',look:{
      dust:'#efe2cc',pool:'ballen',midLine:430,horizon:594,floor:'#4f9fb4',mist:'rgba(255,250,232,.28)',ink:'#3a2440',post:['#fff0d2','#dcbf8e','#5a3a24'],
      crash:{kind:'toren',w:120,h:170},bump:{kind:'knikkers',w:110,h:50},friend:{kind:'beer',k:.8},boat:{kind:'trein',w:290,rails:'spoor',under:50},fly:{kind:'trein',w:290},loop:'racebaan',ribbon:'racebaan',
      decor:[{name:'ringen',every:1300,size:[.85,1.05],wide:90,back:2,sink:7,turn:false,steep:.12},{name:'potloden',every:1200,size:[.85,1],wide:90,back:2,sink:7,steep:.12},{name:'robot',every:1700,size:[.85,1],wide:90,back:2,sink:7,turn:false,steep:.12},{name:'bal',every:900,size:[.7,1],wide:70,back:1,sink:7,steep:.1},{name:'blokken',every:1000,size:[.7,.85],wide:90,back:1,sink:7,turn:false,steep:.1},{name:'boeken',every:1400,size:[.85,1],wide:90,back:1,sink:7,steep:.08}]},
     levels:[
      {name:'Blokkentorens',build:b=>b.flat(420).crash().flat(420).steps(3,340,56).flat(220).crash().flat(380).hop(1).flat(420).gap(180).flat(380).crashes(3,220).flat(900).deck(-140,120,420,{},p=>p.row(4,95,90,30)).deck(420,225,420,{},p=>p.star(95,240)).flat(1150).down(480,170).flat(300).bump().flat(420).friend(-60).arc2().flat(620).crashes(2,240).flat(680)},
      {name:'Het racecircuit',build:b=>b.flat(420).row(3).on('racebaan').flat(160).boost().flat(260).loop(235).flat(460).hill(700,140).row(5,95,110,-640).boost().flat(260).loop(280).on('soil').flat(380).hop(1).flat(420).crash().flat(300).on('racebaan').boost().flat(200).kick(240,84).gap(420,{sign:'snel',v:560,star:1,skin:'racebaan',balloons:5}).land(340,84).flat(300)
        .boost().flat(260).loop(220).loop(220).dip(700,90).star(95,-350).on('soil').flat(420).friend(-60).crashes(2,250).flat(700).on('racebaan').boost().flat(240).hill(640,160).dip(640,110).hill(640,160).row(8,95,150,-1700).flat(200).boost().flat(260).loop(300).on('soil').flat(620)},
      {name:'De speeltrein',build:b=>b.flat(420).row(3).flat(280).boat(1200,0,{balloons:6}).flat(440).crash().flat(360).hop(1).flat(420).seesaw().flat(420).boat(1300,0,{star:.5,balloons:5}).flat(420).gap(190).flat(400).spring(1080,0,{balloons:3}).deck(260,300,460,{skin:'spoor'},p=>p.star(95,300)).flat(960).boat(1000,0,{balloons:5}).flat(500)},
      {name:'De ballenbak',build:b=>b.flat(420).row(3).flat(280).gap(200).flat(460).spring(1080,0,{balloons:3}).flat(600).gap(620,{sign:'spring',balloons:false}).spring(1140,-690,{far:1.7,balloons:5}).flat(480).hop(1).flat(420).pads(5,{moves:'swing',swing:46,w:160,space:80,balloon:true,star:3}).flat(440).crash().flat(360).kick(230,74).gap(330,{sign:'snel',v:410}).land(300,74).flat(360)
        .bump().flat(420).gap(240,{star:2,balloons:4}).flat(620)},
      {name:'Het reuzenrad',build:b=>b.flat(420).row(3).flat(280).wheel(230).flat(460).seesaw().flat(420).hop(1).flat(420).crash().flat(360).pads(3,{moves:'lift',swing:170,w:170,space:84,balloon:true}).flat(420).seesaw(520,{h:120}).star(330,-260).flat(420).gap(190).flat(420).wheel(260,{n:6,T:11}).flat(260).arc2().flat(700)},
      {name:'Het kanon',build:b=>b.flat(420).row(3).flat(300).cannon(1300,{star:.5}).flat(620).crash().flat(380).hop(1).flat(420).bump().flat(380).cannon(1500,{up:220}).flat(480).down(560,180).flat(260).boost().flat(260).loop(250).flat(420).crashes(2,240).flat(620).seesaw().flat(420).friend(-60).gap(190).flat(420).waves(2,460,72).flat(280).cannon(1700,{T:2.1,star:.42,balloons:9}).flat(620)}
     ]},
    {id:'ruimte',name:'Ruimte',color:'#3a4ad0',look:{
      dust:'#d8cef0',pool:null,midLine:430,horizon:625,floor:'#9a90c8',mist:'rgba(50,34,120,.3)',shade:'rgba(20,8,60,.07)',deep:'rgba(12,4,50,.55)',ink:'#231a4a',post:['#c9d2e6','#7f8bb0','#231a4a'],
      crash:{kind:'meteoren',w:140,h:130},bump:{kind:'slaper',w:110,h:64},friend:{kind:'alien',k:.84},boat:{kind:'boot',w:250,pool:null,arc:110},fly:{kind:'boot',w:250,arc:150},loop:'regenboog',ribbon:'magneet',wind:'ster',
      decor:[{name:'raket',every:2200,size:[1,1.15],wide:110,back:2,sink:7,turn:false,steep:.12},{name:'koepel',every:1900,size:[.85,1.05],wide:140,back:2,sink:8,turn:false,steep:.1},{name:'rots1',every:1300,size:[.7,1],wide:110,back:2,sink:14},{name:'rots2',every:900,size:[.7,1],wide:80,back:1,sink:12},{name:'maanplant1',every:800,size:[.7,.95],wide:60,back:1,sink:9},{name:'maanplant2',every:760,size:[.7,.95],wide:50,sink:9},{name:'vlag',every:2600,size:[.8,.9],wide:60,sink:7,steep:.12}]},
     levels:[
      {name:'Maanhuppels',g:.55,build:b=>b.flat(420).row(3).flat(300).hop(1).flat(720).hill(700,110).row(4,95,120,-600).flat(300).crash().flat(460).gap(320,{balloons:5}).flat(560).hill(800,170).star(330,-400).flat(420).friend(-40).bump().flat(620).gap(360,{balloons:5}).flat(560).arc2(4).flat(1050).waves(2,520,80).flat(300)},
      {name:'Kraters',g:.55,build:b=>b.flat(420).row(3).flat(240).bowl(1000,170).row(6,95,120,-860).flat(300).hop(1).flat(620).bowl(1100,230).star(95,-550).flat(260).gap(380,{balloons:5}).flat(480).crash().flat(420).bowl(900,160).crash(-450).flat(260).spring(900,0,{balloons:3}).flat(900).kick(240,70).gap(560,{sign:'snel',v:460,star:1,balloons:6}).land(340,70).flat(620)},
      {name:'De vliegende schotel',g:.55,build:b=>b.flat(420).row(3).flat(300).fly(1500,160,{balloons:8}).flat(480).crash().flat(420).hop(1).flat(640).fly(1300,-200,{star:.5,balloons:6,high:330}).flat(480).gap(340,{balloons:5}).flat(520).bump().flat(560).fly(1500,300,{star:.35,balloons:8,high:330}).flat(480).down(700,180).flat(420)},
      {name:'De magneetbaan',g:.55,build:b=>b.flat(420).row(3).flat(300).ribbon([[180,-10],[380,-90],[470,-280],[400,-470],[220,-520],[90,-420],[130,-250],[330,-130],[620,-40],[860,0]]).flat(480).hop(1).flat(560).ribbon([[200,-30],[380,-160],[460,-380],[640,-520],[900,-520],[1080,-400],[1130,-200],[1260,-50],[1480,0]]).flat(480).star(95,-160).crash().flat(460)
        .ribbon([[200,-10],[400,-80],[520,-260],[460,-460],[270,-520],[140,-400],[210,-220],[440,-120],[700,-200],[800,-400],[720,-590],[540,-620],[430,-500],[500,-330],[720,-180],[1000,-60],[1240,0]]).flat(420).gap(340,{star:1,balloons:5}).flat(700)},
      {name:'De regenboogweg',g:.55,build:b=>b.flat(420).row(3).flat(260).on('regenboog').waves(2,900,200).row(8,95,200,-1700).on('soil').flat(320).hop(1).flat(560).on('regenboog').up(700,220).boost().flat(300).loop(260).flat(420).down(800,260).star(95,-400).on('soil').flat(420).crash().flat(420).gap(360,{balloons:5}).on('regenboog').hill(900,240).dip(700,120).hill(900,260).arc2(4,{dx:-560}).on('soil').flat(760)},
      {name:'Naar huis!',g:.55,build:b=>b.flat(420).row(3).flat(260).crash().flat(420).boost().flat(280).loop(280).flat(440).fly(1300,200,{balloons:7}).flat(420).hop(1).flat(560).ribbon([[200,-20],[400,-120],[480,-320],[380,-500],[190,-500],[90,-340],[190,-170],[460,-60],[760,0]]).flat(420).gap(360,{balloons:5}).flat(420).cannon(1700,{T:2.6,star:.5,balloons:9}).flat(560)
        .spring(900,0,{balloons:3}).deck(420,300,560,{skin:'regenboog'},p=>p.star(95,340)).flat(1300).on('regenboog').down(1200,380).on('soil').flat(520)}
     ]}
  ];
  return {worlds};
})();
if(typeof module!=='undefined')module.exports=BikeLevels;
