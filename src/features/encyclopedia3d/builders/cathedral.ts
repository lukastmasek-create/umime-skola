import * as THREE from "three";
import { Kit, box, cyl, mat, torus, tube, type BuiltModel } from "./common";

// Gotická katedrála (schematicky, inspirovaná francouzskými katedrálami 12.–13. století).
// Poměry jsou zjednodušené; nejde o věrný model konkrétní stavby.

/** Okno nebo portál s rovnostranným lomeným obloukem (dva oblouky o poloměru rovném rozpětí). */
function lancet(w: number, h: number, depth: number, material: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const shape = new THREE.Shape();
  const hw = w / 2;
  const spring = h - w * 0.866;
  shape.moveTo(-hw, 0);
  shape.lineTo(-hw, spring);
  // Dva oblouky o poloměru w se středy v patách protější strany (rovnostranný lomený oblouk).
  shape.absarc(hw, spring, w, Math.PI, Math.PI - Math.PI / 3, true);
  shape.absarc(-hw, spring, w, Math.PI / 3, 0, true);
  shape.lineTo(hw, 0);
  shape.lineTo(-hw, 0);
  const mesh = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false }), material);
  g.add(mesh);
  return g;
}

export function buildCathedral(): BuiltModel {
  const k = new Kit();
  const stone = mat("#cdbfa6", { rough: 0.95 });
  const stoneDark = mat("#a89b84", { rough: 0.95 });
  const glass = mat("#3f6fd1", { emissive: "#1c3d99", emissiveIntensity: 0.35, rough: 0.2, side: THREE.DoubleSide });
  const roof = mat("#5f6f78", { rough: 0.7 });

  const L = 10; // délka lodi (osa Z), západní průčelí je na z = +L/2
  const nave = 1.5; // polovina šířky hlavní lodi
  // Hlavní loď a boční lodě.
  k.add("hlavni-lod", box(nave * 2, 3.6, L), stone, [0, 1.8, 0]);
  const r1 = k.add("strecha", new THREE.CylinderGeometry(1.4, 1.4, L, 3, 1, false), roof, [0, 4.3, 0]);
  r1.rotation.x = -Math.PI / 2;
  r1.scale.set(1.25, 1, 1);
  for (const s of [-1, 1]) {
    k.add("bocni-lode", box(1.1, 1.9, L), stoneDark, [s * (nave + 0.55), 0.95, 0]);
    k.add("strecha", box(1.2, 0.12, L), roof, [s * (nave + 0.6), 2.0, 0]).rotation.z = -s * 0.25;
  }
  // Příčná loď.
  k.add("pricna-lod", box(6.0, 3.2, 1.8), stone, [0, 1.6, -0.5]);
  k.add("strecha", box(6.2, 0.15, 1.9), roof, [0, 3.3, -0.5]);

  // Presbytář s apsidou (půlválec).
  k.add("apsida", new THREE.CylinderGeometry(nave, nave, 3.2, 20, 1, false, Math.PI / 2, Math.PI), mat("#cdbfa6", { rough: 0.95, side: THREE.DoubleSide }), [0, 1.6, -L / 2]);

  // Západní průčelí: dvě věže, portál, růžice.
  k.add("hlavni-lod", box(1.9, 6, 0.9), stone, [0, 3, L / 2 + 0.45]);
  for (const s of [-1, 1]) {
    k.add("veze", box(1.4, 6, 1.4), stone, [s * 1.6, 3, L / 2 + 0.2]);
    k.add("veze", box(1.0, 1.2, 1.0), stoneDark, [s * 1.6, 6.6, L / 2 + 0.2]);
    k.add("veze", new THREE.ConeGeometry(0.85, 2.6, 4), roof, [s * 1.6, 8.5, L / 2 + 0.2]).rotation.y = Math.PI / 4;
    const win = lancet(0.35, 1.3, 0.1, glass);
    win.position.set(s * 1.6, 4.4, L / 2 + 0.9);
    k.part("vitraje").add(win);
  }
  k.add("vitraje", torus(0.65, 0.12, 32, 8), stoneDark, [0, 4.7, L / 2 + 0.93]);
  k.add("vitraje", cyl(0.62, 0.62, 0.08, 32), glass, [0, 4.7, L / 2 + 0.92]).rotation.x = Math.PI / 2;
  for (let i = 0; i < 8; i++) {
    const spoke = k.add("vitraje", box(0.05, 1.2, 0.05), stoneDark, [0, 4.7, L / 2 + 0.95]);
    spoke.rotation.z = (i / 8) * Math.PI;
  }
  // Portál.
  const portal = lancet(1.4, 2.4, 0.25, mat("#3a2e24", { rough: 0.9 }));
  portal.position.set(0, 0, L / 2 + 0.8);
  k.part("portal").add(portal);
  for (let i = 1; i <= 3; i++) {
    const frame = lancet(1.4 + i * 0.28, 2.4 + i * 0.4, 0.12, stoneDark);
    frame.position.set(0, 0, L / 2 + 0.84 - i * 0.012);
    k.part("portal").add(frame);
  }
  // Boční okna lodi (lomená).
  for (let i = 0; i < 4; i++)
    for (const s of [-1, 1]) {
      const w = lancet(0.5, 1.8, 0.1, glass);
      w.rotation.y = s * Math.PI / 2;
      w.position.set(s * (nave + 0.02), 1.7, -L / 2 + 2.2 + i * 1.8);
      k.part("vitraje").add(w);
    }

  // Opěrný systém: pilíře, opěrné oblouky.
  for (let i = 0; i < 4; i++)
    for (const s of [-1, 1]) {
      const z = -L / 2 + 2.2 + i * 1.8;
      k.add("pilire", box(0.45, 3.2, 0.5), stoneDark, [s * (nave + 1.5), 1.6, z]);
      k.add("pilire", new THREE.ConeGeometry(0.28, 0.9, 4), stoneDark, [s * (nave + 1.5), 3.6, z]).rotation.y = Math.PI / 4;
      // Opěrný oblouk: zakřivený nosník od hlavy pilíře k horní části stěny lodi.
      k.part("opernymi-oblouky").add(
        tube([new THREE.Vector3(s * (nave + 1.5), 3.0, z), new THREE.Vector3(s * (nave + 0.8), 3.75, z), new THREE.Vector3(s * nave, 3.3, z)], 0.1, stoneDark, false, 12, 6),
      );
    }

  // Žebrová klenba uvnitř: dvojice diagonálních žeber v každém poli.
  const rib = mat("#e6dcc6", { rough: 0.9 });
  for (let i = 0; i < 5; i++) {
    const z = -L / 2 + 1.2 + i * 1.9;
    for (const sg of [-1, 1]) {
      const r = new THREE.Mesh(new THREE.TorusGeometry(nave * 1.1, 0.05, 6, 20, Math.PI), rib);
      r.rotation.set(0, sg * 0.5, 0);
      r.position.set(0, 3.4, z);
      k.part("klenba").add(r);
    }
    const trans = new THREE.Mesh(new THREE.TorusGeometry(nave, 0.06, 6, 20, Math.PI), rib);
    trans.rotation.y = Math.PI / 2;
    trans.position.set(0, 3.4, z);
    k.part("klenba").add(trans);
  }
  // Podlaha.
  k.add("podlaha", box(11, 0.1, L + 2), mat("#4a4540", { rough: 1 }), [0, -0.05, 0]);

  return k.built();
}
