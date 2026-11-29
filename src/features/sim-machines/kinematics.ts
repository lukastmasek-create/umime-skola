// Čistá kinematika strojů (bez three a Reactu): klikový mechanismus, čtyřtaktní rozvod, ozubená soukolí,
// převodovka, hodinový stroj a převody jízdního kola. Testy v kinematics.test.ts.

const TAU = Math.PI * 2;
export const deg = (rad: number) => (rad * 180) / Math.PI;
export const rad = (d: number) => (d * Math.PI) / 180;
export const mod = (a: number, n: number) => ((a % n) + n) % n;

// ---------- klikový mechanismus (píst – ojnice – klika) ----------

export const ENGINE = {
  crankR: 0.5, // poloměr kliky (zdvih = 2 · crankR)
  rodL: 1.6, // délka ojnice (osa pístního čepu – osa klikového čepu)
  boreR: 0.42,
  crownAbovePin: 0.3, // dno pístu nad osou pístního čepu
  headY: 2.55, // spodní rovina hlavy válců nad osou kliky
  valveLift: 0.14,
  camY: 4.07, // osa vačkového hřídele
  camBaseR: 0.12, // poloměr základní kružnice vaček (povrch)
  followerR: 0.04, // poloměr válečku na konci ventilu (zdvihátko)
  valveTop: 3.91, // střed válečku zavřeného ventilu = camY − (camBaseR + followerR)
  cylinderPitch: 1.3,
  firingOrder4: [1, 3, 4, 2],
  /** Okna otevření ventilů ve stupních klikového hřídele v cyklu 0–720° (0 = HÚ na konci výfuku). */
  intakeWindow: [-10, 200] as [number, number],
  exhaustWindow: [500, 730] as [number, number],
  camPulleyTeeth: 40,
  crankPulleyTeeth: 20,
  ignitionAdvance: 15, // předstih ve stupních před HÚ konce komprese
} as const;

/** Vzdálenost pístního čepu od osy kliky; theta = úhel kliky od horní úvrati (rad). */
export function pistonPosition(theta: number, r = ENGINE.crankR, l = ENGINE.rodL): number {
  const s = r * Math.sin(theta);
  return r * Math.cos(theta) + Math.sqrt(l * l - s * s);
}

/** Úhel ojnice vůči ose válce (rad, kladný na straně kladného vychýlení klikového čepu). */
export function rodAngle(theta: number, r = ENGINE.crankR, l = ENGINE.rodL): number {
  return Math.asin((r * Math.sin(theta)) / l);
}

/** Rychlost pístu dx/dtheta (v délkových jednotkách na radián). */
export function pistonVelocityPerRad(theta: number, r = ENGINE.crankR, l = ENGINE.rodL): number {
  const s = r * Math.sin(theta);
  return -r * Math.sin(theta) - (r * r * Math.sin(theta) * Math.cos(theta)) / Math.sqrt(l * l - s * s);
}

export function crankPin(theta: number, r = ENGINE.crankR): [number, number] {
  return [r * Math.sin(theta), r * Math.cos(theta)];
}

export type Stroke = "intake" | "compression" | "power" | "exhaust";

/** psi = fáze čtyřtaktního cyklu ve stupních (0–720). */
export function strokeAt(psiDeg: number): Stroke {
  const p = mod(psiDeg, 720);
  if (p < 180) return "intake";
  if (p < 360) return "compression";
  if (p < 540) return "power";
  return "exhaust";
}

/** Zdvih ventilu (délka) podle fáze cyklu; shiftDeg = zpoždění vačky (klikových stupňů), např. přeskočený řemen. */
export function valveLift(kind: "intake" | "exhaust", psiDeg: number, shiftDeg = 0): number {
  const [a, b] = kind === "intake" ? ENGINE.intakeWindow : ENGINE.exhaustWindow;
  const W = b - a;
  const u = mod(psiDeg - a - shiftDeg, 720);
  if (u >= W) return 0;
  return ENGINE.valveLift * Math.pow(Math.sin((Math.PI * u) / W), 2);
}

/** Vačkový hřídel se otáčí poloviční rychlostí než klikový (převod řemene 1 : 2). */
export function camAngleDeg(psiDeg: number, shiftDeg = 0): number {
  return (psiDeg - shiftDeg) / 2;
}

