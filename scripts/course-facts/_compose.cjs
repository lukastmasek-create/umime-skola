// Skládání bank z faktů: každý fakt má víc formulací, takže z ~12 faktů
// vznikne 20+ různých otázek. Výstupem jsou rovnou řádky pro generátor.
"use strict";
const norm = (s) => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();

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

function hash(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// fakt: [ [zadání1, zadání2…], odpověď, nabídka|špatné, obtížnost, vysvětlení ]
function normFact(fact) {
  const [prompts, answer, extra, level, expl] = fact;
  return {
    prompts: Array.isArray(prompts) ? prompts : [prompts],
    answer,
    extra: extra || [],
    level: level || 3,
    expl: expl || "",
  };
}

function wrongsFor(extra, answer, seed) {
  const banned = new Set([norm(answer)]);
  const out = [];
  for (const raw of extra) {
    const t = String(raw).trim();
    if (!t || banned.has(norm(t))) continue;
    banned.add(norm(t));
    out.push(t);
  }
  if (out.length < 3) throw new Error(`Malá nabídka pro „${answer}“ (${out.length})`);
  return shuffle(out, seed).slice(0, 3);
}

/**
 * Poskládá 20 otázek: 4 na každou obtížnost, zadání se nesmí opakovat.
 * @param {Array} facts  pole faktů ve formátu výše
 * @param {Object} opts  { seed, target }
 */
function compose(facts, opts = {}) {
  const target = opts.target || 20;
  const banned = new Set((opts.avoid || []).map(norm));
  const seed = opts.seed || 1;
  const items = facts.map(normFact);
  const ordered = shuffle(items, seed);
  const rows = [];
  const used = new Set();
  const answerCount = new Map();
  const MAX_PER_ANSWER = 2;

  const tryAdd = (level, item, prompt) => {
    const p = String(prompt).trim();
    // varianty: stejné zadání jinými slovy (obejde kolizi se stávajícími otázkami)
    const variants = [p];
    if (/^Co je (.+)\?$/.test(p)) {
      const x = p.match(/^Co je (.+)\?$/)[1];
      variants.push(`Co znamená pojem ${x}?`, `Jak bys popsal ${x}?`, `Co označuje výraz ${x}?`, `Které tvrzení platí pro ${x}?`);
    }
    if (/^Který pojem znamená „(.+)“\?$/.test(p)) {
      const d = p.match(/^Který pojem znamená „(.+)“\?$/)[1];
      variants.push(`Jak se nazývá: ${d}?`, `Který výraz odpovídá popisu „${d}“?`, `Který pojem popisuje: ${d}?`);
    }
    if (!p) return false;
    // vyber první variantu zadání, která nekoliduje se stávajícími otázkami
    const text = variants.find((v) => !used.has(norm(v)) && !banned.has(norm(v)));
    if (!text) return false;
    let wrong;
    try {
      wrong = wrongsFor(item.extra, item.answer, hash(text) + level);
    } catch {
      return false;
    }
    const opts4 = [item.answer, ...wrong];
    if (new Set(opts4.map(norm)).size !== 4) return false;
    // stejný fakt (zadání + odpověď) se nesmí objevit víckrát než dvakrát
    const factKey = norm(text) + "|" + norm(item.answer);
    if ((answerCount.get(factKey) || 0) >= MAX_PER_ANSWER) return false;
    answerCount.set(factKey, (answerCount.get(factKey) || 0) + 1);
    used.add(norm(text));
    // do banky se ukládají i nevyužité formulace, aby šla každá otázka
    // dohledat (kontroluje nezávislý verifikátor)
    const alternates = variants.filter((v) => norm(v) !== norm(text) && !banned.has(norm(v)));
    const variants6 = alternates.length ? alternates.map((v) => [v, item.answer, wrong]) : undefined;
    rows.push([text, item.answer, wrong, level, item.expl, variants6]);
    return true;
  };

  const perLevel = Math.max(1, Math.round(target / 5));
  for (const level of [1, 2, 3, 4, 5]) {
    let made = 0;
    const candidates = ordered.slice().sort((a, b) => Math.abs(a.level - level) - Math.abs(b.level - level));
    for (const item of candidates) {
      if (made >= perLevel) break;
      for (const prompt of item.prompts) {
        if (made >= perLevel) break;
        if (tryAdd(level, item, prompt)) made++;
      }
    }
  }
  // doplnění do cíle: nejdřív chybějící obtížnosti, pak už jakákoli
  if (rows.length < target) {
    for (let round = 0; round < 2 && rows.length < target; round++) {
      for (const item of ordered) {
        if (rows.length >= target) break;
        for (const prompt of item.prompts) {
          if (rows.length >= target) break;
          const counts = [1, 2, 3, 4, 5].map((l) => rows.filter((r) => r[3] === l).length);
          const level = round === 0 ? [1, 2, 3, 4, 5][counts.indexOf(Math.min(...counts))] : item.level;
          tryAdd(level, item, prompt);
        }
      }
    }
  }
  // poslední záchrana: i za cenu nevyvážených obtížností
  if (rows.length < target) {
    for (const item of ordered) {
      if (rows.length >= target) break;
      for (const prompt of item.prompts) {
        if (rows.length >= target) break;
        tryAdd(3, item, prompt);
      }
    }
  }
  return rows;
}

// tabulka [klíč, odpověď] → fakta se dvěma formulacemi
function pairs(rows, prompts, extra, level) {
  return rows.map((r, i) => {
    const list = typeof prompts === "function" ? prompts(r, i) : prompts;
    return [list, r[1], typeof extra === "function" ? extra(r, i) : extra, typeof level === "function" ? level(r, i) : level || 1 + (i % 5), `${r[0]} – ${r[1]}`];
  });
}

module.exports = { compose, pairs, shuffle, rotate, hash, norm };
