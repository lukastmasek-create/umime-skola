import * as THREE from "three";
import { buildFormCells, FORM_MOTION, FORM_YAW, type AvatarForm, type FormRole } from "@/lib/voxel-forms";
import type { VoxelPose } from "./voxel-morph";

const MAX_MORPH_CELLS = 720;

export type VoxelFormObject = {
  group: THREE.Group;
  pose: VoxelPose;
  animate: (time: number) => void;
  dispose: () => void;
};

/** Palette of the character, read from its voxel cells: most common color first, then contrasting ones. */
export function paletteOf(pose: VoxelPose): Record<FormRole, THREE.Color> {
  const buckets = new Map<string, { color: THREE.Color; count: number; hsl: THREE.HSL }>();
  const hsl = { h: 0, s: 0, l: 0 };
  for (const { color } of pose.cells) {
    color.getHSL(hsl);
    const key = `${Math.round(hsl.h * 12) % 12}/${Math.round(hsl.s * 3)}/${Math.round(hsl.l * 4)}`;
    const bucket = buckets.get(key);
    if (bucket) {
      bucket.color.add(color);
      bucket.count++;
    } else buckets.set(key, { color: color.clone(), count: 1, hsl: { ...hsl } });
  }
  const list = [...buckets.values()]
    .map((b) => {
      const color = b.color.multiplyScalar(1 / b.count);
      return { color, count: b.count, hsl: color.getHSL({ h: 0, s: 0, l: 0 }) };
    })
    .sort((a, b) => b.count - a.count);
  const vivid = list.filter((b) => b.hsl.s > .22 && b.hsl.l > .12 && b.hsl.l < .86);
  const main = (vivid[0] ?? list[0])?.color.clone() ?? new THREE.Color("#5a6cff");
  const distance = (a: THREE.Color, b: THREE.Color) => Math.abs(a.r - b.r) + Math.abs(a.g - b.g) + Math.abs(a.b - b.b);
  const second = (vivid.find((b) => distance(b.color, main) > .35) ?? list.find((b) => distance(b.color, main) > .35))?.color.clone()
    ?? main.clone().multiplyScalar(.6);
  const accent = [...vivid].sort((a, b) => b.hsl.s - a.hsl.s).find((b) => distance(b.color, main) > .3 && distance(b.color, second) > .3)?.color.clone()
    ?? new THREE.Color("#ffd24d");
  const byLight = [...list].sort((a, b) => b.hsl.l - a.hsl.l);
  const light = (byLight[0]?.color.clone() ?? new THREE.Color("#ffffff")).lerp(new THREE.Color("#ffffff"), .35);
  const dark = (byLight[byLight.length - 1]?.color.clone() ?? new THREE.Color("#1d1830")).lerp(new THREE.Color("#1d1830"), .5);
  return { main, second, accent, light, dark };
}

/**
 * Builds the character's form (vehicle, object or building) in the coordinate system of `parent`,
 * standing where the character stands and colored by the character's own palette.
 */
export function createVoxelForm(form: AvatarForm, character: VoxelPose, parent: THREE.Object3D): VoxelFormObject {
  const cellSize = character.size / 23;
  const palette = paletteOf(character);
  const cells = buildFormCells(form);
  let floor = Infinity;
  for (const cell of character.cells) floor = Math.min(floor, cell.position.y);
  floor -= cellSize / 2;

  const group = new THREE.Group();
  group.name = "Voxel form";
  group.position.set(character.center.x, floor, character.center.z);
  group.rotation.y = FORM_YAW[form.kind];
  parent.add(group);

  const geometry = new THREE.BoxGeometry(cellSize, cellSize, cellSize);
  const material = new THREE.MeshStandardMaterial({ roughness: .8, metalness: .08 });
  const mesh = new THREE.InstancedMesh(geometry, material, cells.length);
  mesh.castShadow = true;
  const holder = new THREE.Object3D();
  const colors = cells.map((cell) => (cell.c.startsWith("#") ? new THREE.Color(cell.c) : palette[cell.c as FormRole]));
  cells.forEach((cell, i) => {
    holder.position.set(cell.x * cellSize, (cell.y + .5) * cellSize, cell.z * cellSize);
    holder.updateMatrix();
    mesh.setMatrixAt(i, holder.matrix);
    mesh.setColorAt(i, colors[i]);
  });
  group.add(mesh);

  // Cíl proměny: stejné kostky v souřadnicích rodiče, seřazené odspodu jako při rozpadu postavy.
  group.updateMatrix();
  const order = cells.map((cell, i) => i).sort((a, b) => cells[a].y - cells[b].y || Math.atan2(cells[a].z, cells[a].x) - Math.atan2(cells[b].z, cells[b].x));
  const skip = Math.max(1, order.length / MAX_MORPH_CELLS);
  const picked = Array.from({ length: Math.min(MAX_MORPH_CELLS, order.length) }, (_, i) => order[Math.floor(i * skip)]);
  const poseCells = picked.map((i) => ({
    position: new THREE.Vector3(cells[i].x * cellSize, (cells[i].y + .5) * cellSize, cells[i].z * cellSize).applyMatrix4(group.matrix),
    color: colors[i].clone(),
  }));
  const bounds = new THREE.Box3().setFromPoints(poseCells.map((c) => c.position));
  // Velikost kostek během proměny se řídí velikostí postavy, aby se kostky nezvětšily.
  const pose: VoxelPose = { cells: poseCells, center: bounds.getCenter(new THREE.Vector3()), size: character.size };

  const baseY = group.position.y;
  const baseYaw = group.rotation.y;
  const motion = FORM_MOTION[form.kind];
  return {
    group,
    pose,
    animate(time) {
      if (motion === "drive") {
        group.position.y = baseY + Math.abs(Math.sin(time * 9)) * cellSize * .12;
        group.rotation.z = Math.sin(time * 9) * .006;
      } else if (motion === "hover") {
        group.position.y = baseY + (Math.sin(time * 2) * .5 + .5) * cellSize * .8;
        group.rotation.z = Math.sin(time * 1.3) * .03;
      } else if (motion === "spin") {
        group.position.y = baseY + (Math.sin(time * 2) * .5 + .5) * cellSize * .9;
        group.rotation.y = baseYaw + time * .6;
      }
    },
    dispose() {
      group.removeFromParent();
      geometry.dispose();
      material.dispose();
      mesh.dispose();
    },
  };
}
