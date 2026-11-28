// Dějepis: pravěk, starověk a české dějiny do husitství.
"use strict";
const { compose } = require("./_compose.cjs");
const G = require("./_gen.cjs");

const B = {};

// ---------- pravěk ----------
const PRAVEK = [
  ["pravěk", "nejstarší období lidských dějin před vynálezem písma"],
  ["lovení a sběr", "způsob obživy prvních lidí"],
  ["kamenné nástroje", "nejstarší nástroje lidí"],
  ["oheň", "objev, který lidem umožnil ohřev a ochranu"],
  ["jeskyně", "časté obydlí pravěkých lidí"],
  ["mamut", "pravěké zvíře lovené lidmi"],
  ["doba kamenná", "nejstarší období pravěku"],
  ["doba bronzová", "období, kdy se objevily bronzové nástroje"],
  ["doba železná", "nejmladší období pravěku"],
  ["zemědělství", "zavedlo usedlý způsob života"],
  ["dolmen", "pravěká kamenná stavba z velkých kamenů"],
  ["megalit", "velký vztyčený kámen"],
];

B["dej-pravek"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(PRAVEK, 0),
  ...G.records(
    [
      ["pravěk", "období před vynálezem písma"],
      ["doba kamenná", "nejstarší období pravěku"],
      ["doba bronzová", "období po době kamenné"],
      ["doba železná", "nejmladší období pravěku"],
      ["mamut", "nejznámější lovené zvíře pravěku"],
      ["zemědělství", "změna, která přinesla usedlý život"],
    ],
    0
  ),
], { avoid, seed: 3001 });
B["dej-2-prvni-lide"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["lovení a sběr", "obživa prvních lidí"], ["kamenné nástroje", "nejstarší nástroje"],
      ["oheň", "umožnil ohřev a ochranu před zvířaty"], ["jeskyně", "obydlí prvních lidí"],
      ["mamut", "pravěké zvíře"], ["kmen", "skupina lidí, která spolu lovila"],
      ["šamana", "duchovní vůdce kmene"], ["malby v jeskyních", "nejstarší umělecké projevy"],
      ["pazourek", "kámen na výrobu nástrojů"], ["usedlý život", "důsledek zemědělství"],
    ],
    0
  ),
  ...G.records(
    [
      ["pravěk", "období před písmem"], ["oheň", "nejdůležitější objev pravěku"],
      ["zemědělství", "nejdůležitější změna pravěku"], ["mamut", "největší lovené zvíře"],
    ],
    0
  ),
], { avoid, seed: 3011 });
B["dej-2-dinosauri"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["dinosaurus", "pravěké zvíře, které vyhynulo před 66 miliony let"],
      ["triceratops", "býložravý dinosaurus se třemi rohy"],
      ["tyrannosaurus", "dravý dinosaurus"],
      ["brachiosaurus", "dinosaur dlouhým krkem"],
      ["zkamenělina", "uchovaný zbytek pravěkého života"],
      ["paleontologie", "věda o pravěkém životě"],
      ["vyhynutí", "zánik celého druhu"],
      ["pterodaktyl", "létající pravěký plaz"],
    ],
    0
  ),
  ...G.records(
    [
      ["66 milionů let", "doba vyhynutí dinosaurů"], ["dinosauři", "nejznámější pravěcí plazi"],
      ["zkamenělina", "důkaz o pravěkém životě"], ["paleontologie", "věda zkoumající dinosaury"],
    ],
    0
  ),
], { avoid, seed: 3021 });

