import * as THREE from "three";

type Cell = { position: THREE.Vector3; color: THREE.Color };
export type VoxelPose = { cells: Cell[]; center: THREE.Vector3; size: number };
export type VoxelMorph = { update: (delta: number) => boolean; finish: () => void; mesh: THREE.InstancedMesh };

const MAX_CELLS = 1600;
// Jemnost mřížky: postava se rozpadne na kostičky o velikosti 1/GRID své výšky.
export const GRID = 34;
const DURATION = 1.16;

function colorOf(material: THREE.Material) {
  const paint = material as THREE.MeshStandardMaterial;
  return paint.color?.clone() ?? new THREE.Color("#b5c8e3");
}

function texturePixels(map: THREE.Texture) {
  const source = map.image as CanvasImageSource & { width?: number; height?: number };
  if (!source?.width || !source.height) return null;
  try {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 64;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) return null;
    context.drawImage(source, 0, 0, 64, 64);
    return context.getImageData(0, 0, 64, 64).data;
  } catch {
    return null;
  }
}

/** Sample colored surface cells in the parent coordinate system. */
export function captureVoxelPose(model: THREE.Object3D, parent: THREE.Object3D): VoxelPose | null {
  parent.updateWorldMatrix(true, true);
  const inverse = parent.matrixWorld.clone().invert();
  const bounds = new THREE.Box3();
  const parts: { mesh: THREE.Mesh; matrix: THREE.Matrix4 }[] = [];
  model.traverseVisible((part) => {
    const mesh = part as THREE.Mesh;
    if (!mesh.isMesh || mesh.getWorldScale(new THREE.Vector3()).lengthSq() < 1e-5) return;
    if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
    if (!mesh.geometry.boundingBox) return;
    const matrix = inverse.clone().multiply(mesh.matrixWorld);
    bounds.union(mesh.geometry.boundingBox.clone().applyMatrix4(matrix));
    parts.push({ mesh, matrix });
  });
  const dimensions = bounds.getSize(new THREE.Vector3());
  const size = Math.max(dimensions.x, dimensions.y, dimensions.z);
  if (!parts.length || !(size > 0)) return null;

  const cellSize = size / GRID;
  const pixels = new Map<THREE.Texture, Uint8ClampedArray | null>();
  const occupied = new Map<string, Cell>();
  const local = new THREE.Vector3(), point = new THREE.Vector3(), uv = new THREE.Vector2();
  for (const { mesh, matrix } of parts) {
    const geom = mesh.geometry;
    const positions = geom.getAttribute("position");
    const uvAttribute = geom.getAttribute("uv");
    if (!positions) continue;
    const indices = geom.index;
    const count = indices ? indices.count : positions.count;
    const materials = [mesh.material].flat();
    const groups = geom.groups.length ? geom.groups : [{ start: 0, count, materialIndex: 0 }];
    for (const group of groups) {
      const material = materials[group.materialIndex ?? 0];
      if (!material || material.opacity < .1) continue;
      const paint = colorOf(material);
      const texture = (material as THREE.MeshStandardMaterial).map;
      if (texture && !pixels.has(texture)) pixels.set(texture, texturePixels(texture));
      const textureData = texture && pixels.get(texture);
      const stride = Math.max(3, Math.floor(group.count / 9000) * 3);
      for (let i = group.start; i + 2 < group.start + group.count; i += stride) {
        const a = indices ? indices.getX(i) : i;
        const b = indices ? indices.getX(i + 1) : i + 1;
        const c = indices ? indices.getX(i + 2) : i + 2;
        point.fromBufferAttribute(positions, a)
          .add(local.fromBufferAttribute(positions, b))
          .add(local.fromBufferAttribute(positions, c))
          .multiplyScalar(1 / 3)
          .applyMatrix4(matrix);
        const x = Math.round(point.x / cellSize);
        const y = Math.round(point.y / cellSize);
        const z = Math.round(point.z / cellSize);
        const key = `${x}/${y}/${z}`;
        if (occupied.has(key)) continue;
        const color = paint.clone();
        if (texture && textureData && uvAttribute) {
          uv.set(uvAttribute.getX(a), uvAttribute.getY(a));
          texture.transformUv(uv);
          const u = Math.min(63, Math.max(0, Math.floor(uv.x * 64)));
          const v = Math.min(63, Math.max(0, Math.floor(uv.y * 64)));
          const start = (v * 64 + u) * 4;
          color.multiply(new THREE.Color().setRGB(
            textureData[start] / 255, textureData[start + 1] / 255, textureData[start + 2] / 255, THREE.SRGBColorSpace,
          ));
        }
        occupied.set(key, { position: new THREE.Vector3(x, y, z).multiplyScalar(cellSize), color });
      }
    }
  }

  const center = bounds.getCenter(new THREE.Vector3());
  const rank = (v: THREE.Vector3) => v.y * 3 / cellSize + Math.atan2(v.z - center.z, v.x - center.x);
  const ordered = [...occupied.values()].sort((a, b) => rank(a.position) - rank(b.position));
  if (!ordered.length) return null;
  const skip = Math.max(1, ordered.length / MAX_CELLS);
  const cells = Array.from({ length: Math.min(MAX_CELLS, ordered.length) }, (_, i) => ordered[Math.floor(i * skip)]);
  return { cells, center, size };
}

