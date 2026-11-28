// Zeměpis: státy, hlavní města, kraje ČR a česká příroda.
"use strict";
const { compose } = require("./_compose.cjs");
const G = require("./_gen.cjs");
const D = require("./_geodata.cjs");

const B = {};
const cechy = ["Středočeský kraj", "Jihočeský kraj", "Plzeňský kraj", "Karlovarský kraj", "Ústecký kraj", "Liberecký kraj", "Královéhradecký kraj", "Pardubický kraj", "Kraj Vysočina"];
const morava = ["Jihomoravský kraj", "Olomoucký kraj", "Zlínský kraj", "Moravskoslezský kraj", "Kraj Vysočina"];
const vyber = (list, keys) => list.filter((r) => keys.includes(r[0]) || keys.includes(r[1]));

// ---------- hlavní města ----------
B["zem-p-hlavni-mesta-evropy-1"] = ({ avoid = [] } = {}) => compose(G.capitals(D.EVROPA_STATY.slice(0, 21), 0), { avoid, seed: 11 });
B["zem-p-hlavni-mesta-evropy-2"] = ({ avoid = [] } = {}) => compose(G.capitals(D.EVROPA_STATY.slice(19), 1), { avoid, seed: 23 });
B["zem-p-hlavni-mesta-sveta"] = ({ avoid = [] } = {}) => compose(G.capitals(D.SVET_STATY, 1), { avoid, seed: 19 });
B["zem-p-evropa"] = ({ avoid = [] } = {}) => compose(
  [
    ...G.capitals(D.EVROPA_STATY.slice(2), 2, { reverse: false }),
    ...G.capitals(D.EVROPA_STATY.slice(5), 3, { reverse: true }),
  ],
  { avoid, seed: 31 }
);
B["zem-evropa-staty"] = ({ avoid = [] } = {}) => compose(
  [
    ...G.capitals(D.EVROPA_STATY.slice(0, 26), 3, { reverse: true }),
    ...G.capitals(D.EVROPA_STATY.slice(24), 0, { reverse: true }),
  ],
  { avoid, seed: 41 }
);

// ---------- kraje ČR ----------
B["zem-3-kraje-cr"] = ({ avoid = [] } = {}) => compose(G.regionCentres(D.CZ_KRAJE, { region: "kraje", centre: "krajským městem" }, 0), { avoid, seed: 3 });
B["zem-8-cr-kraje"] = ({ avoid = [] } = {}) => compose(
  [
    ...G.regionCentres(D.CZ_KRAJE, { region: "kraje", centre: "sídlem kraje" }, 1),
    ...G.whereIs(D.CZ_MESTA, "", 1),
  ],
  { avoid, seed: 8 }
);
B["zem-p-cr"] = ({ avoid = [] } = {}) => compose([...G.regionCentres(D.CZ_KRAJE, { region: "kraje", centre: "krajským městem" }, 2), ...G.ranges(D.CZ_HORY, 2)], { avoid, seed: 61 });
B["zem-4-cechy"] = ({ avoid = [] } = {}) => compose(
  [...G.whereIs(vyber(D.CZ_MESTA, cechy), "", 2), ...G.regionCentres(vyber(D.CZ_KRAJE, cechy), { region: "kraje", centre: "krajským městem" }, 2), ...G.ranges(D.CZ_HORY, 1)],
  { avoid, seed: 44 }
);
B["zem-4-morava-slezsko"] = ({ avoid = [] } = {}) => compose(
  [
    ...G.whereIs(vyber(D.CZ_MESTA, morava), "", 0),
    ...G.regionCentres(vyber(D.CZ_KRAJE, morava), { region: "kraje", centre: "krajským městem" }, 1),
    ...G.ranges(vyber(D.CZ_HORY, ["Jeseníky", "Moravskoslezské Beskydy", "Žďárské vrchy", "Hrubý Jeseník", "Hostýnské vrchy"]), 0),
    ...G.feature(
      [
        ["Morava", "řeka, podle které je pojmenovaná Morava"],
        ["Slezsko", "historická země na severovýchodě ČR"],
        ["Haná", "úrodná nížina na střední Moravě"],
        ["Valašsko", "horský region na východě Moravy"],
        ["Slovácko", "region na jihovýchodě Moravy"],
        ["Praděd", "nejvyšší hora Jeseníků"],
        ["Lysá hora", "nejvyšší hora Beskyd"],
        ["Baťův kanál", "průplav na jižní Moravě"],
      ],
      1
    ),
  ],
  { avoid, seed: 55 }
);
B["zem-3-nase-obec"] = ({ avoid = [] } = {}) => compose(
  [
    ...G.concepts(
      [
        ["obec", "nejmenší správní celek v ČR"], ["starosta", "stojí v čele obce"],
        ["zastupitelstvo", "volený orgán obce"], ["radnice", "budova vedení obce"],
        ["kraj", "vyšší správní celek než obec"], ["okres", "správní celek mezi obcí a krajem"],
        ["MHD", "městská hromadná doprava"], ["katastr", "území obce"],
      ],
      0
    ),
    ...G.whereIs(D.CZ_MESTA.slice(0, 12), "", 2),
  ],
  { avoid, seed: 67 }
);

// ---------- česká příroda ----------
B["zem-cr-priroda"] = ({ avoid = [] } = {}) => compose([...G.ranges(D.CZ_HORY, 1), ...G.riverFlow(D.CZ_REKY, 1)], { avoid, seed: 71 });
B["zem-3-reky-jezera-cr"] = ({ avoid = [] } = {}) => compose([...G.riverFlow(D.CZ_REKY, 0), ...G.records(D.RYBNIKY, 0)], { avoid, seed: 73 });
B["zem-8-cr-relief-vody"] = ({ avoid = [] } = {}) => compose([...G.ranges(D.CZ_HORY, 2), ...G.riverFlow(D.CZ_REKY, 1), ...G.records(D.RYBNIKY.slice(0, 3), 1)], { avoid, seed: 83 });
B["zem-3-nizina-vysocina-hory"] = ({ avoid = [] } = {}) => compose(
  [
    ...G.ranges(D.CZ_HORY, 0),
    ...G.concepts(
      [
        ["nížina", "rovinná krajina v nízké nadmořské výšce"],
        ["vysočina", "krajina s kopci a vrchovinami"],
        ["pahorkatina", "krajina s mírnými kopci"],
        ["vrchovina", "krajina s vyššími kopci"],
        ["hřeben", "protáhlý vrchol pohoří"],
        ["sedlo", "nejnižší místo mezi dvěma vrcholy"],
        ["kotlina", "sníženina obklopená kopci"],
        ["nadmořská výška", "výška místa nad hladinou moře"],
      ],
      0
    ),
  ],
  { avoid, seed: 91 }
);
B["zem-1-priroda-okoli"] = ({ avoid = [] } = {}) => compose(
  [
    ...G.concepts(
      [
        ["les", "porost stromů s vlastním podnebím"], ["louka", "travnatý porost"],
        ["pole", "zemědělsky obdělávaná půda"], ["rybník", "umělá vodní nádrž na chov ryb"],
        ["potok", "menší vodní tok"], ["půda", "vrchní vrstva země, na které rostou rostliny"],
        ["soutok", "místo, kde se stékají dvě řeky"], ["pramen", "místo, kde řeka vzniká"],
      ],
      0
    ),
    ...G.riverFlow(D.CZ_REKY.slice(0, 6), 2),
  ],
  { avoid, seed: 101 }
);

module.exports = B;