/** Zpoždění vačky ve stupních kliky při přeskočení řemene o `teeth` zubů na vačkové řemenici. */
export function beltSkipShiftDeg(teeth: number): number {
  return teeth * (360 / ENGINE.camPulleyTeeth) * 2;
}

/** Úhel vačky, kterým je nos vačky obrácen dolů (ve stupních), pro dané okno. */
export function lobeCenterCamDeg(kind: "intake" | "exhaust"): number {
  const [a, b] = kind === "intake" ? ENGINE.intakeWindow : ENGINE.exhaustWindow;
  return (a + b) / 4; // střed okna / 2 (kliková → vačková stupně)
}

/** Šířka laloku vačky ve stupních vačkového hřídele. */
export function lobeWidthCamDeg(kind: "intake" | "exhaust"): number {
  const [a, b] = kind === "intake" ? ENGINE.intakeWindow : ENGINE.exhaustWindow;
  return (b - a) / 2;
}

/** Zdvih laloku vačky podle úhlu β od nosu: stejná funkce, jakou je vačka vymodelovaná. */
export function lobeProfile(betaCamDeg: number, kind: "intake" | "exhaust"): number {
  const w = lobeWidthCamDeg(kind);
  if (Math.abs(betaCamDeg) >= w / 2) return 0;
  return ENGINE.valveLift * Math.pow(Math.cos((Math.PI * betaCamDeg) / w), 2);
}

/** Pořadí zapalování 1–3–4–2: pozice válce k (1..4) v pořadí, 0..3. */
export function firingIndex(cylinder: number, n: number): number {
  if (n === 1) return 0;
  return (ENGINE.firingOrder4 as readonly number[]).indexOf(cylinder);
}

/** Fáze cyklu válce (0–720°) podle globální fáze; válce jsou posunuty o 180°. */
export function cylinderPsi(globalPsiDeg: number, cylinder: number, n: number): number {
  return mod(globalPsiDeg - 180 * firingIndex(cylinder, n), 720);
}

/** Úhel kliky ve válci: HÚ = 0. Klikový hřídel řadového čtyřválce je rovinný (písty 1 a 4 jdou spolu, 2 a 3 opačně). */
export function cylinderCrankDeg(globalPsiDeg: number, cylinder: number, n: number): number {
  return mod(cylinderPsi(globalPsiDeg, cylinder, n), 360);
}

/** Posun klikového čepu válce na hřídeli (stupně): válce 2 a 3 mají čep otočený o 180°. */
export function throwOffsetDeg(cylinder: number, n: number): number {
  if (n === 1) return 0;
  return cylinder === 2 || cylinder === 3 ? 180 : 0;
}

export type GasState = { kind: "fresh" | "burnt" | "vacuum" | "mixed"; pressure: number; flame: number };

/** Stav plynu ve válci: odvozuje se z doby cyklu a z toho, zda jsou ventily doopravdy otevřené. */
export function gasState(psiDeg: number, o: { intakeOpen: boolean; exhaustOpen: boolean; spark: boolean }): GasState {
  const p = mod(psiDeg, 720);
  const sealed = !o.intakeOpen && !o.exhaustOpen;
  const stroke = strokeAt(p);
  if (stroke === "intake") {
    if (o.intakeOpen) return { kind: "fresh", pressure: 0.3, flame: 0 };
    return { kind: sealed ? "vacuum" : "burnt", pressure: 0.05, flame: 0 };
  }
  if (stroke === "compression") {
    if (!sealed) return { kind: o.exhaustOpen ? "burnt" : "fresh", pressure: 0.25, flame: 0 };
    const t = (p - 180) / 180;
    return { kind: "fresh", pressure: 0.3 + 0.7 * t * t, flame: 0 };
  }
  if (stroke === "power") {
    if (!sealed) return { kind: "burnt", pressure: 0.3, flame: 0 };
    const t = (p - 360) / 180;
    // zážeh 15° před HÚ (p = 345°), plamen dohoří do konce expanze
    const ignitedFrom = 360 - ENGINE.ignitionAdvance;
    if (!o.spark) return { kind: "fresh", pressure: Math.max(0.15, 1 - 0.85 * t), flame: 0 };
    const sinceIgn = (p - ignitedFrom) / (540 - ignitedFrom);
    return { kind: "burnt", pressure: Math.max(0.2, 1.6 - 1.4 * t), flame: Math.max(0, 1 - sinceIgn * 1.2) };
  }
  // výfuk
  if (o.exhaustOpen) return { kind: "burnt", pressure: 0.2, flame: 0 };
  return { kind: "burnt", pressure: 0.6, flame: 0 };
}

