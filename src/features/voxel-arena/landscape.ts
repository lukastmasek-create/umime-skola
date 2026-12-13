import { makeLandmark } from "./landmarks";
import { LANE_WIDTH } from "./game";
import type { Flight } from "./flight";
import { buildRange } from "./range";
import { modelPart } from "./model-parts";
import * as THREE from "three";
import { makeRng, type FormId } from "@/features/zavod-promen/track";

type Block = { x: number; y: number; z: number; w: number; h: number; d: number; color: number };

const PALETTES = {
  walk: { floor: 0x7d6250, tile: 0xb69473, border: 0x82bd62, land: 0x61a46a, stone: 0x54796b, canopy: 0x479863, mist: 0xc3e6dc },
  car: { floor: 0x404b62, tile: 0x68728a, border: 0xeec47d, land: 0xc08557, stone: 0xad6d53, canopy: 0x5ca879, mist: 0xffc7a2 },
  boat: { floor: 0x307dac, tile: 0x469dd0, border: 0x86c8bc, land: 0x61a48b, stone: 0x57839b, canopy: 0x42a58b, mist: 0xabdbee },
  plane: { floor: 0x616d9c, tile: 0xa2a9ce, border: 0xd6c6ff, land: 0x8c87b4, stone: 0x777399, canopy: 0x9b86c8, mist: 0xd2c7ee },
} satisfies Record<FormId, Record<string, number>>;

