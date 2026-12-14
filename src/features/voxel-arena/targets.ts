import { modelPart } from "./model-parts";
import * as THREE from "three";
import { ANSWER_INDEXES, type AnswerIndex, type Mode } from "./game";
import type { Flight, Impact } from "./flight";

const COLORS = [0xff8272, 0xffd24d, 0x66b8ff];
const SIZE = { archery: { width: 2.32, height: 2.28 }, dodge: { width: 3.35, height: 1.58 } };

export type TargetLabel = { x: number; y: number; height: number; width: number };
export type TargetLabels = Partial<Record<AnswerIndex, TargetLabel>>;

export function createTargets(
  world: THREE.Scene,
  camera: THREE.PerspectiveCamera,
  box: THREE.BoxGeometry,
  mode: Mode,
) {
  const { width, height } = SIZE[mode];
  const materials: THREE.Material[] = [];
  const keep = <T extends THREE.Material>(material: T) => {
    materials.push(material);
    return material;
  };
  const navy = keep(new THREE.MeshStandardMaterial({ color: 0x24203d, roughness: 0.76 }));
  const cream = keep(new THREE.MeshStandardMaterial({ color: 0xffe6b4, roughness: 0.72 }));
  const gear = keep(new THREE.MeshStandardMaterial({ color: 0x524663, roughness: 0.62, metalness: 0.14 }));

  const batches: THREE.InstancedMesh[] = [];
  const exhaust = keep(new THREE.MeshBasicMaterial({ toneMapped: false }));
  const duct = mode === "dodge" ? modelPart("duct") : null;
  const turbine = mode === "dodge" ? modelPart("turbine") : null;
  const rigs = ANSWER_INDEXES.map((answer) => {
    const color = COLORS[answer];
    const paint = keep(new THREE.MeshStandardMaterial({ color, roughness: 0.75 }));
    const glow = keep(new THREE.MeshBasicMaterial({ color, toneMapped: false }));
    const group = new THREE.Group();
    const rotors: THREE.Mesh[] = [];
    group.rotation.order = "YXZ";
    group.visible = false;
    world.add(group);

    const finishes = new Map<THREE.Material, THREE.Matrix4[]>();
    const part = (material: THREE.Material, x: number, y: number, z: number, w: number, h: number, d: number) => {
      const transforms = finishes.get(material) ?? [];
      transforms.push(new THREE.Matrix4().makeScale(w, h, d).setPosition(x, y, z));
      finishes.set(material, transforms);
    };

    // Stack boxes in steps to give the face silhouette and the rear housing their own depth.
    part(navy, 0, 0, -0.02, width + 0.15, height * 0.75, 0.68);
    part(navy, 0, 0, -0.02, width * 0.79, height + 0.13, 0.68);
    part(gear, 0, 0, -0.36, width * 0.69, height * 0.66, 0.36);
    part(paint, 0, 0, 0.34, width, height * 0.73, 0.16);
    part(paint, 0, 0, 0.34, width * 0.79, height, 0.16);
    part(navy, 0, 0, 0.43, width - 0.27, height * 0.60, 0.09);
    part(navy, 0, 0, 0.43, width * 0.66, height * 0.82, 0.09);

    if (mode === "archery") {
      part(cream, 0, 0, 0.49, 1.20, 1.04, 0.06);
      part(cream, 0, 0, 0.49, 1.04, 1.20, 0.06);
      part(paint, 0, 0, 0.54, 0.83, 0.83, 0.07);
      part(navy, 0, 0, 0.59, 0.47, 0.47, 0.05);
      part(glow, 0, 0, 0.63, 0.22, 0.22, 0.05);
      // Enamel corner studs and stepped feather vanes use existing finish batches.
      for (const side of [-1, 1]) {
        for (const sign of [-1, 1]) {
          part(cream, side * 0.82, sign * 0.76, 0.46, 0.13, 0.13, 0.08);
          part(glow, side * 0.73, sign * 0.63, 0.49, 0.09, 0.09, 0.08);
        }
        for (let i = 0; i < 3; i++) {
          const x = side * (1.23 + i * 0.15);
          part(navy, x, 0.3 + i * 0.16, -0.12, 0.21, 0.62 - i * 0.12, 0.26);
          part(i === 1 ? cream : paint, x, 0.34 + i * 0.16, 0.04, 0.16, 0.47 - i * 0.12, 0.09);
        }
      }
    } else {
      // A stepped lens and swept stabilizers leave the answer label clear above the hull.
      part(gear, 0, 0, 0.50, 0.98, 0.68, 0.12);
      part(paint, 0, 0, 0.57, 0.73, 0.73, 0.10);
      part(navy, 0, 0, 0.64, 0.52, 0.52, 0.08);
      part(glow, 0, 0, 0.70, 0.34, 0.34, 0.09);
      part(cream, -0.07, 0.08, 0.76, 0.12, 0.12, 0.04);
      // Short stepped enamel fins keep the body readable without extra materials.
      for (const sign of [-1, 1]) {
        part(gear, 0, sign * 0.62, 0.09, 1.03, 0.14, 0.58);
        part(paint, 0, sign * 0.70, 0.04, 0.71, 0.13, 0.49);
        part(glow, 0, sign * 0.72, 0.31, 0.32, 0.07, 0.11);
      }
      for (const side of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
          part(glow, side * (0.72 + i * 0.19), 0, 0.52, 0.10, 0.39 - i * 0.08, 0.08);
          const x = side * (1.76 + i * 0.25);
          part(gear, x, 0.12 + i * 0.12, -0.24 - i * 0.18, 0.28, 0.24, 1.04 - i * 0.16);
          part(paint, x, 0.26 + i * 0.12, -0.24 - i * 0.18, 0.27, 0.08, 1.02 - i * 0.16);
        }
        if (duct && turbine) {
          const shell = new THREE.Mesh(duct, paint);
          shell.position.set(side * 2.34, 0.34, -0.46);
          shell.scale.set(0.94, 0.94, 3.8);
          const rotor = new THREE.Mesh(turbine, glow);
          rotor.position.set(side * 2.34, 0.34, 0.11);
          rotors.push(rotor);
          group.add(shell, rotor);
          // Brace the ring without painting over the turbine's open center.
          part(navy, side * 2.34, 0.34, -0.82, 0.75, 0.75, 0.15);
          for (const sign of [-1, 1]) {
            part(gear, side * 2.34, 0.34 + sign * 0.44, -0.47, 0.29, 0.19, 0.57);
            part(cream, side * 2.34, 0.34 + sign * 0.48, -0.11, 0.15, 0.09, 0.11);
          }
          part(cream, side * 2.34, 0.34, -0.27, 0.15, 0.15, 1.03);
        }
        part(glow, side * 2.34, 0.47, -1.19, 0.26, 0.3, 0.19);
      }
    }

    for (const sign of [-1, 1]) {
      part(gear, sign * (width * 0.46), -0.26, -0.22, 0.41, 0.45, 0.89);
      part(paint, sign * (width * 0.47), -0.25, 0.22, 0.30, 0.30, 0.25);
      part(cream, sign * (width * 0.47), -0.25, 0.37, 0.14, 0.12, 0.10);
      part(glow, sign * (width * 0.33), height * 0.40, 0.46, 0.16, 0.088, 0.06);
    }

    // All parts are rigid in local space. Submit one batch per finish.
    for (const [material, transforms] of finishes) {
      const batch = new THREE.InstancedMesh(box, material, transforms.length);
      transforms.forEach((transform, i) => batch.setMatrixAt(i, transform));
      batches.push(batch);
      group.add(batch);
    }

    const trail = new THREE.InstancedMesh(box, exhaust, 10);
    trail.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    trail.frustumCulled = false;
    for (let i = 0; i < trail.count; i++) trail.setColorAt(i, i % 3 ? glow.color : cream.color);
    group.add(trail);
    batches.push(trail);
    return { group, trail, rotors };
  });

  const sparks = new THREE.InstancedMesh(box, keep(new THREE.MeshBasicMaterial({ toneMapped: false })), 26);
  sparks.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  sparks.frustumCulled = false;
  sparks.count = 0;
  world.add(sparks);
  const ring = mode === "archery" ? new THREE.InstancedMesh(box, exhaust, 16) : null;
  if (ring) {
    ring.visible = false;
    ring.frustumCulled = false;
    ring.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    world.add(ring);
    batches.push(ring);
  }
  const chip = new THREE.Object3D();
  const color = new THREE.Color();
  const destination = new THREE.Vector3();
  const front = new THREE.Vector3();
  const upper = new THREE.Vector3();
  const edge = new THREE.Vector3();
  const streak = new THREE.Object3D();

  const position = (flight: Flight, out: THREE.Vector3) => {
    if (flight.kind === "dodge") return out.set(flight.x, flight.y, flight.z);
    out.set(flight.x / 50 - 1, 1 - flight.y / 50, 0.6).unproject(camera).sub(camera.position);
    return out.multiplyScalar((flight.z - camera.position.z) / out.z).add(camera.position);
  };

  const drawRig = (flight: Flight, time: number, still: boolean, viewport: { width: number; height: number }): TargetLabel => {
    const { group, trail, rotors } = rigs[flight.answer];
    for (const rotor of rotors) rotor.rotation.z = still ? 0 : Math.sign(rotor.position.x) * time * 4;
    group.visible = true;
    position(flight, group.position);
    const dodge = flight.kind === "dodge";
    // Keep the wingspans distinct on portrait screens while the target paths keep their full travel.
    const scale = dodge ? 0.55 : Math.min(1.1, Math.max(0.78, camera.aspect * 0.78));
    group.scale.set(scale, dodge ? flight.heightScale : scale, scale);
    group.rotation.set(dodge ? 0 : -0.11, flight.yaw, flight.bank);
    group.updateMatrixWorld();

    trail.visible = !still;
    if (!still) {
      for (let i = 0; i < trail.count; i++) {
        const phase = (time * (dodge ? 3.8 : 2.2) + i * 0.19) % 1;
        const side = i % 2 ? 1 : -1;
        const separation = (dodge ? 2.34 : width * 0.45) + phase * 0.16;
        streak.position.set(side * separation, (dodge ? 0.47 : -0.26) + Math.sin(time * 10 + i) * phase * 0.22,
          dodge ? -1.29 - phase * 6.1 : -0.73 - phase * 2.7);
        const size = (1 - phase * 0.82) * (dodge ? 0.17 : 0.12);
        streak.scale.set(size, size, size * (dodge ? 5 : 2.2));
        streak.updateMatrix();
        trail.setMatrixAt(i, streak.matrix);
      }
      trail.instanceMatrix.needsUpdate = true;
    }

    front.set(0, 0, 0.52);
    upper.set(0, height / 2, 0.52);
    edge.set(width / 2, 0, 0.52);
    group.localToWorld(front).project(camera);
    group.localToWorld(upper).project(camera);
    group.localToWorld(edge).project(camera);
    return {
      x: (front.x + 1) * 50,
      y: (1 - front.y) * 50,
      height: Math.max(32, Math.abs(upper.y - front.y) * viewport.height),
      width: Math.max(44, Math.abs(edge.x - front.x) * viewport.width),
    };
  };

  return {
    position,
    draw(flights: readonly Flight[], impact: Impact | null, time: number, still: boolean, viewport: { width: number; height: number }) {
      for (const { group } of rigs) group.visible = false;

      sparks.count = 0;
      if (ring) ring.visible = false;
      if (impact && !still) {
        const { age, kind, flight } = impact;
        if (kind === "pass") {
          drawRig(flight, time, false, viewport);
        } else if (age < 0.45) {
          position(flight, destination);
          if (ring && age < 0.29) {
            ring.visible = true;
            const fade = 1 - age / 0.29;
            const radius = 0.52 + (impact.golden ? 2.45 : 1.65) * (1 - fade * fade);
            for (let i = 0; i < ring.count; i++) {
              const angle = i * Math.PI * 2 / ring.count + (impact.golden ? age * 3 : 0);
              chip.position.set(destination.x + Math.cos(angle) * radius,
                destination.y + Math.sin(angle) * radius, destination.z + 0.64);
              chip.rotation.set(0, 0, angle);
              chip.scale.set(impact.golden && i % 2 ? 0.84 * fade : 0.13 * fade, 0.32 * radius, 0.08);
              chip.updateMatrix();
              ring.setMatrixAt(i, chip.matrix);
              ring.setColorAt(i, color.setHex(i % 2 ? 0xffefb5 : impact.golden ? 0xffba24 : kind === "correct" ? 0x81ffc4 : 0xff9383));
            }
            ring.instanceMatrix.needsUpdate = true;
            if (ring.instanceColor) ring.instanceColor.needsUpdate = true;
          }
          sparks.count = 26;
          for (let i = 0; i < sparks.count; i += 1) {
            const angle = i * 2.39996;
            const speed = 3.4 + (i % 7) * 0.55;
            const radius = 0.27 + age * speed;
            chip.position.set(
              destination.x + Math.cos(angle) * radius,
              destination.y + Math.sin(angle) * radius - age * age * 2.6,
              destination.z + (i % 5 - 2) * (0.18 + age),
            );
            chip.rotation.set(i + age * 9, age * 13 - i, i * 0.4);
            chip.scale.setScalar((0.105 + (i % 4) * 0.038) * (1 - age / 0.45));
            chip.updateMatrix();
            sparks.setMatrixAt(i, chip.matrix);
            sparks.setColorAt(i, color.setHex(i % 4 === 0 ? 0xffefb5 : impact.golden ? 0xffba24 : kind === "correct" ? 0x81ffc4 : 0xff9383));
          }
          sparks.instanceMatrix.needsUpdate = true;
          if (sparks.instanceColor) sparks.instanceColor.needsUpdate = true;
        }
      }

      const labels: TargetLabels = {};
      for (const flight of flights) labels[flight.answer] = drawRig(flight, time, still, viewport);
      return labels;
    },
    dispose() {
      duct?.dispose();
      turbine?.dispose();
      sparks.dispose();
      batches.forEach((batch) => batch.dispose());
      materials.forEach((material) => material.dispose());
    },
  };
}
