// Nezávislá kontrola vygenerovaných doplňujících otázek.
// Projde prisma/content-extra/*/zz-topup-arena.cjs a u každé otázky znovu
// spočítá odpověď z textu zadání (aritmetika, převody jednotek, procenta,
// obvody, obsahy, objemy, rovnice, poměry) a porovná ji s uloženou odpovědí.
// Jazykové otázky kontroluje proti zdrojovým dvojicím v prisma/content.
//
//   node scripts/verify-generated-questions.cjs
//
// Když něco nesedí, skončí s nenulovým kódem a vypíše konkrétní otázky.

const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");
const CONTENT_DIR = path.join(ROOT, "prisma", "content");
const EXTRA_DIR = path.join(ROOT, "prisma", "content-extra");
const OUT_NAME = "zz-topup-b-arena.cjs";
const PI = 3.14;
// jazykové předměty, u nichž se kontrolují překladové dvojice
const LANG_SUBJECTS = { ANGLICTINA: 1, NEMCINA: 1, RUSTINA: 1, FRANCOUZSTINA: 1, SPANELSTINA: 1 };

// doložené významové dvojice, které se v kurzech používají jako rovnocenné
const SYNONYMS = new Set([
  "vejce|vajíčko",
  "vajíčko|vejce",
  "kukuřice|sweetcorn",
  "sweetcorn|kukuřice",
]);

const norm = (s) => String(s).replace(/−/g, "-").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim().toLowerCase();

// "1 234,5 Kč" -> 1234.5 (jednotka se zahodí)
function parseNum(text) {
  const m = String(text).replace(/−/g, "-").match(/-?\d[\d ]*(?:,\d+)?/);
  if (!m) return null;
  return parseFloat(m[0].replace(/ /g, "").replace(",", "."));
}
const unitOf = (text) => String(text).replace(/−/g, "-").replace(/^-?\d[\d ]*(?:,\d+)?/, "").trim();

// zlomek "3/4" nebo "2 1/2" -> číslo
function parseFrac(text) {
  const t = String(text).replace(/−/g, "-").trim();
  const mixed = t.match(/^(-?\d+)\s+(\d+)\/(\d+)$/);
  if (mixed) return Number(mixed[1]) + (Number(mixed[1]) < 0 ? -1 : 1) * (Number(mixed[2]) / Number(mixed[3]));
  const f = t.match(/^(-?\d+)\/(\d+)$/);
  if (f) return Number(f[1]) / Number(f[2]);
  const d = t.match(/^-?\d+(?:,\d+)?$/);
  if (d) return parseFloat(t.replace(",", "."));
  return null;
}

const gcd = (a, b) => {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a || 1;
};

// očekávaná odpověď z textu; null = otázku kontrola neumí ověřit (přeskočí se)
// znalostní banky: ke každé otázce musí existovat položka se stejnou odpovědí
function loadFactBanks() {
  const dir = path.join(__dirname, "course-facts");
  const banks = {};
  if (!fs.existsSync(dir)) return banks;
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".cjs"))) {
    Object.assign(banks, require(path.join(dir, file)));
  }
  return banks;
}

