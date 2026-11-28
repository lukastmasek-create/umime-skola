// Čeština: skladba, tvarosloví a sloh pro 2. stupeň a přijímačky.
"use strict";
const { compose } = require("./_compose.cjs");
const G = require("./_gen.cjs");

const B = {};

const VETNE_CLENY = [
  ["podmět", "kdo nebo co vykonává děj"],
  ["přísudek", "vyjadřuje děj nebo stav"],
  ["předmět", "ptáme se na něj pádovými otázkami kromě 1. a 5. pádu"],
  ["přívlastek", "rozvíjí podstatné jméno"],
  ["příslovečné určení", "určuje okolnosti děje"],
  ["doplněk", "rozvíjí podmět i přísudek zároveň"],
  ["věta", "obsahuje podmět a přísudek"],
  ["větný ekvivalent", "nemá podmět ani přísudek"],
];

const SOUVETI = [
  ["souvětí souřadné", "věty jsou na sobě nezávislé"],
  ["souvětí podřadné", "jedna věta je řídící, druhá závislá"],
  ["věta hlavní", "může stát samostatně"],
  ["věta vedlejší", "nemůže stát samostatně"],
  ["poměr slučovací", "děje se prostě sčítají"],
  ["poměr odporovací", "děje si odporují"],
  ["poměr příčinný", "jedna věta vysvětluje příčinu druhé"],
  ["poměr důsledkový", "druhá věta je důsledkem první"],
];

const VEDLEJSI_VETY = [
  ["vedlejší věta podmětná", "zastupuje podmět hlavní věty"],
  ["vedlejší věta předmětná", "zastupuje předmět hlavní věty"],
  ["vedlejší věta přívlastková", "rozvíjí podstatné jméno v hlavní větě"],
  ["vedlejší věta příslovečná časová", "určuje čas děje"],
  ["vedlejší věta příslovečná místní", "určuje místo děje"],
  ["vedlejší věta příslovečná příčinná", "určuje příčinu děje"],
  ["vedlejší věta příslovečná podmínková", "určuje podmínku děje"],
  ["vedlejší věta doplňková", "rozvíjí podmět i přísudek"],
];

const SLOVESNE_KATEGORIE = [
  ["slovesný čas", "přítomný, minulý a budoucí"],
  ["slovesný způsob", "oznamovací, rozkazovací a podmiňovací"],
  ["slovesný rod", "činný a trpný"],
  ["slovesný vid", "dokonavý a nedokonavý"],
  ["osoba", "1., 2. a 3. osoba"],
  ["číslo", "jednotné a množné"],
];

const SLOHOVE_UTVARY = [
  ["vypravování", "příběh s dějem a zápletkou"],
  ["popis", "vystižení vzhledu nebo vlastností"],
  ["líčení", "popis s citovým zabarvením"],
  ["charakteristika", "vystižení povahy osoby"],
  ["úvaha", "zamýšlení s argumenty"],
  ["výklad", "vysvětlení odborného tématu"],
  ["zpráva", "stručné sdělení události"],
  ["oznámení", "veřejné sdělení informace"],
  ["pozvání", "výzva k účasti na akci"],
  ["reklamace", "stížnost na vadné zboží"],
  ["životopis", "přehled vzdělání a praxe"],
  ["motivační dopis", "dopis pro přijetí do zaměstnání"],
];

const FUNKCNI_STYLY = [
  ["prostěsdělovací styl", "běžná komunikace"],
  ["odborný styl", "přesnost a odborné termíny"],
  ["publicistický styl", "noviny, časopisy a zpravodajství"],
  ["umělecký styl", "krásná literatura"],
  ["administrativní styl", "úřední dokumenty"],
  ["řečnický styl", "projevy před publikem"],
];

const SLOVOTVORBA = [
  ["předpona", "část slova před kořenem"],
  ["kořen", "společná část slov příbuzných"],
  ["přípona", "část slova za kořenem"],
  ["koncovka", "měnitelný konec slova"],
  ["slovo základové", "slovo, od kterého se tvoří nové"],
  ["slovo odvozené", "nově vytvořené slovo"],
  ["skládání", "tvoření slov skládáním dvou základů"],
  ["zkratka", "slovo vzniklé z počátečních písmen"],
];

const VYZNAM = [
  ["synonyma", "slova stejného nebo podobného významu"],
  ["antonyma", "slova opačného významu"],
  ["homonyma", "slova stejně znějící s jiným významem"],
  ["slova jednoznačná", "mají jen jeden význam"],
  ["slova mnohoznačná", "mají více významů"],
  ["slova citově zabarvená", "vyjadřují vztah mluvčího"],
  ["zdrobněliny", "slova s citovým zabarvením, např. domeček"],
  ["slova přejatá", "slova převzatá z jiných jazyků"],
];

