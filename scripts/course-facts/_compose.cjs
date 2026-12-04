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
  const [prompts, answer, extra, level, expl, extraOpts] = fact;
  // šestý prvek nese volby pro skladatel (např. repeat), pátý je vysvětlení
  return {
    prompts: Array.isArray(prompts) ? prompts : [prompts],
    answer,
    extra: extra || [],
    level: level || 3,
    expl: expl || "",
    repeat: extraOpts && extraOpts.repeat,
    perAnswer: extraOpts && extraOpts.perAnswer,
  };
}

function dedupeItems(items) {
  const promptAnswer = new Map();
  const answerOwner = new Map();
  const termAnswer = new Map();
  const out = [];
  for (const item of items) {
    // zadání už bylo použité s jinou odpovědí → zahodit celý fakt
    if (item.prompts.some((p) => {
      const prev = promptAnswer.get(norm(p));
      return prev !== undefined && prev !== item.answer;
    })) continue;
    // při doplňování: stejný pojem se dvěma různými odpověďmi (např. rok i
    // popis téhož jevu) by vytvořil nejednoznačné otázky – druhý fakt zahodíme
    if (compose.targetOverride) {
      const terms = item.prompts
        .map((p) => { const m = String(p).match(/^Co (?:je|znamená)(?: pojem)? (.+)\?$/); return m ? norm(m[1]) : null; })
        .filter(Boolean);
      if (terms.some((t) => termAnswer.has(t) && termAnswer.get(t) !== norm(item.answer))) continue;
      for (const t of terms) if (!termAnswer.has(t)) termAnswer.set(t, norm(item.answer));
    }
    // odpověď už jednou jako popis má jiný pojem → zahodit (nejednoznačné);
    // pravopisná cvičení mají stejnou odpověď (písmeno) u různých slov, tam
    // se pravidlo neuplatní – každé zadání míří na jiné slovo
    // vyjímka: krátké cvičné otázky (pravopis, počet slabik, hodnoty), kde se
    // stejná odpověď objevuje u různých zadání a není to na škodu
    const kratka = item.prompts.every((p) => norm(p).split(/\s+/).length < 12 && /p[sí]smeno|dopl|kolik slabik|kolik stup|na kolik/i.test(p));
    if (!kratka) {
      const owner = answerOwner.get(norm(item.answer));
      if (owner !== undefined && norm(owner) !== norm(item.prompts[0])) continue;
      answerOwner.set(norm(item.answer), item.prompts[0]);
    }
    for (const p of item.prompts) promptAnswer.set(norm(p), item.answer);
    out.push(item);
  }
  return out;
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
  // `compose.targetOverride` (nastavuje generátor při doplňování na 30/obtížnost)
  // povolí víc otázek z téže banky; bez něj zůstává výstup beze změny (20).
  const topUp = !!compose.targetOverride;
  const target = opts.target || compose.targetOverride || 20;
  const banned = new Set((opts.avoid || []).map(norm));
  const seed = opts.seed || 1;
  const items = dedupeItems(facts.map(normFact));
  // jádro kurzu: prvních `priority` faktů se do výběru dostane vždycky,
  // zbytek se doplňuje podle potřeby (typicky pravopisná cvičení kurzů)
  const priorityCount = Math.min(items.length, opts.priority || 0);
  const core = shuffle(items.slice(0, priorityCount), seed);
  const rest = shuffle(items.slice(priorityCount), seed + 1);
  const ordered = core.concat(rest);
  const rows = [];
  const used = new Set();
  const answerCount = new Map();
  const MAX_PER_ANSWER = opts.maxPerAnswer || (topUp ? 12 : 2);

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
    // při doplňování víc formulací ze stejného faktu (jen když je cíl vyšší)
    if (topUp) {
      const fwd = p.match(/^Co (?:je|znamená)(?: pojem)? (.+)\?$/) || p.match(/^Co si představit pod pojmem (.+)\?$/) || p.match(/^Jak bys popsal (.+)\?$/);
      if (fwd) {
        const x = fwd[1];
        variants.push(`Vyber správný popis pojmu ${x}.`, `K čemu se vztahuje pojem ${x}?`, `Čeho se týká pojem ${x}?`, `Co vystihuje pojem ${x}?`, `Jaký je význam pojmu ${x}?`);
      }
      const rev = p.match(/^Který pojem (?:znamená|odpovídá popisu|popisuje) „?(.+?)“?\?$/) || p.match(/^Jak se nazývá(?: jev| pojem s významem)?:? ?„?(.+?)“?\?$/) || p.match(/^Které slovo označuje: (.+)\?$/);
      if (rev) {
        const d = rev[1];
        variants.push(`Jaký pojem se skrývá za popisem „${d}“?`, `Který výraz odpovídá: ${d}?`, `Co označuje popis „${d}“?`, `Jak se nazývá pojem s významem „${d}“?`, `Které slovo odpovídá popisu „${d}“?`);
      }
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
    // stejný fakt (zadání + odpověď) jen jednou; jiné formulace téhož faktu
    // jsou povolené, ale ne víc než dvakrát, aby se kurz neopakoval
    const factKey = norm(text) + "|" + norm(item.answer);
    const baseKey = norm(item.answer);
    const factLimit = item.repeat || MAX_PER_ANSWER;
    const answerLimit = item.perAnswer || factLimit;
    if ((answerCount.get(factKey) || 0) >= 1) return false;
    if ((answerCount.get(baseKey) || 0) >= answerLimit) return false;
    answerCount.set(factKey, (answerCount.get(factKey) || 0) + 1);
    answerCount.set(baseKey, (answerCount.get(baseKey) || 0) + 1);
    used.add(norm(text));
    // do banky se ukládají i nevyužité formulace, aby šla každá otázka
    // dohledat (kontroluje nezávislý verifikátor)
    const alternates = variants.filter((v) => norm(v) !== norm(text) && !banned.has(norm(v)));
    const variants6 = alternates.length ? alternates.map((v) => [v, item.answer, wrong]) : undefined;
    rows.push([text, item.answer, wrong, level, item.expl, variants6]);
    return true;
  };

  const perLevel = Math.max(1, Math.round(target / 5));
  const coreSet = new Set(core);
  for (const level of [1, 2, 3, 4, 5]) {
    let made = 0;
    // 1) jádro kurzu:max 2 otázky na obtížnost, aby zůstalo místo i na zbytek
    let coreMade = 0;
    for (const item of core.slice().sort((a, b) => Math.abs(a.level - level) - Math.abs(b.level - level))) {
      if (made >= perLevel || coreMade >= 2) break;
      for (const prompt of item.prompts) {
        if (made >= perLevel || coreMade >= 2) break;
        if (tryAdd(level, item, prompt)) { made++; coreMade++; }
      }
    }
    // 2) zbytek banky podle nejbližší obtížnosti
    const candidates = ordered.filter((i) => !coreSet.has(i)).sort((a, b) => Math.abs(a.level - level) - Math.abs(b.level - level));
    for (const item of candidates) {
      if (made >= perLevel) break;
      for (const prompt of item.prompts) {
        if (made >= perLevel) break;
        if (tryAdd(level, item, prompt)) made++;
      }
    }
    // 3) když ještě chybí, doplní jádro i nad limit
    for (const item of core) {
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
  // předposlední záchrana: povolit opakování odpovědí (jiné zadání, stejné téma)
  if (rows.length < target) {
    for (const item of ordered) {
      if (rows.length >= target) break;
      for (const prompt of item.prompts) {
        if (rows.length >= target) break;
        const p2 = String(prompt).trim();
        if (!p2 || used.has(norm(p2))) continue;
        let wrong;
        try {
          wrong = wrongsFor(item.extra, item.answer, hash(p2) + 7);
        } catch {
          continue;
        }
        const opts4 = [item.answer, ...wrong];
        if (new Set(opts4.map(norm)).size !== 4) continue;
        const counts = [1, 2, 3, 4, 5].map((l) => rows.filter((r) => r[3] === l).length);
        used.add(norm(p2));
        rows.push([p2, item.answer, wrong, [1, 2, 3, 4, 5][counts.indexOf(Math.min(...counts))], item.expl]);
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

/**
 * Kontrola banky: stejné zadání nesmí mít dvě různé správné odpovědi.
 * Vrací seznam problémů (kvůli čitelným chybám při psaní bank).
 */
function lint(facts) {
  const items = facts.map(normFact);
  const byPrompt = new Map();
  const problems = [];
  for (const item of items) {
    for (const prompt of item.prompts) {
      const key = norm(prompt);
      const prev = byPrompt.get(key);
      if (prev !== undefined && prev !== item.answer) {
        problems.push(`„${prompt}“ má dvě odpovědi: ${prev} × ${item.answer}`);
      }
      byPrompt.set(key, item.answer);
    }
    // špatné možnosti nesmí obsahovat správnou odpověď ani se opakovat
    const pool = (item.extra || []).map((x) => String(x).trim());
    if (new Set(pool.map(norm)).size !== pool.length) {
      problems.push(`„${item.prompts[0]}“: nabídka obsahuje duplicity`);
    }
    if (pool.some((x) => norm(x) === norm(item.answer))) {
      problems.push(`„${item.prompts[0]}“: správná odpověď je i v nabídce`);
    }
  }
  return problems;
}

module.exports = { compose, pairs, shuffle, rotate, hash, norm, lint };
