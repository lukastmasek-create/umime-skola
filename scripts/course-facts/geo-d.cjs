// Zeměpis: mapa a orientace, počasí, krajina, voda, doprava, Praha, symboly.
"use strict";
const { compose } = require("./_compose.cjs");
const G = require("./_gen.cjs");
const D = require("./_geodata.cjs");

const B = {};

// ---------- mapa a orientace ----------
const MAPA_FAKTA = [
  ["legenda", "soupis značek a vysvětlivek pod mapou"],
  ["měřítko", "údaj, kolikrát je mapa zmenšená"],
  ["vrstevnice", "čára spojující místa stejné nadmořské výšky"],
  ["kompas", "přístroj ukazující sever"],
  ["buzola", "kompas s pravítkem pro práci v terénu"],
  ["GPS", "určování polohy pomocí satelitů"],
  ["glóbus", "zmenšený model Země"],
  ["atlas", "kniha s mapami"],
  ["plán", "podrobný nákres území shora"],
  ["severka", "značka ukazující sever na mapě"],
  ["poledník", "čára spojující severní a jižní pól"],
  ["rovnoběžka", "čára rovnoběžná s rovníkem"],
];
B["zem-orientace-mapa"] = ({ avoid = [] } = {}) => compose(G.feature(MAPA_FAKTA, 0), { avoid, seed: 501 });
B["zem-p-mapa"] = ({ avoid = [] } = {}) => compose(
  [
    ...G.feature(MAPA_FAKTA, 1),
    ...G.records(
      [
        ["1 : 10 000", "měřítko podrobného plánu města"],
        ["1 : 1 000 000", "měřítko přehledové mapy státu"],
        ["sever", "světová strana nahoře na mapě"],
        ["východ", "světová strana vpravo na mapě"],
      ],
      0
    ),
  ],
  { avoid, seed: 511 }
);
B["zem-4-meritko-legenda"] = ({ avoid = [] } = {}) => compose(
  [
    ...G.feature(
      [
        ["měřítko", "poměr zmenšení mapy"],
        ["legenda", "vysvětlivky značek"],
        ["vrstevnice", "čára stejné nadmořské výšky"],
        ["nadmořská výška", "výška místa nad hladinou moře"],
        ["turistická značka", "barevný pruh na stromech a skalách"],
        ["katastrální mapa", "mapa pozemků a parcel"],
        ["tematická mapa", "mapa zaměřená na jedno téma"],
        ["výškopis", "vyjádření výšky terénu v mapě"],
        ["mapový klíč", "seznam značek v mapě"], ["souřadnicová síť", "čtvercová síť na mapě"],
        ["šrafy", "čárkování pro znázornění svahů"],
      ],
      0
    ),
    ...G.records(
      [
        ["1 : 50 000", "měřítko turistické mapy"],
        ["1 : 200 000", "měřítko automapy"],
        ["5 cm na mapě", "250 m ve skutečnosti při měřítku 1 : 5 000"],
      ],
      1
    ),
  ],
  { avoid, seed: 521 }
);
B["zem-9-mapy-gps-gis"] = ({ avoid = [] } = {}) => compose(
  [
    ...G.feature(
      [
        ["GPS", "satelitní určování polohy"],
        ["GIS", "geografický informační systém"],
        ["souřadnice", "čísla určující polohu bodu"],
        ["dron", "bezpilotní letadlo pro snímkování krajiny"],
        ["dálkový průzkum Země", "pozorování Země ze satelitů"],
        ["digitální mapa", "mapa v počítači nebo telefonu"],
        ["katastr nemovitostí", "evidence pozemků a budov"],
        ["vrstvy v GIS", "oddělené datové tematické celky"],
      ],
      1
    ),
    ...G.concepts(
      [
        ["GPS", "globální polohový systém"], ["GIS", "geografický informační systém"],
        ["WGS84", "souřadnicový systém GPS"], ["satelit", "družice obíhající Zemi"],
      ],
      1
    ),
  ],
  { avoid, seed: 531 }
);
B["zem-1-plan-mapa"] = ({ avoid = [] } = {}) => compose(
  [
    ...G.feature(MAPA_FAKTA.slice(0, 9), 1),
    ...G.concepts(
      [
        ["plán", "nákres shora v měřítku"], ["mapa", "zmenšený obraz zemského povrchu"],
        ["legenda", "vysvětlení značek"], ["měřítko", "poměr zmenšení"],
      ],
      2
    ),
  ],
  { avoid, seed: 541 }
);
B["zem-2-svetove-strany"] = ({ avoid = [] } = {}) => compose(
  [
    ...G.feature(
      [
        ["sever", "světová strana, kde je Polárka"], ["jih", "světová strana naproti severu"],
        ["východ", "světová strana, kde vychází Slunce"], ["západ", "světová strana, kde zapadá Slunce"],
        ["severovýchod", "strana mezi severem a východem"], ["jihozápad", "strana mezi jihem a západem"],
        ["kompas", "přístroj na určení světových stran"], ["Polárka", "hvězda ukazující sever"],
      ],
      0
    ),
    ...G.records(
      [
        ["4", "počet hlavních světových stran"], ["8", "počet světových stran včetně vedlejších"],
        ["N", "označení severu na kompasu"], ["S", "označení jihu v angličtině"],
      ],
      1
    ),
  ],
  { avoid, seed: 551 }
);

