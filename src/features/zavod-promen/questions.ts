// Otázky pro brány Závodu proměn. Počty se generují (vždy správně spočítané), znalostní otázky
// jsou ručně napsané i s vysvětlením. Každá otázka má tři odpovědi: levý, prostřední a pravý pruh.
import { makeRng, shuffle, type Rng } from "./track";

export type Question = {
  prompt: string;
  options: [string, string, string];
  correct: 0 | 1 | 2;
  explain: string;
  topic: string;
};

export type SubjectId = "scitani" | "nasobilka" | "rychlost" | "priroda" | "mix";

export const SUBJECTS: { id: SubjectId; title: string; grade: string; description: string }[] = [
  { id: "scitani", title: "Sčítání a odčítání", grade: "1.–3. třída", description: "Počítání do 100 s přechodem přes desítku." },
  { id: "nasobilka", title: "Násobilka", grade: "2.–4. třída", description: "Malá násobilka a dělení beze zbytku." },
  { id: "rychlost", title: "Rychlost, dráha, čas", grade: "5.–7. třída", description: "Kolik ujede auto, loď nebo letadlo a jak převádět km/h." },
  { id: "priroda", title: "Svět a doprava", grade: "3.–6. třída", description: "Proč loď plave, jak létá letadlo, příroda a bezpečnost." },
  { id: "mix", title: "Mix všeho", grade: "pro zvídavé", description: "Každá brána z jiného okruhu." },
];

export function isSubjectId(value: string): value is SubjectId {
  return SUBJECTS.some((s) => s.id === value);
}

const int = (rng: Rng, min: number, max: number) => min + Math.floor(rng() * (max - min + 1));
const pick = <T,>(rng: Rng, items: readonly T[]): T => items[Math.floor(rng() * items.length)];
const num = (n: number) => (Number.isInteger(n) ? String(n) : String(Math.round(n * 100) / 100).replace(".", ","));

/** Sestaví otázku ze správné odpovědi a kandidátů na chybné; vybere dvě různé chybné a zamíchá pořadí. */
function compose(rng: Rng, prompt: string, answer: string, wrong: string[], explain: string, topic: string): Question {
  const distinct = [...new Set(wrong.filter((w) => w !== answer))];
  const distractors = shuffle(distinct, rng).slice(0, 2);
  // Rezerva pro případ, že by generátor dal málo různých chybných odpovědí.
  for (let k = 1; distractors.length < 2; k++) {
    const extra = `${answer} (${k})`;
    if (!distractors.includes(extra)) distractors.push(extra);
  }
  const options = shuffle([answer, ...distractors], rng) as [string, string, string];
  return { prompt, options, correct: options.indexOf(answer) as 0 | 1 | 2, explain, topic };
}

function nearbyNumbers(n: number, steps: number[], min = 0): string[] {
  return steps.map((s) => n + s).filter((v) => v >= min && v !== n).map(num);
}

export function additionQuestion(rng: Rng): Question {
  if (rng() < 0.5) {
    const a = int(rng, 12, 79);
    const b = int(rng, 6, Math.min(48, 99 - a));
    const sum = a + b;
    const tens = b - (b % 10), ones = b % 10;
    const steps = tens && ones ? `${a} + ${tens} + ${ones} = ${a + tens} + ${ones} = ${sum}` : `${a} + ${b} = ${sum}`;
    return compose(rng, `${a} + ${b} = ?`, String(sum), nearbyNumbers(sum, [-10, 10, -1, 1, -2]), `Přičti nejdřív desítky, pak jednotky: ${steps}.`, "Sčítání");
  }
  const a = int(rng, 31, 99);
  const b = int(rng, 6, a - 10);
  const diff = a - b;
  const tens = b - (b % 10), ones = b % 10;
  const steps = tens && ones ? `${a} − ${tens} − ${ones} = ${a - tens} − ${ones} = ${diff}` : `${a} − ${b} = ${diff}`;
  return compose(rng, `${a} − ${b} = ?`, String(diff), nearbyNumbers(diff, [10, -10, 1, -1, 2]), `Odečti nejdřív desítky, pak jednotky: ${steps}.`, "Odčítání");
}

