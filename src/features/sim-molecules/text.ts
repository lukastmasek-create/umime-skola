// Všechny texty simulace molekul (česky).
import type { ShapeId } from "./chem";

export function vazby(n: number): string {
  return n === 1 ? "1 vazbu" : n >= 2 && n <= 4 ? `${n} vazby` : `${n} vazeb`;
}

const list = (v: number[]) => v.filter((x) => x > 0).join(", ");

export const MSG = {
  ok: (name: string, symbol: string, used: number) => `${cap(name)} (${symbol}): ${vazby(used)}, vazebnost je v pořádku.`,
  noble: (name: string, symbol: string) => `${cap(name)} (${symbol}) je vzácný plyn a běžně vazby netvoří, volný atom je v pořádku.`,
  nobleBonded: (name: string, symbol: string) => `${cap(name)} (${symbol}) je vzácný plyn a v jednoduchých molekulách vazby netvoří. Zruš jeho vazby.`,
  over: (name: string, symbol: string, used: number, valences: number[]) =>
    `${cap(name)} (${symbol}) má ${vazby(used)}, ale nejvíc jich tvoří ${Math.max(...valences)}. Zruš některou vazbu nebo sniž její řád (dvojnou na jednoduchou).`,
  open: (name: string, symbol: string, used: number, min: number) =>
    `${cap(name)} (${symbol}) má jen ${vazby(used)}, chybí mu aspoň ${min - used} (volná valence). Přidej další atom nebo zvyš řád vazby.`,
  lonely: (name: string, symbol: string, valences: number[]) => `${cap(name)} (${symbol}) je zatím sám. Obvykle tvoří ${list(valences)} vazby, spoj ho s dalším atomem.`,
  odd: (name: string, symbol: string, used: number, valences: number[]) =>
    `${cap(name)} (${symbol}) má ${vazby(used)}, což není typické. Obvyklé počty vazeb: ${list(valences)}.`,
  disconnected: (n: number) => `Atomy netvoří jednu molekulu: je to ${n} oddělených částí. Propoj je vazbami.`,
  vseprTransition: (name: string) => `${cap(name)} je přechodný kov. Jednoduché pravidlo VSEPR pro něj neplatí, tvar molekuly určují d-orbitaly.`,
  vseprTooMany: (name: string, used: number, ve: number) => `${cap(name)} má ${vazby(used)}, ale jen ${ve} valenčních elektronů. Model sdílených párů tady přestává platit.`,
  vseprRadical: (name: string, free: number) => `${cap(name)} má po vazbách ${free} nespárovaných valenčních elektronů (radikál nebo iont), počet volných párů je jen odhad.`,
  vseprOutOfRange: (steric: number) => `Pro ${steric} elektronových domén jednoduchá tabulka VSEPR tvar nezná.`,
};