export function makeLandscape(form: FormId, geometry: THREE.BoxGeometry, material: THREE.MeshStandardMaterial, dodge: boolean) {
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

      if (path && !dodge) {
        const color = form === "car" ? (row % 2 ? 0xf6e6b1 : palette.floor) : palette.tile;
        const xMark = form === "boat" ? sign * (1.3 + rng() * 4.1) : sign * 1.48;
        block(xMark, -0.046, z, form === "car" ? 0.095 : 0.5 + rng() * 1.3, 0.016, form === "walk" ? 0.45 : 1.05, color);
      }

      if (row % 3 !== 0) continue;
      const treeX = sign * (7.5 + rng() * 7.3 + (!dodge && z > -19 ? 9 : 0));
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

  // Keep the central flight corridor clear. Landmarks share the terrain batch.
  if (dodge) {
    for (const side of [-1, 1]) {
      const x = side * 8.6;
      const z = side < 0 ? -13 : -23;
      if (form === "walk") {
        // Timber lookout with a shingled roof and warm lanterns.
        for (const dx of [-1.25, 1.25]) {
          for (const dz of [-1, 1]) block(x + dx, 2, z + dz, 0.32, 5.8, 0.32, 0x633e40);
          block(x + dx, 4.25, z + 1.26, 0.36, 0.52, 0.36, 0xffce68);
        }
        block(x, 2.85, z, 3.8, 0.35, 3.25, 0xad6944);
        block(x, 3.47, z + 1.16, 3.4, 0.17, 0.2, 0x84454a);
        for (let i = 0; i < 5; i++) {
          const w = 4.4 - i * 0.78;
          block(x, 5 + i * 0.4, z, w, 0.42, w, i % 2 ? 0x287270 : 0x398882);
        }
      } else if (form === "car") {
        // Striped sandstone spires with overhanging caps.
        for (let i = 0; i < 7; i++) {
          const w = i === 6 ? 4.3 : 3.9 - i * 0.29;
          block(x + side * i * 0.18, i * 1.25, z, w, 1.26, w * 1.22,
            [0xba5941, 0xe58954, 0xffbb70, 0xcf6a45][i % 4]);
        }
      } else if (form === "boat") {
        for (let i = 0; i < 6; i++) {
          const w = 2.8 - i * 0.2;
          block(x, i, z, w, 1.01, w, i % 2 ? 0xffebcc : 0xd95350);
        }
        block(x, 5.62, z, 2.7, 0.28, 2.7, 0x314565);
        block(x, 6.32, z, 1.35, 1.14, 1.35, 0xffda70);
        block(x, 7, z, 2.2, 0.32, 2.2, 0xaa3e46);
        block(x, 7.38, z, 1.27, 0.45, 1.27, 0xe95643);
      } else {
        // Suspended baskets under striped, stepped balloon envelopes.
        const y = side < 0 ? 6 : 8;
        block(x, y - 3.8, z, 1.34, 0.94, 1.34, 0xa06045);
        for (const dx of [-0.56, 0.56]) block(x + dx, y - 2.85, z, 0.08, 1.15, 0.08, 0x58405f);
        [1.5, 2.7, 3.7, 4.25, 4.25, 3.7, 2.65].forEach((w, i) => {
          block(x, y - 2 + i * 0.72, z, w, 0.73, w * 0.78, i % 3 === 1 ? 0xffebad : side < 0 ? 0xf67470 : 0x58c9da);
        });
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

  const landmark = dodge ? null : makeLandmark(form, block, geometry, material);
  if (landmark) parent.add(landmark.mesh);
  const lamps = dodge ? [] : buildRange(form, block);
  const lanterns = lamps.length ? new THREE.InstancedMesh(modelPart("lantern"),
    new THREE.MeshBasicMaterial({ color: 0xffe499 }), lamps.length) : null;
  if (lanterns) {
    const matrix = new THREE.Matrix4();
    lamps.forEach(([x, y, z], i) => lanterns.setMatrixAt(i, matrix.makeTranslation(x, y, z)));
    parent.add(lanterns);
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

  // The illuminated strip marks where the incoming hull crosses the player.
  const floorY = form === "plane" ? 0.43 : -0.015;
  const guide = dodge ? new THREE.Mesh(geometry,
    new THREE.MeshBasicMaterial({ color: 0xffe6a1, transparent: true, opacity: 0.3, depthWrite: false })) : null;
  const posts = dodge ? new THREE.InstancedMesh(modelPart("beacon"), material, 32) : null;
  if (posts && guide) {
    guide.visible = false;
    posts.frustumCulled = false;
    posts.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < posts.count; i++) {
      posts.setColorAt(i, color.setHex(i % 2 ? 0xffe89e : 0x383859));
    }
    parent.add(guide, posts);
  }

  // Pool the small foreground streaks separately so the terrain stays a single static batch.
  const trail = new THREE.InstancedMesh(geometry, material, dodge ? 64 : 30);
  const trailX = form === "plane" ? 6.6 : form === "boat" ? 5.3 : 4.6;
  for (let i = 0; i < trail.count; i += 1) trail.setColorAt(i, color.setHex(dodge ? (i % 4 < 2 ? 0xffedb0 : 0x93f6ec) : form === "car" ? 0xfde4a9 : palette.border));
  trail.frustumCulled = false;
  parent.add(trail);

  return {
    parent,
    mist: new THREE.Color(palette.mist),
    animate(time: number, flight?: Extract<Flight, { kind: "dodge" }>) {
      landmark?.move(time);
      const travel = time * (form === "car" ? 13 : 7);
      if (guide && posts) {
        guide.visible = !!flight;
        if (flight) {
          const length = Math.max(0.35, -flight.z);
          guide.position.set(Math.round(flight.x / LANE_WIDTH) * LANE_WIDTH, floorY + 0.014, -length / 2);
          guide.scale.set(2.94, 0.012, length);
          guide.material.opacity = 0.17 + 0.42 * flight.progress ** 3;
        }
        for (let i = 0; i < posts.count; i++) {
          const cap = i % 2;
          const z = 6 - ((Math.floor(i / 4) * 7 - travel + 560000) % 56);
          transform.position.set(i % 4 < 2 ? -5.42 : 5.42, floorY + (cap ? 0.92 : 0.34), z);
          transform.scale.set(0.57, cap ? 0.42 : 1.15, 0.57);
          transform.updateMatrix();
          posts.setMatrixAt(i, transform.matrix);
        }
        posts.instanceMatrix.needsUpdate = true;
      }
      for (let i = 0; i < trail.count; i += 1) {
        const z = -((i * 3.13 - time * (form === "car" ? 13 : 7) + 360000) % 46) + 7;
        transform.position.set(Math.sin(i * 42.1) * trailX, form === "plane" ? -2.7 : -0.026, z);
        transform.scale.set(0.055, 0.028, form === "car" ? 1.25 : 0.61);
        if (dodge) {
          const boundary = (i % 4 - 1.5) * LANE_WIDTH;
          transform.position.set(boundary, floorY, 6 - ((Math.floor(i / 4) * 3 - travel + 480000) % 48));
          transform.scale.set(0.085, 0.025, 1.65);
        }
        transform.updateMatrix();
        trail.setMatrixAt(i, transform.matrix);
      }
      trail.instanceMatrix.needsUpdate = true;
    },
    dispose() {
      landmark?.mesh.dispose();
      lanterns?.geometry.dispose();
      lanterns?.material.dispose();
      lanterns?.dispose();
      guide?.material.dispose();
      posts?.geometry.dispose();
      posts?.dispose();
      mesh.dispose();
      trail.dispose();
      parent.removeFromParent();
    },
  };
}