const CIZI_SLOVA = [
  ["telefon", "přístroj na dorozumívání na dálku"],
  ["počítač", "není cizí slovo, ale české označení"],
  ["televize", "přenos obrazu na dálku"],
  ["auto", "samohybné vozidlo"],
  ["restaurace", "podnik s občerstvením"],
  ["hotel", "zařízení pro ubytování hostů"],
  ["fotbal", "míčová hra s kopáním do míče"],
  ["internet", "celosvětová počítačová síť"],
  ["produkt", "výrobek nebo výsledek činnosti"],
  ["informace", "zpráva nebo údaj"],
  ["kvalita", "jakost výrobku"],
  ["kultura", "souhrn duchovních hodnot společnosti"],
  ["sport", "pohybová činnost soutěžního charakteru"],
  ["archiv", "místo pro ukládání dokumentů"],
];

const ZKRATKY = [
  ["atd.", "a tak dále"], ["tj.", "to je"], ["např.", "například"],
  ["tj.", "to jest"], ["event.", "eventuálně"], ["resp.", "respektive"],
  ["apod.", "a podobně"], ["č.", "číslo"], ["str.", "strana"],
  ["mgr.", "magistr"], ["ing.", "inženýr"], ["mj.", "mimo jiné"],
  ["tzn.", "to znamená"], ["tzv.", "tak zvaný"],
];

const PRISLOVI = [
  ["Kdo jinému jámu kopá, sám do ní padá.", "kdo škodí druhým, škodí sobě"],
  ["Bez práce nejsou koláče.", "bez úsilí není odměna"],
  ["Ranní ptáče dál doskáče.", "kdo začne brzy, dosáhne víc"],
  ["Jak se do lesa volá, tak se z lesa ozývá.", "chování se nám vrací"],
  ["Lež má krátké nohy.", "lež se brzy prozradí"],
  ["Kdo šetří, má za tři.", "hospodárnost se vyplácí"],
  ["Dvakrát měř, jednou řež.", "nejdřív přemýšlej, potom jednej"],
  ["Vrána k vráně sedá, rovný rovného si hledá.", "lidé podobných vlastností se sdružují"],
  ["Mít oči všude.", "být pozorný"],
  ["Házet flintu do žita.", "vzdávat se předčasně"],
  ["Šít na někoho boudu.", "lhát nebo podvádět"],
  ["Být v sedmém nebi.", "být velmi šťastný"],
];

const FRAZEMY = [
  ["mít hlavu v oblacích", "být nepozorný nebo zasněný"],
  ["házet flintu do žita", "vzdávat se předčasně"],
  ["dostat se do úzkých", "octnout se ve svízelné situaci"],
  ["mluvit mimo", "odbočit od tématu"],
  ["mít něco za lubem", "chystat něco nepoctivého"],
  ["dělat z komára velblouda", "přehánět"],
  ["být jako ryba ve vodě", "cítit se dobře v nějakém prostředí"],
  ["jít někomu na ruku", "podporovat někoho"],
  ["mít pod čepicí", "být chytrý"],
  ["nést kůži na trh", "riskovat"],
  ["spát jako dudek", "spát hluboce"],
  ["vidět něco na vlastní oči", "být svědkem"],
];

