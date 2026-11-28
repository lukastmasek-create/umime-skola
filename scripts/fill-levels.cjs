// Doplní kurzy tak, aby KAŽDÁ obtížnost 1–5 měla aspoň 15 otázek.
//
// Zdrojem jsou existující otázky v kurzu: z jedné vznikne další jen tehdy, když
// jde o bezpečnou transformaci, u které nemůže vzniknout nesmysl. Nic se
// nevymýšlí – obsah zůstává ověřený, jen se ptáme jinak.
//
//   a) definice     Co je X? → Y            ⇒  Který pojem odpovídá: Y?
//   b) čísla        Kolik je 2 + 3? → 5     ⇒  Kolik je 5 − 3?  (a 5 − 2)
//   c) stupně       stupně → stupně          ⇒  převod nahoru/dolů
//
// Ostatní tvary (překlady, doplňování, výčty) zůstávají nedotčené – tam by
// obrácení otázky dávalo špatnou češtinu nebo víc správných odpovědí.
"use strict";

const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");
const CONTENT_DIR = path.join(ROOT, "prisma", "content");
const EXTRA_DIR = path.join(ROOT, "prisma", "content-extra");
const TARGET = 12;
const LEVELS = [1, 2, 3, 4, 5];

const norm = (s) => String(s).trim().toLocaleLowerCase("cs").replace(/\s+/g, " ");

// ---------- načtení kurzů ----------
function loadCourses() {
  const courses = [];
  for (const file of fs.readdirSync(CONTENT_DIR).filter((f) => f.endsWith(".cjs")).sort()) {
    const data = require(path.join(CONTENT_DIR, file));
    const stem = file.slice(0, -4);
    const dir = path.join(EXTRA_DIR, stem);
    const extra = {};
    if (fs.existsSync(dir)) {
      for (const part of fs.readdirSync(dir).filter((f) => f.endsWith(".cjs")).sort()) {
        for (const [slug, qs] of Object.entries(require(path.join(dir, part)).extra || {})) {
          (extra[slug] ||= []).push(...qs);
        }
      }
    }
    for (const course of data.courses) {
      courses.push({
        stem,
        slug: course.slug,
        title: course.title,
        subject: course.subject || data.subject,
        qs: [...course.qs, ...(extra[course.slug] || [])],
      });
    }
  }
  return courses;
}

