import * as THREE from "three";
import { Kit, box, cyl, mat, type BuiltModel } from "./common";

// Základní deska s procesorem, pamětmi, grafickou kartou a SSD. Rozměry jsou zjednodušené a nejsou v měřítku.
export function buildPc(): BuiltModel {
  const k = new Kit();
  const pcb = mat("#1f6b45", { rough: 0.55 });
  const gold = mat("#e0b94a", { metal: 0.9, rough: 0.3 });
  const black = mat("#17191f", { rough: 0.5 });
  const gray = mat("#aab3c0", { metal: 0.8, rough: 0.35 });

  k.add("zakladni-deska", box(6, 0.12, 6), pcb);
  // Cesty plošného spoje (jen dekorace).
  const trace = mat("#d6b24a", { metal: 0.7, rough: 0.4 });
  for (let i = 0; i < 6; i++) k.add("zakladni-deska", box(2.4 - i * 0.2, 0.01, 0.03), trace, [-1.2 + i * 0.1, 0.07, -2.6 + i * 0.12]);
  k.add("cipset", box(0.9, 0.3, 0.9), mat("#37404f", { metal: 0.6 }), [1.3, 0.2, 1.3]);
  for (let i = -3; i <= 3; i++) k.add("cipset", box(0.04, 0.22, 0.85), gray, [1.3 + i * 0.12, 0.45, 1.3]);
  // Konektory na zadním panelu.
  for (let i = 0; i < 4; i++) k.add("zakladni-deska", box(0.5, 0.35, 0.6), mat(["#3a7bd5", "#e55", "#333", "#6c6"][i], { metal: 0.4 }), [-2.65, 0.25, -2.2 + i * 0.7]);

  // Procesor v patici s chladičem a ventilátorem.
  k.add("patice", box(1.2, 0.1, 1.2), black, [-0.4, 0.1, -0.7]);
  k.add("procesor", box(0.9, 0.08, 0.9), mat("#c9ced6", { metal: 0.8, rough: 0.25 }), [-0.4, 0.2, -0.7]);
  const heat = k.part("chladic");
  const base = new THREE.Mesh(box(1.1, 0.12, 1.1), gray);
  base.position.set(-0.4, 0.5, -0.7);
  heat.add(base);
  for (let i = 0; i < 9; i++) {
    const fin = new THREE.Mesh(box(0.04, 0.7, 1.1), gray);
    fin.position.set(-0.85 + i * 0.1125, 0.9, -0.7);
    heat.add(fin);
  }
  const fan = new THREE.Group();
  fan.position.set(-0.4, 1.4, -0.7);
  fan.add(new THREE.Mesh(cyl(0.18, 0.18, 0.1, 16), black));
  for (let i = 0; i < 7; i++) {
    const blade = new THREE.Mesh(box(0.5, 0.02, 0.22), mat("#3b82f6", { rough: 0.4 }));
    blade.position.set(0.33, 0, 0);
    const holder = new THREE.Group();
    holder.rotation.y = (i / 7) * Math.PI * 2;
    blade.rotation.x = 0.35;
    holder.add(blade);
    fan.add(holder);
  }
  k.part("ventilator").add(fan);

  // Paměti RAM.
  for (let s = 0; s < 2; s++) {
    const x = 1.6 + s * 0.45;
    k.add("ram", box(0.12, 0.07, 2.6), mat("#2a2f3b"), [x, 0.12, -0.9]);
    const stick = k.add("ram", box(0.1, 1.0, 2.5), mat("#222b6b", { rough: 0.5 }), [x, 0.64, -0.9]);
    void stick;
    for (let c = 0; c < 8; c++) k.add("ram", box(0.12, 0.35, 0.22), black, [x, 0.8, -1.9 + c * 0.3]);
    k.add("ram", box(0.11, 0.08, 2.4), gold, [x, 0.17, -0.9]);
  }

  // Grafická karta v PCIe slotu.
  k.add("slot", box(3.3, 0.14, 0.28), black, [-0.2, 0.13, 2.1]);
  k.add("graficka-karta", box(4.2, 0.12, 1.2), mat("#272b34", { rough: 0.45 }), [-0.5, 0.65, 2.1]);
  k.add("graficka-karta", box(4.0, 0.5, 1.1), mat("#1a1d25", { metal: 0.4 }), [-0.5, 0.95, 2.1]);
  const gfans: THREE.Group[] = [];
  for (const x of [-1.3, 0.3]) {
    const f = new THREE.Group();
    f.position.set(x, 1.23, 2.1);
    f.add(new THREE.Mesh(cyl(0.12, 0.12, 0.05, 12), black));
    for (let i = 0; i < 9; i++) {
      const b = new THREE.Mesh(box(0.38, 0.015, 0.14), mat("#9aa6b5"));
      b.position.x = 0.25;
      const h = new THREE.Group();
      h.rotation.y = (i / 9) * Math.PI * 2;
      b.rotation.x = 0.4;
      h.add(b);
      f.add(h);
    }
    k.part("graficka-karta").add(f);
    gfans.push(f);
  }

  // SSD M.2.
  k.add("ssd", box(0.55, 0.05, 2.0), mat("#2e3340", { rough: 0.4 }), [0.4, 0.17, 0.4]);
  for (let c = 0; c < 3; c++) k.add("ssd", box(0.3, 0.05, 0.35), black, [0.4, 0.22, -0.4 + c * 0.6]);
  // Baterie CMOS.
  k.add("zakladni-deska", cyl(0.2, 0.2, 0.06, 20), gray, [-2.2, 0.15, 1.2]);

  return k.built(({ dt, playing, speed, reduced }) => {
    if (!playing || reduced) return;
    fan.rotation.y += dt * 9 * speed;
    gfans.forEach((f) => (f.rotation.y -= dt * 7 * speed));
  });
}