B["cj-vetne-cleny"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(VETNE_CLENY, 0),
  ...G.concepts([
    ["Petr", "podmět"], ["čte", "přísudek"], ["knihu", "předmět"],
    ["novou", "přívlastek"], ["rychle", "příslovečné určení"],
    ["učitel", "podmět"], ["píše", "přísudek"], ["na tabuli", "příslovečné určení"],
  ], 0),
], { avoid, seed: 2001 });
B["cjp-vetne-cleny"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(VETNE_CLENY, 1),
  ...G.concepts([
    ["babička", "podmět"], ["vaří", "přísudek"], ["oběd", "předmět"],
    ["chutný", "přívlastek"], ["v kuchyni", "příslovečné určení"],
    ["děti", "podmět"], ["si hrají", "přísudek"], ["na zahradě", "příslovečné určení"],
  ], 1),
], { avoid, seed: 2011 });
B["cj-podmet-prisudek"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["podmět", "kdo nebo co vykonává děj"], ["přísudek", "vyjadřuje děj nebo stav"],
      ["holý podmět", "jen podstatné jméno"], ["rozvitý podmět", "podstatné jméno s přívlastkem"],
      ["holý přísudek", "jen sloveso"], ["rozvitý přísudek", "sloveso s předmětem"],
      ["přísudek slovesný", "tvořený slovesem"], ["přísudek jmenný se sponou", "tvořený být + jméno"],
    ],
    0
  ),
  ...G.concepts([
    ["Petr", "podmět holý"], ["malý Petr", "podmět rozvitý"],
    ["čte", "přísudek holý"], ["čte knihu", "přísudek rozvitý"],
    ["je student", "přísudek jmenný se sponou"], ["studenti", "podmět"],
  ], 0),
], { avoid, seed: 2021 });
B["cj-vety"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["věta oznamovací", "končí tečkou"], ["věta tázací", "končí otazníkem"],
      ["věta rozkazovací", "vyjadřuje příkaz"], ["věta přací", "vyjadřuje přání"],
      ["věta zvolací", "vyjadřuje cit a končí vykřičníkem"],
      ["věta jednočlenná", "nemá podmět ani přísudek"], ["věta dvojčlenná", "má podmět a přísudek"],
      ["větný ekvivalent", "nemá sloveso"],
    ],
    0
  ),
  ...G.concepts([
    ["Přijdu zítra.", "věta oznamovací"], ["Přijdeš zítra?", "věta tázací"],
    ["Přijď zítra!", "věta rozkazovací"], ["Kéž by přišel!", "věta přací"],
    ["Ach, to bolí!", "věta zvolací"], ["Prší.", "věta jednočlenná"],
  ], 0),
], { avoid, seed: 2031 });
B["cj-souveti"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(SOUVETI, 0),
  ...G.concepts([
    ["Přišel a usedl.", "souvětí souřadné"], ["Když přišel, usedl.", "souvětí podřadné"],
    ["ale", "poměr odporovací"], ["protože", "poměr příčinný"],
    ["a", "poměr slučovací"], ["proto", "poměr důsledkový"],
  ], 0),
], { avoid, seed: 2041 });
B["cjp-souveti"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(SOUVETI, 1),
  ...G.concepts([
    ["ale", "poměr odporovací"], ["protože", "poměr příčinný"], ["a", "poměr slučovací"],
    ["nebo", "poměr vylučovací"], ["proto", "poměr důsledkový"], ["totiž", "poměr příčinný"],
  ], 1),
], { avoid, seed: 2051 });
B["cj-8-souveti-souradne"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["poměr slučovací", "spojky a, i, ani, nebo"], ["poměr odporovací", "spojky ale, však, jenže"],
      ["poměr vylučovací", "spojky nebo, buď–nebo"], ["poměr příčinný", "spojky protože, neboť, totiž"],
      ["poměr důsledkový", "spojky proto, tedy, a tak"], ["poměr stupňovací", "spojky ba, dokonce"],
    ],
    0
  ),
  ...G.concepts([
    ["a", "poměr slučovací"], ["ale", "poměr odporovací"], ["nebo", "poměr vylučovací"],
    ["protože", "poměr příčinný"], ["proto", "poměr důsledkový"], ["dokonce", "poměr stupňovací"],
  ], 0),
], { avoid, seed: 2061 });
B["cj-8-souveti-podradne"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(VEDLEJSI_VETY, 0),
  ...G.concepts([
    ["kdo přijde", "vedlejší věta podmětná"], ["že přijde", "vedlejší věta předmětná"],
    ["který přišel", "vedlejší věta přívlastková"], ["když přišel", "vedlejší věta časová"],
    ["kde bydlel", "vedlejší věta místní"], ["protože pršelo", "vedlejší věta příčinná"],
  ], 0),
], { avoid, seed: 2071 });
B["cj-vedlejsi-vety"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(VEDLEJSI_VETY, 1),
  ...G.concepts([
    ["Kdo se bojí, nesmí do lesa.", "vedlejší věta podmětná"],
    ["Vím, že přijde.", "vedlejší věta předmětná"],
    ["Dům, který stojí na rohu, je starý.", "vedlejší věta přívlastková"],
    ["Když pršelo, zůstali jsme doma.", "vedlejší věta časová"],
    ["Šel tam, kde bydlel jeho bratr.", "vedlejší věta místní"],
    ["Nepřišel, protože onemocněl.", "vedlejší věta příčinná"],
  ], 0),
], { avoid, seed: 2081 });
B["cj-9-rozbor-souvet"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(VEDLEJSI_VETY, 1),
  ...G.concepts([
    ["Kdo se bojí, nesmí do lesa.", "dvě věty hlavní"], ["Vím, že přijde.", "jedna hlavní a jedna vedlejší"],
    ["Dům, který stojí na rohu, je starý.", "věta hlavní s vloženou vedlejší"],
    ["Když pršelo, zůstali jsme doma.", "vedlejší věta na začátku souvětí"],
  ], 1),
], { avoid, seed: 2091 });
B["cj-8-shoda-pristudku"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["shoda přísudku s podmětem", "řídí se rodem a číslem podmětu"],
      ["mužský rod životný", "v množném čísle koncovka -i"],
      ["mužský rod neživotný", "v množném čísle koncovka -y"],
      ["ženský rod", "v množném čísle koncovka -y"],
      ["střední rod", "v množném čísle koncovka -a"],
      ["všeobecný rod", "koncovka -y"],
    ],
    0
  ),
  ...G.concepts([
    ["studenti přišli", "mužský rod životný"], ["hrady stály", "mužský rod neživotný"],
    ["ženy přišly", "ženský rod"], ["města stála", "střední rod"],
    ["děti přišly", "všeobecný rod"], ["muži šli", "mužský rod životný"],
  ], 0),
], { avoid, seed: 2101 });
B["cj-7-rozsirene-vetne-cleny"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(VETNE_CLENY, 1),
  ...G.concepts([
    ["nový dům", "přívlastek shodný"], ["dům na rohu", "přívlastek neshodný"],
    ["čte knihu", "předmět"], ["v lese", "příslovečné určení místa"],
    ["večer", "příslovečné určení času"], ["protože pršelo", "vedlejší věta"],
  ], 0),
], { avoid, seed: 2111 });
B["cj-7-carky-v-souveti"] = ({ avoid = [] } = {}) => compose([
  ...G.fillIn(
    [
      ["Přišel jsem pozdě, _ jsem zmeškal autobus.", "protože", "věta příčinná se spojkou protože"],
      ["Byl unavený, _ šel spát.", "proto", "věta důsledková se spojkou proto"],
      ["Chtěl jsem jít, _ začalo pršet.", "ale", "poměr odporovací se spojkou ale"],
      ["Přijdu, _ budu mít čas.", "pokud", "podmínka se spojkou pokud"],
      ["Nevěděl, _ má jít.", "kam", "vedlejší věta se spojkou kam"],
      ["Řekl, _ přijde zítra.", "že", "vedlejší věta předmětná"],
      ["Koupil knihu, _ ho zaujala.", "která", "vedlejší věta přívlastková"],
      ["Zůstali doma, _ venku pršelo.", "protože", "věta příčinná"],
      ["Přišel domů, _ si odpočinul.", "a", "poměr slučovací"],
      ["Nepřišel, _ onemocněl.", "neboť", "poměr příčinný"],
      ["Zavolej mi, _ dorazíš.", "až", "vedlejší věta časová"],
      ["Bylo takové horko, _ se nedalo pracovat.", "že", "poměr důsledkový"],
    ],
    2
  ),
  ...G.rules(
    [
      ["čárka před spojkou a", "píšeme jen v souvětí se dvěma podmětu a přísudku"],
      ["čárka před ale", "píšeme vždy, jde o poměr odporovací"],
      ["čárka před protože", "píšeme vždy, uvozuje větu příčinnou"],
      ["čárka před který", "píšeme vždy, uvozuje větu přívlastkovou"],
      ["čárka před že", "píšeme vždy, uvozuje větu předmětnou"],
      ["čárka ve výčtu", "odděluje jednotlivé položky kromě poslední před a"],
      ["čárka před aby", "píšeme vždy, uvozuje větu účelovou"],
      ["čárka před když", "píšeme vždy, uvozuje větu časovou"],
    ],
    0
  ),
], { avoid, seed: 2121 });

