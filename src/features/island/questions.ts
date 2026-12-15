import type { Difficulty, IslandQuestion, IslandState, Subject } from "./types";
import { T } from "./text";

export const SUBJECTS: { id: Subject; title: string; description: string }[] = [
  { id: "math", ...T.subjects.math },
  { id: "czech", ...T.subjects.czech },
  { id: "english", ...T.subjects.english },
  { id: "nature", ...T.subjects.nature },
];

type KnowledgeQuestion = {
  id: string;
  level: Difficulty;
  prompt: string;
  answer: string;
  wrong: [string, string, string];
  explanation: string;
  concept: string;
};

// Original question bank. Each entry has one unambiguous answer and a teaching explanation.
const BANK: Record<Exclude<Subject, "math">, KnowledgeQuestion[]> = {
  czech: [
    { id: "cs-samohlaska", level: 1, prompt: "Které písmeno označuje samohlásku?", answer: "a", wrong: ["m", "t", "k"], explanation: "Samohlásky jsou a, e, i, o, u (a jejich dlouhé podoby); y a ý píšeme v češtině také jako samohlásková písmena.", concept: "Hlásky" },
    { id: "cs-slabiky", level: 1, prompt: "Kolik slabik má slovo lucerna?", answer: "3", wrong: ["2", "4", "5"], explanation: "Rozděl slovo při vyslovování: lu-cer-na. Jsou to tři slabiky.", concept: "Slabiky" },
    { id: "cs-protiklad", level: 1, prompt: "Které slovo je opakem slova vysoký?", answer: "nízký", wrong: ["velký", "dlouhý", "široký"], explanation: "Vysoký a nízký mají opačný význam. Takovým slovům říkáme antonyma.", concept: "Význam slov" },
    { id: "cs-vec", level: 1, prompt: "Které slovo pojmenovává věc?", answer: "lucerna", wrong: ["svítit", "jasný", "rychle"], explanation: "Lucerna je podstatné jméno: pojmenovává věc. Svítit označuje děj, jasný vlastnost a rychle způsob.", concept: "Slovní druhy" },
    { id: "cs-vyjmenovane", level: 2, prompt: "Doplň chybějící písmeno: V lese rostla léčivá b_lina.", answer: "y", wrong: ["i", "ý", "í"], explanation: "Bylina patří mezi vyjmenovaná slova po b, proto píšeme krátké tvrdé y.", concept: "Vyjmenovaná slova" },
    { id: "cs-pridavne", level: 2, prompt: "Které slovo je ve větě „Malý strážce spí.“ přídavné jméno?", answer: "malý", wrong: ["strážce", "spí", "žádné"], explanation: "Přídavné jméno vyjadřuje vlastnost. Ptáme se: Jaký strážce? Malý.", concept: "Slovní druhy" },
    { id: "cs-pad", level: 2, prompt: "Který pád odpovídá otázce „komu, čemu“?", answer: "3. pád", wrong: ["2. pád", "4. pád", "6. pád"], explanation: "Na třetí pád se ptáme „komu, čemu?“. Komu dáme světlo? Majáku.", concept: "Pády" },
    { id: "cs-cas", level: 2, prompt: "V jakém čase je sloveso ve větě „Zítra zasadíme semínka.“?", answer: "budoucím", wrong: ["přítomném", "minulém", "ve všech třech"], explanation: "Zasadíme označuje děj, který teprve nastane. Příslovce zítra to potvrzuje.", concept: "Slovesný čas" },
    { id: "cs-shoda", level: 3, prompt: "Doplň chybějící písmeno: Chlapci a dívky společně rozsvítil_ maják.", answer: "i", wrong: ["y", "a", "í"], explanation: "V několikanásobném podmětu je jméno rodu mužského životného (chlapci), proto má přísudek koncovku -i.", concept: "Shoda přísudku s podmětem" },
    { id: "cs-vedlejsi", level: 3, prompt: "Která část souvětí „Vím, že maják svítí.“ tvoří vedlejší větu?", answer: "že maják svítí", wrong: ["Vím", "maják", "Celé souvětí je jedna věta."], explanation: "Vedlejší věta rozvíjí větu hlavní Vím. Ptáme se: Co vím? Že maják svítí.", concept: "Souvětí" },
    { id: "cs-predpona", level: 3, prompt: "Která předpona je ve slově přepsat?", answer: "pře-", wrong: ["př-", "-ps-", "-at"], explanation: "Předpona pře- stojí před kořenem ps-. Koncovou část -at nepovažujeme za předponu.", concept: "Stavba slova" },
    { id: "cs-carka", level: 3, prompt: "Ve které větě je čárka na správném místě?", answer: "Až se vrátím, zaliji zahradu.", wrong: ["Až, se vrátím zaliji zahradu.", "Až se, vrátím zaliji zahradu.", "Až se vrátím zaliji, zahradu."], explanation: "Čárka odděluje vedlejší větu Až se vrátím od hlavní věty zaliji zahradu.", concept: "Interpunkce" },
  ],
  english: [
    { id: "en-seed", level: 1, prompt: "Co znamená anglické slovo „seed“?", answer: "semínko", wrong: ["kámen", "mrak", "řeka"], explanation: "Seed znamená semínko. Věta „Plant a seed.“ znamená „Zasaď semínko.“", concept: "Příroda a zahrada" },
    { id: "en-blue", level: 1, prompt: "Jak řekneš anglicky „modrý“?", answer: "blue", wrong: ["green", "red", "yellow"], explanation: "Blue = modrý, green = zelený, red = červený a yellow = žlutý.", concept: "Barvy" },
    { id: "en-cat", level: 1, prompt: "Doplň množné číslo: One cat, two ___.", answer: "cats", wrong: ["cat", "cates", "cat's"], explanation: "Pravidelné množné číslo tvoříme přidáním -s: one cat, two cats. Apostrof do tohoto množného čísla nepatří.", concept: "Množné číslo" },
    { id: "en-is", level: 1, prompt: "Doplň anglickou větu: The garden ___ green.", answer: "is", wrong: ["are", "am", "be"], explanation: "The garden je třetí osoba jednotného čísla, proto použijeme is: zahrada je zelená.", concept: "Sloveso be" },
    { id: "en-much", level: 2, prompt: "Doplň anglickou větu: How ___ seeds do we need?", answer: "many", wrong: ["much", "any", "little"], explanation: "Semínka můžeme počítat, proto se ptáme how many seeds. How much používáme u nepočitatelných věcí.", concept: "Počitatelnost" },
    { id: "en-went", level: 2, prompt: "Doplň anglickou větu: Yesterday, we ___ to the lighthouse.", answer: "went", wrong: ["go", "goes", "going"], explanation: "Yesterday označuje minulost. Sloveso go má nepravidelný minulý tvar went.", concept: "Minulý čas" },
    { id: "en-bigger", level: 2, prompt: "Doplň anglickou větu: This crystal is ___ than that one.", answer: "bigger", wrong: ["big", "biggest", "more big"], explanation: "Porovnáváme dvě věci, proto použijeme druhý stupeň bigger. Před -er se u big zdvojí g.", concept: "Stupňování" },
    { id: "en-under", level: 2, prompt: "Co znamená „The key is under the stone.“?", answer: "Klíč je pod kamenem.", wrong: ["Klíč je na kameni.", "Klíč je za kamenem.", "Klíč je vedle kamene."], explanation: "Under znamená pod. On znamená na, behind za a next to vedle.", concept: "Předložky" },
    { id: "en-since", level: 3, prompt: "Doplň anglickou větu: I have lived on this island ___ 2020.", answer: "since", wrong: ["for", "during", "until"], explanation: "Since označuje počáteční bod: od roku 2020. For by označovalo dobu trvání, například for three years.", concept: "Předpřítomný čas" },
    { id: "en-if", level: 3, prompt: "Doplň anglickou větu: If it rains, we ___ inside.", answer: "will stay", wrong: ["would stayed", "stayed", "are stay"], explanation: "V první podmínkové větě vyjadřujeme možnou budoucnost: If + přítomný čas, will + sloveso.", concept: "Podmínkové věty" },
    { id: "en-built", level: 3, prompt: "Doplň anglickou větu: The lighthouse was ___ a long time ago.", answer: "built", wrong: ["build", "building", "builded"], explanation: "Trpný rod tvoří was + příčestí minulé. Sloveso build má nepravidelný tvar built.", concept: "Trpný rod" },
    { id: "en-fewer", level: 3, prompt: "Doplň anglickou větu: We need ___ stones, but more water.", answer: "fewer", wrong: ["less", "little", "much"], explanation: "U počitatelných kamenů použijeme fewer. Less patří k nepočitatelnému množství, například less water.", concept: "Množství" },
  ],
  nature: [
    { id: "na-root", level: 1, prompt: "Kterou částí přijímá rostlina vodu z půdy?", answer: "kořeny", wrong: ["květy", "plody", "korunou"], explanation: "Kořeny přijímají z půdy vodu a minerální látky a také rostlinu upevňují.", concept: "Rostliny" },
    { id: "na-mammal", level: 1, prompt: "Který z těchto živočichů je savec?", answer: "liška", wrong: ["žába", "kapr", "ještěrka"], explanation: "Liška je savec: mláďata samice krmí mlékem. Žába je obojživelník, kapr ryba a ještěrka plaz.", concept: "Živočichové" },
    { id: "na-freeze", level: 1, prompt: "Jak nazýváme přeměnu vody v led?", answer: "tuhnutí", wrong: ["tání", "vypařování", "kondenzace"], explanation: "Přechod kapaliny na pevnou látku je tuhnutí. Opačná přeměna ledu na vodu je tání.", concept: "Skupenství" },
    { id: "na-sun", level: 1, prompt: "Co je hlavním přirozeným zdrojem světla a tepla pro Zemi?", answer: "Slunce", wrong: ["Měsíc", "Polárka", "mraky"], explanation: "Slunce je naše nejbližší hvězda a dodává Zemi většinu jejího světla a tepla.", concept: "Vesmír" },
    { id: "na-photosynthesis", level: 2, prompt: "Který plyn rostliny při fotosyntéze spotřebovávají?", answer: "oxid uhličitý", wrong: ["dusík", "helium", "vodík"], explanation: "Při fotosyntéze rostliny využívají světlo, vodu a oxid uhličitý k tvorbě cukrů. Uvolňují přitom kyslík.", concept: "Fotosyntéza" },
    { id: "na-chain", level: 2, prompt: "Který organismus je producentem v potravním řetězci tráva → zajíc → liška?", answer: "tráva", wrong: ["zajíc", "liška", "všichni tři"], explanation: "Producent vytváří organické látky z anorganických. Tráva to dělá fotosyntézou; zajíc a liška jsou konzumenti.", concept: "Potravní řetězce" },
    { id: "na-conductor", level: 2, prompt: "Který materiál obvykle vede elektrický proud nejlépe?", answer: "měď", wrong: ["suché dřevo", "guma", "sklo"], explanation: "Měď je kovový vodič a používá se v elektrických drátech. Suché dřevo, guma a sklo obvykle dobře izolují.", concept: "Elektřina" },
    { id: "na-pollination", level: 2, prompt: "Co včely přenášejí při opylování květů?", answer: "pyl", wrong: ["semena", "kořeny", "minerální kameny"], explanation: "Včely přenášejí pyl mezi květy. Opylování umožňuje u mnoha rostlin následné oplození a vznik semen.", concept: "Opylování" },
    { id: "na-density", level: 3, prompt: "Předmět má hmotnost 200 g a objem 100 cm³. Jaká je jeho hustota?", answer: "2 g/cm³", wrong: ["0,5 g/cm³", "100 g/cm³", "20 000 g/cm³"], explanation: "Hustota je hmotnost dělená objemem: ρ = m / V = 200 / 100 = 2 g/cm³.", concept: "Hustota" },
    { id: "na-energy", level: 3, prompt: "Jakou energii získává zdvižený kámen vůči zemi?", answer: "polohovou gravitační", wrong: ["chemickou", "jadernou", "zvukovou"], explanation: "Při zvedání konáme práci proti gravitaci. Energie uložená díky výšce je polohová gravitační energie.", concept: "Energie" },
    { id: "na-series", level: 3, prompt: "Dvě žárovky jsou v jednoduchém sériovém obvodu. Co se stane při přerušení jednoho vodiče?", answer: "Obě zhasnou.", wrong: ["Obě se rozsvítí více.", "Jedna bude vždy svítit dál.", "Proud se zdvojnásobí."], explanation: "V sériovém obvodu vede proud jedinou cestou. Přerušením této cesty proud přestane procházet oběma žárovkami.", concept: "Elektrické obvody" },
    { id: "na-decomposer", level: 3, prompt: "Jakou roli mají v ekosystému rozkladači?", answer: "Vracejí látky z odumřelých organismů do oběhu.", wrong: ["Vyrábějí sluneční světlo.", "Zabraňují všemu růstu rostlin.", "Mění kyslík na kov."], explanation: "Houby a mnohé bakterie rozkládají odumřelou hmotu. Živiny se tak mohou znovu zapojit do koloběhu látek.", concept: "Ekosystémy" },
  ],
};

