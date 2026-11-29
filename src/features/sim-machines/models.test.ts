import { test } from "node:test";
import assert from "node:assert/strict";
import * as THREE from "three";
import { buildEngine } from "./models/engine.ts";
import { buildGearbox } from "./models/gearbox.ts";
import { buildClock } from "./models/clock.ts";
import { buildBicycle } from "./models/bicycle.ts";
import { partIds } from "./assembly.ts";
import { ENGINE, camAngleDeg, crankPin, pistonPosition, rad, throwOffsetDeg, GEARBOX_ORDER } from "./kinematics.ts";

const state = (phase: number, ids: string[], extra = {}) => ({ phase, installed: new Set(ids), defect: null, gear: "3" as const, ring: 1, cog: 4, ...extra });

function noNaN(root: THREE.Object3D) {
  root.updateMatrixWorld(true);
  root.traverse((o) => {
    for (const v of o.matrixWorld.elements) assert.ok(Number.isFinite(v), "NaN in " + o.type);
  });
}

test("modely se sestaví a pózují bez NaN; dílů je tolik, kolik tabulka", () => {
  const cases: [string, ReturnType<typeof buildEngine>, string[]][] = [
    ["engine", buildEngine(1), partIds("engine")],
    ["engine4", buildEngine(4), partIds("engine")],
    ["gearbox", buildGearbox(), partIds("gearbox")],
    ["clock", buildClock(), partIds("clock")],
    ["bicycle", buildBicycle(), partIds("bicycle")],
  ];
  for (const [name, m, ids] of cases) {
    assert.deepEqual(m.parts.map((p) => p.id).sort(), [...ids].sort(), name);
    for (const p of m.parts) assert.ok(p.meshes.length > 0, `${name}/${p.id} bez sítí`);
    for (let i = 0; i < 50; i++) {
      m.pose(state(i * 0.37, ids, { gear: GEARBOX_ORDER[i % GEARBOX_ORDER.length] }));
      noNaN(m.root);
    }
  }
});

test("motor: ojnice spojuje pístní čep s klikovým čepem", () => {
  for (const n of [1, 4]) {
    const m = buildEngine(n);
    const rod = m.parts.find((p) => p.id === "rod")!;
    const piston = m.parts.find((p) => p.id === "piston")!;
    for (let d = 0; d < 720; d += 23) {
      m.pose(state(rad(d), partIds("engine")));
      m.root.updateMatrixWorld(true);
      for (let k = 0; k < n; k++) {
        const rg = rod.group.children[k];
        // velké oko = místní (0, −L, 0)
        const big = new THREE.Vector3(0, -ENGINE.rodL, 0).applyMatrix4(rg.matrixWorld);
        const small = new THREE.Vector3(0, 0, 0).applyMatrix4(rg.matrixWorld);
        const theta = rad(d) + rad(throwOffsetDeg(k + 1, n));
        const [px, py] = crankPin(theta);
        assert.ok(Math.abs(big.x - px) < 1e-9 && Math.abs(big.y - py) < 1e-9, `čep n=${n} d=${d} k=${k}: ${big.x},${big.y} vs ${px},${py}`);
        assert.ok(Math.abs(small.y - pistonPosition(theta)) < 1e-9 && Math.abs(small.x) < 1e-9);
        const pg = piston.group.children[k];
        const pw = new THREE.Vector3().applyMatrix4(pg.matrixWorld);
        assert.ok(Math.abs(pw.y - small.y) < 1e-9);
      }
    }
  }
});

function toothCheck(root: THREE.Object3D, axis: "x" | "z", label: string) {
  root.updateMatrixWorld(true);
  const gears: THREE.Object3D[] = [];
  root.traverse((o) => { if (o.userData.teeth) gears.push(o); });
  let pairs = 0;
  const ax = axis === "x" ? 0 : 2;
  const pl = axis === "x" ? [1, 2] : [0, 1];
  for (let i = 0; i < gears.length; i++) for (let j = i + 1; j < gears.length; j++) {
    const A = gears[i], B = gears[j];
    const pa = A.getWorldPosition(new THREE.Vector3()).toArray();
    const pb = B.getWorldPosition(new THREE.Vector3()).toArray();
    if (Math.abs(pa[ax] - pb[ax]) > 1e-6) continue;
    const dy = pb[pl[0]] - pa[pl[0]], dz = pb[pl[1]] - pa[pl[1]];
    const dist = Math.hypot(dy, dz);
    if (Math.abs(dist - (A.userData.pitchR + B.userData.pitchR)) > 1e-6) continue;
    pairs++;
    const ang = (o: THREE.Object3D) => {
      const q = new THREE.Quaternion(); o.getWorldQuaternion(q);
      const v = new THREE.Vector3(1, 0, 0).applyQuaternion(q).toArray();
      return Math.atan2(v[pl[1]], v[pl[0]]);
    };
    const alpha = Math.atan2(dz, dy);
    const s = Math.cos(A.userData.teeth * (alpha - ang(A))) + Math.cos(B.userData.teeth * (alpha + Math.PI - ang(B)));
    assert.ok(Math.abs(s) < 1e-6, `${label}: pár ${A.userData.teeth}/${B.userData.teeth} nezabírá (${s})`);
  }
  return pairs;
}

