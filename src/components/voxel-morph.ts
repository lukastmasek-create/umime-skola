import * as THREE from "three";
import type { VoxelMorphStyle } from "@/lib/avatar-transition";
import {cinematicPhaseAt,type CinematicPhase} from "@/lib/character-cinematic";

export type { VoxelMorphStyle } from "@/lib/avatar-transition";

type Cell = { position: THREE.Vector3; color: THREE.Color; scale?: number; tumble?: number };
export type VoxelPose = { cells: Cell[]; center: THREE.Vector3; size: number };
export type VoxelMorph = {
  update: (delta: number) => boolean;
  finish: () => void;
  capture: () => VoxelPose | null;
  mesh: THREE.InstancedMesh;
};
/** Renderer, scéna a kamera, ve kterých se proměna kreslí (pro předkompilaci shaderů). */
export type MorphStage = { renderer: THREE.WebGLRenderer; scene: THREE.Scene; camera: THREE.Camera };
export type VoxelMorphOptions = {
  style?: VoxelMorphStyle;
  /** Duration in seconds. Interactive races match the visual to their transformation penalty. */
  duration?: number;
  /** Optional authored energy tint, independent of the selected trajectory. */
  energyColor?: string;
  /** Optional notification driven by the renderer clock rather than a second timer. */
  onPhase?: (phase:CinematicPhase|"idle")=>void;
  /** Owned model surfaces can dissolve into and out of the cubes. */
  dissolve?: { source?: THREE.Object3D | null };
  castShadow?: boolean;
  /**
   * Když je zadané, proměna ve svém druhém snímku (během rozletu) předkompiluje shadery nového modelu
   * ve stavu, v jakém se objeví, takže dopad nového tvaru necukne. Bez něj se nic nekompiluje.
   */
  stage?: MorphStage | null;
};

const MAX_CELLS = 1600;
// Jemnost mřížky: postava se rozpadne na kostičky o velikosti 1/GRID své výšky.
export const GRID = 34;
const DURATION = 1.55;
// Nejdelší krok animace za snímek: zaseknutý snímek animaci zpomalí, ale nepřeskočí její kus.
const MAX_STEP = 1 / 20;
const ENERGY = new THREE.Color("#7fe3ff");
const MORPH_ENERGY: Record<VoxelMorphStyle, THREE.Color> = {
  spiral: ENERGY,
  bloom: new THREE.Color("#ffd48e"),
  weave: new THREE.Color("#b1c6ff"),
  cascade: new THREE.Color("#7ff0d6"),
};
const SPARKS = 240;
// Kolik volných sad (kostky + efekty) si jedna scéna drží pro další proměny.
const POOL_KEEP = 6;
// Kdy se objeví nový model (podíl délky proměny) a kdy kostky zmizí úplně.
const REVEAL = .86;
const DISSOLVE_START = .79;
const DISSOLVE_END = .97;
const SCATTER_BLEND = .19;

type SurfaceDissolve = { coverage: number; set: (coverage: number) => void; restore: () => void };
const dissolves = new WeakMap<THREE.Object3D, SurfaceDissolve>();

function dissolveMaterials(model: THREE.Object3D) {
  const materials = new Set<THREE.Material>();
  model.traverse((object) => {
    // The emitters share their materials across models. Only the surface and owned effects can fade.
    if (object instanceof THREE.InstancedMesh) return;
    if (object instanceof THREE.Mesh || object instanceof THREE.Points) {
      for (const material of [object.material].flat()) materials.add(material);
    }
  });
  return materials;
}

function enableDither(material: THREE.Material) {
  if (material.transparent || material.alphaHash || material instanceof THREE.ShaderMaterial) return;
  material.alphaHash = true;
  material.needsUpdate = true;
}

export function prepareVoxelSurface(model: THREE.Object3D) {
  for (const material of dissolveMaterials(model)) enableDither(material);
}

function dissolveSurface(model: THREE.Object3D): SurfaceDissolve {
  const apply: ((coverage: number) => void)[] = [];
  for (const material of dissolveMaterials(model)) {
    if (material instanceof THREE.ShaderMaterial) {
      const uniform = material.uniforms.opacity;
      if (typeof uniform?.value === "number") {
        const opacity = uniform.value;
        apply.push((coverage) => { uniform.value = opacity * coverage; });
      }
      continue;
    }
    enableDither(material);
    const { opacity, alphaTest } = material;
    apply.push((coverage) => {
      material.opacity = opacity * coverage;
      // Keep the original texture cutout while dithering the remaining surface.
      if (alphaTest > 0) material.alphaTest = alphaTest * Math.max(coverage, 1e-4);
    });
  }
  model.traverse((part) => {
    if (part instanceof THREE.PointLight && part.intensity > 0) {
      const intensity = part.intensity;
      apply.push((coverage) => { part.intensity = intensity * coverage; });
    }
    if (part instanceof THREE.InstancedMesh) {
      const visible = part.visible;
      apply.push((coverage) => { part.visible = visible && coverage > .55; });
    }
  });
  const dissolve: SurfaceDissolve = {
    coverage: 1,
    set(coverage) {
      if (coverage === dissolve.coverage) return;
      dissolve.coverage = coverage;
      for (const paint of apply) paint(coverage);
    },
    restore() {
      dissolve.set(1);
      dissolves.delete(model);
    },
  };
  dissolves.set(model, dissolve);
  return dissolve;
}

/** A portrait snapshot should use the complete avatar surface even mid-morph. */
export function withFullVoxelSurface<T>(model: THREE.Object3D, draw: () => T): T {
  const dissolve = dissolves.get(model);
  if (!dissolve) return draw();
  const coverage = dissolve.coverage;
  dissolve.set(1);
  try {
    return draw();
  } finally {
    dissolve.set(coverage);
  }
}

let glowCache: THREE.CanvasTexture | null = null;
/** Měkká kulatá skvrna světla pro záře a jiskry (sdílená, nikdy se neuvolňuje). */
export function glowTexture(): THREE.Texture {
  if (glowCache) return glowCache;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const context = canvas.getContext("2d");
  if (context) {
    const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, "rgba(255,255,255,1)");
    gradient.addColorStop(.18, "rgba(255,255,255,.55)");
    gradient.addColorStop(.45, "rgba(255,255,255,.12)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 64, 64);
  }
  glowCache = new THREE.CanvasTexture(canvas);
  glowCache.colorSpace = THREE.SRGBColorSpace;
  return glowCache;
}