B["cjp-carky"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["čárka ve výčtu", "odděluje jednotlivé položky"], ["čárka před spojkou a", "jen v souvětí se dvěma podměty"],
      ["čárka před ale", "vždy"], ["čárka před protože", "vždy"],
      ["čárka před který", "vždy"], ["čárka ve vložené větě", "z obou stran"],
    ],
    0
  ),
  ...G.feature(VEDLEJSI_VETY.slice(0, 5), 1),
], { avoid, seed: 2131 });

// ---------- tvarosloví ----------
B["cj-slovesa"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(SLOVESNE_KATEGORIE, 0),
  ...G.concepts([
    ["čte", "3. osoba jednotného čísla"], ["čteme", "1. osoba množného čísla"],
    ["čteš", "2. osoba jednotného čísla"], ["četl jsem", "minulý čas"],
    ["budu číst", "budoucí čas"], ["čtu", "přítomný čas"],
  ], 0),
], { avoid, seed: 2201 });
B["cjp-slovesa"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(SLOVESNE_KATEGORIE, 1),
  ...G.concepts([
    ["píše", "3. osoba jednotného čísla"], ["píšeme", "1. osoba množného čísla"],
    ["piš!", "rozkazovací způsob"], ["psal bych", "podmiňovací způsob"],
    ["je napsáno", "trpný rod"], ["napsal", "dokonavý vid"],
  ], 0),
], { avoid, seed: 2211 });
B["cj-slovesne-casy"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["přítomný čas", "co se děje teď"], ["minulý čas", "co se už stalo"],
      ["budoucí čas", "co se teprve stane"], ["sloveso nedokonavé", "může tvořit všechny tři časy"],
      ["sloveso dokonavé", "nemá přítomný čas ve významu přítomnosti"],
      ["slovesný vid", "dokonavý a nedokonavý"], ["osoba a číslo", "1. – 3. osoba, jednotné a množné číslo"],
      ["příčestí minulé", "tvar pro minulý čas, např. četl"],
      ["infinitiv", "neurčitý tvar slovesa, např. číst"],
      ["opisný budoucí čas", "budu + infinitiv"],
      ["prézens", "přítomný čas"],
    ],
    0
  ),
  ...G.concepts([
    ["čtu", "přítomný čas"], ["četl jsem", "minulý čas"], ["budu číst", "budoucí čas"],
    ["přijdu", "budoucí čas"], ["přicházím", "přítomný čas"], ["přišel jsem", "minulý čas"],
  ], 0),
], { avoid, seed: 2221 });
B["cj-slovesne-zpusoby"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["oznamovací způsob", "sděluje skutečnost"], ["rozkazovací způsob", "vyjadřuje příkaz"],
      ["podmiňovací způsob", "vyjadřuje nereálnou možnost"],
      ["přítomný podmiňovací", "bych, bys, by"], ["minulý podmiňovací", "byl bych"],
      ["rozkazovací 2. osoba", "piš, čti, jdi"], ["3. osoba rozkazovacího způsobu", "ať píše"],
      ["kondicionál", "podmiňovací způsob"], ["imperativ", "rozkazovací způsob"],
    ],
    0
  ),
  ...G.concepts([
    ["píšu", "oznamovací způsob"], ["piš!", "rozkazovací způsob"],
    ["psal bych", "podmiňovací způsob"], ["napište", "rozkazovací způsob"],
    ["šel bych", "podmiňovací způsob"], ["čte", "oznamovací způsob"],
  ], 0),
], { avoid, seed: 2231 });
B["cj-slovesny-vid-rod"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["dokonavý vid", "děj má jasný konec"], ["nedokonavý vid", "děj nemá jasný konec"],
      ["činný rod", "podmět děj vykonává"], ["trpný rod", "podmět je dějem zasažen"],
      ["opisné pasivum", "být + příčestí trpné"], ["zvratné pasivum", "sloveso se + se"],
    ],
    0
  ),
  ...G.concepts([
    ["napsat", "dokonavý vid"], ["psát", "nedokonavý vid"], ["přijít", "dokonavý vid"],
    ["přicházet", "nedokonavý vid"], ["je napsáno", "trpný rod"], ["píše", "činný rod"],
  ], 0),
], { avoid, seed: 2241 });
B["cj-podstatna-jmena"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["podstatné jméno", "osoby, zvířata, věci a vlastnosti"],
      ["rod mužský", "pán, hrad, muž, stroj, předseda, soudce"],
      ["rod ženský", "žena, růže, píseň, kost"],
      ["rod střední", "město, moře, kuře, stavení"],
      ["číslo jednotné", "jedna věc"], ["číslo množné", "více věcí"],
      ["pomnožné jméno", "má jen množné číslo"], ["látkové jméno", "označuje látku, např. mléko"],
    ],
    0
  ),
  ...G.concepts([
    ["dům", "rod mužský"], ["žena", "rod ženský"], ["město", "rod střední"],
    ["nůžky", "pomnožné jméno"], ["mléko", "látkové jméno"], ["děti", "číslo množné"],
  ], 0),
], { avoid, seed: 2251 });
B["cj-pridavna-jmena"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["přídavné jméno", "vyjadřuje vlastnost podstatného jména"],
      ["přídavné jméno tvrdé", "skloňuje se podle vzoru mladý"],
      ["přídavné jméno měkké", "skloňuje se podle vzoru jarní"],
      ["přídavné jméno přivlastňovací", "vyjadřuje příslušnost, např. otcův"],
      ["stupňování", "první, druhý a třetí stupeň"],
      ["koncovka -ý", "mužský rod"], ["koncovka -á", "ženský rod"], ["koncovka -é", "střední rod"],
    ],
    0
  ),
  ...G.concepts([
    ["mladý", "přídavné jméno tvrdé"], ["jarní", "přídavné jméno měkké"],
    ["otcův", "přídavné jméno přivlastňovací"], ["hezká", "ženský rod"],
    ["hezké", "střední rod"], ["hezký", "mužský rod"],
  ], 0),
], { avoid, seed: 2261 });
B["cj-pridavna-koncovky"] = ({ avoid = [] } = {}) => compose([
  ...G.concepts([
    ["nový dům", "mužský rod"], ["nová škola", "ženský rod"], ["nové město", "střední rod"],
    ["noví žáci", "mužský rod životný"], ["nové knihy", "ženský rod"],
    ["jarní ráno", "střední rod"], ["jarní květina", "ženský rod"],
  ], 0),
  ...G.feature(
    [
      ["-ý", "koncovka pro mužský rod jednotného čísla"],
      ["-á", "koncovka pro ženský rod jednotného čísla"],
      ["-é", "koncovka pro střední rod jednotného čísla"],
      ["-í", "koncovka měkkých přídavných jmen"],
    ],
    1
  ),
], { avoid, seed: 2271 });
B["cj-i-y-koncovky"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["podstatná jména mužského rodu životného", "v 1. pádě množného čísla koncovka -i"],
      ["podstatná jména mužského rodu neživotného", "v 1. pádě množného čísla koncovka -y"],
      ["podstatná jména ženského rodu", "koncovka -y"],
      ["podstatná jména středního rodu", "koncovka -a"],
      ["měkké souhlásky", "po nich píšeme i"],
      ["tvrdé souhlásky", "po nich píšeme y"],
    ],
    0
  ),
  ...G.concepts([
    ["studenti", "mužský rod životný"], ["hrady", "mužský rod neživotný"],
    ["ženy", "ženský rod"], ["města", "střední rod"],
    ["kluci", "mužský rod životný"], ["stroje", "mužský rod neživotný"],
  ], 0),
], { avoid, seed: 2281 });

