// Pomocné funkce pro skládání znalostních bank z přehledných tabulek.
// Soubor začíná podtržítkem, takže ho generátor nenačítá jako banku kurzů.
"use strict";

const norm = (s) =>
  String(s)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();

function shuffleSeeded(values, seed) {
  const out = values.slice();
  let state = (seed * 2654435761) >>> 0;
  for (let i = out.length - 1; i > 0; i--) {
    state = (state * 1664525 + 1013904223) >>> 0;
    const j = state % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// tři špatné odpovědi z nabídky, vždy různé od správné i mezi sebou
function distractors(pool, correct, seed, count = 3) {
  const banned = new Set([norm(correct)]);
  const values = [];
  for (const raw of pool) {
    const text = String(raw).trim();
    if (!text || banned.has(norm(text))) continue;
    banned.add(norm(text));
    values.push(text);
  }
  if (values.length < count) {
    throw new Error(`Nabídka je krátká pro „${correct}“ (${values.length}).`);
  }
  return shuffleSeeded(values, seed).slice(0, count);
}

/**
 * Z tabulky řádků udělá banku otázek.
 * rows  – pole řádků, každý řádek je pole hodnot
 * spec  – { prompt, correct, wrongs?, pool?, level?, explanation }
 *         level(row, i): číslo 1–5; když chybí, střídají se obtížnosti 1–5
 */
function table(rows, spec) {
  const bank = [];
  const pool = typeof spec.pool === "function" ? spec.pool() : spec.pool;
  rows.forEach((row, i) => {
    const answer = spec.correct(row, i);
    const wrongs = spec.wrongs
      ? spec.wrongs(row, i)
      : distractors(pool, answer, i * 37 + 11);
    const level = spec.level ? spec.level(row, i) : 1 + (i % 5);
    bank.push([
      spec.prompt(row, i),
      answer,
      wrongs,
      level,
      spec.explanation ? spec.explanation(row, i) : `${answer}`,
    ]);
  });
  return bank;
}

// otázka „Které je hlavní město státu X?“ + opačná „Hlavním městem kterého státu je Y?“
function capitals(list, opts = {}) {
  const forward = table(list, {
    prompt: (r) => `Které je hlavní město státu ${r[0]}?`,
    correct: (r) => r[1],
    pool: list.map((r) => r[1]),
    explanation: (r) => `Hlavním městem státu ${r[0]} je ${r[1]}.`,
  });
  const backward = table(list, {
    prompt: (r) => `Hlavním městem kterého státu je ${r[1]}?`,
    correct: (r) => r[0],
    pool: list.map((r) => r[0]),
    explanation: (r) => `${r[1]} je hlavní město státu ${r[0]}.`,
  });
  return opts.reverse === false ? forward : forward.concat(backward);
}

// otázka „Ve kterém státě leží X?“ (pro města, pohoří, řeky…)
function whereIs(list, prompt, explanation) {
  return table(list, {
    prompt: (r) => prompt(r),
    correct: (r) => r[1],
    pool: list.map((r) => r[1]),
    explanation: (r) => explanation(r),
  });
}

// kontrola, že banka neobsahuje stejné zadání dvakrát (pomáhá při psaní)
function assertUnique(bank, label) {
  const seen = new Set();
  for (const row of bank) {
    const key = norm(row[0]);
    if (seen.has(key)) throw new Error(`${label}: duplicitní zadání „${row[0]}“`);
    seen.add(key);
    if (!Array.isArray(row[2]) || row[2].length !== 3) throw new Error(`${label}: „${row[0]}“ nemá tři špatné odpovědi`);
    if (new Set([row[1], ...row[2]].map(norm)).size !== 4) throw new Error(`${label}: „${row[0]}“ nemá čtyři různé odpovědi`);
  }
  return bank;
}

module.exports = { norm, shuffleSeeded, distractors, table, capitals, whereIs, assertUnique };

// otázka „Který z těchto států leží v <regionu>?“ – správná je jedna země
// regionu, špatné tři země odjinud. Šablony se střídají, aby se zadání neopakovala.
function pick(prompts, correct, pool, seed) {
  return prompts.map((prompt, i) => [prompt, correct, distractors(pool, correct, seed + i * 13), 1 + ((seed + i) % 5), `${correct}`]);
}

module.exports.pick = pick;