/** Spustí úlohu, až má prohlížeč volnou chvíli (nebo nejpozději po `timeout` ms). Vrací zrušení. */
export function whenIdle(task: () => void, timeout = 1200): () => void {
  if (typeof window === "undefined") return () => {};
  // Safari requestIdleCallback nemá: tam stačí krátké odložení.
  const idle = window as unknown as {
    requestIdleCallback?: (callback: () => void, options?: { timeout: number }) => number;
    cancelIdleCallback?: (id: number) => void;
  };
  if (typeof idle.requestIdleCallback === "function") {
    const id = idle.requestIdleCallback(() => task(), { timeout });
    return () => idle.cancelIdleCallback?.(id);
  }
  const id = window.setTimeout(task, 160);
  return () => window.clearTimeout(id);
}

// ---------- Snímání tvaru ----------
// Barvy textur a vzorky trojúhelníků se počítají jen jednou na texturu/geometrii; další snímek
// stejného modelu jen přepočítá polohy (bez plátna, getImageData a nových vektorů pro každý bod).

const TEX = 64;
let sampler: CanvasRenderingContext2D | null | undefined;
const pixelCache = new WeakMap<THREE.Texture, { version: number; data: Uint8ClampedArray | null }>();

function texturePixels(map: THREE.Texture): Uint8ClampedArray | null {
  const cached = pixelCache.get(map);
  if (cached && cached.version === map.version) return cached.data;
  let data: Uint8ClampedArray | null = null;
  const source = map.image as (CanvasImageSource & { width?: number; height?: number }) | null | undefined;
  if (source?.width && source.height) {
    try {
      if (sampler === undefined) {
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = TEX;
        sampler = canvas.getContext("2d", { willReadFrequently: true });
      }
      if (sampler) {
        sampler.clearRect(0, 0, TEX, TEX);
        sampler.drawImage(source, 0, 0, TEX, TEX);
        data = sampler.getImageData(0, 0, TEX, TEX).data;
      }
    } catch {
      data = null;
    }
  }
  pixelCache.set(map, { version: map.version, data });
  return data;
}

/** Těžiště vybraných trojúhelníků (v souřadnicích geometrie) a barva textury v nich (lineární RGB). */
type Samples = { points: Float32Array; tints: Float32Array | null };
const sampleCache = new WeakMap<THREE.BufferGeometry, Map<string, Samples>>();
const uvScratch = new THREE.Vector2();
const tintScratch = new THREE.Color();

function versionOf(attribute: THREE.BufferAttribute | THREE.InterleavedBufferAttribute | null) {
  return attribute instanceof THREE.InterleavedBufferAttribute ? attribute.data.version : attribute?.version;
}

function samplesOf(geometry: THREE.BufferGeometry, start: number, end: number, material: THREE.MeshStandardMaterial): Samples | null {
  const positions = geometry.getAttribute("position");
  if (!positions) return null;
  const texture = material.map;
  const textureData = texture ? texturePixels(texture) : null;
  const uvs = textureData && texture ? geometry.getAttribute(texture.channel ? `uv${texture.channel}` : "uv") : null;
  const colors = material.vertexColors ? geometry.getAttribute("color") : null;
  const key = [
    start, end, versionOf(positions), versionOf(geometry.index), versionOf(colors), versionOf(uvs),
    texture && uvs ? `${texture.id}@${texture.version}` : "-",
  ].join(":");
  let perGeometry = sampleCache.get(geometry);
  const cached = perGeometry?.get(key);
  if (cached) return cached;

  const indices = geometry.index;
  const triangles = Math.floor((end - start) / 3);
  const total = Math.min(triangles, 3000);
  const points = new Float32Array(total * 3);
  const tints = colors || uvs ? new Float32Array(total * 3) : null;
  for (let n = 0; n < total; n++) {
    const i = start + Math.floor(n * triangles / total) * 3;
    const a = indices ? indices.getX(i) : i;
    const b = indices ? indices.getX(i + 1) : i + 1;
    const c = indices ? indices.getX(i + 2) : i + 2;
    points[n * 3] = (positions.getX(a) + positions.getX(b) + positions.getX(c)) / 3;
    points[n * 3 + 1] = (positions.getY(a) + positions.getY(b) + positions.getY(c)) / 3;
    points[n * 3 + 2] = (positions.getZ(a) + positions.getZ(b) + positions.getZ(c)) / 3;
    if (tints) {
      tintScratch.setRGB(1, 1, 1);
      if (texture && textureData && uvs) {
        uvScratch.set(
          (uvs.getX(a) + uvs.getX(b) + uvs.getX(c)) / 3,
          (uvs.getY(a) + uvs.getY(b) + uvs.getY(c)) / 3,
        );
        texture.transformUv(uvScratch);
        const u = Math.min(TEX - 1, Math.max(0, Math.floor(uvScratch.x * TEX)));
        const v = Math.min(TEX - 1, Math.max(0, Math.floor(uvScratch.y * TEX)));
        const p = (v * TEX + u) * 4;
        tintScratch.setRGB(textureData[p] / 255, textureData[p + 1] / 255, textureData[p + 2] / 255, texture.colorSpace);
      }
      if (colors) {
        tintScratch.r *= (colors.getX(a) + colors.getX(b) + colors.getX(c)) / 3;
        tintScratch.g *= (colors.getY(a) + colors.getY(b) + colors.getY(c)) / 3;
        tintScratch.b *= (colors.getZ(a) + colors.getZ(b) + colors.getZ(c)) / 3;
      }
      tints[n * 3] = tintScratch.r;
      tints[n * 3 + 1] = tintScratch.g;
      tints[n * 3 + 2] = tintScratch.b;
    }
  }
  const samples: Samples = { points, tints };
  if (!perGeometry) sampleCache.set(geometry, (perGeometry = new Map()));
  perGeometry.set(key, samples);
  return samples;
}

const FALLBACK_PAINT = new THREE.Color("#b5c8e3");
const inverseScratch = new THREE.Matrix4();
const boundsScratch = new THREE.Box3();
const boxScratch = new THREE.Box3();
const scaleScratch = new THREE.Vector3();
const sizeScratch = new THREE.Vector3();
const occupied = new Map<number, number>();
const cellXYZ: number[] = [];
const cellRGB: number[] = [];
const cellSamples: number[] = [];