export function multiplicationQuestion(rng: Rng): Question {
  const a = int(rng, 2, 10);
  const b = int(rng, 2, 10);
  const product = a * b;
  if (rng() < 0.35) {
    const wrong = [b + 1, b - 1, b + 2, a === b ? b - 2 : a].filter((v) => v > 0).map(num);
    return compose(rng, `${product} : ${a} = ?`, String(b), wrong, `${product} : ${a} = ${b}, protože ${a} · ${b} = ${product}.`, "Dělení");
  }
  const wrong = [(a + 1) * b, a * (b + 1), (a - 1) * b, a * (b - 1), product + 1, product - 2].filter((v) => v > 0).map(num);
  const explain = b <= 4
    ? `${a} · ${b} = ${Array.from({ length: b }, () => a).join(" + ")} = ${product}.`
    : b === 10
      ? `${a} · 10 = ${product}: k číslu stačí připsat nulu.`
      : b === 5
        ? `${a} · 5 je polovina z ${a} · 10: ${a * 10} : 2 = ${product}.`
      : `Rozděl si to: ${a} · ${b} = ${a} · 5 + ${a} · ${b - 5} = ${a * 5} + ${a * (b - 5)} = ${product}.`;
  return compose(rng, `${a} · ${b} = ?`, String(product), wrong, explain, "Násobilka");
}

// Vozidla pro slovní úlohy odpovídají tvarům ze závodu; rychlosti jsou realistické zaokrouhlené hodnoty.
const MOVERS = [
  { who: "Chodec", verb: "jde", past: "ušel", speeds: [4, 5, 6], hours: [2, 3, 4] },
  { who: "Auto", verb: "jede", past: "ujelo", speeds: [40, 50, 60, 70, 80, 90, 100], hours: [2, 3, 4] },
  { who: "Loď", verb: "pluje", past: "proplula", speeds: [15, 20, 25, 30, 35], hours: [2, 3, 4, 5] },
  { who: "Letadlo", verb: "letí", past: "uletělo", speeds: [600, 700, 800, 900], hours: [2, 3] },
] as const;

export function speedQuestion(rng: Rng): Question {
  const kind = int(rng, 0, 4);
  const m = pick(rng, MOVERS);
  const v = pick(rng, m.speeds);
  const t = pick(rng, m.hours);
  const s = v * t;
  if (kind === 0) {
    return compose(rng, `${m.who} ${m.verb} stálou rychlostí ${v} km/h. Kolik km urazí za ${t} h?`, `${num(s)} km`,
      [`${num(v + t)} km`, `${num(s + v)} km`, `${num(s - v)} km`, `${num(v * (t + 1))} km`],
      `Dráha = rychlost · čas: s = v · t = ${v} km/h · ${t} h = ${num(s)} km.`, "Dráha");
  }
  if (kind === 1) {
    const step = v > 100 ? 100 : v >= 10 ? 10 : 1;
    return compose(rng, `${m.who} ${m.past} ${num(s)} km za ${t} h. Jaká byla průměrná rychlost?`, `${v} km/h`,
      [`${num(s * t)} km/h`, `${num(v + step)} km/h`, `${num(v - step)} km/h`, `${num(s - t)} km/h`],
      `Rychlost = dráha : čas: v = s : t = ${num(s)} km : ${t} h = ${v} km/h.`, "Rychlost");
  }
  if (kind === 2) {
    return compose(rng, `${m.who} ${m.verb} rychlostí ${v} km/h. Za jak dlouho urazí ${num(s)} km?`, `${t} h`,
      [`${t + 1} h`, `${t - 1} h`, `${t + 2} h`, `${t * 2} h`],
      `Čas = dráha : rychlost: t = s : v = ${num(s)} km : ${v} km/h = ${t} h.`, "Čas");
  }
  if (kind === 3) {
    const ms = pick(rng, [5, 10, 15, 20, 25, 30]);
    const kmh = Math.round(ms * 3.6);
    return compose(rng, `Kolik km/h je ${ms} m/s?`, `${kmh} km/h`,
      [`${ms * 10} km/h`, `${num(ms * 6)} km/h`, `${num(Math.round(ms / 3.6 * 10) / 10)} km/h`, `${kmh + 10} km/h`],
      `Za hodinu (3 600 s) urazíš ${ms} · 3 600 m = ${num(ms * 3.6)} km, takže ${ms} m/s = ${ms} · 3,6 = ${kmh} km/h.`, "Převody jednotek");
  }
  const minutes = pick(rng, [15, 30, 45]);
  const fraction = minutes / 60;
  const vv = pick(rng, [4, 8, 12, 20, 40, 60, 80]);
  const dist = vv * fraction;
  const who = vv <= 4 ? "Chodec jde" : vv <= 20 ? "Cyklista jede" : "Auto jede";
  return compose(rng, `${who} rychlostí ${vv} km/h. Kolik km urazí za ${minutes} minut?`, `${num(dist)} km`,
    [`${num(vv * minutes)} km`, `${num(dist * 2)} km`, `${num(dist + vv)} km`, `${num(dist / 2)} km`],
    `${minutes} minut je ${minutes === 30 ? "půl" : minutes === 15 ? "čtvrt" : "tři čtvrtě"} hodiny (${num(fraction)} h): s = ${vv} km/h · ${num(fraction)} h = ${num(dist)} km.`, "Dráha");
}

