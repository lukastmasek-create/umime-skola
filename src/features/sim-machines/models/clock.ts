import * as THREE from "three";
import { COLORS, PartsBuilder, box, cyl, makeGear, mat, type MachineModel, type PoseState } from "./common";
import { CLOCK, drivenAngle, escapeWheelAngle, handAnglesFromEscape, meshPhase, pendulumAngle, pendulumLength, pendulumPeriod } from "../kinematics";

const M = 0.1; // modul kol
const GW = 0.16; // šířka kol
const LAYER = { l1: -0.4, l2: 0.1, l3: 0.6, l4: 1.1, esc: 0.6 };

// polohy hřídelí (osy podél z)
const C = new THREE.Vector2(0, 0);
const dBC = ((CLOCK.trainToMinute[1][0] + CLOCK.trainToMinute[1][1]) / 2) * M;
const dAB = ((CLOCK.trainToMinute[0][0] + CLOCK.trainToMinute[0][1]) / 2) * M;
const dCD = ((CLOCK.motionWork[0][0] + CLOCK.motionWork[0][1]) / 2) * M;
const B = new THREE.Vector2(dBC * Math.cos(rad(150)), dBC * Math.sin(rad(150)));
const A0 = new THREE.Vector2(B.x + dAB * Math.cos(rad(60)), B.y + dAB * Math.sin(rad(60)));
const D = new THREE.Vector2(dCD * Math.cos(rad(-40)), dCD * Math.sin(rad(-40)));
const PIVOT = new THREE.Vector2(A0.x, A0.y + 2.3);
const L_UNITS = pendulumLength(2) * 10; // 1 jednotka = 10 cm
const AMPLITUDE = 0.05;

function rad(d: number) {
  return (d * Math.PI) / 180;
}
const dir = (from: THREE.Vector2, to: THREE.Vector2) => Math.atan2(to.y - from.y, to.x - from.x);

function hand(length: number, width: number, color: number, z: number): THREE.Group {
  const g = new THREE.Group();
  const m = mat(color, { metal: 0.3, rough: 0.5 });
  g.add(box(width, length, 0.05, m, [0, length / 2 - 0.1, z]));
  g.add(cyl(width * 1.4, 0.07, "z", m, [0, 0, z]));
  return g;
}

