// Jednorázové (ale opakovatelně bezpečné) smazání otázek, které jen hádají
// název kurzu – pozůstatek bývalého hromadného generátoru.
//
// Takové otázky vypadají takto:
//   „Který popis odpovídá kurzu „Čtení s porozuměním“? (rozšíření 16312)“
//   „Kterému tématu se věnuje kurz „Slovní druhy“?“
// a jejich odpovědi jsou názvy jiných kurzů. Do hry nepatří.
//
// Používá se v scripts/import-course-sql.cjs, ale jde spustit i ručně:
//   DATABASE_URL=... node scripts/purge-placeholder-questions.cjs
"use strict";

// Predpony otázek o názvu kurzu. Stejný seznam má i aplikace
// (src/lib/placeholder-questions.ts) – test src/lib/placeholder-questions.test.ts
// hlídá, že se nerozejdou.
const TITLE_PLACEHOLDER_PREFIXES = [
  "Kterému tématu se věnuje kurz",
  "Co je hlavním zaměřením kurzu",
  "Který název nejlépe popisuje obsah kurzu",
  "Do kterého kurzu patří učivo",
  "Co si procvičíš v kurzu",
  "Který kurz se zabývá tématem",
  "Jaké učivo označuje název",
  "Který popis odpovídá kurzu",
  "Co se procvičuje v kurzu",
  "Jaké téma má kurz",
];

const TITLE_PLACEHOLDER_RE = `^(${TITLE_PLACEHOLDER_PREFIXES.join("|")}) „`;

// Otázka je placeholder, když:
//  a) její zadání je otázka na název/téma kurzu, nebo
//  b) nese pozůstatek bývalého generátoru „(rozšíření N)“.
async function purgePlaceholderQuestions(client, { dryRun = false } = {}) {
  const where = `
    q."prompt" ~ $1
    OR q."prompt" ~ '\\(rozšíření [0-9]+\\)'
  `;

  const found = await client.query(
    `SELECT COUNT(*)::int AS count FROM "Question" AS q WHERE ${where}`,
    [TITLE_PLACEHOLDER_RE],
  );
  const total = found.rows[0].count;
  if (dryRun) return { removed: 0, found: total };

  const removed = await client.query(`DELETE FROM "Question" AS q WHERE ${where}`, [TITLE_PLACEHOLDER_RE]);
  const left = await client.query(`SELECT COUNT(*)::int AS count FROM "Question" AS q WHERE ${where}`, [
    TITLE_PLACEHOLDER_RE,
  ]);
  return { removed: removed.rowCount, found: total, left: left.rows[0].count };
}

module.exports = { purgePlaceholderQuestions, TITLE_PLACEHOLDER_PREFIXES, TITLE_PLACEHOLDER_RE };

if (require.main === module) {
  const { Client } = require("pg");
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    console.error("Chybí DATABASE_URL.");
    process.exit(1);
  }
  (async () => {
    const client = new Client({ connectionString });
    await client.connect();
    try {
      const res = await purgePlaceholderQuestions(client, { dryRun: process.argv.includes("--dry-run") });
      console.log(JSON.stringify(res, null, 2));
      if (res.left) process.exitCode = 1;
    } finally {
      await client.end();
    }
  })().catch((error) => {
    console.error("Úklid placeholder otázek selhal:", error.message);
    process.exitCode = 1;
  });
}
