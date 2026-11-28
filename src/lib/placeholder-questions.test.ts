import assert from "node:assert/strict";
import test from "node:test";
import { createRequire } from "node:module";

// Filtr placeholder otázek je CommonJS (používá ho i import do DB), načteme ho stejně.
const require = createRequire(import.meta.url);
const { TITLE_PLACEHOLDER_RE } = require("../../scripts/purge-placeholder-questions.cjs");

const prefixRe = new RegExp(TITLE_PLACEHOLDER_RE);
const rozsireniRe = /\(rozšíření [0-9]+\)/;
const isPlaceholder = (prompt: string) => prefixRe.test(prompt) || rozsireniRe.test(prompt);

test("chytí otázku ze screenshotu i s pozůstatkem (rozšíření N)", () => {
  // přesně to, co se ukazovalo ve hře
  const real = "Který popis odpovídá kurzu „Čtení s porozuměním“? (rozšíření 16312)";
  assert.equal(isPlaceholder(real), true);
});

test("chytí všechny tvary otázek o názvu kurzu", () => {
  const samples = [
    "Kterému tématu se věnuje kurz „Slovní druhy“?",
    "Co je hlavním zaměřením kurzu „Frazémy a rčení“?",
    "Který název nejlépe popisuje obsah kurzu „Vyjmenovaná slova“?",
    "Do kterého kurzu patří učivo „Velká písmena“?",
    "Co si procvičíš v kurzu „Slovní zásoba“?",
    "Který kurz se zabývá tématem „Čtení s porozuměním“? (rozšíření 4242)",
    "Jaké učivo označuje název „Pravopis“?",
  ];
  for (const s of samples) assert.equal(isPlaceholder(s), true, s);
});

test("samotný pozůstatek (rozšíření N) stačí ke smazání", () => {
  assert.equal(isPlaceholder("Jakékoli zadání (rozšíření 7)"), true);
});

test("běžné otázky zůstanou", () => {
  const keep = [
    "Co znamená die Mutter?",
    "Doplň: I ... a student.",
    "Který popis odpovídá popisu židle?",
    "Kdy začala první světová válka?",
    "Jak anglicky řekneme „letiště“?",
  ];
  for (const s of keep) assert.equal(isPlaceholder(s), false, s);
});

test("kurz s vlastní bankou nemá v SQL žádné placeholder zadání", async () => {
  const fs = await import("node:fs");
  const path = await import("node:path");
  const dir = path.join(process.cwd(), "prisma", "sql");
  const files = fs.readdirSync(dir).filter((f: string) => /^courses-.*\.sql$/.test(f));
  assert.ok(files.length > 0, "chybí vygenerované SQL");
  const offenders: string[] = [];
  for (const f of files) {
    const src = fs.readFileSync(path.join(dir, f), "utf8");
    for (const line of src.split("\n")) {
      const m = line.match(/^\('q_[^']+','((?:[^']|'')*)'/);
      if (m && isPlaceholder(m[1])) offenders.push(`${f}: ${m[1].slice(0, 80)}`);
    }
  }
  assert.deepEqual(offenders.slice(0, 5), []);
});