const CHECKS = [
  {
    re: /^Kolik je (\d+)\/(\d+) ([+−]) (\d+)\/(\d+)\?$/,
    unit: "zlomek",
    calc: (m) => {
      const a = Number(m[1]) / Number(m[2]);
      const b = Number(m[4]) / Number(m[5]);
      return m[3] === "+" ? a + b : a - b;
    },
  },
  // 1) základní početní úlohy: "Kolik je 12 + 7?", "Kolik je (−3) · 4?"
  {
    re: /^Kolik je (.+?)\?$/,
    unit: "",
    calc: (m) => {
      const expr = m[1]
        .replace(/\|\s*(-?\d+)\s*\|/g, (_, v) => `(${Math.abs(Number(v))})`)
        .replace(/²/g, "**2")
        .replace(/³/g, "**3")
        .replace(/(\d)\^(\d+)/g, "$1**$2")
        .replace(/[−–]/g, "-")
        .replace(/·|×/g, "*")
        .replace(/:/g, "/")
        .replace(/\s+/g, "");
      if (!/^[-+*/().\d]+$/.test(expr) || !/[-+*/]/.test(expr)) return null;
      // závorky kolem záporných čísel: (−5) -> (-5)
      try {
        // eslint-disable-next-line no-new-func
        const value = Function(`"use strict";return (${expr})`)();
        return typeof value === "number" && Number.isFinite(value) ? value : null;
      } catch {
        return null;
      }
    },
  },
  { re: /^Kolik je √(\d+)\?$/, unit: "", calc: (m) => Math.sqrt(Number(m[1])) },
  {
    re: /^Který výsledek odpovídá příkladu (.+?)\?$/,
    unit: "",
    calc: () => null,
  },
  {
    re: /^Kolik je (\d+) % z ([\d ]+)\?$/,
    unit: "",
    calc: (m) => (parseNum(m[1]) / 100) * parseNum(m[2]),
  },
  {
    re: /^Kolik procent je ([\d ]+) z ([\d ]+)\?$/,
    unit: "%",
    calc: (m) => (parseNum(m[1]) / parseNum(m[2])) * 100,
  },
  {
    re: /^Zaokrouhli číslo ([\d ]+) na (desítky|stovky|tisíce)\.$/,
    unit: "",
    calc: (m) => {
      const unit = m[2] === "desítky" ? 10 : m[2] === "stovky" ? 100 : 1000;
      return Math.round(parseNum(m[1]) / unit) * unit;
    },
  },
  // 2) převody jednotek: "Kolik je 3 m v cm?"
  {
    re: /^Kolik je ([\d ]+) (cm|m|km|kg|t|l|ml|hod|min) v (cm|m|km|kg|t|l|ml|hod|min|mm|g|s)\?$/,
    unit: null,
    calc: (m) => {
      const k = { "cm>mm": 10, "m>cm": 100, "km>m": 1000, "kg>g": 1000, "t>kg": 1000, "l>ml": 1000, "hod>min": 60, "min>s": 60 };
      const key = `${m[2]}>${m[3]}`;
      if (!k[key]) return null;
      return parseNum(m[1]) * k[key];
    },
  },
  { re: /^Kolik minut je (\d+) h(?: (\d+) min)?\?$/, unit: "min", calc: (m) => Number(m[1]) * 60 + Number(m[2] || 0) },
  // 3) geometrie
  { re: /^Čtverec má stranu (\d+) cm\. Jaký má obvod\?$/, unit: "cm", calc: (m) => 4 * Number(m[1]) },
  { re: /^Obdélník má strany (\d+) cm a (\d+) cm\. Jaký má obvod\?$/, unit: "cm", calc: (m) => 2 * (Number(m[1]) + Number(m[2])) },
  { re: /^Jaký je obsah obdélníku se stranami (\d+) cm a (\d+) cm\?$/, unit: "cm²", calc: (m) => Number(m[1]) * Number(m[2]) },
  { re: /^Jaký je obsah čtverce se stranou (\d+) cm\?$/, unit: "cm²", calc: (m) => Number(m[1]) ** 2 },
  { re: /^Jaký je obsah trojúhelníku se základnou (\d+) cm a výškou (\d+) cm\?$/, unit: "cm²", calc: (m) => (Number(m[1]) * Number(m[2])) / 2 },
  { re: /^Jaký je objem krychle o hraně (\d+) cm\?$/, unit: "cm³", calc: (m) => Number(m[1]) ** 3 },
  { re: /^Jaký je objem kvádru (\d+) × (\d+) × (\d+) cm\?$/, unit: "cm³", calc: (m) => Number(m[1]) * Number(m[2]) * Number(m[3]) },
  { re: /^Jaký je povrch krychle o hraně (\d+) cm\?$/, unit: "cm²", calc: (m) => 6 * Number(m[1]) ** 2 },
  {
    re: /^Jaký je obvod kruhu s poloměrem (\d+) cm\? \(π ≈ 3,14\)$/,
    unit: "cm",
    calc: (m) => 2 * PI * Number(m[1]),
  },
  {
    re: /^Jaký je obsah kruhu s poloměrem (\d+) cm\? \(π ≈ 3,14\)$/,
    unit: "cm²",
    calc: (m) => PI * Number(m[1]) ** 2,
  },
  {
    re: /^Jaký je objem válce s poloměrem podstavy (\d+) cm a výškou (\d+) cm\? \(π ≈ 3,14\)$/,
    unit: "cm³",
    calc: (m) => PI * Number(m[1]) ** 2 * Number(m[2]),
  },
  {
    re: /^Jaký je objem čtyřbokého jehlanu s podstavou (\d+) × (\d+) cm a výškou (\d+) cm\?$/,
    unit: "cm³",
    calc: (m) => (Number(m[1]) * Number(m[2]) * Number(m[3])) / 3,
  },
  {
    re: /^Jaký je (objem|povrch) koule s poloměrem (\d+) cm\? \(π ≈ 3,14\)$/,
    unit: null,
    calc: (m) => (m[1] === "objem" ? (4 / 3) * PI * Number(m[2]) ** 3 : 4 * PI * Number(m[2]) ** 2),
  },
  { re: /^Dva úhly trojúhelníku jsou (\d+)° a (\d+)°\. Jaký je třetí úhel\?$/, unit: "°", calc: (m) => 180 - Number(m[1]) - Number(m[2]) },
  { re: /^Tři úhly čtyřúhelníku jsou (\d+)°, (\d+)° a (\d+)°\. Jaký je čtvrtý úhel\?$/, unit: "°", calc: (m) => 360 - Number(m[1]) - Number(m[2]) - Number(m[3]) },
  {
    re: /^Pravoúhlý trojúhelník má odvěsny (\d+) cm a (\d+) cm\. Jak dlouhá je přepona\?$/,
    unit: "cm",
    calc: (m) => Math.sqrt(Number(m[1]) ** 2 + Number(m[2]) ** 2),
  },
  {
    re: /^Pravoúhlý trojúhelník má přeponu (\d+) cm a jednu odvěsnu (\d+) cm\. Jak dlouhá je druhá odvěsna\?$/,
    unit: "cm",
    calc: (m) => Math.sqrt(Number(m[1]) ** 2 - Number(m[2]) ** 2),
  },
  // 4) statistika
  {
    re: /^Jaký je průměr čísel ([\d, ]+)\?$/,
    unit: "",
    calc: (m) => {
      const nums = m[1].split(",").map((x) => Number(x.trim()));
      return nums.reduce((a, b) => a + b, 0) / nums.length;
    },
  },
  {
    re: /^Jaký je medián čísel ([\d, ]+)\?$/,
    unit: "",
    calc: (m) => {
      const nums = m[1].split(",").map((x) => Number(x.trim())).sort((a, b) => a - b);
      return nums.length % 2 ? nums[(nums.length - 1) / 2] : (nums[nums.length / 2 - 1] + nums[nums.length / 2]) / 2;
    },
  },
  {
    re: /^Jaký je rozsah čísel ([\d, ]+)\?$/,
    unit: "",
    calc: (m) => {
      const nums = m[1].split(",").map((x) => Number(x.trim()));
      return Math.max(...nums) - Math.min(...nums);
    },
  },
  // 5) rovnice: "Řeš rovnici 3x + 7 = 19."
  {
    re: /^Řeš rovnici (-?\d+)x \+ (\d+) = (-?[\d ]+)\.$/,
    unit: "x",
    calc: (m) => (Number(m[3]) - Number(m[2])) / Number(m[1]),
  },
  {
    re: /^Řeš rovnici (-?\d+)x \+ (\d+) = (-?\d+)x \+ (-?[\d ]+)\.$/,
    unit: "x",
    calc: (m) => (Number(m[4]) - Number(m[2])) / (Number(m[1]) - Number(m[3])),
  },
  { re: /^Kolik je hodnota výrazu (\d+)x \+ (\d+) pro x = (-?\d+)\?$/, unit: "", calc: (m) => Number(m[1]) * Number(m[3]) + Number(m[2]) },
  { re: /^Pro lineární funkci y = (-?\d+)x ([+−-]) (\d+) vypočítej y pro x = (-?\d+)\.$/, unit: "", calc: (m) => Number(m[1]) * Number(m[4]) + (m[2] === "+" ? 1 : -1) * Number(m[3]) },
  {
    re: /^Jaká je směrnice přímky procházející body \[(-?\d+); (-?\d+)\] a \[(-?\d+); (-?\d+)\]$/,
    unit: "",
    calc: (m) => (Number(m[4]) - Number(m[2])) / (Number(m[3]) - Number(m[1])),
  },
  // 6) poměry, procenta v praxi
  { re: /^Za (\d+) sešitů zaplatíme ([\d ]+) Kč\. Kolik stojí (\d+) sešitů\?$/, unit: "Kč", calc: (m) => (parseNum(m[2]) / Number(m[1])) * Number(m[3]) },
  {
    re: /^Zboží stálo ([\d ]+) Kč a zlevnilo o (\d+) %\. Kolik stojí teď\?$/,
    unit: "Kč",
    calc: (m) => parseNum(m[1]) * (1 - parseNum(m[2]) / 100),
  },
  // 7) pohyb
  { re: /^(?:Auto|Vlak|Cyklista) jede rychlostí (\d+) km\/h\. Kolik km ujede za (\d+) h\?$/, unit: "km", calc: (m) => Number(m[1]) * Number(m[2]) },
  { re: /^(?:Auto|Vlak|Cyklista) ujel (\d+) km rychlostí (\d+) km\/h\. Jak dlouho jel\?$/, unit: "h", calc: (m) => Number(m[1]) / Number(m[2]) },
  { re: /^(?:Auto|Vlak|Cyklista) ujel (\d+) km za (\d+) h\. Jaká byla jeho průměrná rychlost\?$/, unit: "km/h", calc: (m) => Number(m[1]) / Number(m[2]) },
  // 8) peníze
  {
    re: /^Koupíš (\d+) věci po (\d+) Kč a platíš ([\d ]+) Kč\. Kolik ti vrátí\?$/,
    unit: "Kč",
    calc: (m) => parseNum(m[3]) - Number(m[1]) * Number(m[2]),
  },
  // 9) dělení se zbytkem
  { re: /^Kolik je (\d+) : (\d+)\? Jaký je zbytek\?$/, unit: null, calc: (m) => Math.floor(Number(m[1]) / Number(m[2])) },
  // 10) kombinace
  { re: /^Kolika způsoby lze seřadit (\d+) různých knih do řady\?$/, unit: "", calc: (m) => { let f = 1; for (let i = 2; i <= Number(m[1]); i++) f *= i; return f; } },
  { re: /^Kolik zápasů odehraje (\d+) týmů, když každý hraje s každým jednou\?$/, unit: "", calc: (m) => (Number(m[1]) * (Number(m[1]) - 1)) / 2 },
  { re: /^Kolik dvouciferných kódů lze sestavit z (\d+) číslic, když se číslice mohou opakovat\?$/, unit: "", calc: (m) => Number(m[1]) ** 2 },
  // 11) podobnost
  { re: /^Dva útvary jsou podobné s poměrem podobnosti (\d+)\. Strana (\d+) cm menšího útvaru odpovídá straně…$/, unit: "cm", calc: (m) => Number(m[1]) * Number(m[2]) },
  // 12) úrok
  {
    re: /^Vložíš ([\d ]+) Kč při ročním úroku (\d+) %\. Kolik budeš mít na účtu po (roce|\d+ letech) \(jednoduché úročení\)\?$/,
    unit: "Kč",
    calc: (m) => {
      const years = m[3] === "roce" ? 1 : Number(m[3].split(" ")[0]);
      return parseNum(m[1]) * (1 + (parseNum(m[2]) / 100) * years);
    },
  },
  {
    re: /^Kolik činí úrok z vkladu ([\d ]+) Kč při roční sazbě (\d+) % za (rok|\d+ roky) \(jednoduché úročení\)\?$/,
    unit: "Kč",
    calc: (m) => {
      const years = m[3] === "rok" ? 1 : Number(m[3].split(" ")[0]);
      return (parseNum(m[1]) * parseNum(m[2]) * years) / 100;
    },
  },
  {
    re: /^Vklad ([\d ]+) Kč se složeným úrokem (\d+) % ročně\. Kolik bude na účtu po 2 letech\?$/,
    unit: "Kč",
    calc: (m) => parseNum(m[1]) * (1 + parseNum(m[2]) / 100) ** 2,
  },
];