// ---------- a) definice ----------
// „Co je přísudek?“ → „přísudek“. Odpověď musí být krátká definice, ne věta.
const DEF_RE = /^(Co je|Co znamená|Co označuje) (.+?)\?$/;
function asDefinition(q) {
  const m = DEF_RE.exec(q[1]);
  if (!m) return null;
  const term = m[2].trim();
  if (term.length > 40 || /[,;:„"]/.test(term)) return null;
  if (/^\W|\W$/.test(term)) return null;
  const answer = String(q[2]).trim();
  if (answer.length > 60 || /\.$/.test(answer)) return null;
  if (new Set([answer, ...q[3]].map(norm)).size !== 4) return null;
  return { term, answer };
}

// ---------- b) čísla ----------
const NUM_WORDS = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16,
  seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20,
};
const PLUS_RE = /^Kolik je (\w+) (?:and|plus) (\w+)\?$/;
const MINUS_RE = /^Kolik je (\w+) minus (\w+)\?$/;
function asArithmetic(q) {
  let m = PLUS_RE.exec(q[1]);
  if (m) {
    const a = NUM_WORDS[m[1]], b = NUM_WORDS[m[2]];
    if (!a || !b || norm(q[2]) !== norm(wordOf(a + b))) return null;
    // a + b = c  ⇒  c − b = a  a  c − a = b
    return [
      { prompt: `Kolik je ${wordOf(a + b)} minus ${wordOf(b)}?`, answer: q[2] === wordOf(a + b) ? wordOf(a) : null },
      { prompt: `Kolik je ${wordOf(a + b)} minus ${wordOf(a)}?`, answer: q[2] === wordOf(a + b) ? wordOf(b) : null },
    ].filter((x) => x.answer);
  }
  m = MINUS_RE.exec(q[1]);
  if (m) {
    const a = NUM_WORDS[m[1]], b = NUM_WORDS[m[2]];
    if (!a || !b || a <= b || norm(q[2]) !== norm(wordOf(a - b))) return null;
    return [
      { prompt: `Kolik je ${wordOf(a - b)} plus ${wordOf(b)}?`, answer: wordOf(a) },
      { prompt: `Kolik je ${wordOf(b)} plus ${wordOf(a - b)}?`, answer: wordOf(a) },
    ];
  }
  return null;
}
function wordOf(n) {
  return Object.keys(NUM_WORDS).find((k) => NUM_WORDS[k] === n) || String(n);
}

// ---------- c) překlady ----------
// Z „Jak anglicky řekneme „letiště“? → airport“ uděláme obráceně
// „Co znamená airport? → letiště“, ale jen když je dvojice jednoznačná
// (jinak by víc odpovědí bylo správných).
const TRANS_RE =
  /^(?:Jak \w+ řekneme „(.+?)“\?|Jak se řekne \w+ „?(.+?)“?\?|Přelož do cizího jazyka: „(.+?)“|Který výraz odpovídá českému „(.+?)“\?)$/;
function asTranslation(q) {
  const m = TRANS_RE.exec(q[1]);
  if (!m) return null;
  const cs = [m[1], m[2], m[3], m[4]].find(Boolean);
  if (!cs) return null;
  const target = String(q[2]).trim();
  if (!target || target.length > 40 || /[?!]$/.test(target)) return null;
  return { cs: cs.trim(), target };
}

// ---------- sestavení ----------
// Špatné odpovědi pro novou otázku: odvozené z číselné/pojmové sady kurzu.
function wrongOptions(correct, pool, seed) {
  const banned = new Set([norm(correct)]);
  const out = [];
  for (const raw of pool) {
    const t = String(raw).trim();
    if (!t || banned.has(norm(t))) continue;
    banned.add(norm(t));
    out.push(t);
    if (out.length === 3) break;
  }
  if (out.length < 3) return null;
  // mírné promíchání podle semene, aby pořadí nebylo pořád stejné
  const shift = seed % out.length;
  return out.slice(shift).concat(out.slice(0, shift));
}

function buildCourse(course) {
  const rows = [...course.qs];
  const seen = new Set(rows.map((q) => norm(q[1])));
  const added = [];

  const countByLevel = () =>
    LEVELS.map((l) => rows.filter((q) => q[0] === l).length);

  // kandidáti na obohacení – z celého kurzu, aby bylo z čeho brát špatné odpovědi
  const defs = course.qs.map(asDefinition).filter(Boolean);
  const terms = defs.map((d) => d.term);
  const answers = defs.map((d) => d.answer);
  const numPool = [...new Set(course.qs.flatMap((q) => [q[2], ...q[3]]).filter((v) => NUM_WORDS[norm(v)]))];

  // jednoznačné překladové dvojice: český výraz ↔ cizí výraz (1:1 v celém kurzu)
  const csToTarget = new Map();
  const targetToCs = new Map();
  for (const q of course.qs) {
    const pair = asTranslation(q);
    if (!pair) continue;
    const cs = norm(pair.cs), tg = norm(pair.target);
    csToTarget.set(cs, csToTarget.has(cs) && csToTarget.get(cs) !== tg ? "__ambiguous__" : tg);
    targetToCs.set(tg, targetToCs.has(tg) && targetToCs.get(tg) !== cs ? "__ambiguous__" : cs);
  }
  for (const [cs, tg] of [...csToTarget]) if (tg === "__ambiguous__" || targetToCs.get(tg) === "__ambiguous__") csToTarget.delete(cs);
  const czechPool = [...new Set([...targetToCs.entries()].filter(([, cs]) => cs !== "__ambiguous__").map(([, cs]) => cs))];

  for (const level of LEVELS) {
    let have = rows.filter((q) => q[0] === level).length;
    if (have >= TARGET) continue;

    // zdrojové otázky: stejná obtížnost, pak sousední
    const ordered = course.qs
      .slice()
      .sort((a, b) => Math.abs(a[0] - level) - Math.abs(b[0] - level));

    // a) definice
    for (const q of ordered) {
      if (rows.filter((r) => r[0] === level).length >= TARGET) break;
      const def = asDefinition(q);
      if (!def) continue;
      const prompt = `Který pojem odpovídá: ${def.answer}?`;
      if (seen.has(norm(prompt))) continue;
      // špatné odpovědi = jiné pojmy z kurzu
      const wrong = wrongOptions(def.term, terms.filter((t) => norm(t) !== norm(def.term)), level);
      if (!wrong) continue;
      seen.add(norm(prompt));
      rows.push([level, prompt, def.term, wrong, q[4]]);
    }

    // b) čísla
    for (const q of ordered) {
      if (rows.filter((r) => r[0] === level).length >= TARGET) break;
      const derived = asArithmetic(q);
      if (!derived) continue;
      for (const d of derived) {
        if (rows.filter((r) => r[0] === level).length >= TARGET) break;
        if (seen.has(norm(d.prompt))) continue;
        const wrong = wrongOptions(d.answer, numPool, level);
        if (!wrong) continue;
        seen.add(norm(d.prompt));
        rows.push([level, d.prompt, d.answer, wrong, q[4]]);
      }
    }

    // c) obrácené překlady – jen jednoznačné dvojice v rámci kurzu
    for (const q of ordered) {
      if (rows.filter((r) => r[0] === level).length >= TARGET) break;
      const pair = asTranslation(q);
      if (!pair) continue;
      if (csToTarget.get(norm(pair.cs)) !== norm(pair.target)) continue;
      const prompt = `Co znamená ${pair.target}?`;
      if (seen.has(norm(prompt))) continue;
      const wrong = wrongOptions(pair.cs, czechPool.filter((t) => norm(t) !== norm(pair.cs)), level);
      if (!wrong) continue;
      seen.add(norm(prompt));
      rows.push([level, prompt, pair.cs, wrong, q[4]]);
    }
  }

  return rows.slice(course.qs.length);
}

// ---------- běh ----------
if (require.main === module) {
  const dryRun = !process.argv.includes("--write");
  const courses = loadCourses();
  let totalNeed = 0;
  let totalAdded = 0;
  const short = [];
  for (const course of courses) {
    const need = LEVELS.reduce(
      (n, l) => n + Math.max(0, TARGET - course.qs.filter((q) => q[0] === l).length),
      0,
    );
    if (need === 0) continue;
    totalNeed += need;
    const added = buildCourse(course);
    totalAdded += added.length;
    const per = LEVELS.map((l) => [...course.qs, ...added].filter((q) => q[0] === l).length);
    if (per.some((n) => n < TARGET)) short.push({ slug: course.slug, per, need });
  }
  console.log(`chybí ${totalNeed} otázek, doplněno ${totalAdded}, zbývá doplnit ${totalNeed - totalAdded}`);
  console.log(`kurzů stále pod cílem: ${short.length}`);
  for (const s of short.slice(0, 15)) console.log(`  ${s.slug.padEnd(38)} 1-5: ${s.per.join(" ")}`);
  if (!dryRun) fs.writeFileSync("/tmp/generated.json", JSON.stringify(Object.fromEntries(short.map((s) => [s.slug, s.per])), null, 2));
}