// ---------- slovní zásoba a význam ----------
B["cj-vyznam-slov"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(VYZNAM, 0),
  ...G.concepts([
    ["velký – obrovský", "synonyma"], ["velký – malý", "antonyma"],
    ["oko (orgán) – oko (v polévce)", "homonyma"], ["domek", "zdrobnělina"],
    ["maminka", "slovo citově zabarvené"], ["počítač – kompjútr", "synonyma"],
  ], 0),
], { avoid, seed: 2301 });
B["cjp-synonyma-antonyma"] = ({ avoid = [] } = {}) => compose([
  ...G.concepts([
    ["krásný – hezký", "synonyma"], ["krásný – ošklivý", "antonyma"],
    ["rychlý – prudký", "synonyma"], ["rychlý – pomalý", "antonyma"],
    ["chytrý – moudrý", "synonyma"], ["chytrý – hloupý", "antonyma"],
    ["veselý – šťastný", "synonyma"], ["veselý – smutný", "antonyma"],
  ], 0),
  ...G.feature(VYZNAM.slice(0, 4), 1),
], { avoid, seed: 2311 });
B["cjp-protikladna-slova"] = ({ avoid = [] } = {}) => compose([
  ...G.concepts([
    ["dobrý", "špatný"], ["světlý", "tmavý"], ["mladý", "starý"], ["teplý", "studený"],
    ["vysoký", "nízký"], ["bohatý", "chudý"], ["silný", "slabý"], ["těžký", "lehký"],
    ["brzy", "pozdě"], ["prázdný", "plný"], ["tichý", "hlasitý"], ["čistý", "špinavý"],
  ], 0),
], { avoid, seed: 2321 });
B["cj-protiklady"] = ({ avoid = [] } = {}) => compose([
  ...G.concepts([
    ["malý", "velký"], ["studený", "teplý"], ["nový", "starý"],
    ["pomalý", "rychlý"], ["smutný", "veselý"], ["nízký", "vysoký"],
    ["den", "noc"], ["mokrý", "suchý"], ["zavřený", "otevřený"],
    ["světlo", "tma"], ["začátek", "konec"], ["hodný", "zlý"],
    ["zdravý", "nemocný"], ["čistý", "špinavý"], ["rovný", "křivý"],
  ], 1),
], { avoid, seed: 2331 });
B["cj-souznacna-protikladna"] = ({ avoid = [] } = {}) => compose([
  ...G.fillIn(
    [
      ["dům – stavení", "souznačná", "dům a stavení jsou slova souznačná"],
      ["den – noc", "protikladná", "den a noc jsou slova protikladná"],
      ["pěkný – hezký", "souznačná", "pěkný a hezký jsou slova souznačná"],
      ["pěkný – ošklivý", "protikladná", "pěkný a ošklivý jsou slova protikladná"],
      ["rychlý – prudký", "souznačná", "rychlý a prudký jsou slova souznačná"],
      ["rychlý – pomalý", "protikladná", "rychlý a pomalý jsou slova protikladná"],
      ["chytrý – moudrý", "souznačná", "chytrý a moudrý jsou slova souznačná"],
      ["chytrý – hloupý", "protikladná", "chytrý a hloupý jsou slova protikladná"],
      ["veselý – šťastný", "souznačná", "veselý a šťastný jsou slova souznačná"],
      ["veselý – smutný", "protikladná", "veselý a smutný jsou slova protikladná"],
      ["velký – obrovský", "souznačná", "velký a obrovský jsou slova souznačná"],
      ["velký – malý", "protikladná", "velký a malý jsou slova protikladná"],
    ],
    0
  ),
  ...G.records(
    [
      ["dům a stavení", "dvojice slov souznačných: dům, stavení"],
      ["den a noc", "dvojice slov protikladných: den, noc"],
      ["pěkný a hezký", "dvojice slov souznačných: pěkný, hezký"],
      ["pěkný a ošklivý", "dvojice slov protikladných: pěkný, ošklivý"],
      ["rychlý a prudký", "dvojice slov souznačných: rychlý, prudký"],
      ["rychlý a pomalý", "dvojice slov protikladných: rychlý, pomalý"],
      ["chytrý a moudrý", "dvojice slov souznačných: chytrý, moudrý"],
      ["chytrý a hloupý", "dvojice slov protikladných: chytrý, hloupý"],
      ["veselý a šťastný", "dvojice slov souznačných: veselý, šťastný"],
      ["veselý a smutný", "dvojice slov protikladných: veselý, smutný"],
    ],
    1
  ),
  ...G.feature(
    [
      ["slova souznačná", "slova stejného nebo podobného významu"],
      ["slova protikladná", "slova opačného významu"],
      ["slova příbuzná", "slova se stejným kořenem"],
      ["slova nadřazená", "obecnější pojem, např. ovoce"],
      ["slova podřazená", "konkrétnější pojem, např. jablko"],
      ["slova mnohoznačná", "mají víc významů"],
    ],
    0
  ),
], { avoid, seed: 2341, priority: 12 });

