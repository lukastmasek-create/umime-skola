import * as THREE from "three";
import { Kit, box, cyl, mat, sph, type BuiltModel } from "./common";

// Řez stratovulkánem. Schematické: hloubky, sklony i tloušťky vrstev nejsou v měřítku.
export function buildGeology(): BuiltModel {
  const k = new Kit();
  const W = 8;

  // Vrstvy zemské kůry (zespodu): plášť, spodní kůra, horniny, usazeniny, půda.
  const layers: [string, number, string, number][] = [
    ["plast", 0.9, "#c4452d", -2.9],
    ["spodni-kura", 1.0, "#6e5d57", -1.95],
    ["horniny", 1.1, "#8c7a6a", -0.9],
    ["usazeniny", 0.9, "#c9a46b", 0.1],
  ];
  for (const [id, h, color, y] of layers) k.add(id, box(W, h, W), mat(color, { rough: 0.9 }), [0, y, 0]);
  k.add("pudni-vrstva", box(W, 0.2, W), mat("#5a8f3d", { rough: 1 }), [0, 0.65, 0]);

  // Kužel sopky vytvořený rotací profilu (střídají se lávové proudy a sopečný popel).
  const profile = [new THREE.Vector2(0.001, 2.6), new THREE.Vector2(0.45, 2.4), new THREE.Vector2(0.9, 1.9), new THREE.Vector2(1.7, 1.3), new THREE.Vector2(2.7, 0.9), new THREE.Vector2(3.6, 0.76)];
  const cone = new THREE.Mesh(new THREE.LatheGeometry(profile, 40), mat("#6f6a64", { rough: 1, side: THREE.DoubleSide }));
  cone.position.y = 0;
  k.part("kuzel").add(cone);
  for (let i = 0; i < 3; i++) {
    const t = 0.35 + i * 0.25;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.4 + (1 - t) * 3.0, 0.045, 6, 48), mat(i % 2 ? "#8a5a3a" : "#4a4743", { rough: 1 }));
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.75 + (1 - t) * 1.6;
    k.part("kuzel").add(ring);
  }

  // Magmatický krb, sopouch, boční žíla a kráter.
  const chamberMat = mat("#ff5a1c", { emissive: "#ff3a00", emissiveIntensity: 0.7, rough: 0.4 });
  const chamber = k.add("magmaticke-ohnisko", sph(1.4, 28), chamberMat, [0, -1.2, 0]);
  chamber.scale.set(1.3, 0.8, 1.1);
  k.add("sopouch", cyl(0.2, 0.28, 3.8, 18), mat("#ff8a2a", { emissive: "#ff4a00", emissiveIntensity: 0.6 }), [0, 0.65, 0]);
  const dike = k.add("zila", box(0.18, 2.2, 0.5), mat("#ff7a24", { emissive: "#ff4a00", emissiveIntensity: 0.4 }), [1.4, 0.15, 0]);
  dike.rotation.z = -0.5;
  k.add("krater", new THREE.TorusGeometry(0.42, 0.08, 8, 24), mat("#3a3632", { rough: 1 }), [0, 2.55, 0]).rotation.x = Math.PI / 2;
  // Láva stékající po svahu.
  const lava = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 2.3, 8), mat("#ff6a1c", { emissive: "#ff3a00", emissiveIntensity: 0.9 }));
  lava.position.set(0.95, 1.5, 0.45);
  lava.rotation.z = -0.8;
  lava.rotation.x = 0.2;
  k.part("lava").add(lava);

  // Sopečný oblak: body, které stoupají a rozšiřují se.
  const N = 140;
  const pos = new Float32Array(N * 3);
  const seed = new Float32Array(N);
  for (let i = 0; i < N; i++) seed[i] = ((i * 2654435761) % 1000) / 1000;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const ash = new THREE.Points(geo, new THREE.PointsMaterial({ color: "#8f8a85", size: 0.14, transparent: true, opacity: 0.7, depthWrite: false }));
  ash.frustumCulled = false;
  k.part("popel").add(ash);
  const fill = (time: number) => {
    for (let i = 0; i < N; i++) {
      const p = (time * 0.15 + seed[i]) % 1;
      const a = seed[i] * 40 + i;
      const rad = p * p * 1.6 * (0.3 + seed[(i * 7) % N]);
      pos[i * 3] = Math.cos(a) * rad;
      pos[i * 3 + 1] = 2.6 + p * 2.8;
      pos[i * 3 + 2] = Math.sin(a) * rad;
    }
    geo.attributes.position.needsUpdate = true;
  };
  fill(0);

  return k.built(({ t, playing, reduced }) => {
    if (playing && !reduced) fill(t);
    chamberMat.emissiveIntensity = 0.55 + 0.25 * Math.sin(t * (reduced ? 0 : 1.5));
  });
}