type Fact = { prompt: string; answer: string; wrong: [string, string]; explain: string; topic: string };

// Ručně psané otázky. Uvádějí jen ustálená, ověřitelná fakta (žádné sporné rekordy).
export const FACTS: Fact[] = [
  { topic: "Fyzika", prompt: "Proč loď plave na vodě?", answer: "Vytlačí vodu o stejné tíze, jakou má sama", wrong: ["Je lehčí než vzduch", "Voda ji přitahuje nahoru"], explain: "Archimédův zákon: na loď působí vztlaková síla rovná tíze vody, kterou loď vytlačí. Proto plave i těžká ocelová loď s velkým trupem." },
  { topic: "Fyzika", prompt: "Co drží letadlo ve vzduchu?", answer: "Vztlak, který vzniká na křídlech", wrong: ["Teplý vzduch uvnitř trupu", "Magnetismus Země"], explain: "Proud vzduchu kolem tvarovaného křídla vytváří vztlak, který působí nahoru. Motory letadlo táhnou dopředu, aby vzduch kolem křídel proudil." },
  { topic: "Fyzika", prompt: "Proč horkovzdušný balón stoupá?", answer: "Teplý vzduch je řidší a lehčí než studený", wrong: ["Balón je plný kyslíku", "Hořák ho tlačí nahoru jako raketu"], explain: "Ohřátý vzduch v obalu má menší hustotu než okolní studený vzduch, a tak na balón působí vztlak." },
  { topic: "Fyzika", prompt: "Jak se ponorka ponoří pod hladinu?", answer: "Napustí vodu do nádrží a ztěžkne", wrong: ["Vypne všechny motory", "Vypustí kotvu na dno"], explain: "Ponorka má balastní nádrže. Když do nich napustí vodu, je těžší a klesá. Když vodu vytlačí stlačeným vzduchem, vynoří se." },
  { topic: "Fyzika", prompt: "Šíří se zvuk rychleji ve vodě, nebo ve vzduchu?", answer: "Ve vodě", wrong: ["Ve vzduchu", "Všude stejně rychle"], explain: "Ve vodě se zvuk šíří asi 1 500 m/s, ve vzduchu jen asi 340 m/s. Proto velryby slyší jedna druhou na velké vzdálenosti." },
  { topic: "Fyzika", prompt: "Při jaké teplotě vře voda za normálního tlaku?", answer: "100 °C", wrong: ["50 °C", "200 °C"], explain: "Za normálního atmosférického tlaku vře čistá voda při 100 °C. Na horách je tlak nižší, a tak vře dřív." },
  { topic: "Fyzika", prompt: "Při jaké teplotě za běžného tlaku zamrzá čistá voda?", answer: "0 °C", wrong: ["−10 °C", "10 °C"], explain: "Čistá voda za normálního tlaku zamrzá při 0 °C. Slaná mořská voda zamrzá až při nižší teplotě." },
  { topic: "Bezpečnost", prompt: "Jaká je brzdná dráha auta na mokré silnici?", answer: "Delší než na suché", wrong: ["Kratší než na suché", "Stejná jako na suché"], explain: "Na mokru mají pneumatiky menší přilnavost, auto brzdí hůř a zastaví dál. Proto se v dešti jezdí pomaleji." },
  { topic: "Bezpečnost", prompt: "Co uděláš, než vstoupíš na přechod?", answer: "Zastavím se a rozhlédnu na obě strany", wrong: ["Rozběhnu se, ať jsem rychle přes", "Koukám do mobilu, auta mě vidí"], explain: "Na kraji chodníku se zastav, rozhlédni se a vstup na přechod, až máš jistotu, že auta zastavují nebo nic nejede." },
  { topic: "Bezpečnost", prompt: "Kdo musí v Česku na kole povinně nosit přilbu?", answer: "Cyklisté mladší 18 let", wrong: ["Jen závodníci", "Nikdo, je to dobrovolné"], explain: "Zákon o silničním provozu ukládá přilbu cyklistům mladším 18 let. Přilba pomáhá chránit hlavu i dospělým cyklistům." },
  { topic: "Bezpečnost", prompt: "Co znamená červené světlo na semaforu?", answer: "Stůj", wrong: ["Jeď rychleji", "Připrav se k jízdě"], explain: "Červená znamená stůj. Na zelenou se smí jet nebo jít, oranžová upozorňuje na změnu signálu." },
  { topic: "Bezpečnost", prompt: "K čemu jsou reflexní prvky na oblečení?", answer: "Aby tě řidiči viděli ve tmě", wrong: ["Aby tě hřály", "Aby tě nekousali komáři"], explain: "Reflexní prvky odrážejí světlo reflektorů zpět k řidiči, takže tě uvidí z mnohem větší vzdálenosti." },
  { topic: "Zeměpis", prompt: "Která řeka je nejdelší na území Česka?", answer: "Vltava", wrong: ["Morava", "Ohře"], explain: "Vltava měří asi 430 km a celá teče po českém území. Labe je delší, ale většina jeho toku leží v Německu." },
  { topic: "Zeměpis", prompt: "Která hora je nejvyšší v Česku?", answer: "Sněžka", wrong: ["Lysá hora", "Praděd"], explain: "Sněžka v Krkonoších má 1 603 m n. m. Praděd má 1 491 m a Lysá hora 1 323 m." },
  { topic: "Zeměpis", prompt: "Jak se jmenuje hlavní město Slovenska?", answer: "Bratislava", wrong: ["Košice", "Brno"], explain: "Hlavním městem Slovenska je Bratislava na Dunaji. Košice jsou druhé největší slovenské město." },
  { topic: "Zeměpis", prompt: "Který oceán je největší?", answer: "Tichý oceán", wrong: ["Atlantský oceán", "Indický oceán"], explain: "Tichý oceán pokrývá asi třetinu povrchu Země a je větší než všechna pevnina dohromady." },
  { topic: "Zeměpis", prompt: "Na kterém kontinentu leží Mount Everest?", answer: "V Asii", wrong: ["V Africe", "V Jižní Americe"], explain: "Mount Everest leží v pohoří Himálaj na hranici Nepálu a Číny, tedy v Asii." },
  { topic: "Zeměpis", prompt: "Kam ukazuje střelka kompasu?", answer: "K severu", wrong: ["K jihu", "Ke Slunci"], explain: "Magnetická střelka se natočí podle magnetického pole Země a ukazuje k severu (přesněji k severnímu magnetickému pólu)." },
  { topic: "Vesmír", prompt: "Která planeta je nejblíž ke Slunci?", answer: "Merkur", wrong: ["Venuše", "Mars"], explain: "Pořadí planet od Slunce: Merkur, Venuše, Země, Mars, Jupiter, Saturn, Uran, Neptun." },
  { topic: "Vesmír", prompt: "Která planeta je největší?", answer: "Jupiter", wrong: ["Saturn", "Země"], explain: "Jupiter je plynný obr. Do jeho objemu by se vešlo přes 1 300 planet velikosti Země." },
  { topic: "Vesmír", prompt: "Jak dlouho trvá Zemi jeden oběh kolem Slunce?", answer: "Asi 365 dní", wrong: ["Jeden den", "Jeden měsíc"], explain: "Jeden oběh trvá zhruba 365 a čtvrt dne. Ta čtvrtina se sčítá, a proto máme každé čtyři roky přestupný rok." },
  { topic: "Vesmír", prompt: "Kolem čeho obíhá Měsíc?", answer: "Kolem Země", wrong: ["Kolem Marsu", "Kolem Polárky"], explain: "Měsíc je přirozená družice Země a oběhne ji přibližně za 27 dní." },
  { topic: "Příroda", prompt: "Kolik nohou má pavouk?", answer: "8", wrong: ["6", "10"], explain: "Pavouci mají osm nohou, proto nejsou hmyz. Hmyz má nohou šest." },
  { topic: "Příroda", prompt: "Kolik nohou má hmyz?", answer: "6", wrong: ["4", "8"], explain: "Hmyz má tři páry nohou a tělo z hlavy, hrudi a zadečku. Patří sem brouci, motýli i včely." },
  { topic: "Příroda", prompt: "Které zvíře je nejrychlejší na souši?", answer: "Gepard", wrong: ["Kůň", "Lev"], explain: "Gepard dokáže na krátkou vzdálenost běžet rychlostí kolem 100 km/h. Dlouho to ale nevydrží." },
  { topic: "Příroda", prompt: "Čím rostlina přijímá vodu z půdy?", answer: "Kořeny", wrong: ["Květy", "Listy"], explain: "Kořeny nasávají vodu s živinami, stonek ji vede vzhůru a listy z ní za světla vyrábějí cukry." },
  { topic: "Příroda", prompt: "Co potřebují zelené rostliny k fotosyntéze?", answer: "Sluneční světlo", wrong: ["Úplnou tmu", "Měsíční svit"], explain: "Při fotosyntéze rostliny ze světla, vody a oxidu uhličitého vyrábějí cukry a uvolňují kyslík." },
  { topic: "Příroda", prompt: "Který plyn potřebujeme k dýchání?", answer: "Kyslík", wrong: ["Helium", "Oxid uhličitý"], explain: "Vdechujeme kyslík, který tělo potřebuje k získání energie, a vydechujeme víc oxidu uhličitého." },
  { topic: "Měření", prompt: "Kolik metrů je jeden kilometr?", answer: "1 000 m", wrong: ["100 m", "10 000 m"], explain: "Předpona kilo znamená tisíc: 1 km = 1 000 m, stejně jako 1 kg = 1 000 g." },
  { topic: "Měření", prompt: "Kolik dní má přestupný rok?", answer: "366", wrong: ["365", "364"], explain: "Přestupný rok má navíc 29. únor, tedy 366 dní." },
  { topic: "Měření", prompt: "Kolik stupňů má pravý úhel?", answer: "90°", wrong: ["45°", "180°"], explain: "Pravý úhel má 90°. Přímý úhel má 180° a plný úhel 360°." },
  { topic: "Doprava", prompt: "Co má vrtulník místo křídel?", answer: "Rotor s otáčivými listy", wrong: ["Plachtu", "Balón s plynem"], explain: "Listy rotoru jsou vlastně otáčivá křídla. Díky nim může vrtulník vzlétnout svisle i viset na místě." },
  { topic: "Doprava", prompt: "Proč mají auta pneumatiky s drážkami (vzorkem)?", answer: "Odvádějí vodu a lépe drží na silnici", wrong: ["Aby byla auta lehčí", "Aby hezky zněla"], explain: "Drážky dezénu odvádějí vodu zpod pneumatiky. Ojetá pneumatika na mokru klouže." },
];