B["cj-slovni-zasoba"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(VYZNAM, 1),
  ...G.concepts([
    ["spisovné slovo", "hovorové slovo"], ["hovorové slovo", "spisovné slovo"],
    ["nářečí", "slova typická pro určitý region"], ["argot", "slova určité skupiny"],
  ], 0),
], { avoid, seed: 2351 });
B["cj-cizi-slova"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(CIZI_SLOVA, 0),
], { avoid, seed: 2361 });
B["cjp-cizi-slova"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(CIZI_SLOVA, 1),
], { avoid, seed: 2371 });
B["cj-p-cizi-slova"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(CIZI_SLOVA.slice(3), 0),
], { avoid, seed: 2381 });
B["cj-8-puvod-slov-prejata"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["slova přejatá", "převzatá z jiných jazyků"], ["germanismy", "přejatá z němčiny"],
      ["anglicismy", "přejatá z angličtiny"], ["latinismy", "přejatá z latiny"],
      ["počešťování", "přizpůsobení cizích slov češtině"], ["slova domácí", "původem česká slova"],
    ],
    0
  ),
  ...G.concepts([
    ["víkend", "anglicismus"], ["šance", "galicismus"], ["krucifix", "latinismus"],
    ["knedlík", "germanismus"], ["pizza", "italismus"], ["computer", "anglicismus"],
  ], 0),
], { avoid, seed: 2391 });