/** Sample colored surface cells in the parent coordinate system. */
export function captureVoxelPose(model: THREE.Object3D, parent: THREE.Object3D): VoxelPose | null {
  model.updateWorldMatrix(true, true);
  parent.updateWorldMatrix(true, false);
  inverseScratch.copy(parent.matrixWorld).invert();
  const bounds = boundsScratch.makeEmpty();
  const parts: { mesh: THREE.Mesh; matrix: THREE.Matrix4 }[] = [];
  model.traverseVisible((part) => {
    const mesh = part as THREE.Mesh;
    if (!mesh.isMesh || scaleScratch.setFromMatrixScale(mesh.matrixWorld).lengthSq() < 1e-5) return;
    if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
    if (!mesh.geometry.boundingBox) return;
    const matrix = new THREE.Matrix4().multiplyMatrices(inverseScratch, mesh.matrixWorld);
    bounds.union(boxScratch.copy(mesh.geometry.boundingBox).applyMatrix4(matrix));
    parts.push({ mesh, matrix });
  });
  const dimensions = bounds.getSize(sizeScratch);
  const size = Math.max(dimensions.x, dimensions.y, dimensions.z);
  if (!parts.length || !Number.isFinite(size) || size <= 0) return null;

  const center = bounds.getCenter(new THREE.Vector3());
  const cellSize = size / GRID;
  const inv = 1 / cellSize;
  const side = GRID + 1;
  occupied.clear();
  cellXYZ.length = 0;
  cellRGB.length = 0;
  cellSamples.length = 0;
  for (const { mesh, matrix } of parts) {
    const geometry = mesh.geometry;
    const positions = geometry.getAttribute("position");
    if (!positions) continue;
    const count = geometry.index ? geometry.index.count : positions.count;
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    const groups = Array.isArray(mesh.material) ? geometry.groups : [{ start: 0, count, materialIndex: 0 }];
    const drawStart = geometry.drawRange.start;
    const drawEnd = Math.min(count, drawStart + geometry.drawRange.count);
    const e = matrix.elements;
    for (const group of groups) {
      const material = materials[group.materialIndex ?? 0] as THREE.MeshStandardMaterial | undefined;
      if (!material?.visible || material.opacity < .1) continue;
      const paint = material.color ?? FALLBACK_PAINT;
      const start = Math.max(drawStart, group.start);
      const end = Math.min(drawEnd, group.start + group.count);
      if (end - start < 3) continue;
      const samples = samplesOf(geometry, start, end, material);
      if (!samples) continue;
      const { points, tints } = samples;
      for (let s = 0; s < points.length; s += 3) {
        const x = points[s], y = points[s + 1], z = points[s + 2];
        const qx = Math.round((e[0] * x + e[4] * y + e[8] * z + e[12] - center.x) * inv);
        const qy = Math.round((e[1] * x + e[5] * y + e[9] * z + e[13] - center.y) * inv);
        const qz = Math.round((e[2] * x + e[6] * y + e[10] * z + e[14] - center.z) * inv);
        const key = (qx * side + qy) * side + qz;
        const r = paint.r * (tints ? tints[s] : 1);
        const g = paint.g * (tints ? tints[s + 1] : 1);
        const b = paint.b * (tints ? tints[s + 2] : 1);
        const offset = occupied.get(key);
        if (offset === undefined) {
          occupied.set(key, cellXYZ.length);
          cellXYZ.push(qx, qy, qz);
          cellRGB.push(r, g, b);
          cellSamples.push(1);
        } else {
          cellRGB[offset] += r;
          cellRGB[offset + 1] += g;
          cellRGB[offset + 2] += b;
          cellSamples[offset / 3]++;
        }
      }
    }
  }

  const total = cellXYZ.length / 3;
  if (!total) return null;
  // Pořadí odspodu nahoru a dokola kolem osy (snímací kruh tak uvolňuje kostky postupně).
  const rank = new Float64Array(total);
  const order = new Uint32Array(total);
  for (let i = 0; i < total; i++) {
    order[i] = i;
    rank[i] = cellXYZ[i * 3 + 1] * 7 + Math.atan2(cellXYZ[i * 3 + 2], cellXYZ[i * 3]);
  }
  order.sort((a, b) => rank[a] - rank[b]);
  const skip = Math.max(1, total / MAX_CELLS);
  const picked = Math.min(MAX_CELLS, total);
  const cells: Cell[] = new Array(picked);
  for (let i = 0; i < picked; i++) {
    const k = order[Math.floor(i * skip)];
    const j = k * 3;
    const weight = 1 / cellSamples[k];
    cells[i] = {
      position: new THREE.Vector3(center.x + cellXYZ[j] * cellSize, center.y + cellXYZ[j + 1] * cellSize, center.z + cellXYZ[j + 2] * cellSize),
      color: new THREE.Color(cellRGB[j] * weight, cellRGB[j + 1] * weight, cellRGB[j + 2] * weight),
    };
  }
  return { cells, center, size };
}

type Bounds = { minY: number; maxY: number; radius: number };
function boundsOf(pose: VoxelPose, center: THREE.Vector3): Bounds {
  let minY = Infinity, maxY = -Infinity, radius = 0;
  for (const { position } of pose.cells) {
    minY = Math.min(minY, position.y);
    maxY = Math.max(maxY, position.y);
    radius = Math.max(radius, Math.hypot(position.x - center.x, position.z - center.z));
  }
  return { minY, maxY: Math.max(maxY, minY + 1e-4), radius };
}

// ---------- Zásoba kostek a efektů ----------
// Kostky, jiskry, kruhy i záblesk se pro každou scénu vytvoří jednou a pak se jen znovu používají.
// Materiály se mezi proměnami neuvolňují, takže jejich shadery zůstanou zkompilované a další proměna
// nic nepřekládá (dřívější uvolnění po každé proměně smazalo program a příští proměna ho stavěla znovu).

/** Materiál kostek, které při letu svítí vlastní barvou (atribut instanceGlow, 0 = bez záře). */
function glowingMaterial() {
  const material = new THREE.MeshStandardMaterial({ roughness: .55, metalness: .1 });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nattribute float instanceGlow;\nvarying float vGlow;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvGlow = instanceGlow;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float vGlow;")
      // Záře roste s barvou kostky, ale světlé barvy se nepřepálí do bílé.
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * (vGlow * 1.35 / (1.0 + 0.35 * dot(diffuseColor.rgb, vec3(0.333))));");
  };
  material.customProgramCacheKey = () => "voxel-morph-glow-v2";
  return material;
}