// ---------- počasí a podnebí ----------
const POCASI_FAKTA = [
  ["teploměr", "přístroj na měření teploty"],
  ["srážkoměr", "přístroj na měření srážek"],
  ["anemometr", "přístroj na měření větru"],
  ["barometr", "přístroj na měření tlaku vzduchu"],
  ["hygrometr", "přístroj na měření vlhkosti"],
  ["předpověď počasí", "odhad budoucího počasí"],
  ["meteorologie", "věda o počasí"],
  ["oblačnost", "množství mraků na obloze"],
  ["rosa", "kapky vody na trávě ráno"],
  ["mlha", "oblak nízko nad zemí"],
  ["duha", "barevný oblouk po dešti"],
  ["blesk", "elektrický výboj v bouřce"],
];
B["zem-pocasi-podnebi"] = ({ avoid = [] } = {}) => compose(
  [
    ...G.feature(POCASI_FAKTA, 0),
    ...G.concepts(
      [
        ["jaro", "roční období po zimě"], ["léto", "nejteplejší roční období"],
        ["podzim", "roční období po létě"], ["zima", "nejchladnější roční období"],
      ],
      0
    ),
  ],
  { avoid, seed: 561 }
);
B["zem-p-priroda"] = ({ avoid = [] } = {}) => compose(
  [
    ...G.feature(POCASI_FAKTA, 1),
    ...G.concepts(D.PODNEBI.map((r) => [r[0], r[1]]), 0),
  ],
  { avoid, seed: 571 }
);
B["zem-9-atmosfera-podnebi"] = ({ avoid = [] } = {}) => compose(
  [
    ...G.feature(
      [
        ["atmosféra", "vzdušný obal Země"], ["troposféra", "nejnižší vrstva atmosféry"],
        ["stratosféra", "vrstva s ozonovou vrstvou"], ["ozonová vrstva", "chrání před UV zářením"],
        ["skleníkový efekt", "zadržování tepla v atmosféře"], ["podnebí", "dlouhodobý průměr počasí"],
        ["počasí", "okamžitý stav atmosféry"], ["monzun", "sezónní vítr v Asii"],
      ],
      0
    ),
    ...G.concepts(D.PODNEBI.map((r) => [r[0], r[1]]), 1),
  ],
  { avoid, seed: 581 }
);
B["zem-2-krajina-tvary"] = ({ avoid = [] } = {}) => compose(
  [
    ...G.feature(
      [
        ["nížina", "rovinná krajina v nízké nadmořské výšce"], ["pahorkatina", "krajina s mírnými kopci"],
        ["vrchovina", "krajina s vyššími kopci"], ["hora", "výrazný vrchol krajiny"],
        ["údolí", "sníženina mezi kopci"], ["kotlina", "sníženina obklopená kopci"],
        ["rovina", "zcela plochá krajina"], ["svah", "šikmý povrch kopce"],
        ["hřeben", "protáhlý vrchol pohoří"], ["sedlo", "nejnižší místo mezi vrcholy"],
        ["průsmyk", "průchod mezi horami"], ["planina", "rozlehlá mírně zvlněná krajina"],
      ],
      0
    ),
    ...G.records(
      [
        ["Sněžka", "nejvyšší hora Česka"], ["1 603 m", "výška Sněžky"],
        ["nadmořská výška", "výška nad hladinou moře"],
      ],
      1
    ),
  ],
  { avoid, seed: 591 }
);