// ---------- sloh, zkratky, frazeologie ----------
B["cj-slohove-utvary"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(SLOHOVE_UTVARY, 0),
  ...G.feature(FUNKCNI_STYLY, 0),
], { avoid, seed: 2401 });
B["cj-7-slohove-utvary"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(SLOHOVE_UTVARY.slice(0, 8), 1),
  ...G.feature(FUNKCNI_STYLY, 1),
], { avoid, seed: 2411 });
B["cjp-slohove-utvary"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(SLOHOVE_UTVARY, 1),
  ...G.feature(FUNKCNI_STYLY, 0),
], { avoid, seed: 2421 });
B["cj-9-uvaha-vyklad-publicistika"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["úvaha", "zamýšlení s argumenty"], ["výklad", "vysvětlení odborného tématu"],
      ["publicistika", "noviny a časopisy"], ["zpráva", "stručné sdělení události"],
      ["komentář", "vyjádření názoru k události"], ["reportáž", "osobní zpravodajství z místa"],
      ["recenze", "hodnocení knihy nebo filmu"], ["fejeton", "lehké zamyšlení s humorem"],
    ],
    0
  ),
  ...G.feature(FUNKCNI_STYLY, 1),
], { avoid, seed: 2431 });
B["cj-9-uvaha-vyklad-publicistika"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["úvaha", "zamýšlení s argumenty"], ["výklad", "vysvětlení odborného tématu"],
      ["publicistika", "noviny a časopisy"], ["zpráva", "stručné sdělení události"],
      ["komentář", "vyjádření názoru k události"], ["reportáž", "osobní zpravodajství z místa"],
      ["recenze", "hodnocení knihy nebo filmu"], ["fejeton", "lehké zamyšlení s humorem"],
    ],
    0
  ),
  ...G.feature(FUNKCNI_STYLY, 1),
], { avoid, seed: 2432 });
B["cj-9-uvaha-vyklad-publicistika"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["úvaha", "zamýšlení s argumenty"], ["výklad", "vysvětlení odborného tématu"],
      ["publicistika", "noviny a časopisy"], ["zpráva", "stručné sdělení události"],
      ["komentář", "vyjádření názoru k události"], ["reportáž", "osobní zpravodajství z místa"],
      ["recenze", "hodnocení knihy nebo filmu"], ["fejeton", "lehké zamyšlení s humorem"],
    ],
    0
  ),
  ...G.feature(FUNKCNI_STYLY, 1),
], { avoid, seed: 2433 });
B["cj-9-uvaha-vyklad-publicistika"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["úvaha", "zamýšlení s argumenty"], ["výklad", "vysvětlení odborného tématu"],
      ["publicistika", "noviny a časopisy"], ["zpráva", "stručné sdělení události"],
      ["komentář", "vyjádření názoru k události"], ["reportáž", "osobní zpravodajství z místa"],
      ["recenze", "hodnocení knihy nebo filmu"], ["fejeton", "lehké zamyšlení s humorem"],
    ],
    0
  ),
  ...G.feature(FUNKCNI_STYLY, 1),
], { avoid, seed: 2434 });
B["cj-zkratky"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(ZKRATKY, 0),
  ...G.concepts([
    ["tzn.", "to znamená"], ["např.", "například"], ["atd.", "a tak dále"],
    ["tj.", "to je"], ["mj.", "mimo jiné"], ["resp.", "respektive"],
  ], 0),
], { avoid, seed: 2441 });
B["cj-p-zkratky-znacky"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(ZKRATKY, 1),
  ...G.feature(
    [
      ["m²", "metr čtvereční"], ["km/h", "kilometr za hodinu"], ["°C", "stupeň Celsia"],
      ["§", "paragraf"], ["&", "a"], ["€", "euro"],
    ],
    1
  ),
], { avoid, seed: 2451 });
B["cj-p-prislovi"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(PRISLOVI, 0),
], { avoid, seed: 2461 });
B["cj-p-prislovi"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(PRISLOVI, 1),
], { avoid, seed: 2471 });
B["cj-prirovnani-prislovi"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(PRISLOVI.slice(0, 8), 1),
  ...G.feature(
    [
      ["rychlý jako vítr", "přirovnání"], ["silný jako lev", "přirovnání"],
      ["bílý jako sníh", "přirovnání"], ["tvrdý jako kámen", "přirovnání"],
      ["chytrý jako liška", "přirovnání"], ["tichý jako myška", "přirovnání"],
      ["zdravý jako ryba", "přirovnání"], ["pracovitý jako včela", "přirovnání"],
      ["pomalý jako šnek", "přirovnání"], ["starý jako Metuzalém", "přirovnání"],
      ["chudý jako kostelní myš", "přirovnání"], ["hořký jako pelyněk", "přirovnání"],
      ["hladový jako vlk", "přirovnání"], ["mlčenlivý jako hrob", "přirovnání"],
      ["spěchat jako na zavolanou", "přirovnání"], ["líný jako veš", "přirovnání"],
      ["silný jako medvěd", "přirovnání"], ["mokrý jako myš", "přirovnání"],
      ["červený jako rak", "přirovnání"], ["hluchý jako pařez", "přirovnání"],
      ["bystrý jako blesk", "přirovnání"], ["tvrdohlavý jako mezek", "přirovnání"],
      ["mluvit jako do zdi", "přirovnání"], ["růst jako z vody", "přirovnání"],
      ["být jako ryba ve vodě", "přirovnání"], ["sedět jako přikovaný", "přirovnání"],
    ],
    0
  ),
], { avoid, seed: 2481 });
B["cj-frazeologie"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(FRAZEMY, 0),
], { avoid, seed: 2501 });
B["cj-p-frazemy"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(FRAZEMY, 1),
], { avoid, seed: 2511 });
B["cjp-frazeologie"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(FRAZEMY.slice(2), 0),
  ...G.feature(PRISLOVI.slice(4), 1),
], { avoid, seed: 2521 });

