import * as THREE from "three";
import { Kit, mat, sph, type BuiltModel } from "./common";

// Sluneční soustava: oběžné doby jsou skutečné (v pozemských letech), vzdálenosti jsou stlačené (√AU)
// a velikosti těles nejsou v měřítku, jinak by planety nebyly vidět.
export const PLANETS = [
  { id: "merkur", au: 0.387, years: 0.2408, size: 0.18, color: "#a8a29a" },
  { id: "venuse", au: 0.723, years: 0.6152, size: 0.3, color: "#e8c58b" },
  { id: "zeme", au: 1.0, years: 1.0, size: 0.33, color: "#3f8cff" },
  { id: "mars", au: 1.524, years: 1.8808, size: 0.23, color: "#d8643c" },
  { id: "jupiter", au: 5.203, years: 11.862, size: 0.85, color: "#d9b38c" },
  { id: "saturn", au: 9.537, years: 29.457, size: 0.7, color: "#e6d09a" },
  { id: "uran", au: 19.19, years: 84.02, size: 0.46, color: "#8fe0e6" },
  { id: "neptun", au: 30.07, years: 164.8, size: 0.44, color: "#4d6bff" },
] as const;

/** Zobrazený poloměr dráhy z astronomických jednotek (stlačení odmocninou). */
export const orbitRadius = (au: number) => 3 * Math.sqrt(au);
/** Úhel na dráze (rad) po čase t sekund; 1 pozemský rok = yearSeconds sekund. */
export const orbitAngle = (t: number, years: number, yearSeconds = 10) => (t / (yearSeconds * years)) * Math.PI * 2;

export function buildSolar(): BuiltModel {
  const k = new Kit();
  const sun = new THREE.Mesh(sph(1.2, 40), new THREE.MeshBasicMaterial({ color: "#ffd35a" }));
  k.part("slunce").add(sun);
  const corona = new THREE.Mesh(sph(1.45, 24), new THREE.MeshBasicMaterial({ color: "#ff9a2a", transparent: true, opacity: 0.18, depthWrite: false }));
  k.part("slunce").add(corona);
  k.root.add(new THREE.PointLight(0xfff0cc, 6, 0, 0));

  const bodies = new Map<string, THREE.Object3D>();
  const anchors = new Map<string, THREE.Object3D>();
  anchors.set("slunce", sun);
  const orbitLines: THREE.Object3D[] = [];
  PLANETS.forEach((p) => {
    const body = new THREE.Group();
    body.add(new THREE.Mesh(sph(p.size, 28), mat(p.color, { rough: 0.8 })));
    if (p.id === "saturn") {
      const ring = new THREE.Mesh(new THREE.RingGeometry(p.size * 1.35, p.size * 2.1, 64), mat("#cdbb8a", { opacity: 0.8, side: THREE.DoubleSide }));
      ring.rotation.x = Math.PI / 2 - 0.45;
      body.add(ring);
    }
    if (p.id === "zeme") {
      const moon = new THREE.Mesh(sph(0.09, 12), mat("#cfcfcf"));
      moon.position.set(0.6, 0, 0);
      moon.userData.moon = true;
      body.add(moon);
    }
    const g = k.part(p.id);
    g.add(body);
    const pts = Array.from({ length: 129 }, (_, i) => new THREE.Vector3(Math.cos((i / 128) * Math.PI * 2), 0, Math.sin((i / 128) * Math.PI * 2)));
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: "#6b7aa8", transparent: true, opacity: 0.45 }));
    g.add(line);
    orbitLines.push(line);
    bodies.set(p.id, body);
    anchors.set(p.id, body);
  });

  // Pás planetek mezi Marsem a Jupiterem (zhruba 2,2–3,2 AU; zde stlačeno).
  const belt = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.05), mat("#8c857a", { rough: 1 }), 320);
  const m4 = new THREE.Matrix4();
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 320; i++) {
    const a = rnd() * Math.PI * 2;
    const r = orbitRadius(2.2 + rnd() * 1.0);
    m4.makeTranslation(Math.cos(a) * r, (rnd() - 0.5) * 0.25, Math.sin(a) * r);
    belt.setMatrixAt(i, m4);
  }
  k.part("pas").add(belt);
  anchors.set("pas", belt);
  belt.geometry.computeBoundingSphere();
  // Pás nemá střed: štítek se přilepí na objekt posunutý na jeho okraj.
  const beltAnchor = new THREE.Object3D();
  beltAnchor.position.set(orbitRadius(2.7), 0, 0);
  k.part("pas").add(beltAnchor);
  anchors.set("pas", beltAnchor);

  let time = 0;
  let spread = 0;
  const place = () => {
    const f = 1 + spread * 0.9;
    PLANETS.forEach((p, i) => {
      const r = orbitRadius(p.au) * f;
      const a = orbitAngle(time, p.years) + i * 0.9;
      const body = bodies.get(p.id)!;
      body.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
      body.rotation.y = time * (p.id === "venuse" ? -0.2 : 0.8);
      orbitLines[i].scale.setScalar(r);
      body.children.forEach((c) => {
        if (c.userData.moon) c.position.set(Math.cos(time * 3) * 0.6, 0, Math.sin(time * 3) * 0.6);
      });
    });
    belt.scale.setScalar(f);
    beltAnchor.position.set(orbitRadius(2.7) * f, 0, 0);
  };
  place();
  return k.built(
    ({ dt, playing, speed, reduced }) => {
      if (playing) time += dt * speed * (reduced ? 0.15 : 1);
      belt.rotation.y = time * 0.03;
      place();
    },
    (v) => {
      spread = v;
      place();
    },
    anchors,
  );
}
