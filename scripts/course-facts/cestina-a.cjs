// Čeština: banky pro jazykové kurzy 1. stupně a mluvnická témata.
"use strict";
const { compose } = require("./_compose.cjs");
const G = require("./_gen.cjs");
const D = require("./_cestina.cjs");

const B = {};

// ---------- hlásky, písmena, abeceda ----------
B["cj-abeceda"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["abeceda", "soubor všech písmen daného jazyka"],
      ["písmeno", "nejmenší jednotka psaného jazyka"],
      ["hláska", "zvuk mluvené řeči"],
      ["samohláska", "hláska, kterou lze vyslovit samostatně"],
      ["souhláska", "hláska tvořená prouděním vzduchu s překážkou"],
      ["slabika", "část slova vyslovitelná jedním dechem"],
      ["říkanka", "rytmická básnička pro děti"],
      ["odříkat", "vyslovovat zpaměti"],
    ],
    0
  ),
  ...G.values([
    ["první písmeno abecedy", "A"],
    ["poslední písmeno abecedy", "Ž"],
    ["počet písmen české abecedy", "42"],
    ["počet samohlásek v češtině", "10"],
    ["druhé písmeno abecedy", "B"],
    ["předposlední písmeno abecedy", "Y"],
  ]),
], { avoid, seed: 1001 });
B["cj-abeceda-razeni"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["abec = abd", "srovnání slov podle abecedy"],
      ["abecední pořadí", "řazení podle prvního písmene"],
      ["slovník", "kniha slov v abecedním pořadí"],
      ["rejstřík", "abecední seznam na konci knihy"],
      ["seřadit", "uspořádat podle určitého hlediska"],
      ["titul", "název knihy na obálce"],
    ],
    1
  ),
  ...G.records(
    [
      ["auto, balón, dům", "tři slova seřazená podle abecedy"],
      ["čáp, dub, eso", "tři slova seřazená podle abecedy"],
      ["kráva, lev, myš", "tři slova seřazená podle abecedy"],
      ["nos, orel, pes", "tři slova seřazená podle abecedy"],
    ],
    0
  ),
  ...G.feature(
    [
      ["řazení podle abecedy", "od A do Ž"], ["první písmeno", "rozhoduje o pořadí"],
      ["slovník", "kniha s abecedním pořadím"], ["rejstřík", "abecední seznam vzadu v knize"],
    ],
    0
  ),
], { avoid, seed: 1011 });
B["cj-hlasky-pismena"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["hláska", "zvuk, který slyšíme"],
      ["písmeno", "značka, kterou píšeme"],
      ["slovo", "spojení hlásek s významem"],
      ["slabika", "část slova s jedním vrcholem"],
      ["samohláska", "zvuk, který se dá vyslovit sám"],
      ["souhláska", "zvuk vznikající překážkou v ústech"],
      ["dvojhláska", "spojení dvou samohlásek v jedné slabice"],
      ["písmena s háčkem", "č, ž, š, ř, ď, ť, ň"],
    ],
    0
  ),
  ...G.records(
    [
      ["vlk", "slovo bez samohlásky"],
      ["máma", "slovo se dvěma slabikami"],
      ["kočka", "slovo se dvěma slabikami"],
      ["a, e, i, o, u", "krátké samohlásky"],
      ["á, é, í, ó, ú", "dlouhé samohlásky"],
    ],
    0
  ),
], { avoid, seed: 1021 });
B["cj-samohlasky-souhlasky"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["samohláska", "hláska, která vzniká bez překážky"],
      ["souhláska", "hláska vznikající překážkou"],
      ["krátká samohláska", "a, e, i, o, u"],
      ["dlouhá samohláska", "á, é, í, ó, ú"],
      ["dvojhláska", "ou, au, eu"],
      ["měkká souhláska", "ž, š, č, ř, c, j, ď, ť, ň"],
      ["tvrdá souhláska", "h, ch, k, r, d, t, n"],
      ["obojetná souhláska", "b, p, v, m, f, s, z, l"],
    ],
    0
  ),
  ...G.records(
    [
      ["4", "počet samohlásek ve slově máma"],
      ["3", "počet samohlásek ve slově kočka"],
      ["0", "počet samohlásek ve slově vlk"],
      ["10", "počet samohlásek v češtině"],
    ],
    0
  ),
], { avoid, seed: 1031 });
B["cj-dlouhe-kratke"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["háček", "znaménko prodlužující samohlásku"],
      ["čárka", "znaménko nad samohláskou pro délku"],
      ["kroužek", "znaménko nad ů"],
      ["krátce", "samohláska bez znaménka"],
      ["dlouze", "samohláska se znaménkem"],
    ],
    0
  ),
  ...G.concepts([
    ["drát", "dlouhá samohláska á"], ["drahý", "dlouhá samohláska á"],
    ["vůl", "dlouhá samohláska ů"], ["les", "krátká samohláska e"],
    ["dům", "dlouhá samohláska ů"], ["pes", "krátká samohláska e"],
    ["míč", "dlouhá samohláska í"], ["ryba", "krátká samohláska y"],
  ], 0),
], { avoid, seed: 1041 });
B["cj-u-krouzek"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["ů", "se píše uprostřed a na konci slov"],
      ["ú", "se píše na začátku slov"],
      ["kroužek", "znaménko nad ů"],
      ["dvojhláska", "spojení ou"],
    ],
    0
  ),
  ...G.concepts([
    ["dům", "písmeno ů uprostřed slyšíme"], ["úl", "písmeno ú na začátku slova"],
    ["úterý", "písmeno ú na začátku"], ["stůl", "písmeno ů uprostřed"],
    ["vůně", "písmeno ů na začátku slabiky"], ["účes", "písmeno ú na začátku"],
    ["kohoutek", "písmeno ou"], ["kočka", "samohláska o, ne ů"],
  ], 1),
], { avoid, seed: 1051 });
B["cj-tvrde-mekke"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["měkké souhlásky", "ž, š, č, ř, c, j, ď, ť, ň"],
      ["tvrdé souhlásky", "h, ch, k, r, d, t, n"],
      ["obojetné souhlásky", "b, p, v, m, f, s, z, l"],
      ["h, ch, k", "po nich píšeme y"],
      ["ž, š, č, ř, c, j", "po nich píšeme i"],
    ],
    0
  ),
  ...G.concepts([
    ["žížala", "po ž píšeme i"], ["kočka", "po č píšeme i"],
    ["ryba", "po r píšeme y"], ["chlapec", "po ch píšeme y"],
    ["kluk", "po k píšeme l"], ["tiše", "po t píšeme i"],
  ], 0),
], { avoid, seed: 1061 });
B["cj-parove-souhlasky"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["párové souhlásky", "b/p, d/t, ď/ť, v/f, z/s, ž/š, h/ch"],
      ["na konci slova", "píšeme podle tvaru slova"],
      ["před znělou souhláskou", "vyslovujeme zněle"],
      ["před neznělou souhláskou", "vyslovujeme nezněle"],
    ],
    0
  ),
  ...G.concepts([
    ["dub", "na konci slyšíme p, píšeme b"], ["hrad", "na konci slyšíme t, píšeme d"],
    ["vůz", "na konci slyšíme s, píšeme z"], ["sníh", "na konci slyšíme ch, píšeme h"],
    ["stůl", "po s píšeme t"], ["muž", "na konci slyšíme š, píšeme ž"],
    ["lev", "na konci slyšíme f, píšeme v"], ["had", "na konci slyšíme t, píšeme d"],
  ], 0),
], { avoid, seed: 1071 });
B["cj-slabiky-slova"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["slabika", "část slova vyslovitelná najednou"],
      ["slabičný vrchol", "samohláska nebo l, r ve slabice"],
      ["dělení slov", "rozdělení slova na konci řádku"],
      ["jednoslabičné slovo", "slovo s jednou slabikou"],
      ["víceslabičné slovo", "slovo s více slabikami"],
    ],
    0
  ),
  ...G.syllables([
    ["pes", "1 slabika"], ["máma", "2 slabiky"], ["kočka", "2 slabiky"],
    ["telefon", "3 slabiky"], ["škola", "2 slabiky"], ["vlk", "1 slabika"],
    ["auto", "2 slabiky"], ["motýl", "2 slabiky"], ["kolo", "2 slabiky"],
    ["ryba", "2 slabiky"], ["strom", "1 slabika"], ["květina", "3 slabiky"],
    ["zahrada", "3 slabiky"], ["učitel", "3 slabiky"],
  ]),
], { avoid, seed: 1081, priority: 28 });

