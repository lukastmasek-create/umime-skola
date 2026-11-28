// Dějepis: vrcholný středověk, husitství a raný novověk v českých zemích.
"use strict";
const { compose } = require("./_compose.cjs");
const G = require("./_gen.cjs");

const B = {};

B["dej-3-hrady-mesta-stredoveku"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["hrad", "opevněné sídlo šlechty"],
    ["gotika", "stavební sloh vrcholného středověku"],
    ["románský sloh", "nejstarší stavební sloh u nás"],
    ["mázhaus", "obytná věž hradu"],
    ["hradba", "ochranná zeď hradu"],
    ["purkrabí", "správce hradu"],
    ["podhradí", "osada pod hradem"],
    ["městské hradby", "opevnění středověkého města"],
    ["tržiště", "centrum obchodu ve městě"],
    ["cech", "sdružení řemeslníků"],
  ], 0),
  ...G.concepts([
    ["hrad", "opevněné sídlo šlechty"], ["gotika", "stavební sloh s lomeným obloukem"],
    ["cech", "sdružení řemeslníků"], ["románský sloh", "stavební sloh s obloukem"],
  ], 0),
], { avoid, seed: 3401 });

B["dej-3-remesla-zivot"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["cech", "sdružení řemeslníků"], ["tovaryš", "vyučený řemeslník bez cechu"],
    ["učeň", "chlapec učící se řemeslu"], ["mistr", "vedoucí cechu a dílny"],
    ["mlýn", "stavba na mletí obilí"], ["kovárna", "dílna na zpracování železa"],
    ["hrnčíř", "řemeslník vyrábějící nádoby z hlíny"], ["tkalec", "řemeslník vyrábějící látky"],
    ["trh", "místo směny zboží"], ["řemeslo", "ruční výroba zboží"],
    ["usedlost", "hospodářství rolníka"], ["desátek", "poplatek církvi odevzdávaný v naturáliích"],
  ], 0),
  ...G.records([
    ["cech", "sdružení řemeslníků"], ["kovárna", "dílna kováře"],
    ["hrnčíř", "výrobce hliněných nádob"], ["tkalec", "výrobce látek"],
  ], 0),
], { avoid, seed: 3411 });

B["dej-stredoveky-zivot"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["trojí lid", "rozdělení středověké společnosti"],
    ["šlechta", "vrstva vlastnící půdu"],
    ["duchovenstvo", "vrstva církevních osob"],
    ["poddaní", "rolníci závislí na šlechtě"],
    ["robota", "práce poddaného na panském"],
    ["klášter", "sídlo mnichů a centrum vzdělanosti"],
    ["gotika", "vládnoucí stavební sloh"],
    ["rytíř", "válečník na koni"],
    ["turnaj", "rytířská soutěž"],
    ["středověká vesnice", "obydlí většiny lidí"],
  ], 0),
  ...G.concepts([
    ["šlechta", "vlastní půdu a hrady"], ["poddaní", "pracují na panském poli"],
    ["duchovenstvo", "mniši a kněží"], ["rytíř", "válečník na koni"],
  ], 0),
], { avoid, seed: 3421 });

B["dej-4-karel-iv-praha"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["Karel IV.", "český král a římský císař"],
    ["1348", "rok založení univerzity v Praze"],
    ["Univerzita Karlova", "nejstarší univerzita ve střední Evropě"],
    ["Nové Město pražské", "městská část založená Karlem IV."],
    ["Karlův most", "nejstarší dochovaný pražský most"],
    ["katedrála sv. Víta", "gotická katedrála na Pražském hradě"],
    ["Korunovační klenoty", "soubor předmětů pro korunovaci"],
    ["Karlštejn", "hrad založený Karlem IV."],
    ["Zlatá bula sicilská", "listina Přemysla Otakara I."],
    ["Václav IV.", "syn a nástupce Karla IV."],
  ], 0),
  ...G.records([
    ["1348", "založení pražské univerzity"], ["Karlův most", "nejstarší pražský most"],
    ["Karlštejn", "hrad Karla IV."], ["Karel IV.", "král a císař, otec vlasti"],
  ], 0),
], { avoid, seed: 3431 });