// ---------- voda ----------
const VODA_FAKTA = [
  ["řeka", "větší přirozený vodní tok"],
  ["potok", "menší vodní tok"],
  ["pramen", "místo, kde vodní tok vzniká"],
  ["ústí", "místo, kde se řeka vlévá do jiné vody"],
  ["soutok", "místo setkání dvou řek"],
  ["povodí", "území, ze kterého voda stéká do řeky"],
  ["jezero", "přirozená vodní nádrž"],
  ["rybník", "umělá nádrž na chov ryb"],
  ["přehrada", "vodní dílo zadržující vodu"],
  ["podzemní voda", "voda v půdě a horninách"],
  ["koloběh vody", "neustálý pohyb vody v přírodě"],
  ["vodní tok", "voda tekoucí korytem"],
];
B["zem-voda-krajina"] = ({ avoid = [] } = {}) => compose(G.feature(VODA_FAKTA, 0), { avoid, seed: 601 });
B["zem-2-voda-v-krajine"] = ({ avoid = [] } = {}) => compose(
  [
    ...G.feature(VODA_FAKTA, 1),
    ...G.records(
      [
        ["Vltava", "nejdelší řeka v Česku"], ["Labe", "řeka odtékající do Severního moře"],
        ["Morava", "řeka odtékající do Dunaje"], ["Odra", "řeka odtékající do Baltského moře"],
      ],
      0
    ),
  ],
  { avoid, seed: 611 }
);
B["zem-9-hydrosfera-oceany"] = ({ avoid = [] } = {}) => compose(
  [
    ...G.feature(
      [
        ["hydrosféra", "vodní obal Země"], ["vodní cyklus", "koloběh vody v přírodě"],
        ["průměrný obsah soli v moři", "asi 3,5 %"], ["ledovec", "masa ledu, která se pohybuje"],
        ["podzemní voda", "voda v horninách pod povrchem"], ["sladká voda", "voda bez velkého množství soli"],
        ["mořský proud", "pohyb vody v oceánu"], ["příliv a odliv", "pravidelné zvedání a klesání hladiny"],
      ],
      1
    ),
    ...G.concepts(D.OCEANY.map((r) => [r[0], r[1]]), 2),
  ],
  { avoid, seed: 621 }
);

// ---------- doprava ----------
B["zem-2-doprava-bezpecnost"] = ({ avoid = [] } = {}) => compose(
  [
    ...G.feature(
      [
        ["přechod pro chodce", "místo k přecházení silnice"], ["semafor", "světelné řízení provozu"],
        ["STOP", "značka pro zastavení"], ["zebra", "bílé pruhy na přechodu"],
        ["přilba", "chrání hlavu cyklisty"], ["bezpečnostní pás", "chrání pasažéra v autě"],
        ["hasiči", "jednotka pro hašení požárů"], ["záchranka", "zdravotnická pomoc při nehodě"],
      ],
      0
    ),
    ...G.records(
      [
        ["150", "číslo na hasiče"], ["155", "číslo na záchranku"], ["158", "číslo na policii"],
        ["112", "jednotné evropské tísňové číslo"],
      ],
      0
    ),
  ],
  { avoid, seed: 631 }
);
B["zem-3-doprava-prace"] = ({ avoid = [] } = {}) => compose(
  [
    ...G.feature(
      [
        ["silnice", "cesta pro auta"], ["železnice", "dráha pro vlaky"],
        ["letiště", "místo pro vzlet a přistání letadel"], ["přístav", "místo pro nakládání lodí"],
        ["autobusová zastávka", "místo nástupu do autobusu"], ["MHD", "městská hromadná doprava"],
        ["kamion", "nákladní auto pro dálkovou dopravu"], ["cyklostezka", "vyhrazená cesta pro kola"],
      ],
      1
    ),
    ...G.concepts(
      [
        ["řidič", "řídí vozidlo"], ["průvodčí", "kontroluje jízdenky ve vlaku"],
        ["dispečer", "koordinuje dopravu"], ["pilot", "řídí letadlo"],
        ["strojvedoucí", "řídí vlak"], ["kapitán", "velí lodi"],
      ],
      1
    ),
  ],
  { avoid, seed: 641 }
);

