// Zeměpis: Evropa – státy, pohoří, řeky, moře a oblasti.
"use strict";
const { compose } = require("./_compose.cjs");
const G = require("./_gen.cjs");
const D = require("./_geodata.cjs");

const EU = D.EVROPA_STATY;
const podle = (staty) => EU.filter((r) => staty.includes(r[0]));
const B = {};

const sever = ["Norsko", "Švédsko", "Finsko", "Dánsko", "Island", "Estonsko", "Lotyšsko", "Litva"];
const zapad = ["Francie", "Německo", "Rakousko", "Švýcarsko", "Belgie", "Nizozemsko", "Lucembursko", "Irsko", "Velká Británie"];
const jih = ["Itálie", "Španělsko", "Portugalsko", "Řecko", "Chorvatsko", "Slovinsko", "Malta", "Kypr", "Bosna a Hercegovina", "Černá Hora", "Albánie", "Severní Makedonie"];
const vychod = ["Polsko", "Slovensko", "Maďarsko", "Česko", "Rumunsko", "Bulharsko", "Ukrajina", "Bělorusko", "Moldavsko", "Srbsko", "Rusko", "Turecko"];

B["zem-5-evropa-sever"] = ({ avoid = [] } = {}) => compose(
  [
    ...G.capitals(podle(sever), 1),
    ...G.feature(
      [
        ["fjord", "úzký hluboký záliv vzniklý ledovcem"],
        ["gejzír", "tryskající horký pramen"],
        ["polární noc", "období, kdy slunce nevyjde"],
        ["polární den", "období, kdy slunce nezapade"],
        ["tundra", "bezlesá krajina v polárních oblastech"],
        ["Island", "ostrov s gejzíry a sopkami"],
        ["Skandinávské pohoří", "pohoří na severu Evropy"],
        ["Laponsko", "domov Sámů na severu"],
        ["Baltské moře", "moře mezi Švédskem a Finskem"],
        ["Oslo", "hlavní město Norska"],
      ],
      0
    ),
  ],
  { avoid, seed: 111 }
);
B["zem-5-evropa-zapad"] = ({ avoid = [] } = {}) => compose(
  [
    ...G.capitals(podle(zapad), 2),
    ...G.feature(
      [
        ["Eiffelova věž", "pařížská ocelová věž"],
        ["Big Ben", "londýnská věž s hodinami"],
        ["Rýn", "řeka v Německu s vinařskými oblastmi"],
        ["Alpy", "pohoří ve Francii, Švýcarsku a Rakousku"],
        ["Bretaň", "region na západě Francie"],
        ["Nizozemsko", "země s poldery a větrnými mlýny"],
        ["polder", "území vysušené a chráněné hrázemi"],
        ["Kodaň", "hlavní město Dánska"],
        ["Kolín nad Rýnem", "německé město s gotickou katedrálou"],
      ],
      0
    ),
  ],
  { avoid, seed: 121 }
);
B["zem-5-evropa-jih"] = ({ avoid = [] } = {}) => compose(
  [...G.capitals(podle(jih), 3), ...G.capitalContinent(podle(jih), "Evropa", 2)],
  { avoid, seed: 131 }
);
B["zem-5-evropa-vychod"] = ({ avoid = [] } = {}) => compose(
  [...G.capitals(podle(vychod), 0), ...G.capitalContinent(podle(vychod), "Evropa", 3)],
  { avoid, seed: 141 }
);
B["zem-4-sousedni-staty"] = ({ avoid = [] } = {}) => compose(
  [
    ...G.capitals(podle(["Německo", "Polsko", "Slovensko", "Rakousko"]), 1),
    ...G.concepts(
      [
        ["Německo", "nejdelší hranice s ČR"],
        ["Polsko", "soused na severovýchodě Česka"],
        ["Slovensko", "soused na východě Česka"],
        ["Rakousko", "soused na jihu Česka"],
        ["Bavorsko", "německá spolková země u českých hranic"],
        ["Sasko", "německá spolková země u českých hranic"],
        ["Slezsko", "region na pomezí Česka a Polska"],
        ["Morava", "řeka a region u hranic s Rakouskem a Slovenskem"],
      ],
      0
    ),
  ],
  { avoid, seed: 151 }
);
B["zem-8-slovensko-polsko"] = ({ avoid = [] } = {}) => compose(
  [
    ...G.capitals(podle(["Slovensko", "Polsko"]), 2),
    ...G.concepts(
      [
        ["Bratislava", "hlavní město Slovenska na Dunaji"], ["Varšava", "hlavní město Polska"],
        ["Tatry", "nejvyšší pohoří Slovenska a Polska"], ["Vysoké Tatry", "pohoří s Gerlachovským štítem"],
        ["Gerlachovský štít", "nejvyšší hora Slovenska"], ["Rysy", "nejvyšší hora Polska"],
        ["Visla", "nejdelší řeka Polska"], ["Váh", "nejdelší řeka Slovenska"],
        ["Krakov", "bývalé hlavní město Polska"], ["Gdaňsk", "přístavní město Polska"],
        ["Košice", "druhé největší město Slovenska"], ["Zakopané", "polské město pod Tatrami"],
      ],
      0
    ),
  ],
  { avoid, seed: 161 }
);
B["zem-8-nemecko-rakousko"] = ({ avoid = [] } = {}) => compose(
  [
    ...G.capitals(podle(["Německo", "Rakousko"]), 3),
    ...G.concepts(
      [
        ["Berlín", "hlavní město Německa"], ["Vídeň", "hlavní město Rakouska"],
        ["Mnichov", "město v Bavorsku"], ["Hamburk", "největší německý přístav"],
        ["Rýn", "německá řeka s mnoha vinařskými oblastmi"], ["Dunaj", "řeka protékající Vídní"],
        ["Alpy", "pohoří v Rakousku"], ["Bavorské Alpy", "pohoří na jihu Německa"],
        ["Zugspitze", "nejvyšší hora Německa"], ["Grossglockner", "nejvyšší hora Rakouska"],
        ["Kolín nad Rýnem", "město s gotickou katedrálou"], ["Salzburg", "město Mozartova rodiště"],
      ],
      0
    ),
  ],
  { avoid, seed: 171 }
);

