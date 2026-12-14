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

// Reviewed question tuples by exact exported course and position.
module.exports.extra["cj-me-mne"][0] = [1,"Vyber mě nebo mně a urči pád zájmena já. Nápověda: koho, čeho? „Vedle _ zůstala volná židle.“","mě (2. pád)",["mně (6. pád)","mně (3. pád)","mě (4. pád)"],"Vedle mě zůstala volná židle. Koho, čeho? Druhý pád má podobu mě nebo mne."];
module.exports.extra["cj-me-mne"][1] = [1,"Vyber mě nebo mně a urči pád zájmena já. Nápověda: komu? „Nastoupila ke _ do auta.“","mně (3. pád)",["mě (4. pád)","mně (6. pád)","mě (2. pád)"],"Nastoupila ke mně do auta. Komu, čemu? Ve třetím pádě píšeme mně; v příklonné poloze lze použít i krátké mi."];
module.exports.extra["cj-me-mne"][2] = [1,"Vyber mě nebo mně a urči pád zájmena já. Nápověda: koho, co? „Babička _ pozvala na večeři.“","mě (4. pád)",["mě (2. pád)","mně (3. pád)","mně (6. pád)"],"Babička mě pozvala na večeři. Koho, co? Čtvrtý pád má podobu mě nebo mne."];
module.exports.extra["cj-me-mne"][3] = [1,"Vyber mě nebo mně a urči pád zájmena já. Nápověda: o kom? „Sousedi o _ mluvili na schůzi.“","mně (6. pád)",["mě (4. pád)","mě (2. pád)","mně (3. pád)"],"Sousedi o mně mluvili na schůzi. O kom, o čem? V šestém pádě je mně."];
module.exports.extra["cj-me-mne"][4] = [1,"Vyber mě nebo mně a urči pád zájmena já. Nápověda: koho, čeho? „Podle _ je výstava otevřená do pěti.“","mě (2. pád)",["mně (6. pád)","mně (3. pád)","mě (4. pád)"],"Podle mě je výstava otevřená do pěti. Koho, čeho? Druhý pád má podobu mě nebo mne."];
module.exports.extra["cj-me-mne"][5] = [1,"Vyber mě nebo mně a urči pád zájmena já. Nápověda: o kom? „Do autobusu nastoupil hned po _.“","mně (6. pád)",["mě (4. pád)","mě (2. pád)","mně (3. pád)"],"Do autobusu nastoupil hned po mně. O kom, o čem? V šestém pádě je mně."];
module.exports.extra["cj-me-mne"][6] = [2,"Vyber mě nebo mně a urči pád zájmena já. „Ode _ dostala ten balíček už včera.“","mě (2. pád)",["mě (4. pád)","mně (6. pád)","mně (3. pád)"],"Ode mě dostala ten balíček už včera. Koho, čeho? Druhý pád má podobu mě nebo mne."];
module.exports.extra["cj-me-mne"][7] = [2,"Vyber mě nebo mně a urči pád zájmena já. „Ivana se ke _ posadila.“","mně (3. pád)",["mě (4. pád)","mě (2. pád)","mně (6. pád)"],"Ivana se ke mně posadila. Komu, čemu? Ve třetím pádě píšeme mně; v příklonné poloze lze použít i krátké mi."];
module.exports.extra["cj-me-mne"][8] = [2,"Vyber mě nebo mně a urči pád zájmena já. „Slyšíš _ z druhé místnosti?“","mě (4. pád)",["mně (3. pád)","mně (6. pád)","mě (2. pád)"],"Slyšíš mě z druhé místnosti? Koho, co? Čtvrtý pád má podobu mě nebo mne."];
module.exports.extra["cj-me-mne"][9] = [2,"Vyber mě nebo mně a urči pád zájmena já. „Na _ je teď řada.“","mně (6. pád)",["mě (4. pád)","mě (2. pád)","mně (3. pád)"],"Na mně je teď řada. O kom, o čem? V šestém pádě je mně."];
module.exports.extra["cj-me-mne"][10] = [2,"Vyber mě nebo mně a urči pád zájmena já. „Ten lístek je pro _.“","mě (4. pád)",["mě (2. pád)","mně (6. pád)","mně (3. pád)"],"Ten lístek je pro mě. Koho, co? Čtvrtý pád má podobu mě nebo mne."];
module.exports.extra["cj-me-mne"][11] = [2,"Vyber mě nebo mně a urči pád zájmena já. „Beze _ by tu dnes nebyl.“","mě (2. pád)",["mně (6. pád)","mě (4. pád)","mně (3. pád)"],"Beze mě by tu dnes nebyl. Koho, čeho? Druhý pád má podobu mě nebo mne."];
module.exports.extra["cj-me-mne"][12] = [3,"Vyber mě nebo mně a urči pád zájmena já. „Pes na _ vyskočil ze země.“","mě (4. pád)",["mě (2. pád)","mně (6. pád)","mně (3. pád)"],"Pes na mě vyskočil ze země. Koho, co? Čtvrtý pád má podobu mě nebo mne."];
module.exports.extra["cj-me-mne"][13] = [3,"Vyber mě nebo mně a urči pád zájmena já. „Záleží na _, jak to dopadne.“","mně (6. pád)",["mně (3. pád)","mě (4. pád)","mě (2. pád)"],"Záleží na mně, jak to dopadne. O kom, o čem? V šestém pádě je mně."];
module.exports.extra["cj-me-mne"][14] = [3,"Vyber mě nebo mně a urči pád zájmena já. „Opřela se o _, aby nespadla.“","mě (4. pád)",["mně (3. pád)","mně (6. pád)","mě (2. pád)"],"Opřela se o mě, aby nespadla. Koho, co? Čtvrtý pád má podobu mě nebo mne."];
module.exports.extra["cj-me-mne"][15] = [3,"Vyber mě nebo mně a urči pád zájmena já. „Četl jsi někdy o _ v novinách?“","mně (6. pád)",["mně (3. pád)","mě (4. pád)","mě (2. pád)"],"Četl jsi někdy o mně v novinách? O kom, o čem? V šestém pádě je mně."];
module.exports.extra["cj-me-mne"][16] = [3,"Vyber mě nebo mně a urči pád zájmena já. „Šli kolem _ a nepozdravili.“","mě (2. pád)",["mě (4. pád)","mně (3. pád)","mně (6. pád)"],"Šli kolem mě a nepozdravili. Koho, čeho? Druhý pád má podobu mě nebo mne."];
module.exports.extra["cj-me-mne"][17] = [3,"Vyber mě nebo mně a urči pád zájmena já. „S přihláškou přišli přímo ke _.“","mně (3. pád)",["mě (4. pád)","mně (6. pád)","mě (2. pád)"],"S přihláškou přišli přímo ke mně. Komu, čemu? Ve třetím pádě píšeme mně; v příklonné poloze lze použít i krátké mi."];
module.exports.extra["cj-me-mne"][18] = [4,"Doplň mě nebo mně a urči pád. Dodrž pořadí mezer. „Přes _ nevidíš na tabuli, tak se posuň blíž ke _.“","mě (4. pád) → mně (3. pád)",["mně (3. pád) → mě (2. pád)","mně (3. pád) → mně (3. pád)","mě (4. pád) → mě (2. pád)"],"Přes mě nevidíš na tabuli, tak se posuň blíž ke mně. 1. Koho, co? Čtvrtý pád má podobu mě nebo mne. 2. Komu, čemu? Ve třetím pádě píšeme mně; v příklonné poloze lze použít i krátké mi."];
module.exports.extra["cj-me-mne"][19] = [4,"Doplň mě nebo mně a urči pád. Dodrž pořadí mezer. „Nic o _ nevěděl, přesto _ poznal na fotce.“","mně (6. pád) → mě (4. pád)",["mě (2. pád) → mně (3. pád)","mě (2. pád) → mě (4. pád)","mně (6. pád) → mně (3. pád)"],"Nic o mně nevěděl, přesto mě poznal na fotce. 1. O kom, o čem? V šestém pádě je mně. 2. Koho, co? Čtvrtý pád má podobu mě nebo mne."];
module.exports.extra["cj-me-mne"][20] = [4,"Doplň mě nebo mně a urči pád. Dodrž pořadí mezer. „Ode _ dostal lístek a pro _ koupil program.“","mě (2. pád) → mě (4. pád)",["mně (6. pád) → mně (3. pád)","mně (6. pád) → mě (4. pád)","mě (2. pád) → mně (3. pád)"],"Ode mě dostal lístek a pro mě koupil program. 1. Koho, čeho? Druhý pád má podobu mě nebo mne. 2. Koho, co? Čtvrtý pád má podobu mě nebo mne."];
module.exports.extra["cj-me-mne"][21] = [4,"Doplň mě nebo mně a urči pád. Dodrž pořadí mezer. „Přidala se ke _ a vyprávěla jim o _.“","mně (3. pád) → mně (6. pád)",["mě (2. pád) → mě (4. pád)","mě (2. pád) → mně (6. pád)","mně (3. pád) → mě (4. pád)"],"Přidala se ke mně a vyprávěla jim o mně. 1. Komu, čemu? Ve třetím pádě píšeme mně; v příklonné poloze lze použít i krátké mi. 2. O kom, o čem? V šestém pádě je mně."];
module.exports.extra["cj-me-mne"][22] = [4,"Doplň mě nebo mně a urči pád. Dodrž pořadí mezer. „Hledali _ v parku a pak přišli ke _ domů.“","mě (4. pád) → mně (3. pád)",["mně (3. pád) → mě (2. pád)","mně (3. pád) → mně (3. pád)","mě (4. pád) → mě (2. pád)"],"Hledali mě v parku a pak přišli ke mně domů. 1. Koho, co? Čtvrtý pád má podobu mě nebo mne. 2. Komu, čemu? Ve třetím pádě píšeme mně; v příklonné poloze lze použít i krátké mi."];
module.exports.extra["cj-me-mne"][23] = [4,"Doplň mě nebo mně a urči pád. Dodrž pořadí mezer. „Rozhodnutí záleží na _, ale vedle _ stojí zkušený rádce.“","mně (6. pád) → mě (2. pád)",["mě (2. pád) → mně (6. pád)","mě (2. pád) → mě (2. pád)","mně (6. pád) → mně (6. pád)"],"Rozhodnutí záleží na mně, ale vedle mě stojí zkušený rádce. 1. O kom, o čem? V šestém pádě je mně. 2. Koho, čeho? Druhý pád má podobu mě nebo mne."];
module.exports.extra["cj-me-mne"][24] = [5,"Doplň mě nebo mně a urči pád. Dodrž pořadí mezer. „Chtěl po _ radu a pak kolem _ prošel bez pozdravu.“","mně (6. pád) → mě (2. pád)",["mě (4. pád) → mně (3. pád)","mě (4. pád) → mě (2. pád)","mně (6. pád) → mně (3. pád)"],"Chtěl po mně radu a pak kolem mě prošel bez pozdravu. 1. O kom, o čem? V šestém pádě je mně. 2. Koho, čeho? Druhý pád má podobu mě nebo mne."];
module.exports.extra["cj-me-mne"][25] = [5,"Doplň mě nebo mně a urči pád. Dodrž pořadí mezer. „Znají _ už roky, i když se ve _ poslední dobou moc nevyznají.“","mě (4. pád) → mně (6. pád)",["mně (3. pád) → mě (2. pád)","mně (3. pád) → mně (6. pád)","mě (4. pád) → mě (2. pád)"],"Znají mě už roky, i když se ve mně poslední dobou moc nevyznají. 1. Koho, co? Čtvrtý pád má podobu mě nebo mne. 2. O kom, o čem? V šestém pádě je mně."];
module.exports.extra["cj-me-mne"][26] = [5,"Doplň mě nebo mně a urči pád. Dodrž pořadí mezer. „Beze _ by ten nápad nevznikl, ale nikdo _ nezmínil.“","mě (2. pád) → mě (4. pád)",["mně (3. pád) → mně (3. pád)","mně (3. pád) → mě (4. pád)","mě (2. pád) → mně (3. pád)"],"Beze mě by ten nápad nevznikl, ale nikdo mě nezmínil. 1. Koho, čeho? Druhý pád má podobu mě nebo mne. 2. Koho, co? Čtvrtý pád má podobu mě nebo mne."];
module.exports.extra["cj-me-mne"][27] = [5,"Doplň mě nebo mně a urči pád. Dodrž pořadí mezer. „Kvůli _ se zdrželi a při hovoru o _ nic neprozradili.“","mně (3. pád) → mně (6. pád)",["mě (2. pád) → mě (2. pád)","mě (2. pád) → mně (6. pád)","mně (3. pád) → mě (2. pád)"],"Kvůli mně se zdrželi a při hovoru o mně nic neprozradili. 1. Komu, čemu? Ve třetím pádě píšeme mně; v příklonné poloze lze použít i krátké mi. 2. O kom, o čem? V šestém pádě je mně."];
module.exports.extra["cj-me-mne"][28] = [5,"Doplň mě nebo mně a urči pád. Dodrž pořadí mezer. „Těší _, že po _ v soutěži nastoupí právě ona.“","mě (4. pád) → mně (6. pád)",["mně (6. pád) → mě (4. pád)","mně (6. pád) → mně (6. pád)","mě (4. pád) → mě (4. pád)"],"Těší mě, že po mně v soutěži nastoupí právě ona. 1. Koho, co? Čtvrtý pád má podobu mě nebo mne. 2. O kom, o čem? V šestém pádě je mně."];
module.exports.extra["cj-me-mne"][29] = [5,"Doplň mě nebo mně a urči pád. Dodrž pořadí mezer. „Když přišel ke _, postavil sklenici vedle _ na stůl.“","mně (3. pád) → mě (2. pád)",["mě (4. pád) → mně (6. pád)","mě (4. pád) → mě (2. pád)","mně (3. pád) → mně (6. pád)"],"Když přišel ke mně, postavil sklenici vedle mě na stůl. 1. Komu, čemu? Ve třetím pádě píšeme mně; v příklonné poloze lze použít i krátké mi. 2. Koho, čeho? Druhý pád má podobu mě nebo mne."];