export function startVoxelMorph(parent: THREE.Object3D, model: THREE.Object3D, next: VoxelPose, previous?: VoxelPose | null): VoxelMorph {
  const geometry = new THREE.BoxGeometry(1, 1, 1);
  const material = new THREE.MeshStandardMaterial({ roughness: .8, metalness: .08 });
  const amount = Math.max(next.cells.length, previous?.cells.length ?? 0);
  const mesh = new THREE.InstancedMesh(geometry, material, amount);
  mesh.name = "Voxel transition";
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled = false;
  parent.add(mesh);

  const cube = new THREE.Object3D();
  const color = new THREE.Color();
  const highlight = new THREE.Color("#f5dbae");
  const span = next.size;
  const fragments = Array.from({ length: amount }, (_, i) => {
    const target = next.cells[Math.floor(i * next.cells.length / amount)];
    const original = previous?.cells[Math.floor(i * previous.cells.length / amount)];
    const angle = i * 2.399963;
    const phase = ((i * 197 + 31) % 103) / 103;
    const radius = span * (.19 + phase * .26);
    const start = original?.position ?? next.center.clone().add(new THREE.Vector3(
      Math.cos(angle) * radius, (phase - .3) * span * .86, Math.sin(angle) * radius,
    ));
    const twist = next.center.clone().add(new THREE.Vector3(
      Math.cos(angle + 1.5) * radius * .60, (phase - .45) * span * .72, Math.sin(angle + 1.5) * radius * .60,
    ));
    return { target, original, start, twist, phase, angle };
  });

  let elapsed = 0;
  let active = true;
  const clamp = (x: number) => Math.min(1, Math.max(0, x));
  const ease = (x: number) => x * x * (3 - 2 * x);
  function paint(progress: number) {
    model.visible = progress >= .86;
    fragments.forEach(({ target, original, start, twist, phase, angle }, i) => {
      const p = clamp((progress - phase * .18) / .77);
      const split = original ? .40 : .13;
      const gather = ease(clamp(p / split));
      const settle = ease(clamp((p - split) / (1 - split)));
      cube.position.copy(start).lerp(twist, gather).lerp(target.position, settle);
      cube.position.y += Math.sin(Math.PI * settle) * span * (.04 + phase * .16);
      const turn = Math.sin(p * Math.PI) * angle;
      cube.rotation.set(turn * .34, turn * .76, turn * .21);
      const resolve = 1 - ease(clamp((progress - .82) / .18));
      const appear = original ? 1 : .24 + ease(clamp(progress * 5 + phase * .28)) * .76;
      const scale = span / GRID * (.54 + phase * .38) * appear * resolve;
      cube.scale.setScalar(Math.max(scale, .00001));
      cube.updateMatrix();
      mesh.setMatrixAt(i, cube.matrix);
      color.copy(original?.color ?? target.color).lerp(target.color, ease(p));
      color.lerp(highlight, Math.sin(Math.PI * p) * .22);
      mesh.setColorAt(i, color);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }

  function finish() {
    if (!active) return;
    active = false;
    model.visible = true;
    mesh.removeFromParent();
    mesh.dispose();
    geometry.dispose();
    material.dispose();
  }

  paint(0);
  return {
    mesh,
    finish,
    update(delta) {
      elapsed += delta;
      if (elapsed >= DURATION) finish();
      else paint(elapsed / DURATION);
      return active;
    },
  };
}