// ---------- Evropa: příroda ----------
B["zem-evropa-priroda"] = ({ avoid = [] } = {}) => compose(
  [
    ...G.records(
      [
        ["Alpy", "nejvyšší pohoří Evropy"], ["Mont Blanc", "nejvyšší hora Alp"],
        ["Elbrus", "nejvyšší hora Evropy"], ["Dunaj", "řeka protékající čtyřmi hlavními městy"],
        ["Volha", "nejdelší řeka Evropy"], ["Ladožské jezero", "největší jezero Evropy"],
        ["Středozemní moře", "moře mezi Evropou a Afrikou"], ["Baltské moře", "moře na severu Evropy"],
        ["Severní moře", "moře u Velké Británie a Nizozemska"], ["Černé moře", "moře na jihovýchodě Evropy"],
        ["Skandinávské pohoří", "pohoří na severu Evropy"], ["Island", "ostrov s gejzíry a sopkami"],
      ],
      0
    ),
    ...G.concepts(
      [
        ["fjord", "úzký hluboký záliv vzniklý ledovcem"], ["gejzír", "tryskající horký pramen"],
        ["ledovec", "masa ledu, která se pomalu pohybuje"], ["polární noc", "období, kdy slunce nevyjde"],
        ["polární den", "období, kdy slunce nezapadne"], ["tundra", "bezlesá krajina v polárních oblastech"],
      ],
      1
    ),
  ],
  { avoid, seed: 181 }
);
B["zem-5-evropska-unie"] = ({ avoid = [] } = {}) => compose(
  [
    ...G.concepts(D.EU_FAKTA.slice(0, 8).map((r) => [r[1], r[0]]), 0),
    ...G.concepts(
      [
        ["Evropská unie", "společenství evropských států"], ["euro", "měna většiny států EU"],
        ["Brusel", "sídlo Evropské komise"], ["Evropský parlament", "volený orgán EU"],
        ["Schengen", "oblast bez hraničních kontrol"], ["Óda na radost", "hymna EU"],
      ],
      1
    ),
  ],
  { avoid, seed: 191 }
);
B["zem-5-zemepisna-sit"] = ({ avoid = [] } = {}) => compose(
  [
    ...G.concepts(
      [
        ["rovnoběžka", "kružnice rovnoběžná s rovníkem"], ["poledník", "kružnice procházející póly"],
        ["rovník", "nejdelší rovnoběžka"], ["nultý poledník", "poledník procházející Greenwichem"],
        ["severní pól", "místo s nejsevernější polohou"], ["jižní pól", "místo s nejjižnější polohou"],
        ["zeměpisná šířka", "úhlová vzdálenost od rovníku"], ["zeměpisná délka", "úhlová vzdálenost od nultého poledníku"],
      ],
      0
    ),
    ...G.values(
      [
        ["rovník", "0° zeměpisné šířky"], ["nultý poledník", "0° zeměpisné délky"],
        ["severní pól", "90° severní šířky"], ["jižní pól", "90° jižní šířky"],
        ["obratník Raka", "23,5° severní šířky"], ["obratník Kozoroha", "23,5° jižní šířky"],
        ["polární kruh", "66,5° severní šířky"],
      ]
    ),
  ],
  { avoid, seed: 201 }
);

