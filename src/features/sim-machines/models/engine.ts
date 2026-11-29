import * as THREE from "three";
import { COLORS, PartsBuilder, box, cyl, makeGear, mat, type MachineModel, type PoseState } from "./common";
import {
  ENGINE,
  beltSkipShiftDeg,
  chainPath,
  cylinderPsi,
  deg,
  gasState,
  lobeProfile,
  lobeCenterCamDeg,
  firingIndex,
  pistonPosition,
  rad,
  rodAngle,
  sparkActive,
  throwOffsetDeg,
  valveLift,
} from "../kinematics";

const R = ENGINE.crankR;
const L = ENGINE.rodL;
const CAM_Y = ENGINE.camY;
const VALVE_TOP = ENGINE.valveTop;
const SPRING_BASE = 3.1;
const SPRING_TOP = 3.7;
const PIN_OFFSET_Z = 0.22; // vzdálenost ventilů od středu válce (ventily v řadě podél hřídele)
const BELT_STROKES = 26;

/** Vačka s válečkovým zdvihátkem: dráha středu válečku (roztečná křivka) má poloměr základ + zdvih, povrch vačky je od ní odsazen o poloměr válečku. */
function camLobeGeometry(kind: "intake" | "exhaust", noseCwFromUp: number, width: number): THREE.ExtrudeGeometry {
  const pitchBase = ENGINE.camBaseR + ENGINE.followerR;
  const N = 144;
  const P: [number, number][] = [];
  for (let i = 0; i < N; i++) {
    const phi = (i / N) * Math.PI * 2; // úhel po směru hodinových ručiček od +y
    let beta = deg(phi) - deg(noseCwFromUp);
    beta = ((((beta + 180) % 360) + 360) % 360) - 180;
    const r = pitchBase + lobeProfile(beta, kind);
    P.push([r * Math.sin(phi), r * Math.cos(phi)]);
  }
  const shape = new THREE.Shape();
  for (let i = 0; i < N; i++) {
    const a = P[(i + N - 1) % N];
    const b = P[(i + 1) % N];
    const tx = b[0] - a[0];
    const ty = b[1] - a[1];
    const tl = Math.hypot(tx, ty) || 1;
    let nx = ty / tl;
    let ny = -tx / tl;
    if (nx * P[i][0] + ny * P[i][1] < 0) {
      nx = -nx;
      ny = -ny;
    }
    const x = P[i][0] - ENGINE.followerR * nx;
    const y = P[i][1] - ENGINE.followerR * ny;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  const g = new THREE.ExtrudeGeometry(shape, { depth: width, bevelEnabled: false, curveSegments: 1 });
  g.translate(0, 0, -width / 2);
  return g;
}

export function buildEngine(n: number): MachineModel {
  const b = new PartsBuilder();
  const zk = (k: number) => (k - (n - 1) / 2) * ENGINE.cylinderPitch; // k = 0..n-1 (válec k+1)
  const zMin = zk(0) - 0.75;
  const zMax = zk(n - 1) + 0.75;
  const zPulley = zMax + 0.55;
  const zFly = zMin - 0.5;
  const span = zMax - zMin;

  // ---- blok motoru ----
  const gBlock = b.add("block", [0, 0, 0], [0, -0.7, 0]);
  const blockMat = mat(0x7b8596, { opacity: 0.32, side: THREE.DoubleSide, metal: 0.3 });
  gBlock.add(box(2.1, 1.6, span, blockMat, [0, -0.75, (zMin + zMax) / 2]));
  for (let k = 0; k < n; k++) {
    const linerGeo = new THREE.CylinderGeometry(ENGINE.boreR + 0.04, ENGINE.boreR + 0.04, ENGINE.headY - 0.55, 40, 1, true);
    const liner = new THREE.Mesh(linerGeo, mat(0x8d99ac, { opacity: 0.38, side: THREE.DoubleSide, metal: 0.3 }));
    liner.position.set(0, (ENGINE.headY + 0.55) / 2, zk(k));
    gBlock.add(liner);
  }
  gBlock.add(box(2.4, 0.18, span + 0.2, mat(COLORS.iron, { metal: 0.3 }), [0, -1.6, (zMin + zMax) / 2]));

  // ---- klikový hřídel ----
  const gCrank = b.add("crank", [0, 0, 0], [0, -2.5, 0]);
  const crankMotion = new THREE.Group();
  gCrank.add(crankMotion);
  const crankMat = mat(COLORS.darkSteel, { metal: 0.7, rough: 0.35 });
  crankMotion.add(cyl(0.17, zPulley + 0.3 - zFly, "z", crankMat, [0, 0, (zPulley + 0.3 + zFly) / 2]));
  for (let k = 0; k < n; k++) {
    const delta = rad(throwOffsetDeg(k + 1, n));
    const throwG = new THREE.Group();
    throwG.rotation.z = -delta;
    throwG.position.z = zk(k);
    for (const sz of [-0.2, 0.2]) {
      throwG.add(box(0.38, R, 0.1, crankMat, [0, R / 2, sz]));
      throwG.add(cyl(0.2, 0.1, "z", crankMat, [0, 0, sz]));
      throwG.add(cyl(0.2, 0.1, "z", crankMat, [0, R, sz]));
      // protizávaží: půlkruh na opačné straně
      const cw = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.1, 24, 1, false, -Math.PI / 2, Math.PI), mat(COLORS.iron, { metal: 0.5 }));
      cw.rotation.x = Math.PI / 2; // půlkruh na straně proti čepu
      cw.position.set(0, 0, sz);
      throwG.add(cw);
    }
    throwG.add(cyl(0.14, 0.3, "z", mat(COLORS.steel, { metal: 0.8, rough: 0.25 }), [0, R, 0]));
    crankMotion.add(throwG);
  }
  const crankPulley = makeGear(ENGINE.crankPulleyTeeth, 0.035, 0.2, COLORS.brass);
  crankPulley.position.z = zPulley;
  crankMotion.add(crankPulley);

  // ---- setrvačník ----
  const gFly = b.add("flywheel", [0, 0, 0], [0, -2.5, -1.9]);
  const flyMotion = new THREE.Group();
  gFly.add(flyMotion);
  flyMotion.add(cyl(0.95, 0.22, "z", mat(0x59616f, { metal: 0.6 }), [0, 0, zFly]));
  flyMotion.add(cyl(0.99, 0.08, "z", mat(0x3b414c, { metal: 0.5 }), [0, 0, zFly - 0.12]));
  flyMotion.add(box(0.2, 0.2, 0.3, mat(COLORS.red, { emissive: COLORS.red }), [0.7, 0, zFly - 0.05]));

  // ---- ojnice ----
  const gRod = b.add("rod", [0, 0, 0], [0, -0.6, 0.0]);
  const rodGroups: THREE.Group[] = [];
  const rodMat = mat(COLORS.steel, { metal: 0.8, rough: 0.28 });
  for (let k = 0; k < n; k++) {
    const g = new THREE.Group();
    g.position.z = zk(k);
    g.add(box(0.14, L - 0.35, 0.1, rodMat, [0, -L / 2, 0]));
    g.add(cyl(0.2, 0.28, "z", rodMat, [0, -L, 0]));
    g.add(cyl(0.11, 0.28, "z", rodMat, [0, 0, 0]));
    gRod.add(g);
    rodGroups.push(g);
  }

  // ---- písty ----
  const gPiston = b.add("piston", [0, 0, 0], [0, 0.6, 0]);
  const pistons: THREE.Group[] = [];
  const pMat = mat(0xc6ccd6, { metal: 0.6, rough: 0.4 });
  for (let k = 0; k < n; k++) {
    const g = new THREE.Group();
    g.position.z = zk(k);
    const rp = ENGINE.boreR - 0.015;
    g.add(cyl(rp, 0.75, "y", pMat, [0, ENGINE.crownAbovePin - 0.375, 0], rp, 36));
    for (const y of [0.2, 0.12, 0.04]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(rp, 0.012, 8, 36), mat(0x30343b, { metal: 0.9 }));
      ring.rotation.x = Math.PI / 2;
      ring.position.y = y;
      g.add(ring);
    }
    g.add(cyl(0.09, 0.62, "z", mat(0x30343b, { metal: 0.9 }), [0, 0, 0]));
    gPiston.add(g);
    pistons.push(g);
  }

  // ---- hlava válců ----
  const gHead = b.add("head", [0, 0, 0], [0, 1.4, 0]);
  gHead.add(box(1.7, 0.55, span, mat(0x6b7a90, { opacity: 0.5, metal: 0.4 }), [0, ENGINE.headY + 0.275, (zMin + zMax) / 2]));

  // ---- ventily ----
  const gIn = b.add("intakeValve", [0, 0, 0], [0, 2.4, 0]);
  const gEx = b.add("exhaustValve", [0, 0, 0], [0, 2.4, 0]);
  type ValveRig = { motion: THREE.Group; spring: THREE.Mesh };
  const valves: Record<"intake" | "exhaust", ValveRig[]> = { intake: [], exhaust: [] };
  for (const kind of ["intake", "exhaust"] as const) {
    const parent = kind === "intake" ? gIn : gEx;
    const color = kind === "intake" ? COLORS.blue : COLORS.red;
    const vm = mat(color, { metal: 0.7, rough: 0.3 });
    const sign = kind === "intake" ? -1 : 1;
    for (let k = 0; k < n; k++) {
      const z = zk(k) + sign * PIN_OFFSET_Z;
      const motion = new THREE.Group();
      motion.position.z = z;
      motion.add(cyl(0.035, VALVE_TOP - ENGINE.headY, "y", vm, [0, (VALVE_TOP + ENGINE.headY) / 2, 0]));
      motion.add(cyl(0.15, 0.04, "y", vm, [0, ENGINE.headY + 0.02, 0], 0.15, 24));
      motion.add(cyl(ENGINE.followerR, 0.12, "z", mat(COLORS.steel, { metal: 0.8, rough: 0.25 }), [0, VALVE_TOP, 0]));
      motion.add(box(0.05, 0.1, 0.06, mat(0x30343b, { metal: 0.8 }), [0, VALVE_TOP - 0.05, 0]));
      motion.add(cyl(0.07, 0.04, "y", mat(COLORS.steel), [0, SPRING_TOP, 0]));
      parent.add(motion);
      const springGeo = new THREE.CylinderGeometry(0.1, 0.1, SPRING_TOP - SPRING_BASE, 12, 6, true);
      const spring = new THREE.Mesh(springGeo, mat(0xe8d36a, { metal: 0.5, side: THREE.DoubleSide, opacity: 0.55 }));
      spring.geometry.translate(0, (SPRING_TOP - SPRING_BASE) / 2, 0);
      spring.position.set(0, SPRING_BASE, z);
      parent.add(spring);
      valves[kind].push({ motion, spring });
    }
  }

  // ---- svíčky ----
  const gPlug = b.add("sparkplug", [0, 0, 0], [0, 4.2, 0]);
  const sparks: THREE.Mesh[] = [];
  for (let k = 0; k < n; k++) {
    const g = new THREE.Group();
    g.position.z = zk(k);
    g.add(cyl(0.05, 0.5, "y", mat(0xf0f0f0, { metal: 0.1, rough: 0.6 }), [0, 3.4, 0]));
    g.add(cyl(0.09, 0.2, "y", mat(0xb0b8c4, { metal: 0.8 }), [0, 3.05, 0], 0.09, 6));
    g.add(cyl(0.015, 0.2, "y", mat(0x333333, { metal: 0.9 }), [0, ENGINE.headY - 0.05, 0]));
    const spark = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), new THREE.MeshBasicMaterial({ color: 0xfff2a8, transparent: true, opacity: 0 }));
    spark.position.y = ENGINE.headY - 0.1;
    g.add(spark);
    sparks.push(spark);
    gPlug.add(g);
  }

  // ---- vačkový hřídel (jeden, nad řadou ventilů) ----
  const gCam = b.add("camshaft", [0, 0, 0], [0, 3.4, 0]);
  const camMotion = new THREE.Group();
  camMotion.position.y = CAM_Y;
  gCam.add(camMotion);
  camMotion.add(cyl(0.07, span + 1.5, "z", mat(COLORS.darkSteel, { metal: 0.7 }), [0, 0, (zMin + zPulley + 0.5) / 2 - 0.1]));
  for (let k = 0; k < n; k++) {
    const sIdx = firingIndex(k + 1, n);
    for (const kind of ["intake", "exhaust"] as const) {
      const centerDeg = lobeCenterCamDeg(kind);
      const nose = Math.PI - rad(centerDeg) - rad(90 * sIdx);
      const lobe = new THREE.Mesh(camLobeGeometry(kind, nose, 0.16), mat(kind === "intake" ? 0x3d86d6 : 0xc24743, { metal: 0.6 }));
      lobe.position.z = zk(k) + (kind === "intake" ? -PIN_OFFSET_Z : PIN_OFFSET_Z);
      lobe.userData.lobe = kind;
      camMotion.add(lobe);
    }
  }
  const camPulley = makeGear(ENGINE.camPulleyTeeth, 0.035, 0.2, COLORS.brass);
  camPulley.position.z = zPulley;
  camMotion.add(camPulley);

  // ---- rozvodový řemen ----
  const gBelt = b.add("belt", [0, 0, 0], [0, 0.4, 2.8]);
  const rc = (ENGINE.crankPulleyTeeth * 0.035) / 2;
  const rcam = (ENGINE.camPulleyTeeth * 0.035) / 2;
  // Dráha řemene: chainPath má větší kolo vpravo; mapování (x, y) → (−y, −x) postaví klikovou řemenici dole a vačkovou nahoře.
  const path = chainPath(rc + 0.03, rcam + 0.03, CAM_Y);
  const beltGroup = new THREE.Group();
  gBelt.add(beltGroup);
  beltGroup.position.z = zPulley;
  const beltSamples = 160;
  const beltPts = Array.from({ length: beltSamples }, (_, i) => {
    const p = path.pointAt((i / beltSamples) * path.length);
    return new THREE.Vector3(-p.y, -p.x, 0);
  });
  const belt = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(beltPts, true, "centripetal"), 240, 0.035, 6, true), mat(COLORS.rubber, { metal: 0.1, rough: 0.8 }));
  belt.scale.z = 3.2;
  beltGroup.add(belt);
  const beltMarks: THREE.Mesh[] = [];
  const markMat = mat(COLORS.white, { metal: 0.1 });
  for (let i = 0; i < BELT_STROKES; i++) {
    const m = box(0.06, 0.06, 0.24, markMat);
    beltGroup.add(m);
    beltMarks.push(m);
  }

  // ---- plyn ve válcích (mimo součásti) ----
  const overlay = new THREE.Group();
  const gasMeshes: { fill: THREE.Mesh; flame: THREE.Mesh }[] = [];
  for (let k = 0; k < n; k++) {
    const fill = new THREE.Mesh(new THREE.CylinderGeometry(ENGINE.boreR - 0.02, ENGINE.boreR - 0.02, 1, 28), new THREE.MeshBasicMaterial({ color: 0x4da3ff, transparent: true, opacity: 0.3, depthWrite: false }));
    fill.position.z = zk(k);
    const flame = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 12), new THREE.MeshBasicMaterial({ color: 0xff7a1a, transparent: true, opacity: 0, depthWrite: false }));
    flame.position.z = zk(k);
    overlay.add(fill, flame);
    gasMeshes.push({ fill, flame });
  }
  b.root.add(overlay);

  const parts = b.finalize();

  const pose = (s: PoseState) => {
    const psiG = deg(s.phase);
    const has = (id: string) => s.installed.has(id);
    const beltOk = has("belt") && s.defect !== "engine-no-belt";
    const shift = s.defect === "engine-belt-skip" ? beltSkipShiftDeg(2) : 0;
    const camPsi = beltOk ? psiG - shift : 270;

    crankMotion.rotation.z = -s.phase;
    flyMotion.rotation.z = -s.phase;
    camMotion.rotation.z = -rad(camPsi / 2);

    for (let k = 0; k < n; k++) {
      const cyl1 = k + 1;
      const theta = s.phase + rad(throwOffsetDeg(cyl1, n));
      const y = pistonPosition(theta);
      pistons[k].position.y = y;
      rodGroups[k].position.y = y;
      rodGroups[k].rotation.z = rodAngle(theta);
      const psiK = cylinderPsi(psiG, cyl1, n);
      const psiCam = cylinderPsi(camPsi, cyl1, n);
      const lifts = { intake: valveLift("intake", psiCam), exhaust: valveLift("exhaust", psiCam) };
      for (const kind of ["intake", "exhaust"] as const) {
        const v = valves[kind][k];
        v.motion.position.y = -lifts[kind];
        v.spring.scale.y = (SPRING_TOP - SPRING_BASE - lifts[kind]) / (SPRING_TOP - SPRING_BASE);
      }
      // plyn a jiskra
      const sealedParts = has("block") && has("piston") && has("head");
      const g = gasMeshes[k];
      g.fill.visible = g.flame.visible = sealedParts;
      const intakeOpen = !has("intakeValve") || s.defect === "engine-no-intake" || lifts.intake > 0.004;
      const exhaustOpen = !has("exhaustValve") || lifts.exhaust > 0.004;
      const spark = has("sparkplug") && s.defect !== "engine-no-spark";
      const gas = gasState(psiK, { intakeOpen, exhaustOpen, spark });
      const crown = y + ENGINE.crownAbovePin;
      const hgt = Math.max(0.02, ENGINE.headY - crown);
      g.fill.scale.y = hgt;
      g.fill.position.y = crown + hgt / 2;
      const col = gas.kind === "fresh" ? 0x4da3ff : gas.kind === "burnt" ? 0x9a8f86 : gas.kind === "mixed" ? 0xb59cff : 0x10131a;
      (g.fill.material as THREE.MeshBasicMaterial).color.set(col);
      (g.fill.material as THREE.MeshBasicMaterial).opacity = 0.12 + 0.35 * Math.min(1, gas.pressure) * (gas.kind === "vacuum" ? 0.3 : 1);
      g.flame.position.y = crown + hgt * 0.5;
      g.flame.scale.set(1, Math.max(0.1, hgt * 0.9), 1);
      (g.flame.material as THREE.MeshBasicMaterial).opacity = gas.flame * 0.7;
      const spk = sparks[k];
      (spk.material as THREE.MeshBasicMaterial).opacity = spark && sparkActive(psiK) ? 1 : 0;
    }

    // řemen: značky se pohybují rychlostí obvodu klikové řemenice
    const travel = -s.phase * (rc + 0.03);
    for (let i = 0; i < beltMarks.length; i++) {
      const p = path.pointAt(travel + (i / beltMarks.length) * path.length);
      beltMarks[i].position.set(-p.y, -p.x, 0);
    }
  };

  const target: [number, number, number] = [0, 1.9, 0];
  return {
    root: b.root,
    parts,
    pose,
    overlay,
    view: { position: n > 1 ? [8.5, 6.5, 12.5] : [6.2, 5.2, 8.6], target },
  };
}
