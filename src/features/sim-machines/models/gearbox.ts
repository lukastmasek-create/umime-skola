import * as THREE from "three";
import { COLORS, PartsBuilder, box, cyl, makeGear, mat, type MachineModel, type PoseState } from "./common";
import { GEARBOX, MODULE_GEAR, drivenAngle, gearboxAngles, meshPhase } from "../kinematics";

const M = MODULE_GEAR;
const W = 0.28; // šířka kol
const Y_OUT = 1.8; // osa vstupního / výstupního hřídele (souosé)
const Y_CNT = -1.8; // osa předlohy
const GEAR_X: Record<string, number> = { "5": -2.4, "4": -1.5, "3": -0.4, "2": 0.5, "1": 1.6, R: 2.7 };
const INPUT_X = -3.6;
const SLEEVES: { id: string; x: number; left: string; right: string }[] = [
  { id: "S54", x: -1.95, left: "5", right: "4" },
  { id: "S32", x: 0.05, left: "3", right: "2" },
  { id: "S1R", x: 2.15, left: "1", right: "R" },
];

// Místní souřadnice kol: x → svět y, y → svět z, z → svět x (osa hřídele). Rotace kolem místní z = rotace kolem osy x scény.
const Q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0)));

type Spinner = { holder: THREE.Group; spin: THREE.Group };
function spinner(x: number, y: number, z: number): Spinner {
  const holder = new THREE.Group();
  holder.quaternion.copy(Q);
  holder.position.set(x, y, z);
  const spin = new THREE.Group();
  holder.add(spin);
  return { holder, spin };
}

function shaftKey(spin: THREE.Group, r: number, length: number, x0: number) {
  // klín na hřídeli, aby bylo vidět otáčení (v místním rámci leží osa hřídele na z)
  const key = box(0.07, 0.07, length, mat(COLORS.white, { emissive: COLORS.white }), [r, 0, x0]);
  spin.add(key);
}

