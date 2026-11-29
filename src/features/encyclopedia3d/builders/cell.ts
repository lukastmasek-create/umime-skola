import * as THREE from "three";
import { Kit, cyl, mat, sph, torus, tube, type BuiltModel } from "./common";

// Živočišná buňka (eukaryotní), schematicky. Velikosti organel nejsou v měřítku.
export function buildCell(): BuiltModel {
  const k = new Kit();
  const R = 3;

  k.add("membrana", sph(R, 48), mat("#ffb4c8", { opacity: 0.18, rough: 0.2, side: THREE.DoubleSide }));
  k.add("membrana", sph(R * 0.985, 40), mat("#ff8fb0", { opacity: 0.07, side: THREE.DoubleSide }));

  // Jádro s jadérkem a jaderným obalem.
  const nucleus = new THREE.Group();
  nucleus.position.set(-0.4, 0.3, 0);
  nucleus.add(new THREE.Mesh(sph(1.0, 32), mat("#7b6cff", { opacity: 0.55, rough: 0.35, side: THREE.DoubleSide })));
  const nucleolus = new THREE.Mesh(sph(0.33, 20), mat("#3a2fa8"));
  nucleolus.position.set(0.15, 0.1, 0.2);
  nucleus.add(nucleolus);
  for (let i = 0; i < 4; i++) {
    const a = i * 1.6;
    const chroma = tube(
      [0, 1, 2, 3, 4].map((j) => new THREE.Vector3(Math.cos(a + j) * 0.55, Math.sin(a * 2 + j) * 0.5, Math.sin(a + j * 1.3) * 0.5)),
      0.045,
      mat("#c9bfff"),
      false,
      24,
      6,
    );
    nucleus.add(chroma);
  }
  k.part("jadro").add(nucleus);

  // Mitochondrie: protáhlé tobolky s kristami.
  const mito: THREE.Group[] = [];
  const mitoPos: [number, number, number, number][] = [[1.4, -0.7, 0.6, 0.6], [0.6, -1.7, -0.9, -0.9], [1.7, 0.9, -0.9, 0.3]];
  for (const [x, y, z, rz] of mitoPos) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.6, 8, 16), mat("#ff9b3d", { opacity: 0.75, rough: 0.4 }));
    body.rotation.z = Math.PI / 2;
    g.add(body);
    for (let i = -2; i <= 2; i++) {
      const crista = new THREE.Mesh(cyl(0.17, 0.17, 0.03, 16), mat("#b8501a"));
      crista.rotation.z = Math.PI / 2;
      crista.position.x = i * 0.14;
      crista.position.y = i % 2 ? 0.04 : -0.04;
      g.add(crista);
    }
    g.position.set(x, y, z);
    g.rotation.z = rz;
    k.part("mitochondrie").add(g);
    mito.push(g);
  }

  // Drsné endoplazmatické retikulum: zvlněné ploché váčky kolem jádra s ribozomy.
  const er = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const ring = new THREE.Mesh(torus(1.35 + i * 0.1, 0.08, 40, 8), mat("#4fc3b0", { rough: 0.5 }));
    ring.rotation.set(1.2 + i * 0.12, i * 0.7, 0);
    ring.position.copy(nucleus.position);
    er.add(ring);
  }
  k.part("er").add(er);
  const ribo = new THREE.InstancedMesh(sph(0.045, 8), mat("#1c7a6b"), 90);
  const m4 = new THREE.Matrix4();
  for (let i = 0; i < 90; i++) {
    const ring = er.children[i % 4] as THREE.Mesh;
    const t = (i / 90) * Math.PI * 2 * 3.1;
    const rr = 1.35 + (i % 4) * 0.1;
    const p = new THREE.Vector3(Math.cos(t) * rr, Math.sin(t) * rr, (i % 3) * 0.02).applyEuler(ring.rotation).add(ring.position);
    m4.setPosition(p);
    ribo.setMatrixAt(i, m4);
  }
  k.part("ribozomy").add(ribo);

  // Golgiho aparát: stoh zahnutých plochých váčků.
  const golgi = new THREE.Group();
  for (let i = 0; i < 5; i++) {
    const s = new THREE.Mesh(new THREE.TorusGeometry(0.55 - i * 0.04, 0.055, 8, 28, Math.PI * 1.1), mat("#f2d54a", { rough: 0.45 }));
    s.position.y = i * 0.17 - 0.34;
    s.rotation.x = Math.PI / 2;
    golgi.add(s);
  }
  golgi.position.set(0.5, 1.7, 0.7);
  golgi.rotation.z = 0.4;
  k.part("golgi").add(golgi);

  // Lysozomy a vakuola (váčky).
  const lys: THREE.Mesh[] = [];
  [[-1.8, -1.0, 0.6], [-1.2, -1.6, -0.7], [-2.0, 0.3, -1.2]].forEach(([x, y, z]) => {
    const m = new THREE.Mesh(sph(0.2, 16), mat("#8be26a", { rough: 0.3 }));
    m.position.set(x, y, z);
    k.part("lysozom").add(m);
    lys.push(m);
  });
  k.add("vakuola", sph(0.38, 20), mat("#9bd8ff", { opacity: 0.6 }), [-0.9, 1.9, -0.8]);

  // Centrioly: dvojice válečků kolmo na sebe.
  const cent = new THREE.Group();
  const c1 = new THREE.Mesh(cyl(0.09, 0.09, 0.42, 12), mat("#e85d75"));
  const c2 = c1.clone();
  c2.rotation.x = Math.PI / 2;
  c2.position.set(0.08, 0, 0.3);
  cent.add(c1, c2);
  cent.position.set(1.2, 1.1, 1.3);
  k.part("centriol").add(cent);

  // Cytoskelet: mikrotubuly od centriolu ke membráně.
  const mt = mat("#d6d6ee", { opacity: 0.55 });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const end = new THREE.Vector3(Math.cos(a) * 2.6, Math.sin(a * 1.3) * 1.9, Math.sin(a) * 1.8);
    k.part("cytoskelet").add(tube([cent.position.clone(), cent.position.clone().lerp(end, 0.5).add(new THREE.Vector3(0.2, -0.2, 0.1)), end], 0.025, mt, false, 16, 5));
  }

  return k.built(({ t, playing, reduced }) => {
    if (!playing || reduced) return;
    mito.forEach((g, i) => {
      g.position.y += Math.sin(t * 0.8 + i * 2) * 0.0009;
      g.rotation.x = Math.sin(t * 0.5 + i) * 0.3;
    });
    lys.forEach((m, i) => (m.position.y += Math.sin(t * 0.9 + i) * 0.0007));
    nucleolus.rotation.y = t * 0.3;
  });
}
