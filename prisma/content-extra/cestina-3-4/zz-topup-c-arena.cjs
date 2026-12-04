const { byDifficulty } = require("../question-rows.cjs");

const forms = { 2: "mě (2. pád)", 3: "mně (3. pád)", 4: "mě (4. pád)", 6: "mně (6. pád)" };
const single = byDifficulty([
  [
    ["Vedle … zůstala volná židle. (vedle koho?)", 2, "Vedle koho? Předložka vedle vyžaduje 2. pád."],
    ["Nastoupila ke … do auta. (ke komu?)", 3, "Ke komu? Předložka ke vyžaduje 3. pád."],
    ["Babička … pozvala na večeři. (koho?)", 4, "Koho pozvala? Sloveso pozvat se pojí se 4. pádem."],
    ["Sousedi o … mluvili na schůzi. (o kom?)", 6, "O kom mluvili? Použijeme 6. pád."],
    ["Podle … je výstava otevřená do pěti. (podle koho?)", 2, "Podle koho? Po podle patří 2. pád."],
    ["Ve frontě nastoupil hned po … (po kom?)", 6, "Po kom nastoupil? Použijeme 6. pád."],
  ],
  [
    ["Ode … dostala ten balíček už včera.", 2, "Ode koho? Předložka ode se pojí se 2. pádem."],
    ["Ivana se ke … posadila.", 3, "Ke komu se posadila? Použijeme 3. pád."],
    ["Slyšíš … z druhé místnosti?", 4, "Koho slyšíš? Předmět slovesa slyšet má 4. pád."],
    ["Na … je teď řada.", 6, "Na kom je řada? V tomto spojení se používá 6. pád."],
    ["Ten lístek je pro …", 4, "Pro koho? Předložka pro se pojí se 4. pádem."],
    ["Beze … by tu dnes nebyl.", 2, "Beze koho? Použijeme 2. pád."],
  ],
  [
    ["Pes vyskočil na …", 4, "Na koho vyskočil? U směru s předložkou na jde o 4. pád."],
    ["Záleží na …, jak to dopadne.", 6, "Na kom záleží? Vazba záležet na se pojí se 6. pádem."],
    ["Opřela se o …, aby nespadla.", 4, "O koho se opřela? Sloveso opřít se o tu vyžaduje 4. pád."],
    ["Četl jsi někdy o … v novinách?", 6, "O kom jsi četl? Použijeme 6. pád."],
    ["Šli kolem … a nepozdravili.", 2, "Kolem koho? Předložka kolem vyžaduje 2. pád."],
    ["S přihláškou přišli přímo ke …", 3, "Ke komu přišli? Použijeme 3. pád."],
  ],
], ([sentence, caseNumber, explanation]) => [
  `Který tvar a pád patří do věty „${sentence}“?`,
  forms[caseNumber],
  Object.values(forms).filter((option) => option !== forms[caseNumber]),
  explanation,
]);

const pairOptions = ["mě / mě", "mě / mně", "mně / mě", "mně / mně"];
const double = byDifficulty([
  [],
  [],
  [],
  [
    ["Přes … nevidíš na tabuli, tak se posuň blíž ke …", "mě / mně", "Přes koho je 4. pád a ke komu je 3. pád."],
    ["Nic o … nevěděl, přesto … poznal na fotce.", "mně / mě", "O kom dává 6. pád a koho poznal 4. pád."],
    ["Ode … dostal lístek a pro … koupil program.", "mě / mě", "Ode koho je 2. pád a pro koho je 4. pád."],
    ["Přidala se ke … a vyprávěla jim o …", "mně / mně", "Ke komu je 3. pád a o kom je 6. pád."],
    ["Hledali … v parku a pak přišli ke … domů.", "mě / mně", "Koho hledali vyžaduje 4. pád a ke komu vyžaduje 3. pád."],
    ["Rozhodnutí záleží na …, ale mám vedle … zkušeného rádce.", "mně / mě", "Na kom záleží je 6. pád a vedle koho je 2. pád."],
  ],
  [
    ["Chtěl po … radu a pak kolem … prošel bez pozdravu.", "mně / mě", "Po kom chtěl je 6. pád a kolem koho je 2. pád."],
    ["Znají … už roky, i když se ve … poslední dobou moc nevyznají.", "mě / mně", "Koho znají je 4. pád a v kom se vyznají je 6. pád."],
    ["Beze … by ten nápad nevznikl, ale nikdo … nezmínil.", "mě / mě", "Beze koho je 2. pád a koho nezmínil je 4. pád."],
    ["Kvůli … se zdrželi a při hovoru o … nic neprozradili.", "mně / mně", "Kvůli komu je 3. pád a o kom je 6. pád."],
    ["Těší …, že po … v soutěži nastoupí právě ona.", "mě / mně", "Koho to těší je 4. pád a po kom nastoupí je 6. pád."],
    ["Když přišel ke …, postavil sklenici vedle … na stůl.", "mně / mě", "Ke komu je 3. pád a vedle koho je 2. pád."],
  ],
], ([sentence, answer, explanation]) => [
  `Doplň oba tvary zájmena já ve správném pořadí „${sentence}“`,
  answer,
  pairOptions.filter((option) => option !== answer),
  explanation,
]);

module.exports = { extra: { "cj-me-mne": [...single, ...double] } };