B["dej-karel-iv-lucemburkove"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["Lucemburkové", "dynastie na českém trůně po Přemyslovcích"],
    ["Jan Lucemburský", "král, otec Karla IV."],
    ["Eliška Přemyslovna", "matka Karla IV."],
    ["Karel IV.", "nejvýznamnější český král"],
    ["Václav IV.", "syn Karla IV."],
    ["Zikmund Lucemburský", "král a císař, bratr Václava IV."],
    ["1348", "založení univerzity"],
    ["Karlův most", "most dokončený v době Karla IV."],
    ["svatováclavská koruna", "koruna českých králů"],
    ["Karel IV. založil", "Nové Město pražské"],
  ], 0),
  ...G.records([
    ["Jan Lucemburský", "otec Karla IV."], ["Karel IV.", "král a císař"],
    ["Zikmund", "král v době husitských válek"], ["Lucemburkové", "dynastie po Přemyslovcích"],
  ], 0),
], { avoid, seed: 3441 });

B["dej-4-jan-hus"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["Jan Hus", "kněz a reformátor církve"],
    ["1415", "rok upálení Jana Husa"],
    ["Kostnice", "město, kde byl Hus upálen"],
    ["Betlémská kaple", "místo kázání Jana Husa"],
    ["interdikt", "zákaz bohoslužeb"],
    ["exkomunikace", "vyloučení z církve"],
    ["odpustky", "listiny za odpuštění hříchů"],
    ["Jan Žižka", "vojevůdce husitů"],
    ["křížové výpravy proti husitům", "pět výprav proti husitům"],
    ["Koncil v Kostnici", "shromáždění, které Husa odsoudilo"],
  ], 0),
  ...G.records([
    ["1415", "upálení Jana Husa"], ["Kostnice", "místo Husova upálení"],
    ["Betlémská kaple", "místo Husových kázání"], ["Jan Hus", "reformátor církve"],
  ], 0),
], { avoid, seed: 3451 });

B["dej-jan-hus-husite"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["husité", "stoupenci Jana Husa"],
    ["Jan Žižka", "vojevůdce husitských vojsk"],
    ["vozová hradba", "husitská bojová taktika"],
    ["1415", "upálení Jana Husa"],
    ["křížová výprava", "výprava proti husitům"],
    ["Basilejská kompaktáta", "dohoda husitů s církví"],
    ["Lipany", "bitva roku 1434, porážka radikálů"],
    ["Jiří z Poděbrad", "král zvolen po husitských válkách"],
    ["táborité", "radikální husitská skupina"],
    ["pražští husité", "umírněná husitská strana"],
  ], 0),
  ...G.records([
    ["Jan Žižka", "vojevůdce husitů"], ["1420", "první křížová výprava proti husitům"],
    ["Lipany", "rozhodující bitva husitských válek"], ["vozová hradba", "husitská taktika"],
  ], 0),
], { avoid, seed: 3461 });

B["dej-4-jiri-jagellonci"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["Jiří z Poděbrad", "jediný český král nepanovnické dynastie"],
    ["Jagellonci", "dynastie po Jiřím z Poděbrad"],
    ["Vladislav Jagellonský", "český král z dynastie Jagellonců"],
    ["Ludvík Jagellonský", "král padlý u Moháče"],
    ["1526", "rok nástupu Habsburků na český trůn"],
    ["uklidnění náboženských sporů", "Jiřího politika tolerance"],
    ["Matyáš Korvín", "protikrál Jiřího z Poděbrad"],
    ["čeští stavové", "šlechta a města na sněmu"],
    ["Vladislavský sál", "gotický sál na Pražském hradě"],
    ["nároky na spoluvládnutí", "spory o moc za Jagellonců"],
  ], 0),
  ...G.records([
    ["Jiří z Poděbrad", "král zvolený 1458"], ["1526", "nástup Habsburků"],
    ["Ludvík Jagellonský", "král padlý v bitvě u Moháče"],
    ["Jagellonci", "dynastie po Jiřím z Poděbrad"],
  ], 0),
], { avoid, seed: 3471 });

