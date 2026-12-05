import * as THREE from "three";
import { makeRng, type FormId } from "@/features/zavod-promen/track";

type Block = { x: number; y: number; z: number; w: number; h: number; d: number; color: number };

const PALETTES = {
  walk: { floor: 0x7d6250, tile: 0xb69473, border: 0x82bd62, land: 0x61a46a, stone: 0x54796b, canopy: 0x479863, mist: 0xc3e6dc },
  car: { floor: 0x404b62, tile: 0x68728a, border: 0xeec47d, land: 0xc08557, stone: 0xad6d53, canopy: 0x5ca879, mist: 0xffc7a2 },
  boat: { floor: 0x307dac, tile: 0x469dd0, border: 0x86c8bc, land: 0x61a48b, stone: 0x57839b, canopy: 0x42a58b, mist: 0xabdbee },
  plane: { floor: 0x616d9c, tile: 0xa2a9ce, border: 0xd6c6ff, land: 0x8c87b4, stone: 0x777399, canopy: 0x9b86c8, mist: 0xd2c7ee },
} satisfies Record<FormId, Record<string, number>>;

export function makeLandscape(form: FormId, geometry: THREE.BoxGeometry, material: THREE.MeshStandardMaterial) {
  const palette = PALETTES[form];
  const parent = new THREE.Group();
  const rng = makeRng(14670);
  const blocks: Block[] = [];
  const block = (x: number, y: number, z: number, w: number, h: number, d: number, color: number) => {
    blocks.push({ x, y, z, w, h, d, color });
  };
  const path = form !== "plane";
  if (path) block(0, -0.67, -29, 11.6, 1.24, 80, palette.floor);

  for (let row = 0; row < 32; row += 1) {
    const z = 5 - row * 2.45;
    for (const sign of [-1, 1]) {
      const wall = form === "plane" ? 9.5 : 6.0;
      const x = sign * (wall + 2.15);
      const rise = -(form === "plane" ? 3.8 : 0.2) + Math.sin(row * 0.37) * 0.42;
      if (form !== "plane" || row % 7 < 5) {
        block(x, rise - 0.62, z, 4.7, 1.25, 2.46, palette.land);
        block(x + sign * 2.7, rise - 1.8, z, 6, 2.6, 2.46, palette.stone);
        block(sign * wall, rise + 0.05, z, 0.48, 0.25, 2.44, palette.border);
      }

      if (path) {
        const color = form === "car" ? (row % 2 ? 0xf6e6b1 : palette.floor) : palette.tile;
        const xMark = form === "boat" ? sign * (1.3 + rng() * 4.1) : sign * 1.48;
        block(xMark, -0.046, z, form === "car" ? 0.095 : 0.5 + rng() * 1.3, 0.016, form === "walk" ? 0.45 : 1.05, color);
      }

      if (row % 3 !== 0) continue;
      const treeX = sign * (7.5 + rng() * 7.3);
      const treeZ = z - rng() * 2;
      if (form === "car") {
        const tall = 2.1 + rng() * 2.75;
        block(treeX, tall / 2, treeZ, 0.55, tall, 0.58, palette.canopy);
        block(treeX + sign * 0.65, tall * 0.54, treeZ, 1.15, 0.43, 0.45, palette.canopy);
        block(treeX + sign * 1.1, tall * 0.69, treeZ, 0.42, 0.98, 0.43, palette.canopy);
      } else {
        const h = 2.4 + rng() * 2.5;
        block(treeX, rise + h * 0.5, treeZ, 0.59, h, 0.53, 0x77545d);
        for (let layer = 0; layer < 4; layer += 1) {
          const size = h * 0.94 - layer * h * 0.19;
          block(treeX + sign * layer * 0.16, rise + h * (0.65 + layer * 0.22), treeZ, size, h * 0.24, size * 0.9, palette.canopy);
        }
        for (let bloom = 0; bloom < 5; bloom += 1) {
          const bloomX = x + (rng() - 0.5) * 3.2;
          const bloomZ = z + (rng() - 0.5) * 2.2;
          block(bloomX, rise + 0.25, bloomZ, 0.08, 0.43, 0.08, 0x40875f);
          block(bloomX, rise + 0.48, bloomZ, 0.22, 0.17, 0.22, [0xffd24d, 0xff8f97, 0xb694fa][bloom % 3]);
        }
      }

      if (row % 6 === 0 && form !== "walk") {
        block(sign * (wall + 0.5), rise + 0.93, z, 0.19, 1.9, 0.19, 0x4b425d);
        block(sign * (wall + 0.5), rise + 1.99, z, 0.44, 0.38, 0.44, 0xffe6a3);
      }
    }
  }

  for (let peak = 0; peak < 26; peak += 1) {
    const z = -62 - rng() * 64;
    const x = (rng() - 0.5) * 170;
    const height = 4 + rng() * 14;
    const width = 4 + rng() * 11;
    const bottom = form === "plane" ? -12 : -2;
    for (let level = 0; level < 4; level += 1) {
      const w = width * (1 - 0.18 * level);
      block(x, bottom + height * (level + 0.5) / 4, z, w, height / 4, w * 0.91, level === 3 ? palette.land : palette.stone);
    }
  }

  for (let i = 0; i < 13; i += 1) {
    const x = (rng() - 0.5) * 160;
    const y = 9 + rng() * 12;
    const z = -25 - rng() * 80;
    const w = 3 + rng() * 9;
    block(x, y, z, w, 0.45, w * 0.38, 0xf3ebff);
    block(x - w * 0.14, y + 0.45, z, w * 0.49, 0.5, w * 0.36, 0xfff9ed);
  }

  const mesh = new THREE.InstancedMesh(geometry, material, blocks.length);
  const transform = new THREE.Object3D();
  const color = new THREE.Color();
  blocks.forEach(({ x, y, z, w, h, d, color: paint }, i) => {
    transform.position.set(x, y, z);
    transform.scale.set(w, h, d);
    transform.updateMatrix();
    mesh.setMatrixAt(i, transform.matrix);
    mesh.setColorAt(i, color.setHex(paint).multiplyScalar(0.94 + rng() * 0.11));
  });
  mesh.computeBoundingSphere();
  parent.add(mesh);

  // Pool the small foreground streaks separately so the terrain stays a single static batch.
  const trail = new THREE.InstancedMesh(geometry, material, 30);
  const trailX = form === "plane" ? 6.6 : form === "boat" ? 5.3 : 4.6;
  for (let i = 0; i < trail.count; i += 1) trail.setColorAt(i, color.setHex(form === "car" ? 0xfde4a9 : palette.border));
  trail.frustumCulled = false;
  parent.add(trail);

  return {
    parent,
    mist: new THREE.Color(palette.mist),
    animate(time: number) {
      for (let i = 0; i < trail.count; i += 1) {
        const z = -((i * 3.13 - time * (form === "car" ? 13 : 7) + 360000) % 46) + 7;
        transform.position.set(Math.sin(i * 42.1) * trailX, form === "plane" ? -2.7 : -0.026, z);
        transform.scale.set(0.055, 0.028, form === "car" ? 1.25 : 0.61);
        transform.updateMatrix();
        trail.setMatrixAt(i, transform.matrix);
      }
      trail.instanceMatrix.needsUpdate = true;
    },
    dispose() {
      mesh.dispose();
      trail.dispose();
      parent.removeFromParent();
    },
  };
}