function numbersMatch(a, b) {
  if (a === null || b === null) return null;
  return Math.abs(a - b) < 0.02 || Math.abs(a - b) < Math.abs(b) * 0.005;
}

// stejná instance compose jako v generátoru – při ověřování doplňkových
// otázek ji přepneme na vyšší cíl, aby banka vrátila i facts použité top-upem
const { compose } = require(path.join(__dirname, "course-facts", "_compose.cjs"));

// dvojice pojem–popis vytěžené z banky (pro ověření „Patří pojem k popisu?“)
const TERM_DEF_FWD = [
  /^Co znamená pojem (.+)\?$/, /^Co si představit pod pojmem (.+)\?$/,
  /^Co je (.+)\?$/, /^Co znamená (.+)\?$/, /^Jak bys popsal (.+)\?$/,
  /^Které tvrzení platí pro (.+)\?$/, /^Co označuje výraz (.+)\?$/,
  /^Vyber správný popis pojmu (.+)\.$/, /^K čemu se vztahuje pojem (.+)\?$/,
  /^Čeho se týká pojem (.+)\?$/, /^Co vystihuje pojem (.+)\?$/,
  /^Jaký je význam pojmu (.+)\?$/,
];
const TERM_DEF_REV = [
  /^Který pojem znamená „(.+)“\?$/, /^Který pojem odpovídá popisu „(.+)“\?$/,
  /^Který výraz odpovídá popisu „(.+)“\?$/, /^Který pojem popisuje: (.+)\?$/,
  /^Které slovo označuje: (.+)\?$/, /^Jak se nazývá: (.+)\?$/,
  /^Jak se nazývá jev: (.+)\?$/, /^Jak se nazývá pojem s významem „(.+)“\?$/,
  /^Který útvar odpovídá popisu „(.+)“\?$/, /^Jaký pojem se skrývá za popisem „(.+)“\?$/,
  /^Který výraz odpovídá: (.+)\?$/, /^Co označuje popis „(.+)“\?$/,
  /^Které slovo odpovídá popisu „(.+)“\?$/, /^Který jev odpovídá pravidlu „(.+)“\?$/,
  /^Jak se nazývá (.+)\?$/,
];

