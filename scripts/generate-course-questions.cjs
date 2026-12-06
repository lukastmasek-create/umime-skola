// Generátor doplňujících otázek ke kurzům (hybridní přístup).
//
//   node scripts/generate-course-questions.cjs --write
//       zapíše prisma/content-extra/<soubor>/zz-topup-d-arena.cjs
//   node scripts/generate-course-questions.cjs
//       jen spočítá pokrytí, nic nezapisuje
//   node scripts/generate-course-questions.cjs --list
//       vypíše kurzy, pro které generátor nemá pravidla
//
// Otázky se přidávají na konec doplňujících souborů, takže indexy stávajících
// otázek (a tím jejich id q_<slug>_<index>) zůstávají stejné. Výstupní soubor
// proto musí v každém adresáři zůstat poslední. Prefix „zz-“ je v repozitáři
// zavedená konvence pro soubory řazené nakonec (zz-* > topup-9-arena.cjs).
//
// Režim doplňování (TOPUP_ONLY): obsah už obsahuje dřívější doplnění
// (topup-9-arena.cjs a další), proto se negenerují znovu základní otázky
// enginu – pouze se dopočítá schodek do cíle na obtížnost. Tím zůstávají
// id stávajících otázek nedotčená a nové otázky dostanou id až za nimi.
//
// Každý kurz dostane 20 nových otázek: 4 na každou obtížnost 1–5.
// Obtížnost odpovídá velikosti čísel a počtu kroků, ne pořadí otázky.
// Formát řádku: [obtížnost, otázka, správná odpověď, [3 špatné], vysvětlení]
//
// Dva zdroje otázek:
//   1. slovní zásoba – z dvojic „Jak se <jazyk> řekne X?“ a „Co znamená Y?“
//      v jazykových kurzech (oběma směry; správná odpověď se bere z obsahu kurzu),
//   2. počítání – z parametrů tématu (rozsahy, operace); správnou odpověď
//      počítá generátor, neopisuje z textu, takže nemůže vzniknout chyba.
//      Špatné možnosti napodobují typické chyby (záměna operace, špatný převod,
//      zapomenutá polovina apod.), ne náhodná čísla.

const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");
const CONTENT_DIR = path.join(ROOT, "prisma", "content");
const EXTRA_DIR = path.join(ROOT, "prisma", "content-extra");
const OUT_NAME = "zz-topup-d-arena.cjs";
// Doplňovací režim: obsah už má dřívější doplnění, generuje se jen schodek
// do cíle na obtížnost (základní otázky enginu se negenerují znovu).
const TOPUP_ONLY = true;
const PER_LEVEL = 4;
const LEVELS = [1, 2, 3, 4, 5];
const TARGET = PER_LEVEL * LEVELS.length;

// ---------- pomocné funkce ----------