// ---------- pravopis: vyjmenovaná slova ----------
const vyjmBank = (pismeno, seed) => ({ avoid = [] } = {}) => {
  const slova = D.VYJM[pismeno];
  const popisy = D.VYJM_POPISY[pismeno] || [];
  return compose([
    ...G.spellWords(popisy, 0),
    // pravopisná cvičení patřící k tomuto písmenu (podle vysvětlení)
    ...G.spell(
      D.PRAVOPIS.filter((r) => new RegExp(`vyjmenovan|odvozen|odvozené slovo`, "i").test(r[2])
        && (" " + r[2].toLowerCase() + " ").includes(` po ${pismeno.toLowerCase()} `)).slice(0, 8),
      1
    ),
    ...G.feature(
      [
        [`vyjmenovaná slova po ${pismeno}`, `slova, ve kterých po ${pismeno} píšeme tvrdé y`],
        [`slova příbuzná k vyjmenovaným po ${pismeno}`, `odvozeniny od vyjmenovaných slov po ${pismeno}`],
        ["tvrdé y", "píše se po obojetných souhláskách ve vyjmenovaných slovech"],
        ["měkké i", "píše se po měkkých souhláskách"],
      ],
      0
    ),
    ...G.feature(slova.slice(0, 10).map((w) => [w, `vyjmenované slovo po ${pismeno}`]), 1),
  ], { avoid, seed, priority: popisy.length + 6 });
};
B["cj-vyjmenovana-b"] = vyjmBank("B", 1101);
B["cj-vyjmenovana-l"] = vyjmBank("L", 1111);
B["cj-vyjmenovana-m"] = vyjmBank("M", 1121);
B["cj-vyjmenovana-p"] = vyjmBank("P", 1131);
B["cj-vyjmenovana-s"] = vyjmBank("S", 1141);
B["cj-vyjmenovana-v"] = vyjmBank("V", 1151);
B["cj-vyjmenovana-z"] = vyjmBank("Z", 1161);
B["cj-vyjmenovana-souhrn"] = ({ avoid = [] } = {}) => compose([
  ...G.concepts(Object.entries(D.VYJM).flatMap(([k, list]) => list.slice(0, 3).map((w) => [w, `vyjmenované slovo po ${k}`])), 0),
  ...G.concepts(D.PRAVOPIS.map((r) => [r[0], `${r[1]} – ${r[2]}`]), 1),
], { avoid, seed: 1171 });
B["cj-vyjmenovana-slova"] = ({ avoid = [] } = {}) => compose([
  ...G.concepts(D.PRAVOPIS.slice(0, 14).map((r) => [r[0], r[2]]), 0),
  ...G.concepts(D.PRAVOPIS.slice(12).map((r) => [r[0], r[2]]), 1),
], { avoid, seed: 1181 });
B["cj-7-pravopis-i-y-souhrn"] = ({ avoid = [] } = {}) => compose([
  ...G.concepts(D.PRAVOPIS.map((r) => [r[0], r[2]]), 0),
  ...G.feature(
    [
      ["vyjmenovaná slova", "slova s tvrdým y po obojetných souhláskách"],
      ["slova příbuzná", "odvozeniny od vyjmenovaných slov"],
      ["koncovky podstatných jmen", "řídí se vzorem a rodem"],
      ["shoda přísudku s podmětem", "y/i podle rodu podmětu"],
    ],
    0
  ),
], { avoid, seed: 1191 });
B["cjp-pravopis-souhrn"] = ({ avoid = [] } = {}) => compose([
  ...G.concepts(D.PRAVOPIS.slice(0, 12).map((r) => [r[0], r[2]]), 0),
  ...G.concepts(D.PRAVOPIS.slice(10).map((r) => [r[0], r[2]]), 1),
  ...G.feature(
    [
      ["předpona s-", "směr dohromady nebo z povrchu dolů"],
      ["předpona z-", "změna stavu nebo dokončení"],
      ["předpona vz-", "směr nahoru"],
      ["předložka s", "píše se se 7. pádem"],
      ["předložka z", "píše se se 2. pádem"],
    ],
    0
  ),
], { avoid, seed: 1201 });
B["cj-pravopis-e-je"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["ě", "po dě, tě, ně, pě, vě, mě, bě"],
      ["je", "na začátku slov a po samohlásce"],
      ["dětem", "po ď píšeme ě"], ["objet", "po samohlásce píšeme je"],
      ["město", "po m píšeme ě"], ["vejce", "po v píšeme ej"],
      ["tělo", "po t píšeme ě"], ["jemný", "na začátku je"],
    ],
    0
  ),
  ...G.concepts([
    ["běžet", "po b píšeme ě"], ["pěna", "po p píšeme ě"],
    ["věda", "po v píšeme ě"], ["měsíc", "po m píšeme ě"],
    ["naděje", "po d píšeme ě"], ["jídlo", "po j píšeme í"],
    ["déšť", "dlouhé é"], ["jehla", "na začátku je"],
  ], 0),
], { avoid, seed: 1211 });
B["cj-be-pe-ve-me"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["běžet", "sloveso pohybu s ě"], ["pěkný", "přídavné jméno s ě"],
      ["větev", "podstatné jméno s ě"], ["měsíc", "podstatné jméno s ě"],
      ["děkuji", "sloveso s ě"], ["tělo", "podstatné jméno s ě"],
      ["něha", "podstatné jméno s ě"], ["oběd", "podstatné jméno s ě"],
      ["město", "podstatné jméno s ě"], ["pěna", "podstatné jméno s ě"],
      ["věda", "podstatné jméno s ě"], ["štěstí", "podstatné jméno s ě"],
    ],
    0
  ),
  ...G.feature(
    [
      ["bě, pě, vě, mě", "slabiky s ě"],
      ["bje, pje, vje", "slabiky s je po předponě"],
      ["objem", "po předponě ob- píšeme je"],
      ["vjem", "po předponě v- píšeme je"],
    ],
    1
  ),
], { avoid, seed: 1221 });
B["cj-di-ti-ni"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["díra", "slovo s měkkým í po d"], ["ticho", "slovo s měkkým i po t"],
      ["nit", "slovo s měkkým i po n"], ["děti", "slovo s ě po d"],
      ["těsto", "slovo s ě po t"], ["něco", "slovo s ě po n"],
      ["divadlo", "slovo s měkkým i po d"], ["tisk", "slovo s měkkým i po t"],
    ],
    0
  ),
  ...G.feature(
    [
      ["di, ti, ni", "měkké slabiky s i"],
      ["dě, tě, ně", "měkké slabiky s ě"],
      ["dikobraz", "po d píšeme i"], ["dítě", "po d píšeme í"],
    ],
    0
  ),
], { avoid, seed: 1231 });