export function buildGearbox(): MachineModel {
  const b = new PartsBuilder();
  const shaftMat = mat(COLORS.darkSteel, { metal: 0.8, rough: 0.3 });

  // ---- skříň ----
  const gHousing = b.add("housing", [0, 0, 0], [0, 0, -2.4]);
  gHousing.add(box(10.0, 9.6, 6.6, mat(0x7b8596, { opacity: 0.1, side: THREE.DoubleSide, metal: 0.2 }), [-0.4, 0.1, 0]));
  for (const [x, label] of [[-5.0, "in"], [4.6, "out"]] as const) {
    gHousing.add(box(0.14, 9.6, 6.6, mat(0x6b7a90, { opacity: 0.22, metal: 0.3 }), [x, 0.1, 0]));
    gHousing.add(cyl(0.45, 0.2, "x", mat(COLORS.iron), [x + (label === "in" ? 0.12 : -0.12), Y_OUT, 0]));
    gHousing.add(cyl(0.4, 0.2, "x", mat(COLORS.iron), [x + (label === "in" ? 0.12 : -0.12), Y_CNT, 0]));
  }

  // ---- vstupní hřídel s kolem ----
  const gIn = b.add("inputShaft", [0, 0, 0], [-2.6, 1.0, 0]);
  const inSp = spinner(0, Y_OUT, 0);
  gIn.add(inSp.holder);
  inSp.spin.add(cyl(0.2, 2.3, "z", shaftMat, [0, 0, 0]).rotateX(0));
  // cyl() je podél y/x/z scény; v místním rámci držáku je osa hřídele z, tedy válec bez otočení musí být podél místní z
  inSp.spin.clear();
  const shaftLocal = (r: number, len: number, z0: number) => {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 24), shaftMat);
    c.rotation.x = Math.PI / 2;
    c.position.z = z0;
    return c;
  };
  inSp.spin.add(shaftLocal(0.2, 2.2, -4.1 - INPUT_X + 0.0));
  const inGear = makeGear(GEARBOX.inputTeeth, M, W, 0x25b6a9);
  inSp.spin.add(inGear);
  shaftKey(inSp.spin, 0.2, 2.0, -4.1 - INPUT_X);
  inSp.holder.position.x = INPUT_X;

  // ---- předloha ----
  const gCnt = b.add("counterShaft", [0, 0, 0], [0, -2.4, 0]);
  const cntSp = spinner(0, Y_CNT, 0);
  gCnt.add(cntSp.holder);
  cntSp.holder.position.x = 0;
  cntSp.spin.add(shaftLocal(0.2, 7.8, 0));
  shaftKey(cntSp.spin, 0.2, 7.0, 0);
  const cntInput = makeGear(GEARBOX.inputCounterTeeth, M, W, 0x3d86d6);
  cntInput.position.z = INPUT_X;
  cntSp.spin.add(cntInput);
  for (const [g, [zc]] of Object.entries(GEARBOX.pairs)) {
    const gear = makeGear(zc, M, W, 0x3d86d6);
    gear.position.z = GEAR_X[g];
    cntSp.spin.add(gear);
  }
  const cntRev = makeGear(GEARBOX.reverse.counterTeeth, M, W, 0xc05cd6);
  cntRev.position.z = GEAR_X.R;
  cntSp.spin.add(cntRev);
  cntSp.spin.children.forEach((c) => {
    // posunout kola podél osy: v místním rámci je osa hřídele z, ale hlava držáku je v x = 0
    void c;
  });

  // ---- výstupní hřídel ----
  const gOut = b.add("outputShaft", [0, 0, 0], [2.4, 1.0, 0]);
  const outSp = spinner(0, Y_OUT, 0);
  gOut.add(outSp.holder);
  outSp.spin.add(shaftLocal(0.22, 7.4, 0.5));
  shaftKey(outSp.spin, 0.22, 6.6, 0.5);
  outSp.spin.add(shaftLocal(0.3, 0.5, 4.2));
  outSp.spin.children[outSp.spin.children.length - 1].position.z = 4.3;

  // ---- volná kola na výstupním hřídeli ----
  const freeSpin: Record<string, Spinner> = {};
  const makeFree = (parent: THREE.Group, gearId: string) => {
    const zo = GEARBOX.pairs[gearId][1];
    const sp = spinner(0, Y_OUT, 0);
    sp.holder.position.x = 0;
    parent.add(sp.holder);
    const gear = makeGear(zo, M, W, 0xff9f43);
    gear.position.z = GEAR_X[gearId];
    sp.spin.add(gear);
    freeSpin[gearId] = sp;
  };
  const gLow = b.add("gearsLow", [0, 0, 0], [0.9, 2.8, 0]);
  makeFree(gLow, "1");
  makeFree(gLow, "2");
  const gHigh = b.add("gearsHigh", [0, 0, 0], [-0.9, 2.8, 0]);
  makeFree(gHigh, "3");
  makeFree(gHigh, "4");
  makeFree(gHigh, "5");

  // ---- zpátečka: mezikolo a kolo na výstupním hřídeli ----
  const gIdler = b.add("idler", [0, 0, 0], [0, 0.4, 2.6]);
  const rc = (GEARBOX.reverse.counterTeeth * M) / 2;
  const ri = (GEARBOX.reverse.idlerTeeth * M) / 2;
  const ro = (GEARBOX.reverse.outputTeeth * M) / 2;
  const D = Y_OUT - Y_CNT;
  const dA = rc + ri;
  const dO = ri + ro;
  const aLen = (dA * dA - dO * dO + D * D) / (2 * D);
  const hLen = Math.sqrt(Math.max(0, dA * dA - aLen * aLen));
  const idlerY = Y_CNT + aLen;
  const idlerZ = hLen;
  const idlerSp = spinner(GEAR_X.R, idlerY, idlerZ);
  gIdler.add(idlerSp.holder);
  const idlerGear = makeGear(GEARBOX.reverse.idlerTeeth, M, W, 0xe6b422);
  idlerSp.spin.add(idlerGear);
  idlerSp.spin.add(shaftLocal(0.1, 1.0, 0));
  const revOut = spinner(GEAR_X.R, Y_OUT, 0);
  gIdler.add(revOut.holder);
  const revOutGear = makeGear(GEARBOX.reverse.outputTeeth, M, W, 0xc05cd6);
  revOut.spin.add(revOutGear);

  // ---- řazení: objímky a vidlice ----
  const gSel = b.add("selector", [0, 0, 0], [0, 4.4, 0]);
  const sleeveSp: Record<string, Spinner> = {};
  const sleeveMeshes: Record<string, THREE.Group> = {};
  for (const s of SLEEVES) {
    const sp = spinner(0, Y_OUT, 0);
    gSel.add(sp.holder);
    const g = new THREE.Group();
    const sm = mat(COLORS.brass, { metal: 0.7, rough: 0.3 });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.42, 24), sm);
    body.rotation.x = Math.PI / 2;
    g.add(body);
    g.add(box(0.12, 0.12, 0.3, mat(COLORS.white, { emissive: COLORS.white }), [0.42, 0, 0]));
    g.position.z = s.x;
    sp.spin.add(g);
    sleeveSp[s.id] = sp;
    sleeveMeshes[s.id] = g;
    // vidlice nad objímkou
    const fork = box(0.1, 0.9, 0.42, mat(0xc8ccd4, { metal: 0.6 }), [s.x, Y_OUT + 0.95, 0]);
    gSel.add(fork);
    fork.userData.forkOf = s.id;
  }
  const forks = gSel.children.filter((c) => c.userData.forkOf) as THREE.Mesh[];

  // ---- zubový záběr: pevný posun fáze zubů mezi předlohou a výstupními koly ----
  // Spojnice os míří z předlohy (dole) k výstupnímu hřídeli (nahoře) = místní +x kola, tedy α = 0.
  // Vstupní kolo (nahoře) → kolo předlohy (dole): α = π.
  const phaseCounter0 = meshPhase(GEARBOX.inputTeeth, GEARBOX.inputCounterTeeth, Math.PI); // úhel předlohy = −θ·zA/zB + c
  const phaseFree: Record<string, number> = {};
  for (const [g, [zc, zo]] of Object.entries(GEARBOX.pairs)) phaseFree[g] = meshPhase(zc, zo, 0);
  // Mezikolo: směr od kola předlohy k mezikolu a od mezikola k výstupnímu kolu v místním rámci (x = svět y, y = svět z)
  const alphaToIdler = Math.atan2(idlerZ, idlerY - Y_CNT);
  const alphaIdlerToOut = Math.atan2(0 - idlerZ, Y_OUT - idlerY);
  const phaseIdler = meshPhase(GEARBOX.reverse.counterTeeth, GEARBOX.reverse.idlerTeeth, alphaToIdler);
  const phaseRevOut = meshPhase(GEARBOX.reverse.idlerTeeth, GEARBOX.reverse.outputTeeth, alphaIdlerToOut);

  const parts = b.finalize();
  const slide: Record<string, number> = { S54: 0, S32: 0, S1R: 0 };
  let outAngle = 0;

  const pose = (s: PoseState) => {
    const has = (id: string) => s.installed.has(id);
    const driven = has("inputShaft") && has("counterShaft") && !(s.defect === "gb-no-input");
    const a = driven ? gearboxAngles(s.phase, s.gear, { hasIdler: has("idler") && s.defect !== "gb-no-idler" }) : gearboxAngles(0, "N");
    inSp.spin.rotation.z = s.phase;
    // předloha: úhly se skládají s fázovým posunem záběru (tím zuby vždy zapadnou)
    const cnt = driven ? a.counter + phaseCounter0 : 0;
    cntSp.spin.rotation.z = cnt;
    // volná kola: záběr s předlohou (fáze se počítá z úhlu předlohy, který už obsahuje svůj posun)
    for (const [g, [zc, zo]] of Object.entries(GEARBOX.pairs)) {
      const ang = driven ? drivenAngle(cnt, zc, zo) + phaseFree[g] : 0;
      freeSpin[g].spin.rotation.z = ang;
    }
    const idlerAngle = driven ? drivenAngle(cnt, GEARBOX.reverse.counterTeeth, GEARBOX.reverse.idlerTeeth) + phaseIdler : 0;
    idlerSp.spin.rotation.z = idlerAngle;
    const revAngle = driven ? drivenAngle(idlerAngle, GEARBOX.reverse.idlerTeeth, GEARBOX.reverse.outputTeeth) + phaseRevOut : 0;
    revOut.spin.rotation.z = revAngle;

    // zařazený stupeň: výstupní hřídel je spojen s kolem objímkou (jen pokud jsou všechny potřebné díly)
    const gearPart = s.gear === "1" || s.gear === "2" ? "gearsLow" : s.gear === "R" ? "idler" : "gearsHigh";
    const canEngage =
      driven &&
      s.gear !== "N" &&
      has("selector") &&
      has("outputShaft") &&
      has(gearPart) &&
      !(s.gear === "R" && s.defect === "gb-no-idler");
    if (canEngage) outAngle = s.gear === "R" ? revAngle : (freeSpin[s.gear].spin.rotation.z as number);
    outSp.spin.rotation.z = outAngle;
    for (const sl of SLEEVES) {
      const target = canEngage ? (s.gear === sl.left ? -0.3 : s.gear === sl.right ? 0.3 : 0) : 0;
      slide[sl.id] += (target - slide[sl.id]) * 0.25;
      sleeveMeshes[sl.id].position.z = sl.x + slide[sl.id];
      sleeveSp[sl.id].spin.rotation.z = outAngle;
      const fork = forks.find((f) => f.userData.forkOf === sl.id);
      if (fork) fork.position.x = sl.x + slide[sl.id];
    }
  };

  return { root: b.root, parts, pose, view: { position: [7.5, 5.5, 10.5], target: [-0.4, 0, 0] } };
}
