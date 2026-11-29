// Všechny texty simulace ekosystému (česky).

export const T = {
  metaTitle: "Simulátor ekosystému",
  metaDescription: "Pokusná simulace: rostliny, býložravci a šelmy na jedné louce. Měň počasí a sleduj, co se stane.",
  title: "Ekosystém na louce",
  lead:
    "Louka, kde žijí rostliny, býložravci a šelmy. Měň počasí, přidávej a ubírej zdroje, zkus živelnou pohromu a sleduj, jak se změny propíšou do celého řetězce. Se stejným semínkem proběhne vždy stejný příběh.",
  loading: "Připravuji louku…",
  errorTitle: "Simulace se nepodařila načíst",
  errorBody: "Něco se pokazilo při kreslení nebo výpočtu. Zkus simulaci spustit znovu.",
  errorRetry: "Spustit znovu",
  sceneLabel: "Pixelová scéna louky. Počet zvířat a rostlin odpovídá aktuálním populacím.",
  chartLabel: "Graf počtu rostlin, býložravců a šelem v čase",
  chartTitle: "Vývoj populací",
  chartNote: "Každá řada má vlastní měřítko, aby byly vidět všechny tři najednou.",
  chartEmpty: "Graf se začne kreslit po prvních dnech simulace.",
  hiddenPaused: "Simulace je pozastavená, dokud je stránka skrytá nebo mimo obrazovku.",
  reducedMotion: "Máš zapnuté omezení animací. Scéna se nehýbe a simulace stojí, dokud ji nespustíš nebo nepůjdeš po krocích.",

  controls: "Ovládání",
  play: "Spustit",
  pause: "Pozastavit",
  step: "Posunout o týden",
  restart: "Začít znovu",
  speed: "Rychlost",
  speedUnit: "dní za sekundu",
  seed: "Semínko náhody",
  newSeed: "Nové semínko",

  envTitle: "Prostředí",
  popTitle: "Počáteční stav",
  popHint: "Změna počátečního stavu začne simulaci znovu od nuly.",
  disturbTitle: "Zásahy",
  disturbHint: "Každý zásah se projeví hned a v textu níže si přečteš, proč to dopadlo tak, jak to dopadlo.",
  sliders: {
    temperature: { label: "Teplota", unit: "°C", hint: "Roční průměr. Přes rok kolísá o několik stupňů." },
    rainfall: { label: "Srážky", unit: "", hint: "Kolik vody spadne z nebe." },
    food: { label: "Živiny v půdě", unit: "", hint: "Čím úrodnější půda, tím víc rostlin se na louce uživí." },
    water: { label: "Zásoba vody", unit: "", hint: "Rybník a podzemní voda. Doplňují půdu i v suchu." },
    plants: { label: "Rostliny", unit: "", hint: "Počáteční množství zeleně." },
    herbivores: { label: "Býložravci", unit: "", hint: "Zajíci, srnci a podobní." },
    predators: { label: "Šelmy", unit: "", hint: "Lišky a vlci." },
  },
  seasons: ["zima", "jaro", "léto", "podzim"] as const,
  disturbances: {
    drought: { label: "Sucho", hint: "Tři měsíce téměř bez deště, zásoba vody klesne." },
    fire: { label: "Požár", hint: "Shoří většina rostlin a část zvířat uteče nebo zahyne." },
    disease: { label: "Nemoc", hint: "Epidemie mezi býložravci, která trvá asi měsíc a půl." },
    invasive: { label: "Invazní druh", hint: "Na louku se dostane agresivní plevel, který zvířata skoro nejedí." },
    weeding: { label: "Vyplít plevel", hint: "Člověk zasáhne a invazního plevele ubude." },
  },

  stats: {
    day: "Den",
    year: "Rok",
    plants: "Rostliny",
    invasive: "Invazní plevel",
    herbivores: "Býložravci",
    predators: "Šelmy",
    water: "Vláha půdy",
    temp: "Teplota",
    extinct: "vyhynuli",
  },

  balanceTitle: "Ekologická rovnováha",
  balanceLabels: {
    vyrovnaný: "Vyrovnaný ekosystém",
    kolísá: "Kolísá",
    narušený: "Narušený",
    "na pokraji kolapsu": "Na pokraji kolapsu",
  },
  balanceParts: {
    presence: "Jsou přítomny všechny tři úrovně",
    stability: "Populace nekolísají divoce",
    levels: "Poměry mezi rostlinami, býložravci a šelmami",
    invasive: "Podíl původních rostlin",
  },
  balanceDesc: (score: number, label: string) => `Rovnováha ${score} ze 100: ${label}.`,

  insightsTitle: "Co se děje a proč",
  insightTone: { good: "V pořádku", warn: "Pozor", bad: "Problém", info: "Poznámka" },

  explain: {
    start: "Simulace právě začíná. Spusť ji a sleduj, jak se populace postupně usadí.",
    summary: (season: string, p: number, h: number, c: string) =>
      `Je ${season}. Na louce je zhruba ${p} jednotek zeleně, ${h} býložravců a ${c} šelem.`,
    bothExtinct: (day: number) =>
      `Býložravci vyhynuli kolem dne ${day} a bez kořisti vymřely i šelmy. Zbyly jen rostliny, které už nikdo nespásá.`,
    herbExtinct: (day: number) =>
      `Býložravci vyhynuli kolem dne ${day}. Šelmám chybí kořist, takže budou hladovět.`,
    predExtinct: (day: number) =>
      `Šelmy vyhynuly kolem dne ${day}. Býložravce už nikdo nelovil, jejich počet teď omezuje jen množství potravy.`,
    predCrashPrey: "Šelmy rychle ubývají, protože se zhroutila jejich kořist: býložravců je málo a šelma nenajde dost potravy.",
    herbCrashDisease: "Býložravci ubývají kvůli nemoci. Epidemie zabila slabší jedince dřív, než stihli mít mláďata.",
    herbCrashFood: (pct: number) =>
      `Býložravcům došla potrava. Rostliny dosahují jen ${pct} % toho, co by půda unesla, a hladovějící zvířata se nemnoží.`,
    herbCrashDrought: "Býložravci trpí žízní. Půda je vyschlá, zvířata hynou i tam, kde by ještě byla potrava.",
    herbCrashPred: "Býložravců ubývá, protože jich šelmy ulovily víc, než stihli odrůst.",
    herbCrashOther: "Býložravců výrazně ubylo za poslední dva měsíce. Podívej se do grafu, kdy křivka spadla.",
    predRise: "Šelmám se daří, protože je dost kořisti. Za čas se jejich počet zvýší a začnou býložravce zase ubírat.",
    overgrazed: (pct: number) =>
      `Rostliny jsou spásané: zbývá jich jen ${pct} % kapacity louky. Příliš mnoho býložravců na tak málo zeleně dlouho nevydrží.`,
    undergrazed: "Rostliny zaplnily skoro celou louku, protože je skoro nikdo nespásá. Nadbytek zeleně se brzy zvrátí v nárůst býložravců.",
    invasive: (pct: number) =>
      `Invazní plevel zabírá ${pct} % porostu. Zvířata ho téměř nejedí, takže vytlačuje původní rostliny a potrava ubývá.`,
    droughtActive: (water: number) =>
      `Trvá sucho. Půda má jen ${water} % vláhy, proto rostliny skoro nerostou a zvířata trpí žízní.`,
    waterLow: (water: number) => `Vláha půdy klesla na ${water} %. Rostliny zpomalují růst a zvířata hůř snáší horko.`,
    frost: "Teplota klesla pod nulu a rostliny téměř neporostou. Zvířata žijí z toho, co nasbírala dřív.",
    heat: "Panuje vedro. Horko zvyšuje úmrtnost zvířat a rostliny při suchu vadnou.",
    fireRecent: (days: number) =>
      `Před ${days} dny prošel loukou požár. Rostliny se obnovují ze semen a kořenů, zvířata zatím nemají co jíst.`,
    stable:
      "Řetězec drží pohromadě: šelmy uloví jen tolik, kolik býložravci stihnou doplnit, a býložravci nespasou víc, než zeleň dorůstá.",
    wobbling: "Populace kolísají, ale zatím se drží. Každý zásah a změna počasí vychýlí poměry mezi úrovněmi.",
    cycle: "Počty býložravců a šelem se střídají se zpožděním: nejdřív přibude kořist, pak šelmy, potom kořisti zase ubude.",
  },
} as const;