// ---------- pády a vzory ----------
B["cj-pady-otazky"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(D.PADY.map((r) => [r[0], `pádová otázka: ${r[1]}`]), 0),
  ...G.concepts(D.PADY_VETY.map((r) => [r[0], r[1]]), 0),
], { avoid, seed: 1301 });
B["cj-vzory-zensky"] = ({ avoid = [] } = {}) => compose([
  ...G.concepts(
    [
      ["máma", "vzor žena"], ["škola", "vzor žena"], ["židle", "vzor růže"],
      ["ulice", "vzor růže"], ["kost", "vzor kost"], ["radost", "vzor kost"],
      ["píseň", "vzor píseň"], ["kancelář", "vzor píseň"], ["žena", "vzor žena"],
      ["růže", "vzor růže"], ["země", "vzor růže"], ["nůše", "vzor růže"],
      ["sůl", "vzor kost"], ["věc", "vzor kost"], ["báseň", "vzor píseň"],
    ],
    0
  ),
  ...G.feature(
    [
      ["žena", "vzor ženského rodu s koncovkou -a"],
      ["růže", "vzor ženského rodu s koncovkou -e"],
      ["píseň", "vzor ženského rodu s měkkou souhláskou"],
      ["kost", "vzor ženského rodu s koncovkou -ost"],
    ],
    0
  ),
], { avoid, seed: 1311 });
B["cj-vzory-muzsky"] = ({ avoid = [] } = {}) => compose([
  ...G.concepts(
    [
      ["student", "vzor pán"], ["učitel", "vzor pán"], ["les", "vzor hrad"],
      ["obchod", "vzor hrad"], ["cizinec", "vzor stroj"], ["vůdce", "vzor soudce"],
      ["student", "vzor pán"], ["les", "vzor hrad"], ["růženec", "vzor stroj"],
      ["kolega", "vzor předseda"], ["průvodce", "vzor soudce"], ["obchod", "vzor hrad"],
      ["učitel", "vzor pán"], ["cizinec", "vzor stroj"], ["vůdce", "vzor soudce"],
    ],
    0
  ),
  ...G.feature(
    [
      ["pán", "mužský rod životný s koncovkou -a v 2. pádě"],
      ["hrad", "mužský rod neživotný"],
      ["muž", "mužský rod životný s měkkou koncovkou"],
      ["stroj", "mužský rod neživotný s měkkou koncovkou"],
      ["předseda", "mužský rod životný, koncovka -a"],
      ["soudce", "mužský rod životný, koncovka -e"],
    ],
    0
  ),
], { avoid, seed: 1321 });
B["cj-vzory-stredni"] = ({ avoid = [] } = {}) => compose([
  ...G.concepts(
    [
      ["jezero", "vzor město"], ["pole", "vzor moře"], ["kotě", "vzor kuře"],
      ["nádraží", "vzor stavení"], ["auto", "vzor město"], ["letiště", "vzor moře"],
      ["kotě", "vzor kuře"], ["nádraží", "vzor stavení"], ["auto", "vzor město"],
      ["srdce", "vzor moře"], ["house", "vzor kuře"], ["letiště", "vzor moře"],
    ],
    0
  ),
  ...G.feature(
    [
      ["město", "střední rod s koncovkou -o"], ["moře", "střední rod s koncovkou -e"],
      ["kuře", "střední rod s koncovkou -e a rozšířením -et-"],
      ["stavení", "střední rod s koncovkou -í"],
    ],
    0
  ),
], { avoid, seed: 1331 });
B["cjp-vzory"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(D.VZORY.map((r) => [r[0], r[1]]), 0),
  ...G.concepts(
    [
      ["máma", "vzor žena"], ["hrad", "vzor hrad"], ["moře", "vzor moře"],
      ["kost", "vzor kost"], ["muž", "vzor muž"], ["stavení", "vzor stavení"],
      ["píseň", "vzor píseň"], ["soudce", "vzor soudce"],
    ],
    0
  ),
], { avoid, seed: 1341 });