// ---------- svět: světadíly a oceány ----------
B["zem-p-svet"] = ({ avoid = [] } = {}) => compose(
  [
    ...G.records(D.SVETADILY.slice(0, 5).map((r) => [r[0], r[1]]), 0),
    ...G.concepts(D.OCEANY.slice(0, 5).map((r) => [r[0], r[1]]), 0),
  ],
  { avoid, seed: 211 }
);
B["zem-svet-kontinenty"] = ({ avoid = [] } = {}) => compose(
  [
    ...G.records(D.SVETADILY.map((r) => [r[0], r[1]]), 1),
    ...G.concepts(D.OCEANY.map((r) => [r[0], r[1]]), 1),
    ...G.feature(
      [
        ["světadíl", "velká souš na Zemi, např. Asie"],
        ["oceán", "velká vodní plocha, např. Tichý oceán"],
        ["kontinent", "souvislá pevnina obklopená vodou"],
        ["rovník", "nejdelší rovnoběžka dělící Zemi na poloviny"],
        ["poledník", "čára spojující oba póly"],
        ["Antarktida", "kontinent kolem jižního pólu"],
        ["Arktida", "ledová oblast kolem severního pólu"],
        ["Eurasie", "spojená pevnina Evropy a Asie"],
      ],
      0
    ),
  ],
  { avoid, seed: 221 }
);
B["zem-6-oceany-polarni"] = ({ avoid = [] } = {}) => compose(
  [
    ...G.concepts(D.OCEANY.map((r) => [r[0], r[1]]), 2),
    ...G.records(
      [
        ["Tichý oceán", "největší a nejhlubší oceán"], ["Mariánský příkop", "nejhlubší místo oceánu"],
        ["Atlantský oceán", "oceán mezi Evropou a Amerikou"], ["Indický oceán", "oceán mezi Afrikou a Austrálií"],
        ["Severní ledový oceán", "nejmenší oceán"], ["Antarktida", "nejchladnější kontinent"],
        ["Arktida", "ledová oblast kolem severního pólu"], ["Grónsko", "největší ostrov světa"],
      ],
      1
    ),
  ],
  { avoid, seed: 231 }
);

module.exports = B;
