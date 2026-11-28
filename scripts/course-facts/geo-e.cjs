// Zeměpis: obyvatelstvo, hospodářství, nerostné bohatství, litosféra, globální problémy.
"use strict";
const { compose } = require("./_compose.cjs");
const G = require("./_gen.cjs");
const D = require("./_geodata.cjs");

const B = {};

const OBYVATELSTVO = [
  ["populace", "počet obyvatel určitého území"],
  ["sčítání lidu", "zjišťování počtu a struktury obyvatel"],
  ["porodnost", "počet narozených dětí"],
  ["úmrtnost", "počet zemřelých lidí"],
  ["přirozený přírůstek", "rozdíl mezi porodností a úmrtností"],
  ["migrace", "stěhování obyvatel"],
  ["hustota zalidnění", "počet obyvatel na kilometr čtvereční"],
  ["urbanizace", "přesun obyvatel do měst"],
  ["demografie", "věda o obyvatelstvu"],
  ["věková pyramida", "graf věkového složení obyvatel"],
  ["gramotnost", "schopnost číst a psát"],
  ["menšina", "skupina obyvatel odlišná od většiny"],
];

const HOSPODARSTVI = [
  ["zemědělství", "pěstování plodin a chov zvířat"],
  ["průmysl", "výroba zboží v továrnách"],
  ["služby", "činnosti poskytované zákazníkům"],
  ["doprava", "přeprava osob a nákladů"],
  ["obchod", "prodej a nákup zboží"],
  ["energetika", "výroba a rozvod energie"],
  ["HDP", "hrubý domácí produkt"],
  ["export", "vývoz zboží do zahraničí"],
  ["import", "dovoz zboží ze zahraničí"],
  ["investice", "vložení peněz do rozvoje"],
  ["turistika", "cestování za poznáním a odpočinkem"],
  ["lesnictví", "hospodaření v lesích"],
];

const NEROSTY = [
  ["černé uhlí", "Ostravsko a Karvinsko"],
  ["hnědé uhlí", "Mostecko a Sokolovsko"],
  ["kaolin", "Karlovarsko"],
  ["granát", "České středohoří"],
  ["grafit", "jižní Čechy"],
  ["vápenec", "Český a Moravský kras"],
  ["sklářský písek", "severní Čechy"],
  ["uran", "Dolní Rožínka"],
  ["vltavín", "jižní Čechy"],
  ["sádrovec", "Opavsko"],
  ["žula", "Šumava a Vysočina"],
  ["rula", "Český masiv"],
];

const GLOBALNI = [
  ["globální oteplování", "zvyšování průměrné teploty Země"],
  ["skleníkový efekt", "zadržování tepla v atmosféře"],
  ["ozonová díra", "úbytek ozonu ve stratosféře"],
  ["kyselý déšť", "srážky s oxidy síry a dusíku"],
  ["odlesňování", "mizení lesů kvůli těžbě"],
  ["dezertifikace", "rozšiřování pouští"],
  ["recyklace", "opětovné zpracování odpadu"],
  ["obnovitelná energie", "energie ze slunce, větru a vody"],
  ["biodiverzita", "rozmanitost živých druhů"],
  ["emise", "vypouštění škodlivin do ovzduší"],
  ["uhlíková stopa", "množství skleníkových plynů z činnosti"],
  ["udržitelný rozvoj", "rozvoj, který neškodí přírodě"],
];