// Údaje o každé kostce v jednom poli: start, cíl, barvy, časy a dráha letu.
const SX = 0, SY = 1, SZ = 2, TX = 3, TY = 4, TZ = 5, R0 = 6, G0 = 7, B0 = 8, R1 = 9, G1 = 10, B1 = 11;
const J = 12, TS = 13, TE = 14, A0 = 15, TURN = 16, RAD0 = 17, RAD1 = 18, RMAX = 19, ARC = 20, SPIN = 21, FLAGS = 22;
const SCALE0 = 23, TUMBLE0 = 24, TUMBLE = 25;
const STRIDE = 26;
const HAS_ORIGINAL = 1, SPARK_RELEASE = 2, SPARK_LAND = 4, SPLIT = 8, MERGE = 16;
// Jiskra: poloha, rychlost, barva, stáří, délka života.
const PX = 0, PY = 1, PZ = 2, VX = 3, VY = 4, VZ = 5, CR = 6, CG = 7, CB = 8, AGE = 9, LIFE = 10;
const SPARK_STRIDE = 11;

type Rig = {
  mesh: THREE.InstancedMesh;
  geometry: THREE.BoxGeometry;
  glow: THREE.InstancedBufferAttribute;
  colors: THREE.InstancedBufferAttribute;
  data: Float32Array;
  sparkGeometry: THREE.BufferGeometry;
  sparkMaterial: THREE.PointsMaterial;
  sparkPoints: THREE.Points;
  sparkState: Float32Array;
  rings: THREE.Mesh[];
  ringMaterials: THREE.MeshBasicMaterial[];
  flash: THREE.Sprite;
  flashMaterial: THREE.SpriteMaterial;
};
type Pool = { material: THREE.MeshStandardMaterial; ringGeometry: THREE.RingGeometry; free: Rig[]; disposed: boolean };
const pools = new WeakMap<THREE.Object3D, Pool>();

function rootOf(object: THREE.Object3D) {
  let root = object;
  while (root.parent) root = root.parent;
  return root;
}

function poolFor(parent: THREE.Object3D): Pool {
  const root = rootOf(parent);
  let pool = pools.get(root);
  if (!pool) {
    const ringGeometry = new THREE.RingGeometry(.9, 1, 64);
    ringGeometry.rotateX(-Math.PI / 2);
    pool = { material: glowingMaterial(), ringGeometry, free: [], disposed: false };
    pools.set(root, pool);
  }
  return pool;
}