/** Stav plynu při zážehu 15° před HÚ je ještě v kompresi: zvláštní případ pro modul, který vykresluje jiskru. */
export function sparkActive(psiDeg: number): boolean {
  const p = mod(psiDeg, 720);
  return p >= 360 - ENGINE.ignitionAdvance && p < 360 - ENGINE.ignitionAdvance + 12;
}

/** Nejmenší vůle mezi dnem pístu a otevřeným ventilem přes celý cyklus (musí být kladná, jinak by ventil narazil do pístu). */
export function minValveClearance(shiftDeg = 0): number {
  let min = Infinity;
  for (let psi = 0; psi < 720; psi += 0.5) {
    const crown = pistonPosition(rad(psi % 360)) + ENGINE.crownAbovePin;
    for (const kind of ["intake", "exhaust"] as const) {
      const bottom = ENGINE.headY - valveLift(kind, psi, shiftDeg);
      min = Math.min(min, bottom - crown);
    }
  }
  return min;
}

// ---------- ozubená soukolí ----------

/** Převodový poměr dvojice kol: otáčky hnacího / otáčky hnaného = z hnaného / z hnacího. */
export function pairRatio(driverTeeth: number, drivenTeeth: number): number {
  return drivenTeeth / driverTeeth;
}

/** Vnější ozubení obrací smysl otáčení: znaménko po n záběrech. */
export function directionAfterMeshes(meshes: number): 1 | -1 {
  return meshes % 2 === 0 ? 1 : -1;
}

/** Počet otáček hnaného kola při jedné otáčce hnacího (se znaménkem směru jedné dvojice). */
export function drivenAngle(driverAngle: number, driverTeeth: number, drivenTeeth: number): number {
  return (-driverAngle * driverTeeth) / drivenTeeth;
}

/**
 * Fázový posun druhého kola, aby zuby zapadaly do mezer. A je v počátku, B leží ve směru alpha od A.
 * Úhel B = −úhel A · zA / zB + meshPhase(zA, zB, alpha).
 */
export function meshPhase(zA: number, zB: number, alpha: number): number {
  return alpha * (1 + zA / zB) + Math.PI - Math.PI / zB;
}

export function meshedAngleB(thetaA: number, zA: number, zB: number, alpha: number): number {
  return (-thetaA * zA) / zB + meshPhase(zA, zB, alpha);
}

// ---------- převodovka ----------

export const MODULE_GEAR = 0.12; // modul ozubení v jednotkách scény (společný pro všechna kola)

export type GearId = "N" | "1" | "2" | "3" | "4" | "5" | "R";
export const GEARBOX = {
  inputTeeth: 24, // kolo na vstupním hřídeli
  inputCounterTeeth: 36, // kolo předlohy v záběru se vstupním kolem
  // [kolo předlohy zc, kolo na výstupním hřídeli zo]; součet zubů je stejný (stejná osová vzdálenost při stejném modulu)
  pairs: {
    "1": [18, 42],
    "2": [25, 35],
    "3": [31, 29],
    "4": [36, 24],
    "5": [39, 21],
  } as Record<string, [number, number]>,
  reverse: { counterTeeth: 14, idlerTeeth: 18, outputTeeth: 40 },
} as const;

export const GEARBOX_ORDER: GearId[] = ["N", "1", "2", "3", "4", "5", "R"];

/** Celkový převodový poměr (otáčky vstupu / otáčky výstupu); u zpátečky záporný (opačný smysl). null v neutrálu. */
export function gearboxRatio(gear: GearId): number | null {
  if (gear === "N") return null;
  const base = GEARBOX.inputCounterTeeth / GEARBOX.inputTeeth;
  if (gear === "R") return -(base * (GEARBOX.reverse.outputTeeth / GEARBOX.reverse.counterTeeth));
  const [zc, zo] = GEARBOX.pairs[gear];
  return base * (zo / zc);
}

