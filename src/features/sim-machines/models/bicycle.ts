import * as THREE from "three";
import { COLORS, PartsBuilder, box, cyl, makeGear, mat, type MachineModel, type PoseState } from "./common";
import { BIKE, chainPath, sprocketRadius, wheelAngle } from "../kinematics";

const MAX_LINKS = 170;
const AXLE_X = -BIKE.chainstay;
const GROUND_Y = -BIKE.wheelRadius - 0.2;
const RING_Z = [0.6, 0.8];
const cogZ = (idx: number) => 0.4 + 0.35 * (1 - idx / (BIKE.cassette.length - 1));
const MODULE_CHAIN = BIKE.chainPitch / Math.PI; // makeGear: r = module·z/2 = pitch·z/(2π)

function tube(a: [number, number, number], bb: [number, number, number], r: number, m: THREE.Material): THREE.Mesh {
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...bb);
  const len = va.distanceTo(vb);
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 12), m);
  mesh.position.copy(va.clone().add(vb).multiplyScalar(0.5));
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
  return mesh;
}

export function buildBicycle(): MachineModel {
  const b = new PartsBuilder();
  const frameMat = mat(0x2f6fd0, { metal: 0.5, rough: 0.35 });

  // ---- rám ----
  const gFrame = b.add("frame", [0, 0, 0], [0, 0, -3.4]);
  gFrame.add(tube([0, 0, 0], [AXLE_X, 0, 0], 0.11, frameMat)); // zadní vidlice
  gFrame.add(tube([0, 0, 0], [-1.1, 5.0, 0], 0.13, frameMat)); // sedlová trubka
  gFrame.add(tube([AXLE_X, 0, 0], [-1.1, 4.7, 0], 0.08, frameMat)); // sedlové vzpěry
  gFrame.add(tube([0, 0, 0], [3.6, 3.4, 0], 0.15, frameMat)); // spodní rámová trubka
  gFrame.add(tube([-1.1, 4.6, 0], [3.4, 3.8, 0], 0.11, frameMat)); // horní rámová trubka
  gFrame.add(tube([-1.1, 5.0, 0], [-1.3, 5.9, 0], 0.07, mat(COLORS.steel, { metal: 0.8 }))); // sedlovka
  gFrame.add(box(1.2, 0.18, 0.4, mat(COLORS.black, { metal: 0.1 }), [-1.2, 6.0, 0]));
  gFrame.add(cyl(0.2, 0.7, "z", mat(COLORS.iron, { metal: 0.7 }), [0, 0, 0])); // středové složení
  gFrame.add(box(0.3, 0.4, 0.2, mat(COLORS.iron, { metal: 0.6 }), [AXLE_X - 0.1, -0.05, -0.05]));

  // ---- kliky a pedály ----
  const gCrank = b.add("crank", [0, 0, 0], [0, 0, 3.6]);
  const crankSpin = new THREE.Group();
  gCrank.add(crankSpin);
  const armMat = mat(0xb9c0cc, { metal: 0.8, rough: 0.3 });
  const arms: { z: number; sign: number }[] = [{ z: 1.05, sign: 1 }, { z: -1.05, sign: -1 }];
  for (const a of arms) {
    const group = new THREE.Group();
    group.rotation.z = a.sign === 1 ? 0 : Math.PI;
    group.add(box(0.28, BIKE.crankLength, 0.12, armMat, [0, -BIKE.crankLength / 2 + 0, a.z]));
    group.add(cyl(0.13, 0.4, "z", mat(COLORS.steel, { metal: 0.8 }), [0, -BIKE.crankLength, a.z + 0.15]));
    const pedal = box(1.0, 0.12, 0.5, mat(COLORS.black, { metal: 0.2 }), [0, -BIKE.crankLength, a.z + a.sign * 0.4]);
    group.add(pedal);
    crankSpin.add(group);
  }
  crankSpin.add(cyl(0.12, 2.3, "z", mat(COLORS.steel, { metal: 0.8 }), [0, 0, 0]));

  // ---- převodníky (34/50) ----
  const gRing = b.add("chainring", [0, 0, 0], [0, 0, 1.8]);
  const ringSpin = new THREE.Group();
  gRing.add(ringSpin);
  const ringGears = BIKE.chainrings.map((n, i) => {
    const g = makeGear(n, MODULE_CHAIN, 0.07, i === 0 ? 0xc0c6d2 : 0x8a93a3, 0xff4d4d);
    g.position.z = RING_Z[i];
    ringSpin.add(g);
    return g;
  });
  void ringGears;

  // ---- zadní kolo ----
  const gWheel = b.add("rearWheel", [AXLE_X, 0, 0], [0, 0, -2.6]);
  const wheelSpin = new THREE.Group();
  gWheel.add(wheelSpin);
  const tire = new THREE.Mesh(new THREE.TorusGeometry(BIKE.wheelRadius - 0.1, 0.16, 12, 80), mat(COLORS.rubber, { metal: 0.05, rough: 0.9 }));
  wheelSpin.add(tire);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(BIKE.wheelRadius - 0.3, 0.05, 8, 80), mat(0xb9c0cc, { metal: 0.9, rough: 0.25 }));
  wheelSpin.add(rim);
  const spokeMat = mat(0xcfd6e0, { metal: 0.9, rough: 0.3 });
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const r0 = 0.22;
    const r1 = BIKE.wheelRadius - 0.32;
    const sp = box(0.012, r1 - r0, 0.012, spokeMat, [Math.sin(a) * (r0 + r1) / 2, Math.cos(a) * (r0 + r1) / 2, i % 2 ? 0.1 : -0.1]);
    sp.rotation.z = -a;
    wheelSpin.add(sp);
  }
  wheelSpin.add(cyl(0.2, 0.9, "z", mat(COLORS.steel, { metal: 0.8 }), [0, 0, 0]));
  wheelSpin.add(box(0.1, 0.4, 0.06, mat(COLORS.orange, { emissive: COLORS.orange }), [0, BIKE.wheelRadius - 0.5, 0.18]));

  // ---- kazeta ----
  const gCass = b.add("cassette", [AXLE_X, 0, 0], [0, 0, 2.6]);
  const cassSpin = new THREE.Group();
  gCass.add(cassSpin);
  BIKE.cassette.forEach((n, i) => {
    const g = makeGear(n, MODULE_CHAIN, 0.05, i % 2 ? 0x9ba4b4 : 0xc0c6d2, 0xff4d4d);
    g.position.z = cogZ(i);
    cassSpin.add(g);
  });

  // ---- přehazovačka (jen schématicky: klec s kladkami; řetěz se přizpůsobí počtem článků) ----
  const gDer = b.add("derailleur", [0, 0, 0], [0, -2.6, 1.6]);
  const derGroup = new THREE.Group();
  gDer.add(derGroup);
  const derMat = mat(0x30343b, { metal: 0.6 });
  derGroup.add(box(0.3, 0.9, 0.1, derMat, [AXLE_X - 0.1, -1.2, 0.55]));
  derGroup.add(cyl(0.2, 0.08, "z", derMat, [AXLE_X - 0.2, -1.85, 0.55]));
  derGroup.add(cyl(0.2, 0.08, "z", derMat, [AXLE_X - 0.0, -2.3, 0.55]));

  // ---- řetěz (instancovaný) ----
  const gChain = b.add("chain", [0, 0, 0], [0, 1.8, 3.4]);
  const linkGeo = new THREE.BoxGeometry(0.1, 0.055, 0.045);
  const linkMat = mat(0x20242c, { metal: 0.85, rough: 0.35 });
  const links = new THREE.InstancedMesh(linkGeo, linkMat, MAX_LINKS);
  links.frustumCulled = false;
  gChain.add(links);
  const dummy = new THREE.Object3D();

  // ---- zem (mimo součásti): značky ujíždějí rychlostí obvodu kola ----
  const overlay = new THREE.Group();
  const marks: THREE.Mesh[] = [];
  const markMat = mat(0x56607a, { metal: 0.1 });
  for (let i = 0; i < 18; i++) {
    const m = box(0.9, 0.06, 0.6, markMat, [0, GROUND_Y, 0]);
    overlay.add(m);
    marks.push(m);
  }
  overlay.add(box(26, 0.04, 2.2, mat(0x20263a, { opacity: 0.5, metal: 0 }), [-1.5, GROUND_Y - 0.05, 0]));
  b.root.add(overlay);

  const parts = b.finalize();
  const SPAN = 26;

  const pose = (s: PoseState) => {
    const has = (id: string) => s.installed.has(id);
    const ring = BIKE.chainrings[Math.min(s.ring, BIKE.chainrings.length - 1)];
    const cogIdx = Math.min(s.cog, BIKE.cassette.length - 1);
    const cog = BIKE.cassette[cogIdx];
    const theta = s.phase; // úhel kliky po směru hodinových ručiček
    const chainOk = has("chain") && has("chainring") && has("cassette") && has("rearWheel") && has("crank") && s.defect !== "bike-no-chain" && s.defect !== "bike-no-cassette";
    const wheelTheta = chainOk ? wheelAngle(theta, ring, cog) : 0;
    crankSpin.rotation.z = -theta;
    ringSpin.rotation.z = -theta;
    wheelSpin.rotation.z = -wheelTheta;
    cassSpin.rotation.z = -wheelTheta;

    // řetěz: obvod kolem vybraného převodníku a pastorku, po směru hodinových ručiček
    const R1 = sprocketRadius(ring);
    const R2 = sprocketRadius(cog);
    const path = chainPath(R1, R2, BIKE.chainstay);
    const n = Math.min(MAX_LINKS, Math.max(8, Math.round(path.length / BIKE.chainPitch)));
    const z = (RING_Z[Math.min(s.ring, 1)] + cogZ(cogIdx)) / 2;
    const travel = theta * R1;
    for (let i = 0; i < n; i++) {
      const p = path.pointAt(travel + (i / n) * path.length);
      dummy.position.set(p.x, p.y, z);
      dummy.rotation.set(0, 0, p.angle);
      dummy.scale.set(i % 2 ? 0.8 : 1, i % 2 ? 1.25 : 1, 1);
      dummy.updateMatrix();
      links.setMatrixAt(i, dummy.matrix);
    }
    links.count = n;
    links.instanceMatrix.needsUpdate = true;

    // zem
    const roll = wheelTheta * BIKE.wheelRadius;
    for (let i = 0; i < marks.length; i++) {
      const x0 = -1.5 - SPAN / 2 + (i / marks.length) * SPAN;
      const x = ((((x0 + SPAN / 2 + 1.5 - roll) % SPAN) + SPAN) % SPAN) - SPAN / 2 - 1.5;
      marks[i].position.x = x;
    }
  };

  return { root: b.root, parts, pose, overlay, view: { position: [-1.4, 2.6, 15.5], target: [-1.8, 0.8, 0] } };
}