// ---------- starověk ----------
const MEZOPOTAMIE = [
  ["Mezopotámie", "území mezi řekami Eufrat a Tigris"],
  ["klínové písmo", "nejstarší písmo z Mezopotámie"],
  ["Sumerové", "nejstarší národ Mezopotámie"],
  ["Babylon", "město s Visutými zahradami"],
  ["Chammurapiho zákoník", "nejstarší zákoník"],
  ["Epika o Gilgamešovi", "nejstarší literární dílo"],
  ["ziggurat", "stupňovitá chrámová věž"],
];
const EGYPT = [
  ["Nil", "řeka, na které závisel Egypt"],
  ["faraon", "král starověkého Egypta"],
  ["pyramida", "hrobka faraona"],
  ["hieroglyfy", "egyptské znakové písmo"],
  ["mumie", "zachované tělo zemřelého"],
  ["sfinga", "socha s tělem lva a hlavou člověka"],
  ["Cheopsova pyramida", "největší pyramida v Gíze"],
  ["papyrus", "materiál na psaní z rákosu"],
  ["Tutanchamon", "nejznámější faraon z Gízy"],
];
const RECKO = [
  ["Athény", "městský stát s první demokracií"],
  ["Sparta", "městský stát zachovávající vojenskou výchovu"],
  ["Olympijské hry", "sportovní slavnost na počest Dia"],
  ["Zeus", "nejvyšší řecký bůh"],
  ["Homer", "autor Iliady a Odyssey"],
  ["Ilias", "epos o trojské válce"],
  ["Sokrates", "řecký filozof odsouzený k smrti"],
  ["Platon", "řecký filozof, žák Sokratův"],
  ["Aristoteles", "filozof a vychovatel Alexandra Velikého"],
  ["Alexandr Veliký", "makedonský král, který dobyl Persii"],
  ["Perikles", "athénský vůdce v době rozkvětu"],
  ["demokracie", "vláda lidu, vznikla v Athénách"],
];
const RIM = [
  ["Řím", "město na sedmi pahorcích"],
  ["Romulus", "podle pověsti zakladatel Říma"],
  ["latina", "jazyk starověkých Římanů"],
  ["senát", "rada starověkého Říma"],
  ["Caesar", "římský vojevůdce zavražděný senátory"],
  ["Augustus", "první římský císař"],
  ["Koloseum", "římský amfiteátr"],
  ["akvadukt", "římský vodovod"],
  ["Spartakus", "vůdce otrocké vzpoury"],
  ["gladiátor", "bojovník v římské aréně"],
  ["Pompeje", "město zasypané Vesuvem"],
  ["Konstantin", "první křesťanský římský císař"],
];