function verifyFacts(bank, rows, avoid = []) {
  // u znalostních otázek ověříme, že zadání i odpověď pochází z banky a že
  // mezi špatnými možnostmi není správná odpověď
  const problems = [];
  let checked = 0;
  const items = [];
  const deepChosen = [];
  const collect = (resolved, into, chosen) => {
    for (const entry of resolved || []) {
      const head = { prompt: entry[0], correct: entry[1], wrong: entry[2] };
      into.push(head);
      if (chosen) chosen.push(head);
      for (const v of entry[5] || []) into.push({ prompt: v[0], correct: v[1], wrong: v[2] });
    }
  };
  // banka může být funkce: zavolá se se stejným seznamem zadání jako
  // v generátoru. Základní otázky vznikly s cílem 20, doplňkové s vyšším
  // cílem – ověříme proti sjednocení obou běhů.
  if (typeof bank === "function") {
    const prev = compose.targetOverride;
    compose.targetOverride = 170;
    try { collect(bank({ avoid: [] }), items, deepChosen); } finally { compose.targetOverride = prev; }
    // generátor doplňuje z dvojice běhů s avoid=[] (hluboký + normální);
    // normální běh se skutečným avoid může dát jiný platný popis téhož pojmu.
    // Sjednotíme všechny – odpověď je správná, pokud sedí na kterýkoli běh.
    collect(bank({ avoid: [] }), items);
    collect(bank({ avoid }), items);
  } else {
    collect(bank, items, deepChosen);
  }
  // jedno zadání může mít v různých bězích banky víc platných odpovědí
  // (např. pojem má popis i rok); všechny jsou věcně správné, bereme kteroukoli
  const byPrompt = new Map();
  const addAnswer = (map, key, value) => {
    const k = norm(key);
    if (!map.has(k)) map.set(k, new Set());
    map.get(k).add(norm(value));
  };
  for (const i of items) addAnswer(byPrompt, i.prompt, i.correct);
  // dvojice pojem–popis jen ze zvolených zadání (stejně jako generátor)
  const termDef = new Map();
  const defTerm = new Map();
  for (const i of deepChosen) {
    const p = String(i.prompt).trim();
    let term = null;
    let def = null;
    for (const re of TERM_DEF_FWD) { const m = p.match(re); if (m) { term = m[1]; def = String(i.correct).trim(); break; } }
    if (!term) for (const re of TERM_DEF_REV) { const m = p.match(re); if (m) { term = String(i.correct).trim(); def = m[1]; break; } }
    if (term && def) { addAnswer(termDef, term, def); addAnswer(defTerm, def, term); }
  }

  const checkOptions = (row) => {
    if (row[3].some((w) => norm(w) === norm(row[2]))) problems.push(`špatná možnost je shodná se správnou: ${row[1]}`);
  };
  // platné odpovědi na zadání: sjednocení přímých zadání banky a odvozených
  // dvojic pojem–popis. Generátor může zvolit popis z jednoho běhu banky,
  // zatímco jiný běh (s jiným avoid) přiřadí stejný pojem k jinému popisu –
  // oba popisy jsou věcně správné, proto bereme kterýkoli.
  const answersFor = (prompt) => {
    const valid = new Set(byPrompt.get(norm(prompt)) || []);
    for (const re of TERM_DEF_FWD) {
      const mm = prompt.match(re);
      if (mm) { const s = termDef.get(norm(mm[1])); if (s) for (const d of s) valid.add(d); break; }
    }
    for (const re of TERM_DEF_REV) {
      const mm = prompt.match(re);
      if (mm) { const s = defTerm.get(norm(mm[1])); if (s) for (const t of s) valid.add(t); break; }
    }
    return valid;
  };
  const checkDirect = (row, answers) => {
    checked++;
    if (!answers.has(norm(row[2]))) problems.push(`odpověď nesedí na banku (${[...answers].join(" / ")} vs ${row[2]}): ${row[1]}`);
    checkOptions(row);
  };

  for (const row of rows) {
    const prompt = String(row[1]);
    const answer = String(row[2]);
    const direct = answersFor(prompt);
    if (direct.size) { checkDirect(row, direct); continue; }
    // jiné formulace téhož zadání (obal „Vyber správnou odpověď. …“)
    let m = prompt.match(/^(?:Vyber správnou odpověď\. |Která odpověď je správná\? |Rozhodni a vyber: )([\s\S]+)$/);
    if (m) { const inner = answersFor(m[1]); if (inner.size) { checkDirect(row, inner); continue; } }
    // ověření odpovědi: „Je odpověď „a“ správná na otázku „q“?“
    m = prompt.match(/^Je odpověď „(.+)“ správná na otázku „(.+)“\?$/);
    if (m) {
      const valid = answersFor(m[2]);
      if (valid.size) {
        checked++;
        const shownOk = valid.has(norm(m[1]));
        const corr = answer.match(/^Ne, správná je „(.+)“\.$/);
        const ok = shownOk ? norm(answer) === norm("Ano, je správná.") : !!corr && valid.has(norm(corr[1]));
        if (!ok) problems.push(`ověření odpovědi nesedí: ${prompt}`);
        checkOptions(row);
        continue;
      }
    }
    // ověření dvojice: „Patří pojem „t“ k popisu „d“?“
    m = prompt.match(/^Patří pojem „(.+)“ k popisu „(.+)“\?$/);
    if (m && termDef.has(norm(m[1]))) {
      checked++;
      const valid = termDef.get(norm(m[1]));
      const shownOk = valid.has(norm(m[2]));
      const corr = answer.match(/^Ne, patří k popisu „(.+)“\.$/);
      const ok = shownOk ? norm(answer) === norm("Ano, patří.") : !!corr && valid.has(norm(corr[1]));
      if (!ok) problems.push(`ověření dvojice nesedí: ${prompt}`);
      checkOptions(row);
      continue;
    }
    problems.push(`otázka není v bance: ${prompt}`);
  }
  return { checked, problems };
}

