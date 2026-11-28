// Obecný skladatel bank: z ověřených faktů sestaví 20+ otázek pro kurz.
// Fakt = { prompts: [varianty zadání], answer, pool | wrongs, level?, expl? }
// Kurz = { facts: [...], seed } – výběr a pořadí se řídí semenem kurzu,
// takže každý kurz dostane jiné otázky a jiné formulace.
"use strict";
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

function shuffle(list, seed) {
  const out = list.slice();
  let s = (seed >>> 0) || 1;
  for (let i = out.length - 1; i > 0; i--) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const j = s % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function rotate(list, n) {
  if (!list.length) return [];
  const k = ((n % list.length) + list.length) % list.length;
  return list.slice(k).concat(list.slice(0, k));
}

function wrongs(spec, correct, seed) {
  if (Array.isArray(spec.wrongs)) {
    const banned = new Set([norm(correct)]);
    const out = [];
    for (const raw of spec.wrongs) {
      const t = String(raw).trim();
      if (!t || banned.has(norm(t))) continue;
      banned.add(norm(t));
      out.push(t);
      if (out.length === 3) break;
    }
    if (out.length === 3) return out;
  }
  const banned = new Set([norm(correct)]);
  const poolValues = [];
  for (const raw of spec.pool || []) {
    const t = String(raw).trim();
    if (!t || banned.has(norm(t))) continue;
    banned.add(norm(t));
    poolValues.push(t);
  }
  if (poolValues.length < 3) throw new Error(`Malá nabídka pro „${correct}“ (${poolValues.length})`);
  return shuffle(poolValues, seed).slice(0, 3);
}

/**
 * Sestaví banku pro kurz.
 * @param {Array} facts  pole faktů
 * @param {Object} opts  { seed, target = 20, strict }
 */
function compose(facts, opts = {}) {
  const target = opts.target || 20;
  const seed = opts.seed || 17;
  const ordered = shuffle(facts, seed);
  const rows = [];
  const used = new Set();
  const push = (level, prompt, correct, wrong, expl) => {
    const p = String(prompt).trim();
    if (!p || used.has(norm(p))) return false;
    const opts4 = [correct, ...wrong].map((x) => String(x).trim());
    if (opts4.some((x) => !x) || new Set(opts4.map(norm)).size !== 4) return false;
    used.add(norm(p));
    rows.push([level, p, opts4[0], opts4.slice(1), String(expl || "").trim()]);
    return true;
  };

  // 1) naplnit obtížnosti rovnoměrně: pro každou úroveň bereme fakta s nejbližší obtížností
  for (const level of LEVELS) {
    const perLevel = Math.ceil(target / 5);
    let made = 0;
    const candidates = ordered
      .slice()
      .sort((a, b) => Math.abs((a.level || 3) - level) - Math.abs((b.level || 3) - level));
    for (const fact of candidates) {
      if (made >= perLevel) break;
      const prompts = fact.prompts || [];
      for (let v = 0; v < prompts.length && made < perLevel; v++) {
        const prompt = prompts[v];
        const answer = typeof fact.answer === "function" ? fact.answer(v) : fact.answer;
        const wrong = wrongs(fact, answer, hash(prompt) + level);
        const expl = typeof fact.expl === "function" ? fact.expl(v) : fact.expl || "";
        if (push(level, prompt, answer, wrong, expl)) made++;
      }
      if (made >= perLevel) break;
    }
  }

  // 2) když něco chybí (málo faktů), doplníme z celé banky
  if (rows.length < target) {
    const usedLevels = LEVELS.map((l) => rows.filter((r) => r[0] === l).length);
    for (let i = 0; i < LEVELS.length && rows.length < target; i++) {
      const level = LEVELS[usedLevels.indexOf(Math.min(...usedLevels))];
      for (const fact of ordered) {
        if (rows.length >= target) break;
        const prompts = fact.prompts || [];
        for (const prompt of prompts) {
          const answer = typeof fact.answer === "function" ? fact.answer(0) : fact.answer;
          let wrong;
          try {
            wrong = wrongs(fact, answer, hash(prompt));
          } catch {
            continue;
          }
          if (push(level, prompt, answer, wrong, fact.expl || "")) {
            usedLevels[LEVELS.indexOf(level)]++;
            break;
          }
        }
      }
    }
  }
  return rows;
}

// Zkratka pro fakt: [zadání|zadání2, odpověď, { pool, wrongs, level, expl }]
function f(prompts, answer, extra = {}) {
  return {
    prompts: Array.isArray(prompts) ? prompts : [prompts],
    answer,
    pool: extra.pool,
    wrongs: extra.wrongs,
    level: extra.level || 3,
    expl: extra.expl,
  };
}

// Dávkově: každý řádek tabulky [klíč, odpověď] → fakt se dvěma formulacemi
function fromTable(rows, { prompts, pool, expl, level, variants = 2 }) {
  return rows.map((row, i) => ({
    prompts: prompts(row, i).slice(0, variants),
    answer: row[1],
    pool,
    level: typeof level === "function" ? level(row, i) : level || 1 + (i % 5),
    expl: expl ? expl(row, i) : `${row[0]} – ${row[1]}`,
  }));
}

module.exports = { compose, f, fromTable, shuffle, rotate, hash, LEVELS, norm };
