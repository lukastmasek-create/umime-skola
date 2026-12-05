import * as THREE from "three";

// Runtime voxelizer for smooth three.js geometry (same approach as tools/voxel/surface.mjs):
// the triangle surface is sampled onto a cube grid and only cube faces that touch the
// outside air are kept, with neighbouring coplanar faces merged into larger quads.
// The geometry stays in its own coordinate system, so pivots, parents and animations work unchanged.

const AXES = [0, 1, 2] as const;

// `lift` grows the result by that many world units around its centre, so a detail drawn over
// another part (hair over a head, eyes on a face) sits just in front of it instead of flickering.
export function voxelizeGeometry(source: THREE.BufferGeometry, unit: number, maxCells = 48, lift = 0, minCells = 8): THREE.BufferGeometry | null {
  const pos = source.getAttribute("position");
  if (!pos || pos.count < 3) return null;
  const positions = pos.array as ArrayLike<number>;
  const index = source.getIndex()?.array as ArrayLike<number> | undefined;
  const low = [Infinity, Infinity, Infinity];
  const high = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < pos.count; i++) {
    for (const a of AXES) {
      const v = positions[i * 3 + a];
      if (v < low[a]) low[a] = v;
      if (v > high[a]) high[a] = v;
    }
  }
  const span = AXES.map((a) => high[a] - low[a]);
  const largest = Math.max(...span);
  if (!Number.isFinite(largest) || largest < 1e-6) return null;
  // Big parts share one lattice (same cube size, origin snapped to it), so overlapping shells such as
  // hair over a head put their faces on the same planes instead of flickering through each other.
  // Small parts (eyes, smiles, pom-poms) get finer cubes, at least `minCells` across, to stay readable.
  const fine = largest / minCells < unit;
  const s0 = fine ? largest / minCells : Math.max(unit, largest / maxCells);
  const origin = fine ? low.map((v) => v) : low.map((v) => Math.floor(v / s0 + 1e-6) * s0);
  const size = AXES.map((a) => Math.max(1, Math.min(maxCells + 1, Math.ceil((high[a] - origin[a]) / s0 - 1e-6))));
  const step = [s0, s0, s0];
  const dims = size.map((v) => v + 2);
  const stride = [1, dims[0], dims[0] * dims[1]];
  const filled = new Uint8Array(dims[0] * dims[1] * dims[2]);
  const occupied: number[] = [];

  const stamp = (x: number, y: number, z: number) => {
    const cell =
      1 + Math.max(0, Math.min(size[0] - 1, Math.floor(x))) +
      stride[1] * (1 + Math.max(0, Math.min(size[1] - 1, Math.floor(y)))) +
      stride[2] * (1 + Math.max(0, Math.min(size[2] - 1, Math.floor(z))));
    if (!filled[cell]) {
      filled[cell] = 1;
      occupied.push(cell);
    }
  };
  const grid = (i: number): [number, number, number] => {
    const v = index ? index[i] : i;
    return [
      (positions[v * 3] - origin[0]) / step[0],
      (positions[v * 3 + 1] - origin[1]) / step[1],
      (positions[v * 3 + 2] - origin[2]) / step[2],
    ];
  };
  const d2 = (a: number[], b: number[]) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
  const mid = (a: number[], b: number[]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  // Iterative subdivision (no recursion depth issues on long thin triangles).
  const stack: number[][][] = [];
  const count = index ? index.length : pos.count;
  for (let i = 0; i + 2 < count; i += 3) {
    stack.push([grid(i), grid(i + 1), grid(i + 2)]);
    while (stack.length) {
      const [a, b, c] = stack.pop()!;
      const ab = d2(a, b), bc = d2(b, c), ca = d2(c, a);
      if (Math.max(ab, bc, ca) <= 0.72) {
        stamp(a[0], a[1], a[2]);
        stamp(b[0], b[1], b[2]);
        stamp(c[0], c[1], c[2]);
        stamp((a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3, (a[2] + b[2] + c[2]) / 3);
      } else if (ab >= bc && ab >= ca) {
        const m = mid(a, b);
        stack.push([a, m, c], [m, b, c]);
      } else if (bc >= ca) {
        const m = mid(b, c);
        stack.push([a, b, m], [a, m, c]);
      } else {
        const m = mid(c, a);
        stack.push([a, b, m], [m, b, c]);
      }
    }
  }

  // Flood the outside air so faces sealed inside a closed shell are dropped.
  const air = new Uint8Array(filled.length);
  const queue = new Int32Array(filled.length);
  let tail = 1;
  air[0] = 1;
  for (let head = 0; head < tail; head++) {
    const cell = queue[head];
    const coord = [cell % dims[0], Math.floor(cell / dims[0]) % dims[1], Math.floor(cell / stride[2])];
    for (const a of AXES) {
      for (const sgn of [-1, 1]) {
        const c = coord[a] + sgn;
        if (c < 0 || c >= dims[a]) continue;
        const next = cell + sgn * stride[a];
        if (air[next] || filled[next]) continue;
        air[next] = 1;
        queue[tail++] = next;
      }
    }
  }

  const out: number[] = [];
  const nor: number[] = [];
  const faces: number[] = [];
  const visible = new Uint8Array(filled.length);
  for (const axis of AXES) {
    const u = (axis + 1) % 3;
    const v = (axis + 2) % 3;
    for (const sign of [-1, 1]) {
      for (const cell of occupied) visible[cell] = air[cell + sign * stride[axis]] ? 1 : 0;
      for (const cell of occupied) {
        if (!visible[cell]) continue;
        let w = 1;
        let h = 1;
        while (visible[cell + w * stride[u]]) w++;
        rows: while (visible[cell + h * stride[v]]) {
          for (let k = 1; k < w; k++) if (!visible[cell + h * stride[v] + k * stride[u]]) break rows;
          h++;
        }
        for (let r = 0; r < h; r++) for (let k = 0; k < w; k++) visible[cell + r * stride[v] + k * stride[u]] = 0;
        const g = [cell % dims[0] - 1, Math.floor(cell / dims[0]) % dims[1] - 1, Math.floor(cell / stride[2]) - 1];
        const start = out.length / 3;
        const corners = sign > 0 ? [[0, 0], [w, 0], [w, h], [0, h]] : [[0, h], [w, h], [w, 0], [0, 0]];
        for (const [s, t] of corners) {
          const p = g.map((j, k) => origin[k] + j * step[k]);
          p[u] += s * step[u];
          p[v] += t * step[v];
          if (sign > 0) p[axis] += step[axis];
          out.push(p[0], p[1], p[2]);
          nor.push(axis === 0 ? sign : 0, axis === 1 ? sign : 0, axis === 2 ? sign : 0);
        }
        faces.push(start, start + 1, start + 2, start, start + 2, start + 3);
      }
      for (const cell of occupied) visible[cell] = 0;
    }
  }
  if (!faces.length) return null;
  if (lift > 0) {
    const c = AXES.map((a) => (low[a] + high[a]) / 2);
    const k = 1 + lift / Math.max(1e-4, largest / 2);
    for (let i = 0; i < out.length; i++) out[i] = c[i % 3] + (out[i] - c[i % 3]) * k;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(out, 3));
  geo.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  geo.setIndex(faces);
  geo.computeBoundingSphere();
  return geo;
}

// Cache key: the geometry itself, or for built-in shapes their type and parameters, so copies
// created separately (one cylinder per gate) are voxelized only once.
export type VoxelCache = Map<unknown, THREE.BufferGeometry | null>;

function cacheKey(geo: THREE.BufferGeometry, unit: number, minCells: number): unknown {
  const params = (geo as THREE.BufferGeometry & { parameters?: unknown }).parameters;
  if (!params || geo.type === "ExtrudeGeometry" || geo.type === "ShapeGeometry") return geo;
  try {
    return `${geo.type}|${JSON.stringify(params)}|${unit}|${minCells}`;
  } catch {
    return geo;
  }
}

// Swaps every plain mesh in `root` for its voxel version. Geometries are cached per source
// (shared kit geometry is voxelized once). Textured, sprite-like or flagged meshes stay smooth.
// `minCells`: how many cubes small parts get across at least (more = finer faces, more triangles).
export function voxelizeObject(root: THREE.Object3D, unit: number, cache: VoxelCache, minCells = 8) {
  // Parts later in the tree are usually details on earlier ones, so each gets a slightly larger lift.
  let order = 0;
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh || mesh.userData.keepSmooth) return;
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    // Textured surfaces would lose their UVs; faint glass, beams and shadows read better smooth.
    if (mats.some((m) => (m as THREE.MeshBasicMaterial).map || (m.transparent && m.opacity < 0.5))) return;
    const key = cacheKey(mesh.geometry, unit, minCells);
    let voxel = cache.get(key);
    order++;
    if (voxel === undefined) {
      voxel = voxelizeGeometry(mesh.geometry, unit, 48, Math.min(order, 40) * unit * 0.012, minCells);
      cache.set(key, voxel);
    }
    if (voxel) mesh.geometry = voxel;
  });
}

export function disposeVoxelCache(cache: VoxelCache) {
  for (const [src, geo] of cache) {
    if (src instanceof THREE.BufferGeometry) src.dispose();
    geo?.dispose();
  }
  cache.clear();
}