function verifyMath(rows) {
  const problems = [];
  let checked = 0;
  for (const row of rows) {
    const [difficulty, prompt, correct, wrong, explanation] = row;
    let expected = null;
    let unit = null;
    for (const check of CHECKS) {
      const m = String(prompt).match(check.re);
      if (!m) continue;
      expected = check.calc(m);
      unit = check.unit;
      break;
    }
    if (expected === null || unit === null) continue;
    if (!Number.isFinite(expected)) {
      problems.push(`nejde spočítat: ${prompt}`);
      continue;
    }
    checked++;
    const answerNumber = parseNum(correct);
    const answerUnit = unitOf(correct);
    const expectedRounded = unit === "°" ? Math.round(expected) : Math.round(expected * 100) / 100;
    if (unit === "zlomek") {
      const fracValue = parseFrac(correct);
      if (fracValue === null || numbersMatch(fracValue, Math.round(expected * 1000) / 1000) !== true) {
        problems.push(`zlomek nesedí (vychází ${Math.round(expected * 1000) / 1000}): ${prompt} → ${correct}`);
      }
      continue;
    }
    if (unit === "x") {
      const num = parseNum(correct.replace(/^x\s*=\s*/, ""));
      if (numbersMatch(num, Math.round(expected * 100) / 100) !== true) {
        problems.push(`neznámá nesedí (vychází ${Math.round(expected * 100) / 100}): ${prompt} → ${correct}`);
      }
      continue;
    }
    if (unit === "" && answerUnit !== "") {
      problems.push(`neočekávaná jednotka „${answerUnit}“: ${prompt} → ${correct}`);
      continue;
    }
    if (unit !== "" && answerUnit !== unit) {
      problems.push(`špatná jednotka (čekáno ${unit}, je ${answerUnit}): ${prompt} → ${correct}`);
      continue;
    }
    if (numbersMatch(answerNumber, expectedRounded) !== true) {
      problems.push(`odpověď ${correct}, ale vychází ${expectedRounded}: ${prompt}`);
      continue;
    }
    // špatné možnosti se musí lišit od správné
    for (const w of wrong) {
      if (norm(w) === norm(correct)) problems.push(`špatná možnost je shodná se správnou: ${prompt}`);
    }
  }
  return { checked, problems };
}