// ---------- slovotvorba ----------
B["cj-stavba-slova"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(SLOVOTVORBA, 0),
  ...G.concepts([
    ["ne-", "předpona"], ["-ost", "přípona"], ["-a", "koncovka"],
    ["les-", "kořen"], ["lesník", "slovo odvozené"], ["les", "slovo základové"],
  ], 0),
], { avoid, seed: 2601 });
B["cj-pribuzna-slova"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(SLOVOTVORBA.slice(0, 4), 0),
  ...G.concepts([
    ["les", "slovo základové"], ["lesník", "slovo příbuzné"], ["lesní", "slovo příbuzné"],
    ["zalesnit", "slovo příbuzné"], ["lesík", "slovo příbuzné"],
  ], 0),
], { avoid, seed: 2611 });
B["cj-tvoreni-slov"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(SLOVOTVORBA, 1),
  ...G.concepts([
    ["odvozování", "tvoření slov předponami a příponami"], ["skládání", "spojení dvou základů"],
    ["zkracování", "tvoření zkratek"], ["přejímání", "přejímání slov z jiných jazyků"],
  ], 0),
], { avoid, seed: 2621 });
B["cjp-tvoreni-slov"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(SLOVOTVORBA, 1),
  ...G.concepts([
    ["vodovod", "skládání"], ["velkoměsto", "skládání"], ["novinář", "odvozování"],
    ["předpona", "část před kořenem"],
  ], 0),
], { avoid, seed: 2631 });
B["cj-7-slovotvorba-stavba"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(SLOVOTVORBA, 0),
  ...G.concepts([
    ["zalesnit", "odvozování předponou"], ["lesík", "odvozování příponou"],
    ["vodovod", "skládání"], ["ČR", "zkratka"],
  ], 0),
], { avoid, seed: 2641 });
B["cj-slovotvorba-souhrn"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(SLOVOTVORBA, 1),
  ...G.concepts([
    ["ne-", "předpona"], ["-ík", "přípona"], ["-a", "koncovka"], ["les", "kořen"],
    ["zalesnit", "odvozené slovo"], ["skládání", "tvoření složenin"],
  ], 0),
], { avoid, seed: 2651 });
B["cj-zdrobneliny"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["zdrobnělina", "slovo s citovým zabarvením, např. domeček"],
      ["zveličenina", "slovo označující velkou věc, např. domisko"],
      ["-ek/-eček", "přípona zdrobnělin"], ["-isko/-ák", "přípona zveličenin"],
    ],
    0
  ),
  ...G.concepts([
    ["domek", "zdrobnělina"], ["domeček", "zdrobnělina"], ["domisko", "zveličenina"],
    ["stromek", "zdrobnělina"], ["psisko", "zveličenina"], ["kytička", "zdrobnělina"],
  ], 0),
], { avoid, seed: 2661 });
B["cj-ne-nej"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["předpona ne-", "vyjadřuje popření"], ["předpona nej-", "tvoří třetí stupeň"],
      ["nej- + ne-", "např. nejnebezpečnější"], ["slovní druh", "neohebné slovní druhy se nestupňují"],
    ],
    0
  ),
  ...G.concepts([
    ["pěkný – krásný", "první stupeň"], ["krásnější", "druhý stupeň"],
    ["nejkrásnější", "třetí stupeň"], ["nehezký", "popření"],
    ["nejsilnější", "třetí stupeň"], ["nesilný", "popření"],
  ], 0),
], { avoid, seed: 2671 });

module.exports = B;