function createRig(pool: Pool): Rig {
  const geometry = new THREE.BoxGeometry(1, 1, 1);
  const glow = new THREE.InstancedBufferAttribute(new Float32Array(MAX_CELLS), 1);
  glow.setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute("instanceGlow", glow);
  const mesh = new THREE.InstancedMesh(geometry, pool.material, MAX_CELLS);
  mesh.name = "Voxel transition";
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  // Barva instancí existuje od začátku, aby se varianta shaderu neměnila při prvním setColorAt.
  const colors = new THREE.InstancedBufferAttribute(new Float32Array(MAX_CELLS * 3), 3);
  colors.setUsage(THREE.DynamicDrawUsage);
  mesh.instanceColor = colors;
  mesh.frustumCulled = false;
  mesh.castShadow = true;

  // Jiskry: zásoba bodů, které se sčítají se scénou a mizí ztmavnutím.
  const sparkGeometry = new THREE.BufferGeometry();
  sparkGeometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(SPARKS * 3), 3).setUsage(THREE.DynamicDrawUsage));
  sparkGeometry.setAttribute("color", new THREE.BufferAttribute(new Float32Array(SPARKS * 3), 3).setUsage(THREE.DynamicDrawUsage));
  const sparkMaterial = new THREE.PointsMaterial({
    size: .1, map: glowTexture(), vertexColors: true, transparent: true,
    blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
  });
  const sparkPoints = new THREE.Points(sparkGeometry, sparkMaterial);
  sparkPoints.frustumCulled = false;
  sparkPoints.renderOrder = 5;
  mesh.add(sparkPoints);

  // Kruhy: snímací (projede starým tvarem), stavěcí (jede nahoru s novým) a rázová vlna po zemi.
  const ringMaterials = [0, 1, 2].map(() => new THREE.MeshBasicMaterial({
    color: ENERGY, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false,
    side: THREE.DoubleSide, forceSinglePass: true, toneMapped: false,
  }));
  const rings = ringMaterials.map((material) => {
    const ring = new THREE.Mesh(pool.ringGeometry, material);
    ring.renderOrder = 4;
    ring.frustumCulled = false;
    mesh.add(ring);
    return ring;
  });
  const flashMaterial = new THREE.SpriteMaterial({ map: glowTexture(), color: ENERGY, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const flash = new THREE.Sprite(flashMaterial);
  flash.renderOrder = 6;
  flash.frustumCulled = false;
  mesh.add(flash);

  return {
    mesh, geometry, glow, colors, data: new Float32Array(MAX_CELLS * STRIDE),
    sparkGeometry, sparkMaterial, sparkPoints, sparkState: new Float32Array(SPARKS * SPARK_STRIDE),
    rings, ringMaterials, flash, flashMaterial,
  };
}

function disposeRig(rig: Rig) {
  rig.mesh.removeFromParent();
  rig.mesh.dispose();
  rig.geometry.dispose();
  rig.sparkGeometry.dispose();
  rig.sparkMaterial.dispose();
  for (const material of rig.ringMaterials) material.dispose();
  rig.flashMaterial.dispose();
}

function acquire(pool: Pool): Rig {
  const rig = pool.free.pop() ?? createRig(pool);
  rig.mesh.visible = true;
  rig.mesh.position.set(0, 0, 0);
  rig.mesh.rotation.set(0, 0, 0);
  rig.mesh.scale.set(1, 1, 1);
  return rig;
}

function release(pool: Pool, rig: Rig) {
  rig.mesh.removeFromParent();
  if (pool.disposed || pool.free.length >= POOL_KEEP) disposeRig(rig);
  else pool.free.push(rig);
}

/** Jedna neviditelná kostka a všechny efekty připravené k vykreslení (pro zahřátí shaderů). */
function primeRig(rig: Rig) {
  const { mesh } = rig;
  mesh.count = 1;
  const matrix = mesh.instanceMatrix.array as Float32Array;
  matrix.fill(0, 0, 16);
  matrix[15] = 1;
  (rig.colors.array as Float32Array).fill(0, 0, 3);
  (rig.glow.array as Float32Array)[0] = 0;
  markRange(mesh.instanceMatrix, 16);
  markRange(rig.colors, 3);
  markRange(rig.glow, 1);
  const sparkColors = rig.sparkGeometry.getAttribute("color") as THREE.BufferAttribute;
  (sparkColors.array as Float32Array).fill(0, 0, 3);
  sparkColors.needsUpdate = true;
  rig.sparkGeometry.setDrawRange(0, 1);
  rig.sparkPoints.visible = true;
  for (const ring of rig.rings) ring.visible = true;
  for (const material of rig.ringMaterials) material.opacity = 0;
  rig.flash.visible = true;
  rig.flashMaterial.opacity = 0;
}

function markRange(attribute: THREE.BufferAttribute, count: number) {
  attribute.clearUpdateRanges();
  attribute.addUpdateRange(0, count);
  attribute.needsUpdate = true;
}

/**
 * Předkompiluje shadery scény pro dva stavy: během letu kostek (`show` skrytý) a po dopadu (`show` viditelný).
 * `hide` jsou objekty, které při proměně zmizí (starý tvar). Viditelnost se hned vrátí; nic se nevykreslí.
 */
function compileStates(stage: MorphStage, show: THREE.Object3D | null, hide: readonly (THREE.Object3D | null | undefined)[]) {
  const hidden = hide.filter((o): o is THREE.Object3D => !!o && o !== show);
  const saved = hidden.map((o) => o.visible);
  const shown = show?.visible ?? false;
  try {
    for (const o of hidden) o.visible = false;
    if (show) show.visible = false;
    stage.renderer.compile(stage.scene, stage.camera);
    if (show) {
      show.visible = true;
      stage.renderer.compile(stage.scene, stage.camera);
    }
  } catch {
    // Ztracený kontext a podobně: shadery se pak přeloží při prvním vykreslení jako dřív.
  } finally {
    if (show) show.visible = shown;
    hidden.forEach((o, i) => (o.visible = saved[i]));
  }
}

/**
 * Zahřeje proměnu ve scéně: jednou vykreslí scénu s neviditelnou sadou kostek a efektů, takže se přeloží
 * jejich shadery včetně stínové varianty pro instance. Volat po načtení modelu (pod načítáním).
 */
export function prewarmVoxelMorph(stage: MorphStage, parent: THREE.Object3D) {
  const pool = poolFor(parent);
  const rig = acquire(pool);
  primeRig(rig);
  parent.add(rig.mesh);
  try {
    stage.renderer.render(stage.scene, stage.camera);
  } catch {
    // bez zahřátí
  }
  release(pool, rig);
}

/**
 * Předkompiluje skrytý nový tvar `show` (např. připravený v klidu před kliknutím) i se sadou proměny
 * pro stav, ve kterém se objeví: `hide` (starý tvar nebo postava) skryté. Nic se nevykreslí.
 */
export function warmVoxelTarget(stage: MorphStage, parent: THREE.Object3D, show: THREE.Object3D, hide: readonly (THREE.Object3D | null | undefined)[] = []) {
  const pool = poolFor(parent);
  const rig = acquire(pool);
  primeRig(rig);
  parent.add(rig.mesh);
  compileStates(stage, show, hide);
  release(pool, rig);
}

/** Připraví dopředu `count` sad pro souběžné proměny (např. víc závodníků najednou). */
export function reserveVoxelMorphs(parent: THREE.Object3D, count: number) {
  const pool = poolFor(parent);
  while (pool.free.length < Math.min(count, POOL_KEEP)) pool.free.push(createRig(pool));
}

/** Uvolní zásobu proměn scény (volat při odpojení scény, před `renderer.dispose()`). */
export function disposeVoxelMorphPool(root: THREE.Object3D) {
  const key = rootOf(root);
  const pool = pools.get(key);
  if (!pool) return;
  pools.delete(key);
  pool.disposed = true;
  for (const rig of pool.free) disposeRig(rig);
  pool.free.length = 0;
  pool.material.dispose();
  pool.ringGeometry.dispose();
}

const hash = (i: number, k: number) => {
  const h = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return h - Math.floor(h);
};
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (x: number) => x * x * (3 - 2 * x);
const smoother = (x: number) => x * x * x * (x * (x * 6 - 15) + 10);
const easeOut = (x: number) => 1 - (1 - x) ** 3;
const bump = (p: number, a: number, b: number) => (p > a && p < b ? Math.sin(Math.PI * (p - a) / (b - a)) ** 2 : 0);

function showRing(ring: THREE.Mesh, material: THREE.MeshBasicMaterial, y: number, radius: number, opacity: number) {
  ring.visible = opacity > .01;
  ring.position.y = y;
  ring.scale.setScalar(Math.max(radius, 1e-4));
  material.opacity = opacity;
}

/**
 * Proměna z kostek: snímací kruh projede starým tvarem a uvolní kostky, ty se rozletí ve víru kolem osy,
 * svítí a převrací se, pak se odspodu skládají do nového tvaru za druhým kruhem a při dopadu krátce pruží.
 * Na konci se nový model objeví v záblesku s rázovou vlnou po zemi. Všechny efekty jsou potomci `mesh`,
 * takže se skryjí s ním. Kostky a efekty pocházejí ze zásoby scény a po `finish` se do ní vrátí.
 */
export function startVoxelMorph(
  parent: THREE.Object3D, model: THREE.Object3D, next: VoxelPose, previous?: VoxelPose | null, options: VoxelMorphOptions = {},
): VoxelMorph {
  const style = options.style ?? "spiral";
  const duration = options.duration !== undefined && Number.isFinite(options.duration) && options.duration > 0 ? options.duration : DURATION;
  const energy = options.energyColor && /^#[0-9a-f]{6}$/i.test(options.energyColor)
    ? new THREE.Color(options.energyColor) : MORPH_ENERGY[style];
  const topDown = style === "cascade";
  const pool = poolFor(parent);
  const rig = acquire(pool);
  const { mesh, data, glow, colors, sparkState, sparkGeometry, sparkMaterial, sparkPoints, rings, ringMaterials, flash, flashMaterial } = rig;
  mesh.castShadow = options.castShadow ?? true;
  const nextCount = next.cells.length;
  const prevCount = previous?.cells.length ?? 0;
  const source = options.dissolve?.source;
  const sourceSurface = source && source !== model && prevCount ? dissolveSurface(source) : null;
  const targetSurface = options.dissolve ? dissolveSurface(model) : null;
  const amount = Math.min(MAX_CELLS, Math.max(nextCount, prevCount));
  mesh.count = Math.max(1, amount);
  parent.add(mesh);

  const span = Math.max(next.size, previous?.size ?? 0);
  const axisX = next.center.x, axisZ = next.center.z;
  const axis = new THREE.Vector3(axisX, next.center.y, axisZ);
  const to = nextCount ? boundsOf(next, axis) : { minY: 0, maxY: 1, radius: span * .45 };
  const from = previous && prevCount ? boundsOf(previous, axis) : { minY: next.center.y - span * .3, maxY: next.center.y + span * .5, radius: span * .45 };
  const cell = next.size / GRID;
  const sourceCell = (previous?.size ?? next.size) / GRID;

  // Výpočet dráhy každé kostky jednou na začátku (bez objektů na kostku).
  const flashColor = new THREE.Color(0, 0, 0);
  for (let i = 0; i < amount && nextCount; i++) {
    const targetIndex = Math.floor(i * nextCount / amount);
    const sourceIndex = Math.floor(i * prevCount / amount);
    const target = next.cells[targetIndex];
    const original = previous?.cells[sourceIndex];
    const split = !!original && i > 0 && sourceIndex === Math.floor((i - 1) * prevCount / amount);
    const merge = i > 0 && targetIndex === Math.floor((i - 1) * nextCount / amount);
    const o = i * STRIDE;
    const j = hash(i, 1);
    let sx: number, sy: number, sz: number;
    if (original) {
      sx = original.position.x; sy = original.position.y; sz = original.position.z;
    } else {
      const angle = i * 2.399963;
      const radius = span * (.19 + hash(i, 2) * .26);
      sx = axisX + Math.cos(angle) * radius;
      sy = next.center.y + (hash(i, 3) - .3) * span * .86;
      sz = axisZ + Math.sin(angle) * radius;
    }
    const tp = target.position;
    const h0 = clamp((sy - from.minY) / (from.maxY - from.minY));
    const h1 = clamp((tp.y - to.minY) / (to.maxY - to.minY));
    const a0 = Math.atan2(sz - axisZ, sx - axisX);
    const a1 = Math.atan2(tp.z - axisZ, tp.x - axisX);
    const r0 = Math.hypot(sx - axisX, sz - axisZ);
    const r1 = Math.hypot(tp.x - axisX, tp.z - axisZ);
    const c0 = original?.color ?? target.color;
    data[o + SX] = sx; data[o + SY] = sy; data[o + SZ] = sz;
    data[o + TX] = tp.x; data[o + TY] = tp.y; data[o + TZ] = tp.z;
    data[o + R0] = c0.r; data[o + G0] = c0.g; data[o + B0] = c0.b;
    data[o + R1] = target.color.r; data[o + G1] = target.color.g; data[o + B1] = target.color.b;
    data[o + J] = j;
    // Uvolnění odspodu za snímacím kruhem, dopad odspodu za stavěcím; vnější kostky o chlup později.
    const outer = clamp(r0 / Math.max(from.radius, 1e-4));
    const release = style === "bloom" ? outer : topDown ? 1 - h0 : h0;
    const landing = topDown ? 1 - h1 : h1;
    data[o + TS] = .02 + release * .2 + j * .04 + outer * .02;
    data[o + TE] = .52 + landing * .28 + j * .04;
    data[o + A0] = a0;
    // Add a full orbit for the spiral. Both polar paths end at the actual cell.
    const delta = a1 - a0;
    data[o + TURN] = (style === "spiral" ? Math.PI * 2 : 0) + Math.atan2(Math.sin(delta), Math.cos(delta));
    data[o + RAD0] = r0;
    data[o + RAD1] = r1;
    data[o + RMAX] = span * (style === "bloom" ? .43 + j * .23 : .38 + j * .22);
    data[o + ARC] = span * (topDown ? .18 + j * .23 : .12 + j * .2);
    data[o + SPIN] = (2 + j * 3) * (i % 2 ? 1 : -1);
    data[o + SCALE0] = original?.scale ?? sourceCell * .93;
    data[o + TUMBLE0] = original?.tumble ?? 0;
    data[o + FLAGS] = (original ? HAS_ORIGINAL : 0) | (split ? SPLIT : 0) | (merge ? MERGE : 0)
      | (!split && hash(i, 7) < .15 ? SPARK_RELEASE : 0) | (!merge && hash(i, 8) < .25 ? SPARK_LAND : 0);
    if (i % 25 === 0) flashColor.add(target.color);
  }
  // Záblesk má trochu barvy nového tvaru, aby jen nebělal.
  const flashPeak = Math.max(1e-4, flashColor.r, flashColor.g, flashColor.b);
  flashColor.multiplyScalar(1 / flashPeak);
  flashMaterial.color.copy(energy).lerp(flashColor, .35);
  sparkMaterial.size = cell * 3.2;
  flash.position.copy(axis);
  for (const ring of rings) ring.position.set(axisX, 0, axisZ);
  const [scan, build, shock] = rings;
  const [scanMaterial, buildMaterial, shockMaterial] = ringMaterials;
  scanMaterial.color.copy(energy);
  buildMaterial.color.copy(energy).lerp(flashColor, .5);
  shockMaterial.color.copy(energy).lerp(flashColor, .35);

  const matrices = mesh.instanceMatrix.array as Float32Array;
  const colorArray = colors.array as Float32Array;
  const glowArray = glow.array as Float32Array;
  const sparkPositions = sparkGeometry.getAttribute("position") as THREE.BufferAttribute;
  const sparkColors = sparkGeometry.getAttribute("color") as THREE.BufferAttribute;
  const sparkPositionArray = sparkPositions.array as Float32Array;
  const sparkColorArray = sparkColors.array as Float32Array;
  let sparkCount = 0;
  const emit = (x: number, y: number, z: number, r: number, g: number, b: number, speed: number) => {
    if (sparkCount >= SPARKS) return;
    let vx = Math.random() - .5, vy = Math.random() * .8 + .1, vz = Math.random() - .5;
    const k = speed * (.4 + Math.random() * .8) / Math.max(1e-4, Math.hypot(vx, vy, vz));
    vx *= k; vy *= k; vz *= k;
    const s = sparkCount++ * SPARK_STRIDE;
    sparkState[s + PX] = x; sparkState[s + PY] = y; sparkState[s + PZ] = z;
    sparkState[s + VX] = vx; sparkState[s + VY] = vy; sparkState[s + VZ] = vz;
    // Jiskry se sčítají se scénou: barva míří k energii a je o něco tlumenější, aby se nepřepálily.
    sparkState[s + CR] = (r + (energy.r - r) * .4) * .8;
    sparkState[s + CG] = (g + (energy.g - g) * .4) * .8;
    sparkState[s + CB] = (b + (energy.b - b) * .4) * .8;
    sparkState[s + AGE] = 0;
    sparkState[s + LIFE] = .35 + Math.random() * .45;
  };

  let elapsed = 0;
  let last = 0;
  let frames = 0;
  let active = true;
  let shocked = false;
  let phase:CinematicPhase|undefined;
  const notifyPhase=(progress:number)=>{const next=cinematicPhaseAt(progress);if(next!==phase){phase=next;options.onPhase?.(next);}};

  function paint(progress: number, dt: number) {
    const coverage = targetSurface ? smoother(clamp((progress - DISSOLVE_START) / (DISSOLVE_END - DISSOLVE_START))) : Number(progress >= REVEAL);
    model.visible = coverage > 0;
    targetSurface?.set(coverage);
    const scatter = sourceSurface ? smoother(clamp(progress / SCATTER_BLEND)) : 1;
    if (source && sourceSurface) {
      source.visible = scatter < 1;
      sourceSurface.set(1 - scatter);
    }
    const scanH = smooth(clamp(progress / .24));
    const scanY = from.minY + (from.maxY - from.minY) * (topDown ? 1 - scanH : scanH);
    const vanish = targetSurface ? Math.sqrt(1 - coverage) : 1 - smooth(clamp((progress - REVEAL) / (1 - REVEAL)));
    const emerge = Math.sqrt(scatter);
    const emitting = dt > 0;
    for (let i = 0; i < amount; i++) {
      const o = i * STRIDE;
      const ts = data[o + TS], te = data[o + TE], j = data[o + J], flags = data[o + FLAGS];
      const hasOriginal = (flags & HAS_ORIGINAL) !== 0;
      const u = clamp((progress - ts) / (te - ts));
      const e = smoother(u);
      const air = Math.sin(Math.PI * e);
      const scanShine = hasOriginal ? clamp(1 - Math.abs(data[o + SY] - scanY) / (span * .07)) * .9 : 0;
      let px: number, py: number, pz: number, tumble = data[o + TUMBLE0] * (1 - e), shine: number;
      if (u <= 0) {
        px = data[o + SX]; py = data[o + SY]; pz = data[o + SZ];
        // Kostky těsně pod snímacím kruhem se rozsvítí, než je kruh uvolní.
        shine = scanShine;
      } else if (u >= 1) {
        px = data[o + TX]; py = data[o + TY]; pz = data[o + TZ];
        shine = .55 * (1 - smooth(clamp((progress - te) / .1)));
      } else {
        py = data[o + SY] + (data[o + TY] - data[o + SY]) * e + air * data[o + ARC];
        if (style === "weave" || topDown) {
          px = data[o + SX] + (data[o + TX] - data[o + SX]) * e;
          pz = data[o + SZ] + (data[o + TZ] - data[o + SZ]) * e;
          if (!topDown) {
            // Alternating ribbons pass on opposite sides of the profile.
            const side = i & 1 ? 1 : -1;
            px += side * span * (.25 + j * .14) * air;
            pz += side * span * .22 * air * Math.cos(Math.PI * e);
          }
        } else {
          const angle = data[o + A0] + data[o + TURN] * e;
          const base = data[o + RAD0] + (data[o + RAD1] - data[o + RAD0]) * e;
          const reach = style === "bloom" ? air * air : air;
          const r = base + (data[o + RMAX] - base) * reach;
          px = axisX + Math.cos(angle) * r;
          pz = axisZ + Math.sin(angle) * r;
        }
        tumble += air * data[o + SPIN] * (topDown ? .55 : 1);
        shine = scanShine * (1 - e) + .55 * e + .6 * air;
      }
      const born = hasOriginal && !(flags & SPLIT) ? 1 : smooth(clamp((progress - ts) / .08));
      const settle = flags & MERGE ? smooth(clamp((1 - u) / .28)) : 1;
      // Uvolnění: kostka krátce povyskočí; dopad: krátké pružení (přeskok a usazení).
      const lift = hasOriginal ? 1 + .13 * bump(u, 0, .18) : 1;
      const k = (progress - te) / .1;
      const pop = 1 + .18 * bump(k, 0, 1);
      const initialScale = hasOriginal ? data[o + SCALE0] : cell * .93;
      const width = initialScale + (cell * .93 - initialScale) * e;
      const scale = Math.max(cell * 1e-4, width * (1 - air * (.24 + j * .14)) * born * settle * lift * pop * emerge * vanish);
      data[o + TUMBLE] = tumble;

      const m = i * 16;
      if (tumble === 0) {
        matrices[m] = scale; matrices[m + 1] = 0; matrices[m + 2] = 0;
        matrices[m + 4] = 0; matrices[m + 5] = scale; matrices[m + 6] = 0;
        matrices[m + 8] = 0; matrices[m + 9] = 0; matrices[m + 10] = scale;
      } else {
        // Rotace Euler XYZ (tumble * 0.9, 1.3, 0.5) a měřítko přímo do matice instance.
        const a = Math.cos(tumble * .9), b = Math.sin(tumble * .9);
        const c = Math.cos(tumble * 1.3), d = Math.sin(tumble * 1.3);
        const ce = Math.cos(tumble * .5), f = Math.sin(tumble * .5);
        const ae = a * ce, af = a * f, be = b * ce, bf = b * f;
        matrices[m] = c * ce * scale; matrices[m + 1] = (af + be * d) * scale; matrices[m + 2] = (bf - ae * d) * scale;
        matrices[m + 4] = -c * f * scale; matrices[m + 5] = (ae - bf * d) * scale; matrices[m + 6] = (be + af * d) * scale;
        matrices[m + 8] = d * scale; matrices[m + 9] = -b * c * scale; matrices[m + 10] = a * c * scale;
      }
      matrices[m + 3] = 0; matrices[m + 7] = 0; matrices[m + 11] = 0;
      matrices[m + 12] = px; matrices[m + 13] = py; matrices[m + 14] = pz; matrices[m + 15] = 1;

      // Barva: ze staré do nové, v letu zabarvená energií.
      const tint = .22 * air;
      let cr = data[o + R0] + (data[o + R1] - data[o + R0]) * e;
      let cg = data[o + G0] + (data[o + G1] - data[o + G0]) * e;
      let cb = data[o + B0] + (data[o + B1] - data[o + B0]) * e;
      cr += (energy.r - cr) * tint;
      cg += (energy.g - cg) * tint;
      cb += (energy.b - cb) * tint;
      colorArray[i * 3] = cr; colorArray[i * 3 + 1] = cg; colorArray[i * 3 + 2] = cb;
      glowArray[i] = Math.min(1, shine);

      // Jiskry při uvolnění a při dopadu kostky.
      if (emitting) {
        if ((flags & SPARK_RELEASE) && last < ts && progress >= ts) emit(data[o + SX], data[o + SY], data[o + SZ], cr, cg, cb, span * .5);
        if ((flags & SPARK_LAND) && last < te && progress >= te) emit(data[o + TX], data[o + TY], data[o + TZ], data[o + R1], data[o + G1], data[o + B1], span * .6);
      }
    }
    markRange(mesh.instanceMatrix, amount * 16);
    markRange(colors, amount * 3);
    markRange(glow, amount);

    const scanRadius = style === "bloom" ? from.radius * (.4 + .75 * scanH) : from.radius * 1.15;
    showRing(scan, scanMaterial, scanY, scanRadius + cell * 2, prevCount ? bump(progress, 0, .26) * .7 : 0);
    const buildH = smooth(clamp((progress - .5) / .32));
    const buildY = to.minY + (to.maxY - to.minY) * (topDown ? 1 - buildH : buildH);
    showRing(build, buildMaterial, buildY, to.radius * 1.15 + cell * 2, bump(progress, .48, .87) * .7);
    const wave = clamp((progress - .86) / .14);
    showRing(shock, shockMaterial, to.minY - cell * .4, span * (.3 + easeOut(wave) * 1.05), progress > .86 ? (1 - wave) * (1 - wave) * .75 : 0);
    const f = bump(progress, .84, .98);
    flash.visible = f > .01;
    flashMaterial.opacity = f * .36;
    flash.scale.setScalar(span * (.4 + 1.2 * easeOut(clamp((progress - .84) / .14))));
    if (emitting && !shocked && progress >= .86) {
      shocked = true;
      const ringRadius = to.radius * .8;
      for (let n = 0; n < 36; n++) {
        const a = (n / 36) * Math.PI * 2;
        emit(axisX + Math.cos(a) * ringRadius, to.minY, axisZ + Math.sin(a) * ringRadius, energy.r, energy.g, energy.b, span * .7);
      }
    }

    // Jiskry: pohyb, tlumení a mizení; dohořelé se nahradí poslední živou (bez přerovnání pole).
    const fall = span * 1.6 * dt;
    const drag = Math.exp(-2.2 * dt);
    for (let i = 0; i < sparkCount; i++) {
      const s = i * SPARK_STRIDE;
      sparkState[s + AGE] += dt;
      if (sparkState[s + AGE] >= sparkState[s + LIFE]) {
        sparkCount--;
        if (i < sparkCount) sparkState.copyWithin(s, sparkCount * SPARK_STRIDE, (sparkCount + 1) * SPARK_STRIDE);
        i--;
        continue;
      }
      sparkState[s + VY] -= fall;
      sparkState[s + VX] *= drag; sparkState[s + VY] *= drag; sparkState[s + VZ] *= drag;
      sparkState[s + PX] += sparkState[s + VX] * dt;
      sparkState[s + PY] += sparkState[s + VY] * dt;
      sparkState[s + PZ] += sparkState[s + VZ] * dt;
    }
    for (let i = 0; i < sparkCount; i++) {
      const s = i * SPARK_STRIDE;
      const life = 1 - sparkState[s + AGE] / sparkState[s + LIFE];
      const fade = life * life;
      sparkPositionArray[i * 3] = sparkState[s + PX];
      sparkPositionArray[i * 3 + 1] = sparkState[s + PY];
      sparkPositionArray[i * 3 + 2] = sparkState[s + PZ];
      sparkColorArray[i * 3] = sparkState[s + CR] * fade;
      sparkColorArray[i * 3 + 1] = sparkState[s + CG] * fade;
      sparkColorArray[i * 3 + 2] = sparkState[s + CB] * fade;
    }
    sparkPoints.visible = sparkCount > 0;
    if (sparkCount > 0) {
      markRange(sparkPositions, sparkCount * 3);
      markRange(sparkColors, sparkCount * 3);
    }
    sparkGeometry.setDrawRange(0, Math.max(1, sparkCount));
    last = progress;
  }

  // Snapshot the particles only while they are the visible model. A rapid
  // second transform can continue from their actual position, color and roll.
  function capture(): VoxelPose | null {
    if (!active || (targetSurface ? targetSurface.coverage >= .6 : model.visible)) return null;
    if (sourceSurface && sourceSurface.coverage > .6 && previous) return previous;
    const cells: Cell[] = [];
    const bounds = new THREE.Box3();
    for (let i = 0; i < amount; i++) {
      const m = i * 16;
      const scale = Math.hypot(matrices[m], matrices[m + 1], matrices[m + 2]);
      if (scale < Math.min(cell, sourceCell) * .1) continue;
      const position = new THREE.Vector3().fromArray(matrices, m + 12);
      bounds.expandByPoint(position);
      cells.push({
        position, scale, tumble: data[i * STRIDE + TUMBLE],
        color: new THREE.Color().fromArray(colorArray, i * 3),
      });
    }
    return cells.length ? { cells, center: bounds.getCenter(new THREE.Vector3()), size: span } : null;
  }

  function finish() {
    if (!active) return;
    active = false;
    if (source && sourceSurface) {
      source.visible = false;
      sourceSurface.restore();
    }
    targetSurface?.restore();
    model.visible = true;
    release(pool, rig);
    options.onPhase?.("idle");
  }

  if (!nextCount) {
    // Prázdný cíl: nic k proměně, model se ukáže hned.
    finish();
    return { mesh, finish, capture, update: () => false };
  }

  notifyPhase(0);
  paint(0, 0);
  return {
    mesh,
    finish,
    capture,
    update(delta) {
      if (!active) return false;
      // Druhý snímek (první už ukázal rozlet ze starých dat): předkompilovat nový model, než se objeví.
      if (++frames === 2 && options.stage) compileStates(options.stage, model, [source]);
      const dt = Number.isFinite(delta) ? Math.min(Math.max(delta, 0), MAX_STEP) : 0;
      elapsed += dt;
      if (elapsed >= duration) finish();
      else {notifyPhase(elapsed/duration);paint(elapsed / duration, dt);}
      return active;
    },
  };
}