function randomSource(seed: number) {
  let value = seed >>> 0;
  return () => {
    value = (value + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(value ^ (value >>> 15), value | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled<T>(items: readonly T[], rng: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Support questions step down one level on alternate attempts after sustained difficulty. */
export function getQuestionLevel(state: IslandState): Difficulty {
  const skill = state.mastery[state.subject];
  const needsSupport = skill.attempts >= 3 && skill.correct / skill.attempts < 0.5;
  return needsSupport && state.questionSerial % 2 === 1
    ? Math.max(1, state.difficulty - 1) as Difficulty
    : state.difficulty;
}

/** Recommendation uses measured accuracy and attempt count, not invented mastery. */
export function getRecommendedSubject(state: IslandState): Subject {
  return [...SUBJECTS].sort((a, b) => {
    const left = state.mastery[a.id];
    const right = state.mastery[b.id];
    const leftScore = left.attempts ? left.correct / left.attempts : -1;
    const rightScore = right.attempts ? right.correct / right.attempts : -1;
    return leftScore - rightScore || left.attempts - right.attempts;
  })[0].id;
}

function arithmetic(level: Difficulty, rng: () => number): KnowledgeQuestion {
  const integer = (low: number, high: number) => low + Math.floor(rng() * (high - low + 1));
  const kind = integer(0, 3);
  let answer: number;
  let prompt: string;
  let originalPrompt: string | undefined;
  let explanation: string;
  let concept: string;
  let suffix = "";
  if (level === 1) {
    const a = integer(8, 39), b = integer(2, 15);
    const subtract = kind % 2 === 1;
    answer = subtract ? a + b - b : a + b;
    prompt = subtract ? `${a + b} − ${b} = ?` : `${a} + ${b} = ?`;
    explanation = subtract ? `Od ${a + b} odečti ${b}. Zbude ${a}; kontrola: ${a} + ${b} = ${a + b}.` : `Rozděl si ${b} na desítky a jednotky: ${a} + ${b - b % 10} + ${b % 10} = ${answer}.`;
    concept = subtract ? "Odčítání" : "Sčítání";
  } else if (level === 2) {
    const a = integer(2, 10), b = integer(2, 10);
    if (kind === 0) {
      answer = a * b; prompt = `${a} × ${b} = ?`; concept = "Násobilka";
      explanation = `Máme ${a} ${a < 5 ? "skupiny" : "skupin"} po ${b}. Celkem je to ${a} × ${b} = ${answer}.`;
    } else if (kind === 1) {
      answer = b; prompt = `${a * b} ÷ ${a} = ?`; concept = "Dělení";
      explanation = `${a * b} ÷ ${a} = ${b}, protože ${a} × ${b} = ${a * b}.`;
    } else if (kind === 2) {
      answer = 2 * (a + b); prompt = `Obdélník má strany ${a} cm a ${b} cm. Jaký je jeho obvod?`; suffix = " cm"; concept = "Obvod";
      explanation = `Sečti všechny čtyři strany: ${a} + ${b} + ${a} + ${b} = 2 × (${a} + ${b}) = ${answer} cm.`;
    } else {
      // Question IDs include the original wording. Keep saved history and in-flight answers valid.
      originalPrompt = `Na ${a} záhonech roste po ${b} rostlinách. Kolik rostlin roste celkem?`;
      answer = a * b; concept = "Slovní úlohy";
      prompt = `Máme ${a} ${a < 5 ? "záhony" : "záhonů"}. Na každý vysadíme ${b} ${b < 5 ? "rostliny" : "rostlin"}. Kolik rostlin vysadíme celkem?`;
      explanation = `Počet záhonů vynásob počtem rostlin na jednom záhonu: ${a} × ${b} = ${answer}.`;
    }
  } else {
    const a = integer(2, 9), b = integer(3, 12);
    if (kind === 0) {
      const whole = a * 4;
      answer = a * 3; prompt = `Kolik jsou tři čtvrtiny z ${whole}?`; concept = "Zlomky";
      explanation = `Jedna čtvrtina je ${whole} ÷ 4 = ${a}. Tři čtvrtiny jsou 3 × ${a} = ${answer}.`;
    } else if (kind === 1) {
      answer = a * b; prompt = `Obdélníkový záhon má délku ${a} m a šířku ${b} m. Jaký je jeho obsah?`; suffix = " m²"; concept = "Obsah";
      explanation = `Obsah obdélníku je délka × šířka: ${a} × ${b} = ${answer} m².`;
    } else if (kind === 2) {
      const whole = b * 20;
      answer = b * 5; prompt = `Kolik je 25 % z ${whole}?`; concept = "Procenta";
      explanation = `25 % je čtvrtina celku. ${whole} ÷ 4 = ${answer}.`;
    } else {
      answer = b; prompt = `Vyřeš rovnici: ${a} × x + ${a} = ${a * b + a}.`; concept = "Rovnice";
      explanation = `Nejprve odečti ${a}: ${a} × x = ${a * b}. Potom vyděl ${a}: x = ${b}.`;
    }
  }
  const candidates = [...new Set([answer + 1, answer - 1, answer + 2, answer + 10, answer * 2].filter(value => value >= 0 && value !== answer))];
  const wrong = shuffled(candidates, rng).slice(0, 3).map(value => `${value}${suffix}`) as [string, string, string];
  return { id: `m${level}-${originalPrompt ?? prompt}`, level, prompt, answer: `${answer}${suffix}`, wrong, explanation, concept };
}

export function getIslandQuestion(state: IslandState): IslandQuestion {
  const level = getQuestionLevel(state);
  const subjectIndex = SUBJECTS.findIndex(subject => subject.id === state.subject);
  const rng = randomSource((state.seed ^ Math.imul(state.questionSerial + 1, 0x9e3779b1) ^ Math.imul(subjectIndex + 1, 0x85ebca6b) ^ level) >>> 0);
  let entry: KnowledgeQuestion;
  if (state.subject === "math") {
    entry = arithmetic(level, rng);
    // At most eight retries: finite even if every candidate happens to repeat.
    for (let attempt = 0; attempt < 8 && state.recentQuestions.some(id => id.endsWith(`:${entry.id}`)); attempt++) entry = arithmetic(level, rng);
  } else {
    const pool = BANK[state.subject].filter(question => question.level === level);
    const unseen = pool.filter(question => !state.recentQuestions.some(id => id.endsWith(`:${question.id}`)));
    // A small level bank can be exhausted before the history window. Rotate the
    // least recently asked item instead of immediately repeating the last one.
    const recency = pool.map(question => ({
      question,
      last: state.recentQuestions.reduce((last, id, index) => id.endsWith(`:${question.id}`) ? index : last, -1),
    }));
    const oldest = Math.min(...recency.map(item => item.last));
    const choices = unseen.length ? unseen : recency.filter(item => item.last === oldest).map(item => item.question);
    entry = choices[Math.floor(rng() * choices.length)];
  }
  const options = shuffled([entry.answer, ...entry.wrong], rng) as [string, string, string, string];
  return {
    id: `${state.seed}:${state.questionSerial}:${state.subject}:${level}:${entry.id}`,
    subject: state.subject,
    prompt: entry.prompt,
    options,
    correctIndex: options.indexOf(entry.answer),
    explanation: entry.explanation,
    concept: entry.concept,
  };
}