B["dej-5-egypt-faraoni"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(EGYPT, 0),
  ...G.records(
    [
      ["Nil", "řeka starověkého Egypta"], ["pyramida", "hrobka faraona"],
      ["hieroglyfy", "egyptské písmo"], ["faraon", "vládce Egypta"],
    ],
    0
  ),
], { avoid, seed: 3101 });
B["dej-starovek-mezopotamie-egypt"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(MEZOPOTAMIE, 0),
  ...G.feature(EGYPT, 1),
], { avoid, seed: 3111 });
B["dej-starovek-recko"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(RECKO, 0),
  ...G.records(
    [
      ["Athény", "první demokracie"], ["Sparta", "vojenský městský stát"],
      ["Homer", "autor Iliady"], ["Sokrates", "filozof odsouzený k smrti"],
    ],
    0
  ),
], { avoid, seed: 3121 });
B["dej-5-recko-olympijske-hry"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["Olympijské hry", "sportovní slavnost v Olympii"],
      ["Olympie", "místo konání antických her"],
      ["Zeus", "bůh, na jehož počest se hry konaly"],
      ["olympijské příměří", "klid zbraní během her"],
      ["pentatlon", "pětiboj antických her"],
      ["vítězný věnec", "odměna vítěze antických her"],
      ["stadion v Olympii", "místo, kde se hry konaly"],
      ["první hry", "rok 776 př. n. l."],
    ],
    0
  ),
  ...G.feature(RECKO.slice(0, 6), 1),
], { avoid, seed: 3131 });
B["dej-starovek-rim"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(RIM, 0),
  ...G.records(
    [
      ["753 př. n. l.", "podle pověsti založen Řím"],
      ["Romulus", "podle pověsti zakladatel Říma"],
      ["Augustus", "první římský císař"], ["latina", "jazyk Římanů"],
    ],
    0
  ),
], { avoid, seed: 3141 });
B["dej-5-rim-republika-imperium"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(RIM, 1),
  ...G.records(
    [
      ["44 př. n. l.", "rok zavraždění Caesara"],
      ["senát", "rada, která zavraždila Caesara"],
      ["Koloseum", "největší římský amfiteátr"],
      ["Pompeje", "město zničené Vesuvem roku 79"],
    ],
    0
  ),
], { avoid, seed: 3151 });
B["dej-5-divy-sveta"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["Cheopsova pyramida", "jediný dochovaný ze sedmi divů světa"],
      ["Visuté zahrady babylonské", "div světa v Babylonu"],
      ["Artemidin chrám v Efesu", "div světa v Malé Asii"],
      ["faraonova hrobka v Gíze", "nejstarší ze sedmi divů"],
      ["Socha Dia v Olympii", "socha v chrámu v Olympii"],
      ["Feidias", "sochař sochy Dia"],
      ["maják na ostrově Faru", "div světa v Alexandrii"],
      ["Rhódský kolos", "socha na ostrově Rhodos"],
    ],
    0
  ),
  ...G.records(
    [
      ["7", "počet divů světa"],
      ["Cheopsova pyramida", "jediný dochovaný div světa"],
      ["Rhódský kolos", "div světa na ostrově Rhodos"],
    ],
    0
  ),
], { avoid, seed: 3161 });
B["dej-5-vznik-pisma"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["klínové písmo", "nejstarší písmo ze Sumeru"],
      ["hieroglyfy", "egyptské písmo"],
      ["alfabeta", "písmo Féničanů a Řeků"],
      ["papyrus", "materiál na psaní"],
      ["pergamen", "materiál z kůže"],
      ["písmo", "vynález, který ukončil pravěk"],
      ["písař", "člověk, který ovládal psaní"],
      ["kamenictví", "nejstarší nosič textů"],
    ],
    0
  ),
  ...G.records(
    [
      ["klínové písmo", "písmo Mezopotámie"], ["hieroglyfy", "písmo Egypta"],
      ["Féničané", "tvůrci prvního alfabetického písma"], ["papyrus", "egyptský materiál na psaní"],
    ],
    0
  ),
], { avoid, seed: 3171 });
B["dej-5-starovek-cina-indie"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["Čína", "země s dynastiemi a Velkou zdí"],
      ["Indie", "země v údolí Indu a Gangy"],
      ["Velká čínská zeď", "opevnění na severu Číny"],
      ["hedvábí", "čínské zboží s tajnou výrobou"],
      ["buddhismus", "náboženství vzniklé v Indii"],
      ["hinduismus", "nejstarší náboženství Indie"],
      ["kasty", "společenské vrstvy starověké Indie"],
      ["Konfucius", "čínský filozof a učitel"],
    ],
    0
  ),
  ...G.records(
    [
      ["Čína", "země Velké zdi"], ["Indie", "země buddhismu"],
      ["hedvábí", "nejcennější čínské zboží"], ["Konfucius", "nejznámější čínský filozof"],
    ],
    0
  ),
], { avoid, seed: 3181 });
B["dej-p-starovek"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(MEZOPOTAMIE, 0),
  ...G.feature(EGYPT, 1),
  ...G.feature(RECKO.slice(0, 5), 0),
], { avoid, seed: 3191 });
B["dej-p-pojmy"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["pravěk", "období před písmem"], ["starověk", "období prvních států a písma"],
      ["středověk", "období mezi starověkem a novověkem"],
      ["novověk", "období po objevení Ameriky"],
      ["archeologie", "věda zkoumající hmotné památky"],
      ["pramen", "zdroj informací o minulosti"],
      ["letopočet", "počítání let od určité události"],
      ["století", "sto let"],
    ],
    0
  ),
], { avoid, seed: 3201 });

