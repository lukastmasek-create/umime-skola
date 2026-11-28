// Skládání zeměpisných bank z ověřených tabulek (_geodata.cjs).
// Každý kurz dostane jiný výběr faktů a jiné formulace, aby se otázky
// v rámci kurzu neopakovaly a kurzy na sebe nenavazovaly stejně.
"use strict";
const D = require("./_geodata.cjs");
const { norm } = require("./_lib.cjs");

const LEVELS = [1, 2, 3, 4, 5];

function hash(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function rotate(list, n) {
  if (!list.length) return [];
  const k = ((n % list.length) + list.length) % list.length;
  return list.slice(k).concat(list.slice(0, k));
}

function shuffle(list, seed) {
  const out = list.slice();
  let s = seed >>> 0;
  for (let i = out.length - 1; i > 0; i--) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const j = s % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function wrongs(pool, correct, seed) {
  const banned = new Set([norm(correct)]);
  const values = [];
  for (const raw of pool) {
    const text = String(raw).trim();
    if (!text || banned.has(norm(text))) continue;
    banned.add(norm(text));
    values.push(text);
  }
  if (values.length < 3) throw new Error(`Malá nabídka pro ${correct}: ${values.length}`);
  return shuffle(values, seed).slice(0, 3);
}

/**
 * Otázky z tabulky.
 * items   – pole řádků
 * prompt  – (row, i, variant) => text zadání
 * answer  – (row, i) => správná odpověď
 * pool    – pole možností (pro špatné odpovědi)
 * expl    – (row, i) => vysvětlení
 * variants – kolik různých formulací pro každý řádek (1 = jen jedna)
 */
function build(items, { prompt, answer, pool, expl, variants = 1, levels }) {
  const rows = [];
  const seen = new Set();
  items.forEach((row, i) => {
    for (let v = 0; v < variants; v++) {
      const text = String(prompt(row, i, v)).trim();
      const correct = String(answer(row, i, v)).trim();
      const level = levels ? levels(row, i) : LEVELS[i % 5];
      if (seen.has(norm(text))) continue;
      const opts = [correct, ...wrongs(pool, correct, hash(text))];
      if (new Set(opts.map(norm)).size !== 4) continue;
      seen.add(norm(text));
      rows.push([level, text, correct, opts.slice(1), String(expl(row, i, v)).trim()]);
    }
  });
  return rows;
}

// ---------- stavební bloky ----------

const capitalsBoth = (list) =>
  build(list, {
    prompt: (r) => `Které město je hlavním městem státu ${r[0]}?`,
    answer: (r) => r[1],
    pool: list.map((r) => r[1]),
    expl: (r) => `Hlavní město ${r[0]}: ${r[1]}.`,
  }).concat(
    build(list, {
      prompt: (r) => `Hlavním městem kterého státu je ${r[1]}?`,
      answer: (r) => r[0],
      pool: list.map((r) => r[0]),
      expl: (r) => `${r[1]} je hlavní město státu ${r[0]}.`,
    })
  );

const stateOfCity = (list) =>
  build(list, {
    prompt: (r) => `Ve kterém státě leží město ${r[1]}?`,
    answer: (r) => r[0],
    pool: list.map((r) => r[0]),
    expl: (r) => `${r[1]} leží ve státě ${r[0]}.`,
  });

const riverContinent = (list) =>
  build(list, {
    prompt: (r, i, v) =>
      v === 0 ? `Kterým světadílem protéká řeka ${r[0]}?` : `Na kterém světadíle najdeme řeku ${r[0]}?`,
    answer: (r) => r[1],
    pool: list.map((r) => r[1]).concat(["Evropa", "Asie", "Afrika", "Severní Amerika", "Jižní Amerika", "Austrálie"]),
    expl: (r) => `Řeka ${r[0]} protéká: ${r[1]}.`,
    variants: 2,
  });

const riverSea = (list) =>
  build(list, {
    prompt: (r) => `Do kterého moře nebo oceánu ústí řeka ${r[0]}?`,
    answer: (r) => r[2],
    pool: list.map((r) => r[2]),
    expl: (r) => `Řeka ${r[0]} ústí do ${r[2]}.`,
  });

const mountainRange = (list) =>
  build(list, {
    prompt: (r) => `Ve kterém pohoří leží hora ${r[0]}?`,
    answer: (r) => r[1],
    pool: list.map((r) => r[1]),
    expl: (r) => `${r[0]} leží v pohoří ${r[1]}.`,
  });

const mountainContinent = (list) =>
  build(list, {
    prompt: (r) => `Na kterém světadíle se zvedá hora ${r[0]}?`,
    answer: (r) => r[2],
    pool: list.map((r) => r[2]),
    expl: (r) => `${r[0]} leží na světadíle ${r[2]}.`,
  });

const mountainHeight = (list) =>
  build(list, {
    prompt: (r) => `Jak vysoká je hora ${r[0]}?`,
    answer: (r) => `${r[3]} m n. m.`,
    pool: list.map((r) => `${r[3]} m n. m.`).concat(["5 000 m n. m.", "6 000 m n. m.", "7 000 m n. m.", "9 000 m n. m."]),
    expl: (r) => `${r[0]} měří ${r[3]} metrů nad mořem.`,
  });

const lakeWhere = (list) =>
  build(list, {
    prompt: (r) => `Na kterém světadíle (světadílech) leží ${r[0]}?`,
    answer: (r) => r[2],
    pool: list.map((r) => r[2]),
    expl: (r) => `${r[0]} – ${r[2]}.`,
  });

const lakeWhich = (list) =>
  build(list, {
    prompt: (r) => `Které jezero je ${r[1]}?`,
    answer: (r) => r[0],
    pool: list.map((r) => r[0]),
    expl: (r) => `${r[1].charAt(0).toUpperCase() + r[1].slice(1)}: ${r[0]}.`,
  });

const desertWhere = (list) =>
  build(list, {
    prompt: (r) => `Na kterém světadíle leží poušť ${r[0]}?`,
    answer: (r) => r[1],
    pool: list.map((r) => r[1]),
    expl: (r) => `Poušť ${r[0]} leží na světadíle ${r[1]}.`,
  });

const desertWhich = (list) =>
  build(list, {
    prompt: (r) => `Která poušť ${r[2].replace(/^poušť /, "je poušť ")}?`,
    answer: (r) => r[0],
    pool: list.map((r) => r[0]),
    expl: (r) => `${r[0]} – ${r[2]}.`,
  });

const continentFacts = (list) =>
  build(list, {
    prompt: (r, i, v) => (v === 0 ? `Který světadíl je ${r[1]}?` : `Pro který světadíl platí: ${r[1]}?`),
    answer: (r) => r[0],
    pool: list.map((r) => r[0]),
    expl: (r) => `${r[0]}: ${r[1]}.`,
    variants: 2,
  });

const defBoth = (list) =>
  build(list, {
    prompt: (r) => `Co je ${r[0]}?`,
    answer: (r) => r[1],
    pool: list.map((r) => r[1]),
    expl: (r) => `${r[0]}: ${r[1]}.`,
  }).concat(
    build(list, {
      prompt: (r) => `Který pojem znamená „${r[1]}“?`,
      answer: (r) => r[0],
      pool: list.map((r) => r[0]),
      expl: (r) => `Jde o ${r[0]}.`,
    })
  );

module.exports = { build, hash, rotate, shuffle, wrongs, capitalsBoth, stateOfCity, riverContinent, riverSea, mountainRange, mountainContinent, mountainHeight, lakeWhere, lakeWhich, desertWhere, desertWhich, continentFacts, defBoth, LEVELS };
