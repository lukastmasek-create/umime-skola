import type { FormulaDefinition } from "./types";

const openstax = { label: "OpenStax · College Physics / Chemistry 2e", url: "https://openstax.org/subjects/science" };
const khan = { label: "Khan Academy · matematika a fyzika", url: "https://www.khanacademy.org/" };
const nist = { label: "NIST · jednotky SI", url: "https://www.nist.gov/pml/owm/metric-si/si-units" };

export const FORMULAS: FormulaDefinition[] = [
  {
    id: "obdelnik", name: "Obsah obdélníku", category: "Matematika", notation: "S = a · b", description: "Obsah je součin délky a šířky. Obě strany musí být ve stejné délkové jednotce.",
    variables: [{ symbol: "a", label: "Délka", unit: "m", defaultValue: 5, min: 0, step: 0.1 }, { symbol: "b", label: "Šířka", unit: "m", defaultValue: 3, min: 0, step: 0.1 }], output: { label: "Obsah", unit: "m²" },
    calculate: (v) => v.a >= 0 && v.b >= 0 ? v.a * v.b : null, solve: (v, t) => t === "a" && v.b > 0 ? v.S / v.b : t === "b" && v.a > 0 ? v.S / v.a : null,
    example: "Zahrada 5 m × 3 m má obsah 15 m².", mistakes: "Nezaměň obsah (m²) za obvod (m).", source: khan, graph: "line",
  },
  {
    id: "trojuhelnik", name: "Obsah trojúhelníku", category: "Matematika", notation: "S = (a · vₐ) / 2", description: "Výška vₐ musí být kolmá na zvolenou stranu a.",
    variables: [{ symbol: "a", label: "Základna", unit: "cm", defaultValue: 10, min: 0, step: 0.5 }, { symbol: "h", label: "Výška na základnu", unit: "cm", defaultValue: 6, min: 0, step: 0.5 }], output: { label: "Obsah", unit: "cm²" },
    calculate: (v) => v.a >= 0 && v.h >= 0 ? (v.a * v.h) / 2 : null, solve: (v, t) => t === "a" && v.h > 0 ? (2 * v.S) / v.h : t === "h" && v.a > 0 ? (2 * v.S) / v.a : null,
    example: "Základna 10 cm a kolmá výška 6 cm dávají obsah 30 cm².", mistakes: "Výška nemusí ležet uvnitř trojúhelníku, ale vždy je kolmá k příslušné straně.", source: khan, graph: "line",
  },
  {
    id: "pythagoras", name: "Pythagorova věta", category: "Matematika", notation: "c² = a² + b²", description: "Platí pouze v pravoúhlém trojúhelníku; c je přepona proti pravému úhlu.",
    variables: [{ symbol: "a", label: "Odvěsna a", unit: "cm", defaultValue: 3, min: 0, step: 0.1 }, { symbol: "b", label: "Odvěsna b", unit: "cm", defaultValue: 4, min: 0, step: 0.1 }], output: { label: "Přepona c", unit: "cm" },
    calculate: (v) => v.a >= 0 && v.b >= 0 ? Math.hypot(v.a, v.b) : null, solve: (v, t) => t === "a" && v.c >= v.b ? Math.sqrt(v.c ** 2 - v.b ** 2) : t === "b" && v.c >= v.a ? Math.sqrt(v.c ** 2 - v.a ** 2) : null,
    example: "Odvěsny 3 cm a 4 cm tvoří přeponu 5 cm.", mistakes: "Použij větu jen pro pravý úhel; c musí být nejdelší strana.", source: khan, graph: "quadratic",
  },
  {
    id: "kruh", name: "Obvod kružnice", category: "Matematika", notation: "o = 2 · π · r", description: "π je Ludolfovo číslo; výsledek je obvod kružnice.",
    variables: [{ symbol: "r", label: "Poloměr", unit: "cm", defaultValue: 4, min: 0, step: 0.1 }], output: { label: "Obvod", unit: "cm" },
    calculate: (v) => v.r >= 0 ? 2 * Math.PI * v.r : null, solve: (v, t) => t === "r" && v.o >= 0 ? v.o / (2 * Math.PI) : null,
    example: "Kruh s poloměrem 4 cm má obvod přibližně 25,13 cm.", mistakes: "Poloměr je polovina průměru; nezaměň r a d.", source: khan, graph: "line",
  },
  {
    id: "procenta", name: "Procentová část", category: "Matematika", notation: "část = základ · p / 100", description: "Procento vyjadřuje setinu základu.",
    variables: [{ symbol: "zaklad", label: "Základ", unit: "", defaultValue: 240, min: 0, step: 1 }, { symbol: "p", label: "Počet procent", unit: "%", defaultValue: 15, min: 0, max: 100, step: 1 }], output: { label: "Část", unit: "" },
    calculate: (v) => v.zaklad >= 0 && v.p >= 0 ? (v.zaklad * v.p) / 100 : null, solve: (v, t) => t === "zaklad" && v.p > 0 ? (v.cast * 100) / v.p : t === "p" && v.zaklad > 0 ? (v.cast * 100) / v.zaklad : null,
    example: "15 % z 240 je 36.", mistakes: "15 % znamená 15/100, ne násobení číslem 15.", source: khan, graph: "line",
  },
  {
    id: "rychlost", name: "Průměrná rychlost", category: "Fyzika", notation: "v = s / t", description: "Při stálé nebo průměrné rychlosti vydělíme dráhu časem. Jednotky musí být slučitelné.",
    variables: [{ symbol: "s", label: "Dráha", unit: "m", defaultValue: 150, min: 0, step: 1 }, { symbol: "t", label: "Čas", unit: "s", defaultValue: 30, min: 0.01, step: 1 }], output: { label: "Rychlost", unit: "m/s" },
    calculate: (v) => v.s >= 0 && v.t > 0 ? v.s / v.t : null, solve: (v, target) => target === "s" && v.v >= 0 && v.t > 0 ? v.v * v.t : target === "t" && v.v > 0 ? v.s / v.v : null,
    example: "150 m za 30 s odpovídá průměrné rychlosti 5 m/s.", mistakes: "Při převodu km/h na m/s dělíme 3,6.", source: openstax, graph: "line",
  },
  {
    id: "hustota", name: "Hustota", category: "Fyzika · chemie", notation: "ρ = m / V", description: "Hustota vyjadřuje hmotnost v jednotce objemu.",
    variables: [{ symbol: "m", label: "Hmotnost", unit: "kg", defaultValue: 2.7, min: 0, step: 0.1 }, { symbol: "V", label: "Objem", unit: "m³", defaultValue: 0.001, min: 0.000001, step: 0.0001 }], output: { label: "Hustota", unit: "kg/m³" },
    calculate: (v) => v.m >= 0 && v.V > 0 ? v.m / v.V : null, solve: (v, t) => t === "m" && v.rho >= 0 ? v.rho * v.V : t === "V" && v.rho > 0 ? v.m / v.rho : null,
    example: "2,7 kg v objemu 0,001 m³ odpovídá hustotě 2 700 kg/m³.", mistakes: "Před výpočtem převeď hmotnost a objem do jednotek, které patří k výsledku.", source: openstax, graph: "inverse",
  },
  {
    id: "newton", name: "Druhý Newtonův zákon", category: "Fyzika", notation: "F = m · a", description: "Výsledná síla působící na těleso se rovná hmotnosti krát zrychlení.",
    variables: [{ symbol: "m", label: "Hmotnost", unit: "kg", defaultValue: 4, min: 0, step: 0.1 }, { symbol: "a", label: "Zrychlení", unit: "m/s²", defaultValue: 2, step: 0.1 }], output: { label: "Síla", unit: "N" },
    calculate: (v) => v.m >= 0 ? v.m * v.a : null, solve: (v, t) => t === "m" && v.a !== 0 ? v.F / v.a : t === "a" && v.m > 0 ? v.F / v.m : null,
    example: "Těleso o hmotnosti 4 kg se zrychlením 2 m/s² vyžaduje výslednou sílu 8 N.", mistakes: "Počítá se výsledná síla, nikoli libovolná jedna síla působící na těleso.", source: openstax, graph: "line",
  },
  {
    id: "tihova", name: "Tíhová síla", category: "Fyzika", notation: "F_g = m · g", description: "V blízkosti povrchu Země je g přibližně 9,81 m/s²; místní hodnota se může mírně lišit.",
    variables: [{ symbol: "m", label: "Hmotnost", unit: "kg", defaultValue: 10, min: 0, step: 0.1 }, { symbol: "g", label: "Tíhové zrychlení", unit: "m/s²", defaultValue: 9.81, min: 0, step: 0.01 }], output: { label: "Tíhová síla", unit: "N" },
    calculate: (v) => v.m >= 0 && v.g >= 0 ? v.m * v.g : null, solve: (v, t) => t === "m" && v.g > 0 ? v.F / v.g : t === "g" && v.m > 0 ? v.F / v.m : null,
    example: "Hmotnost 10 kg má na Zemi tíhovou sílu přibližně 98,1 N.", mistakes: "Kilogram je jednotka hmotnosti; newton je jednotka síly.", source: openstax, graph: "line",
  },
  {
    id: "ohm", name: "Ohmův zákon", category: "Elektrotechnika", notation: "U = R · I", description: "Pro rezistivní prvek za daných podmínek souvisí napětí, odpor a proud.",
    variables: [{ symbol: "R", label: "Odpor", unit: "Ω", defaultValue: 6, min: 0, step: 0.1 }, { symbol: "I", label: "Proud", unit: "A", defaultValue: 2, min: 0, step: 0.1 }], output: { label: "Napětí", unit: "V" },
    calculate: (v) => v.R >= 0 && v.I >= 0 ? v.R * v.I : null, solve: (v, t) => t === "R" && v.I > 0 ? v.U / v.I : t === "I" && v.R > 0 ? v.U / v.R : null,
    example: "Rezistorem 6 Ω při proudu 2 A prochází napětí 12 V.", mistakes: "Zkontroluj jednotky: V = Ω · A.", source: openstax, graph: "line",
  },
  {
    id: "vykon", name: "Elektrický výkon", category: "Elektrotechnika", notation: "P = U · I", description: "Výkon stejnosměrného obvodu získáme součinem napětí a proudu.",
    variables: [{ symbol: "U", label: "Napětí", unit: "V", defaultValue: 12, min: 0, step: 0.1 }, { symbol: "I", label: "Proud", unit: "A", defaultValue: 1.5, min: 0, step: 0.1 }], output: { label: "Výkon", unit: "W" },
    calculate: (v) => v.U >= 0 && v.I >= 0 ? v.U * v.I : null, solve: (v, t) => t === "U" && v.I > 0 ? v.P / v.I : t === "I" && v.U > 0 ? v.P / v.U : null,
    example: "Zařízení při 12 V a 1,5 A má příkon 18 W.", mistakes: "U střídavého proudu může být pro skutečný výkon potřeba účiník.", source: openstax, graph: "line",
  },
  {
    id: "energie", name: "Kinetická energie", category: "Fyzika", notation: "Eₖ = ½ · m · v²", description: "Kinetická energie závisí na hmotnosti a druhé mocnině rychlosti.",
    variables: [{ symbol: "m", label: "Hmotnost", unit: "kg", defaultValue: 2, min: 0, step: 0.1 }, { symbol: "v", label: "Rychlost", unit: "m/s", defaultValue: 3, min: 0, step: 0.1 }], output: { label: "Kinetická energie", unit: "J" },
    calculate: (v) => v.m >= 0 && v.v >= 0 ? 0.5 * v.m * v.v ** 2 : null, solve: (v, t) => t === "m" && v.v > 0 ? (2 * v.E) / v.v ** 2 : t === "v" && v.m > 0 && v.E >= 0 ? Math.sqrt((2 * v.E) / v.m) : null,
    example: "Těleso 2 kg při rychlosti 3 m/s má kinetickou energii 9 J.", mistakes: "Rychlost se umocňuje na druhou; zdvojnásobení rychlosti energii zčtyřnásobí.", source: openstax, graph: "quadratic",
  },
  {
    id: "serie", name: "Rezistory v sérii", category: "Elektrotechnika", notation: "R = R₁ + R₂", description: "U ideálních rezistorů zapojených do série se odpory sčítají.",
    variables: [{ symbol: "R1", label: "První odpor", unit: "Ω", defaultValue: 10, min: 0, step: 1 }, { symbol: "R2", label: "Druhý odpor", unit: "Ω", defaultValue: 20, min: 0, step: 1 }], output: { label: "Celkový odpor", unit: "Ω" },
    calculate: (v) => v.R1 >= 0 && v.R2 >= 0 ? v.R1 + v.R2 : null, solve: (v, t) => t === "R1" && v.R >= v.R2 ? v.R - v.R2 : t === "R2" && v.R >= v.R1 ? v.R - v.R1 : null,
    example: "10 Ω + 20 Ω v sérii = 30 Ω.", mistakes: "Vzorec pro paralelní zapojení je jiný.", source: openstax, graph: "line",
  },
  {
    id: "mnozstvi", name: "Látkové množství", category: "Chemie", notation: "n = m / M", description: "M je molární hmotnost látky; její jednotku slaď s hmotností m.",
    variables: [{ symbol: "m", label: "Hmotnost", unit: "g", defaultValue: 18, min: 0, step: 0.1 }, { symbol: "M", label: "Molární hmotnost", unit: "g/mol", defaultValue: 18, min: 0.001, step: 0.1 }], output: { label: "Látkové množství", unit: "mol" },
    calculate: (v) => v.m >= 0 && v.M > 0 ? v.m / v.M : null, solve: (v, t) => t === "m" && v.n >= 0 ? v.n * v.M : t === "M" && v.n > 0 ? v.m / v.n : null,
    example: "18 g vody při M ≈ 18 g/mol odpovídá přibližně 1 molu.", mistakes: "Molární hmotnost závisí na chemickém vzorci a použité tabulkové hodnotě.", source: { label: "OpenStax · Chemistry 2e", url: "https://openstax.org/details/books/chemistry-2e" }, graph: "inverse",
  },
  {
    id: "koncentrace", name: "Látková koncentrace", category: "Chemie", notation: "c = n / V", description: "Používaný vztah c = n/V vyžaduje objem roztoku v litrech pro jednotku mol/l.",
    variables: [{ symbol: "n", label: "Látkové množství", unit: "mol", defaultValue: 0.5, min: 0, step: 0.01 }, { symbol: "V", label: "Objem roztoku", unit: "l", defaultValue: 2, min: 0.001, step: 0.1 }], output: { label: "Koncentrace", unit: "mol/l" },
    calculate: (v) => v.n >= 0 && v.V > 0 ? v.n / v.V : null, solve: (v, t) => t === "n" && v.c >= 0 ? v.c * v.V : t === "V" && v.c > 0 ? v.n / v.c : null,
    example: "0,5 mol rozpuštěných v 2 l roztoku dává koncentraci 0,25 mol/l.", mistakes: "Veličinou je objem celého roztoku, ne pouze rozpouštědla.", source: { label: "OpenStax · Chemistry 2e", url: "https://openstax.org/details/books/chemistry-2e" }, graph: "inverse",
  },
  {
    id: "slozene-uroceni", name: "Složené úročení", category: "Ekonomie", notation: "A = P · (1 + r)ⁿ", description: "Model při neměnné roční sazbě a ročním připisování úroku. Nezahrnuje poplatky, daně ani změnu sazby.",
    variables: [{ symbol: "P", label: "Počáteční částka", unit: "Kč", defaultValue: 10000, min: 0, step: 100 }, { symbol: "r", label: "Roční sazba", unit: "%", defaultValue: 4, min: -99, max: 100, step: 0.1 }, { symbol: "n", label: "Počet let", unit: "let", defaultValue: 5, min: 0, max: 100, step: 1 }], output: { label: "Částka po n letech", unit: "Kč" },
    calculate: (v) => v.P >= 0 && v.r > -100 && v.n >= 0 ? v.P * (1 + v.r / 100) ** v.n : null, solve: (v, t) => t === "P" && v.r > -100 && v.n >= 0 ? v.A / (1 + v.r / 100) ** v.n : t === "r" && v.A > 0 && v.P > 0 && v.n > 0 ? (Math.pow(v.A / v.P, 1 / v.n) - 1) * 100 : t === "n" && v.A > 0 && v.P > 0 && v.r !== 0 ? Math.log(v.A / v.P) / Math.log(1 + v.r / 100) : null,
    example: "10 000 Kč při stálé sazbě 4 % ročně po 5 letech (bez poplatků) vychází na přibližně 12 167 Kč.", mistakes: "Model není předpověď výnosu; nezahrnuje inflaci, daň ani podmínky konkrétního produktu.", source: { label: "Khan Academy · exponenciální růst", url: "https://www.khanacademy.org/math/algebra/x2f8bb11595b61c86:exponential-growth-decay" }, graph: "quadratic",
  },
];

export const UNIT_GROUPS = [
  { label: "Délka", units: [{ name: "mm", factor: 0.001 }, { name: "cm", factor: 0.01 }, { name: "m", factor: 1 }, { name: "km", factor: 1000 }] },
  { label: "Hmotnost", units: [{ name: "mg", factor: 0.000001 }, { name: "g", factor: 0.001 }, { name: "kg", factor: 1 }, { name: "t", factor: 1000 }] },
  { label: "Čas", units: [{ name: "s", factor: 1 }, { name: "min", factor: 60 }, { name: "h", factor: 3600 }] },
  { label: "Objem", units: [{ name: "ml", factor: 0.001 }, { name: "l", factor: 1 }, { name: "m³", factor: 1000 }] },
];

export const FORMULA_UNIT_REFERENCE = nist;