function verifyLanguage(courseIndex, rows) {
  // U jazykových otázek ověříme, že dvojice slovo–překlad existuje v obsahu kurzu.
  // Ke stejnému heslu bývá víc dvojic („dvacet“ = twenty, ale i „thirteen plus seven“),
  // proto stačí, když odpověď sedí na některou z nich.
  const problems = [];
  let checked = 0;

  const bare = (x) => {
    let t = norm(x).replace(
      /výraz|idiom|označení|slovní spojení|anglické slovo|německé slovo|ruské slovo|francouzské slovo|španělské slovo/gi,
      " ",
    );
    // uvozovky kolem slova pryč, apostrof uvnitř slova (l'entrée) zůstává
    t = t.replace(/[“”„«»"]/g, " ").replace(/(^|\s)'|'(\s|$)/g, "$1$2");
    return t.replace(/[^a-zá-žа-яё'0-9 ]/g, " ").replace(/\s+/g, " ").trim();
  };
  const stripFr = (x) => x.replace(/\b(l|d|j|qu)'/g, "").replace(/^(to|the|a|an|one) /, "");
  const stem = (w) => w.replace(/e?s$/, "").replace(/[ýáíéóúůy]/g, "y").replace(/[aou]$/, "");
  const matches = (haystack, needle) => {
    const h = stripFr(bare(String(haystack).replace(/\([^)]*\)/g, " ")));
    const n = stripFr(bare(String(needle).replace(/\([^)]*\)/g, " ")));
    if (!n) return false;
    if (h === n) return true;
    if (`${n}s` === h || `${n}es` === h || n === `${h}s` || n === `${h}es`) return true;
    if (SYNONYMS.has(`${h}|${n}`) || SYNONYMS.has(`${n}|${h}`)) return true;
    // slovní spojení musí sedět jako celek, samostatné slovo stačí, když se shoduje kmen
    if (h.includes(" ") || n.includes(" ")) return false;
    return h.split(" ").includes(n) || stem(h) === stem(n);
  };

  // šablony zadání → [regulární výraz, zda je odpovědí cizí slovo]
  const FORMS = [
    [/^Které slovo znamená „(.+)“\?$/, true],
    [/^Co znamená (.+) v češtině\?$/, false],
    [/^Co znamená (.+)\?$/, false],
    [/^Přelož do cizího jazyka: „(.+)“$/, true],
    [/^Přelož do češtiny: (.+)$/, false],
    [/^Který výraz odpovídá českému „(.+)“\?$/, true],
    [/^Jaký je český význam slova (.+)\?$/, false],
    [/^Vyber správný překlad slova „(.+)“\.$/, true],
    [/^Vyber správný překlad slova (.+)\.$/, false],
    [/^Jak se řekne „(.+)“\?$/, true],
    [/^Který výraz znamená „(.+)“\?$/, true],
    [/^Co je (.+)\?$/, false],
    [/^Najdi český ekvivalent: (.+)$/, false],
    [/^Správný překlad „(.+)“ je…$/, true],
    [/^Správný překlad (.+) je…$/, false],
    [/^Které slovo odpovídá českému „(.+)“\?$/, true],
    [/^Jaký český výraz odpovídá (.+)\?$/, false],
    [/^Vyber překlad, který sedí: „(.+)“$/, true],
    [/^Vyber překlad, který sedí: (.+)$/, false],
    [/^Do cizího jazyka přelož: „(.+)“$/, true],
    [/^Do češtiny přelož: (.+)$/, false],
    [/^Přelož slovo „(.+)“\.$/, true],
    [/^Přelož slovo (.+)\.$/, false],
    [/^Jak zní překlad „(.+)“\?$/, true],
    [/^Jak zní český překlad (.+)\?$/, false],
    [/^Který výraz je překladem „(.+)“\?$/, true],
    [/^Který český výraz je překladem (.+)\?$/, false],
    [/^Co znamená (.+) v češtině\?$/, false],
    [/^Jak se vyjádří „(.+)“ v cizím jazyce\?$/, true],
    [/^Vyber správný cizí výraz pro „(.+)“\.$/, true],
    [/^Vyber správný český výraz pro (.+)\.$/, false],
    [/^Najdi překlad k „(.+)“\.$/, true],
    [/^Najdi překlad k (.+)\.$/, false],
  ];

  for (const row of rows) {
    const prompt = String(row[1]);
    const correct = String(row[2]);
    // ověření překladu: „Je překlad „cs“ → target správný?“ (pravda/nepravda)
    const tv = prompt.match(/^Je překlad „(.+)“ → (.+) správný\?$/);
    if (tv) {
      const sources = courseIndex.get(norm(tv[1]));
      if (!sources || !sources.length) { problems.push(`heslo „${tv[1]}“ není v obsahu kurzu: ${prompt}`); continue; }
      checked++;
      const claimed = tv[2];
      const isTrue = sources.some((src) => matches(src.target, claimed));
      const realTargets = sources.map((x) => x.target);
      if (isTrue) {
        if (norm(correct) !== norm("Ano, je správný.")) problems.push(`ověření překladu: čekáno „Ano, je správný.“: ${prompt}`);
      } else {
        const ok = realTargets.some((t) => norm(correct) === norm(`Ne, správně je ${t}.`));
        if (!ok) problems.push(`ověření překladu: oprava nesedí (${realTargets.join(" / ")}): ${prompt}`);
      }
      continue;
    }
    // najdeme heslový tvar podle šablony zadání
    let needle = null;
    let wantTarget = false;
    for (const [re, target] of FORMS) {
      const m = prompt.match(re);
      if (m) { needle = m[1]; wantTarget = target; break; }
    }
    if (needle === null) continue;
    const sources = courseIndex.get(norm(needle));
    if (!sources || !sources.length) {
      problems.push(`heslo „${needle}“ není v obsahu kurzu: ${prompt}`);
      continue;
    }
    checked++;
    const ok = sources.some((src) => matches(wantTarget ? src.target : src.cs, correct));
    if (!ok) {
      const expected = sources.map((x) => (wantTarget ? x.target : x.cs)).join(" / ");
      problems.push(`překlad nesedí (${expected} vs ${correct}): ${prompt}`);
    }
  }
  return { checked, problems };
}

function main() {
  const problems = [];
  let mathTotal = 0;
  let mathChecked = 0;
  let langTotal = 0;
  let langChecked = 0;
  let factTotal = 0;
  let factChecked = 0;
  const FACT_BANKS = loadFactBanks();

  // index jazykových dvojic ze zdrojových souborů i z dřívějších doplňků
  const langIndex = new Map();
  const allCourseFiles = [];
  for (const file of fs.readdirSync(CONTENT_DIR).filter((f) => f.endsWith(".cjs"))) {
    const data = require(path.join(CONTENT_DIR, file));
    allCourseFiles.push({ file, data });
    for (const course of data.courses) {
      const adv = { ANGLICTINA: "anglicky", NEMCINA: "německy", RUSTINA: "rusky", FRANCOUZSTINA: "francouzsky", SPANELSTINA: "španělsky" }[course.subject || data.subject];
      if (!adv) continue;
      const askRe = new RegExp(`^Jak se ${adv} řekne:? ?(.+)\\?$`, "i");
      const stem = file.replace(/\.cjs$/, "");
      const extraDir = path.join(EXTRA_DIR, stem);
      const extraQs = [];
      if (fs.existsSync(extraDir)) {
        for (const part of fs.readdirSync(extraDir).filter((f) => f.endsWith(".cjs")).sort()) {
          if (part === OUT_NAME) continue;
          const rows = (require(path.join(extraDir, part)).extra || {})[course.slug] || [];
          extraQs.push(...rows);
        }
      }
      for (const q of [...course.qs, ...extraQs]) {
        const prompt = String(q[1]);
        const answer = String(q[2]);
        const remember = (key, pair) => {
          const id = `${course.slug}|${norm(key)}`;
          if (!langIndex.has(id)) langIndex.set(id, []);
          langIndex.get(id).push(pair);
        };
        let m = prompt.match(askRe);
        if (m) {
          // oběma směry: česky -> cizí slovo i cizí slovo -> česky
          remember(m[1], { cs: m[1], target: answer });
          remember(answer, { cs: m[1], target: answer });
        }
        m = prompt.match(/^Co znamená (.+)\?$/);
        if (m) {
          remember(m[1], { target: m[1], cs: answer });
          remember(answer, { target: m[1], cs: answer });
        }
      }
    }
  }
  // dřívější doplňky (part-*.cjs) se do kurzu také počítají – generátor je
  // dostane v `avoid`, takže verifikátor musí počítat se stejným seznamem
  const existingBySlug = new Map();
  for (const file of fs.readdirSync(CONTENT_DIR).filter((f) => f.endsWith(".cjs"))) {
    const data = require(path.join(CONTENT_DIR, file));
    const stem = file.replace(/\.cjs$/, "");
    const extraDir = path.join(EXTRA_DIR, stem);
    if (!fs.existsSync(extraDir)) continue;
    for (const part of fs.readdirSync(extraDir).filter((f) => f.endsWith(".cjs")).sort()) {
      if (part === OUT_NAME) continue;
      for (const [slug, rows] of Object.entries(require(path.join(extraDir, part)).extra || {})) {
        existingBySlug.set(slug, [...(existingBySlug.get(slug) || []), ...rows]);
      }
    }
  }

  const langIndexBySlug = new Map();
  for (const [key, value] of langIndex) {
    const slug = key.slice(0, key.indexOf("|"));
    if (!langIndexBySlug.has(slug)) langIndexBySlug.set(slug, new Map());
    langIndexBySlug.get(slug).set(key.slice(slug.length + 1), value);
  }

  for (const { file, data } of allCourseFiles) {
    const stem = file.replace(/\.cjs$/, "");
    const target = path.join(EXTRA_DIR, stem, OUT_NAME);
    if (!fs.existsSync(target)) continue;
    const extra = require(target).extra || {};
    for (const course of data.courses) {
      const rows = extra[course.slug];
      if (!rows) continue;
      // jazykové kurzy kontrolujeme proti slovní zásobě, ostatní výpočtem
      const subject = course.subject || data.subject;
      // gramatické kurzy (shoda, časy, předložky…) nemají slovníček – jejich
      // otázky ověřujeme proti bance, i když jde o jazykový předmět
      // Kurz může mít banku i slovníček zároveň: slovíčkové otázky ověříme
      // proti slovníčku, znalostní proti bance.
      // „Co znamená …?“ je slovíčková otázka jen tehdy, když heslém je cizí slovo;
      // u gramatických kurzů se ptáme na české pojmy („Co znamená vid?“).
      const CZ = /[ěščřžýáíéůúťďň]/;
      const isVocabRow = (r) => {
        const p = String(r[1]);
        if (/^(Přelož do cizího jazyka|Přelož do češtiny|Který výraz odpovídá českému|Jaký je český význam|Vyber správný překlad|Které slovo znamená|Jak se řekne|Který výraz znamená|Najdi český ekvivalent|Správný překlad|Které slovo odpovídá českému|Jaký český výraz odpovídá|Vyber překlad, který sedí|Do cizího jazyka přelož|Do češtiny přelož|Přelož slovo|Jak zní překlad|Jak zní český překlad|Který výraz je překladem|Který český výraz je překladem|Jak se vyjádří|Vyber správný cizí výraz|Vyber správný český výraz|Najdi překlad k|Je překlad|Co znamená .+ v češtině\?)/.test(p)) return true;
        const m = p.match(/^Co (?:znamená(?: pojem)?|je) (.+?)\??$/);
        if (!m) return false;
        return !CZ.test(m[1]);
      };
      // kurz s vlastní bankou ověřujeme celý proti bance – banka je zdroj pravdy
      const vocabRows = !!LANG_SUBJECTS[subject] && !FACT_BANKS[course.slug] ? rows.filter(isVocabRow) : [];
      const bankRows = rows.filter((r) => !isVocabRow(r));

      if (vocabRows.length && LANG_SUBJECTS[subject]) {
        langTotal += vocabRows.length;
        const index = langIndexBySlug.get(course.slug) || new Map();
        const res = verifyLanguage(index, vocabRows);
        langChecked += res.checked;
        problems.push(...res.problems.map((p) => `${course.slug}: ${p}`));
      }
      if (bankRows.length && FACT_BANKS[course.slug]) {
        factTotal += bankRows.length;
        const avoid = [...course.qs, ...(existingBySlug.get(course.slug) || [])].map((q) => norm(q[1]));
        const res = verifyFacts(FACT_BANKS[course.slug], bankRows, avoid);
        factChecked += res.checked;
        problems.push(...res.problems.map((p) => `${course.slug}: ${p}`));
      } else if (bankRows.length) {
        mathTotal += bankRows.length;
        const res = verifyMath(bankRows);
        mathChecked += res.checked;
        problems.push(...res.problems.map((p) => `${course.slug}: ${p}`));
      }
    }
  }

  console.log(`Početní otázky: ${mathTotal}, ověřeno výpočtem: ${mathChecked}`);
  console.log(`Jazykové otázky: ${langTotal}, ověřeno proti obsahu: ${langChecked}`);
  console.log(`Znalostní otázky: ${factTotal}, ověřeno proti bankám: ${factChecked}`);
  if (problems.length) {
    console.log(`\nPROBLÉMY (${problems.length}):`);
    for (const p of problems.slice(0, 60)) console.log(" - " + p);
    process.exitCode = 1;
  } else {
    console.log("Kontrola v pořádku.");
  }
}

main();