test("převodovka a hodiny: ozubená kola zapadají zuby do mezer v každém okamžiku", () => {
  const gb = buildGearbox();
  let pairs = 0;
  for (let i = 0; i < 40; i++) {
    gb.pose(state(i * 0.53, partIds("gearbox"), { gear: GEARBOX_ORDER[i % 7] }));
    pairs = toothCheck(gb.root, "x", "gearbox");
  }
  assert.ok(pairs >= 8, "pár: " + pairs); // vstup+předloha, 5 stupňů, 2 zpátečka
  const ck = buildClock();
  for (let i = 0; i < 40; i++) {
    ck.pose(state(i * 3.7, partIds("clock")));
    pairs = toothCheck(ck.root, "z", "clock");
  }
  assert.equal(pairs, 4);
});

test("převodovka: zařazený stupeň – výstup se otáčí poměrem a směrem z tabulky", () => {
  const gb = buildGearbox();
  const ids = partIds("gearbox");
  const out = gb.parts.find((p) => p.id === "outputShaft")!;
  const spin = out.group.children[0].children[0]; // spin
  for (const g of ["1", "3", "5", "R"] as const) {
    gb.pose(state(0, ids, { gear: g }));
    const a0 = spin.rotation.z;
    gb.pose(state(0.1, ids, { gear: g }));
    const d = spin.rotation.z - a0;
    const expected = 0.1 / { "1": 3.5, "3": 1.4, "5": 0.8, R: -4.2857 }[g];
    assert.ok(Math.abs(d - expected) / Math.abs(expected) < 0.04, `${g}: ${d} vs ${expected}`);
  }
});

test("motor: vačka se dotýká ventilu v každém okamžiku (zdvih ventilu = zdvih laloku)", () => {
  for (const n of [1, 4]) {
    const m = buildEngine(n);
    const ids = partIds("engine");
    const cam = m.parts.find((p) => p.id === "camshaft")!;
    const lobes: THREE.Mesh[] = [];
    cam.group.traverse((o) => {
      if (o.userData.lobe) lobes.push(o as THREE.Mesh);
    });
    assert.equal(lobes.length, 2 * n);
    const valveGroups = (id: string) => m.parts.find((p) => p.id === id)!.group.children.filter((c) => c.type === "Group");
    for (let d = 0; d < 720; d += 9) {
      m.pose(state(rad(d), ids));
      m.root.updateMatrixWorld(true);
      void camAngleDeg;
      lobes.forEach((lobe, idx) => {
        const kind = lobe.userData.lobe as "intake" | "exhaust";
        const k = Math.floor(idx / 2);
        const pos = lobe.geometry.getAttribute("position");
        const motion = valveGroups(kind === "intake" ? "intakeValve" : "exhaustValve")[k];
        // střed válečku ve světových souřadnicích (osa vačky v x = 0, y = camY)
        const rollerY = ENGINE.valveTop + motion.position.y;
        let minDist = Infinity;
        const v = new THREE.Vector3();
        for (let i = 0; i < pos.count; i++) {
          v.fromBufferAttribute(pos, i).applyMatrix4(lobe.matrixWorld);
          minDist = Math.min(minDist, Math.hypot(v.x - 0, v.y - rollerY));
        }
        assert.ok(minDist > ENGINE.followerR - 0.004 && minDist < ENGINE.followerR + 0.012, `n=${n} d=${d} ${kind} válec ${k + 1}: vzdálenost ${minDist.toFixed(4)}`);
      });
    }
  }
});

test("motor: s přeskočeným řemenem nebo bez řemene vačka stále vede ventily (a bez řemene stojí)", () => {
  const m = buildEngine(1);
  const ids = partIds("engine");
  const cam = m.parts.find((p) => p.id === "camshaft")!;
  const camSpin = cam.group.children[0];
  m.pose({ ...state(rad(100), ids), defect: "engine-no-belt" });
  const a = camSpin.rotation.z;
  m.pose({ ...state(rad(400), ids), defect: "engine-no-belt" });
  assert.equal(camSpin.rotation.z, a);
  m.pose({ ...state(rad(100), ids), defect: "engine-belt-skip" });
  const b = camSpin.rotation.z;
  m.pose(state(rad(100), ids));
  assert.ok(Math.abs(camSpin.rotation.z - b) > 0.1);
});

test("kolo: zadní kolo se otáčí poměrem převodu a bez řetězu stojí", () => {
  const m = buildBicycle();
  const ids = partIds("bicycle");
  const wheel = m.parts.find((p) => p.id === "rearWheel")!.group.children[0];
  m.pose(state(0, ids, { ring: 1, cog: 4 }));
  const w0 = wheel.rotation.z;
  m.pose(state(0.2, ids, { ring: 1, cog: 4 }));
  assert.ok(Math.abs((wheel.rotation.z - w0) / -0.2 - 50 / 19) < 1e-9);
  m.pose({ ...state(0.2, ids, { ring: 1, cog: 4 }), defect: "bike-no-chain" });
  assert.ok(Math.abs(wheel.rotation.z) < 1e-12);
});

test("hodiny: sekundová ručička se po minutě vrátí na začátek a minutová ujde 6°", () => {
  const m = buildClock();
  const ids = partIds("clock");
  const sec = m.parts.find((p) => p.id === "secondHand")!.group.children[0];
  const min = m.parts.find((p) => p.id === "minuteHand")!.group.children[0];
  m.pose(state(60, ids));
  assert.ok(Math.abs(Math.abs(sec.rotation.z) - Math.PI * 2) < 1e-9);
  assert.ok(Math.abs(min.rotation.z + (Math.PI * 2) / 60) < 1e-9);
});