// ---------- křesťanství ----------
B["dej-5-krestanstvi-pocatky"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["Ježíš Kristus", "zakladatel křesťanství"], ["Bible", "svatá kniha křesťanů"],
      ["Nový zákon", "část Bible o Ježíšově životě"], ["apoštolé", "šířitelé Ježíšova učení"],
      ["církev", "společenství křesťanů"], ["křest", "svátost přijetí do církve"],
      ["Konstantin", "první křesťanský římský císař"], ["papež", "hlava katolické církve"],
      ["kostel", "stavba pro křesťanské bohoslužby"], ["klášter", "sídlo mnichů"],
    ],
    0
  ),
  ...G.records(
    [
      ["Ježíš Kristus", "zakladatel křesťanství"], ["Bible", "svatá kniha křesťanů"],
      ["Betlém", "místo narození Ježíše"], ["Vatikán", "sídlo papeže"],
    ],
    0
  ),
], { avoid, seed: 3211 });

// ---------- české dějiny do husitství ----------
B["dej-3-pravek-nase-zeme"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["doba kamenná", "nejstarší období na našem území"],
      ["doba bronzová", "období bronzových nástrojů"],
      ["doba železná", "období železných nástrojů"],
      ["Keltové", "první známý národ na našem území"],
      ["Germáni", "národy, které vystřídaly Kelty"],
      ["Slované", "národy, které přišly v 6. století"],
      ["oppidum", "keltské hradiště"],
      ["hradiště", "opevněné sídlo na vyvýšeném místě"],
      ["zemědělství", "usedlý způsob života"],
      ["Hradiště", "sídlo na vyvýšeném místě"],
    ],
    0
  ),
  ...G.concepts([
    ["Keltové", "oppidum a mince"], ["Germáni", "nájezdy v době stěhování národů"],
    ["Slované", "příchod v 6. století"], ["doba bronzová", "bronzové nástroje"],
  ], 0),
], { avoid, seed: 3301 });
B["dej-3-keltove-germani"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["Keltové", "národ s oppidy a mincemi"], ["oppidum", "keltské hradiště"],
      ["druid", "keltský kněz"], ["torques", "keltský náhrdelník"],
      ["Germáni", "národy, které přišly po Keltech"], ["stěhování národů", "pohyb národů v 4. století"],
      ["Marobud", "germánský vládce na našem území"], ["Keltové", "stavěli oppida a razili mince"],
    ],
    0
  ),
  ...G.records(
    [
      ["Keltové", "první známý národ na našem území"], ["oppidum", "keltské hradiště"],
      ["druid", "keltský kněz"], ["Germáni", "nástupci Keltů"],
    ],
    0
  ),
], { avoid, seed: 3311 });
B["dej-3-slovane"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["Slované", "národy, které přišly v 6. století"],
      ["Sámova říše", "první slovanský útvar na našem území"],
      ["Sámo", "kupec, který sjednotil Slovany"],
      ["Velká Morava", "slovanský stát na Moravě"],
      ["Cyril a Metoděj", "věrozvěsti, kteří přinesli křesťanství"],
      ["Konstantin a Metoděj", "tvůrci hlaholice"],
      ["hlaholice", "písmo Cyrila a Metoděje"],
      ["kníže Rastislav", "vládce Velké Moravy"],
      ["křesťanství", "náboženství přinesené na Velkou Moravu"],
    ],
    0
  ),
  ...G.records(
    [
      ["6. století", "příchod Slovanů"],
      ["863", "příchod Cyrila a Metoděje na Velkou Moravu"],
      ["Velká Morava", "první stát západních Slovanů"],
      ["hlaholice", "písmo Cyrila a Metoděje"],
    ],
    0
  ),
], { avoid, seed: 3321 });
B["dej-velka-morava-slovane"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["Velká Morava", "první stát západních Slovanů"],
      ["Cyril a Metoděj", "věrozvěsti na Velké Moravě"],
      ["hlaholice", "písmo vytvořené Cyrilem"],
      ["Metoděj", "arcibiskup a bratr Cyrila"],
      ["Rastislav", "kníže, který pozval věrozvěsty"],
      ["Svatopluk", "nejmocnější vládce Velké Moravy"],
      ["Nitranské knížectví", "knížectví před Velkou Moravou"],
      ["nájezdy Maďarů", "ukončily Velkou Moravu"],
    ],
    0
  ),
  ...G.records(
    [
      ["863", "příchod věrozvěstů"], ["hlaholice", "písmo Cyrila a Metoděje"],
      ["Metoděj", "arcibiskup Velké Moravy"], ["Maďaři", "nájezdy, které ukončily Velkou Moravu"],
    ],
    0
  ),
], { avoid, seed: 3331 });
B["dej-3-povesti"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["Praotec Čech", "podle pověsti přišel na horu Říp"],
      ["Říp", "hora, na které praotec Čech spatřil zemi"],
      ["Krok", "podle pověsti soudce a otec kněžny Libuše"],
      ["Libuše", "kněžna, která věštila slávu Prahy"],
      ["Přemysl", "podle pověsti zakladatel dynastie"],
      ["Dívčí válka", "pověst o boji žen a mužů"],
      ["Šárka", "hrdinka pověsti o dívčí válce"],
      ["Horymír", "pověst o skoku přes hradby"],
      ["Blaník", "hora s blanickými rytíři"],
      ["Kosmas", "kronikář, který pověsti zapsal"],
    ],
    0
  ),
  ...G.records(
    [
      ["Čech", "praotec národa"], ["Libuše", "kněžna a věštkyně"],
      ["Přemysl", "zakladatel dynastie"], ["Blaník", "hora s rytíři"],
    ],
    0
  ),
], { avoid, seed: 3341 });
B["dej-3-prvni-premyslovci"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["Bořivoj", "první křesťanský kníže z Přemyslovců"],
      ["Ludmila", "světice a babička sv. Václava"],
      ["Svatý Václav", "kníže, patron české země"],
      ["Boleslav I.", "kníže, bratr sv. Václava"],
      ["Boleslav II.", "kníže, který upevnil český stát"],
      ["Přemyslovci", "první česká vládnoucí dynastie"],
      ["Svatý Vojtěch", "biskup zavražděný v roce 997"],
      ["kníže Oldřich", "kníže, který připojil Moravu"],
    ],
    0
  ),
  ...G.records(
    [
      ["Svatý Václav", "patron české země"],
      ["Přemyslovci", "první česká dynastie"],
      ["Ludmila", "světice a babička sv. Václava"],
      ["Boleslav I.", "bratr sv. Václava"],
    ],
    0
  ),
], { avoid, seed: 3351 });
B["dej-prvni-premyslovci"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["Přemyslovci", "první česká vládnoucí dynastie"],
      ["Svatý Václav", "patron české země"],
      ["Bořivoj", "první křesťanský kníže"],
      ["Ludmila", "světice a babička sv. Václava"],
      ["Boleslav I.", "kníže, bratr sv. Václava"],
      ["Boleslav II.", "kníže, který upevnil stát"],
      ["Svatý Vojtěch", "biskup a světec"],
      ["kníže Oldřich", "kníže, který připojil Moravu"],
      ["Přemysl Otakar I.", "král, který získal zlatou bulu"],
    ],
    0
  ),
  ...G.records(
    [
      ["Svatý Václav", "kníže a patron"], ["Přemyslovci", "první česká dynastie"],
      ["Přemysl Otakar I.", "král se zlatou bulou"], ["Ludmila", "babička sv. Václava"],
    ],
    0
  ),
], { avoid, seed: 3361 });

module.exports = B;
