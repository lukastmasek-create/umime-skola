// Otázky, které jen hádají název kurzu („Který popis odpovídá kurzu „Čtení
// s porozuměním“?“) nebo nesou pozůstatek bývalého generátoru
// („… (rozšíření 16312)“), do aplikace nepatří. Databáze je může obsahovat
// ještě před úklidem, takže se odfiltrují i při čtení – hra, test ani denní
// kvíz je neuvidí.
//
// Stejný seznam má úklid databáze (scripts/purge-placeholder-questions.cjs);
// test placeholder-questions.test.ts hlídá, aby se nerozešly.
export const PLACEHOLDER_PREFIXES: readonly string[] = [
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

const EXTENSION_RE = /\(rozšíření [0-9]+\)/;

export function isPlaceholderQuestion(prompt: string): boolean {
  if (EXTENSION_RE.test(prompt)) return true;
  const text = prompt.trimStart();
  return PLACEHOLDER_PREFIXES.some((prefix) => text.startsWith(prefix));
}

/** Stejný filtr jako výše, ale ve tvaru pro Prisma `where` (filtruje se v databázi). */
export function notPlaceholderQuestion() {
  return {
    NOT: {
      OR: [
        ...PLACEHOLDER_PREFIXES.map((prefix) => ({ prompt: { startsWith: prefix } })),
        { prompt: { contains: "(rozšíření " } },
      ],
    },
  };
}