export type GearboxAngles = {
  input: number;
  counter: number;
  /** Volná kola na výstupním hřídeli (každé se točí rychlostí podle záběru s předlohou). */
  freeGears: Record<string, number>;
  idler: number;
  reverseOutput: number;
  /** Výstupní hřídel: poháněný jen při zařazeném stupni, jinak stojí. */
  output: number;
};

export function gearboxAngles(inputAngle: number, gear: GearId, opts: { hasIdler?: boolean } = {}): GearboxAngles {
  const counter = drivenAngle(inputAngle, GEARBOX.inputTeeth, GEARBOX.inputCounterTeeth);
  const freeGears: Record<string, number> = {};
  for (const [id, [zc, zo]] of Object.entries(GEARBOX.pairs)) freeGears[id] = drivenAngle(counter, zc, zo);
  const idler = drivenAngle(counter, GEARBOX.reverse.counterTeeth, GEARBOX.reverse.idlerTeeth);
  const reverseOutput = drivenAngle(idler, GEARBOX.reverse.idlerTeeth, GEARBOX.reverse.outputTeeth);
  let output = 0;
  if (gear === "R") output = opts.hasIdler === false ? 0 : reverseOutput;
  else if (gear !== "N") output = freeGears[gear];
  return { input: inputAngle, counter, freeGears, idler, reverseOutput, output };
}

// ---------- hodinový stroj ----------

export const CLOCK = {
  escapeTeeth: 30,
  // dvojice [pastorek, kolo]: pastorek na hřídeli rychlejšího kola, kolo na hřídeli pomalejšího
  trainToMinute: [
    [10, 60],
    [6, 60],
  ] as [number, number][],
  motionWork: [
    [10, 30],
    [8, 32],
  ] as [number, number][],
  g: 9.80665,
} as const;

/** Perioda matematického kyvadla (malé výchylky), L v metrech. */
export function pendulumPeriod(lengthM: number): number {
  return TAU * Math.sqrt(lengthM / CLOCK.g);
}

/** Délka kyvadla v metrech pro danou periodu. */
export function pendulumLength(periodS: number): number {
  return CLOCK.g * Math.pow(periodS / TAU, 2);
}

export function pendulumAngle(t: number, periodS: number, amplitude: number): number {
  return amplitude * Math.cos((TAU * t) / periodS);
}

/**
 * Úhel unášecího kola (rad): za každý půlkmit kyvadla (každý průchod střední polohou) se kolo posune o půl zubu
 * (360° / 30 zubů / 2 = 6°). Mezi průchody kolo stojí (je zachycené paletou kotvy).
 */
export function escapeWheelAngle(t: number, periodS: number): number {
  const half = periodS / 2;
  const u = t / half - 0.5; // průchody středem jsou v u = 0, 1, 2 …
  const n = Math.floor(u);
  const f = u - n;
  const w = 0.14; // podíl půlkmitu, během něhož se kolo posune
  const x = Math.min(1, f / w);
  const smooth = x * x * (3 - 2 * x);
  const step = TAU / CLOCK.escapeTeeth / 2;
  return step * (n + 1 + smooth) - step; // na t = 0 (u = −0,5): n = −1 → 0
}

/** Převod unášecí kolo → minutový hřídel (součin převodů ve vlnách, bez znaménka). */
export function trainRatioToMinute(): number {
  return CLOCK.trainToMinute.reduce((r, [pinion, wheel]) => r * (wheel / pinion), 1);
}

export function motionWorkRatio(): number {
  return CLOCK.motionWork.reduce((r, [pinion, wheel]) => r * (wheel / pinion), 1);
}

/** Úhly ručiček (rad, ve směru hodinových ručiček) podle úhlu unášecího kola. Směr: dvě dvojice kol = stejný smysl. */
export function handAnglesFromEscape(escapeAngle: number) {
  const second = escapeAngle; // sekundová ručička je na hřídeli unášecího kola
  const minute = second / trainRatioToMinute();
  const hour = minute / motionWorkRatio();
  return { second, minute, hour };
}