B["dej-4-rudolf-ii"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["Rudolf II.", "císař a mecenáš umění"],
    ["rudolfínská doba", "období rozkvětu Prahy"],
    ["1600", "přibližné období rudolfínského dvora"],
    ["Umělecká komora", "sbírka Rudolfa II."],
    ["Arcimboldo", "malíř na dvoře Rudolfa II."],
    ["Tycho Brahe", "dánský astronom na dvoře Rudolfa II."],
    ["Johannes Kepler", "astronom na dvoře Rudolfa II."],
    ["Majestát", "listina o náboženské svobodě"],
    ["Praha", "sídlo Rudolfa II."],
    ["Bílá hora", "bitva roku 1620"],
  ], 0),
  ...G.records([
    ["Rudolf II.", "císař sídlící v Praze"], ["Tycho Brahe", "dánský astronom"],
    ["Arcimboldo", "malíř záhadných portrétů"], ["1609", "vydání Majestátu"],
  ], 0),
], { avoid, seed: 3481 });

B["dej-4-bila-hora"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["1620", "rok bitvy na Bílé hoře"],
    ["Bílá hora", "místo bitvy roku 1620"],
    ["stavovské povstání", "povstání českých stavů proti Habsburkům"],
    ["Ferdinand II.", "císař, který vyhrál bitvu"],
    ["druhá pražská defenestrace", "vyhození místodržících z okna"],
    ["Obnovené zřízení zemské", "listina omezující české stavy"],
    ["třicetiletá válka", "válka pokračující po Bílé hoře"],
    ["pobělohorská doba", "období po Bílé hoře"],
    ["konfiskace", "zabavení majetku šlechty"],
    ["násilná rekatolizace", "obnovení katolictví po válce"],
  ], 0),
  ...G.records([
    ["1620", "bitva na Bílé hoře"], ["Bílá hora", "místo rozhodující bitvy"],
    ["Ferdinand II.", "vítěz na Bílé hoře"], ["třicetiletá válka", "válka po roce 1620"],
  ], 0),
], { avoid, seed: 3491 });

B["dej-4-komensky"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["Jan Amos Komenský", "učitel národů a biskup jednoty bratrské"],
    ["Didactica magna", "Komenského dílo o vyučování"],
    ["Brána jazyků otevřená", "Komenského učebnice jazyků"],
    ["Labyrint světa a ráj srdce", "alegorické dílo Komenského"],
    ["Orbis pictus", "svět v obrazech, první obrázková učebnice"],
    ["učitel národů", "přezdívka Komenského"],
    ["Lešno", "polské město, kde Komenský působil"],
    ["Bílá hora", "bitva, po níž Komenský odešel do exilu"],
    ["jednota bratrská", "církev, jejímž byl Komenský biskupem"],
    ["Amsterdam", "místo úmrtí Komenského"],
  ], 0),
  ...G.records([
    ["Jan Amos Komenský", "učitel národů"], ["Orbis pictus", "první obrázková učebnice"],
    ["Labyrint světa a ráj srdce", "alegorické dílo"], ["Didactica magna", "dílo o vyučování"],
  ], 0),
], { avoid, seed: 3501 });

B["dej-4-marie-terezie-josef-ii"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["Marie Terezie", "panovnice na českém trůně od 1740"],
    ["1740", "nástup Marie Terezie na trůn"],
    ["Josef II.", "syn Marie Terezie, reformátor"],
    ["osvícenství", "myšlenkový směr, který ovlivnil reformy"],
    ["zrušení nevolnictví", "reforma Josefa II. z roku 1781"],
    ["Toleranční patent", "náboženská svoboda roku 1781"],
    ["povinná školní docházka", "zavedena za Marie Terezie"],
    ["raabizace", "rozdělení vrchnostenské půdy"],
    ["mědirytina", "způsob šíření gramotnosti"],
    ["robotní patent", "reforma Josefa II. o robotě"],
  ], 0),
  ...G.records([
    ["Marie Terezie", "panovnice od 1740"], ["Josef II.", "reformátor, syn Marie Terezie"],
    ["1781", "zrušení nevolnictví"], ["1781 (tolerance)", "Toleranční patent"],
  ], 0),
], { avoid, seed: 3511 });

module.exports = B;
