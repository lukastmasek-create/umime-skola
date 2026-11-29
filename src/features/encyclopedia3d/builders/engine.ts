import * as THREE from "three";
import { Kit, box, cyl, mat, torus, type BuiltModel } from "./common";
import { TWO_PI, combustionGlow, crankAngleOfCylinder, cycleAngleDeg, pistonPosition, valveLift } from "../kinematics";

// Řadový čtyřválec: skutečné kinematické vztahy klikového mechanismu, vačky ve zdvihu 4 taktů.
export const ENGINE = { crank: 0.4, rod: 1.4, spacing: 1.3, bore: 0.5, pistonH: 0.5, headY: 2.25 };

export function buildEngine(): BuiltModel {
  const k = new Kit();
  const { crank: R, rod: L, spacing, bore, pistonH, headY } = ENGINE;
  const xs = [0, 1, 2, 3].map((i) => (i - 1.5) * spacing);

  const steel = mat("#9aa6b5", { metal: 0.7, rough: 0.35 });
  const dark = mat("#4a5260", { metal: 0.6, rough: 0.5 });
  const glass = mat("#7fa6d9", { opacity: 0.22, side: THREE.DoubleSide });

  // Blok: průhledné válce (vložky) a klikovací skříň.
  for (const x of xs) k.add("blok", cyl(bore + 0.08, bore + 0.08, headY - 0.7, 32, true), glass, [x, (headY + 0.7) / 2, 0]);
  k.add("blok", box(xs[3] - xs[0] + spacing + 0.4, 1.7, 1.9), mat("#5d7ca6", { opacity: 0.22, side: THREE.DoubleSide }), [0, -0.15, 0]);
  // Hlava válců.
  k.add("hlava", box(xs[3] - xs[0] + spacing + 0.2, 0.8, 1.5), mat("#6c7a8c", { metal: 0.5, rough: 0.5, opacity: 0.55, side: THREE.DoubleSide }), [0, headY + 0.4, 0]);
  // Olejová vana.
  k.add("vana", box(xs[3] - xs[0] + spacing + 0.4, 0.5, 1.6), mat("#3d4654", { metal: 0.5 }), [0, -1.25, 0]);

  // Klikový hřídel: hlavní osa + 4 kliky (každá se svým úhlem).
  const shaft = new THREE.Group();
  k.part("klika").add(shaft);
  const shaftMesh = new THREE.Mesh(cyl(0.16, 0.16, 6.2, 20), steel);
  shaftMesh.rotation.z = Math.PI / 2;
  shaft.add(shaftMesh);
  const throws = xs.map((x) => {
    const g = new THREE.Group();
    g.position.x = x;
    const pin = new THREE.Mesh(cyl(0.2, 0.2, 0.55, 20), steel);
    pin.rotation.z = Math.PI / 2;
    pin.position.set(0, R, 0);
    g.add(pin);
    for (const dx of [-0.3, 0.3]) {
      const web = new THREE.Mesh(box(0.1, R + 0.45, 0.5), dark);
      web.position.set(dx, R / 2 - 0.1, 0);
      g.add(web);
      const cw = new THREE.Mesh(box(0.1, 0.55, 0.6), dark);
      cw.position.set(dx, -0.45, 0);
      g.add(cw);
    }
    k.part("klika").add(g);
    return g;
  });

  // Setrvačník na konci hřídele.
  const fly = new THREE.Mesh(cyl(0.95, 0.95, 0.28, 40), mat("#788596", { metal: 0.7, rough: 0.4 }));
  fly.rotation.z = Math.PI / 2;
  fly.position.x = xs[3] + 1.2;
  k.part("setrvacnik").add(fly);
  const teeth = new THREE.Mesh(torus(0.95, 0.04, 48, 6), dark);
  teeth.rotation.y = Math.PI / 2;
  teeth.position.x = fly.position.x;
  k.part("setrvacnik").add(teeth);

  // Písty, ojnice.
  const pistons: THREE.Group[] = [];
  const rods: THREE.Mesh[] = [];
  const pistonMat = mat("#d8dde6", { metal: 0.6, rough: 0.3 });
  xs.forEach((x) => {
    const p = new THREE.Group();
    p.add(new THREE.Mesh(cyl(bore - 0.04, bore - 0.04, pistonH, 28), pistonMat));
    for (const ry of [0.14, 0.04]) {
      const ring = new THREE.Mesh(torus(bore - 0.04, 0.025, 28, 6), dark);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = ry;
      p.add(ring);
    }
    const wrist = new THREE.Mesh(cyl(0.1, 0.1, 0.8, 12), steel);
    wrist.rotation.z = Math.PI / 2;
    wrist.position.y = -0.05;
    p.add(wrist);
    p.position.x = x;
    k.part("piest").add(p);
    pistons.push(p);
    const rod = new THREE.Mesh(box(0.14, 1, 0.2), steel);
    k.part("ojnice").add(rod);
    rods.push(rod);
  });

  // Ventily, vačkový hřídel, svíčky, spalovací prostor.
  const intake: THREE.Group[] = [];
  const exhaust: THREE.Group[] = [];
  const valveMat = (c: string) => mat(c, { metal: 0.6, rough: 0.35 });
  xs.forEach((x) => {
    for (const [kind, dx, color, list, id] of [
      ["sani", -0.22, "#5aa9ff", intake, "ventil-sani"],
      ["vyfuk", 0.22, "#ff9a4d", exhaust, "ventil-vyfuk"],
    ] as const) {
      void kind;
      const g = new THREE.Group();
      const stem = new THREE.Mesh(cyl(0.04, 0.04, 1.1, 8), valveMat(color));
      stem.position.y = 0.55;
      const disc = new THREE.Mesh(cyl(0.2, 0.05, 0.1, 18), valveMat(color));
      g.add(stem, disc);
      g.position.set(x + dx, headY - 0.02, 0);
      k.part(id).add(g);
      list.push(g);
    }
  });
  const camY = headY + 1.25;
  const cam = new THREE.Group();
  cam.position.y = camY;
  const camShaft = new THREE.Mesh(cyl(0.1, 0.1, 6, 12), steel);
  camShaft.rotation.z = Math.PI / 2;
  cam.add(camShaft);
  const lobes: { mesh: THREE.Object3D; cyl: number; peak: number }[] = [];
  xs.forEach((x, ci) => {
    for (const [dx, peak] of [[-0.22, 90], [0.22, 630]] as const) {
      // Excentrická vačka: elipsa v rovině YZ (po otočení válce kolem X je osa Y).
      const g = new THREE.Group();
      g.position.x = x + dx;
      const prof = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.14, 20), mat(peak === 90 ? "#5aa9ff" : "#ff9a4d", { metal: 0.5 }));
      prof.rotation.z = Math.PI / 2;
      const nose = new THREE.Mesh(box(0.14, 0.2, 0.16), prof.material);
      nose.position.y = -0.17;
      g.add(prof, nose);
      cam.add(g);
      lobes.push({ mesh: g, cyl: ci, peak });
    }
  });
  k.part("vacka").add(cam);

  const plugs = xs.map((x) => {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(cyl(0.07, 0.07, 0.6, 12), mat("#e9e3d3", { rough: 0.7 })));
    const tip = new THREE.Mesh(cyl(0.05, 0.05, 0.3, 10), steel);
    tip.position.y = -0.4;
    g.add(tip);
    g.position.set(x, headY + 0.72, 0.0);
    k.part("svicka").add(g);
    return g;
  });
  const glowMats = xs.map(() => mat("#ff7a1a", { emissive: "#ff5a00", emissiveIntensity: 0, opacity: 0.0 }));
  const glows = xs.map((x, i) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(bore - 0.1, 16, 10), glowMats[i]);
    m.scale.y = 0.6;
    m.position.set(x, headY - 0.1, 0);
    k.part("spalovani").add(m);
    return m;
  });
  void glows;
  void plugs;

  let crankDeg = 0;
  const pinV = new THREE.Vector3();
  const pistV = new THREE.Vector3();
  const apply = () => {
    const phi = (crankDeg * Math.PI) / 180;
    shaft.rotation.x = phi;
    fly.rotation.set(0, 0, Math.PI / 2);
    fly.rotateY(phi);
    xs.forEach((x, i) => {
      const th = crankAngleOfCylinder(crankDeg, i);
      const cyc = cycleAngleDeg(crankDeg, i);
      // Poloha čepu kliky v rovině YZ a čepu pístu na ose válce.
      throws[i].rotation.x = th;
      pinV.set(x, R * Math.cos(th), R * Math.sin(th));
      const yp = pistonPosition(th, R, L);
      pistV.set(x, yp, 0);
      pistons[i].position.set(x, yp + 0.05, 0);
      const rod = rods[i];
      const dir = new THREE.Vector3().subVectors(pistV, pinV);
      rod.scale.y = dir.length();
      rod.position.copy(pinV).addScaledVector(dir, 0.5);
      rod.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
      intake[i].position.y = headY - 0.02 - 0.2 * valveLift(cyc, "sani");
      exhaust[i].position.y = headY - 0.02 - 0.2 * valveLift(cyc, "vyfuk");
      const gl = combustionGlow(cyc);
      glowMats[i].emissiveIntensity = gl * 3;
      glowMats[i].opacity = gl * 0.9;
      glowMats[i].transparent = true;
      glowMats[i].visible = gl > 0.02;
    });
    for (const l of lobes) {
      const cyc = cycleAngleDeg(crankDeg, l.cyl);
      // Vačkový hřídel dělá jednu otáčku za 720° kliky; hrot míří dolů, když je ventil nejvíc otevřený.
      l.mesh.rotation.x = ((cyc - l.peak) / 720) * TWO_PI;
    }
  };
  apply();

  return k.built(({ dt, playing, speed, reduced }) => {
    if (!playing) return;
    // 1 jednotka rychlosti = 90° kliky za sekundu; při omezení pohybu jen pomalu.
    crankDeg = (crankDeg + dt * 90 * speed * (reduced ? 0.25 : 1)) % 720;
    apply();
  });
}