/** Úhly hřídelí (se znaménkem otáčení každého kola) – pro vykreslení soukolí. */
export function clockShaftAngles(escapeAngle: number) {
  const a0 = escapeAngle; // hřídel unášecího kola
  const [p1, w1] = CLOCK.trainToMinute[0];
  const [p2, w2] = CLOCK.trainToMinute[1];
  const b = drivenAngle(a0, p1, w1);
  const c = drivenAngle(b, p2, w2); // minutový hřídel
  const [m1, mw1] = CLOCK.motionWork[0];
  const [m2, mw2] = CLOCK.motionWork[1];
  const d = drivenAngle(c, m1, mw1);
  const hour = drivenAngle(d, m2, mw2);
  return { a0, b, c, d, hour };
}

/** Odchylka hodin za den (s) při jiné délce kyvadla než správné. Kladná = předcházejí. */
export function clockDailyError(actualLengthM: number, designLengthM: number): number {
  return 86400 * (pendulumPeriod(designLengthM) / pendulumPeriod(actualLengthM) - 1);
}

// ---------- jízdní kolo ----------

export const BIKE = {
  chainPitch: 0.127, // 12,7 mm v jednotkách scény (1 jednotka = 10 cm)
  chainrings: [34, 50],
  cassette: [11, 13, 15, 17, 19, 21, 24, 28],
  wheelRadius: 3.4, // 0,34 m
  crankLength: 1.7,
  chainstay: 4.2,
} as const;

export const sprocketRadius = (teeth: number) => (BIKE.chainPitch * teeth) / TAU;
export function bikeRatio(ring: number, cog: number): number {
  return ring / cog;
}
/** Úhel zadního kola (rad) při úhlu kliky (rad): kolo i kazeta se otáčejí stejným smyslem jako klika. */
export function wheelAngle(crankAngle: number, ring: number, cog: number): number {
  return crankAngle * bikeRatio(ring, cog);
}
/** Rychlost jízdy v km/h při kadenci (ot/min). */
export function speedKmh(cadenceRpm: number, ring: number, cog: number, wheelRadiusM = BIKE.wheelRadius / 10): number {
  const wheelRps = (cadenceRpm / 60) * bikeRatio(ring, cog);
  return wheelRps * TAU * wheelRadiusM * 3.6;
}

export type ChainPath = {
  length: number;
  pointAt: (s: number) => { x: number; y: number; angle: number };
};

/** Řetěz kolem dvou pastorků (kolo vpravo v počátku, zadní pastorek vlevo ve vzdálenosti C), oběh po směru hodinových ručiček. */
export function chainPath(R1: number, R2: number, C: number): ChainPath {
  const nx = -(R1 - R2) / C;
  const ny = Math.sqrt(1 - nx * nx);
  const t1u = { x: R1 * nx, y: R1 * ny };
  const t2u = { x: -C + R2 * nx, y: R2 * ny };
  const t1l = { x: R1 * nx, y: -R1 * ny };
  const t2l = { x: -C + R2 * nx, y: -R2 * ny };
  const phiUp = Math.atan2(ny, nx);
  const phiLo = Math.atan2(-ny, nx);
  const sweep1 = phiUp - phiLo;
  const sweep2 = TAU - sweep1;
  const top = Math.hypot(t1u.x - t2u.x, t1u.y - t2u.y);
  const lengths = [top, R1 * sweep1, top, R2 * sweep2];
  const total = lengths.reduce((a, b) => a + b, 0);
  const pointAt = (sIn: number) => {
    let s = mod(sIn, total);
    if (s < lengths[0]) {
      const k = s / top;
      return { x: t2u.x + (t1u.x - t2u.x) * k, y: t2u.y + (t1u.y - t2u.y) * k, angle: Math.atan2(t1u.y - t2u.y, t1u.x - t2u.x) };
    }
    s -= lengths[0];
    if (s < lengths[1]) {
      const phi = phiUp - s / R1;
      return { x: R1 * Math.cos(phi), y: R1 * Math.sin(phi), angle: phi - Math.PI / 2 };
    }
    s -= lengths[1];
    if (s < lengths[2]) {
      const k = s / top;
      return { x: t1l.x + (t2l.x - t1l.x) * k, y: t1l.y + (t2l.y - t1l.y) * k, angle: Math.atan2(t2l.y - t1l.y, t2l.x - t1l.x) };
    }
    s -= lengths[2];
    const phi = phiLo - s / R2;
    return { x: -C + R2 * Math.cos(phi), y: R2 * Math.sin(phi), angle: phi - Math.PI / 2 };
  };
  return { length: total, pointAt };
}
