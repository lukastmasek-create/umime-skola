import * as THREE from "three";
import { disposeObject } from "@/lib/three-viewer";
import { modelPart } from "./model-parts";
import type { Frame } from "./scene";
import type { Flight } from "./flight";

const gold = 0xffba42, maple = 0xb65629, leather = 0x502536, ink = 0x27203d;
const ivory = 0xffefb4, mint = 0x55ffdc, teal = 0x118489;
const forward = new THREE.Vector3(0, 0, -1);
const up = new THREE.Vector3(0, 1, 0);
const smooth = (t: number) => THREE.MathUtils.smoothstep(t, 0, 1);

// Local -Z follows the shot. Keep both hands, limb ends and string in one space.
export function createArcher(world: THREE.Scene, position: (flight: Flight, out: THREE.Vector3) => THREE.Vector3) {
  const root = new THREE.Group();
  const rig = new THREE.Group();
  root.add(rig);
  world.add(root);
  const wood = new THREE.MeshStandardMaterial({ roughness: 0.76, flatShading: true });
  const shine = new THREE.MeshBasicMaterial();
  const cube = new THREE.BoxGeometry();
  const stamp = new THREE.Object3D();
  const color = new THREE.Color();
  function batch(parent: THREE.Group, size: number, material: THREE.Material = wood, geometry: THREE.BufferGeometry = cube) {
    const mesh = new THREE.InstancedMesh(geometry, material, size);
    mesh.count = 0;
    mesh.frustumCulled = false;
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    parent.add(mesh);
    return mesh;
  }
  const limbs = batch(rig, 20, wood, modelPart("limb"));
  const body = batch(rig, 64);
  const light = batch(rig, 32, shine);
  const bolt = batch(root, 16);
  const wake = batch(root, 24, shine);
  const batches = [body, limbs, light, bolt, wake];
  function put(mesh: THREE.InstancedMesh, paint: number, w: number, h: number, d: number) {
    stamp.scale.set(w, h, d);
    stamp.updateMatrix();
    mesh.setMatrixAt(mesh.count, stamp.matrix);
    mesh.setColorAt(mesh.count++, color.setHex(paint));
  }
  function block(x: number, y: number, z: number, w: number, h: number, d: number, paint: number, mesh = body) {
    stamp.position.set(x, y, z);
    stamp.quaternion.identity();
    put(mesh, paint, w, h, d);
  }
  const axis = new THREE.Vector3();
  function link(a: THREE.Vector3, b: THREE.Vector3, width: number, depth: number, paint: number, mesh = body) {
    stamp.position.lerpVectors(a, b, 0.5);
    axis.subVectors(b, a);
    const length = axis.length();
    stamp.quaternion.setFromUnitVectors(up, axis.normalize());
    put(mesh, paint, width, length + 0.012, depth);
  }
  const metal = new THREE.MeshStandardMaterial({ color: gold, metalness: 0.32, roughness: 0.45, flatShading: true });
  const cuff = new THREE.Mesh(modelPart("bracer"), metal);
  const gem = new THREE.Mesh(modelPart("jewel"), new THREE.MeshBasicMaterial({ color: mint }));
  const collar = new THREE.Mesh(modelPart("ferrule"), metal);
  const lower = collar.clone();
  rig.add(cuff, gem, collar, lower);

  const aim = new THREE.Vector3(), end = new THREE.Vector3();
  const orientation = new THREE.Quaternion();
  const a = new THREE.Vector3(), b = new THREE.Vector3(), knot = new THREE.Vector3();
  const origin = new THREE.Vector3(), tip = new THREE.Vector3(), previous = new THREE.Vector3();
  const path = (t: number, out: THREE.Vector3) => {
    out.lerpVectors(origin, end, t);
    out.y += 1.8 * t * (1 - t);
    return out;
  };

  const shoulder = new THREE.Vector3();
  let raised = 0;
  function update(frame: Frame, player: THREE.Vector3) {
    for (const mesh of batches) mesh.count = 0;
    const { focus, shot, impact, still } = frame;
    const accent = shot?.golden ? gold : mint;
    gem.material.color.setHex(accent);
    const progress = shot?.progress ?? -1;
    const released = progress >= 0 || !!impact;
    const recovery = impact ? smooth(impact.age / 0.4) : 0;
    const draw = shot && released ? 1 - smooth(progress * 5) : smooth(focus?.tension ?? 0);
    const desired = impact ? 1 - recovery : focus ? 1 : 0;
    raised = still ? desired : THREE.MathUtils.damp(raised, desired, 14, frame.paused ? 0 : frame.delta);
    const lift = Math.max(raised, draw);
    const kick = still || progress < 0 ? 0 : Math.sin(progress * 19) * Math.exp(-progress * 5);
    const walk = frame.form === "walk";
    const breath = still ? 0 : Math.sin(frame.time * 2.8) * 0.028 * (1 - draw);
    rig.position.set(player.x - (walk ? 0.93 : 1.48), player.y + (walk ? 1.29 : 1.83) + breath, 0.38);
    const selected = shot?.target ?? impact?.flight ?? focus?.target;
    if (selected) position(selected, end);
    else end.set(0, 2, -15);
    end.z += 0.6;
    aim.subVectors(end, rig.position).normalize();
    orientation.setFromUnitVectors(forward, aim);
    rig.quaternion.slerp(orientation, still || released ? 1 : 1 - Math.exp(-(frame.paused ? 0 : frame.delta) * 18));
    rig.updateMatrixWorld();

    const reach = 0.46 + 0.23 * lift + 0.25 * draw - kick * 0.1;
    const z = -reach;
    const y = -0.18 + 0.18 * lift;
    const pull = 0.41 + draw * 0.83 + 0.14 * kick;
    knot.set(0, y, z + pull);
    block(-0.09, y, z, 0.17, 0.65, 0.19, leather);
    for (let i = -3; i <= 3; i++) block(-0.09, y + i * 0.08, z, 0.185, 0.038, 0.205, i % 2 ? maple : gold);
    collar.position.set(-0.09, y + 0.32, z);
    lower.position.set(-0.09, y - 0.32, z);
    gem.position.set(-0.09, y + 0.22, z + 0.105);
    for (const side of [-1, 1]) {
      a.set(-0.09, y + side * 0.32, z);
      for (let i = 1; i <= 10; i++) {
        const t = i / 10;
        const height = t * (1.02 - 0.16 * draw);
        b.set(-0.09 - side * height * 0.32, y + side * (0.32 + height),
          z + t * t * (0.57 + 0.28 * draw) - Math.max(0, t - 0.8) * 1.12);
        link(a, b, 0.185 - t * 0.085, 0.19 - t * 0.08, i % 4 === 1 || i === 10 ? gold : maple, limbs);
        block(b.x, b.y, b.z + 0.074, 0.082, 0.1, 0.065, i % 3 ? teal : mint, i % 3 ? body : light);
        a.copy(b);
      }
      link(a, knot, 0.024, 0.024, ivory, light);
      block(a.x, a.y, a.z, 0.14, 0.14, 0.14, mint, light);
    }

    // Sleeves, articulated elbows, gauntlets and wrapping fingers.
    shoulder.copy(player);
    shoulder.x -= walk ? 0.36 : 0.87;
    shoulder.y += walk ? 1.17 : 1.56;
    rig.worldToLocal(shoulder);
    a.copy(shoulder);
    b.set(0.36, y - 0.41, z + 0.26);
    link(a, b, 0.29, 0.29, ink);
    link(b, a.set(-0.09, y - 0.15, z), 0.24, 0.24, teal);
    block(-0.09, y - 0.14, z, 0.28, 0.23, 0.29, leather);
    const open = released ? 1 - recovery : 0;
    const handZ = released ? THREE.MathUtils.lerp(knot.z, 0.49, open) : knot.z;
    const handX = 0.12 + open * 0.26;
    a.copy(shoulder).addScalar(0.13);
    b.set(0.68, y - 0.2 + draw * 0.18, handZ + 0.21);
    link(a, b, 0.29, 0.29, ink);
    link(b, a.set(handX, y, handZ), 0.25, 0.25, teal);
    cuff.position.lerpVectors(a, b, 0.52);
    cuff.rotation.y = Math.PI / 2 - 0.35;
    block(handX, y, handZ, 0.23, 0.28, 0.22, leather);
    for (let i = -1; i <= 1; i++) {
      block(-0.19, y - 0.15 + i * 0.076, z + 0.12, 0.17, 0.063, 0.09, maple);
      block(handX - 0.11, y + i * (0.088 + open * 0.055), handZ + 0.06, 0.15, 0.069, 0.11, maple);
    }

    bolt.visible = !impact;
    if (!released) {
      bolt.position.copy(knot).applyMatrix4(rig.matrixWorld);
      bolt.quaternion.copy(rig.quaternion);
    } else if (shot) {
      // The release point is independent of the rebounding string.
      origin.set(0, 0, 0.30).applyMatrix4(rig.matrixWorld);
      origin.addScaledVector(aim, 1.65);
      path(progress, bolt.position);
      path(progress + 0.001, tip);
      bolt.quaternion.setFromUnitVectors(forward, axis.subVectors(tip, bolt.position).normalize());
      previous.copy(bolt.position);
      bolt.position.addScaledVector(axis, -1.65);
      if (!still) for (let i = 1; i <= 12; i++) {
        const t = Math.max(0, progress - i * 0.018);
        path(t, tip);
        const size = 0.075 * (1 - i / 13);
        link(previous, tip, size, size, i < 5 ? ivory : accent, wake);
        previous.copy(tip);
        if (!t) break;
      }
    }
    block(0, 0, -0.74, 0.065, 0.065, 1.48, ivory, bolt);
    for (let i = 0; i < 3; i++) {
      const w = 0.2 - i * 0.06;
      block(0, 0, -1.48 - i * 0.075, w, w, 0.085, i ? gold : ink, bolt);
      block(0, 0, -0.09 - i * 0.085, w + 0.06, 0.04, 0.09, i ? teal : gold, bolt);
      block(0, 0, -0.09 - i * 0.085, 0.04, w + 0.06, 0.09, i ? teal : gold, bolt);
    }
    if (!still && shot && progress >= 0 && progress < 0.55) {
      const t = progress / 0.55;
      for (let i = 0; i < 12; i++) {
        const r = 0.14 + t * 0.71;
        const w = 0.085 * (1 - t);
        block(Math.cos(i * 0.524) * r, Math.sin(i * 0.524) * r, -0.9 - t, w, w, w * 3, i % 2 ? ivory : accent, light);
      }
    }
    for (const mesh of batches) {
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
  }
  return { update, dispose() { root.removeFromParent(); disposeObject(root); } };
}