// ---------- Praha, symboly, UNESCO ----------
B["zem-2-praha"] = ({ avoid = [] } = {}) => compose(
  [
    ...G.feature(
      [
        ["Karlův most", "gotický most se sochami přes Vltavu"],
        ["Pražský hrad", "sídlo prezidenta nad Vltavou"],
        ["Staroměstský orloj", "astronomické hodiny na Staroměstském náměstí"],
        ["katedrála sv. Víta", "gotická katedrála v areálu Pražského hradu"],
        ["Petřín", "kopec s rozhlednou v centru Prahy"],
        ["Václavské náměstí", "náměstí se sochou sv. Václava"],
        ["Vyšehrad", "historická pevnost nad Vltavou"],
        ["Malá Strana", "čtvrť pod Pražským hradem"],
        ["Národní divadlo", "divadlo na břehu Vltavy"],
        ["Strahovský klášter", "klášter na Strahově"],
        ["Letenská pláň", "park na Letné"],
      ],
      0
    ),
    ...G.records(
      [
        ["Vltava", "řeka protékající Prahou"], ["1,3 milionu", "počet obyvatel Prahy"],
        ["Karel IV.", "založil Univerzitu Karlovu"], ["metro A, B a C", "trasy pražského metra"],
        ["Václav Havel", "jméno pražského letiště"], ["Troja", "čtvrť se ZOO a botanickou zahradou"],
      ],
      1
    ),
  ],
  { avoid, seed: 651 }
);
B["zem-2-cr-symboly"] = ({ avoid = [] } = {}) => compose(
  [
    ...G.feature(
      [
        ["státní hymna", "Kde domov můj"], ["státní vlajka", "modrý klín a bílý s červeným pruhem"],
        ["velký státní znak", "čtyři pole s historickými zeměmi"], ["národní strom", "lípa"],
        ["státní barvy", "bílá a červená"], ["prezidentská standarta", "bílý lev na červeném poli"],
        ["malý státní znak", "lev a orlice ve čtyřech polích"], ["státní pečeť", "užívá se při významných aktech"],
      ],
      0
    ),
    ...G.records(
      [
        ["Praha", "hlavní město Česka"], ["Česko", "stát ve střední Evropě"],
        ["8,9 milionu", "počet obyvatel ČR (přibližně)"], ["3", "počet historických zemí: Čechy, Morava, Slezsko"],
      ],
      1
    ),
  ],
  { avoid, seed: 661 }
);
B["zem-4-unesco-cr"] = ({ avoid = [] } = {}) => compose(
  [
    ...G.feature(D.CZ_UNESCO, 0),
    ...G.concepts(
      [
        ["UNESCO", "organizace OSN pro vzdělání a kulturu"], ["památka UNESCO", "mezinárodně chráněná památka"],
        ["historické centrum", "chráněná stará část města"], ["kulturní krajina", "člověkem utvářená krajina"],
      ],
      1
    ),
  ],
  { avoid, seed: 671 }
);
B["zem-cr-pamatky-mesta"] = ({ avoid = [] } = {}) => compose(
  [
    ...G.feature(D.CZ_UNESCO.slice(2), 1),
    ...G.feature(D.CZ_MESTA_ZAJIMAVA, 1),
  ],
  { avoid, seed: 681 }
);
B["zem-3-mesta-cr"] = ({ avoid = [] } = {}) => compose(
  [
    ...G.feature(D.CZ_MESTA_ZAJIMAVA, 0),
    ...G.whereIs(D.CZ_MESTA, "", 2),
  ],
  { avoid, seed: 691 }
);
B["zem-1-zeme-svet"] = ({ avoid = [] } = {}) => compose(
  [
    ...G.feature(
      [
        ["Země", "planeta, na které žijeme"], ["Slunce", "nejbližší hvězda k Zemi"],
        ["Měsíc", "přirozená družice Země"], ["světadíl", "velká souš na Zemi"],
        ["oceán", "velká vodní plocha na Zemi"], ["glóbus", "model Země"],
        ["atmosféra", "vzdušný obal Země"], ["oběžná dráha", "dráha planety kolem Slunce"],
      ],
      0
    ),
    ...G.records(
      [
        ["7", "počet světadílů"], ["5", "počet oceánů"], ["Asie", "největší světadíl"],
        ["Tichý oceán", "největší oceán"], ["Evropa", "světadíl, na kterém leží Česko"],
      ],
      1
    ),
  ],
  { avoid, seed: 701 }
);
B["zem-vesmir-zeme"] = ({ avoid = [] } = {}) => compose(
  [
    ...G.feature(
      [
        ["Slunce", "hvězda ve středu sluneční soustavy"], ["planeta", "těleso obíhající kolem hvězdy"],
        ["Měsíc", "přirozená družice Země"], ["galaxie", "velké seskupení hvězd"],
        ["asteroid", "menší těleso sluneční soustavy"], ["kometa", "těleso s ohonem z ledu a prachu"],
        ["rotace Země", "otáčení kolem vlastní osy"], ["oběh Země", "pohyb kolem Slunce"],
        ["gravitace", "síla, která drží planety na dráze"],
        ["světelný rok", "vzdálenost, kterou světlo urazí za rok"],
        ["sluneční soustava", "Slunce a tělesa kolem něj"],
        ["vesmír", "vše, co existuje"],
      ],
      0
    ),
    ...G.records(D.VESMIR.map((r) => [r[0], r[1]]), 0),
  ],
  { avoid, seed: 711 }
);
B["zem-1-domov-okoli"] = ({ avoid = [] } = {}) => compose(
  [
    ...G.feature(
      [
        ["adresa", "údaj, kde bydlíme"], ["obec", "sídlo s vlastním úřadem"],
        ["starosta", "stojí v čele obce"], ["pošta", "posílá dopisy a balíky"],
        ["knihovna", "půjčuje knihy"], ["lékárna", "prodává léky"],
        ["hasiči", "hasí požáry"], ["policie", "chrání bezpečnost"],
      ],
      0
    ),
    ...G.records(
      [
        ["150", "číslo na hasiče"], ["155", "číslo na záchranku"], ["158", "číslo na policii"],
        ["112", "tísňové číslo v EU"],
      ],
      0
    ),
  ],
  { avoid, seed: 721 }
);
B["zem-1-obec-mesto"] = ({ avoid = [] } = {}) => compose(
  [
    ...G.feature(
      [
        ["město", "sídlo s městskými právy"], ["vesnice", "menší sídlo bez městských práv"],
        ["starosta", "vede obec"], ["primátor", "vede velké město"],
        ["radnice", "sídlo vedení města"], ["městský úřad", "úřad města"],
        ["katastr", "území obce"], ["MHD", "městská hromadná doprava"],
      ],
      1
    ),
    ...G.concepts(
      [
        ["obec", "nejmenší správní celek"], ["kraj", "vyšší správní celek"],
        ["okres", "správní celek mezi obcí a krajem"], ["zastupitelstvo", "volený orgán obce"],
      ],
      1
    ),
  ],
  { avoid, seed: 731 }
);
B["zem-1-cesta-do-skoly"] = ({ avoid = [] } = {}) => compose(
  [
    ...G.feature(
      [
        ["přechod pro chodce", "místo k přecházení silnice"], ["semafor", "řídí provoz světly"],
        ["zebra", "bílé pruhy na přechodu"], ["zastávka", "místo nástupu do autobusu"],
        ["reflexní prvek", "zvyšuje viditelnost chodce"], ["přilba", "chrání hlavu cyklisty"],
        ["bezpečnostní pás", "chrání v autě"], ["chodník", "cesta pro chodce"],
      ],
      1
    ),
    ...G.records(
      [
        ["zelená", "barva semaforu pro chůzi"], ["červená", "barva semaforu pro stání"],
        ["STOP", "značka pro zastavení"], ["vpravo", "strana, po které chodíme po silnici"],
      ],
      0
    ),
  ],
  { avoid, seed: 741 }
);

module.exports = B;
