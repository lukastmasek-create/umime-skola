// Zeměpis: svět – Asie, Afrika, Amerika, Austrálie, Čína, USA, Latinská Amerika.
"use strict";
const { compose } = require("./_compose.cjs");
const G = require("./_gen.cjs");
const D = require("./_geodata.cjs");

const B = {};
const stat = (names) => D.SVET_STATY.filter((r) => names.includes(r[0]));

// ---------- světadíly ----------
B["zem-6-asie"] = ({ avoid = [] } = {}) => compose(
  [
    ...G.capitals(stat(["Čína", "Japonsko", "Indie", "Indonésie", "Vietnam", "Thajsko", "Jižní Korea", "Mongolsko", "Írán", "Irák", "Saúdská Arábie", "Izrael"]), 0),
    ...G.feature(D.ASIE_FAKTA, 0),
  ],
  { avoid, seed: 301 }
);
B["zem-6-afrika"] = ({ avoid = [] } = {}) => compose(
  [
    ...G.capitals(stat(["Egypt", "Maroko", "Alžírsko", "Nigérie", "Keňa", "Etiopie", "Jihoafrická republika"]), 1),
    ...G.feature(D.AFRIKA_FAKTA, 0),
  ],
  { avoid, seed: 311 }
);
B["zem-6-severni-amerika"] = ({ avoid = [] } = {}) => compose(
  [
    ...G.capitals(stat(["USA", "Kanada", "Mexiko"]), 2),
    ...G.feature(D.SEVERNI_AMERIKA_FAKTA, 0),
  ],
  { avoid, seed: 321 }
);
B["zem-6-jizni-amerika"] = ({ avoid = [] } = {}) => compose(
  [
    ...G.capitals(stat(["Brazílie", "Argentina", "Chile", "Peru", "Kolumbie", "Venezuela"]), 3),
    ...G.feature(D.JIZNI_AMERIKA_FAKTA, 0),
  ],
  { avoid, seed: 331 }
);
B["zem-6-australie-oceanie"] = ({ avoid = [] } = {}) => compose(G.feature(D.AUSTRALIE_FAKTA, 0), { avoid, seed: 341 });
B["zem-asie-afrika"] = ({ avoid = [] } = {}) => compose(
  [...G.capitals(stat(["Čína", "Japonsko", "Indie", "Egypt", "Maroko", "Keňa", "Nigérie", "Etiopie", "Jihoafrická republika", "Indonésie"]), 0), ...G.feature(D.ASIE_FAKTA.slice(0, 6), 1), ...G.feature(D.AFRIKA_FAKTA.slice(0, 6), 1)],
  { avoid, seed: 351 }
);
B["zem-ameriky-australie"] = ({ avoid = [] } = {}) => compose(
  [
    ...G.capitals(stat(["USA", "Kanada", "Mexiko", "Brazílie", "Argentina", "Chile", "Austrálie", "Nový Zéland"]), 1),
    ...G.feature(D.SEVERNI_AMERIKA_FAKTA.slice(0, 5), 1),
    ...G.feature(D.JIZNI_AMERIKA_FAKTA.slice(0, 5), 1),
    ...G.feature(D.AUSTRALIE_FAKTA.slice(0, 4), 1),
  ],
  { avoid, seed: 361 }
);

// ---------- regionální celky ----------
B["zem-7-cina-japonsko"] = ({ avoid = [] } = {}) => compose(G.feature(D.CINA_JAPONSKO, 0), { avoid, seed: 371 });
B["zem-7-indie-jihovychodni-asie"] = ({ avoid = [] } = {}) => compose(G.feature(D.INDIE_ASIE, 0), { avoid, seed: 381 });
B["zem-7-blizky-vychod"] = ({ avoid = [] } = {}) => compose(G.feature(D.BLIZKY_VYCHOD, 0), { avoid, seed: 391 });
B["zem-7-sahara-nil-jizni-afrika"] = ({ avoid = [] } = {}) => compose(G.feature(D.AFRIKA_REGIONY, 0), { avoid, seed: 401 });
B["zem-7-usa-kanada"] = ({ avoid = [] } = {}) => compose(G.feature(D.USA_KANADA, 0), { avoid, seed: 411 });
B["zem-7-amazonie-andy"] = ({ avoid = [] } = {}) => compose(G.feature(D.LATINSKA_AMERIKA, 0), { avoid, seed: 421 });

// ---------- rekordy světa ----------
B["zem-p-nejvyssi-hory"] = ({ avoid = [] } = {}) => compose(
  [
    ...G.feature(D.SVET_HORY.map((r) => [r[0], `${r[3]} m n. m.`]), 0),
    ...G.records(D.SVET_HORY.map((r) => [r[0], `hora v pohoří ${r[1]}`]), 0),
  ],
  { avoid, seed: 431 }
);
B["zem-p-reky-more"] = ({ avoid = [] } = {}) => compose(
  [
    ...G.riverFlow(D.SVET_REKY.map((r) => [r[0], r[2]]), 0),
    ...G.records(D.SVET_REKY.slice(0, 10).map((r) => [r[0], `řeka v ${r[1]}`]), 1),
  ],
  { avoid, seed: 441 }
);

module.exports = B;
