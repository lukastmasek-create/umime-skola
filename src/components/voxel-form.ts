import * as THREE from "three";
import {
  buildAvatarFigure, buildFormModel, FORM_MOTION, FORM_YAW,
  type AvatarForm, type EmitterSpec, type FigureTraits, type FormCell, type FormModel, type FormMotion, type FormRole, type Paint, type PartSpec,
} from "@/lib/voxel-forms";
import type { VoxelPose } from "./voxel-morph";

const MAX_MORPH_CELLS = 1600;
const MAX_PARTICLES = 90;

export type VoxelFormObject = {
  group: THREE.Group;
  /** Kostičky tvaru v souřadnicích rodiče, jak právě stojí (i po otočení tažením). */
  capture: () => VoxelPose;
  animate: (time: number, dt: number) => void;
  dispose: () => void;
};

/** Palette of the character, read from its voxel cells: most common color first, then contrasting ones. */
export function paletteOf(pose: VoxelPose): Record<FormRole, THREE.Color> {
  const buckets = new Map<string, { color: THREE.Color; count: number }>();
  const hsl = { h: 0, s: 0, l: 0 };
  for (const { color } of pose.cells) {
    color.getHSL(hsl);
    const key = `${Math.round(hsl.h * 12) % 12}/${Math.round(hsl.s * 3)}/${Math.round(hsl.l * 4)}`;
    const bucket = buckets.get(key);
    if (bucket) {
      bucket.color.add(color);
      bucket.count++;
    } else buckets.set(key, { color: color.clone(), count: 1 });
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

type PartObject = { spec: PartSpec; holder: THREE.Group; mesh: THREE.InstancedMesh; cells: FormCell[]; colors: THREE.Color[] };
type Particle = { x: number; y: number; z: number; vx: number; vy: number; vz: number; age: number; life: number };
type EmitterObject = { spec: EmitterSpec; mesh: THREE.InstancedMesh; particles: Particle[]; debt: number; nextBurst: number; colors: THREE.Color[] };

const AXES = { x: new THREE.Vector3(1, 0, 0), y: new THREE.Vector3(0, 1, 0), z: new THREE.Vector3(0, 0, 1) };

/**
 * Builds the character's form (vehicle, object or building) in the coordinate system of `parent`,
 * standing where the character stands and colored by the character's own palette. Moving parts
 * (wheels, propellers, flags, a hammer) and particles (exhaust, smoke, sparks, bubbles) play in `animate`.
 */
export function createVoxelForm(form: AvatarForm, character: VoxelPose, parent: THREE.Object3D): VoxelFormObject {
  const palette = paletteOf(character);
  let floor = Infinity;
  for (const cell of character.cells) floor = Math.min(floor, cell.position.y);
  floor -= character.size / 68;
  return createVoxelObject(buildFormModel(form), parent, {
    cs: character.size / 23,
    paint: (c) => (c.startsWith("#") ? new THREE.Color(c) : palette[c as FormRole].clone()),
    position: new THREE.Vector3(character.center.x, floor, character.center.z),
    yaw: FORM_YAW[form.kind],
    motion: FORM_MOTION[form.kind],
    size: character.size,
    name: "Voxel form",
  });
}

/** Postavička z kostek pro avatary bez 3D modelu, vysoká `height`, stojí na y = 0 rodiče. */
export function createVoxelFigure(traits: FigureTraits, parent: THREE.Object3D, height: number): VoxelFormObject {
  const model = buildAvatarFigure(traits);
  let top = 0;
  for (const cell of model.cells) top = Math.max(top, cell.y + .5 + model.cell / 2);
  const cs = height / top;
  return createVoxelObject(model, parent, {
    cs,
    paint: (c) => new THREE.Color(c.startsWith("#") ? c : "#b5c8e3"),
    position: new THREE.Vector3(0, 0, 0),
    yaw: 0,
    motion: "still",
    size: height,
    name: "Voxel figure",
  });
}

type ObjectOptions = { cs: number; paint: (c: Paint) => THREE.Color; position: THREE.Vector3; yaw: number; motion: FormMotion; size: number; name: string };

function createVoxelObject(model: FormModel, parent: THREE.Object3D, options: ObjectOptions): VoxelFormObject {
  const { cs, paint, motion } = options;
  const group = new THREE.Group();
  group.name = options.name;
  group.position.copy(options.position);
  group.rotation.y = options.yaw;
  parent.add(group);

  const geometry = new THREE.BoxGeometry(cs * model.cell, cs * model.cell, cs * model.cell);
  const dot = new THREE.BoxGeometry(cs, cs, cs);
  const solid = new THREE.MeshStandardMaterial({ roughness: .8, metalness: .08 });
  const glow = new THREE.MeshBasicMaterial({ toneMapped: false });
  const toLocal = (x: number, y: number, z: number, out = new THREE.Vector3()) => out.set(x * cs, (y + .5) * cs, z * cs);
  const holder = new THREE.Object3D();

  // Každá část má vlastní skupinu s osou v pivotu, aby se mohla točit nebo kývat.
  const byPart = new Map<string, FormCell[]>();
  for (const cell of model.cells) (byPart.get(cell.p) ?? byPart.set(cell.p, []).get(cell.p)!).push(cell);
  const parts: PartObject[] = [];
  const colorsByCell = new Map<FormCell, THREE.Color>();
  for (const [name, cells] of byPart) {
    const spec: PartSpec = model.parts[name] ?? { pivot: [0, 0, 0] };
    const part = new THREE.Group();
    toLocal(...spec.pivot, part.position);
    group.add(part);
    const mesh = new THREE.InstancedMesh(geometry, spec.glow ? glow : solid, cells.length);
    mesh.castShadow = !spec.glow;
    const colors = cells.map((cell) => paint(cell.c).multiplyScalar(cell.t ?? 1));
    cells.forEach((cell, i) => {
      toLocal(cell.x - spec.pivot[0], cell.y - spec.pivot[1], cell.z - spec.pivot[2], holder.position);
      holder.updateMatrix();
      mesh.setMatrixAt(i, holder.matrix);
      mesh.setColorAt(i, colors[i]);
      colorsByCell.set(cell, colors[i]);
    });
    part.add(mesh);
    parts.push({ spec, holder: part, mesh, cells, colors });
  }

  // Částice: malá zásoba kostiček na zdroj, které se znovu používají.
  const emitters: EmitterObject[] = model.emitters.map((spec) => {
    const count = Math.min(MAX_PARTICLES, Math.ceil((spec.burst ? spec.burst.count * Math.ceil(spec.life / spec.burst.period + 1) : spec.rate * spec.life) * 1.2) + 2);
    const mesh = new THREE.InstancedMesh(dot, spec.glow ? glow : solid, count);
    mesh.frustumCulled = false;
    holder.position.set(0, 0, 0);
    holder.scale.setScalar(0);
    holder.updateMatrix();
    for (let i = 0; i < count; i++) mesh.setMatrixAt(i, holder.matrix);
    group.add(mesh);
    return { spec, mesh, particles: [], debt: 0, nextBurst: 0, colors: spec.colors.map(paint) };
  });

  // Cíl proměny: stejné kostky v souřadnicích rodiče, seřazené odspodu jako při rozpadu postavy.
  const cells = model.cells;
  const order = cells.map((_, i) => i).sort((a, b) => cells[a].y - cells[b].y || Math.atan2(cells[a].z, cells[a].x) - Math.atan2(cells[b].z, cells[b].x));
  const skip = Math.max(1, order.length / MAX_MORPH_CELLS);
  const picked = Array.from({ length: Math.min(MAX_MORPH_CELLS, order.length) }, (_, i) => order[Math.floor(i * skip)]);
  const capture = (): VoxelPose => {
    group.updateMatrix();
    const poseCells = picked.map((i) => ({
      position: toLocal(cells[i].x, cells[i].y, cells[i].z).applyMatrix4(group.matrix),
      color: colorsByCell.get(cells[i])!.clone(),
    }));
    const bounds = new THREE.Box3().setFromPoints(poseCells.map((c) => c.position));
    // Velikost kostek během proměny se řídí velikostí postavy, aby se kostky nezvětšily.
    return { cells: poseCells, center: bounds.getCenter(new THREE.Vector3()), size: options.size };
  };

  const baseY = group.position.y;
  const baseYaw = group.rotation.y;
  const color = new THREE.Color();
  const dim = new THREE.Color("#1d1830");

  function animateParts(t: number) {
    for (const { spec, holder: part, mesh, cells: partCells, colors } of parts) {
      const anim = spec.anim;
      if (!anim) continue;
      if (anim.kind === "spin") part.setRotationFromAxisAngle(AXES[anim.axis], t * anim.speed);
      else if (anim.kind === "swing") part.setRotationFromAxisAngle(AXES[anim.axis], Math.sin(t * anim.speed + (anim.phase ?? 0)) * anim.amp);
      else if (anim.kind === "strike") part.setRotationFromAxisAngle(AXES[anim.axis], -anim.amp * Math.abs(Math.sin(t * anim.speed)) ** .7);
      else if (anim.kind === "float") part.position.y = (spec.pivot[1] + .5 + Math.sin(t * anim.speed) * anim.amp) * cs;
      else if (anim.kind === "flicker") {
        const k = .75 + .25 * Math.sin(t * anim.speed) * Math.sin(t * anim.speed * 1.7 + 1);
        part.scale.set(.9 + k * .1, k * 1.15, .9 + k * .1);
      } else if (anim.kind === "wave") {
        partCells.forEach((cell, i) => {
          const along = cell.x - spec.pivot[0];
          const sway = Math.sin(t * anim.speed - Math.abs(along) * .9) * anim.amp * Math.min(1, Math.abs(along) / 2);
          const up = anim.axis === "y" ? sway : 0;
          toLocal(along, cell.y - spec.pivot[1] + up, cell.z - spec.pivot[2] + sway - up, holder.position);
          holder.scale.setScalar(1);
          holder.updateMatrix();
          mesh.setMatrixAt(i, holder.matrix);
        });
        mesh.instanceMatrix.needsUpdate = true;
      } else if (anim.kind === "blink") {
        colors.forEach((base, i) => {
          const on = .5 + .5 * Math.sin(t * anim.speed * Math.PI + i * 1.3);
          mesh.setColorAt(i, color.copy(dim).lerp(base, .35 + .65 * on));
        });
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      }
    }
  }

  function animateParticles(dt: number, t: number) {
    for (const emitter of emitters) {
      const { spec, particles } = emitter;
      const spawn = () => {
        if (particles.length >= emitter.mesh.count) return;
        const area = spec.area ?? [0, 0, 0];
        const spread = spec.spread ?? 0;
        particles.push({
          x: spec.at[0] + (Math.random() - .5) * area[0], y: spec.at[1] + (Math.random() - .5) * area[1], z: spec.at[2] + (Math.random() - .5) * area[2],
          vx: spec.dir[0] + (Math.random() - .5) * spread, vy: spec.dir[1] + (Math.random() - .5) * spread, vz: spec.dir[2] + (Math.random() - .5) * spread,
          age: 0, life: spec.life * (.75 + Math.random() * .5),
        });
      };
      if (spec.burst) {
        if (t >= emitter.nextBurst) {
          for (let i = 0; i < spec.burst.count; i++) spawn();
          emitter.nextBurst = (Math.floor(t / spec.burst.period) + 1) * spec.burst.period;
        }
      } else {
        emitter.debt += dt * spec.rate;
        while (emitter.debt >= 1) {
          spawn();
          emitter.debt--;
        }
      }
      for (const p of particles) {
        p.age += dt;
        p.vy -= (spec.gravity ?? 0) * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.z += p.vz * dt;
      }
      for (let i = particles.length - 1; i >= 0; i--) if (particles[i].age >= particles[i].life) particles.splice(i, 1);
      for (let i = 0; i < emitter.mesh.count; i++) {
        const p = particles[i];
        if (p) {
          const k = p.age / p.life;
          const grow = 1 + ((spec.grow ?? 1) - 1) * k;
          const fade = k > .7 ? 1 - (k - .7) / .3 : 1;
          toLocal(p.x, p.y, p.z, holder.position);
          holder.scale.setScalar(spec.size * grow * fade);
          holder.rotation.set(p.age * 2, p.age * 3, 0);
          emitter.mesh.setColorAt(i, emitter.colors[i % emitter.colors.length]);
        } else holder.scale.setScalar(0);
        holder.updateMatrix();
        emitter.mesh.setMatrixAt(i, holder.matrix);
      }
      holder.rotation.set(0, 0, 0);
      emitter.mesh.instanceMatrix.needsUpdate = true;
      if (emitter.mesh.instanceColor) emitter.mesh.instanceColor.needsUpdate = true;
    }
  }

  return {
    group,
    capture,
    animate(time, dt) {
      if (motion === "drive") {
        group.position.y = baseY + Math.abs(Math.sin(time * 9)) * cs * .12;
        group.rotation.z = Math.sin(time * 9) * .006;
      } else if (motion === "hover") {
        group.position.y = baseY + (Math.sin(time * 2) * .5 + .5) * cs * .8;
        group.rotation.z = Math.sin(time * 1.3) * .03;
      } else if (motion === "spin") {
        group.position.y = baseY + (Math.sin(time * 2) * .5 + .5) * cs * .9;
        group.rotation.y = baseYaw + time * .6;
      } else if (motion === "sail") {
        group.position.y = baseY + Math.sin(time * 1.6) * cs * .25;
        group.rotation.x = Math.sin(time * 1.1) * .05;
        group.rotation.z = Math.sin(time * 1.6) * .03;
      }
      animateParts(time);
      animateParticles(Math.min(dt, .05), time);
    },
    dispose() {
      group.removeFromParent();
      for (const part of parts) part.mesh.dispose();
      for (const emitter of emitters) emitter.mesh.dispose();
      geometry.dispose();
      dot.dispose();
      solid.dispose();
      glow.dispose();
    },
  };
}
