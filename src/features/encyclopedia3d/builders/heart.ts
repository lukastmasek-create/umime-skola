import * as THREE from "three";
import { Kit, mat, sph, tube, type BuiltModel } from "./common";

// Zjednodušené lidské srdce: čtyři dutiny, hlavní cévy a chlopně naznačené. Není to anatomicky přesný model.
export const HEART_BPM = 72;

/** Fáze stahu (0..1): předsíně se stahují první, komory hned po nich. Tvar křivky je schematický. */
export function heartPhases(t: number, bpm = HEART_BPM) {
  const period = 60 / bpm;
  const x = (t % period) / period;
  const bump = (a: number, b: number) => (x < a || x > b ? 0 : Math.sin(((x - a) / (b - a)) * Math.PI));
  return { atria: bump(0, 0.15), ventricles: bump(0.15, 0.5) };
}

export function buildHeart(): BuiltModel {
  const k = new Kit();
  const blue = mat("#5b7fd6", { rough: 0.5, opacity: 0.8, side: THREE.DoubleSide });
  const red = mat("#d64550", { rough: 0.5, opacity: 0.8, side: THREE.DoubleSide });
  const wallR = mat("#a8323c", { rough: 0.6, opacity: 0.45, side: THREE.DoubleSide });

  const chambers: { mesh: THREE.Mesh; atrium: boolean }[] = [];
  const chamber = (id: string, material: THREE.Material, r: [number, number, number], pos: [number, number, number], atrium: boolean) => {
    const m = k.add(id, sph(1, 28), material, pos);
    m.scale.set(...r);
    chambers.push({ mesh: m, atrium });
    return m;
  };
  // Pohled zepředu: pravá strana těla (pravá síň/komora) je vlevo v obraze.
  chamber("prava-sin", blue, [0.75, 0.7, 0.7], [-0.95, 0.9, 0], true);
  chamber("prava-komora", blue, [0.95, 1.2, 0.85], [-0.55, -0.55, 0.2], false);
  chamber("leva-sin", red, [0.7, 0.65, 0.65], [1.0, 0.95, -0.35], true);
  chamber("leva-komora", red, [1.05, 1.45, 1.0], [0.55, -0.6, -0.1], false);
  // Mezikomorová přepážka.
  k.add("prepazka", sph(1, 20), wallR, [0.0, -0.6, 0.05]).scale.set(0.18, 1.35, 0.9);

  const vessel = (id: string, pts: [number, number, number][], r: number, material: THREE.Material) =>
    k.part(id).add(tube(pts.map((p) => new THREE.Vector3(...p)), r, material, false, 40, 12));
  vessel("aorta", [[0.4, 0.5, -0.1], [0.4, 1.9, -0.1], [0.0, 2.6, -0.2], [-0.9, 2.4, -0.3], [-1.2, 1.2, -0.5]], 0.3, mat("#e0505a", { opacity: 0.9 }));
  vessel("plicni-tepna", [[-0.2, 0.2, 0.7], [-0.2, 1.7, 0.7], [0.5, 2.2, 0.55], [1.5, 2.4, 0.4]], 0.24, mat("#6a8ae0", { opacity: 0.9 }));
  vessel("horni-dute-zila", [[-1.0, 1.4, 0.0], [-1.0, 2.4, 0.0], [-1.0, 3.2, 0.0]], 0.24, mat("#4a69c0", { opacity: 0.9 }));
  vessel("plicni-zily", [[1.2, 1.1, -0.5], [1.9, 1.4, -0.8], [2.6, 1.6, -1.0]], 0.15, mat("#e66b72", { opacity: 0.9 }));
  vessel("plicni-zily", [[0.9, 1.2, -0.7], [1.6, 1.0, -1.1], [2.5, 0.8, -1.3]], 0.15, mat("#e66b72", { opacity: 0.9 }));

  // Chlopně: ploché disky mezi síní a komorou.
  for (const [x, z] of [[-0.75, 0.15], [0.8, -0.25]] as const) k.add("chlopne", new THREE.CylinderGeometry(0.4, 0.4, 0.05, 20), mat("#f0e7c2", { opacity: 0.95 }), [x, 0.25, z]);

  k.root.rotation.z = -0.25;
  return k.built(({ t, playing, reduced }) => {
    const { atria, ventricles } = playing && !reduced ? heartPhases(t) : { atria: 0, ventricles: 0 };
    for (const c of chambers) {
      const s = 1 - 0.12 * (c.atrium ? atria : ventricles);
      c.mesh.userData.base ??= c.mesh.scale.clone();
      c.mesh.scale.copy(c.mesh.userData.base as THREE.Vector3).multiplyScalar(s);
    }
  });
}
