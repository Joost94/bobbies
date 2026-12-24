'use strict';
// Leren: the words, questions and facts. All Dutch text of the game that is read aloud stands here.
// The voice is recorded from exactly these texts, so run stem.py (leren-bron) after changing one.
const LearnBank=(()=>{
 // Pictures: spoken name, plural for counting, and the group it belongs to.
 const words={
  koe:['de koe','koeien','dier'],kalf:['het kalfje','kalfjes','dier'],geit:['de geit','geiten','dier'],geitje:['het geitje','geitjes','dier'],schaap:['het schaap','schapen','dier'],lam:['het lammetje','lammetjes','dier'],varken:['het varken','varkens','dier'],big:['het biggetje','biggetjes','dier'],
  kip:['de kip','kippen','dier'],haan:['de haan','','dier'],kuiken:['het kuiken','kuikens','dier'],eend:['de eend','eenden','dier'],eendje:['het eendje','eendjes','dier'],ezel:['de ezel','','dier'],konijn:['het konijn','konijnen','dier'],eekhoorn:['de eekhoorn','','dier'],
  kat:['de poes','','dier'],kitten:['het katje','','dier'],hond:['de hond','','dier'],egel:['de egel','','dier'],slak:['de slak','slakken','dier'],vogel:['de vogel','vogels','dier'],lieveheersbeestje:['het lieveheersbeestje','lieveheersbeestjes','dier'],mier:['de mier','mieren','dier'],bij:['de bij','bijen','dier'],vlinder:['de vlinder','vlinders','dier'],
  aap:['de aap','apen','dier'],papegaai:['de papegaai','','dier'],muis:['de muis','muizen','dier'],vis:['de vis','vissen','dier'],kikker:['de kikker','','dier'],olifant:['de olifant','','dier'],giraf:['de giraf','','dier'],leeuw:['de leeuw','','dier'],beer:['de beer','','dier'],
  appel:['de appel','appels','eten'],peer:['de peer','peren','eten'],aardbei:['de aardbei','aardbeien','eten'],banaan:['de banaan','bananen','eten'],wortel:['de wortel','wortels','eten'],brood:['het brood','','eten'],kaas:['de kaas','','eten'],melk:['de melk','','eten'],honing:['de honing','','eten'],ei:['het ei','eieren','eten'],ijsje:['het ijsje','ijsjes','eten'],lolly:['de lolly','lolly’s','eten'],tomaat:['de tomaat','tomaten','eten'],sla:['de sla','','eten'],pompoen:['de pompoen','','eten'],water:['het water','','eten'],taart:['de taart','','eten'],
  jas:['de jas','','kleren'],muts:['de muts','mutsen','kleren'],sok:['de sok','sokken','kleren'],trui:['de trui','','kleren'],broek:['de broek','','kleren'],want:['de want','','kleren'],schoen:['de schoen','','kleren'],laars:['de laars','','kleren'],slipper:['de slipper','','kleren'],paraplu:['de paraplu'],helm:['de helm'],
  auto:['de auto','auto’s','rijden'],fiets:['de fiets','fietsen','rijden'],bus:['de bus','bussen','rijden'],trein:['de trein','','rijden'],boot:['de boot','boten'],brandweerauto:['de brandweerauto','','rijden'],ziekenauto:['de ziekenauto','','rijden'],vliegtuig:['het vliegtuig'],step:['de step','','rijden'],tractor:['de tractor','','rijden'],
  huis:['het huis','huizen'],bed:['het bed'],stoel:['de stoel'],lamp:['de lamp'],sleutel:['de sleutel','sleutels'],lepel:['de lepel'],beker:['de beker'],tandenborstel:['de tandenborstel'],zeep:['de zeep'],handdoek:['de handdoek'],doos:['de doos'],klok:['de klok'],
  boek:['het boek','boeken','school'],potlood:['het potlood','potloden','school'],schaar:['de schaar','','school'],kwast:['de kwast','','school'],tas:['de tas','','school'],schoolbord:['het schoolbord','','school'],
  zon:['de zon'],maan:['de maan'],ster:['de ster','sterren'],regen:['de regen'],wolk:['de wolk'],wind:['de wind'],sneeuwpop:['de sneeuwpop'],lente:['de lente'],zomer:['de zomer'],herfst:['de herfst'],winter:['de winter'],boom:['de boom'],blad:['het blaadje','blaadjes'],roos:['de roos','rozen','plant'],bloem:['de bloem','bloemen','plant'],zonnebloem:['de zonnebloem','','plant'],zaadjes:['de zaadjes'],plantje:['het plantje','','plant'],nest:['het nest'],wol:['de wol'],
  rood:['rood licht'],oranje:['oranje licht'],groen:['groen licht'],stopbord:['het stopbord'],zebrapad:['het zebrapad'],autostoel:['de autostoel'],brievenbus:['de brievenbus'],brief:['de brief','brieven'],
  klokhuis:['het klokhuis'],krant:['de krant'],fles:['de shampoofles'],groenebak:['de groene bak'],blauwebak:['de blauwe bak'],oranjebak:['de oranje bak'],
  trommel:['de trommel','','muziek'],gitaar:['de gitaar','','muziek'],xylofoon:['de xylofoon','','muziek'],bal:['de bal','ballen','speelgoed'],emmer:['de emmer','','speelgoed'],zandkasteel:['het zandkasteel'],schommel:['de schommel'],glijbaan:['de glijbaan'],cadeau:['het cadeau','cadeaus'],
  blij:['blij'],verdrietig:['verdrietig'],boos:['boos'],bang:['bang'],slaperig:['slaperig'],
  oog:['het oog'],oor:['het oor'],neus:['de neus'],mond:['de mond'],hand:['de hand'],voet:['de voet'],kraan:['de kraan'],
  cirkel:['de cirkel','','vorm'],vierkant:['het vierkant','','vorm'],driehoek:['de driehoek','','vorm'],rechthoek:['de rechthoek','','vorm'],bijenkorf:['de bijenkorf'],molen:['de molen'],
  'ballon-rood':['rood'],'ballon-geel':['geel'],'ballon-blauw':['blauw'],'ballon-groen':['groen'],'ballon-oranje':['oranje'],'ballon-paars':['paars'],'ballon-roze':['roze']};
 // Some words share a picture.
 const same={zomer:'boom',wind:'wolk'};
 // Questions with a picture to choose: [ages, question, right one, wrong ones, what is said afterwards].
 // A wrong or right answer that is not a picture is shown as text.
 const pick={
  straat:[
   ['34','Waarin wonen mensen?','huis','auto doos nest','Mensen wonen in een huis.'],
   ['36','Welk licht betekent: stop?','rood','groen oranje','Bij rood licht blijf je staan.'],
   ['36','Bij welk licht mag je oversteken?','groen','rood oranje','Groen! Maar kijk altijd goed uit.'],
   ['35','Wat zet je op je hoofd als je gaat fietsen?','helm','sok beker emmer','Een helm beschermt je hoofd.'],
   ['35','Waar steek je veilig over?','zebrapad','glijbaan bed nest','Op het zebrapad. Kijk naar links en naar rechts.'],
   ['47','Wat gaat er in de groene bak?','klokhuis','krant fles','Een klokhuis is afval van fruit. Dat hoort in de groene bak.'],
   ['47','Waar gooi je de oude krant in?','blauwebak','groenebak oranjebak','Papier gaat in de blauwe bak. Daar maken ze nieuw papier van.'],
   ['47','Waar gooi je de lege shampoofles in?','oranjebak','groenebak blauwebak','Plastic gaat in de oranje bak.'],
   ['36','Welke auto helpt zieke mensen?','ziekenauto','brandweerauto bus tractor','De ziekenauto brengt zieke mensen naar het ziekenhuis.'],
   ['36','Welke auto komt als er brand is?','brandweerauto','ziekenauto bus tractor','De brandweer blust het vuur met water.'],
   ['46','Wat rijdt op rails?','trein','auto fiets bus','Een trein rijdt over de rails.'],
   ['34','Wat kan vliegen?','vliegtuig','bus boot fiets','Een vliegtuig vliegt hoog in de lucht.'],
   ['34','Wat vaart op het water?','boot','auto trein fiets','Een boot drijft op het water.'],
   ['46','Wat heeft maar twee wielen?','fiets','auto bus tractor','Een fiets heeft twee wielen. Een auto heeft er vier.'],
   ['35','Waarmee doe je de deur open?','sleutel','lepel sok banaan','Met de sleutel gaat het slot open.'],
   ['35','Waar stop je een brief in?','brievenbus','beker laars bed','De postbode haalt de brief uit de brievenbus.'],
   ['34','Waar slaap je in?','bed','emmer auto doos','In een bed slaap je lekker.'],
   ['35','Waar zit een kind veilig in de auto?','autostoel','bed doos emmer','In een autostoel, met de gordel vast.'],
   ['35','Het is donker in de kamer. Wat geeft licht?','lamp','stoel beker sleutel','Doe de lamp maar aan.'],
   ['36','Wie draagt zijn huis op zijn rug?','slak','kat egel vogel','Als een slak bang is, kruipt hij in zijn huisje.'],
   ['34','Wie zegt miauw?','kat','hond vogel muis','De poes zegt miauw.'],
   ['35','Welk dier heeft stekels?','egel','kat konijn muis','Een egel heeft wel vijfduizend stekels.'],
   ['57','Wat is in het echt het grootst?','bus','auto fiets step','In een bus passen heel veel mensen.'],
   ['57','Wat gaat het snelst?','vliegtuig','fiets auto boot','Een vliegtuig gaat het snelst.'],
   ['35','Het regent. Wat neem je mee?','paraplu','lamp stoel lolly','Onder een paraplu blijf je droog.'],
   ['57','Wat betekent dit rode bord: stoppen, rennen of zingen?','stoppen','rennen zingen','Bij een stopbord moet iedereen stoppen.','stopbord'],
   ['67','Welke kant kijk je op voordat je oversteekt?','links en rechts','naar boven naar de grond','Links, rechts en dan nog een keer links.','zebrapad']],
  speeltuin:[
   ['35','Het is koud. Wat zet je op?','muts','ijsje emmer slipper','Met een muts blijft je hoofd warm.'],
   ['35','Het regent! Wat trek je aan je voeten?','laars','slipper want muts','In laarzen blijven je voeten droog.'],
   ['46','Het is heel warm. Wat trek je aan je voeten?','slipper','laars want muts','Slippers zijn lekker luchtig.'],
   ['57','Wanneer vallen de blaadjes van de boom?','herfst','lente zomer winter','In de herfst worden de blaadjes geel en vallen ze.'],
   ['46','Welke boom hoort bij de winter?','winter','lente zomer herfst','In de winter is de boom kaal. Soms ligt er sneeuw op.'],
   ['57','Wanneer zit de boom vol bloesem?','lente','zomer herfst winter','In de lente komt er bloesem aan de boom.'],
   ['35','Waarin legt een vogel haar eitjes?','nest','emmer bed doos','Een nest is van takjes en gras.'],
   ['46','Wie verstopt nootjes voor de winter?','eekhoorn','vogel slak hond','De eekhoorn verstopt nootjes in de grond.'],
   ['57','Wie heeft zes pootjes?','mier','kat vogel konijn','Een mier is een insect. Een insect heeft zes pootjes.'],
   ['35','Wie kan vliegen?','vlinder','mier slak egel','Een vlinder heeft vier vleugels.'],
   ['46','Wat heeft een plant nodig om te groeien?','water','lolly zeep sok','Water en zonlicht. Dan groeit een plant goed.'],
   ['34','Wat valt er uit een wolk?','regen','zon maan ster','Uit een wolk valt regen.'],
   ['35','Wat geeft ons licht en warmte?','zon','maan wolk ster','De zon geeft licht en warmte.'],
   ['35','Wat zie je in de nacht aan de lucht?','maan','zon vlinder bal','In de nacht zie je de maan.'],
   ['34','Wat neem je mee naar de zandbak?','emmer','lamp bed boek','Met een emmer en een schep kun je zand scheppen.'],
   ['34','Welk kind is blij?','blij','boos verdrietig bang','Dit kind lacht. Het is blij.'],
   ['46','Een kind is gevallen. Hoe voelt het zich?','verdrietig','blij slaperig','Dit kind is verdrietig. Troost het maar.'],
   ['47','Iemand pakt je schep af. Hoe voel je je?','boos','blij slaperig','Dan ben je boos. Zeg maar: stop, dat vind ik niet leuk.'],
   ['47','Het onweert heel hard. Hoe voelt dit kind zich?','bang','blij slaperig','Dit kind is bang. Kruip maar lekker bij iemand.'],
   ['46','Wat is in het echt het hoogst?','boom','bloem emmer hond','Een boom is veel hoger dan jij.'],
   ['46','Wat is het zwaarst?','olifant','muis vlinder appel','Een olifant is zwaarder dan een auto.'],
   ['57','Wat is het lichtst?','blad','stoel auto olifant','Een blaadje kun je wegblazen.'],
   ['46','Wie gaat het langzaamst?','slak','konijn hond kat','Een slak kruipt heel langzaam.'],
   ['35','Wat knabbelt een konijn graag?','wortel','kaas lolly ijsje','Een konijn knabbelt graag aan groente en gras.'],
   ['57','Wat wordt een rups later?','vlinder','vogel kikker slak','Een rups kruipt in een pop. Later komt er een vlinder uit.'],
   ['46','Wat groeit er uit een zaadje?','plantje','kuiken vis sok','Uit een zaadje groeit een plantje.'],
   ['34','Waarop zwaai je heen en weer?','schommel','emmer zandkasteel bed','Op de schommel ga je heen en weer.'],
   ['34','Wat is rond?','bal','doos boek bed','Een bal is rond. Daarom kan hij rollen.'],
   ['57','Wat smelt in de zon?','sneeuwpop','stoel sleutel bal','Een sneeuwpop is van sneeuw. In de zon wordt sneeuw water.']],
  school:[
   ['35','Waarmee kun je schrijven?','potlood','schaar lepel sok','Met een potlood kun je schrijven en tekenen.'],
   ['35','Waarmee knip je papier?','schaar','potlood kwast lepel','Met een schaar knip je papier.'],
   ['35','Waarmee kun je verven?','kwast','schaar lepel sleutel','Met een kwast kun je verven.'],
   ['34','Waarin kun je lezen?','boek','bal beker schoen','In een boek staan verhalen.'],
   ['35','Waar gaan je spullen in als je naar school gaat?','tas','laars bed beker','In je tas zit je beker en je fruit.'],
   ['35','Waarop kun je zien hoe laat het is?','klok','boek bal stoel','Op de klok zie je hoe laat het is.'],
   ['35','Waar schrijft de juf op?','schoolbord','bed trommel jas','De juf schrijft op het schoolbord.'],
   ['34','Waar zit je op in de klas?','stoel','taart kikker emmer','Op een stoel zit je goed.'],
   ['57','Welk woord is het langst?','lieveheersbeestje','mier vis kat','Lieveheersbeestje. Dat is een heel lang woord!'],
   ['46','Hoeveel vingers heb je aan één hand?','5','3 10 2','Je hebt vijf vingers aan één hand.','hand'],
   ['67','Hoeveel dagen heeft een week?','7','5 10 12','Een week heeft zeven dagen.'],
   ['67','Welke dag komt na maandag?','dinsdag','zondag vrijdag','Maandag, dinsdag, woensdag.'],
   ['67','Welke dag komt na vrijdag?','zaterdag','maandag woensdag','Vrijdag, zaterdag, zondag.'],
   ['57','Welke dagen ben je vrij van school?','zaterdag en zondag','maandag en dinsdag','Dat is het weekend!'],
   ['67','Wat is de helft van vier?','2','3 1 4','Twee en twee is samen vier.'],
   ['67','Wat is het dubbele van drie?','6','5 4 9','Drie en drie is samen zes.'],
   ['67','Hoeveel poten heeft een spin?','8','4 6 2','Een spin heeft acht poten.'],
   ['57','Wat hoort bij de letter b?','bal','vis zon kat','De b van bal.'],
   ['57','Wat hoort bij de letter s?','sok','bal maan kip','De s van sok.'],
   ['57','Wat hoort bij de letter m?','maan','sok vis appel','De m van maan.'],
   ['35','Je hebt het koud in de klas. Wat trek je aan?','trui','ijsje slipper emmer','Een trui is lekker warm.'],
   ['46','Wat eet je in de pauze?','appel','zeep krant sok','Een appel is lekker en gezond.']],
  apenstad:[
   ['35','Waarmee ruik je?','neus','oor oog voet','Met je neus ruik je.'],
   ['35','Waarmee luister je?','oor','neus mond hand','Met je oren luister je.'],
   ['35','Waarmee kijk je?','oog','oor mond voet','Met je ogen kijk je.'],
   ['34','Waarmee eet je?','mond','oor voet oog','Met je mond eet en praat je.'],
   ['35','Waarmee schop je tegen een bal?','voet','oor neus mond','Met je voet schop je tegen de bal.'],
   ['35','Je gaat eten. Waarmee was je eerst je handen?','zeep','bal kwast schoen','Met water en zeep worden je handen schoon.'],
   ['36','Wat is het gezondst?','appel','lolly ijsje taart','Fruit is gezond. Snoep is voor af en toe.'],
   ['34','Wat lust een aap graag?','banaan','sok boek zeep','Apen zijn dol op bananen.'],
   ['35','Je hebt dorst. Wat drink je?','water','brood sok zeep','Water is het beste tegen de dorst.'],
   ['34','Er is iemand jarig! Wat hoort daarbij?','taart','laars kraan krant','Hoera! Taart met kaarsjes.'],
   ['35','Waarmee poets je je tanden?','tandenborstel','kwast lepel schaar','Poets je tanden elke ochtend en elke avond.'],
   ['35','Wat trek je uit voordat je gaat springen?','schoen','neus hand oor','Je schoenen gaan uit. Je neus blijft gewoon zitten!'],
   ['35','Wie heeft een heel lange nek?','giraf','aap leeuw muis','Een giraf kan bij de blaadjes boven in de boom.'],
   ['35','Wie heeft een slurf?','olifant','aap leeuw giraf','Met zijn slurf kan een olifant water spuiten.'],
   ['46','Wie heeft grote manen en brult heel hard?','leeuw','giraf aap papegaai','De leeuw brult heel hard.'],
   ['46','Wie kan jou napraten?','papegaai','aap olifant vis','Een papegaai kan woorden nadoen.'],
   ['57','Welk instrument heeft snaren?','gitaar','trommel xylofoon','Een gitaar heeft zes snaren.'],
   ['46','Waarop sla je met twee stokken?','trommel','gitaar boek kaas','Op een trommel kun je slaan. Boem boem!'],
   ['35','Welk kind heeft slaap?','slaperig','blij boos bang','Dit kind gaapt. Het is moe.'],
   ['35','Wie leeft in het water?','vis','aap leeuw giraf','Een vis ademt onder water.'],
   ['35','Waarmee droog je je handen af?','handdoek','zeep sla krant','Met een handdoek worden je handen droog.'],
   ['35','Wie klimt het liefst in bomen?','aap','olifant vis giraf','Een aap klimt en slingert.'],
   ['57','Geel en blauw samen. Welke kleur krijg je?','ballon-groen','ballon-rood ballon-paars ballon-oranje','Geel en blauw wordt groen.'],
   ['57','Rood en geel samen. Welke kleur krijg je?','ballon-oranje','ballon-groen ballon-blauw ballon-paars','Rood en geel wordt oranje.'],
   ['57','Rood en blauw samen. Welke kleur krijg je?','ballon-paars','ballon-groen ballon-geel ballon-oranje','Rood en blauw wordt paars.']],
  boerderij:[
   ['35','Van wie krijgen we melk?','koe','kip eend konijn','De koe geeft melk.'],
   ['35','Wie legt eieren?','kip','koe varken schaap','De kip legt eieren.'],
   ['46','Van wie krijgen we wol?','schaap','varken koe kip','Van de wol van een schaap brei je een trui.'],
   ['46','Wie maakt honing?','bij','vlinder mier vogel','Bijen maken honing van bloemen.'],
   ['35','Wie rolt graag in de modder?','varken','kat kip schaap','In de modder blijft een varken lekker koel.'],
   ['35','Wie roept in de ochtend kukeleku?','haan','slak konijn vis','De haan maakt iedereen wakker.'],
   ['46','Waarin wonen bijen?','bijenkorf','nest huis emmer','Bijen wonen samen in een bijenkorf.'],
   ['47','Wat maken ze van melk?','kaas','brood appel honing','Van melk maken ze kaas.'],
   ['47','Wat groeit onder de grond?','wortel','appel tomaat aardbei','Een wortel groeit onder de grond.'],
   ['46','Wat groeit aan een boom?','appel','wortel pompoen sla','Appels groeien aan een appelboom.'],
   ['46','Wat kun je maken van wol?','trui','lepel laars beker','Van wol kun je een trui breien.'],
   ['35','Waarmee rijdt de boer over het land?','tractor','bus trein boot','De tractor is heel sterk.'],
   ['35','Wie kan goed zwemmen?','eend','kip geit schaap','Een eend heeft zwemvliezen tussen de tenen.'],
   ['46','Je hebt een geit geknuffeld. Wat heb je daarna nodig?','kraan','bed boek bal','Was je handen met water en zeep.'],
   ['57','Wat wordt een kikkervisje later?','kikker','vis eend slak','Een kikkervisje krijgt pootjes en wordt een kikker.'],
   ['46','Wie heeft heel lange oren en zegt ia?','ezel','varken kip kat','De ezel zegt ia.'],
   ['46','Hoeveel poten heeft een koe?','4','2 6 3','Een koe heeft vier poten.','koe'],
   ['46','Hoeveel poten heeft een kip?','2','4 6 3','Een kip heeft twee poten.','kip'],
   ['35','Wat pikt een kip van de grond?','zaadjes','sok kaas ijsje','Een kip pikt zaadjes.'],
   ['57','Wat laat de molen draaien?','wind','zon maan','De wind blaast tegen de wieken.','molen'],
   ['46','Wat is een groente?','wortel','lolly ei kaas','Een wortel is een groente.'],
   ['46','Wat is fruit?','aardbei','brood sla wortel','Een aardbei is fruit.']]};
 // Mothers and their young.
 const young=[['koe','kalf'],['schaap','lam'],['varken','big'],['geit','geitje'],['kip','kuiken'],['eend','eendje'],['kat','kitten']];
 // Things that belong together.
 const pairs={straat:[['brief','brievenbus'],['klokhuis','groenebak'],['krant','blauwebak'],['fiets','helm'],['auto','autostoel']],speeltuin:[['vogel','nest'],['regen','paraplu'],['bloem','bij'],['voet','laars'],['hand','want']],school:[['A','a'],['B','b'],['D','d'],['E','e'],['G','g'],['H','h'],['M','m'],['R','r']],apenstad:[['aap','banaan'],['zeep','kraan'],['voet','schoen'],['muis','kaas'],['hond','bal'],['tandenborstel','mond']],boerderij:young};
 // Rows in the right order.
 const rows={straat:[],speeltuin:[['47','Hoe groeit een bloem? Tik ze in de goede volgorde.','zaadjes plantje bloem','Eerst een zaadje, dan een plantje, dan een bloem.'],['67','Wat komt na elkaar? Begin bij de lente.','lente zomer herfst winter','Lente, zomer, herfst en winter.']],school:[],apenstad:[['46','Handen wassen! Wat doe je eerst, en wat daarna?','kraan zeep handdoek','Eerst water, dan zeep, dan afdrogen.']],boerderij:[['47','Wat komt na elkaar? Begin bij het ei.','ei kuiken kip','Uit het ei komt een kuiken. Het kuiken wordt een kip.'],['57','Hoe groeit een zonnebloem? Tik ze in de goede volgorde.','zaadjes plantje zonnebloem','Eerst een zaadje, dan een plantje, dan een zonnebloem.']]};
 const rhymes=[['huis','muis','boom kat vis'],['maan','banaan','boek ster kip'],['sok','klok','schoen bal muis'],['schaap','aap','koe hond vis'],['bij','ei','bloem kip vlinder'],['boek','broek','potlood jas tas'],['roos','doos','blad tas zon'],['beer','peer','appel leeuw muis'],['boot','brood','bus kaas vis']];
 // First letters and short words to read. Only words that sound the way they are written.
 const letters='aap bal boom kip koe maan muis sok vis zon roos peer tas jas huis appel egel ezel fiets lamp neus'.split(' ');
 const reads='kip koe vis zon maan boom roos bus tas jas sok bal huis muis peer boek bed'.split(' ');
 const spell=[['bus','bos','bas'],['vis','vos','vas'],['zon','zoon','ton'],['maan','man','baan'],['kip','kap','kop'],['roos','ros','loos'],['boom','bom','boos'],['sok','sak','rok'],['huis','muis','hus'],['koe','kou','doe'],['bal','bel','bol'],['tas','tos','das']];
 // How often do you clap?
 const claps=[['vis',1],['zon',1],['kip',1],['appel',2],['konijn',2],['banaan',2],['tractor',2],['papegaai',3],['olifant',3],['aardbei',2],['zonnebloem',3],['tandenborstel',4]];
 // What can be counted where.
 const counts={straat:['auto','fiets','brief','slak'],speeltuin:['lieveheersbeestje','vlinder','bal','bloem'],school:['potlood','boek','appel','ster'],apenstad:['banaan','bal','aap','cadeau'],boerderij:['ei','kuiken','wortel','eendje']};
 const noises={straat:['kat','fiets','auto','vogel','ziekenauto'],speeltuin:['vogel','hond','bij','eend'],school:['klok','xylofoon','trommel','fiets'],apenstad:['trommel','gitaar','xylofoon','aap'],boerderij:['koe','schaap','varken','haan','eend','geit','kip']};
 const numbers='nul één twee drie vier vijf zes zeven acht negen tien elf twaalf dertien veertien vijftien zestien zeventien achttien negentien twintig'.split(' ');
 // The things in the places: [name for the search question, facts]. The game knows where they stand.
 const facts={
  straat:{deur:['de blauwe deur','Ding dong! Wie is er thuis?','Achter elke deur woont iemand anders.'],raam:['oma','Dag lieverd! Kijk je goed uit op straat?','Zwaai maar naar oma!'],magnolia:['de boom met de roze bloemen','Dit is een magnolia. In de lente zit hij vol bloemen.','Kijk, het regent bloemblaadjes!'],auto:['de auto','Toet toet! De auto staat netjes in het parkeervak.','In de auto doe je altijd je gordel om.'],fiets:['de fiets','Tring tring! Zet je helm op, dan mag je fietsen.','Een fiets heeft twee wielen en twee trappers.'],groen:['de groene bak','In de groene bak gaan klokhuizen en bananenschillen.'],blauw:['de blauwe bak','In de blauwe bak gaat papier.'],oranje:['de oranje bak','In de oranje bak gaat plastic.'],brievenbus:['de brievenbus','In de brievenbus doe je een brief of een kaart.','De postbode haalt alle brieven op.'],stoplicht:['het stoplicht','Rood. Blijf maar staan.','Groen! Kijk goed uit en steek over.','Oranje. Het licht wordt bijna rood.'],zebrapad:['het zebrapad','Een zebrapad heeft witte strepen. Hier mag je oversteken.','Kijk naar links, naar rechts en dan nog een keer naar links.'],lantaarn:['de lantaarn','De lantaarn geeft licht als het donker is.','Op de lantaarn kan een vogel ver kijken.'],kat:['de poes','Miauw! Een poes kan heel goed springen.','Een poes slaapt meer dan de helft van de dag.'],slak:['de slak','Een slak draagt zijn huisje op zijn rug.','Een slak kruipt heel langzaam en maakt een glimmend spoor.'],egel:['de egel','Een egel heeft wel vijfduizend stekels.','Is een egel bang? Dan rolt hij zich op tot een bal.'],vogel:['de vogel','Dit is een koolmees. Hoor je hem fluiten?','Een koolmees eet rupsjes en zaadjes.']},
  speeltuin:{schommel:['de schommel','Hoei! Heen en weer, heen en weer.','Strek je benen, dan ga je hoger.'],goal:['de voetbal','Schiet maar! Doelpunt!','Goed gemikt! Precies tussen de palen.'],wippaard:['het blauwe paardje','Dit paardje staat op een veer. Daarom wiebelt het.','Hop hop hop, paardje in galop!'],glijbaan:['de glijbaan','Eerst omhoog, en dan roetsj naar beneden!','Wacht even tot de glijbaan leeg is. Dan mag jij.'],klimnet:['het rode klimnet','Een klimnet is van touw. Houd je goed vast!','Klimmen is goed voor sterke armen.'],brug:['de touwbrug','Deze brug wiebelt! Zet je voeten op de plankjes.'],zandkasteel:['het zandkasteel','Met nat zand bouw je het beste kasteel.','Dit kasteel heeft drie torens en een poort.'],nest:['het vogelnest','In het nest liggen drie eitjes. Straks komen er vogeltjes uit.','Ssst! De moeder houdt de eitjes warm.'],eekhoorn:['de eekhoorn','Een eekhoorn verstopt nootjes voor de winter.','Met zijn staart houdt een eekhoorn zijn evenwicht.'],mieren:['de mieren','Mieren zijn heel sterk. Ze dragen dingen die zwaarder zijn dan zijzelf.','Mieren lopen graag achter elkaar aan.'],lieveheersbeestje:['het lieveheersbeestje','Een lieveheersbeestje eet heel veel luizen. Daar is de tuin blij mee.','Kun jij de stippen tellen?'],vlinder:['de vlinder','Een vlinder was eerst een rups.','Een vlinder drinkt uit bloemen met een lange tong.'],plas:['de plas','Splash! Met laarzen mag je in de plas springen.','Een plas is water van de regen. De zon maakt hem weer droog.'],boom:['de grote boom','Een boom drinkt water met zijn wortels.','Aan de ringen in het hout zie je hoe oud een boom is.'],konijn:['het konijn','Een konijn woont in een hol onder de grond.','Is er gevaar? Dan stampt een konijn met zijn poot.']},
  school:{deur:['de deur van de school','Tring! De school begint.','Hang je jas maar aan de kapstok.'],klok:['de klok','De kleine wijzer wijst de uren aan. De grote wijzer wijst de minuten aan.'],ramen:['de kinderen achter het raam','De kinderen zwaaien naar jou!','In de klas wordt vandaag gezongen.'],hinkelen:['de hinkelbaan','Hinkel maar mee!'],stammen:['de boomstammen','Van laag naar hoog. Durf jij dat ook?'],kleuren:['de grote kleurencirkel','Zoveel kleuren! Hoor maar.'],mand:['de mandschommel','In de mandschommel kun je samen naar de wolken kijken.','Heen en weer, heen en weer.'],pomp:['de waterpomp','Pompen maar! Het water stroomt door de goot.','Water stroomt altijd naar beneden.'],bord:['het schoolbord'],xylofoon:['de xylofoon','Lange staven klinken laag. Korte staven klinken hoog.'],zonnebloem:['de zonnebloem','Een jonge zonnebloem draait met de zon mee.','In het hart van de zonnebloem zitten honderden zaadjes.'],boeken:['het boekenkastje','Uit dit kastje mag je een boek lenen.','In een boek kun je overal naartoe.'],vlag:['de vlag','De Nederlandse vlag is rood, wit en blauw.'],vogel:['de vogel','Deze koolmees komt elke dag naar school.','Tjiep! Hij zoekt kruimels in de pauze.']},
  apenstad:{aap:['de slingerende aap','Oe oe, aa aa! Apen kunnen heel goed klimmen.','Sommige apen houden zich vast met hun staart.'],aapje:['het aapje met de banaan','Mmm, een banaan! Van fruit krijg je kracht.','Een banaan heeft een jasje. Dat heet een schil.'],papegaai:['de papegaai','Hallo! Hallo! Ik kan praten!','Een papegaai kan woorden nadoen.'],golf:['de glijbaan met golven','Op en neer, op en neer, en dan ben je beneden!','Glijd altijd met je voeten naar voren.'],buis:['de groene buis','In de buis is het een beetje donker. Spannend!','Hoor je de echo in de buis?'],ballenbak:['de ballenbak','Zwemmen in ballen. Dat kan alleen hier!','Hoeveel kleuren zie jij in de ballenbak?'],trampoline:['de trampoline','Boing! Boing! Van springen krijg je sterke benen.','Om de beurt op de trampoline. Dat is veilig.'],kasteel:['het springkasteel','Eerst je schoenen uit, dan mag je springen.','Dit kasteel zit vol lucht.'],klimrek:['het klimrek','Klimmen, kruipen en door de tunnel!'],bar:['de winkel met fruit en drinken','Van spelen krijg je dorst. Drink maar een beker water.','Een appel is een gezond tussendoortje.'],taart:['de taart','Hoera! Blaas de kaarsjes maar uit.'],schoenen:['de schoenen','Twee dezelfde schoenen zijn een paar.','Links en rechts. Zet je schoenen netjes naast elkaar.'],cirkel:['de cirkel','Ik ben een cirkel. Ik ben helemaal rond.'],vierkant:['het vierkant','Ik ben een vierkant. Mijn vier zijden zijn even lang.'],driehoek:['de driehoek','Ik ben een driehoek. Ik heb drie hoeken.'],trommels:['de trommels','Boem, boem, pats! Trommel maar mee.'],ballonnen:['de ballonnen','Kijk, daar gaat een ballon!','Een ballon met gas gaat vanzelf omhoog.']},
  boerderij:{koe:['de koe','Van mijn melk maken ze kaas en yoghurt.','Een koe kauwt haar gras wel twee keer.'],geit:['de geit','Een geit kan heel goed klimmen.','Een geit heeft een sik onder haar kin.'],schaap:['het schaap','Van mijn wol brei je een warme trui.','Een keer per jaar gaat de dikke vacht eraf.'],varken:['het varken','In de modder blijf ik lekker koel.','Een varken kan heel goed ruiken.'],kip:['de kip','Ik leg bijna elke dag een ei.','Een kip slaapt op een stok.'],kuikens:['de kuikens','Een kuiken komt uit een ei.','Kuikens blijven dicht bij hun moeder.'],haan:['de haan','Word wakker allemaal!','De haan let goed op de kippen.'],eend:['de eend','Een eend heeft zwemvliezen tussen de tenen.','De veren van een eend worden niet nat.'],ezel:['de ezel','Een ezel heeft lange oren en kan heel goed horen.','Een ezel eet graag stro en hooi.'],konijn:['het konijn','Een konijn knabbelt de hele dag. Zijn tanden blijven groeien.','Aai een konijn altijd heel zacht.'],tractor:['de tractor','De tractor trekt een zware kar.','De achterwielen zijn het grootst.'],bijen:['de bijenkorf','Bijen maken honing.','Bijen vliegen van bloem naar bloem.'],molen:['de molen','De wind laat de molen draaien.','In de molen werd vroeger graan gemalen. Zo krijg je meel voor brood.'],wortel:['de wortels','Trek maar! Een wortel groeit onder de grond.'],pompoen:['de pompoenen','Van een pompoen kun je soep maken.'],kraan:['de kraan','Na het aaien was je altijd je handen.','Eerst water, dan zeep, dan afdrogen.'],hooi:['de hooibalen','Hooi is gedroogd gras. Dat eten de dieren in de winter.'],eieren:['de mand met eieren','Deze eieren zijn vandaag gelegd.','Voorzichtig! Een ei is heel breekbaar.'],melkbus:['de melkbus','In een melkbus bewaarde de boer vroeger de melk.']}};
 // What Juf Mol says.
 const lines={
  hello:'Hoi! Ik ben Juf Mol. Ik kan niet zo goed zien. Help jij mij?',age:'Hoe oud ben jij? Tik op de goede taart.',map:'Waar gaan we naartoe?',again:'Fijn dat je er weer bent!',
  straat:'Dit is de straat. Tik op alles wat je ziet!',speeltuin:'Dit is de speeltuin. Tik op alles wat je ziet!',school:'Dit is de school. Tik op alles wat je ziet!',apenstad:'Welkom in Monkeytown! Tik op alles wat je ziet!',boerderij:'Dit is de boerderij. Tik op alles wat je ziet!',
  ask:'Zie je een vraagteken? Tik erop, dan krijg je een vraag van mij.',idle:'Tik maar op een vraagteken!',look:'Sleep opzij, dan zie je nog veel meer.',
  star:'Een ster voor jou!',half:'Al vier sterren! Je bent op de helft.',almost:'Nog één ster, dan is je stempel klaar!',stamp:'Acht sterren! Je krijgt een stempel.',party:'Vijf stempels! Je hebt het hele dorp ontdekt. Dit is jouw diploma!',
  find:'Goed gezocht!',next:'Nog een vraag? Tik op een vraagteken.',bye:'Tot de volgende keer!'};
 const praise=['Goed zo!','Super!','Knap gedaan!','Ja, dat klopt!','Wat goed!','Heel slim!','Hoera!','Prachtig!'];
 const retry=['Bijna! Probeer het nog eens.','Kijk nog eens goed.','Dat is het niet. Kies maar een andere.'];
 const places={straat:'de straat',speeltuin:'de speeltuin',school:'de school',apenstad:'Monkeytown',boerderij:'de boerderij'};
 // Sentences of the questions that the game makes up itself.
 const say={count:w=>`Hoeveel ${words[w][1]} tel je?`,most:w=>`Waar zie je de meeste ${words[w][1]}?`,find:n=>`Waar is ${n}? Tik erop.`,plural:n=>`Waar zijn ${n}? Tik erop.`,shadow:w=>`Welke schaduw hoort bij ${words[w][0]}?`,
  letter:w=>`Met welke letter begint ${w}?`,of:w=>`De ${w[0]} van ${w}.`,read:'Lees het woord. Welk plaatje hoort erbij?',word:w=>`Welk woord hoort bij het plaatje?`,rhyme:w=>`Wat rijmt op ${w}?`,rhymed:(a,b)=>`${a[0].toUpperCase()+a.slice(1)} en ${b}. Dat rijmt!`,clap:w=>`Klap in je handen: ${w}. Hoeveel keer klap je?`,
  small:'Zet ze op een rij. Tik eerst op de kleinste.',smalled:'Van klein naar groot.',row:'Wat komt er daarna?',pair:'Wat hoort bij elkaar? Tik ze twee aan twee aan.',young:'Welk kindje hoort bij welke moeder?',twins:'Zoek steeds twee dezelfde.',cases:'Welke letters horen bij elkaar? Een grote en een kleine.',paired:'Alle paren gevonden!',
  gone:'Kijk goed. Wat is er straks weg?',gone2:'Wat is er weg?',odd:'Eentje hoort er niet bij. Welke is dat?',noise:'Luister goed. Wie of wat hoor je?',number:n=>`Tik op het getal ${numbers[n]}.`,after:n=>`Welk getal komt na ${numbers[n]}?`,biggest:'Welk getal is het grootst?',
  plus:'plus',minus:'min',together:'Hoeveel is dat samen?',left:'Hoeveel blijven er over?',colour:c=>`Tik op de ${c} ballon.`,shape:w=>`Waar zie je ${words[w][0]}?`,clock:'Hoe laat is het op deze klok?',hour:h=>`Het is ${numbers[h]} uur.`,halfpast:h=>`Het is half ${numbers[h]}.`,now:h=>`Het is nu ongeveer ${numbers[h]} uur.`,candles:n=>`Hoeveel kaarsjes staan er op de taart?`};
 const colours={rood:'rode',geel:'gele',blauw:'blauwe',groen:'groene',oranje:'oranje',paars:'paarse',roze:'roze'};
 const name=w=>words[w]?words[w][0]:/^\d+$/.test(w)?numbers[w]:w;
 // Every text that can be spoken, by voice pack. The recording script reads this.
 function spoken(){
  const all={basis:new Set()},add=(p,...t)=>t.forEach(x=>x&&all[p].add(x)),b=(...t)=>add('basis',...t);
  Object.keys(words).forEach(w=>b(name(w)));numbers.forEach(n=>b(n));Object.values(lines).forEach(x=>b(x));b(...praise,...retry);Object.values(places).forEach(x=>b(x));Object.keys(places).forEach(p=>all[p]=new Set());
  for(const [k,v] of Object.entries(say))if(typeof v==='string')b(v);
  for(const p in counts)counts[p].forEach(w=>add(p,say.count(w),say.most(w)));
  letters.forEach(w=>b(say.letter(w),say.of(w)));b(say.word(''));rhymes.forEach(([a,c])=>b(say.rhyme(a),say.rhymed(a,c)));claps.forEach(([w])=>b(say.clap(w)));
  for(let n=0;n<=20;n++)b(say.number(n));for(let n=1;n<20;n++)b(say.after(n));for(let h=1;h<13;h++)b(say.hour(h),say.halfpast(h),say.now(h));b(say.candles());
  Object.values(colours).forEach(c=>b(say.colour(c)));'cirkel vierkant driehoek rechthoek'.split(' ').forEach(w=>b(say.shape(w)));
  for(const w in words)if(words[w][2]==='dier')b(say.shadow(w));
  for(const p in pick)pick[p].forEach(([,q,ok,no,x])=>{add(p,q,x);options(ok,no).forEach(o=>{if(!words[o]&&!/^\d+$/.test(o))add(p,o);});});
  for(const p in rows)rows[p].forEach(([,q,,x])=>add(p,q,x));
  for(const p in facts)for(const k in facts[p]){const [n,...f]=facts[p][k];add(p,find(n),...f);}
  letters.forEach(w=>b(say.of(w)));
  return Object.fromEntries(Object.entries(all).map(([k,v])=>[k,[...v]]));
 }
 // Wrong answers are words with a space between them; a text answer of more words is kept whole.
 const whole=['maandag en dinsdag','naar boven','naar de grond'];
 function options(ok,no){let rest=no;const out=[ok];for(const w of whole)if(rest.includes(w)){out.push(w);rest=rest.replace(w,'').trim();}return out.concat(rest?rest.split(/\s+/):[]);}
 const plurals=/^de (mieren|trommels|ballonnen|schoenen|kuikens|wortels|pompoenen|hooibalen|boomstammen|kinderen)/;
 function find(n){return plurals.test(n)?say.plural(n):say.find(n);}
 return{words,same,pick,young,pairs,rows,rhymes,letters,reads,spell,claps,counts,noises,numbers,facts,lines,praise,retry,places,say,colours,name,options,find,spoken};
})();
if(typeof module!=='undefined')module.exports=LearnBank;
