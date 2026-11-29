// České texty simulace raket.
import type { RocketIssue } from "./rocket";

export const T = {
  pageTitle: "Raketové inženýrství",
  pageDescription: "Experimentální simulace: slož vícestupňovou raketu, spočítej delta-v a vyšli ji na oběžnou dráhu.",
  loading: "Načítám raketovou halu…",
  errorTitle: "Simulace raket se nepodařilo spustit.",
  errorDetail: "Podrobnosti",
  retry: "Zkusit znovu",
  experimentalBadge: "Experimentální",
  intro:
    "Planeta je zmenšená model Země (poloměr 600 km, tíže 9,81 m/s²), proto se na dráhu dostaneš s menší raketou. Slož raketu, zkontroluj delta-v a vzlétni.",
  tabs: { build: "Sestavit", fly: "Let" },
  mission: "Mise",
  missions: "Mise",
  budget: "Rozpočet",
  unlimited: "bez omezení",
  cost: "Cena",
  payload: "Náklad",
  presets: "Hotové rakety",
  loadPreset: "Načíst",
  partsTitle: "Díly",
  addToTop: "Přidat nahoru",
  stackTitle: "Raketa (shora dolů)",
  stackEmpty: "Přidej díly. Motor patří dolů, náklad nahoru. Oddělovač rozdělí raketu na stupně.",
  moveUp: "Posunout výš",
  moveDown: "Posunout níž",
  remove: "Odebrat",
  stageLabel: "Stupeň",
  stats: {
    title: "Parametry",
    mass: "Hmotnost při startu",
    fuel: "Palivo",
    cost: "Cena",
    twr: "Tah / tíha u země",
    dv: "Delta-v celkem",
    stages: "Stupňů",
    payloadMass: "Užitečný náklad",
  },
  dvTable: {
    title: "Delta-v po stupních (Ciolkovskij)",
    stage: "Stupeň",
    m0: "Hmotnost před",
    m1: "Hmotnost po",
    isp: "Isp ve vakuu",
    dv: "Delta-v",
    twr: "Tah / tíha",
    burn: "Doba hoření",
    formula: "Δv = Isp · g₀ · ln(m₀ / m₁)",
    note: "Roste s výfukovou rychlostí motoru a s poměrem plné a prázdné hmotnosti. Na malou dráhu kolem této planety je potřeba zhruba 3 000 až 3 500 m/s včetně ztrát odporem a gravitací.",
  },
  issue: {
    empty: "Raketa je prázdná.",
    noEngine: "Chybí motor.",
    noPayload: "Chybí užitečný náklad na špičce.",
    multiPayload: "Stačí jeden náklad.",
    payloadNotTop: "Náklad musí být úplně nahoře (nad ním smí být jen kryt).",
    noseNotTop: "Aerodynamický kryt patří úplně nahoru.",
    engineNotBottom: "Motor musí být na spodku svého stupně.",
    decouplerTop: "Nad posledním oddělovačem nic není.",
    unknownPart: "Neznámý díl v návrhu.",
    noThrustFirstStage: "První stupeň nemá motor.",
  } satisfies Record<RocketIssue, string>,
  warn: {
    lowTwr: "Tah je menší než tíha, raketa se nezvedne, dokud nespálí část paliva.",
    budget: "Raketa překračuje rozpočet mise.",
    payload: "Náklad je lehčí, než mise vyžaduje.",
    stageNoEngine: "Některý stupeň nemá motor, jeho palivo se nevyužije.",
  },
  undo: "Zpět",
  redo: "Znovu",
  clear: "Vyprázdnit",
  save: "Uložit",
  load: "Načíst uloženou",
  saved: "Raketa je uložená v tomto prohlížeči.",
  loaded: "Raketa je načtená.",
  nothingSaved: "Nic není uloženo.",
  storageUnavailable: "Prohlížeč neumožňuje ukládání.",
  toFlight: "K rampě",
  toBuild: "Zpět do haly",
  // Let
  launch: "Odpálit",
  stageBtn: "Odhodit stupeň",
  pause: "Pozastavit",
  resume: "Pokračovat",
  reset: "Znovu od startu",
  throttle: "Tah motoru",
  attitude: "Natočení",
  modes: { auto: "Autopilot", pitch: "Ručně", prograde: "Po směru letu", retrograde: "Proti směru letu" },
  pitch: "Sklon od svislice",
  pitchHint: "0 stupňů je přímo vzhůru, 90 stupňů vodorovně na východ.",
  autoStage: "Automaticky odhodit vyhořelý stupeň",
  targetAlt: "Cílová výška dráhy",
  warp: "Rychlost času",
  views: { local: "Vzlet", map: "Dráha" },
  viewLabel: "Pohled",
  canvasLabel: "Pohled na let rakety",
  canvasHelp:
    "Mezerník odhodí stupeň nebo odpálí, W a S mění tah, A a D mění sklon, P přepíná autopilot, tečka a čárka mění rychlost času.",
  telemetry: {
    title: "Telemetrie",
    time: "Čas letu",
    alt: "Výška",
    speed: "Rychlost",
    vspeed: "Svislá rychlost",
    hspeed: "Vodorovná rychlost",
    mass: "Hmotnost",
    twr: "Tah / tíha",
    thrust: "Tah",
    isp: "Isp",
    q: "Dynamický tlak",
    g: "Gravitace",
    drag: "Odpor",
    apo: "Apoapsis",
    peri: "Periapsis",
    period: "Oběžná doba",
    fuelStage: "Palivo ve stupni",
    stage: "Stupeň",
    heading: "Natočení",
    dvLeft: "Zbývá delta-v (vzorec)",
    dvSpent: "Spotřebováno (simulace)",
    dvIdeal: "Spotřebováno (vzorec)",
    maxAlt: "Největší výška",
    maxQ: "Největší dyn. tlak",
    phase: "Fáze autopilota",
  },
  dvCheck: {
    title: "Ověření vzorce",
    body: "Vzorec Ciolkovského počítá s Isp ve vakuu. V simulaci je motor u země slabší, a tak se naměřené Δv od vzorce o kousek liší. Ve vakuu se shodují (kontroluje to test).",
    diff: "Rozdíl",
  },
  phases: {
    vertical: "Svislý start",
    ascent: "Stoupání a zatáčka",
    coast: "Výběh k apoapsis",
    circularize: "Zakulacení dráhy",
    done: "Dráha hotová",
  },
  status: {
    pad: "Na rampě",
    flight: "V letu",
    landed: "Přistála",
    crashed: "Havarovala",
  },
  statusMsg: {
    pad: "Raketa čeká na rampě.",
    flight: "Raketa letí.",
    landed: "Měkké přistání.",
    crashed: "Raketa narazila příliš rychle.",
  },
  events: {
    ignite: "Zážeh motorů",
    stage: "Odhozen stupeň, hoří stupeň",
    flameout: "Došlo palivo ve stupni",
    landed: "Přistání rychlostí",
    crashed: "Havárie rychlostí",
  },
  eventsTitle: "Záznam letu",
  objectiveDone: "Cíl splněn",
  objectiveOpen: "Cíl",
  objectives: {
    altitude: (m: number) => `Dosáhni výšky ${Math.round(m / 1000)} km`,
    orbit: (peri: number, apo?: number) =>
      `Dráha s nejnižším bodem nad ${Math.round(peri / 1000)} km${apo ? " a nejvyšším nad " + Math.round(apo / 1000) + " km" : ""}`,
    free: "Bez cíle, zkoušej",
  },
  lessons: {
    thrust: {
      title: "Tah proti tíze",
      body: "Aby raketa vzlétla, musí být tah větší než tíha. Poměr tahu a tíhy (TWR) pod 1 znamená, že raketa zůstane stát. Čím je TWR větší, tím rychleji stoupá a tím méně energie ztratí bojem s gravitací.",
    },
    drag: {
      title: "Odpor vzduchu",
      body: "Odpor roste s druhou mocninou rychlosti a s hustotou vzduchu, která s výškou klesá exponenciálně. Proto se nejvíc tlačí ve výšce několika kilometrů. Kryt na špičce odpor snižuje.",
    },
    orbit: {
      title: "Dráha není výška",
      body: "Na oběžné dráze nepadáš dolů proto, že letíš tak rychle do strany, že planeta zakřivením uhýbá. Potřebuješ hlavně vodorovnou rychlost, ne jen výšku. Proto se raketa po startu stáčí a nakonec zakulatí dráhu zážehem u apoapsis.",
    },
    staging: {
      title: "Proč stupně",
      body: "Prázdná nádrž a motor jsou jen zátěž. Když je odhodíš, další palivo táhne menší hmotnost. Rovnice ukazuje, že Δv se po stupních sčítá, a proto vícestupňová raketa dosáhne víc než jednostupňová stejné hmotnosti.",
    },
    free: {
      title: "Zkoušej a měř",
      body: "Změň díly a sleduj, jak se mění delta-v, tah a cena. Pak ověř v letu, jestli čísla sedí.",
    },
  },
  basics: {
    title: "Rychlé vysvětlení",
    items: [
      { h: "Delta-v", p: "Kolik rychlosti dokáže raketa přidat, než jí dojde palivo. Počítá se Ciolkovského rovnicí." },
      { h: "Isp", p: "Měrný impuls v sekundách: jak dlouho vydrží 1 kg paliva dávat tah 1 kg tíhy. Ve vakuu je vyšší než u země." },
      { h: "Apoapsis a periapsis", p: "Nejvyšší a nejnižší bod dráhy. Aby dráha vydržela, musí být periapsis nad atmosférou." },
      { h: "Dynamický tlak", p: "q = ½ ρ v². Největší je v místě, kde se rychlost a hustota vzduchu potkají." },
    ],
  },
};

export function fmtKm(m: number): string {
  if (!Number.isFinite(m)) return "-";
  return Math.abs(m) >= 10_000 ? `${(m / 1000).toFixed(1)} km` : `${Math.round(m).toLocaleString("cs-CZ")} m`;
}

export function fmtSpeed(v: number): string {
  return `${v.toFixed(0)} m/s`;
}

export function fmtMass(kg: number): string {
  return kg >= 10_000 ? `${(kg / 1000).toFixed(1)} t` : `${Math.round(kg).toLocaleString("cs-CZ")} kg`;
}

export function fmtTime(s: number): string {
  if (!Number.isFinite(s)) return "-";
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${String(sec).padStart(2, "0")}`;
}

export function fmtMoney(n: number): string {
  return `${Math.round(n).toLocaleString("cs-CZ")} Kč`;
}