B["zem-obyvatelstvo-sveta"] = ({ avoid = [] } = {}) => compose(
  [...G.feature(OBYVATELSTVO, 0), ...G.records([["Čína a Indie", "státy s nejvíce obyvateli světa"], ["Asie", "nejlidnatější světadíl"], ["Vatikán", "nejmenší stát světa"], ["Monako", "druhý nejmenší stát světa"]], 0)],
  { avoid, seed: 801 }
);
B["zem-9-obyvatelstvo-sveta"] = ({ avoid = [] } = {}) => compose(
  [
    ...G.feature(OBYVATELSTVO, 1),
    ...G.records(
      [
        ["8 miliard", "počet obyvatel světa (2022)"], ["Čína a Indie", "nejlidnatější státy"],
        ["Asie", "nejlidnatější světadíl"], ["Vatikán", "nejmenší stát světa"],
        ["Nigérie", "nejlidnatější stát Afriky"], ["Indie", "nejlidnatější stát světa (2023)"],
      ],
      1
    ),
  ],
  { avoid, seed: 811 }
);
B["zem-p-obyvatelstvo"] = ({ avoid = [] } = {}) => compose(
  [
    ...G.feature(OBYVATELSTVO, 1),
    ...G.feature(HOSPODARSTVI.slice(0, 8), 1),
  ],
  { avoid, seed: 821 }
);
B["zem-8-cr-obyvatelstvo"] = ({ avoid = [] } = {}) => compose(
  [
    ...G.feature(OBYVATELSTVO.slice(0, 9), 0),
    ...G.records(
      [
        ["10,9 milionu", "počet obyvatel ČR (2021)"], ["Praha", "největší město ČR"],
        ["Brno", "druhé největší město ČR"], ["Ostrava", "třetí největší město ČR"],
        ["Středočeský kraj", "nejlidnatější kraj ČR"],
        ["1,3 milionu", "počet obyvatel Prahy"],
        ["Nejmenší počet obyvatel", "Karlovarský kraj"],
      ],
      1
    ),
    ...G.whereIs(D.CZ_MESTA.slice(0, 10), "", 2),
  ],
  { avoid, seed: 831 }
);
B["zem-8-cr-hospodarstvi"] = ({ avoid = [] } = {}) => compose(
  [
    ...G.feature(HOSPODARSTVI, 0),
    ...G.records(
      [
        ["Škoda Auto", "největší česká automobilka"], ["Pilsner Urquell", "plzeňské pivo"],
        ["Baťa", "obuvnická firma ze Zlína"], ["Budvar", "budějovický pivovar"],
        ["ČEZ", "česká energetická firma"], ["České dráhy", "národní železniční dopravce"],
        ["Karlovarsko", "lázeňství a minerální prameny"], ["Jižní Morava", "vinařství"],
      ],
      1
    ),
  ],
  { avoid, seed: 841 }
);
B["zem-cr-obyvatele-hospodarstvi"] = ({ avoid = [] } = {}) => compose(
  [
    ...G.feature(OBYVATELSTVO.slice(0, 8), 0),
    ...G.feature(HOSPODARSTVI.slice(0, 8), 1),
    ...G.records([["Praha", "největší město ČR"], ["Brno", "druhé největší město ČR"], ["Ostrava", "třetí největší město ČR"], ["Plzeň", "město s pivovarem Pilsner Urquell"]], 0),
  ],
  { avoid, seed: 851 }
);
B["zem-4-nerostne-bohatstvi"] = ({ avoid = [] } = {}) => compose(G.feature(NEROSTY, 0), { avoid, seed: 861 });
B["zem-9-litosfera-tektonika"] = ({ avoid = [] } = {}) => compose(
  [
    ...G.feature(
      [
        ["litosféra", "pevný obal Země z desek"], ["magma", "roztavená hornina pod povrchem"],
        ["láva", "magma na povrchu"], ["zemětřesení", "uvolnění energie v zemské kůře"],
        ["sopka", "místo výstupu magmatu"], ["epicentrum", "bod nad ohniskem zemětřesení"],
        ["zlom", "prasklina v zemské kůře"], ["vrásnění", "vznik pohoří tlakem"],
        ["subdukce", "podsouvání desky pod druhou"], ["Ohnivý kruh", "pásmo sopek kolem Tichého oceánu"],
      ],
      0
    ),
    ...G.feature(
      [
        ["Richterova stupnice", "stupnice pro měření síly zemětřesení"],
        ["Etna", "nejvyšší činná sopka Evropy"],
        ["Mont Blanc", "nejvyšší hora Alp"],
        ["Pangea", "dávný superkontinent"],
        ["desková tektonika", "pohyb litosférických desek"],
      ],
      1
    ),
    ...G.feature(
      [
        ["zemská kůra", "nejsvrchnější pevná vrstva Země"],
        ["plášť", "vrstva pod kůrou s magmatem"],
        ["zemské jádro", "nejhlubší vrstva Země"],
        ["astenosféra", "částečně roztavená vrstva pláště"],
      ],
      1
    ),
  ],
  { avoid, seed: 871 }
);
B["zem-9-globalni-problemy"] = ({ avoid = [] } = {}) => compose(G.feature(GLOBALNI, 0), { avoid, seed: 881 });
B["zem-p-vlajky-a-statni-symboly"] = ({ avoid = [] } = {}) => compose(
  [
    ...G.feature(
      [
        ["vlajka", "symbol státu s pruhy a znaky"], ["státní znak", "heraldický symbol státu"],
        ["hymna", "slavnostní píseň státu"], ["hlavní město", "sídlo vlády státu"],
        ["monarchie", "stát v čele s králem"], ["republika", "stát v čele s prezidentem"],
        ["federace", "spojení států s vlastní ústavou"], ["demokracie", "vláda lidu"],
      ],
      0
    ),
    ...G.records(
      [
        ["USA", "stát s hvězdami a pruhy na vlajce"], ["Kanada", "stát s javorovým listem na vlajce"],
        ["Japonsko", "stát s červeným kruhem na vlajce"], ["Švýcarsko", "stát s bílým křížem na vlajce"],
        ["Řecko", "stát s modrými pruhy a křížem"], ["Česko", "stát s modrým klínem na vlajce"],
      ],
      1
    ),
  ],
  { avoid, seed: 891 }
);

module.exports = B;