export function factQuestion(rng: Rng, fact: Fact): Question {
  return compose(rng, fact.prompt, fact.answer, [...fact.wrong], fact.explain, fact.topic);
}

/** Balíček otázek pro jeden závod: `count` otázek bez opakování znalostních otázek. */
export function makeDeck(subject: SubjectId, count: number, seed: number, extraFacts: readonly Fact[] = []): Question[] {
  const rng = makeRng(seed);
  const facts = shuffle([...FACTS, ...extraFacts], rng);
  let nextFact = 0;
  const fact = () => factQuestion(rng, facts[nextFact++ % facts.length]);
  const makers: Record<Exclude<SubjectId, "mix">, () => Question> = {
    scitani: () => additionQuestion(rng),
    nasobilka: () => multiplicationQuestion(rng),
    rychlost: () => speedQuestion(rng),
    priroda: fact,
  };
  const order: Exclude<SubjectId, "mix">[] = ["priroda", "nasobilka", "rychlost", "scitani"];
  const deck: Question[] = [];
  const seen = new Set<string>();
  for (let i = 0; deck.length < count && i < count * 8; i++) {
    const kind = subject === "mix" ? order[deck.length % order.length] : subject;
    const q = makers[kind]();
    if (seen.has(q.prompt)) continue;
    seen.add(q.prompt);
    deck.push(q);
  }
  while (deck.length < count) deck.push(fact());
  return deck;
}