// ---------- slovní druhy ----------
B["cj-slovni-druhy-souhrn"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(D.SLOVNI_DRUHY, 0),
  ...G.concepts(D.SLOVNI_DRUHY_PRIKLADY, 0),
], { avoid, seed: 1401 });
B["cj-9-slovni-druhy-souhrn"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(D.SLOVNI_DRUHY, 1),
  ...G.concepts(D.SLOVNI_DRUHY_PRIKLADY, 1),
], { avoid, seed: 1411 });
B["cjp-slovni-druhy"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(D.SLOVNI_DRUHY, 0),
  ...G.concepts(D.SLOVNI_DRUHY_PRIKLADY.slice(10), 0),
], { avoid, seed: 1421 });
B["cj-slovni-druhy"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(D.SLOVNI_DRUHY, 1),
  ...G.concepts(D.SLOVNI_DRUHY_PRIKLADY.slice(0, 10), 0),
], { avoid, seed: 1431 });
B["cj-predlozky-spojky"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["předložka", "stojí před podstatným jménem"], ["spojka", "spojuje věty nebo slova"],
      ["částice", "vyjadřuje postoj mluvčího"], ["citoslovce", "vyjadřuje zvuk nebo pocit"],
      ["na", "předložka"], ["pod", "předložka"], ["a", "spojka"],
      ["protože", "spojka"], ["prý", "částice"], ["ach", "citoslovce"],
      ["když", "spojka"], ["před", "předložka"],
    ],
    0
  ),
  ...G.concepts(D.SLOVNI_DRUHY_PRIKLADY.filter((r) => ["předložka", "spojka", "částice", "citoslovce"].includes(r[1])), 0),
], { avoid, seed: 1441 });

module.exports = B;