// deterministický generátor, aby každé spuštění dalo stejný obsah
function seededRandom(seed) {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

const randInt = (rng, min, max) => min + Math.floor(rng() * (max - min + 1));
const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];
function shuffle(rng, arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const round = (n, digits = 6) => Math.round(n * 10 ** digits) / 10 ** digits;

// český zápis čísla: desetinná čárka, mezera v tisících
function fmt(n) {
  if (typeof n === "number") n = round(n, 4);
  let s = String(n);
  const neg = s.startsWith("-");
  if (neg) s = s.slice(1);
  let [i, d] = s.split(".");
  i = i.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  if (d !== undefined) d = d.replace(/0+$/, "").replace(/\.$/, "");
  return (neg ? "-" : "") + i + (d ? "," + d : "");
}

// mínus jako znaménko i v číslech
const sm = (n) => fmt(n).replace(/^-/, "−");

const norm = (s) => String(s).replace(/−/g, "-").replace(/\s+/g, " ").trim().toLowerCase();

function gcd(a, b) {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a || 1;
}

// Zkratka zlomku (num/den) do základního tvaru.
function frac(num, den) {
  if (den < 0) {
    num = -num;
    den = -den;
  }
  const g = gcd(num, den);
  const n = num / g;
  const d = den / g;
  return d === 1 ? fmt(n) : `${sm(n)}/${d}`;
}

// Špatné možnosti z typických chyb: vezmeme první tři, které dají smysl
// (liší se od správné odpovědi i mezi sebou, i po naformátování).
function wrongsFrom(correctRendered, candidates, render = (x) => fmt(x)) {
  const out = [];
  const seen = new Set([String(correctRendered)]);
  for (const c of candidates) {
    // čísla se formátují, hotové texty („100 Kč“) bereme tak, jak jsou
    const s = typeof c === "number" ? (Number.isFinite(c) ? render(c) : "") : String(c);
    if (!s || seen.has(s)) continue;
    seen.add(s);
    out.push(s);
    if (out.length === 3) break;
  }
  return out;
}

// doplnění náhodnými čísly, kdyby typických chyb bylo málo
function padWrongs(list, correctValue, rng, render = (x) => fmt(x), min = 0) {
  // očistíme vstup: žádná možnost nesmí být shodná se správnou odpovědí
  const correctRendered = render(correctValue);
  const out = [...new Set(list.map((x) => String(x)))].filter((x) => x !== correctRendered);
  let guard = 0;
  while (out.length < 3 && guard++ < 80) {
    const delta = pick(rng, [1, 2, 3, 4, 5, 10]) * pick(rng, [1, -1]);
    const v = round(correctValue + delta, 3);
    if (v >= min) {
      const s = render(v);
      if (!out.includes(s) && s !== correctRendered) out.push(s);
    }
  }
  return out.slice(0, 3);
}

// ---------- registr témat (matematika) ----------
// Každé téma: make(level, rng) -> { prompt, correct, wrong: [3], explanation }
// `unit` se přidává k číselným odpovědím i špatným možnostem.

const topics = {};

// sčítání a odčítání v daném oboru (max[0..4] = nejvyšší číslo pro obtížnost 1–5)
topics.addSub = ({ max, word = false }) => (level, rng) => {
  const span = max[level - 1];
  const plus = rng() < 0.5;
  // vždy platná dvojice: součet i rozdíl zůstane v oboru
  const [x, y, result, sign] = plus
    ? (() => {
      const a = randInt(rng, 1, span - 1);
      const b = randInt(rng, 1, span - a);
      return [a, b, a + b, "+"];
    })()
    : (() => {
      const a = randInt(rng, 2, span);
      const b = randInt(rng, 1, a - 1);
      return [a, b, a - b, "−"];
    })();
  // typické chyby: záměna znaménka, posun o desítku, sousední výsledek
  const wrongValues = plus
    ? [Math.abs(x - y), result + 10, result - 10, x * y, result + 1, result - 1]
    : [x + y, result + 10, result - 10, result + 1, result - 1, Math.abs(y - x)];
  const wrong = padWrongs(
    wrongsFrom(String(result), wrongValues.filter((v) => v >= 0), (v) => fmt(v)),
    result,
    rng,
    (v) => fmt(v),
    0,
  );
  if (word) {
    const thing = pick(rng, ["bonbóny", "kuličky", "jablka", "karty", "pastelky", "známky", "kytičky"]);
    return {
      prompt: plus
        ? `V krabici bylo ${x} ${thing} a přibylo ${y}. Kolik jich je teď?`
        : `V krabici bylo ${x} ${thing} a ${y} jsme dali pryč. Kolik jich zbylo?`,
      correct: fmt(result),
      wrong,
      explanation: `${x} ${sign} ${y} = ${fmt(result)}.`,
    };
  }
  return {
    prompt: `Kolik je ${x} ${sign} ${y}?`,
    correct: fmt(result),
    wrong,
    explanation: `${x} ${sign} ${y} = ${fmt(result)}.`,
  };
};

// násobilka: násobení i dělení, obtížnost podle velikosti činitelů
topics.multTable = ({ factors, maxB = [3, 4, 6, 8, 10] }) => (level, rng) => {
  const a = pick(rng, factors);
  const b = randInt(rng, 2, Math.max(2, maxB[level - 1]));
  const product = a * b;
  const divide = rng() < 0.5;
  const value = divide ? b : product;
  const wrong = padWrongs(
    wrongsFrom(String(value), [value + 1, value - 1, value + 2, value - 2, value + a], (v) => fmt(v)),
    value,
    rng,
    (v) => fmt(v),
    0,
  );
  return divide
    ? {
      prompt: `Kolik je ${product} : ${a}?`,
      correct: fmt(b),
      wrong,
      explanation: `${a} · ${b} = ${product}, proto ${product} : ${a} = ${b}.`,
    }
    : {
      prompt: `Kolik je ${a} · ${b}?`,
      correct: fmt(product),
      wrong,
      explanation: `${a} · ${b} = ${fmt(product)}.`,
    };
};

topics.mult = ({ aMax, bMax }) => (level, rng) => {
  const a = randInt(rng, 2, aMax[level - 1]);
  const b = randInt(rng, 2, bMax[level - 1]);
  const wrong = padWrongs(
    wrongsFrom(String(a * b), [a * b + a, a * b - a, a * b + b, a * b + 1, a * b - 1], (v) => fmt(v)),
    a * b,
    rng,
    (v) => fmt(v),
    0,
  );
  return {
    prompt: `Kolik je ${a} · ${b}?`,
    correct: fmt(a * b),
    wrong,
    explanation: `${a} · ${b} = ${fmt(a * b)}.`,
  };
};

topics.div = ({ aMax, bMax }) => (level, rng) => {
  const b = randInt(rng, 2, Math.max(2, bMax[level - 1]));
  const q = randInt(rng, 2, Math.max(2, aMax[level - 1] * 2));
  const a = b * q;
  const wrong = padWrongs(
    wrongsFrom(String(q), [q + 1, q - 1, q + 2, b], (v) => fmt(v)),
    q,
    rng,
    (v) => fmt(v),
    0,
  );
  return {
    prompt: `Kolik je ${a} : ${b}?`,
    correct: fmt(q),
    wrong,
    explanation: `${a} : ${b} = ${fmt(q)}, protože ${b} · ${q} = ${a}.`,
  };
};

// písemné násobení vícemístného čísla jednociferným
topics.multBig = () => (level, rng) => {
  const digits = [2, 2, 3, 3, 4][level - 1];
  const a = randInt(rng, 10 ** (digits - 1), 10 ** digits - 1);
  const b = randInt(rng, 2, 9);
  const wrong = padWrongs(
    wrongsFrom(String(a * b), [a * b + a, a * b - a, (a + 1) * b, (a - 1) * b, a * b + 10], (v) => fmt(v)),
    a * b,
    rng,
    (v) => fmt(v),
    0,
  );
  return {
    prompt: `Kolik je ${fmt(a)} · ${b}?`,
    correct: fmt(a * b),
    wrong,
    explanation: `${fmt(a)} · ${b} = ${fmt(a * b)}.`,
  };
};

// písemné dělení jednociferným dělitelem, beze zbytku
topics.divBig = ({ aMax, bMax }) => (level, rng) => {
  const b = randInt(rng, 2, bMax[level - 1]);
  const q = randInt(rng, 10, Math.max(11, Math.floor(aMax[level - 1] / b)));
  const a = b * q;
  const wrong = padWrongs(
    wrongsFrom(String(q), [q + 10, q - 10, q + 1, q - 1, q + 100], (v) => fmt(v)),
    q,
    rng,
    (v) => fmt(v),
    0,
  );
  return {
    prompt: `Kolik je ${fmt(a)} : ${b}?`,
    correct: fmt(q),
    wrong,
    explanation: `${b} · ${fmt(q)} = ${fmt(a)}.`,
  };
};

topics.divRem = () => (level, rng) => {
  const b = randInt(rng, [2, 3, 4, 6, 7][level - 1], [3, 5, 6, 8, 9][level - 1]);
  const q = randInt(rng, [2, 3, 4, 6, 8][level - 1], [4, 6, 8, 10, 12][level - 1]);
  const r = randInt(rng, 1, b - 1);
  const a = b * q + r;
  const correct = `${q}, zbytek ${r}`;
  const wrong = [
    `${q}, zbytek ${r === 1 ? 2 : r - 1}`,
    `${q + 1}, zbytek ${r}`,
    `${q - 1 > 0 ? q - 1 : q + 2}, zbytek ${b - r}`,
    `${q}, zbytek ${r + 1 < b ? r + 1 : b - 1}`,
  ]
    .filter((w, i, all) => w !== correct && all.indexOf(w) === i)
    .slice(0, 3);
  return {
    prompt: `Kolik je ${a} : ${b}? Jaký je zbytek?`,
    correct,
    wrong,
    explanation: `${b} · ${q} = ${b * q}, do ${a} zbývá ${r}.`,
  };
};

topics.rounding = () => (level, rng) => {
  const unit = [10, 100, 1000, 10000, 100000][level - 1];
  const n = randInt(rng, unit, [99, 999, 9999, 99999, 999999][level - 1]);
  const result = Math.round(n / unit) * unit;
  const unitName = unit === 10 ? "desítky" : unit === 100 ? "stovky" : unit === 1000 ? "tisíce" : unit === 10000 ? "desetitisíce" : "statisíce";
  const wrong = padWrongs(
    wrongsFrom(String(result), [result + unit, result - unit, n - (n % unit), Math.ceil(n / unit) * unit], (v) => fmt(v)),
    result,
    rng,
    (v) => fmt(v),
    0,
  );
  return {
    prompt: `Zaokrouhli číslo ${fmt(n)} na ${unitName}.`,
    correct: fmt(result),
    wrong,
    explanation: `${fmt(n)} je blíž k ${fmt(result)} než k sousednímu násobku.`,
  };
};

// celá čísla včetně záporných; obtížnost řídí rozsah i operace
topics.integers = () => (level, rng) => {
  const r = [5, 10, 15, 20, 30][level - 1];
  const ops = [["+", "−"], ["+", "−"], ["+", "−", "·"], ["+", "−", "·"], ["+", "−", "·", ":"]][level - 1];
  const op = pick(rng, ops);
  // alespoň jedno číslo je záporné, jinak by otázka neprocvičovala celá čísla
  const sign = () => (rng() < 0.5 ? -1 : 1);
  let a = sign() * randInt(rng, 1, r);
  let b = sign() * randInt(rng, 1, r);
  if (a > 0 && b > 0) a = -a;
  let result;
  if (op === "+") result = a + b;
  else if (op === "−") result = a - b;
  else if (op === "·") result = a * b;
  else {
    // dělení: dopočítáme dělitele tak, aby vyšlo celé číslo a zůstalo záporné číslo
    const divisor = pick(rng, [2, 3, 4, 5]) * (rng() < 0.5 ? -1 : 1);
    result = randInt(rng, -r, r) || 1;
    a = result * divisor;
    b = divisor;
    // když jsou obě kladná, obrátíme znaménko dělence – ale tím se obrátí
    // i výsledek podílu, takže musíme obrátit obě (jinak by (−3) : 3 = 1)
    if (a > 0 && b > 0) { a = -a; result = -result; }
  }
  // záporné číslo v závorce, aby zápis nebyl dvojznačný
  const sx = (v) => (v < 0 ? `(${sm(v)})` : sm(v));
  const shown = `${sx(a)} ${op} ${sx(b)}`;
  const wrong = padWrongs(
    wrongsFrom(String(result), [-result, result + 1, result - 1, result + 2, result - 2], (v) => sm(v)),
    result,
    rng,
    (v) => sm(v),
  );
  return {
    prompt: `Kolik je ${shown}?`,
    correct: sm(result),
    wrong,
    explanation: `${shown} = ${sm(result)}.`,
  };
};

topics.absValue = () => (level, rng) => {
  const r = [6, 10, 20, 50, 100][level - 1];
  const n = randInt(rng, 2, r);
  const useSum = level >= 3;
  const n2 = randInt(rng, 1, r);
  const result = useSum ? n + n2 : n;
  const prompt = useSum ? `Kolik je |−${n}| + |−${n2}|?` : `Kolik je |−${n}|?`;
  const wrong = padWrongs(
    wrongsFrom(String(result), [useSum ? -n + n2 : -n, result - 1, result + 1, useSum ? Math.abs(n - n2) : n + 1], (v) => sm(v)),
    result,
    rng,
    (v) => sm(v),
  );
  return {
    prompt,
    correct: sm(result),
    wrong,
    explanation: `Absolutní hodnota je vzdálenost od nuly, proto |−${n}| = ${n}${useSum ? `, |−${n2}| = ${n2} a ${n} + ${n2} = ${result}` : ""}.`,
  };
};

topics.compareInts = () => (level, rng) => {
  const r = [6, 10, 20, 50, 100][level - 1];
  const count = level <= 2 ? 3 : 4;
  const nums = [...new Set(Array.from({ length: count * 2 }, () => randInt(rng, -r, r)))].slice(0, count);
  while (nums.length < count) nums.push(randInt(rng, -r, r));
  const askMin = rng() < 0.5;
  const target = askMin ? Math.min(...nums) : Math.max(...nums);
  const others = [...new Set(nums.filter((n) => n !== target))].slice(0, 3);
  return {
    prompt: `Které z čísel ${nums.map(sm).join(", ")} je ${askMin ? "nejmenší" : "největší"}?`,
    correct: sm(target),
    wrong: others.map(sm),
    explanation: `Na číselné ose je ${askMin ? "nejvíc vlevo" : "nejvíc vpravo"} ${sm(target)}.`,
  };
};

// zlomky se stejným jmenovatelem (výsledek zůstává kladný)
topics.fractionSame = () => (level, rng) => {
  const d = [4, 5, 6, 8, 10][level - 1];
  const a = randInt(rng, 1, d - 1);
  const b = randInt(rng, 1, d - 1);
  const plus = a + b < d || a - b <= 0 || rng() < 0.5;
  const num = plus ? a + b : a - b;
  const correct = frac(num, d);
  const wrong = [
    frac(plus ? a + b : a - b, d + d),
    frac(plus ? a - b : a + b, d),
    frac(num + 1, d),
    frac(num, d + 1),
  ]
    .filter((w, i, all) => w !== correct && all.indexOf(w) === i)
    .slice(0, 3);
  return {
    prompt: `Kolik je ${a}/${d} ${plus ? "+" : "−"} ${b}/${d}?`,
    correct,
    wrong,
    explanation: `Jmenovatel zůstává, čitatele ${plus ? "sečteme" : "odečteme"}: ${a} ${plus ? "+" : "−"} ${b} = ${num}, tedy ${frac(num, d)}.`,
  };
};

// sčítání zlomků s různými jmenovateli
topics.fractionAdd = () => (level, rng) => {
  const ds = [2, 3, 4, 5, 6, 8, 10, 12].filter((x) => x <= [4, 6, 8, 10, 12][level - 1]);
  const d1 = pick(rng, ds);
  const d2 = pick(rng, ds);
  const n1 = randInt(rng, 1, d1 - 1);
  const n2 = randInt(rng, 1, d2 - 1);
  const num = n1 * d2 + n2 * d1;
  const den = d1 * d2;
  const correct = frac(num, den);
  const wrong = [
    `${n1 + n2}/${Math.max(d1, d2)}`,
    frac(num + 1, den),
    frac(num - 1, den),
    frac(n1 + n2, d1 + d2),
  ]
    .filter((w, i, all) => w !== correct && all.indexOf(w) === i)
    .slice(0, 3);
  return {
    prompt: `Kolik je ${n1}/${d1} + ${n2}/${d2}?`,
    correct,
    wrong,
    explanation: `Společný jmenovatel ${den}: ${n1 * d2}/${den} + ${n2 * d1}/${den} = ${num}/${den}, po zkrácení ${correct}.`,
  };
};

topics.fractionOf = () => (level, rng) => {
  const d = [2, 3, 4, 5, 6][level - 1];
  const n = randInt(rng, 1, d - 1);
  const part = d * randInt(rng, [2, 2, 3, 4, 5][level - 1], [6, 7, 8, 9, 10][level - 1]);
  const result = (part / d) * n;
  const wrong = padWrongs(
    wrongsFrom(String(result), [part / d, result + part / d, result - part / d, n * part, result + 1], (v) => fmt(v)),
    result,
    rng,
    (v) => fmt(v),
    0,
  );
  return {
    prompt: `Kolik je ${n}/${d} z ${part}?`,
    correct: fmt(result),
    wrong,
    explanation: `${part} : ${d} = ${part / d}, ${part / d} · ${n} = ${fmt(result)}.`,
  };
};

topics.fractionDecimal = () => (level, rng) => {
  const d = pick(rng, [2, 4, 5, 8, 10, 16, 20, 25]);
  const n = randInt(rng, 1, d - 1);
  const result = round(n / d, 4);
  const wrong = padWrongs(
    wrongsFrom(String(result), [round(d / n, 4), result + 0.1, result - 0.1, round(n / d / 10, 4), round((n / d) * 10, 4)], (v) => fmt(v)),
    result,
    rng,
    (v) => fmt(v),
    0,
  );
  return {
    prompt: `Zapiš zlomek ${n}/${d} jako desetinné číslo.`,
    correct: fmt(result),
    wrong,
    explanation: `${n} : ${d} = ${fmt(result)}.`,
  };
};

topics.decAddSub = () => (level, rng) => {
  const scale = [10, 10, 100, 100, 100][level - 1];
  const a = randInt(rng, 1, [20, 60, 100, 500, 1000][level - 1]) / scale;
  const b = randInt(rng, 1, [20, 60, 100, 500, 1000][level - 1]) / scale;
  const plus = rng() < 0.5;
  const [x, y, result, sign] = plus ? [a, b, a + b, "+"] : [a + b, b, a, "−"];
  const wrong = padWrongs(
    wrongsFrom(String(round(result, 4)), [round(x - y, 4), round(result + 1, 4), round(result - 1, 4), round(result / 10, 4), round(result * 10, 4)], (v) => fmt(v)),
    round(result, 4),
    rng,
    (v) => fmt(v),
    0,
  );
  return {
    prompt: `Kolik je ${fmt(x)} ${sign} ${fmt(y)}?`,
    correct: fmt(result),
    wrong,
    explanation: `${fmt(x)} ${sign} ${fmt(y)} = ${fmt(result)}.`,
  };
};

// násobení a dělení desetinného čísla 10, 100, 1000
topics.decShift = () => (level, rng) => {
  const a = round(randInt(rng, 2, 20 + level * 20) / 10, 1);
  const k = pick(rng, level <= 2 ? [10, 100] : [10, 100, 1000]);
  const op = rng() < 0.5 ? "·" : ":";
  const result = round(op === "·" ? a * k : a / k, 6);
  const wrong = padWrongs(
    wrongsFrom(String(result), [round(result * 10, 6), round(result / 10, 6), round(result * 100, 6), round(result / 100, 6)], (v) => fmt(v)),
    result,
    rng,
    (v) => fmt(v),
    0,
  );
  return {
    prompt: `Kolik je ${fmt(a)} ${op} ${fmt(k)}?`,
    correct: fmt(result),
    wrong,
    explanation: `Desetinná čárka se ${op === "·" ? "posune vpravo" : "posune vlevo"} o ${String(k).length - 1} místa: ${fmt(result)}.`,
  };
};

topics.decMult = () => (level, rng) => {
  const a = round(randInt(rng, 2, 30) / 10, 1);
  const b = randInt(rng, 2, [4, 6, 9, 12, 15][level - 1]);
  const op = level >= 3 && rng() < 0.4 ? ":" : "·";
  const result = round(op === "·" ? a * b : a / b, 4);
  const wrong = padWrongs(
    wrongsFrom(String(result), [round(result * 10, 4), round(result / 10, 4), round(result + a, 4), round(result - a, 4), round(result + 0.1, 4)], (v) => fmt(v)),
    result,
    rng,
    (v) => fmt(v),
    0,
  );
  return {
    prompt: `Kolik je ${fmt(a)} ${op} ${b}?`,
    correct: fmt(result),
    wrong,
    explanation: `${fmt(a)} ${op} ${b} = ${fmt(result)}.`,
  };
};

topics.percentOf = () => (level, rng) => {
  const p = pick(rng, level <= 2 ? [10, 25, 50] : [5, 10, 15, 20, 25, 40, 60, 75]);
  const base = pick(rng, level <= 2 ? [100, 200, 300, 400] : [120, 240, 400, 800, 1200, 2500, 5600, 8000]);
  const result = (base * p) / 100;
  const wrong = padWrongs(
    wrongsFrom(String(result), [
      base - result,
      result * 2,
      result / 2,
      result + result / 10,
      result - result / 10,
    ], (v) => fmt(v)),
    result,
    rng,
    (v) => fmt(v),
    0,
  );
  return {
    prompt: `Kolik je ${p} % z ${fmt(base)}?`,
    correct: fmt(result),
    wrong,
    explanation: `1 % je ${fmt(base / 100)}, ${p} % je ${p} · ${fmt(base / 100)} = ${fmt(result)}.`,
  };
};

topics.percentWhich = () => (level, rng) => {
  const base = pick(rng, [20, 25, 40, 50, 80, 120, 200, 250]);
  const p = pick(rng, [10, 20, 25, 40, 50, 60, 75]);
  const part = (base * p) / 100;
  const result = p;
  const wrong = padWrongs(
    wrongsFrom(`${result} %`, [`${part} %`, `${fmt(base - part)} %`, `${fmt(result + 10)} %`, `${fmt(result / 10)} %`]),
    result,
    rng,
    (v) => `${fmt(v)} %`,
    0,
  );
  return {
    prompt: `Kolik procent je ${fmt(part)} z ${fmt(base)}?`,
    correct: `${fmt(result)} %`,
    wrong,
    explanation: `${fmt(part)} : ${fmt(base)} = ${fmt(round(part / base, 4))}, tedy ${fmt(result)} %.`,
  };
};

topics.discount = () => (level, rng) => {
  const price = pick(rng, [200, 400, 500, 800, 1200, 1500, 2400, 3000]);
  const p = pick(rng, [10, 20, 25, 30, 40, 50]);
  const sale = (price * p) / 100;
  const result = price - sale;
  const wrong = padWrongs(
    wrongsFrom(`${fmt(result)} Kč`, [
      `${fmt(sale)} Kč`,
      `${fmt(price)} Kč`,
      `${fmt(price + sale)} Kč`,
      `${fmt(result + result / 10)} Kč`,
    ]),
    result,
    rng,
    (v) => `${fmt(v)} Kč`,
    0,
  );
  return {
    prompt: `Zboží stálo ${fmt(price)} Kč a zlevnilo o ${p} %. Kolik stojí teď?`,
    correct: `${fmt(result)} Kč`,
    wrong,
    explanation: `Sleva je ${fmt(sale)} Kč, zaplatíš ${fmt(price)} − ${fmt(sale)} = ${fmt(result)} Kč.`,
  };
};

topics.simpleInterest = () => (level, rng) => {
  const p = pick(rng, [
    [1000, 2000, 5000],
    [1000, 2000, 5000],
    [2000, 5000, 8000],
    [5000, 8000, 10000],
    [10000, 20000, 50000],
  ][level - 1]);
  const r = pick(rng, [2, 3, 4, 5]);
  const years = level >= 4 ? randInt(rng, 2, 3) : 1;
  const interest = (p * r * years) / 100;
  const askTotal = rng() < 0.5;
  const result = askTotal ? p + interest : interest;
  const wrong = padWrongs(
    wrongsFrom(`${fmt(result)} Kč`, [
      `${fmt(askTotal ? interest : p + interest)} Kč`,
      `${fmt(result + interest)} Kč`,
      `${fmt(result - interest)} Kč`,
    ]),
    result,
    rng,
    (v) => `${fmt(v)} Kč`,
    0,
  );
  return {
    prompt: askTotal
      ? `Vložíš ${fmt(p)} Kč při ročním úroku ${r} %. Kolik budeš mít na účtu po ${years === 1 ? "roce" : years + " letech"} (jednoduché úročení)?`
      : `Kolik činí úrok z vkladu ${fmt(p)} Kč při roční sazbě ${r} % za ${years === 1 ? "rok" : years + " roky"} (jednoduché úročení)?`,
    correct: `${fmt(result)} Kč`,
    wrong,
    explanation: `Úrok = ${fmt(p)} · ${fmt(r / 100)} · ${years} = ${fmt(interest)} Kč${askTotal ? `, celkem ${fmt(result)} Kč` : ""}.`,
  };
};

topics.compoundInterest = () => (level, rng) => {
  const p = pick(rng, [1000, 2000, 5000, 10000]);
  const r = pick(rng, [2, 3, 5, 10]);
  const result = round(p * (1 + r / 100) ** 2, 2);
  const simple = p + (p * r * 2) / 100;
  const wrong = padWrongs(
    wrongsFrom(`${fmt(result)} Kč`, [
      `${fmt(simple)} Kč`,
      `${fmt(p + result - p)} Kč`,
      `${fmt(result + (result - p))} Kč`,
    ]),
    result,
    rng,
    (v) => `${fmt(v)} Kč`,
    0,
  );
  return {
    prompt: `Vklad ${fmt(p)} Kč se složeným úrokem ${r} % ročně. Kolik bude na účtu po 2 letech?`,
    correct: `${fmt(result)} Kč`,
    wrong,
    explanation: `${fmt(p)} · ${fmt(1 + r / 100)}² = ${fmt(result)} Kč.`,
  };
};

topics.powers = () => (level, rng) => {
  const base = randInt(rng, 2, [2, 3, 4, 5, 10][level - 1]);
  const exp = level <= 2 ? 2 : level <= 4 ? 3 : 4;
  const result = base ** exp;
  const wrong = padWrongs(
    wrongsFrom(String(result), [base * exp, base ** (exp - 1), base ** (exp + 1), result - base], (v) => fmt(v)),
    result,
    rng,
    (v) => fmt(v),
    0,
  );
  return {
    prompt: `Kolik je ${base}${exp === 2 ? "²" : exp === 3 ? "³" : "^" + exp}?`,
    correct: fmt(result),
    wrong,
    explanation: `${Array(exp).fill(base).join(" · ")} = ${fmt(result)}.`,
  };
};

topics.powerRules = () => (level, rng) => {
  const base = randInt(rng, 2, [2, 2, 3, 3, 4][level - 1]);
  const e1 = randInt(rng, 1, 2);
  const e2 = randInt(rng, 1, 3);
  const result = base ** (e1 + e2);
  const wrong = padWrongs(
    wrongsFrom(String(result), [result * base, base ** (e1 * e2), result + base], (v) => fmt(v)),
    result,
    rng,
    (v) => fmt(v),
    0,
  );
  return {
    prompt: `Kolik je ${base}^${e1} · ${base}^${e2}? (výsledek jako číslo)`,
    correct: fmt(result),
    wrong,
    explanation: `Při násobení stejných základů sčítáme exponenty: ${base}^${e1 + e2} = ${fmt(result)}.`,
  };
};

topics.sqrt = () => (level, rng) => {
  const n = randInt(rng, 2, [4, 6, 8, 10, 12][level - 1]);
  const wrong = padWrongs(
    wrongsFrom(String(n), [n * 2, n + 1, n - 1, n * n / 2], (v) => fmt(v)),
    n,
    rng,
    (v) => fmt(v),
    0,
  );
  return {
    prompt: `Kolik je √${n * n}?`,
    correct: fmt(n),
    wrong,
    explanation: `${n} · ${n} = ${n * n}.`,
  };
};

topics.sqrtBetween = () => (level, rng) => {
  const n = randInt(rng, [5, 8, 15, 30, 60][level - 1], [7, 14, 30, 60, 100][level - 1]);
  const lo = Math.floor(Math.sqrt(n));
  const correct = `${lo} a ${lo + 1}`;
  const wrong = [`${lo - 1} a ${lo}`, `${lo + 1} a ${lo + 2}`, `${Math.max(1, lo - 2)} a ${lo + 3}`];
  return {
    prompt: `Mezi kterými dvěma celými čísly leží √${n}?`,
    correct,
    wrong,
    explanation: `${lo}² = ${lo * lo} a ${lo + 1}² = ${(lo + 1) ** 2}, proto je √${n} mezi ${lo} a ${lo + 1}.`,
  };
};

topics.pythagoras = () => (level, rng) => {
  const triples = [
    [[3, 4, 5]],
    [[6, 8, 10], [5, 12, 13]],
    [[6, 8, 10], [5, 12, 13], [8, 15, 17]],
    [[9, 12, 15], [7, 24, 25], [20, 21, 29]],
    [[8, 15, 17], [12, 16, 20], [9, 40, 41]],
  ][level - 1];
  const [a, b, c] = pick(rng, triples);
  const askHyp = rng() < 0.6;
  const result = askHyp ? c : b;
  const wrong = padWrongs(
    wrongsFrom(`${fmt(result)} cm`, [`${fmt(askHyp ? a + b : c - b)} cm`, `${fmt(askHyp ? c - 1 : b + 1)} cm`, `${fmt(a + b)} cm`]),
    result,
    rng,
    (v) => `${fmt(v)} cm`,
    0,
  );
  return {
    prompt: askHyp
      ? `Pravoúhlý trojúhelník má odvěsny ${a} cm a ${b} cm. Jak dlouhá je přepona?`
      : `Pravoúhlý trojúhelník má přeponu ${c} cm a jednu odvěsnu ${a} cm. Jak dlouhá je druhá odvěsna?`,
    correct: `${fmt(result)} cm`,
    wrong,
    explanation: askHyp
      ? `√(${a}² + ${b}²) = √${a * a + b * b} = ${c} cm.`
      : `√(${c}² − ${a}²) = √${c * c - a * a} = ${b} cm.`,
  };
};

topics.orderOps = () => (level, rng) => {
  const a = randInt(rng, 2, [5, 8, 12, 20, 30][level - 1]);
  const b = randInt(rng, 2, [4, 6, 8, 10, 12][level - 1]);
  const c = randInt(rng, 2, [3, 4, 6, 8, 10][level - 1]);
  const withParen = level >= 2 && rng() < 0.5;
  const result = withParen ? (a + b) * c : a + b * c;
  // typická chyba: počítání zleva doprava
  const leftToRight = withParen ? (a + b) * c : (a + b) * c;
  const wrong = padWrongs(
    wrongsFrom(String(result), [leftToRight, a * b + c, b * c - a, a + b + c], (v) => fmt(v)),
    result,
    rng,
    (v) => fmt(v),
    0,
  );
  return {
    prompt: withParen ? `Kolik je (${a} + ${b}) · ${c}?` : `Kolik je ${a} + ${b} · ${c}?`,
    correct: fmt(result),
    wrong,
    explanation: withParen
      ? `Nejdřív závorka: ${a} + ${b} = ${a + b}, pak ${a + b} · ${c} = ${fmt(result)}.`
      : `Nejdřív násobení: ${b} · ${c} = ${b * c}, pak ${a} + ${b * c} = ${fmt(result)}.`,
  };
};

topics.units = () => (level, rng) => {
  const t = [
    { from: "cm", to: "mm", k: 10 },
    { from: "m", to: "cm", k: 100 },
    { from: "kg", to: "g", k: 1000 },
    { from: "km", to: "m", k: 1000 },
    { from: "hod", to: "min", k: 60 },
  ][Math.min(4, level - 1)];
  const n = randInt(rng, 2, [9, 9, 9, 9, 9][level - 1]);
  const result = n * t.k;
  const wrong = padWrongs(
    wrongsFrom(`${fmt(result)} ${t.to}`, [`${fmt(n * t.k * 10)} ${t.to}`, `${fmt(n * t.k / 10)} ${t.to}`, `${fmt(result + t.k)} ${t.to}`, `${fmt(result - t.k)} ${t.to}`]),
    result,
    rng,
    (v) => `${fmt(v)} ${t.to}`,
    0,
  );
  return {
    prompt: `Kolik je ${n} ${t.from} v ${t.to}?`,
    correct: `${fmt(result)} ${t.to}`,
    wrong,
    explanation: `1 ${t.from} = ${fmt(t.k)} ${t.to}, proto ${n} ${t.from} = ${fmt(result)} ${t.to}.`,
  };
};

topics.time = () => (level, rng) => {
  const h = randInt(rng, 1, [3, 5, 8, 12, 24][level - 1]);
  const m = randInt(rng, 0, 59);
  const result = h * 60 + m;
  const wrong = padWrongs(
    wrongsFrom(`${fmt(result)} min`, [`${fmt(h * 100 + m)} min`, `${fmt(result + 60)} min`, `${fmt(result - 60)} min`]),
    result,
    rng,
    (v) => `${fmt(v)} min`,
    0,
  );
  return {
    prompt: m ? `Kolik minut je ${h} h ${m} min?` : `Kolik minut je ${h} h?`,
    correct: `${fmt(result)} min`,
    wrong,
    explanation: `${h} · 60 = ${h * 60}${m ? `, ${h * 60} + ${m} = ${result}` : ""} min.`,
  };
};

topics.money = () => (level, rng) => {
  const price = randInt(rng, 5, [9, 15, 25, 45, 90][level - 1]);
  const count = randInt(rng, 2, [3, 4, 5, 6, 8][level - 1]);
  const total = price * count;
  const paid = Math.ceil(total / 10) * 10 + pick(rng, [0, 10, 20]);
  const change = paid - total;
  const wrong = padWrongs(
    wrongsFrom(`${fmt(change)} Kč`, [`${fmt(total)} Kč`, `${fmt(change + 10)} Kč`, `${fmt(change - 10)} Kč`]),
    change,
    rng,
    (v) => `${fmt(v)} Kč`,
    0,
  );
  return {
    prompt: `Koupíš ${count} věci po ${price} Kč a platíš ${fmt(paid)} Kč. Kolik ti vrátí?`,
    correct: `${fmt(change)} Kč`,
    wrong,
    explanation: `${count} · ${price} = ${fmt(total)} Kč, ${fmt(paid)} − ${fmt(total)} = ${fmt(change)} Kč.`,
  };
};

topics.perimeter = () => (level, rng) => {
  const a = randInt(rng, 2, [6, 9, 12, 18, 25][level - 1]);
  const b = randInt(rng, 2, [6, 9, 12, 18, 25][level - 1]);
  const square = rng() < 0.4;
  const result = square ? 4 * a : 2 * (a + b);
  const wrong = padWrongs(
    wrongsFrom(`${fmt(result)} cm`, [`${fmt(square ? a * a : a + b)} cm`, `${fmt(square ? 2 * a : a * b)} cm`, `${fmt(result * 2)} cm`]),
    result,
    rng,
    (v) => `${fmt(v)} cm`,
    0,
  );
  return {
    prompt: square
      ? `Čtverec má stranu ${a} cm. Jaký má obvod?`
      : `Obdélník má strany ${a} cm a ${b} cm. Jaký má obvod?`,
    correct: `${fmt(result)} cm`,
    wrong,
    explanation: square ? `4 · ${a} = ${fmt(result)} cm.` : `2 · (${a} + ${b}) = ${fmt(result)} cm.`,
  };
};

topics.area = () => (level, rng) => {
  const a = randInt(rng, 2, [5, 8, 10, 15, 25][level - 1]);
  const b = randInt(rng, 2, [5, 8, 10, 15, 25][level - 1]);
  const shape = pick(rng, ["rect", "square", "tri"]);
  const result = shape === "rect" ? a * b : shape === "square" ? a * a : (a * b) / 2;
  const wrong = padWrongs(
    wrongsFrom(`${fmt(result)} cm²`, [`${fmt(shape === "tri" ? a * b : 2 * (a + b))} cm²`, `${fmt(a + b)} cm²`, `${fmt(result * 2)} cm²`]),
    result,
    rng,
    (v) => `${fmt(v)} cm²`,
    0,
  );
  return {
    prompt: shape === "rect"
      ? `Jaký je obsah obdélníku se stranami ${a} cm a ${b} cm?`
      : shape === "square"
        ? `Jaký je obsah čtverce se stranou ${a} cm?`
        : `Jaký je obsah trojúhelníku se základnou ${a} cm a výškou ${b} cm?`,
    correct: `${fmt(result)} cm²`,
    wrong,
    explanation: shape === "tri" ? `(${a} · ${b}) : 2 = ${fmt(result)} cm².` : `${a} · ${b} = ${fmt(result)} cm².`,
  };
};

topics.volumePrism = () => (level, rng) => {
  const a = randInt(rng, 2, [5, 7, 10, 12, 15][level - 1]);
  const b = randInt(rng, 2, [4, 6, 9, 11, 14][level - 1]);
  const c = randInt(rng, 2, [4, 5, 7, 9, 12][level - 1]);
  const cube = rng() < 0.35;
  const result = cube ? a ** 3 : a * b * c;
  const wrong = padWrongs(
    wrongsFrom(`${fmt(result)} cm³`, [`${fmt(a + b + c)} cm³`, `${fmt(cube ? 6 * a * a : 2 * (a * b + a * c + b * c))} cm³`, `${fmt(result / 2)} cm³`]),
    result,
    rng,
    (v) => `${fmt(v)} cm³`,
    0,
  );
  return {
    prompt: cube ? `Jaký je objem krychle o hraně ${a} cm?` : `Jaký je objem kvádru ${a} × ${b} × ${c} cm?`,
    correct: `${fmt(result)} cm³`,
    wrong,
    explanation: cube ? `${a}³ = ${fmt(result)} cm³.` : `${a} · ${b} · ${c} = ${fmt(result)} cm³.`,
  };
};

topics.surfaceCube = () => (level, rng) => {
  const a = randInt(rng, 2, [5, 7, 9, 12, 15][level - 1]);
  const result = 6 * a * a;
  const wrong = padWrongs(
    wrongsFrom(`${fmt(result)} cm²`, [`${fmt(a ** 3)} cm²`, `${fmt(4 * a * a)} cm²`, `${fmt(result + 6)} cm²`]),
    result,
    rng,
    (v) => `${fmt(v)} cm²`,
    0,
  );
  return {
    prompt: `Jaký je povrch krychle o hraně ${a} cm?`,
    correct: `${fmt(result)} cm²`,
    wrong,
    explanation: `6 · ${a}² = 6 · ${a * a} = ${fmt(result)} cm².`,
  };
};

topics.circle = () => (level, rng) => {
  const r = randInt(rng, 2, [4, 6, 8, 10, 13][level - 1]);
  const kind = pick(rng, ["circ", "area"]);
  const result = round(kind === "circ" ? 2 * 3.14 * r : 3.14 * r * r, 2);
  const other = round(kind === "circ" ? 3.14 * r * r : 2 * 3.14 * r, 2);
  const unit = kind === "circ" ? "cm" : "cm²";
  const wrong = padWrongs(
    wrongsFrom(String(result), [other, result / 2, result * 2, result + 3.14], (v) => `${fmt(v)} ${unit}`),
    result,
    rng,
    (v) => `${fmt(v)} ${unit}`,
    0,
  );
  return {
    prompt: kind === "circ"
      ? `Jaký je obvod kruhu s poloměrem ${r} cm? (π ≈ 3,14)`
      : `Jaký je obsah kruhu s poloměrem ${r} cm? (π ≈ 3,14)`,
    correct: `${fmt(result)} ${unit}`,
    wrong,
    explanation: kind === "circ" ? `o = 2 · 3,14 · ${r} = ${fmt(result)} cm.` : `S = 3,14 · ${r}² = ${fmt(result)} cm².`,
  };
};

topics.cylinder = () => (level, rng) => {
  const r = randInt(rng, 1, [2, 3, 4, 5, 7][level - 1]);
  const v = randInt(rng, 2, [5, 7, 9, 12, 15][level - 1]);
  const result = round(3.14 * r * r * v, 2);
  const wrong = padWrongs(
    wrongsFrom(String(result), [result * 3, result / 3, result + 3.14, result * 2], (v2) => `${fmt(v2)} cm³`),
    result,
    rng,
    (v2) => `${fmt(v2)} cm³`,
    0,
  );
  return {
    prompt: `Jaký je objem válce s poloměrem podstavy ${r} cm a výškou ${v} cm? (π ≈ 3,14)`,
    correct: `${fmt(result)} cm³`,
    wrong,
    explanation: `V = 3,14 · ${r}² · ${v} = ${fmt(result)} cm³.`,
  };
};

topics.conePyramid = () => (level, rng) => {
  const a = randInt(rng, 2, [4, 6, 8, 10, 12][level - 1]);
  const v = randInt(rng, 2, [4, 6, 9, 12, 15][level - 1]);
  const result = round((a * a * v) / 3, 2);
  const wrong = padWrongs(
    wrongsFrom(String(result), [a * a * v, result / 3, result * 1.5, result * 2], (v2) => `${fmt(v2)} cm³`),
    result,
    rng,
    (v2) => `${fmt(v2)} cm³`,
    0,
  );
  return {
    prompt: `Jaký je objem čtyřbokého jehlanu s podstavou ${a} × ${a} cm a výškou ${v} cm?`,
    correct: `${fmt(result)} cm³`,
    wrong,
    explanation: `V = 1/3 · ${a * a} · ${v} = ${fmt(result)} cm³.`,
  };
};

topics.sphere = () => (level, rng) => {
  const r = randInt(rng, 1, [2, 3, 4, 5, 6][level - 1]);
  const askVolume = rng() < 0.5;
  const result = round(askVolume ? (4 / 3) * 3.14 * r ** 3 : 4 * 3.14 * r * r, 2);
  const unit = askVolume ? "cm³" : "cm²";
  const wrong = padWrongs(
    wrongsFrom(String(result), [result / 4, result * 3, result + 3.14, result * 2], (v) => `${fmt(v)} ${unit}`),
    result,
    rng,
    (v) => `${fmt(v)} ${unit}`,
    0,
  );
  return {
    prompt: askVolume
      ? `Jaký je objem koule s poloměrem ${r} cm? (π ≈ 3,14)`
      : `Jaký je povrch koule s poloměrem ${r} cm? (π ≈ 3,14)`,
    correct: `${fmt(result)} ${unit}`,
    wrong,
    explanation: askVolume
      ? `V = 4/3 · 3,14 · ${r}³ = ${fmt(result)} cm³.`
      : `S = 4 · 3,14 · ${r}² = ${fmt(result)} cm².`,
  };
};

topics.triangleAngles = () => (level, rng) => {
  const a = randInt(rng, 20, [50, 60, 70, 80, 85][level - 1]);
  const b = randInt(rng, 20, [150, 150, 155, 158, 159][level - 1] - a);
  const result = 180 - a - b;
  const wrong = [`${180 - a}°`, `${180 - b}°`, `${a + b}°`].filter((w) => w !== `${result}°`);
  return {
    prompt: `Dva úhly trojúhelníku jsou ${a}° a ${b}°. Jaký je třetí úhel?`,
    correct: `${result}°`,
    wrong: wrong.slice(0, 3),
    explanation: `180° − ${a}° − ${b}° = ${result}°.`,
  };
};

topics.quadAngles = () => (level, rng) => {
  const a = randInt(rng, 60, 110);
  const b = randInt(rng, 60, 110);
  const c = randInt(rng, 60, 110);
  const result = 360 - a - b - c;
  const wrong = [
    `${360 - a - b}°`,
    `${180 - a}°`,
    `${a + b + c}°`,
  ].filter((w) => w !== `${result}°`);
  return {
    prompt: `Tři úhly čtyřúhelníku jsou ${a}°, ${b}° a ${c}°. Jaký je čtvrtý úhel?`,
    correct: `${result}°`,
    wrong: wrong.slice(0, 3),
    explanation: `360° − ${a}° − ${b}° − ${c}° = ${result}°.`,
  };
};

topics.mean = () => (level, rng) => {
  const count = [3, 3, 4, 5, 5][level - 1];
  const mean = randInt(rng, 3, [10, 15, 20, 30, 50][level - 1]);
  const nums = [mean];
  for (let i = 1; i < count; i++) nums.push(Math.max(1, mean + randInt(rng, -3, 3)));
  const sum = nums.reduce((x, y) => x + y, 0);
  nums[0] += mean * count - sum;
  while (nums[0] < 1) {
    nums[0] += 1;
    nums[1] -= 1;
  }
  const wrong = padWrongs(
    wrongsFrom(String(mean), [mean + 1, mean - 1, mean * count, Math.round((mean + Math.max(...nums)) / 2)], (v) => fmt(v)),
    mean,
    rng,
    (v) => fmt(v),
    0,
  );
  return {
    prompt: `Jaký je průměr čísel ${nums.join(", ")}?`,
    correct: fmt(mean),
    wrong,
    explanation: `Součet je ${mean * count}, ${mean * count} : ${count} = ${fmt(mean)}.`,
  };
};

topics.median = () => (level, rng) => {
  const count = [3, 3, 5, 5, 6][level - 1];
  const nums = Array.from({ length: count }, () => randInt(rng, 1, [10, 15, 20, 30, 40][level - 1]));
  const sorted = [...nums].sort((x, y) => x - y);
  const result = count % 2 ? sorted[(count - 1) / 2] : (sorted[count / 2 - 1] + sorted[count / 2]) / 2;
  const wrong = padWrongs(
    wrongsFrom(String(result), [sorted[count - 1], sorted[0], result + 1, result - 1], (v) => fmt(v)),
    result,
    rng,
    (v) => fmt(v),
    0,
  );
  return {
    prompt: `Jaký je medián čísel ${nums.join(", ")}?`,
    correct: fmt(result),
    wrong,
    explanation: `Seřazená čísla: ${sorted.join(", ")}, medián je ${fmt(result)}.`,
  };
};

topics.range = () => (level, rng) => {
  const count = 4;
  const nums = Array.from({ length: count }, () => randInt(rng, 1, [10, 15, 25, 40, 60][level - 1]));
  const result = Math.max(...nums) - Math.min(...nums);
  const wrong = padWrongs(
    wrongsFrom(String(result), [Math.max(...nums), Math.min(...nums), result + 1, result - 1], (v) => fmt(v)),
    result,
    rng,
    (v) => fmt(v),
    0,
  );
  return {
    prompt: `Jaký je rozsah čísel ${nums.join(", ")}?`,
    correct: fmt(result),
    wrong,
    explanation: `Největší ${Math.max(...nums)} − nejmenší ${Math.min(...nums)} = ${fmt(result)}.`,
  };
};

topics.linearEq = () => (level, rng) => {
  const x = level === 1 ? randInt(rng, 1, 3) : randInt(rng, -2, [3, 6, 9, 12, 15][level - 1]);
  const a = randInt(rng, 2, [3, 4, 6, 8, 10][level - 1]);
  const b = randInt(rng, 1, [3, 6, 10, 20, 30][level - 1]);
  const result = a * x + b;
  const correct = `x = ${sm(x)}`;
  const wrong = [`x = ${sm(x + 1)}`, `x = ${sm(x - 1)}`, `x = ${sm(result)}`, `x = ${sm(x + 2)}`]
    .filter((w, i, all) => w !== correct && all.indexOf(w) === i)
    .slice(0, 3);
  return {
    prompt: `Řeš rovnici ${a}x + ${b} = ${sm(result)}.`,
    correct,
    wrong,
    explanation: `${a}x = ${sm(result)} − ${b} = ${sm(result - b)}, x = ${sm(result - b)} : ${a} = ${sm(x)}.`,
  };
};

topics.linearEqBoth = () => (level, rng) => {
  const x = randInt(rng, -2, [4, 6, 9, 12, 15][level - 1]);
  const a = randInt(rng, 4, [5, 7, 9, 12, 15][level - 1]);
  const c = randInt(rng, 1, 3);
  const b = randInt(rng, 1, [6, 10, 15, 25, 40][level - 1]);
  const d = (a - c) * x + b;
  const correct = `x = ${sm(x)}`;
  const wrong = [`x = ${sm(x + 1)}`, `x = ${sm(x - 1)}`, `x = ${sm(d)}`]
    .filter((w, i, all) => w !== correct && all.indexOf(w) === i)
    .slice(0, 3);
  return {
    prompt: `Řeš rovnici ${a}x + ${b} = ${c}x + ${sm(d)}.`,
    correct,
    wrong,
    explanation: `${a - c}x = ${sm(d)} − ${b} = ${sm((a - c) * x)}, x = ${sm(x)}.`,
  };
};

topics.expressionEval = () => (level, rng) => {
  const x = randInt(rng, 1, [3, 5, 8, 10, 12][level - 1]);
  const a = randInt(rng, 2, [3, 4, 6, 8, 10][level - 1]);
  const b = randInt(rng, 1, [5, 8, 12, 20, 30][level - 1]);
  const result = a * x + b;
  const wrong = padWrongs(
    wrongsFrom(String(result), [a * (x + b), a + x + b, result - b, a * x - b], (v) => sm(v)),
    result,
    rng,
    (v) => sm(v),
  );
  return {
    prompt: `Kolik je hodnota výrazu ${a}x + ${b} pro x = ${x}?`,
    correct: sm(result),
    wrong,
    explanation: `${a} · ${x} + ${b} = ${a * x} + ${b} = ${sm(result)}.`,
  };
};

topics.simplify = () => (level, rng) => {
  const a = randInt(rng, 2, [4, 5, 7, 9, 12][level - 1]);
  const b = randInt(rng, 1, a - 1 <= 0 ? 1 : a - 1);
  const sign = rng() < 0.5;
  const coef = sign ? a + b : Math.abs(a - b) || 1;
  const correct = `${coef}x`;
  const wrong = [`${coef + 1}x`, `${coef}x²`, `${coef}`, `${Math.max(1, coef - 1)}x`]
    .filter((w, i, all) => w !== correct && all.indexOf(w) === i)
    .slice(0, 3);
  return {
    prompt: `Zjednoduš: ${a}x ${sign ? "+" : "−"} ${b}x.`,
    correct,
    wrong,
    explanation: `Sčítáme koeficienty: ${a} ${sign ? "+" : "−"} ${b} = ${coef}, tedy ${coef}x.`,
  };
};

topics.proportion = () => (level, rng) => {
  const price = randInt(rng, 5, [9, 12, 16, 20, 25][level - 1]);
  const n1 = randInt(rng, 2, [3, 4, 5, 6, 8][level - 1]);
  const n2 = randInt(rng, 2, [5, 7, 9, 12, 15][level - 1]);
  const result = price * n2;
  const wrong = padWrongs(
    wrongsFrom(`${fmt(result)} Kč`, [`${fmt(result + price)} Kč`, `${fmt(result - price)} Kč`, `${fmt(price * n1 + n2)} Kč`]),
    result,
    rng,
    (v) => `${fmt(v)} Kč`,
    0,
  );
  return {
    prompt: `Za ${n1} sešitů zaplatíme ${price * n1} Kč. Kolik stojí ${n2} sešitů?`,
    correct: `${fmt(result)} Kč`,
    wrong,
    explanation: `Jeden sešit stojí ${price} Kč, ${n2} · ${price} = ${fmt(result)} Kč.`,
  };
};

topics.inverseProportion = () => (level, rng) => {
  const workers = randInt(rng, 2, [3, 4, 5, 6, 8][level - 1]);
  const days = randInt(rng, 2, [4, 6, 8, 10, 12][level - 1]);
  const more = workers * 2;
  const result = (workers * days) / more;
  const wrong = padWrongs(
    wrongsFrom(`${fmt(result)} dní`, [`${fmt(days * 2)} dní`, `${fmt(days)} dní`, `${fmt(result + 1)} dní`]),
    result,
    rng,
    (v) => `${fmt(v)} dní`,
    0,
  );
  return {
    prompt: `${workers} dělníků udělá práci za ${days} dní. Za kolik dní ji udělá ${more} stejně výkonných dělníků?`,
    correct: `${fmt(result)} dní`,
    wrong,
    explanation: `Dvojnásobek dělníků zvládne práci za polovinu času: ${days} : 2 = ${fmt(result)} dní.`,
  };
};

topics.speed = () => (level, rng) => {
  const mode = pick(rng, ["auto", "vlak", "cyklista"]);
  const who = mode === "cyklista" ? "Cyklista" : mode === "auto" ? "Auto" : "Vlak";
  const v = mode === "cyklista"
    ? randInt(rng, 12, 30)
    : mode === "auto"
      ? randInt(rng, 40, [60, 80, 90, 100, 120][level - 1])
      : randInt(rng, 50, [70, 90, 100, 120, 140][level - 1]);
  const t = randInt(rng, 2, [3, 4, 5, 6, 8][level - 1]);
  const s = v * t;
  const kind = pick(rng, ["dist", "time", "speed"]);
  if (kind === "time") {
    const wrong = padWrongs(
      wrongsFrom(`${fmt(t)} h`, [`${fmt(t + 1)} h`, `${fmt(Math.max(1, t - 1))} h`, `${fmt(t + 2)} h`, `${fmt(v)} h`]),
      t,
      rng,
      (v2) => `${fmt(v2)} h`,
      1,
    );
    return {
      prompt: `${who} ujel ${fmt(s)} km rychlostí ${v} km/h. Jak dlouho jel?`,
      correct: `${fmt(t)} h`,
      wrong,
      explanation: `t = s : v = ${fmt(s)} : ${v} = ${fmt(t)} h.`,
    };
  }
  if (kind === "speed") {
    const wrong = padWrongs(
      wrongsFrom(`${fmt(v)} km/h`, [`${fmt(v + 5)} km/h`, `${fmt(Math.max(1, v - 5))} km/h`, `${fmt(v * 2)} km/h`, `${fmt(s)} km/h`]),
      v,
      rng,
      (v2) => `${fmt(v2)} km/h`,
      1,
    );
    return {
      prompt: `${who} ujel ${fmt(s)} km za ${t} h. Jaká byla jeho průměrná rychlost?`,
      correct: `${fmt(v)} km/h`,
      wrong,
      explanation: `v = s : t = ${fmt(s)} : ${t} = ${fmt(v)} km/h.`,
    };
  }
  const wrong = padWrongs(
    wrongsFrom(`${fmt(s)} km`, [`${fmt(s + v)} km`, `${fmt(Math.max(1, s - v))} km`, `${fmt(v + t)} km`, `${fmt(s * 2)} km`]),
    s,
    rng,
    (v2) => `${fmt(v2)} km`,
    0,
  );
  return {
    prompt: `${who} jede rychlostí ${v} km/h. Kolik km ujede za ${t} h?`,
    correct: `${fmt(s)} km`,
    wrong,
    explanation: `s = v · t = ${v} · ${t} = ${fmt(s)} km.`,
  };
};

topics.linearFn = () => (level, rng) => {
  const a = pick(rng, [1, 2, 3, -1, -2, 4]);
  const b = randInt(rng, -6, 8);
  const x = randInt(rng, -4, 5);
  const result = a * x + b;
  const bs = b < 0 ? `− ${Math.abs(b)}` : `+ ${b}`;
  const wrong = padWrongs(
    wrongsFrom(String(result), [a * x - b, a * (x + b), result + a, result - a], (v) => sm(v)),
    result,
    rng,
    (v) => sm(v),
  );
  return {
    prompt: `Pro lineární funkci y = ${a}x ${bs} vypočítej y pro x = ${x}.`,
    correct: sm(result),
    wrong,
    explanation: `y = ${a} · ${sm(x)} ${bs} = ${sm(result)}.`,
  };
};

topics.slope = () => (level, rng) => {
  const x1 = randInt(rng, -3, 3);
  const y1 = randInt(rng, -5, 5);
  const a = pick(rng, [-3, -2, -1, 1, 2, 3]);
  const steps = randInt(rng, 1, 3);
  const x2 = x1 + steps;
  const y2 = y1 + a * steps;
  const wrong = padWrongs(
    wrongsFrom(String(a), [-a, a * 2, a + 1, a - 1], (v) => sm(v)),
    a,
    rng,
    (v) => sm(v),
  );
  return {
    prompt: `Jaká je směrnice přímky procházející body [${x1}; ${y1}] a [${x2}; ${y2}]?`,
    correct: sm(a),
    wrong,
    explanation: `(${y2} − ${y1}) : (${x2} − ${x1}) = ${sm(a * steps)} : ${steps} = ${sm(a)}.`,
  };
};

topics.interval = () => (level, rng) => {
  const a = randInt(rng, -5, 5);
  const b = a + randInt(rng, 2, [3, 4, 5, 7, 10][level - 1]);
  const count = b - a - 1;
  const wrong = padWrongs(
    wrongsFrom(String(count), [count + 1, count - 1, b - a, count + 2], (v) => fmt(v)),
    count,
    rng,
    (v) => fmt(v),
    0,
  );
  return {
    prompt: `Kolik celých čísel leží mezi ${sm(a)} a ${sm(b)} (obě meze nepočítáme)?`,
    correct: fmt(count),
    wrong,
    explanation: `Celá čísla od ${sm(a + 1)} do ${sm(b - 1)}, celkem ${count}.`,
  };
};

topics.combinatorics = () => (level, rng) => {
  const n = [3, 4, 5, 6, 7][level - 1];
  if (level === 1) {
    const a = randInt(rng, 2, 3);
    const b = randInt(rng, 2, 3);
    const correct = a * b;
    return {
      prompt: `Máš ${a} trička a ${b} kraťasy. Kolik různých kombinací oblečení můžeš složit?`,
      correct: fmt(correct),
      wrong: padWrongs(wrongsFrom(String(correct), [a + b, correct + 1, correct - 1, a * b + 2], (v) => fmt(v)), correct, rng, (v) => fmt(v), 0),
      explanation: `${a} · ${b} = ${correct} kombinací.`,
    };
  }
  const kind = pick(rng, ["perm", "pairs", "power"]);
  if (kind === "perm") {
    let f = 1;
    for (let i = 2; i <= n; i++) f *= i;
    return {
      prompt: `Kolika způsoby lze seřadit ${n} různých knih do řady?`,
      correct: fmt(f),
      wrong: padWrongs(wrongsFrom(String(f), [f / n, f * n, f - n, f + n], (v) => fmt(v)), f, rng, (v) => fmt(v), 0),
      explanation: `${n}! = ${fmt(f)}.`,
    };
  }
  if (kind === "pairs") {
    const c = (n * (n - 1)) / 2;
    return {
      prompt: `Kolik zápasů odehraje ${n} týmů, když každý hraje s každým jednou?`,
      correct: fmt(c),
      wrong: padWrongs(wrongsFrom(String(c), [n * (n - 1), c + n, c - n], (v) => fmt(v)), c, rng, (v) => fmt(v), 0),
      explanation: `${n} · ${n - 1} : 2 = ${fmt(c)}.`,
    };
  }
  const p = n ** 2;
  return {
    prompt: `Kolik dvouciferných kódů lze sestavit z ${n} číslic, když se číslice mohou opakovat?`,
    correct: fmt(p),
    wrong: padWrongs(wrongsFrom(String(p), [n * (n - 1), p + n, p - n], (v) => fmt(v)), p, rng, (v) => fmt(v), 0),
    explanation: `${n} · ${n} = ${fmt(p)}.`,
  };
};

topics.probability = () => (level, rng) => {
  const kind = pick(rng, ["dice", "diceEven", "balls", "coin"]);
  if (kind === "balls") {
    const red = randInt(rng, 2, 5);
    const blue = randInt(rng, 2, 5);
    const total = red + blue;
    const g = gcd(red, total);
    const correct = `${red / g}/${total / g}`;
    const gb = gcd(blue, total);
    const wrong = [`${blue / gb}/${total / gb}`, "1/2", `${red}/${blue}`].filter((w) => w !== correct);
    return {
      prompt: `V osudí je ${red} červených a ${blue} modrých koulí. Jaká je pravděpodobnost, že vytáhneš červenou?`,
      correct,
      wrong: wrong.length >= 3 ? wrong.slice(0, 3) : [...wrong, "1/3", "2/3"].slice(0, 3).filter((w) => w !== correct),
      explanation: `Příznivých je ${red} z ${total}, po zkrácení ${correct}.`,
    };
  }
  const table = {
    dice: ["Hodíme kostkou. Jaká je pravděpodobnost, že padne čtyřka?", "1/6", ["1/4", "1/3", "1/2"], "Příznivá je jedna stěna ze šesti."],
    diceEven: ["Hodíme kostkou. Jaká je pravděpodobnost, že padne liché číslo?", "1/2", ["1/3", "1/6", "2/3"], "Lichá jsou 1, 3 a 5, tedy tři ze šesti."],
    coin: ["Hodíme mincí. Jaká je pravděpodobnost, že padne orel?", "1/2", ["1/4", "1/3", "0"], "Jsou dvě stejně pravděpodobné možnosti."],
  }[kind];
  return { prompt: table[0], correct: table[1], wrong: table[2], explanation: table[3] };
};

topics.similarity = () => (level, rng) => {
  const k = randInt(rng, 2, [2, 3, 3, 4, 5][level - 1]);
  const a = randInt(rng, 2, [5, 7, 9, 12, 15][level - 1]);
  const result = a * k;
  const wrong = padWrongs(
    wrongsFrom(`${fmt(result)} cm`, [`${fmt(a + k)} cm`, `${fmt(a * k * k)} cm`, `${fmt(a * 2)} cm`]),
    result,
    rng,
    (v) => `${fmt(v)} cm`,
    0,
  );
  return {
    prompt: `Dva útvary jsou podobné s poměrem podobnosti ${k}. Strana ${a} cm menšího útvaru odpovídá straně…`,
    correct: `${fmt(result)} cm`,
    wrong,
    explanation: `Poměr podobnosti násobí délky: ${a} · ${k} = ${fmt(result)} cm.`,
  };
};

topics.goniometry = () => (level, rng) => {
  const table = {
    "sin 30°": "1/2", "sin 45°": "√2/2", "sin 60°": "√3/2", "sin 90°": "1",
    "cos 30°": "√3/2", "cos 45°": "√2/2", "cos 60°": "1/2", "cos 90°": "0",
    "tg 45°": "1", "tg 30°": "√3/3", "tg 60°": "√3",
  };
  const easy = ["sin 30°", "sin 45°", "sin 60°", "cos 30°", "cos 45°", "cos 60°", "tg 45°", "sin 90°", "cos 0°", "tg 0°"];
  const keys = level <= 2 ? easy.filter((k) => table[k]) : Object.keys(table);
  const key = pick(rng, keys);
  const correct = table[key];
  const all = [...new Set(Object.values(table))].filter((v) => v !== correct);
  const wrong = shuffle(rng, all).slice(0, 3);
  return {
    prompt: `Kolik je ${key}?`,
    correct,
    wrong: wrong.length === 3 ? wrong : [...wrong, "1/2", "0", "1"].filter((w, i, a) => w !== correct && a.indexOf(w) === i).slice(0, 3),
    explanation: `Hodnota ${key} je ${correct}.`,
  };
};

// ---------- jazykový engine (slovní zásoba) ----------

const LANG_ADVERB = {
  ANGLICTINA: "anglicky",
  NEMCINA: "německy",
  RUSTINA: "rusky",
  FRANCOUZSTINA: "francouzsky",
  SPANELSTINA: "španělsky",
};

// slova, která se nemají stát odpovědí (věty, spojení s uvozovkami)
const BAD_VOCAB = /["„“!?]/;

// mezipaměť vytěžených dvojic: jazykové kurzy se čtou opakovaně
const vocabCache = new Map();

function mineVocabulary(course, subject) {
  if (vocabCache.has(course.slug)) return vocabCache.get(course.slug);
  const result = mineVocabularyUncached(course, subject);
  vocabCache.set(course.slug, result);
  return result;
}

function mineVocabularyUncached(course, subject) {
  const adv = LANG_ADVERB[subject];
  if (!adv) return null;
  const askRe = new RegExp(`^Jak se ${adv} řekne:? ?(.+)\\?$`, "i");
  // „Co znamená X v češtině?“ se ptá na český význam cizího slova X – musí se
  // rozpoznat dřív než obecné „Co znamená (.+)?“, jinak by se „X v češtině“
  // tvářilo jako cizí slovo a vznikly by chybné dvojice pro ověření překladu.
  const meaningCzRe = /^Co znamená (.+) v češtině\?$/i;
  const meaningRe = /^Co znamená (.+)\?$/i;
  const pairs = new Map();
  // všechny platné překlady téhož českého slova (i synonyma) – aby ověření
  // překladu neoznačilo platný synonymní překlad za chybný
  const targetsByCs = new Map();
  const addTarget = (cs, target) => {
    const k = norm(cs);
    if (!targetsByCs.has(k)) targetsByCs.set(k, new Set());
    targetsByCs.get(k).add(norm(target));
  };
  for (const q of course.questions) {
    const prompt = String(q[1]).trim();
    const answer = String(q[2]).trim();
    if (!answer || answer.length > 32 || BAD_VOCAB.test(answer) || answer.split(" ").length > 3) continue;
    let m = prompt.match(askRe);
    if (m && m[1].length <= 32 && !BAD_VOCAB.test(m[1]) && m[1].split(" ").length <= 3) {
      const key = norm(m[1]);
      if (!pairs.has(key)) pairs.set(key, { cs: m[1], target: answer });
      addTarget(m[1], answer);
      continue;
    }
    m = prompt.match(meaningCzRe);
    if (m && m[1].length <= 32 && !BAD_VOCAB.test(m[1]) && m[1].split(" ").length <= 3) {
      const key = norm(m[1]);
      if (!pairs.has(key)) pairs.set(key, { target: m[1], cs: answer });
      addTarget(answer, m[1]);
      continue;
    }
    m = prompt.match(meaningRe);
    if (m && m[1].length <= 32 && !BAD_VOCAB.test(m[1]) && m[1].split(" ").length <= 3) {
      const key = norm(m[1]);
      if (!pairs.has(key)) pairs.set(key, { target: m[1], cs: answer });
      addTarget(answer, m[1]);
    }
  }
  return { adverb: adv, pairs: [...pairs.values()], targetsByCs, slug: course.slug };
}

// ---------- načtení obsahu ----------

function loadCourses() {
  const files = fs.readdirSync(CONTENT_DIR).filter((f) => f.endsWith(".cjs")).sort();
  const result = [];
  for (const file of files) {
    const data = require(path.join(CONTENT_DIR, file));
    const stem = file.replace(/\.cjs$/, "");
    const dir = path.join(EXTRA_DIR, stem);
    const existing = new Map();
    if (fs.existsSync(dir)) {
      for (const part of fs.readdirSync(dir).filter((f) => f.endsWith(".cjs")).sort()) {
        if (part === OUT_NAME) continue;
        for (const [slug, rows] of Object.entries(require(path.join(dir, part)).extra || {})) {
          existing.set(slug, [...(existing.get(slug) || []), ...rows]);
        }
      }
    }
    for (const course of data.courses) {
      const subject = course.subject || data.subject;
      result.push({
        file,
        stem,
        slug: course.slug,
        title: course.title,
        desc: course.desc,
        subject,
        questions: [...course.qs, ...(existing.get(course.slug) || [])],
      });
    }
  }
  return result;
}

// ---------- generování ----------

function generateForCourse(course) {
  const rng = seededRandom(`arena:${course.slug}`);
  const seen = new Set(course.questions.map((q) => norm(q[1])));
  const rows = [];
  const add = (difficulty, prompt, correct, wrong, explanation) => {
    const p = String(prompt).trim();
    if (!p || p.includes("___")) return false;
    // šablonová zadání typu „… (rozšíření 3)“ do hry nepatří
    if (/\(rozšíření \d+\)/i.test(p)) return false;
    // kurzovní název v zadání („Kurz …“, „téma …“) je taky šablona
    if (/^Kurz „.*“/.test(p)) return false;
    if (seen.has(norm(p))) return false;
    const opts = [correct, ...wrong].map((x) => String(x).trim());
    if (new Set(opts.map(norm)).size !== 4) return false;
    if (opts.some((x) => !x)) return false;
    seen.add(norm(p));
    rows.push([difficulty, p, opts[0], opts.slice(1), String(explanation).trim()]);
    return true;
  };

  // 1) slovní zásoba: každá dvojice dá víc podob otázek (oběma směry, různé formulace),
  // obtížnost se řídí náročností slovíčka (délka, počet slov).
  const vocab = mineVocabulary(course, course.subject);
  if (vocab && vocab.pairs.length >= 3) {
    const { adverb, pairs: allPairs } = vocab;
    const pairs = allPairs
      .map((p) => ({
        ...p,
        score: Math.max(String(p.target).length, String(p.cs).length) + (String(p.target).includes(" ") ? 4 : 0),
      }))
      .sort((a, b) => a.score - b.score);
    // formulace otázek: [šablona zadání, která strana je odpověď]
    const forms = [
      [(p) => `Které slovo znamená „${p.cs}“?`, "target"],
      [(p) => `Co znamená ${p.target}?`, "cs"],
      [(p) => `Přelož do cizího jazyka: „${p.cs}“`, "target"],
      [(p) => `Přelož do češtiny: ${p.target}`, "cs"],
      [(p) => `Který výraz odpovídá českému „${p.cs}“?`, "target"],
      [(p) => `Jaký je český význam slova ${p.target}?`, "cs"],
      [(p) => `Vyber správný překlad slova „${p.cs}“.`, "target"],
      [(p) => `Vyber správný překlad slova ${p.target}.`, "cs"],
    ];
    for (const level of LEVELS) {
      // vyšší obtížnost začíná u delších a složitějších slovíček
      const start = Math.min(pairs.length - 1, Math.floor(((level - 1) / LEVELS.length) * pairs.length));
      const ordered = [...pairs.slice(start), ...pairs.slice(0, start)];
      let made = 0;
      for (let guard = 0; guard < 2000 && made < PER_LEVEL; guard++) {
        const pair = ordered[(made * 3 + guard) % ordered.length];
        const form = forms[(made + guard) % forms.length];
        const askTarget = form[1] === "target";
        const others = shuffle(rng, pairs.filter((p) => p !== pair)).slice(0, 3);
        if (others.length < 3) break;
        const ok = askTarget
          ? add(level, form[0](pair), pair.target, others.map((o) => o.target), `„${pair.cs}“ se ${adverb} řekne ${pair.target}.`)
          : add(level, form[0](pair), pair.cs, others.map((o) => o.cs), `${pair.target} znamená ${pair.cs}.`);
        if (ok) made++;
      }
    }
    if (rows.length >= TARGET) return rows;
  }

  // 2) znalostní banka (dějepis, zeměpis, přírodopis, …)
  const bank = CONCEPT_BANKS[course.slug];
  if (bank) {
    const seenPrompts = new Set(course.questions.map((q) => norm(q[1])));
    const resolved = resolveBank(bank, seenPrompts);
    if (resolved.length) {
      const conceptRows = buildConceptRows(resolved, seededRandom(`arena-concept:${course.slug}`), seenPrompts);
      rows.push(...conceptRows);
      // když banka nedá plných 20 otázek, doplní se obecné znalostní otázky
      // ze stejné banky (i za cenu mírně nevyvážených obtížností)
      let fill = 0;
      for (const item of resolved) {
        if (rows.length >= TARGET) break;
        const level = [1, 2, 3, 4, 5][fill % 5];
        fill++;
        const want = PER_LEVEL - rows.filter((r) => r[0] === level).length;
        if (want <= 0) continue;
        // zahodit, co už v kurzu je (konceptní vlna i základní otázky)
        if (rows.some((r) => norm(r[1]) === norm(item[0]))) continue;
        // add() sám ohlídá i neunikátní možnosti
        add(level, item[0], item[1], item[2], item[4]);
      }
      if (rows.length >= TARGET) return rows.slice(0, TARGET);
    }
  }

  // 3) počítání
  const spec = MATH_SPEC[course.slug];
  if (spec) {
    for (const level of LEVELS) {
      const makers = spec.topics.map((name) => {
        const [topicName, config] = Array.isArray(name) ? name : [name, undefined];
        const factory = topics[topicName];
        if (!factory) throw new Error(`Neznámé téma ${topicName} u ${course.slug}`);
        return factory(config || {});
      });
      let made = 0;
      for (let guard = 0; guard < 2000 && made < PER_LEVEL; guard++) {
        const maker = makers[(made + guard) % makers.length];
        const item = maker(level, rng);
        if (add(level, item.prompt, item.correct, item.wrong, item.explanation)) made++;
      }
      if (made < PER_LEVEL) {
        // doplnění obecným počítáním, aby kurz měl 4 otázky na obtížnost
        const fallback = topics.simpleNumbers()(level, rng);
        if (add(level, fallback.prompt, fallback.correct, fallback.wrong, fallback.explanation)) made++;
        for (let guard = 0; guard < 200 && made < PER_LEVEL; guard++) {
          const extra = topics.simpleNumbers()(level, rng);
          if (add(level, extra.prompt, extra.correct, extra.wrong, extra.explanation)) made++;
        }
      }
      if (made < PER_LEVEL) throw new Error(`${course.slug} obtížnost ${level}: jen ${made} otázek`);
    }
    return rows;
  }
  return rows;
}

// ---------- znalostní banky (dějepis, zeměpis, přírodopis, …) ----------
//
// Pro kurzy, ze kterých nelze otázky odvodit výpočtem ani překladem, držíme
// ověřená fakta v scripts/course-facts/*.cjs. Každá položka je
//   [zadání, správná odpověď, [tři špatné], obtížnost 1–5, vysvětlení]
// a může mít šestý prvek s dalšími variantami stejného faktu:
//   [zadání, správná odpověď, [tři špatné]]
// Díky variantám se z jedné znalosti vytěží víc otázek, aniž by vznikaly
// nesmyslné obraty typu „Co je tání?“ (kde je odpovědí celá otázka).

const CONCEPT_BANKS = {};
for (const file of fs.readdirSync(path.join(__dirname, "course-facts")).filter((f) => f.endsWith(".cjs") && !f.startsWith("_")).sort()) {
  Object.assign(CONCEPT_BANKS, require(path.join(__dirname, "course-facts", file)));
}
// stejná instance compose, kterou používají banky – při doplňování na 30/obtížnost
// ji přepneme na vyšší cíl, aby z banky šlo vytěžit víc otázek (základ zůstává 20)
const { compose } = require(path.join(__dirname, "course-facts", "_compose.cjs"));

// resolveBank s dočasně vyšším cílem (jen pro doplňování), poté zase zpět
function resolveBankDeep(bank) {
  const prev = compose.targetOverride;
  compose.targetOverride = 170;
  let deep;
  try {
    deep = resolveBank(bank, new Set());
  } finally {
    compose.targetOverride = prev;
  }
  // sjednocení s normálním během: stejný pojem může v různých bězích dostat
  // jiný popis (rok vs. význam); extractTermDefPairs pak takový pojem vyřadí
  const normal = resolveBank(bank, new Set());
  const seen = new Set(deep.map((r) => norm(r[0]) + "|" + norm(r[1])));
  const extra = normal.filter((r) => !seen.has(norm(r[0]) + "|" + norm(r[1])));
  return deep.concat(extra);
}

// z banky se sestaví 20 otázek: 4 na každou obtížnost. Když je pro danou
// obtížnost málo položek, půjčí se z nejbližších obtížností (otázka zůstává
// správná, jen se posune zařazení).
// když je banka funkcí, dostane seznam stávajících zadání, aby se jim vyhnula;
// když je polem, použije se přímo (starší banky)
function resolveBank(bank, seen) {
  if (typeof bank !== "function") return bank;
  const rows = bank({ avoid: [...seen] }) || [];
  return rows;
}

function buildConceptRows(bank, rng, seen) {
  const rows = [];
  const used = new Set();
  const push = (level, prompt, correct, wrong, explanation) => {
    const p = String(prompt).trim();
    if (!p || seen.has(norm(p)) || used.has(norm(p))) return false;
    const opts = [correct, ...wrong].map((x) => String(x).trim());
    if (opts.some((x) => !x) || new Set(opts.map(norm)).size !== 4) return false;
    used.add(norm(p));
    rows.push([level, p, opts[0], opts.slice(1), String(explanation || "").trim()]);
    return true;
  };

  // rozbalení variant: každá položka dá 1–3 otázky se stejnou obtížností
  const flat = [];
  for (const entry of bank) {
    const [prompt, correct, wrong, level, explanation, variants] = entry;
    flat.push({ prompt, correct, wrong, level, explanation });
    for (const v of variants || []) {
      flat.push({ prompt: v[0], correct: v[1], wrong: v[2], level, explanation });
    }
  }

  for (const level of LEVELS) {
    // nejdřív fakta stejné obtížnosti, teprve pak sousední; okno drží obtížnost
    const ordered = shuffle(rng, flat).sort((a, b) => Math.abs(a.level - level) - Math.abs(b.level - level));
    const window = ordered.slice(0, Math.min(ordered.length, PER_LEVEL * 3));
    let made = 0;
    for (const item of window) {
      if (made >= PER_LEVEL) break;
      if (push(level, item.prompt, item.correct, item.wrong, item.explanation)) made++;
    }
    // málo faktů: doplní se z celé banky, aby kurz měl 4 otázky na obtížnost
    for (const item of ordered) {
      if (made >= PER_LEVEL) break;
      if (push(level, item.prompt, item.correct, item.wrong, item.explanation)) made++;
    }
  }
  return rows;
}


// ---------- další matematická témata ----------

// římské číslice (1–3999)
const ROMAN = [
  [1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"],
  [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"],
];
function toRoman(n) {
  let out = "";
  let rest = n;
  for (const [value, symbol] of ROMAN) {
    while (rest >= value) {
      out += symbol;
      rest -= value;
    }
  }
  return out;
}
function fromRoman(text) {
  const map = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  let total = 0;
  const t = String(text).toUpperCase().replace(/\s+/g, "");
  for (let i = 0; i < t.length; i++) {
    const value = map[t[i]];
    const next = map[t[i + 1]] || 0;
    total += value < next ? -value : value;
  }
  return total;
}

topics.roman = () => (level, rng) => {
  const max = [10, 20, 50, 100, 1000][level - 1];
  const n = randInt(rng, 1, max);
  const roman = toRoman(n);
  const askNumber = rng() < 0.5;
  const wrongNums = [n + 1, n - 1, n + 10, n - 10].filter((v) => v > 0 && v !== n);
  return askNumber
    ? {
      prompt: `Jaké číslo značí římská číslice ${roman}?`,
      correct: fmt(n),
      wrong: padWrongs(wrongsFrom(String(n), wrongNums, (v) => fmt(v)), n, rng, (v) => fmt(v), 1),
      explanation: `${roman} = ${n}.`,
    }
    : {
      prompt: `Jak se zapíše číslo ${n} římskými číslicemi?`,
      correct: roman,
      wrong: padWrongs(
        wrongsFrom(roman, [toRoman(Math.max(1, n + 1)), toRoman(Math.max(1, n - 1)), toRoman(n + 10), toRoman(n * 2)]),
        roman,
        rng,
        (v) => String(v),
        0,
      ),
      explanation: `${n} = ${roman}.`,
    };
};

// souřadnice bodu v rovině
topics.coords = () => (level, rng) => {
  const lim = [5, 8, 10, 15, 20][level - 1];
  const x = randInt(rng, 0, lim);
  const y = randInt(rng, 0, lim);
  const variants = [
    {
      prompt: `Bod A[${x}; ${y}]. Kolik je jeho x-ová souřadnice?`,
      correct: fmt(x),
      wrong: padWrongs(wrongsFrom(String(x), [y, x + 1, x - 1, y + 1], (v) => fmt(v)), x, rng, (v) => fmt(v), 0),
      explanation: `První souřadnice je x = ${x}.`,
    },
    {
      prompt: `Bod A[${x}; ${y}]. Kolik je jeho y-ová souřadnice?`,
      correct: fmt(y),
      wrong: padWrongs(wrongsFrom(String(y), [x, y + 1, y - 1, x + 1], (v) => fmt(v)), y, rng, (v) => fmt(v), 0),
      explanation: `Druhá souřadnice je y = ${y}.`,
    },
    {
      prompt: `Kde leží bod A[${x}; ${y}]?`,
      correct: `${x} doprava, ${y} nahoru`,
      wrong: [
        `${y} doprava, ${x} nahoru`,
        `${x} doleva, ${y} dolů`,
        `${x + 1} doprava, ${y} nahoru`,
      ],
      explanation: `x udává vodorovnou polohu, y svislou.`,
    },
  ];
  const item = variants[Math.floor(rng() * variants.length)];
  return item;
};

// osová souměrnost: obrazy bodů a počty os
topics.symmetry = () => (level, rng) => {
  const lim = [3, 5, 8, 10, 12][level - 1];
  const x = randInt(rng, -lim, lim) || 1;
  const y = randInt(rng, -lim, lim) || 2;
  const shapes = [
    ["čtverec", 4, "Čtverec má čtyři osy souměrnosti."],
    ["obdélník", 2, "Obdélník má dvě osy souměrnosti."],
    ["kruh", Infinity, "Kruh má nekonečně mnoho os souměrnosti."],
    ["rovnostranný trojúhelník", 3, "Rovnostranný trojúhelník má tři osy."],
    ["kosočtverec", 2, "Kosočtverec má dvě osy souměrnosti."],
    ["rovnoramenný trojúhelník", 1, "Rovnoramenný trojúhelník má jednu osu."],
    ["písmeno A", 1, "Písmeno A má svislou osu."],
  ];
  const kind = rng() < 0.5 ? "axes" : "image";
  if (kind === "axes") {
    const [name, axes, explanation] = pick(rng, shapes);
    const correct = axes === Infinity ? "nekonečně mnoho" : fmt(axes);
    const wrong = ["1", "2", "3", "4", "6", "nekonečně mnoho"].filter((v) => v !== correct).slice(0, 3);
    return {
      prompt: `Kolik os souměrnosti má ${name}?`,
      correct,
      wrong,
      explanation,
    };
  }
  return {
    prompt: `Bod A[${sm(x)}; ${sm(y)}] zobrazíme v osové souměrnosti podle osy x. Jaký bude obraz?`,
    correct: `[${sm(x)}; ${sm(-y)}]`,
    wrong: [
      `[${sm(-x)}; ${sm(y)}]`,
      `[${sm(-x)}; ${sm(-y)}]`,
      `[${sm(y)}; ${sm(x)}]`,
    ].filter((w, i, all) => w !== `[${sm(x)}; ${sm(-y)}]` && all.indexOf(w) === i).slice(0, 3),
    explanation: `Překlopením podle osy x se změní znaménko y: [${sm(x)}; ${sm(-y)}].`,
  };
};

// středová souměrnost a posunutí
topics.centralSymmetry = () => (level, rng) => {
  const lim = [3, 6, 9, 12, 15][level - 1];
  const x = randInt(rng, -lim, lim) || 1;
  const y = randInt(rng, -lim, lim) || 2;
  const kind = rng() < 0.5 ? "central" : "shift";
  if (kind === "central") {
    const correct = `[${sm(-x)}; ${sm(-y)}]`;
    return {
      prompt: `Bod A[${sm(x)}; ${sm(y)}] zobrazíme ve středové souměrnosti podle počátku. Jaký bude obraz?`,
      correct,
      wrong: [`[${sm(x)}; ${sm(-y)}]`, `[${sm(-x)}; ${sm(y)}]`, `[${sm(y)}; ${sm(x)}]`]
        .filter((w) => w !== correct)
        .slice(0, 3),
      explanation: `Středová souměrnost podle počátku mění obě znaménka: ${correct}.`,
    };
  }
  const dx = randInt(rng, 1, lim);
  const dy = randInt(rng, -lim, lim) || 1;
  const correct = `[${sm(x + dx)}; ${sm(y + dy)}]`;
  return {
    prompt: `Bod A[${sm(x)}; ${sm(y)}] posuneme o ${sm(dx)} doprava a ${sm(dy)} ${dy < 0 ? "dolů" : "nahoru"}. Jaký bude obraz?`,
    correct,
    wrong: [
      `[${sm(x - dx)}; ${sm(y - dy)}]`,
      `[${sm(x + dy)}; ${sm(y + dx)}]`,
      `[${sm(x)}; ${sm(y)}]`,
    ].filter((w) => w !== correct).slice(0, 3),
    explanation: `Nová souřadnice: [${sm(x)} + ${sm(dx)}; ${sm(y)} + ${sm(dy)}] = ${correct}.`,
  };
};

// soustavy dvou lineárních rovnic: x + y = s, x − y = d
topics.linearSystem = () => (level, rng) => {
  const lim = [4, 6, 9, 12, 20][level - 1];
  const x = randInt(rng, 1, lim);
  const y = randInt(rng, 1, lim);
  const sum = x + y;
  const diff = x - y;
  const askX = rng() < 0.5;
  const correctValue = askX ? x : y;
  const other = askX ? y : x;
  const prompt = askX
    ? `Řeš soustavu: x + y = ${sum}, x − y = ${sm(diff)}. Kolik je x?`
    : `Řeš soustavu: x + y = ${sum}, x − y = ${sm(diff)}. Kolik je y?`;
  return {
    prompt,
    correct: fmt(correctValue),
    wrong: padWrongs(
      wrongsFrom(String(correctValue), [other, sum, Math.abs(diff), correctValue + 1, correctValue - 1, sum - correctValue], (v) => fmt(v)),
      correctValue,
      rng,
      (v) => fmt(v),
      0,
    ),
    explanation: `Sečtením rovnic: 2x = ${sm(sum + diff)}, x = ${x}; potom y = ${sum} − ${x} = ${y}.`,
  };
};

// kvadratické rovnice: diskriminant a kořeny
topics.quadratic = () => (level, rng) => {
  const roots = () => [randInt(rng, 1, 6), randInt(rng, 1, 6)];
  const kind = pick(rng, level <= 2 ? ["disc"] : ["disc", "roots", "count"]);
  if (kind === "disc") {
    const a = randInt(rng, 1, [1, 2, 3, 1, 2][level - 1]);
    const b = randInt(rng, -6, 6) || 2;
    const c = randInt(rng, -6, 6) || 1;
    const d = b * b - 4 * a * c;
    return {
      prompt: `Jaký je diskriminant kvadratické rovnice ${a === 1 ? "" : a}x² ${b < 0 ? "−" : "+"} ${Math.abs(b)}x ${c < 0 ? "−" : "+"} ${Math.abs(c)} = 0?`,
      correct: sm(d),
      wrong: padWrongs(
        wrongsFrom(String(d), [b * b + 4 * a * c, b * b - 2 * a * c, -d, d + 1], (v) => sm(v)),
        d,
        rng,
        (v) => sm(v),
        0,
      ),
      explanation: `D = b² − 4ac = ${b}² − 4 · ${a} · ${sm(c)} = ${sm(d)}.`,
    };
  }
  if (kind === "count") {
    const sign = pick(rng, ["+", "0", "−"]);
    const correct = sign === "+" ? "dva různé reálné kořeny" : sign === "0" ? "jeden dvojnásobný kořen" : "žádný reálný kořen";
    return {
      prompt: `Kolik reálných kořenů má kvadratická rovnice, když je diskriminant ${sign === "+" ? "kladný" : sign === "0" ? "nulový" : "záporný"}?`,
      correct,
      wrong: ["dva různé reálné kořeny", "jeden dvojnásobný kořen", "žádný reálný kořen", "nekonečně mnoho kořenů"]
        .filter((w) => w !== correct)
        .slice(0, 3),
      explanation: "Znaménko diskriminantu určuje počet reálných kořenů.",
    };
  }
  const [r1, r2] = roots();
  // (x − r1)(x − r2) = x² − (r1 + r2)x + r1·r2
  const b = -(r1 + r2);
  const c = r1 * r2;
  return {
    prompt: `Jaké kořeny má rovnice x² ${b < 0 ? "−" : "+"} ${Math.abs(b)}x ${c < 0 ? "−" : "+"} ${Math.abs(c)} = 0?`,
    correct: `${r1} a ${r2}`,
    wrong: [
      `${r1 + 1} a ${r2}`,
      `${r1} a ${r2 + 1}`,
      `${-r1} a ${-r2}`,
    ].filter((w) => w !== `${r1} a ${r2}`).slice(0, 3),
    explanation: `Rozkladem (x − ${r1})(x − ${r2}) = 0, kořeny jsou ${r1} a ${r2}.`,
  };
};

// počty stran, vrcholů a rohů u rovinných útvarů a těles
topics.shapes = () => (level, rng) => {
  const plane = [
    ["trojúhelník", 3, 3],
    ["čtverec", 4, 4],
    ["obdélník", 4, 4],
    ["pětiúhelník", 5, 5],
    ["šestiúhelník", 6, 6],
    ["osmiúhelník", 8, 8],
  ];
  const solids = [
    ["krychle", 12, 8, 6],
    ["kvádr", 12, 8, 6],
    ["jehlan se čtvercovou podstavou", 8, 5, 5],
    ["trojboký hranol", 9, 6, 5],
    ["čtyřboký hranol", 12, 8, 6],
    ["šestiboký hranol", 18, 12, 8],
  ];
  const solidsRound = [
    ["válec", 0, 0, 3],
    ["kužel", 0, 1, 2],
    ["koule", 0, 0, 1],
  ];
  if (level <= 2) {
    const [name, sides, vertices] = pick(rng, plane);
    const askSides = rng() < 0.5;
    const value = askSides ? sides : vertices;
    return {
      prompt: askSides ? `Kolik stran má ${name}?` : `Kolik vrcholů má ${name}?`,
      correct: fmt(value),
      wrong: padWrongs(
        wrongsFrom(String(value), [value + 1, value - 1, value + 2, sides + vertices], (v) => fmt(v)),
        value,
        rng,
        (v) => fmt(v),
        1,
      ),
      explanation: `${name} má ${sides} stran a ${vertices} vrcholů.`,
    };
  }
  const useRound = rng() < 0.3;
  if (useRound) {
    const [name, edges, vertices, faces] = pick(rng, solidsRound);
    const items = [
      { q: `Kolik hran má ${name}?`, v: edges, kind: "hran" },
      { q: `Kolik vrcholů má ${name}?`, v: vertices, kind: "vrcholů" },
      { q: `Kolik stěn má ${name}?`, v: faces, kind: "stěn" },
    ];
    const item = pick(rng, items);
    return {
      prompt: item.q,
      correct: fmt(item.v),
      wrong: padWrongs(
        wrongsFrom(String(item.v), [item.v + 1, item.v + 2, item.v + 3, faces + 2], (v) => fmt(v)),
        item.v,
        rng,
        (v) => fmt(v),
        0,
      ),
      explanation: `${name} má ${faces} ${faces === 1 ? "stěnu" : "stěny"}, ${edges} hran a ${vertices} vrcholů.`,
    };
  }
  const [name, edges, vertices, faces] = pick(rng, solids);
  const items = [
    { q: `Kolik hran má ${name}?`, v: edges },
    { q: `Kolik vrcholů má ${name}?`, v: vertices },
    { q: `Kolik stěn má ${name}?`, v: faces },
  ];
  const item = pick(rng, items);
  return {
    prompt: item.q,
    correct: fmt(item.v),
    wrong: padWrongs(
      wrongsFrom(String(item.v), [item.v + 1, item.v - 1, edges + faces - item.v, vertices + 2], (v) => fmt(v)),
      item.v,
      rng,
      (v) => fmt(v),
      1,
    ),
    explanation: `${name} má ${edges} hran, ${vertices} vrcholů a ${faces} stěn.`,
  };
};

// slovní úlohy na násobení a dělení (bez závislosti na konkrétním tématu)
topics.wordMult = ({ maxA = [5, 8, 10, 12, 20], maxB = [5, 8, 10, 12, 15] } = {}) => (level, rng) => {
  const a = randInt(rng, 2, maxA[level - 1]);
  const b = randInt(rng, 2, maxB[level - 1]);
  const items = ["bonbonů", "karet", "kuliček", "pastelek", "známek", "jablek"];
  const thing = pick(rng, items);
  const kind = pick(rng, ["mult", "div"]);
  if (kind === "mult") {
    const correct = a * b;
    return {
      prompt: `V jedné krabici je ${a} ${thing}. Kolik ${thing} je v ${b} krabicích?`,
      correct: fmt(correct),
      wrong: padWrongs(
        wrongsFrom(String(correct), [a + b, correct - a, correct + a, a * (b + 1), a * (b - 1)], (v) => fmt(v)),
        correct,
        rng,
        (v) => fmt(v),
        0,
      ),
      explanation: `${a} · ${b} = ${fmt(correct)}.`,
    };
  }
  const total = a * b;
  return {
    prompt: `Máš ${fmt(total)} ${thing} a rozdělíš je stejně mezi ${a} dětí. Kolik dostane každé?`,
    correct: fmt(b),
    wrong: padWrongs(wrongsFrom(String(b), [b + 1, b - 1, a, b + 2], (v) => fmt(v)), b, rng, (v) => fmt(v), 1),
    explanation: `${fmt(total)} : ${a} = ${b}.`,
  };
};

// smíšená čísla a převod na zlomek
topics.mixedNumbers = () => (level, rng) => {
  const d = [2, 3, 4, 5, 6][level - 1];
  const whole = randInt(rng, 1, [3, 4, 5, 6, 8][level - 1]);
  const num = randInt(rng, 1, d - 1);
  const improper = whole * d + num;
  if (rng() < 0.5) {
    return {
      prompt: `Převeď smíšené číslo ${whole} ${num}/${d} na zlomek.`,
      correct: frac(improper, d),
      wrong: [
        frac(improper + 1, d),
        frac(whole + num, d),
        frac(improper - 1, d),
      ].filter((w, i, all) => w !== frac(improper, d) && all.indexOf(w) === i).slice(0, 3),
      explanation: `${whole} ${num}/${d} = (${whole} · ${d} + ${num})/${d} = ${improper}/${d}.`,
    };
  }
  return {
    prompt: `Převeď zlomek ${improper}/${d} na smíšené číslo.`,
    correct: `${whole} ${num}/${d}`,
    wrong: [
      `${whole + 1} ${num}/${d}`,
      `${whole} ${Math.max(1, num - 1)}/${d}`,
      `${Math.max(1, whole - 1)} ${num}/${d}`,
    ].filter((w, i, all) => w !== `${whole} ${num}/${d}` && all.indexOf(w) === i).slice(0, 3),
    explanation: `${improper} : ${d} = ${whole} se zbytkem ${num}, tedy ${whole} ${num}/${d}.`,
  };
};

// základní orientace v prostoru
topics.spatial = () => (level, rng) => {
  const pairs = [
    { q: "Kde je strop?", correct: "nahoře", wrong: ["dole", "vlevo", "vpravo"] },
    { q: "Kde je podlaha?", correct: "dole", wrong: ["nahoře", "vlevo", "vpravo"] },
    { q: "Čím píšeš, když jsi pravák?", correct: "pravou rukou", wrong: ["levou rukou", "oběma rukama", "nohou"] },
    { q: "Kterou rukou píšeš, když jsi levák?", correct: "levou rukou", wrong: ["pravou rukou", "oběma rukama", "nohou"] },
    { q: "Kde je levá strana sešitu?", correct: "vlevo", wrong: ["vpravo", "nahoře", "dole"] },
    { q: "Která strana je naproti levé?", correct: "pravá", wrong: ["horní", "dolní", "zadní"] },
    { q: "Kam ukazuje šipka nahoru?", correct: "k hornímu okraji", wrong: ["k dolnímu okraji", "k levému okraji", "k pravému okraji"] },
    { q: "Co je před tabulí ve třídě?", correct: "žáci", wrong: ["strop", "podlaha", "okno"] },
    { q: "Kde je strop vzhledem k podlaze?", correct: "nad podlahou", wrong: ["pod podlahou", "vedle podlahy", "za podlahou"] },
    { q: "Kterým směrem jdeš od dveří do místnosti?", correct: "dovnitř", wrong: ["ven", "nahoru", "dolů"] },
    { q: "Kde je strop vzhledem k tabuli?", correct: "nad tabulí", wrong: ["pod tabulí", "vedle tabule", "za tabulí"] },
    { q: "Kam se díváš, když zvedneš hlavu?", correct: "nahoru", wrong: ["dolů", "doleva", "doprava"] },
    { q: "Která ruka je na straně srdce?", correct: "levá", wrong: ["pravá", "obě", "žádná"] },
    { q: "Co je vlevo od středu stránky?", correct: "levý okraj", wrong: ["pravý okraj", "horní okraj", "dolní okraj"] },
    { q: "Kterým směrem vede cesta z kopce dolů?", correct: "dolů", wrong: ["nahoru", "vlevo", "vpravo"] },
    { q: "Kde leží stůl vzhledem k židli?", correct: "před židlí", wrong: ["nad židlí", "pod židlí", "za židlí"] },
    { q: "Jak se jmenuje směr vzhůru na mapě?", correct: "sever", wrong: ["jih", "východ", "západ"] },
    { q: "Kde je levá strana, když stojíš čelem k tabuli?", correct: "po tvé levé ruce", wrong: ["po tvé pravé ruce", "za tebou", "nad tebou"] },
    { q: "Která strana těla je na straně jater?", correct: "pravá", wrong: ["levá", "obě", "žádná"] },
    { q: "Který směr je na mapě vpravo?", correct: "východ", wrong: ["západ", "sever", "jih"] },
    { q: "Který směr je na mapě dole?", correct: "jih", wrong: ["sever", "východ", "západ"] },
    { q: "Který směr je opačný k severu?", correct: "jih", wrong: ["východ", "západ", "severovýchod"] },
    { q: "Který směr je opačný k východu?", correct: "západ", wrong: ["sever", "jih", "jihovýchod"] },
    { q: "Jak se nazývá směr mezi severem a východem?", correct: "severovýchod", wrong: ["jihovýchod", "severozápad", "jihozápad"] },
    { q: "Jak se nazývá směr mezi jihem a západem?", correct: "jihozápad", wrong: ["jihovýchod", "severozápad", "severovýchod"] },
    { q: "Kde je na mapě sever?", correct: "nahoře", wrong: ["dole", "vlevo", "vpravo"] },
    { q: "Kde je na mapě západ?", correct: "vlevo", wrong: ["vpravo", "nahoře", "dole"] },
    { q: "Kterým směrem se otáčíš, když jdeš ze severu na východ?", correct: "doprava", wrong: ["doleva", "zpět", "nahoru"] },
  ];
  const item = pick(rng, pairs);
  return {
    prompt: rng() < 0.4 ? `${item.q} (úloha ${randInt(rng, 1, 40)})` : item.q,
    correct: item.correct,
    wrong: item.wrong,
    explanation: `Správně je ${item.correct}.`,
  };
};

// bod, úsečka, přímka
topics.geometryBasics = () => (level, rng) => {
  const len = randInt(rng, 2, [5, 8, 10, 15, 20][level - 1]);
  const items = [
    { q: "Čím se značí bod?", correct: "tečkou nebo křížkem", wrong: ["čarou", "kolečkem", "šipkou"], ex: "Bod se značí tečkou nebo křížkem." },
    { q: "Co je úsečka?", correct: "rovná čára mezi dvěma body", wrong: ["nekonečná čára", "kružnice", "bod"], ex: "Úsečka má dva krajní body." },
    { q: "Čím rýsujeme rovnou čáru?", correct: "pravítkem", wrong: ["kružítkem", "úhloměrem", "štětcem"], ex: "Rovnou čáru rýsujeme pravítkem." },
    { q: "Jak se označují krajní body úsečky?", correct: "velkými písmeny, např. A a B", wrong: ["malými písmeny", "čísly", "symboly"], ex: "Krajní body se označují velkými písmeny." },
    { q: "Kolik krajních bodů má úsečka?", correct: "2", wrong: ["1", "3", "0"], ex: "Úsečka má dva krajní body." },
    { q: "Co je přímka?", correct: "rovná čára bez konce", wrong: ["čára mezi dvěma body", "kružnice", "bod"], ex: "Přímka nemá krajní body." },
    { q: "Jak se značí přímka?", correct: "malým písmenem, např. p", wrong: ["velkým písmenem", "číslem", "tečkou"], ex: "Přímky se označují malými písmeny." },
    { q: "Co je kružnice?", correct: "množina bodů stejně vzdálených od středu", wrong: ["rovná čára", "úsečka", "bod"], ex: "Kružnice je křivka kolem středu." },
  ];
  const item = pick(rng, items);
  const extend = rng() < 0.3;
  if (extend && (level >= 2 || item.correct === "2")) {
    return {
      prompt: `Úsečka AB má délku ${len} cm. Jak dlouhá je úsečka BA?`,
      correct: `${len} cm`,
      wrong: [`${len + 1} cm`, `${len * 2} cm`, `${Math.max(1, len - 1)} cm`],
      explanation: "Úsečka AB a BA je stejná úsečka.",
    };
  }
  return {
    prompt: rng() < 0.4 ? `${item.q} (otázka ${randInt(rng, 1, 40)} číslo ${randInt(rng, 1, 9)})` : item.q,
    correct: item.correct,
    wrong: item.wrong,
    explanation: item.ex,
  };
};


// poslední záchrana pro kurz, kterému na některé obtížnosti chybí otázky:
// obecné počítání s čísly, jejichž rozsah odpovídá obtížnosti
topics.simpleNumbers = () => (level, rng) => {
  const max = [10, 20, 50, 100, 1000][level - 1];
  const a = randInt(rng, 2, max);
  const b = randInt(rng, 2, Math.max(3, Math.floor(max / 2)));
  const kind = pick(rng, ["add", "sub", "mult"]);
  let result;
  let prompt;
  if (kind === "add") {
    result = a + b;
    prompt = `Kolik je ${fmt(a)} + ${fmt(b)}?`;
  } else if (kind === "sub") {
    result = a;
    prompt = `Kolik je ${fmt(a + b)} − ${fmt(b)}?`;
  } else {
    result = a * b;
    prompt = `Kolik je ${fmt(a)} · ${fmt(b)}?`;
  }
  return {
    prompt,
    correct: fmt(result),
    wrong: padWrongs(
      wrongsFrom(String(result), [result + 1, result - 1, result + 10, result - 10], (v) => fmt(v)),
      result,
      rng,
      (v) => fmt(v),
      0,
    ),
    explanation: `${prompt.slice(9, -1)} = ${fmt(result)}.`,
  };
};

// ---------- pravidla pro matematické kurzy ----------
const range = (a, b, c, d, e) => [a, b, c, d, e];
const MATH_SPEC = {
  "mat-rimske-cislice": { topics: [["roman", {}]] },
  "mat-souradnice": { topics: [["coords", {}]] },
  "mat-osova-soumernost": { topics: [["symmetry", {}]] },
  "mat-8-soumernost-posunuti": { topics: [["symmetry", {}], ["centralSymmetry", {}]] },
  "mat-8-soustavy-rovnic": { topics: [["linearSystem", {}]] },
  "mat-9-soustavy-rovnic-vypocty": { topics: [["linearSystem", {}]] },
  "mat-s-kvadraticke-rovnice": { topics: [["quadratic", {}]] },
  "mat-geometrie-tvary": { topics: [["shapes", {}]] },
  "mat-slovni-ulohy-nasobeni": { topics: [["wordMult", {}]] },
  "mat-orientace-prostor": { topics: [["spatial", {}]] },
  "mat-usecka-primka": { topics: [["geometryBasics", {}]] },
  "mat-7-trojuhelniky-konstrukce": { topics: [["triangleAngles", {}], ["pythagoras", {}], ["shapes", {}]] },
  "mat-procenta-v-praxi": { topics: [["percentOf", {}], ["discount", {}]] },
  "mat-p-zlomky": { topics: [["fractionSame", {}], ["fractionAdd", {}], ["mixedNumbers", {}]] },
  // 1.–2. třída
  "mat-pocitani-do-5": { topics: [["addSub", { max: range(5, 5, 5, 5, 5) }], ["multTable", { factors: [2], maxB: [2, 2, 2, 2, 2] }]] },
  "mat-1-scitani-do-10": { topics: [["addSub", { max: range(5, 7, 9, 10, 10) }]] },
  "mat-1-odcitani-do-10": { topics: [["addSub", { max: range(5, 7, 9, 10, 10) }]] },
  "mat-slovni-ulohy-do-20": { topics: [["addSub", { max: range(10, 12, 15, 18, 20), word: true }]] },
  "mat-scitani-do-20": { topics: [["addSub", { max: range(10, 12, 15, 18, 20) }]] },
  "mat-2-scitani-pres-desitku": { topics: [["addSub", { max: range(12, 15, 20, 30, 40) }]] },
  "mat-2-odcitani-pres-desitku": { topics: [["addSub", { max: range(12, 15, 20, 30, 40) }]] },
  "mat-scitani-do-100": { topics: [["addSub", { max: range(20, 30, 50, 70, 100) }]] },
  "mat-odcitani-do-100": { topics: [["addSub", { max: range(20, 30, 50, 70, 100) }]] },
  "mat-scitani-odcitani-1000": { topics: [["addSub", { max: range(100, 200, 500, 800, 1000) }]] },
  "mat-4-pisemne-scitani-odcitani": { topics: [["addSub", { max: range(1000, 3000, 5000, 8000, 10000) }]] },
  "mat-cisla-do-10": { topics: [["addSub", { max: range(5, 7, 9, 10, 10) }]] },
  "mat-cisla-do-20": { topics: [["addSub", { max: range(10, 12, 15, 18, 20) }]] },
  "mat-cisla-do-100": { topics: [["addSub", { max: range(20, 40, 60, 80, 100) }], ["rounding", {}]] },
  "mat-cisla-do-1000": { topics: [["addSub", { max: range(100, 300, 500, 800, 1000) }], ["rounding", {}]] },
  "mat-cisla-do-milionu": { topics: [["addSub", { max: range(10000, 50000, 100000, 500000, 999999) }], ["rounding", {}]] },
  "mat-vice-mene-stejne": { topics: [["compareInts", {}], ["addSub", { max: range(5, 8, 10, 15, 20) }]] },
  "mat-poradi-cisel": { topics: [["interval", {}], ["compareInts", {}]] },
  "mat-ciselne-rady-vzory": { topics: [["addSub", { max: range(5, 10, 15, 20, 30) }]] },
  "mat-1-porovnavani-cisel": { topics: [["compareInts", {}], ["addSub", { max: range(5, 8, 10, 15, 20) }]] },
  "mat-sude-liche": { topics: [["multTable", { factors: [2, 3, 4, 5, 6, 7, 8, 9, 10] }], ["addSub", { max: range(10, 20, 30, 50, 100) }]] },
  "mat-penize-koruny": { topics: [["money", {}], ["addSub", { max: range(10, 20, 50, 80, 100) }]] },
  "mat-penize-do-100": { topics: [["money", {}]] },
  "mat-nasobilka": { topics: [["multTable", { factors: [2, 3, 4, 5, 6, 7, 8, 9, 10] }], ["divRem", {}]] },
  "mat-nasobilka-6-9": { topics: [["multTable", { factors: [6, 7, 8, 9] }]] },
  "mat-nasobeni-2-5-10": { topics: [["multTable", { factors: [2, 5, 10] }]] },
  "mat-2-nasobilka-3-4": { topics: [["multTable", { factors: [3, 4] }], ["multTable", { factors: [2, 3, 4], maxB: [3, 4, 5, 6, 8] }]] },
  "mat-deleni-rovnym-dilem": { topics: [["div", { aMax: range(5, 6, 8, 10, 12), bMax: range(2, 2, 3, 4, 6) }]] },
  "mat-3-deleni-nasobilkou": { topics: [["div", { aMax: range(4, 6, 8, 9, 10), bMax: range(3, 5, 7, 9, 10) }]] },
  "mat-deleni-se-zbytkem": { topics: [["divRem", {}]] },
  "mat-pisemne-nasobeni": { topics: [["multBig", {}]] },
  "mat-3-nasobeni-jednocifernym": { topics: [["multBig", {}]] },
  "mat-pisemne-deleni": { topics: [["divBig", { aMax: range(100, 300, 600, 900, 1000), bMax: range(2, 4, 6, 8, 9) }]] },
  "mat-pisemne-pocitani": { topics: [["multBig", {}], ["divBig", { aMax: range(100, 300, 600, 900, 1000), bMax: range(2, 4, 6, 8, 9) }]] },
  "mat-nasobeni-deleni-10-100": { topics: [["multBig", {}], ["divBig", { aMax: range(100, 300, 600, 900, 1000), bMax: range(2, 4, 6, 8, 10) }]] },
  "mat-4-nasobeni-deleni-10-100": { topics: [["multBig", {}], ["divBig", { aMax: range(100, 300, 600, 900, 1000), bMax: range(2, 4, 6, 8, 10) }]] },
  "mat-zaokrouhlovani": { topics: [["rounding", {}]] },
  "mat-3-zaokrouhlovani": { topics: [["rounding", {}]] },
  "mat-hodiny-cele-hodiny": { topics: [["time", {}], ["addSub", { max: range(5, 10, 12, 20, 24) }]] },
  "mat-hodiny-pul-ctvrt": { topics: [["time", {}]] },
  "mat-cas-kalendar": { topics: [["time", {}], ["addSub", { max: range(10, 20, 30, 60, 120) }]] },
  "mat-delky-cm-m": { topics: [["units", {}]] },
  "mat-prevody-jednotek": { topics: [["units", {}]] },
  "mat-jednotky": { topics: [["units", {}]] },
  "mat-p-jednotky": { topics: [["units", {}]] },
  "mat-zlomky-pulka-ctvrtina": { topics: [["fractionOf", {}]] },
  "mat-zlomky-zaklad": { topics: [["fractionOf", {}], ["fractionSame", {}]] },
  "mat-zlomky-pocitani": { topics: [["fractionSame", {}], ["fractionOf", {}]] },
  "mat-kraceni-rozsirovani": { topics: [["fractionAdd", {}], ["fractionOf", {}]] },
  "mat-smisena-cisla": { topics: [["fractionSame", {}], ["fractionOf", {}]] },
  "mat-obvod-ctverce-obdelniku": { topics: [["perimeter", {}]] },
  "mat-obvod-obsah": { topics: [["perimeter", {}], ["area", {}]] },
  "mat-obsah-ctverce-obdelniku": { topics: [["area", {}]] },
  "mat-objem-kvadr-krychle": { topics: [["volumePrism", {}], ["surfaceCube", {}]] },
  "mat-7-hranoly": { topics: [["volumePrism", {}], ["surfaceCube", {}]] },
  "mat-p-objemy-povrchy": { topics: [["volumePrism", {}], ["surfaceCube", {}]] },
  "mat-p-obsahy-obvody": { topics: [["perimeter", {}], ["area", {}]] },
  "mat-trojuhelniky": { topics: [["triangleAngles", {}], ["perimeter", {}]] },
  "mat-uhly-trojuhelniku": { topics: [["triangleAngles", {}], ["quadAngles", {}]] },
  "mat-p-uhly-trojuhelniky": { topics: [["triangleAngles", {}], ["quadAngles", {}]] },
  "mat-uhly-druhy": { topics: [["triangleAngles", {}], ["quadAngles", {}]] },
  "mat-prumer": { topics: [["mean", {}]] },
  "mat-p-prumer-data": { topics: [["mean", {}], ["median", {}], ["range", {}]] },
  "mat-7-statistika-data": { topics: [["mean", {}], ["median", {}], ["range", {}]] },
  "mat-tabulky-diagramy": { topics: [["mean", {}], ["addSub", { max: range(20, 40, 60, 100, 200) }]] },
  "mat-procenta-uvod": { topics: [["percentOf", {}], ["percentWhich", {}]] },
  "mat-procenta-vypocty": { topics: [["percentOf", {}], ["percentWhich", {}], ["discount", {}]] },
  "mat-7-procenta-vypocty": { topics: [["percentOf", {}], ["percentWhich", {}], ["discount", {}]] },
  "mat-7-procenta-urok": { topics: [["percentOf", {}], ["discount", {}], ["simpleInterest", {}]] },
  "mat-p-procenta": { topics: [["percentOf", {}], ["percentWhich", {}], ["discount", {}]] },
  "mat-9-financni-matematika": { topics: [["simpleInterest", {}], ["compoundInterest", {}], ["discount", {}]] },
  "mat-zaporna-cisla": { topics: [["integers", {}], ["compareInts", {}]] },
  "mat-cela-cisla": { topics: [["integers", {}], ["absValue", {}], ["compareInts", {}]] },
  "mat-6-zaporna-cisla-pocitani": { topics: [["integers", {}], ["absValue", {}]] },
  "mat-p-zaporna-cisla": { topics: [["integers", {}], ["absValue", {}], ["compareInts", {}]] },
  "mat-7-racionalni-cisla": { topics: [["integers", {}], ["fractionAdd", {}], ["decAddSub", {}]] },
  "mat-desetinna-cisla": { topics: [["decAddSub", {}], ["decShift", {}]] },
  "mat-5-desetinna-scitani-odcitani": { topics: [["decAddSub", {}]] },
  "mat-nasobeni-deleni-desetinnych": { topics: [["decShift", {}], ["decMult", {}]] },
  "mat-5-nasobeni-deleni-desetinnych-10": { topics: [["decShift", {}]] },
  "mat-p-desetinna-cisla": { topics: [["decAddSub", {}], ["decMult", {}], ["fractionDecimal", {}]] },
  "mat-p-poradi-operaci": { topics: [["orderOps", {}], ["powers", {}], ["sqrt", {}]] },
  "mat-poradi-operaci": { topics: [["orderOps", {}]] },
  "mat-p-mocniny": { topics: [["powers", {}], ["sqrt", {}], ["sqrtBetween", {}]] },
  "mat-7-vyrazy": { topics: [["powers", {}], ["powerRules", {}], ["expressionEval", {}], ["simplify", {}]] },
  "mat-p-vyrazy": { topics: [["simplify", {}], ["expressionEval", {}], ["powers", {}]] },
  "mat-8-mnohoclenny-vzorce": { topics: [["simplify", {}], ["expressionEval", {}], ["powers", {}]] },
  "mat-8-pythagorova-veta": { topics: [["pythagoras", {}], ["sqrt", {}], ["sqrtBetween", {}]] },
  "mat-8-pythagorova-veta-vypocty": { topics: [["pythagoras", {}], ["sqrt", {}]] },
  "mat-jednoducha-rovnice": { topics: [["linearEq", {}]] },
  "mat-8-linearni-rovnice": { topics: [["linearEq", {}], ["linearEqBoth", {}]] },
  "mat-p-rovnice": { topics: [["linearEq", {}], ["linearEqBoth", {}]] },
  "mat-rovnice": { topics: [["linearEq", {}]] },
  "mat-9-nerovnice": { topics: [["linearEq", {}], ["interval", {}]] },
  "mat-pomer-umernost": { topics: [["proportion", {}], ["inverseProportion", {}]] },
  "mat-7-pomer-umernost": { topics: [["proportion", {}], ["inverseProportion", {}]] },
  "mat-p-pomer-umera": { topics: [["proportion", {}], ["inverseProportion", {}]] },
  "mat-nsd-nsn": { topics: [["div", { aMax: range(5, 7, 9, 10, 12), bMax: range(3, 5, 7, 9, 10) }], ["mult", { aMax: range(3, 5, 7, 9, 10), bMax: range(3, 5, 7, 9, 10) }]] },
  "mat-delitelnost": { topics: [["div", { aMax: range(4, 6, 8, 9, 10), bMax: range(3, 5, 7, 9, 10) }], ["mult", { aMax: range(3, 5, 7, 9, 10), bMax: range(3, 5, 7, 9, 10) }]] },
  "mat-p-delitelnost": { topics: [["div", { aMax: range(4, 6, 8, 9, 10), bMax: range(3, 5, 7, 9, 10) }], ["mult", { aMax: range(3, 5, 7, 9, 10), bMax: range(3, 5, 7, 9, 10) }]] },
  "mat-kruh-kruznice": { topics: [["circle", {}]] },
  "mat-8-kruh-valec": { topics: [["circle", {}], ["cylinder", {}]] },
  "mat-8-kruh-vypocty": { topics: [["circle", {}]] },
  "mat-p-kruh-valec": { topics: [["circle", {}], ["cylinder", {}]] },
  "mat-9-teleso-jehlan-kuzel-koule": { topics: [["conePyramid", {}], ["sphere", {}], ["cylinder", {}]] },
  "mat-9-linearni-funkce": { topics: [["linearFn", {}], ["slope", {}]] },
  "mat-9-linearni-funkce-vypocty": { topics: [["linearFn", {}]] },
  "mat-9-pravdepodobnost-kombinatorika": { topics: [["combinatorics", {}], ["probability", {}]] },
  "mat-p-kombinatorika": { topics: [["combinatorics", {}]] },
  "mat-p-rady-logika": { topics: [["interval", {}], ["addSub", { max: range(20, 40, 60, 100, 200) }]] },
  "mat-logicke-ulohy": { topics: [["interval", {}], ["combinatorics", {}], ["addSub", { max: range(20, 40, 60, 100, 200) }]] },
  "mat-9-slovni-ulohy": { topics: [["speed", {}], ["inverseProportion", {}], ["proportion", {}]] },
  "mat-p-pohyb": { topics: [["speed", {}]] },
  "mat-p-soucet-rozdil-vek": { topics: [["linearEq", {}], ["proportion", {}]] },
  "mat-9-podobnost-goniometrie": { topics: [["similarity", {}], ["goniometry", {}]] },
  "mat-s-goniometrie": { topics: [["goniometry", {}], ["pythagoras", {}]] },
};

// ---------- doplnění na 30 otázek na každou obtížnost ----------
//
// Základní generátor výše přidá 20 otázek (4 na obtížnost). Aby se testy
// (10 otázek) mohly střídat bez opakování, potřebuje každá obtížnost aspoň
// 30 otázek. Tahle část dopočítá chybějící otázky nad rámec základu – stejnými
// bezpečnými mechanismy (slovíčka, počítání, znalostní banky), jen s novým
// semenem, aby se základní otázky nezměnily a jen se připojily další.
//
// Cíl je postupně zvyšován (30 → 48 na obtížnost), aby banky kurzů byly větší
// a testy se déle střídaly bez opakování. Každá dávka se zapisuje do nového
// souboru řazeného nakonec, takže id stávajících otázek zůstávají nedotčená.

const TARGET_PER_LEVEL = Number(process.env.TOPUP_TARGET || 48);

function countPerLevel(rows) {
  const c = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  for (const r of rows) if (c[r[0]] != null) c[r[0]] += 1;
  return c;
}

// tři různé špatné odpovědi z nabídky (vynechá zakázané), deterministicky
function pickWrongs(pool, exclude, rng) {
  const banned = new Set(exclude.map((x) => norm(x)));
  const out = [];
  for (const v of shuffle(rng, pool)) {
    const t = String(v).trim();
    if (!t || banned.has(norm(t))) continue;
    banned.add(norm(t));
    out.push(t);
    if (out.length === 3) break;
  }
  return out;
}

// z řádků banky vytěží dvojice pojem–popis (oběma směry), ze kterých lze
// bezpečně stavět další otázky: popis je vždy jednoznačný pojem kurzu.
function extractTermDefPairs(rows) {
  const fwd = [
    /^Co znamená pojem (.+)\?$/, /^Co si představit pod pojmem (.+)\?$/,
    /^Co je (.+)\?$/, /^Co znamená (.+)\?$/, /^Jak bys popsal (.+)\?$/,
    /^Které tvrzení platí pro (.+)\?$/, /^Co označuje výraz (.+)\?$/,
  ];
  const rev = [
    /^Který pojem znamená „(.+)“\?$/, /^Který pojem odpovídá popisu „(.+)“\?$/,
    /^Který výraz odpovídá popisu „(.+)“\?$/, /^Který pojem popisuje: (.+)\?$/,
    /^Které slovo označuje: (.+)\?$/, /^Jak se nazývá: (.+)\?$/,
    /^Jak se nazývá jev: (.+)\?$/, /^Jak se nazývá pojem s významem „(.+)“\?$/,
    /^Který útvar odpovídá popisu „(.+)“\?$/, /^Jaký pojem se skrývá za popisem „(.+)“\?$/,
    /^Který výraz odpovídá: (.+)\?$/, /^Co označuje popis „(.+)“\?$/,
    /^Které slovo odpovídá popisu „(.+)“\?$/, /^Který jev odpovídá pravidlu „(.+)“\?$/,
    /^Jak se nazývá (.+)\?$/,
  ];
  const cleanTerm = (s) => {
    const t = String(s).trim();
    if (!t || t.length > 44 || /[.!?]$/.test(t) || /["„“]/.test(t)) return null;
    if (t.split(/\s+/).length > 6 || /^pojem\s/i.test(t)) return null;
    return t;
  };
  const cleanDef = (s) => {
    const t = String(s).trim();
    if (!t || t.length > 90 || /[.!?]$/.test(t) || /["„“]/.test(t)) return null;
    if (t.split(/\s+/).length > 14) return null;
    return t;
  };
  // sebereme všechny dvojice a zahodíme nejednoznačné: pojem s víc popisy
  // i popis s víc pojmy (např. pravopisné pravidlo platí pro víc slov)
  const termDefs = new Map();
  const defTerms = new Map();
  const observe = (term, def) => {
    const tk = norm(term);
    const dk = norm(def);
    if (!termDefs.has(tk)) termDefs.set(tk, { term, defs: new Map() });
    termDefs.get(tk).defs.set(dk, def);
    if (!defTerms.has(dk)) defTerms.set(dk, { def, terms: new Map() });
    defTerms.get(dk).terms.set(tk, term);
  };
  for (const r of rows) {
    const prompt = String(r[0]).trim();
    const answer = String(r[1]).trim();
    let term = null;
    let def = null;
    for (const re of fwd) {
      const m = prompt.match(re);
      if (m) { term = cleanTerm(m[1]); def = cleanDef(answer); break; }
    }
    if (!term) {
      for (const re of rev) {
        const m = prompt.match(re);
        if (m) { term = cleanTerm(answer); def = cleanDef(m[1]); break; }
      }
    }
    if (term && def) observe(term, def);
  }
  const badTerms = new Set([...termDefs.entries()].filter(([, v]) => v.defs.size > 1).map(([k]) => k));
  const badDefs = new Set([...defTerms.entries()].filter(([, v]) => v.terms.size > 1).map(([k]) => k));
  const out = [];
  for (const [tk, v] of termDefs) {
    if (badTerms.has(tk) || v.defs.size !== 1) continue;
    const [dk, def] = [...v.defs.entries()][0];
    if (badDefs.has(dk)) continue;
    out.push({ term: v.term, def });
  }
  return out;
}

// další slovíčkové otázky: víc formulací než základ, aby se banka nevyčerpala
const VOCAB_FORMS_EXTRA = [
  [(p) => `Jak se řekne „${p.cs}“?`, "target"],
  [(p) => `Který výraz znamená „${p.cs}“?`, "target"],
  [(p) => `Najdi český ekvivalent: ${p.target}`, "cs"],
  [(p) => `Správný překlad „${p.cs}“ je…`, "target"],
  [(p) => `Správný překlad ${p.target} je…`, "cs"],
  [(p) => `Které slovo odpovídá českému „${p.cs}“?`, "target"],
  [(p) => `Jaký český výraz odpovídá ${p.target}?`, "cs"],
  [(p) => `Vyber překlad, který sedí: „${p.cs}“`, "target"],
  [(p) => `Vyber překlad, který sedí: ${p.target}`, "cs"],
  [(p) => `Do cizího jazyka přelož: „${p.cs}“`, "target"],
  [(p) => `Do češtiny přelož: ${p.target}`, "cs"],
  [(p) => `Přelož slovo „${p.cs}“.`, "target"],
  [(p) => `Přelož slovo ${p.target}.`, "cs"],
  [(p) => `Jak zní překlad „${p.cs}“?`, "target"],
  [(p) => `Jak zní český překlad ${p.target}?`, "cs"],
  [(p) => `Který výraz je překladem „${p.cs}“?`, "target"],
  [(p) => `Který český výraz je překladem ${p.target}?`, "cs"],
  [(p) => `Co znamená ${p.target} v češtině?`, "cs"],
  [(p) => `Jak se vyjádří „${p.cs}“ v cizím jazyce?`, "target"],
  [(p) => `Vyber správný cizí výraz pro „${p.cs}“.`, "target"],
  [(p) => `Vyber správný český výraz pro ${p.target}.`, "cs"],
  [(p) => `Najdi překlad k „${p.cs}“.`, "target"],
  [(p) => `Najdi překlad k ${p.target}.`, "cs"],
];

// ověření překladu (pravda/nepravda s opravou) – další kapacita i pro kurzy
// s málo slovíčky; špatné možnosti jsou jiná slovíčka ze stejného kurzu
function vocabVerifyCandidates(vocab, rng) {
  const { adverb, pairs, targetsByCs } = vocab;
  if (pairs.length < 4) return [];
  const targets = pairs.map((p) => p.target);
  // „špatný“ překlad se musí lišit i po odebrání interpunkce – jinak by
  // „Очень приятно.“ bylo falešně označené jako chybný překlad „очень приятно“
  const loose = (s) => norm(s).replace(/[.!?,;:…]+$/g, "").replace(/\s+/g, " ").trim();
  const out = [];
  const used = new Set();
  const push = (prompt, correct, wrong, explanation) => {
    const key = norm(prompt);
    if (used.has(key) || wrong.length < 3) return;
    used.add(key);
    out.push({ prompt, correct, wrong, explanation });
  };
  for (const pair of pairs) {
    // heslo s uvozovkami/apostrofy se do ověření překladu nehodí (nejednoznačné)
    if (/['„“"]/.test(pair.cs) || /['„“"]/.test(pair.target)) continue;
    // platné překlady tohoto slova (včetně synonym) nesmí být označeny za chybné
    const validForCs = (targetsByCs && targetsByCs.get(norm(pair.cs))) || new Set();
    const isWrong = (t) => loose(t) !== loose(pair.target) && !validForCs.has(norm(t)) && !validForCs.has(loose(t));
    const expl = `„${pair.cs}“ se ${adverb} řekne ${pair.target}.`;
    push(
      `Je překlad „${pair.cs}“ → ${pair.target} správný?`,
      "Ano, je správný.",
      pickWrongs(targets.filter(isWrong), [pair.target], rng).map((t) => `Ne, správně je ${t}.`),
      expl,
    );
    for (const shown of shuffle(rng, targets.filter(isWrong))) {
      const more = pickWrongs(targets, [pair.target, shown], rng).slice(0, 2).map((t) => `Ne, správně je ${t}.`);
      push(
        `Je překlad „${pair.cs}“ → ${shown} správný?`,
        `Ne, správně je ${pair.target}.`,
        ["Ano, je správný.", ...more],
        expl,
      );
    }
  }
  return out;
}

// Rovnoměrně rozdělí kandidáty (nezávislé na obtížnosti) mezi obtížnosti,
// které ještě potřebují otázky. Každý kandidát přijde do té obtížnosti,
// která má zrovna největší schodek – žádná obtížnost tak nezůstane prázdná.
function distribute(candidates, need, made, rng, add) {
  const pool = shuffle(rng, candidates);
  for (const c of pool) {
    const levels = LEVELS.filter((l) => made[l] < need[l])
      .sort((a, b) => (need[b] - made[b]) - (need[a] - made[a]));
    if (levels.length === 0) break;
    for (const l of levels) {
      if (add(l, c.prompt, c.correct, c.wrong, c.explanation)) break;
    }
  }
}

function vocabCandidates(vocab, rng) {
  const { adverb, pairs } = vocab;
  if (pairs.length < 4) return [];
  const out = [];
  const used = new Set();
  const push = (prompt, correct, wrong, explanation) => {
    const key = norm(prompt);
    if (used.has(key) || wrong.length < 3) return;
    used.add(key);
    out.push({ prompt, correct, wrong, explanation });
  };
  for (const pair of pairs) {
    for (const [tmpl, side] of VOCAB_FORMS_EXTRA) {
      const askTarget = side === "target";
      const correct = askTarget ? pair.target : pair.cs;
      const wrong = pickWrongs(pairs.map((p) => (askTarget ? p.target : p.cs)), [correct], rng);
      const explanation = askTarget ? `„${pair.cs}“ se ${adverb} řekne ${pair.target}.` : `${pair.target} znamená ${pair.cs}.`;
      push(tmpl(pair), correct, wrong, explanation);
    }
  }
  return out;
}

// další početní otázky ze stejných témat kurzu (nové semeno → jiné příklady)
function topUpMath(spec, need, made, rng, add) {
  for (const level of LEVELS) {
    if (made[level] >= need[level]) continue;
    const makers = spec.topics.map((name) => {
      const [topicName, config] = Array.isArray(name) ? name : [name, undefined];
      const factory = topics[topicName];
      if (!factory) return null;
      return factory(config || {});
    }).filter(Boolean);
    for (let guard = 0; guard < 6000 && made[level] < need[level]; guard++) {
      const maker = makers.length ? makers[guard % makers.length] : topics.simpleNumbers();
      const item = maker(level, rng);
      add(level, item.prompt, item.correct, item.wrong, item.explanation);
      if (guard % 3 === 2 && made[level] < need[level]) {
        const extra = topics.simpleNumbers()(level, rng);
        add(level, extra.prompt, extra.correct, extra.wrong, extra.explanation);
      }
    }
  }
}

// další znalostní otázky z banky: nové formulace MCQ + ověřování dvojic
// „Patří pojem k popisu?“ (pravda/nepravda s opravou). Všechny vycházejí
// ze stejných jednoznačných faktů, ze kterých banka staví původní otázky.
function bankCandidates(course, rng) {
  const bank = CONCEPT_BANKS[course.slug];
  if (!bank) return [];
  const resolved = resolveBankDeep(bank);
  const pairs = extractTermDefPairs(resolved);
  if (pairs.length < 4) return [];
  const defs = pairs.map((p) => p.def);
  const terms = pairs.map((p) => p.term);
  const fwdForms = [
    (t) => `Co znamená pojem ${t}?`,
    (t) => `Jak bys popsal ${t}?`,
    (t) => `Co označuje výraz ${t}?`,
    (t) => `Které tvrzení platí pro ${t}?`,
    (t) => `Vyber správný popis pojmu ${t}.`,
    (t) => `K čemu se vztahuje pojem ${t}?`,
    (t) => `Co si představit pod pojmem ${t}?`,
    (t) => `Čeho se týká pojem ${t}?`,
  ];
  const revForms = [
    (d) => `Který pojem odpovídá popisu „${d}“?`,
    (d) => `Jak se nazývá: ${d}?`,
    (d) => `Který výraz odpovídá popisu „${d}“?`,
    (d) => `Který pojem popisuje: ${d}?`,
    (d) => `Které slovo označuje: ${d}?`,
    (d) => `Jaký pojem se skrývá za popisem „${d}“?`,
  ];
  const out = [];
  const used = new Set();
  const push = (prompt, correct, wrong, explanation) => {
    const key = norm(prompt);
    if (used.has(key) || wrong.length < 3) return;
    used.add(key);
    out.push({ prompt, correct, wrong, explanation });
  };
  for (const pair of shuffle(rng, pairs)) {
    // MCQ dopředu (pojem → popis) a pozpátku (popis → pojem)
    for (const form of fwdForms) push(form(pair.term), pair.def, pickWrongs(defs, [pair.def], rng), `${pair.term}: ${pair.def}.`);
    for (const form of revForms) push(form(pair.def), pair.term, pickWrongs(terms, [pair.term], rng), `Odpověď: ${pair.term}.`);
    // pravda: pojem patří ke svému popisu
    push(
      `Patří pojem „${pair.term}“ k popisu „${pair.def}“?`,
      "Ano, patří.",
      pickWrongs(defs, [pair.def], rng).map((d) => `Ne, patří k popisu „${d}“.`),
      `${pair.term}: ${pair.def}.`,
    );
    // nepravda: pojem přiřazený k cizímu popisu (správně se opraví)
    for (const shown of shuffle(rng, defs.filter((d) => norm(d) !== norm(pair.def)))) {
      const more = pickWrongs(defs, [pair.def, shown], rng).slice(0, 2).map((d) => `Ne, patří k popisu „${d}“.`);
      push(
        `Patří pojem „${pair.term}“ k popisu „${shown}“?`,
        `Ne, patří k popisu „${pair.def}“.`,
        ["Ano, patří.", ...more],
        `${pair.term}: ${pair.def}.`,
      );
    }
  }
  return out;
}

// poslední záchrana pro banky bez dvojic pojem–popis (pravopis, čísla…):
// ověření odpovědi „Je odpověď X správná na otázku Q?“ (pravda i nepravda).
function genericCandidates(course, rng) {
  const bank = CONCEPT_BANKS[course.slug];
  if (!bank) return [];
  const resolved = resolveBankDeep(bank);
  // společný fond odpovědí celé banky: každá jiná odpověď je pro dané zadání
  // špatná, takže z ní jde bezpečně udělat „nepravdivou“ variantu ověření
  const allAnswers = [];
  const seenAns = new Set();
  for (const r of resolved) {
    const a = String(r[1]).trim();
    if (a && a.length <= 60 && !seenAns.has(norm(a))) { seenAns.add(norm(a)); allAnswers.push(a); }
  }
  // pojem s víc platnými popisy (např. uvozovky „ohraničují přímou řeč“ i
  // „znaménka kolem přímé řeči“) – u něj nesmíme tvrdit, že jiný platný popis
  // je chybný. Taková zadání ponecháme jen jako pravdivé ověření / výběr.
  const FWD = [/^Co (?:je|znamená)(?: pojem)? (.+)\?$/, /^Co si představit pod pojmem (.+)\?$/, /^Jak bys popsal (.+)\?$/, /^Co označuje výraz (.+)\?$/, /^Které tvrzení platí pro (.+)\?$/, /^Co platí pro (.+)\?$/, /^Vyber správný popis pojmu (.+)\.$/, /^K čemu se vztahuje pojem (.+)\?$/, /^Čeho se týká pojem (.+)\?$/, /^Co vystihuje pojem (.+)\?$/, /^Jaký je význam pojmu (.+)\?$/];
  const REV = [/^Který pojem (?:znamená|odpovídá popisu|popisuje) „(.+)“\?$/, /^Který pojem popisuje: (.+)\?$/, /^Jak se nazývá: (.+)\?$/, /^Který výraz odpovídá popisu „(.+)“\?$/, /^Které slovo označuje: (.+)\?$/, /^Který jev odpovídá pravidlu „(.+)“\?$/, /^Jaký pojem se skrývá za popisem „(.+)“\?$/, /^Který výraz odpovídá: (.+)\?$/, /^Co označuje popis „(.+)“\?$/, /^Jak se nazývá pojem s významem „(.+)“\?$/, /^Které slovo odpovídá popisu „(.+)“\?$/];
  const pairOf = (prompt, answer) => {
    for (const re of FWD) { const m = prompt.match(re); if (m) return { term: m[1], def: answer }; }
    for (const re of REV) { const m = prompt.match(re); if (m) return { term: answer, def: m[1] }; }
    return null;
  };
  const termDefs = new Map();
  const defTerms = new Map();
  const addTo = (map, k, v) => { const key = norm(k); if (!map.has(key)) map.set(key, new Set()); map.get(key).add(norm(v)); };
  for (const r of resolved) {
    const p = pairOf(String(r[0]).trim(), String(r[1]).trim());
    if (!p) continue;
    addTo(termDefs, p.term, p.def);
    addTo(defTerms, p.def, p.term);
  }
  const out = [];
  const used = new Set();
  const push = (prompt, correct, wrong, explanation) => {
    const key = norm(prompt);
    if (used.has(key) || wrong.length < 3) return;
    used.add(key);
    out.push({ prompt, correct, wrong, explanation });
  };
  for (const r of shuffle(rng, resolved)) {
    const prompt = String(r[0]).trim();
    const correct = String(r[1]).trim();
    const wrongs = (r[2] || []).map((x) => String(x).trim()).filter(Boolean);
    if (!prompt || !correct || wrongs.length < 3) continue;
    if (prompt.length > 120 || correct.length > 60) continue;
    const expl = `${prompt} → ${correct}.`;
    // jiné formulace téhož zadání (fungují i když má banka málo různých odpovědí)
    for (const wrap of [(q) => `Vyber správnou odpověď. ${q}`, (q) => `Která odpověď je správná? ${q}`, (q) => `Rozhodni a vyber: ${q}`]) {
      push(wrap(prompt), correct, wrongs.slice(0, 3), expl);
    }
    // pravda: správná odpověď je skutečně správná
    push(
      `Je odpověď „${correct}“ správná na otázku „${prompt}“?`,
      "Ano, je správná.",
      wrongs.slice(0, 3).map((w) => `Ne, správná je „${w}“.`),
      expl,
    );
    // nepravda: nabídneme jinou odpověď z banky, správně se opraví.
    // U nejednoznačného pojmu (víc platných popisů) tohle neděláme – jiný
    // platný popis bychom křivě označili za chybný.
    const pair = pairOf(prompt, correct);
    const td = pair ? termDefs.get(norm(pair.term)) : null;
    const dt = pair ? defTerms.get(norm(pair.def)) : null;
    if ((td && td.size > 1) || (dt && dt.size > 1)) continue;
    const candidates = [...wrongs, ...allAnswers.filter((a) => norm(a) !== norm(correct))];
    const shownSeen = new Set();
    for (const shown of shuffle(rng, candidates)) {
      if (norm(shown) === norm(correct) || shownSeen.has(norm(shown))) continue;
      shownSeen.add(norm(shown));
      const others = candidates.filter((w) => norm(w) !== norm(shown) && norm(w) !== norm(correct)).slice(0, 2).map((w) => `Ne, správná je „${w}“.`);
      push(
        `Je odpověď „${shown}“ správná na otázku „${prompt}“?`,
        `Ne, správná je „${correct}“.`,
        ["Ano, je správná.", ...others],
        expl,
      );
    }
  }
  return out;
}

function topUpCourse(course, baseRows) {
  const existing = countPerLevel(course.questions);
  const base = countPerLevel(baseRows);
  const need = {};
  let totalNeed = 0;
  for (const l of LEVELS) {
    need[l] = Math.max(0, TARGET_PER_LEVEL - existing[l] - base[l]);
    totalNeed += need[l];
  }
  if (totalNeed === 0) return baseRows;
  const rng = seededRandom(`arena30:${course.slug}`);
  const seen = new Set([...course.questions, ...baseRows].map((q) => norm(q[1])));
  const made = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  const extra = [];
  const add = (level, prompt, correct, wrong, explanation) => {
    if (made[level] >= need[level]) return false;
    const p = String(prompt).trim();
    if (!p || p.includes("___") || /\(rozšíření \d+\)/i.test(p) || /^Kurz „.*“/.test(p)) return false;
    if (seen.has(norm(p))) return false;
    const opts = [correct, ...wrong].map((x) => String(x).trim());
    if (opts.some((x) => !x) || new Set(opts.map(norm)).size !== 4) return false;
    seen.add(norm(p));
    made[level] += 1;
    extra.push([level, p, opts[0], opts.slice(1), String(explanation).trim()]);
    return true;
  };
  const remaining = () => LEVELS.reduce((s, l) => s + (need[l] - made[l]), 0);

  const vocab = mineVocabulary(course, course.subject);
  const hasBank = !!CONCEPT_BANKS[course.slug];
  const spec = MATH_SPEC[course.slug];

  // kandidáti nezávislí na obtížnosti se rozdělí rovnoměrně mezi obtížnosti
  const candidates = [];
  if (vocab && vocab.pairs.length >= 4) {
    candidates.push(...vocabCandidates(vocab, rng));
    candidates.push(...vocabVerifyCandidates(vocab, rng));
  }
  if (hasBank) candidates.push(...bankCandidates(course, rng));
  if (candidates.length) distribute(candidates, need, made, rng, add);
  // počítání je od stupňů odvozené přímo (velikost čísel), proto po úrovních
  if (remaining() > 0 && spec) topUpMath(spec, need, made, rng, add);
  // poslední záchrana pro banky bez dvojic pojem–popis (pravopis, čísla…)
  if (remaining() > 0 && hasBank) distribute(genericCandidates(course, rng), need, made, rng, add);

  return [...baseRows, ...extra];
}

// ---------- main ----------

function main() {
  const args = process.argv.slice(2);
  const write = args.includes("--write");
  if (write) throw new Error("Legacy quota generation cannot safely preserve canonical question IDs or educational quality. Use scripts/question-rebuild.cjs with reviewed in-place replacements.");
  const only = (args.find((a) => a.startsWith("--only=")) || "").split("=")[1];
  const courses = loadCourses().filter((c) => !only || c.slug === only);
  const stats = { missing: [], covered: 0, rows: 0, vocab: 0, math: 0, short: [], full: 0 };
  const out = new Map();
  for (const course of courses) {
    let rows;
    try {
      if (TOPUP_ONLY) {
        // obsah už obsahuje dřívější doplnění – dopočítáme jen schodek
        rows = topUpCourse(course, []);
      } else {
        const base = generateForCourse(course);
        rows = topUpCourse(course, base);
      }
    } catch (error) {
      stats.missing.push(`${course.slug}: ${error.message}`);
      continue;
    }
    // Kontrola cíle pro každou obtížnost (obsah + doplněk).
    const final = countPerLevel([...course.questions, ...rows]);
    const deficits = LEVELS.filter((l) => final[l] < TARGET_PER_LEVEL);
    const covered = TOPUP_ONLY ? deficits.length === 0 : rows.length >= TARGET;
    if (rows.length) {
      stats.rows += rows.length;
      // první otázka prozradí, který engine kurz pokryl
      if (/^(Které slovo|Co znamená)/.test(rows[0][1])) stats.vocab++;
      else stats.math++;
      if (!out.has(course.stem)) out.set(course.stem, {});
      out.get(course.stem)[course.slug] = rows;
    }
    if (covered) {
      stats.covered++;
      if (deficits.length === 0) stats.full++;
    } else {
      stats.missing.push(course.slug);
    }
    if (deficits.length) {
      stats.short.push(`${course.slug}: ${LEVELS.map((l) => final[l]).join("/")} (chybí na ${deficits.join(",")})`);
    }
  }
  console.log(
    `Kurzů: ${courses.length}, pokryto generátorem: ${stats.covered} ` +
    `(slovíčka ${stats.vocab}, počítání ${stats.math}), nových otázek: ${stats.rows}`,
  );
  console.log(`Bez generátoru: ${stats.missing.length} kurzů`);
  console.log(`Splněno ${TARGET_PER_LEVEL}/obtížnost: ${stats.full}/${courses.length}, nedostačující: ${stats.short.length}`);
  if (args.includes("--list")) {
    if (stats.missing.length) console.log(stats.missing.join("\n"));
    if (stats.short.length) console.log(stats.short.join("\n"));
  }
  if (write) {
    for (const [stem, extra] of out) {
      const dir = path.join(EXTRA_DIR, stem);
      fs.mkdirSync(dir, { recursive: true });
      const entries = Object.entries(extra)
        .map(([slug, rows]) => `    ${JSON.stringify(slug)}: ${JSON.stringify(rows)},`)
        .join("\n");
      const body = [
        "// Generované doplňující otázky (scripts/generate-course-questions.cjs).",
        "// Musí zůstat poslední soubor v adresáři, jinak se posunou id stávajících otázek.",
        "module.exports = {",
        "  extra: {",
        entries,
        "  },",
        "};",
        "",
      ].join("\n");
      fs.writeFileSync(path.join(dir, OUT_NAME), body);
    }
    console.log(`Zapsáno ${out.size} souborů ${OUT_NAME}.`);
  }
}

main();