function cap(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export const SHAPES: Record<ShapeId, { name: string; angle: string; example: string }> = {
  none: { name: "bez určeného tvaru", angle: "", example: "" },
  diatomic: { name: "dvouatomová molekula (přímka)", angle: "", example: "H₂, O₂, HCl" },
  linear: { name: "lineární", angle: "180°", example: "CO₂, C₂H₂" },
  bent: { name: "lomená (úhlová)", angle: "menší než 120° (při 2 volných párech kolem 104,5°)", example: "H₂O, SO₂" },
  "trigonal-planar": { name: "trigonální planární (rovnostranný trojúhelník)", angle: "120°", example: "BF₃, C₂H₄ u každého uhlíku" },
  "trigonal-pyramidal": { name: "trigonálně pyramidální", angle: "kolem 107° (ideální čtyřstěn 109,5°)", example: "NH₃" },
  tetrahedral: { name: "tetraedrická (čtyřstěn)", angle: "109,5°", example: "CH₄" },
  "t-shaped": { name: "tvar T", angle: "kolem 90°", example: "ClF₃" },
  seesaw: { name: "houpačka", angle: "kolem 90° a 120°", example: "SF₄" },
  "square-planar": { name: "čtvercová planární", angle: "90°", example: "XeF₄" },
  "trigonal-bipyramidal": { name: "trigonální bipyramida", angle: "90° a 120°", example: "PCl₅" },
  "square-pyramidal": { name: "čtvercová pyramida", angle: "kolem 90°", example: "BrF₅" },
  octahedral: { name: "oktaedr", angle: "90°", example: "SF₆" },
};

export const ELECTRON_GEOMETRY: Record<number, string> = {
  2: "lineární",
  3: "trigonální planární",
  4: "tetraedrické",
  5: "trigonálně bipyramidální",
  6: "oktaedrické",
};

export const CATEGORY_NAMES: Record<string, string> = {
  nekov: "nekov",
  polokov: "polokov",
  kov: "kov",
  prechodny: "přechodný kov",
  vzacny: "vzácný plyn",
};

export const BOND_KIND_TEXT = {
  nonpolar: "nepolární kovalentní vazba (elektrony se dělí skoro rovným dílem)",
  polar: "polární kovalentní vazba (elektrony jsou blíž elektronegativnějšímu atomu)",
  ionic: "iontová vazba (elektron téměř celý přešel na elektronegativnější atom; model sdílených párů je tu jen hrubá náhrada)",
  unknown: "charakter vazby nelze z elektronegativity určit",
};

export const ORDER_NAMES = { 1: "jednoduchá", 2: "dvojná", 3: "trojná" } as const;

export const CHALLENGE_TEXT: Record<string, { title: string; task: string; hint: string }> = {
  h2o: { title: "Voda", task: "Postav molekulu vody (H₂O; Hillův zápis H2O). Přečti si, proč není lineární.", hint: "Kyslík potřebuje 2 vazby, vodík 1. Kyslík má 2 volné páry, proto je molekula lomená." },
  co2: { title: "Oxid uhličitý", task: "Postav CO₂ s dvěma dvojnými vazbami C=O. Jaký bude tvar?", hint: "Uhlík tvoří 4 vazby: dvě dvojné dají součet 4. Bez volných párů vychází lineární tvar." },
  ch4: { title: "Methan", task: "Postav CH₄. Jaký je úhel mezi vazbami?", hint: "Uhlík a čtyři jednoduché vazby k vodíku. Čtyři domény bez volných párů dávají čtyřstěn, 109,5°." },
  nh3: { title: "Amoniak", task: "Postav NH₃ (Hillův zápis H3N). Proč není rovinný?", hint: "Dusík má 3 vazby a 1 volný pár. Pár odtlačí vodíky a vznikne trojboká pyramida." },
  n2: { title: "Dusík", task: "Postav N₂ s trojnou vazbou.", hint: "Každý dusík potřebuje 3 vazby. U dvouatomové molekuly proto spojí dva atomy trojná vazba." },
  o2: { title: "Kyslík", task: "Postav O₂ s dvojnou vazbou.", hint: "Každý kyslík potřebuje 2 vazby, tedy jednu dvojnou. (Reálná molekula má navíc dva nespárované elektrony, což zjednodušený model neumí.)" },
  c2h4: { title: "Ethen", task: "Postav C₂H₄ s dvojnou vazbou C=C. Všech 6 atomů leží v jedné rovině.", hint: "Každý uhlík: jedna dvojná vazba (2) a dvě jednoduché k vodíku (2), celkem 4." },
  c2h2: { title: "Ethyn (acetylen)", task: "Postav C₂H₂ s trojnou vazbou C≡C. Všechny čtyři atomy leží na přímce.", hint: "Každý uhlík: trojná vazba (3) a jedna jednoduchá k vodíku (1)." },
  hcl: { title: "Chlorovodík", task: "Postav HCl (Hillův zápis ClH). Jaká je to vazba podle rozdílu elektronegativit?", hint: "Rozdíl 3,16 − 2,20 = 0,96, tedy polární kovalentní vazba." },
  nacl: { title: "Chlorid sodný (sůl)", task: "Postav NaCl (Hillův zápis ClNa) a přečti si poznámku o iontové vazbě.", hint: "Rozdíl elektronegativit je 2,23. Sůl netvoří molekuly, ale krystal iontů Na⁺ a Cl⁻; jedna vazba je jen hrubé znázornění." },
};

export const CHALLENGE_MISSING = {
  valid: "některý atom nemá správnou vazebnost nebo atomy netvoří jeden celek",
  formula: "vzorec nesouhlasí se zadáním",
  shape: "tvar centrálního atomu není takový, jaký zadání očekává",
  bond: "chybí vazba požadovaného řádu",
};

export const T = {
  title: "Stavebnice molekul",
  badge: "Experimentální",
  subtitle: "Vyber atomy z periodické tabulky, spoj je jednoduchými, dvojnými nebo trojnými vazbami a podívej se, jaký tvar molekula zaujme.",
  loading: "Načítám 3D scénu…",
  failedTitle: "3D scénu se nepodařilo spustit.",
  failedHint: "Zkus stránku načíst znovu, nebo použij lehké zobrazení níže.",
  noWebgl: "Tento prohlížeč nebo zařízení nepodporuje WebGL. Zobrazuji lehkou 2D verzi, všechno ostatní funguje stejně.",
  lowEnd: "Zařízení vypadá méně výkonné, proto je zapnuté lehké 2D zobrazení. Přepnout na 3D můžeš tlačítkem.",
  view3d: "3D zobrazení",
  view2d: "Lehké 2D zobrazení",
  sceneLabel: "Scéna s molekulou. Táhni pro otočení, kolečkem nebo dvěma prsty přibližuj. Šipkami na klávesnici se kamera otáčí.",
  sceneHelp: "Klikni na atom pro výběr (vyber dva a spoj je). Atom můžeš táhnout. Prázdné místo táhni pro otočení, kolečko nebo štípnutí přibližuje.",
  periodic: "Periodická tabulka",
  periodicHint: "Kliknutím na prvek přidáš atom do scény.",
  addAtom: (name: string, symbol: string) => `Přidat atom: ${name} (${symbol})`,
  atomCount: "Atomy ve scéně",
  noAtoms: "Zatím tu žádný atom není. Vyber prvek v tabulce, nebo načti hotovou molekulu.",
  select: "Vybrat",
  deselect: "Zrušit výběr",
  selected: "vybrán",
  bondTools: "Vazby",
  bondSingle: "Jednoduchá",
  bondDouble: "Dvojná",
  bondTriple: "Trojná",
  bondRemove: "Zrušit vazbu",
  needTwo: "Vyber dva atomy (kliknutím ve scéně nebo v seznamu), pak vytvoř vazbu.",
  twoSelected: "Vybrané atomy lze spojit.",
  selfBond: "Atom nelze spojit sám se sebou.",
  deleteAtom: "Smazat vybrané atomy",
  clear: "Vyčistit scénu",
  layout: "Uspořádat podle VSEPR",
  layoutDone: "Atomy byly rozmístěny podle ideálních směrů vazeb.",
  presets: "Hotové molekuly",
  presetLoaded: (name: string) => `Načteno: ${name}.`,
  challenges: "Úkoly",
  challengeCheck: "Zkontrolovat",
  challengeShowHint: "Nápověda",
  challengeSolved: "Splněno, výborně!",
  challengeNotYet: (parts: string[]) => `Zatím ne: ${parts.join("; ")}.`,
  analysis: "Rozbor molekuly",
  formula: "Sumární vzorec (Hillův systém)",
  formulaNote: "Hillův systém: u sloučenin uhlíku je první C, pak H, ostatní prvky abecedně; bez uhlíku jsou všechny prvky abecedně, takže amoniak je H3N a ne NH3 a sůl NaCl je ClNa. Zvyklý zápis (NH3, NaCl) se píše podle tradice, ne podle tohoto pravidla.",
  emptyFormula: "Přidej první atom.",
  mass: "Molární hmotnost",
  validity: "Kontrola vazebnosti",
  allGood: "Vše sedí: každý atom má povolený počet vazeb a molekula je celek.",
  geometry: "Tvar molekuly (VSEPR)",
  geometryEmpty: "Tvar se určí, jakmile má některý atom aspoň dva sousedy.",
  atomLabel: (symbol: string, n: number) => `Atom ${symbol} (${n})`,
  neighbors: "vázaných atomů",
  lonePairs: "volných elektronových párů",
  domains: "elektronových domén",
  electronGeometry: "uspořádání domén",
  moleculeShape: "tvar molekuly",
  idealAngle: "úhel",
  examples: "příklady",
  unreliable: "Odhad je nejistý",
  bondsHeading: "Vazby a polarita",
  noBonds: "Zatím žádné vazby.",
  deltaEn: "ΔEN",
  ionicNote: "Pozor: rozdíl elektronegativit je velký, takže jde o iontovou vazbu. Kuchyňská sůl netvoří oddělené molekuly NaCl, ale krystal z iontů Na⁺ a Cl⁻. Vazba čarou je zde jen zjednodušení.",
  limitsTitle: "Meze zjednodušeného modelu",
  limits: [
    "Vazebnost bere jen typické hodnoty (například O: 2, N: 3, C: 4). Skutečná chemie zná i ionty, radikály, koordinační vazby a výjimky.",
    "VSEPR (odpuzování elektronových párů) předpoví tvar kolem jednoho atomu z počtu vazeb a volných párů. Dvojná a trojná vazba se počítají jako jedna doména.",
    "Úhly ve scéně jsou ideální (například 109,5° i u vody). Skutečné jsou menší kvůli odpuzování volných párů: voda 104,5°, amoniak asi 107°.",
    "Délky vazeb jsou odvozené z kovalentních poloměrů, jen přibližně. Model nezná energii, rezonanci ani aromatické kruhy a nepočítá náboje.",
    "Pootočení kolem jednoduchých vazeb je zvolené jen kvůli přehlednosti. Skutečné molekuly se v něm volně otáčejí.",
    "U přechodných kovů a molekul s více než šesti doménami nic nepředpovídá. Model slouží k učení, ne k vědecké práci.",
  ],
  elementInfo: {
    number: "protonové číslo",
    mass: "relativní atomová hmotnost",
    en: "elektronegativita (Pauling)",
    ve: "valenční elektrony",
    valences: "typické vazebnosti",
    category: "druh",
    none: "neurčeno",
    noValence: "netvoří vazby",
  },
  legendStatus: { ok: "vazebnost v pořádku", open: "chybí vazby", over: "příliš mnoho vazeb", odd: "netypický počet vazeb" },
  tableLabel: "Periodická tabulka prvků, každé tlačítko přidá atom",
  errorLabel: "Něco se pokazilo",
  resetView: "Vycentrovat pohled",
  formulaWhy: "Proč zrovna takto?",
  mainAtom: " – hlavní",
  pickChallenge: "Vyber úkol",
  sceneHeading: "Scéna",
  bondSum: "součet řádů vazeb",
  atomAdded: (name: string, symbol: string) => `Přidán atom ${name} (${symbol}).`,
  bondMade: (kind: string) => `Vazba ${kind} mezi vybranými atomy.`,
  bondRemoved: "Vazba zrušena.",
  atomsDeleted: "Vybrané atomy smazány.",
  cleared: "Scéna vyčištěna.",
};
