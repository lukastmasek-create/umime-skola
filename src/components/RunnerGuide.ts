import * as THREE from "three";

// A little clockwork owl over the player's lane. The three rigid parts are
// batched, not one draw call per voxel. It knows nothing about correct answers.
type Block = [number, number, number, number, number, number, number];
const ink = 0x211c4f, shade = 0x534994, shell = 0x9996ee, rim = 0xf6eaff;
const amber = 0xffb834, ice = 0x78edff;

export function createRunnerGuide() {
  const box = new THREE.BoxGeometry();
  // Hand-shaded blocks keep the eyes legible against the nebula in every lane.
  const material = new THREE.MeshBasicMaterial();
  const matrix = new THREE.Matrix4();
  const color = new THREE.Color();
  function batch(blocks: Block[]) {
    const mesh = new THREE.InstancedMesh(box, material, blocks.length);
    blocks.forEach(([x, y, z, w, h, d, tint], index) => {
      mesh.setMatrixAt(index, matrix.makeScale(w, h, d).setPosition(x, y, z));
      mesh.setColorAt(index, color.setHex(tint));
    });
    return mesh;
  }

  const root = new THREE.Group();
  root.name = "runner-guide";
  const blocks: Block[] = [
    [0, 0, 0, 12, 8, 7, shade], [0, 4, 0, 10, 2, 6, shell],
    [0, 5, 0, 6, 1, 5, rim], [0, -4, 0, 9, 2, 6, ink],
    [0, .5, 3.5, 11, 6, 1, ink], [0, 0, 4, 1, 2, 2, amber],
    [0, -3, 3.5, 5, 1, 1, shell], [0, -5, 0, 5, 1, 5, amber],
    [0, -7, 0, 3, 1, 2, amber], [0, -8, 0, 1, 1, 2, rim],
  ];
  for (const s of [-1, 1]) {
    blocks.push(
      [s * 5, 4, 0, 2, 4, 4, shade], [s * 5.5, 6, 0, 1, 2, 3, rim],
      [s * 3, 3.5, 3, 4, 1, 3, rim], [s * 3, .5, 4, 3, 3, 1, ice],
      [s * 2.5, 1, 4.5, 2, 2, 1, rim], [s * 6, -.5, .5, 1, 5, 5, shell],
      [s * 4, -3, 2, 2, 1, 4, rim], [s * 3, -5, 2, 2, 1, 2, amber],
    );
  }
  const body = batch(blocks);
  root.add(body);
  const wings = [-1, 1].map((s) => {
    const wing = batch([
      [s * 2, 0, 0, 4, 3, 3, shade], [s * 3, 1.5, 0, 5, 2, 3, shell],
      [s * 5, 3, 0, 4, 2, 3, rim], [s * 7, 4.5, 0, 2, 1, 3, ice],
      [s * 4, -.5, 1, 3, 1, 2, amber], [s * 2, -2, 0, 2, 1, 2, ice],
    ]);
    wing.position.set(s * 6, 0, 0);
    root.add(wing);
    return wing;
  });
  root.scale.setScalar(.095);
  return {
    root,
    update(x: number, clock: number, waiting: boolean, still: boolean) {
      const wind = still ? 0 : Math.sin(clock * (waiting ? 3 : 7));
      const drift = still ? 0 : Math.sin(clock * 2.6);
      root.position.set(x, 5.15 + drift * .1, -8);
      root.rotation.y = -x * .08;
      root.rotation.z = drift * .045;
      wings[0].rotation.z = -.2 * wind;
      wings[1].rotation.z = .2 * wind;
    },
    // The usual scene cleanup owns the shared material and geometry.
    dispose() {
      body.dispose();
      wings.forEach((wing) => wing.dispose());
    },
  };
}
