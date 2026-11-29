import { test } from "node:test";
import assert from "node:assert/strict";
import {
  BIKE,
  CLOCK,
  ENGINE,
  GEARBOX,
  GEARBOX_ORDER,
  beltSkipShiftDeg,
  bikeRatio,
  camAngleDeg,
  chainPath,
  clockDailyError,
  clockShaftAngles,
  cylinderCrankDeg,
  cylinderPsi,
  deg,
  directionAfterMeshes,
  drivenAngle,
  escapeWheelAngle,
  gasState,
  gearboxAngles,
  gearboxRatio,
  handAnglesFromEscape,
  lobeCenterCamDeg,
  lobeProfile,
  lobeWidthCamDeg,
  meshPhase,
  meshedAngleB,
  minValveClearance,
  motionWorkRatio,
  pendulumLength,
  pendulumPeriod,
  pistonPosition,
  pistonVelocityPerRad,
  rad,
  rodAngle,
  speedKmh,
  sprocketRadius,
  strokeAt,
  throwOffsetDeg,
  trainRatioToMinute,
  valveLift,
  wheelAngle,
  crankPin,
} from "./kinematics.ts";

const near = (a: number, b: number, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} != ${b}`);

test("píst: horní a dolní úvrať, zdvih = 2·r", () => {
  near(pistonPosition(0), ENGINE.crankR + ENGINE.rodL);
  near(pistonPosition(Math.PI), ENGINE.rodL - ENGINE.crankR);
  near(pistonPosition(0) - pistonPosition(Math.PI), 2 * ENGINE.crankR);
});

test("píst: ojnice má stále stejnou délku (vzdálenost čepů)", () => {
  for (let d = 0; d < 360; d += 7) {
    const th = rad(d);
    const [px, py] = crankPin(th);
    const y = pistonPosition(th);
    near(Math.hypot(px - 0, py - y), ENGINE.rodL, 1e-9);
    // úhel ojnice sedí s geometrií
    near(Math.sin(rodAngle(th)) * ENGINE.rodL, px, 1e-9);
  }
});

test("píst: dráha je souměrná kolem HÚ, ale ne sinusová (ojnice konečné délky)", () => {
  near(pistonPosition(rad(40)), pistonPosition(rad(-40)));
  // při 90° kliky je píst pod středem zdvihu
  const mid = (pistonPosition(0) + pistonPosition(Math.PI)) / 2;
  assert.ok(pistonPosition(Math.PI / 2) < mid);
  near(pistonPosition(Math.PI / 2), Math.sqrt(ENGINE.rodL ** 2 - ENGINE.crankR ** 2), 1e-12);
});

test("píst: rychlost je derivace polohy a nulová v úvratích", () => {
  near(pistonVelocityPerRad(0), 0, 1e-12);
  near(pistonVelocityPerRad(Math.PI), 0, 1e-12);
  for (const d of [20, 70, 130, 250]) {
    const h = 1e-6;
    const num = (pistonPosition(rad(d) + h) - pistonPosition(rad(d) - h)) / (2 * h);
    near(pistonVelocityPerRad(rad(d)), num, 1e-6);
  }
  assert.ok(pistonVelocityPerRad(rad(60)) < 0); // dolů při 0–180°
  assert.ok(pistonVelocityPerRad(rad(300)) > 0); // nahoru při 180–360°
});

test("čtyřtakt: pořadí taktů a 720° na cyklus", () => {
  assert.equal(strokeAt(10), "intake");
  assert.equal(strokeAt(200), "compression");
  assert.equal(strokeAt(400), "power");
  assert.equal(strokeAt(600), "exhaust");
  assert.equal(strokeAt(720 + 10), "intake");
  // sání a expanze jdou dolů, komprese a výfuk nahoru
  for (const [psi, down] of [[90, true], [270, false], [450, true], [630, false]] as const) {
    const v = pistonVelocityPerRad(rad(psi % 360));
    assert.equal(v < 0, down, `psi ${psi}`);
  }
});

test("rozvod: sací ventil jen kolem sání, výfukový jen kolem výfuku, nikdy oba ve kompresi a expanzi", () => {
  assert.ok(valveLift("intake", 90) > 0.1);
  assert.ok(valveLift("exhaust", 630) > 0.1);
  assert.equal(valveLift("intake", 630), 0);
  assert.equal(valveLift("exhaust", 90), 0);
  for (let psi = 215; psi <= 495; psi += 1) {
    assert.equal(valveLift("intake", psi), 0, `sací otevřený v ${psi}°`);
    assert.equal(valveLift("exhaust", psi), 0, `výfukový otevřený v ${psi}°`);
  }
  // krátké překrytí u HÚ je malé (zdvih jen setiny)
  assert.ok(valveLift("intake", 0) < 0.01 && valveLift("exhaust", 0) < 0.01);
  // nejvyšší zdvih = zdvih vačky
  let max = 0;
  for (let psi = 0; psi < 720; psi += 0.5) max = Math.max(max, valveLift("intake", psi));
  near(max, ENGINE.valveLift, 1e-4);
});

test("vačka se otáčí poloviční rychlostí a její profil dává stejný zdvih jako rozvodový diagram", () => {
  near(camAngleDeg(720), 360);
  near(camAngleDeg(360), 180);
  for (const kind of ["intake", "exhaust"] as const) {
    const center = lobeCenterCamDeg(kind);
    for (let psi = 0; psi < 720; psi += 5) {
      const beta = camAngleDeg(psi) - center;
      const wrapped = ((beta + 180) % 360 + 360) % 360 - 180;
      near(lobeProfile(wrapped, kind), valveLift(kind, psi), 1e-9);
    }
    assert.ok(lobeWidthCamDeg(kind) < 180);
  }
});

test("přeskočený řemen posune rozvod, ale ventil nenarazí do pístu", () => {
  near(beltSkipShiftDeg(2), 2 * (360 / ENGINE.camPulleyTeeth) * 2);
  assert.ok(minValveClearance(0) > 0.02, `vůle ${minValveClearance(0)}`);
  assert.ok(minValveClearance(beltSkipShiftDeg(2)) > 0.02, `vůle po přeskoku ${minValveClearance(beltSkipShiftDeg(2))}`);
  // sací ventil se po přeskoku otvírá později
  assert.ok(valveLift("intake", 5, beltSkipShiftDeg(2)) < 1e-9);
  assert.ok(valveLift("intake", 5, 0) > 0);
});

test("řadový čtyřválec: pořadí zapalování 1-3-4-2 a rovinná klika", () => {
  // začátek expanze (360°) ve válcích v pořadí 1, 3, 4, 2 po 180° globální fáze
  const powerStart = (cyl: number) => {
    for (let g = 0; g < 720; g += 1) if (cylinderPsi(g, cyl, 4) === 360) return g;
    return -1;
  };
  const base = powerStart(1);
  const order = [1, 2, 3, 4].map((c) => [c, (powerStart(c) - base + 720) % 720]).sort((a, b) => a[1] - b[1]).map((x) => x[0]);
  assert.deepEqual(order, [1, 3, 4, 2]);
  assert.deepEqual([1, 2, 3, 4].map((c) => powerStart(c) % 180), [0, 0, 0, 0]);
  // v každém okamžiku je každý takt přesně v jednom válci
  for (let g = 0; g < 720; g += 15) {
    const strokes = [1, 2, 3, 4].map((c) => strokeAt(cylinderPsi(g, c, 4)));
    assert.deepEqual([...strokes].sort(), ["compression", "exhaust", "intake", "power"]);
  }
  // píst ve válci k je tam, kam ho posadí čep: úhel kliky válce = globální úhel + posun čepu
  for (let g = 0; g < 720; g += 10) {
    for (const c of [1, 2, 3, 4]) {
      const fromCycle = cylinderCrankDeg(g, c, 4);
      const fromPin = (((g + throwOffsetDeg(c, 4)) % 360) + 360) % 360;
      near(((fromCycle - fromPin + 540) % 360) - 180, 0, 1e-9);
    }
  }
});

test("plyn ve válci: komprese a expanze jen při zavřených ventilech", () => {
  const sealedFlame = gasState(375, { intakeOpen: false, exhaustOpen: false, spark: true });
  assert.ok(sealedFlame.flame > 0.5 && sealedFlame.kind === "burnt");
  assert.equal(gasState(375, { intakeOpen: false, exhaustOpen: false, spark: false }).flame, 0);
  assert.equal(gasState(375, { intakeOpen: false, exhaustOpen: false, spark: false }).kind, "fresh");
  assert.ok(gasState(350, { intakeOpen: false, exhaustOpen: false, spark: true }).pressure > gasState(200, { intakeOpen: false, exhaustOpen: false, spark: true }).pressure);
  // chybějící ventil nechá válec otevřený: tlak v kompresi nestoupne
  assert.ok(gasState(350, { intakeOpen: true, exhaustOpen: false, spark: true }).pressure < 0.5);
  assert.equal(gasState(90, { intakeOpen: false, exhaustOpen: false, spark: true }).kind, "vacuum");
});

test("ozubená kola: poměr a směr", () => {
  near(drivenAngle(2 * Math.PI, 20, 40), -Math.PI); // dvojnásobný počet zubů = poloviční otáčky, opačný směr
  assert.equal(directionAfterMeshes(1), -1);
  assert.equal(directionAfterMeshes(2), 1);
  assert.equal(directionAfterMeshes(3), -1);
});

test("záběr: zuby vždy zapadají do mezer", () => {
  for (const [zA, zB, alpha] of [[24, 36, Math.PI / 2], [18, 42, 0.3], [10, 60, 2.2], [31, 29, -1]] as const) {
    for (let k = 0; k < 40; k++) {
      const thA = k * 0.37;
      const thB = meshedAngleB(thA, zA, zB, alpha);
      const a = Math.cos(zA * (alpha - thA));
      const b = Math.cos(zB * (alpha + Math.PI - thB));
      near(a + b, 0, 1e-9);
    }
    near(meshPhase(zA, zB, alpha), alpha * (1 + zA / zB) + Math.PI - Math.PI / zB);
  }
});

test("převodovka: poměry stupňů a směr otáčení", () => {
  const expected: Record<string, number> = { "1": 3.5, "2": 2.1, "4": 1.0 };
  for (const [g, r] of Object.entries(expected)) near(gearboxRatio(g as "1")!, r, 0.01);
  assert.equal(gearboxRatio("N"), null);
  const ratios = (["1", "2", "3", "4", "5"] as const).map((g) => gearboxRatio(g)!);
  for (let i = 1; i < ratios.length; i++) assert.ok(ratios[i] < ratios[i - 1], "poměry musí klesat");
  assert.ok(gearboxRatio("R")! < 0);
  // všechny dvojice mají stejný součet zubů, tedy stejnou osovou vzdálenost při stejném modulu
  const sums = Object.values(GEARBOX.pairs).map(([a, b]) => a + b);
  assert.ok(sums.every((s) => s === GEARBOX.inputTeeth + GEARBOX.inputCounterTeeth));
  for (const g of GEARBOX_ORDER) {
    if (g === "N") continue;
    const a = gearboxAngles(2 * Math.PI, g);
    near(a.output, (2 * Math.PI) / gearboxRatio(g)!, 1e-9);
    if (g === "R") assert.ok(a.output < 0);
    else assert.ok(a.output > 0);
  }
  assert.equal(gearboxAngles(5, "N").output, 0);
  assert.equal(gearboxAngles(5, "R", { hasIdler: false }).output, 0);
  // vstup a předloha se otáčejí opačně
  const a = gearboxAngles(1, "3");
  assert.ok(a.counter < 0 && a.input > 0);
  // zpátečka: mezikolo se točí stejně jako vstup, výstup opačně
  const r = gearboxAngles(1, "R");
  assert.ok(r.idler > 0 && r.reverseOutput < 0);
});

test("hodiny: kyvadlo 2 s a krokování unášecího kola", () => {
  near(pendulumPeriod(pendulumLength(2)), 2, 1e-12);
  assert.ok(Math.abs(pendulumLength(2) - 0.994) < 0.001);
  near(deg(escapeWheelAngle(0, 2)), 0, 1e-9);
  near(deg(escapeWheelAngle(60, 2)), 360, 1e-9);
  near(deg(escapeWheelAngle(1, 2)), 6, 1e-9);
  // posun je skokový: mezi dvěma průchody kyvadla kolo stojí
  near(escapeWheelAngle(0.8, 2), escapeWheelAngle(1.3, 2), 1e-9);
  // nikdy nejde zpět
  let prev = -1;
  for (let t = 0; t < 30; t += 0.01) {
    const a = escapeWheelAngle(t, 2);
    assert.ok(a >= prev - 1e-12);
    prev = a;
  }
});

test("hodiny: převody sekunda – minuta – hodina", () => {
  near(trainRatioToMinute(), 60);
  near(motionWorkRatio(), 12);
  const h = handAnglesFromEscape(escapeWheelAngle(3600, 2));
  near(((deg(h.second) + 180) % 360 + 360) % 360 - 180, 0, 1e-6);
  near(deg(h.minute), 360, 1e-6);
  near(deg(h.hour), 30, 1e-6);
  const h12 = handAnglesFromEscape(escapeWheelAngle(12 * 3600, 2));
  near(deg(h12.hour), 360, 1e-6);
  // osové vzdálenosti: pastorek + kolo souřadnice motion work musí dát stejnou osu hodinové a minutové ručičky
  const [[p1, w1], [p2, w2]] = CLOCK.motionWork;
  assert.equal(p1 + w1, p2 + w2);
  // směr: všechny ručičky ve stejném smyslu, vnitřní hřídele střídavě
  const s = clockShaftAngles(1);
  assert.ok(s.a0 > 0 && s.b < 0 && s.c > 0 && s.d < 0 && s.hour > 0);
});

test("hodiny: kratší kyvadlo = hodiny předbíhají", () => {
  assert.ok(clockDailyError(pendulumLength(2) * 0.9, pendulumLength(2)) > 0);
  assert.ok(clockDailyError(pendulumLength(2) * 1.1, pendulumLength(2)) < 0);
  near(clockDailyError(pendulumLength(2), pendulumLength(2)), 0, 1e-9);
  // kratší o 10 % = asi 78 minut za den (text v text.ts)
  near(clockDailyError(pendulumLength(2) * 0.9, pendulumLength(2)) / 60, 77.9, 0.1);
});

test("kolo: převod a rychlost", () => {
  near(bikeRatio(50, 25), 2);
  near(wheelAngle(2 * Math.PI, 50, 11), (2 * Math.PI * 50) / 11);
  // 90 ot/min na 50/17 a kole o poloměru 0,34 m ≈ 34 km/h
  const v = speedKmh(90, 50, 17);
  assert.ok(v > 33 && v < 35, String(v));
  // zdvojený převod = dvojnásobná rychlost
  near(speedKmh(60, 50, 10) / speedKmh(60, 25, 10), 2, 1e-9);
});

test("řetěz: délka oběhu odpovídá geometrii a bod leží na obvodu", () => {
  const R1 = sprocketRadius(50);
  const R2 = sprocketRadius(17);
  const path = chainPath(R1, R2, BIKE.chainstay);
  // pro stejné poloměry by byla délka 2C + 2πR
  const eq = chainPath(1, 1, 5);
  near(eq.length, 2 * 5 + 2 * Math.PI, 1e-9);
  assert.ok(path.length > 2 * BIKE.chainstay);
  // bod na horní větvi leží mezi tečnami a směr je dopředu (kladné x)
  const p = path.pointAt(0.1);
  assert.ok(Math.cos(p.angle) > 0);
  // bod na oblouku velkého kola je od středu R1 daleko
  const mid = path.pointAt(path.length * 0.35);
  const onRing = Math.abs(Math.hypot(mid.x, mid.y) - R1) < 1e-9;
  const onCog = Math.abs(Math.hypot(mid.x + BIKE.chainstay, mid.y) - R2) < 1e-9;
  assert.ok(onRing || onCog || Math.abs(mid.y) < R1 + 1e-9);
  // spojitost: sousední body jsou blízko
  let last = path.pointAt(0);
  for (let s = 0.01; s < path.length; s += 0.01) {
    const q = path.pointAt(s);
    assert.ok(Math.hypot(q.x - last.x, q.y - last.y) < 0.02, `skok v s=${s}`);
    last = q;
  }
  // obvod je uzavřený
  const end = path.pointAt(path.length - 1e-9);
  const start = path.pointAt(0);
  assert.ok(Math.hypot(end.x - start.x, end.y - start.y) < 1e-6);
});

test("řetěz: rychlost řetězu = obvodová rychlost obou pastorků", () => {
  // otočení kliky o jeden zub převodníku posune řetěz o jednu rozteč a pastorek se otočí o 1/z otáčky
  const ring = 50;
  const cog = 20;
  const theta = (2 * Math.PI) / ring; // jeden zub převodníku
  const chainTravel = theta * sprocketRadius(ring);
  near(chainTravel, BIKE.chainPitch, 1e-9);
  const cogAngle = wheelAngle(theta, ring, cog);
  near(cogAngle * sprocketRadius(cog), BIKE.chainPitch, 1e-9);
});
