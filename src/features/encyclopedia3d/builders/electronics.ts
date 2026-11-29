import * as THREE from "three";
import { Kit, box, cyl, mat, sph, tube, type BuiltModel } from "./common";

// Součástky na nepájivém poli. Pásky rezistoru: žlutá (4), fialová (7), červená (×100), zlatá (±5 %) = 4,7 kΩ.
export function buildElectronics(): BuiltModel {
  const k = new Kit();
  const metal = mat("#c9ced6", { metal: 0.9, rough: 0.3 });
  const board = mat("#e9e4d6", { rough: 0.8 });

  k.add("deska", box(8, 0.2, 5), board, [0, -0.1, 0]);
  const holes = mat("#8d8a80");
  for (let i = 0; i < 14; i++) for (let j = 0; j < 7; j++) k.add("deska", cyl(0.05, 0.05, 0.02, 8), holes, [-3.4 + i * 0.52, 0.01, -2 + j * 0.65]);

  const leg = (id: string, ax: number, az: number, bx: number, bz: number, h = 0.6) =>
    k.part(id).add(tube([new THREE.Vector3(ax, 0, az), new THREE.Vector3(ax, h * 0.5, az), new THREE.Vector3(ax, h, az), new THREE.Vector3(bx, h, bz)], 0.03, metal, false, 6, 5));

  // Rezistor.
  const res = k.part("rezistor");
  const body = new THREE.Mesh(cyl(0.2, 0.2, 1.1, 16), mat("#d9bd8d", { rough: 0.7 }));
  body.rotation.z = Math.PI / 2;
  body.position.set(-3, 0.7, 1.5);
  res.add(body);
  [["#f0d020", -0.4], ["#7a2cc0", -0.22], ["#d02020", -0.04], ["#d4af37", 0.34]].forEach(([c, dx]) => {
    const band = new THREE.Mesh(cyl(0.205, 0.205, 0.07, 16), mat(c as string));
    band.rotation.z = Math.PI / 2;
    band.position.set(-3 + (dx as number), 0.7, 1.5);
    res.add(band);
  });
  res.add(tube([new THREE.Vector3(-3.55, 0.7, 1.5), new THREE.Vector3(-3.8, 0.7, 1.5), new THREE.Vector3(-3.8, 0, 1.5)], 0.03, metal, false, 8, 5));
  res.add(tube([new THREE.Vector3(-2.45, 0.7, 1.5), new THREE.Vector3(-2.2, 0.7, 1.5), new THREE.Vector3(-2.2, 0, 1.5)], 0.03, metal, false, 8, 5));

  // Elektrolytický kondenzátor.
  k.add("kondenzator", cyl(0.35, 0.35, 0.9, 24), mat("#2750a8", { rough: 0.5 }), [-1.4, 0.55, 1.3]);
  k.add("kondenzator", box(0.1, 0.9, 0.05), mat("#e8e8e8"), [-1.4, 0.55, 1.62]);
  leg("kondenzator", -1.5, 1.3, -1.5, 1.3, 0.1);
  leg("kondenzator", -1.3, 1.3, -1.3, 1.3, 0.1);

  // LED (bliká).
  const ledMat = mat("#ff3030", { opacity: 0.85, emissive: "#ff0000", emissiveIntensity: 0.8 });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.28, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), ledMat);
  dome.position.set(0.4, 0.6, 1.4);
  k.part("led").add(dome);
  k.add("led", cyl(0.28, 0.28, 0.3, 20), ledMat, [0.4, 0.45, 1.4]);
  leg("led", 0.3, 1.4, 0.3, 1.4, 0.3);
  leg("led", 0.5, 1.4, 0.5, 1.4, 0.2);

  // Tranzistor v pouzdře TO-92.
  const t92 = new THREE.CylinderGeometry(0.28, 0.28, 0.7, 20, 1, false, 0, Math.PI);
  const tr = new THREE.Mesh(t92, mat("#202228", { rough: 0.5 }));
  tr.rotation.y = Math.PI / 2;
  tr.position.set(1.9, 0.5, 1.4);
  k.part("tranzistor").add(tr);
  k.add("tranzistor", box(0.01, 0.7, 0.56), mat("#202228"), [1.9, 0.5, 1.4]);
  for (const dz of [-0.2, 0, 0.2]) leg("tranzistor", 1.9, 1.4 + dz, 1.9, 1.4 + dz, 0.15);

  // Dioda.
  const diode = new THREE.Mesh(cyl(0.14, 0.14, 0.7, 14), mat("#202228"));
  diode.rotation.z = Math.PI / 2;
  diode.position.set(3.1, 0.6, 1.4);
  k.part("dioda").add(diode);
  const stripe = new THREE.Mesh(cyl(0.145, 0.145, 0.1, 14), mat("#ddd"));
  stripe.rotation.z = Math.PI / 2;
  stripe.position.set(3.33, 0.6, 1.4);
  k.part("dioda").add(stripe);
  leg("dioda", 2.65, 1.4, 2.65, 1.4, 0.1);
  leg("dioda", 3.55, 1.4, 3.55, 1.4, 0.1);

  // Cívka (indukčnost).
  const pts = Array.from({ length: 90 }, (_, i) => {
    const a = (i / 90) * Math.PI * 2 * 7;
    return new THREE.Vector3(-3 + (i / 90) * 1.5 - 0.6, 0.6 + Math.sin(a) * 0.25, -1 + Math.cos(a) * 0.25);
  });
  k.part("civka").add(tube(pts, 0.04, mat("#c9702a", { metal: 0.8, rough: 0.35 }), false, 140, 6));
  k.add("civka", cyl(0.1, 0.1, 1.5, 12), mat("#5a5a60"), [-3 + 0.15, 0.6, -1]).rotation.z = Math.PI / 2;

  // Obvod DIP.
  k.add("integrovany-obvod", box(1.6, 0.25, 0.8), mat("#14161c", { rough: 0.4 }), [0.4, 0.28, -1]);
  k.add("integrovany-obvod", sph(0.08, 8), mat("#555"), [-0.3, 0.42, -1.25]);
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) k.add("integrovany-obvod", box(0.08, 0.08, 0.2), metal, [-0.45 + i * 0.5, 0.2, -1 + s * 0.48]);

  // Baterie 9 V.
  k.add("baterie", box(1.0, 1.2, 0.6), mat("#2c2f38", { rough: 0.5 }), [2.7, 0.7, -1.2]);
  k.add("baterie", box(1.0, 0.25, 0.6), mat("#d9a521", { metal: 0.5 }), [2.7, 1.4, -1.2]);
  k.add("baterie", cyl(0.1, 0.1, 0.14, 12), metal, [2.5, 1.58, -1.2]);
  k.add("baterie", cyl(0.1, 0.1, 0.14, 12), metal, [2.9, 1.58, -1.2]);

  let blink = 0;
  return k.built(({ t, playing, reduced }) => {
    blink = playing && !reduced ? 0.5 + 0.5 * Math.sin(t * 5) : 0.8;
    ledMat.emissiveIntensity = 0.2 + blink * 2.2;
    ledMat.opacity = 0.75 + blink * 0.2;
  });
}