export function buildClock(): MachineModel {
  const b = new PartsBuilder();
  const shaft = mat(COLORS.darkSteel, { metal: 0.8, rough: 0.3 });

  // ---- deska a ciferník ----
  const gPlate = b.add("plate", [0, 0, 0], [0, 0, -3.2]);
  gPlate.add(box(13, 16, 0.12, mat(0x7b8596, { opacity: 0.22, metal: 0.2 }), [-1.4, 0.9, -1.0]));
  const tickMat = mat(COLORS.white, { metal: 0.1 });
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    const big = i % 5 === 0;
    const r = 3.6;
    const t = box(big ? 0.1 : 0.04, big ? 0.38 : 0.2, 0.03, tickMat, [Math.sin(a) * r, Math.cos(a) * r, 2.05]);
    t.rotation.z = -a;
    gPlate.add(t);
    const sub = box(0.03, 0.14, 0.03, tickMat, [A0.x + Math.sin(a) * 1.0, A0.y + Math.cos(a) * 1.0, 2.05]);
    sub.rotation.z = -a;
    if (i % 5 === 0) gPlate.add(sub);
  }
  gPlate.add(cyl(3.9, 0.03, "z", mat(0x2b3550, { opacity: 0.18, metal: 0.1 }), [0, 0, 1.98], 3.9, 48));

  // ---- unášecí kolo (hřídel A0: sekundová osa) ----
  const gEsc = b.add("escapeWheel", [0, 0, 0], [-3.0, 3.0, 2.6]);
  const escSpin = new THREE.Group();
  escSpin.position.set(A0.x, A0.y, 0);
  gEsc.add(escSpin);
  escSpin.add(cyl(0.07, 3.6, "z", shaft, [0, 0, 0.7]));
  const escGear = makeGear(CLOCK.escapeTeeth, M, GW, COLORS.brass, 0xff4d4d);
  escGear.position.z = LAYER.esc;
  escSpin.add(escGear);
  const p1 = makeGear(CLOCK.trainToMinute[0][0], M, GW, 0xa6b0c0);
  p1.position.z = LAYER.l1;
  escSpin.add(p1);

  // ---- mezikolo (hřídel B) ----
  const gMid = b.add("midWheel", [0, 0, 0], [-2.2, 0.6, 1.8]);
  const midSpin = new THREE.Group();
  midSpin.position.set(B.x, B.y, 0);
  gMid.add(midSpin);
  midSpin.add(cyl(0.07, 1.5, "z", shaft, [0, 0, -0.15]));
  const w2 = makeGear(CLOCK.trainToMinute[0][1], M, GW, 0x3d86d6);
  w2.position.z = LAYER.l1;
  midSpin.add(w2);
  const p2 = makeGear(CLOCK.trainToMinute[1][0], M, GW, 0xa6b0c0);
  p2.position.z = LAYER.l2;
  midSpin.add(p2);

  // ---- minutový hřídel (C) ----
  const gMin = b.add("minuteArbor", [0, 0, 0], [0, 0, 3.4]);
  const minSpin = new THREE.Group();
  minSpin.position.set(C.x, C.y, 0);
  gMin.add(minSpin);
  minSpin.add(cyl(0.09, 3.9, "z", shaft, [0, 0, 1.2]));
  const w3 = makeGear(CLOCK.trainToMinute[1][1], M, GW, 0x25b6a9);
  w3.position.z = LAYER.l2;
  minSpin.add(w3);
  const m1 = makeGear(CLOCK.motionWork[0][0], M, GW, 0xa6b0c0);
  m1.position.z = LAYER.l3;
  minSpin.add(m1);

  // ---- hodinové kolečkové soukolí (D + hodinové kolo souosé s C) ----
  const gMotion = b.add("motionWork", [0, 0, 0], [2.8, -1.8, 4.6]);
  const dSpin = new THREE.Group();
  dSpin.position.set(D.x, D.y, 0);
  gMotion.add(dSpin);
  dSpin.add(cyl(0.06, 1.0, "z", shaft, [0, 0, 0.85]));
  const dWheel = makeGear(CLOCK.motionWork[0][1], M, GW, 0xe6b422);
  dWheel.position.z = LAYER.l3;
  dSpin.add(dWheel);
  const dPinion = makeGear(CLOCK.motionWork[1][0], M, GW, 0xa6b0c0);
  dPinion.position.z = LAYER.l4;
  dSpin.add(dPinion);
  const hourSpin = new THREE.Group();
  hourSpin.position.set(C.x, C.y, 0);
  gMotion.add(hourSpin);
  const hourWheel = makeGear(CLOCK.motionWork[1][1], M, GW, 0xc05cd6);
  hourWheel.position.z = LAYER.l4;
  hourSpin.add(hourWheel);
  hourSpin.add(cyl(0.16, 0.9, "z", mat(COLORS.brass, { metal: 0.7 }), [0, 0, 1.45]));

  // ---- kotva (na ose nad unášecím kolem) ----
  const gAnchor = b.add("anchor", [0, 0, 0], [0, 2.2, 5.8]);
  const anchorPivot = new THREE.Group();
  anchorPivot.position.set(PIVOT.x, PIVOT.y, LAYER.esc);
  gAnchor.add(anchorPivot);
  const am = mat(0xd0d6e0, { metal: 0.7 });
  const palletY = A0.y + 1.72 - PIVOT.y;
  for (const sx of [-1, 1]) {
    const arm = box(0.1, 1.2, 0.12, am, [sx * 0.42, palletY / 2 + 0.2, 0]);
    arm.rotation.z = sx * 0.55;
    anchorPivot.add(arm);
    anchorPivot.add(box(0.28, 0.16, 0.14, mat(COLORS.red, { metal: 0.5 }), [sx * 0.8, palletY, 0]));
  }
  anchorPivot.add(cyl(0.12, 0.3, "z", mat(COLORS.brass, { metal: 0.7 }), [0, 0, 0]));
  anchorPivot.add(cyl(0.04, 1.8, "z", shaft, [0, 0, -0.9]));

  // ---- kyvadlo ----
  const gPend = b.add("pendulum", [0, 0, 0], [0, 0, -3.6]);
  const pendPivot = new THREE.Group();
  pendPivot.position.set(PIVOT.x, PIVOT.y, -1.7);
  gPend.add(pendPivot);
  pendPivot.add(box(0.07, L_UNITS, 0.05, mat(COLORS.steel, { metal: 0.8 }), [0, -L_UNITS / 2, 0]));
  const bob = new THREE.Group();
  bob.add(cyl(0.75, 0.3, "z", mat(COLORS.brass, { metal: 0.8, rough: 0.25 }), [0, 0, 0], 0.75, 36));
  bob.add(cyl(0.2, 0.34, "z", mat(0xfff0b0, { emissive: 0xaa8800 }), [0, 0, 0]));
  bob.position.y = -L_UNITS;
  pendPivot.add(bob);
  // matice pro seřízení délky: posouvá se po tyči (viz závada)
  const nut = box(0.22, 0.22, 0.14, mat(COLORS.red, { metal: 0.4 }), [0, -L_UNITS + 0.9, 0]);
  pendPivot.add(nut);

  // ---- ručičky ----
  const gSec = b.add("secondHand", [0, 0, 0], [0, 0, 8.0]);
  const secHand = hand(0.95, 0.03, 0xff4d4d, 2.3);
  secHand.position.set(A0.x, A0.y, 0);
  gSec.add(secHand);
  const gMinH = b.add("minuteHand", [0, 0, 0], [0, 0, 7.0]);
  const minHand = hand(3.2, 0.09, 0xe8ecf4, 2.6);
  gMinH.add(minHand);
  const gHourH = b.add("hourHand", [0, 0, 0], [0, 0, 6.0]);
  const hourHand = hand(2.2, 0.14, 0xe8ecf4, 2.35);
  gHourH.add(hourHand);

  const parts = b.finalize();

  // ---- fázové posuny záběru (pevné konstanty) ----
  const [[pa, wa], [pb, wb]] = CLOCK.trainToMinute;
  const [[pc, wc], [pd, wd]] = CLOCK.motionWork;
  const c1 = meshPhase(pa, wa, dir(A0, B));
  const c2 = meshPhase(pb, wb, dir(B, C));
  const c3 = meshPhase(pc, wc, dir(C, D));
  const c4 = meshPhase(pd, wd, dir(D, C));

  const pose = (s: PoseState) => {
    const has = (id: string) => s.installed.has(id);
    const t = s.phase;
    const short = s.defect === "clock-short-pendulum";
    const lenM = pendulumLength(2) * (short ? 0.9 : 1);
    const T = pendulumPeriod(lenM);
    const governed = has("anchor") && has("pendulum") && s.defect !== "clock-no-anchor";
    // bez kotvy se soukolí rozběhne volně (jen kinematicky, poměry kol zůstávají)
    const esc = governed ? escapeWheelAngle(t, T) : t * (Math.PI / 2);
    const swing = governed ? pendulumAngle(t, T, AMPLITUDE) : 0;
    anchorPivot.rotation.z = swing;
    pendPivot.rotation.z = swing;
    nut.position.y = -L_UNITS * (short ? 0.9 : 1) + 0.9;
    bob.position.y = -L_UNITS * (short ? 0.9 : 1);
    // geometrický úhel (proti směru hodinových ručiček je kladný): hřídel unášecího kola se otáčí po směru
    const thA0 = -esc;
    const thB = drivenAngle(thA0, pa, wa) + c1;
    const thC = drivenAngle(thB, pb, wb) + c2;
    const thD = drivenAngle(thC, pc, wc) + c3;
    const thH = drivenAngle(thD, pd, wd) + c4;
    escSpin.rotation.z = thA0;
    midSpin.rotation.z = thB;
    minSpin.rotation.z = thC;
    dSpin.rotation.z = thD;
    hourSpin.rotation.z = thH;
    const hands = handAnglesFromEscape(esc);
    secHand.rotation.z = -hands.second;
    minHand.rotation.z = -hands.minute;
    hourHand.rotation.z = -hands.hour;
  };

  return { root: b.root, parts, pose, view: { position: [0.5, 1.5, 21], target: [-0.5, 1.2, 0] } };
}
