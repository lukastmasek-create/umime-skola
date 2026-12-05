const mod = (value, period) => ((value % period) + period) % period;

export function voxelDetailMaterial(name = "", metallic = 0, optical = false, textured = false) {
  const part = name.toLowerCase();
  if (optical || /glass|lens|sklo|cornea|odlesk/.test(part)) return "glass";
  if (/skin|face|hlava|oko|pusa|lash|hair|telo_mat|ucho/.test(part)) return "soft";
  if (/wood|plank|drev|dřev|bark|timber|resin/.test(part)) return "wood";
  if (/stone|brick|kámen|kamen|basalt|rock|slate|palette.?material/.test(part)) return "stone";
  if (/steel|iron|metal|gold|copper|brass|chrome|zlato/.test(part) || (metallic >= .35 && !textured)) return "metal";
  if (/cloth|fabric|coat|outfit|wool|fleece|textile/.test(part)) return "woven";
  return "paint";
}

function grain(u, v, w) {
  let bits = Math.imul(u, 73856093) ^ Math.imul(v, 19349663) ^ Math.imul(w, 83492791);
  bits = Math.imul(bits ^ (bits >>> 13), 1274126177);
  return ((bits >>> 24) & 255) / 255 - .5;
}

function pattern(material, u, v, w) {
  const variation = grain(u, v, w);
  switch (material) {
    case "metal":
      if (mod(v, 6) === 0) return -.12;
      if (mod(u, 7) === 2 && mod(v, 6) === 1) return .14;
      return variation * .038 + (v % 2 ? .025 : 0);
    case "stone":
      if (mod(v, 5) === 0 || mod(u + Math.floor(v / 5) * 4, 9) === 0) return -.13;
      return .02 + grain(Math.floor((u + Math.floor(v / 5) * 4) / 9), Math.floor(v / 5), w) * .10 + variation * .045;
    case "wood":
      if (mod(v, 7) === 0) return -.13;
      return grain(Math.floor(u / 4), v, w) * .12 + (mod(v, 3) === 1 ? .052 : 0);
    case "woven":
      return variation * .052 + (mod(u + v, 3) === 0 ? -.044 : .024);
    case "glass":
      return mod(u + 2 * v, 14) < 2 ? .095 : variation * .022 - .012;
    case "soft":
      return grain(Math.floor(u / 3), Math.floor(v / 2), w) * .035 + variation * .018;
    default:
      return grain(Math.floor(u / 3), Math.floor(v / 2), w) * .075 + variation * .034;
  }
}

function normalAxis([x, y, z]) {
  const ax = Math.abs(x), ay = Math.abs(y), az = Math.abs(z);
  return ax >= ay && ax >= az ? 0 : ay >= az ? 1 : 2;
}

export function voxelDetailFactors(count, getPosition, getNormal, material) {
  const point = [], normal = [];
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < count; i++) {
    getPosition(i, point);
    for (let axis = 0; axis < 3; axis++) {
      min[axis] = Math.min(min[axis], point[axis]);
      max[axis] = Math.max(max[axis], point[axis]);
    }
  }

  const size = Math.max(max[0] - min[0], max[1] - min[1], max[2] - min[2]);
  const detail = new Float32Array(count).fill(1);
  if (!(size > 0) || !Number.isFinite(size)) return detail;

  const bins = 8192, stride = bins + 1;
  const scale = bins / size;
  const keys = new Float64Array(count);
  const adjacentFaces = new Map();
  const axes = new Uint8Array(count);
  for (let i = 0; i < count; i++) {
    getPosition(i, point);
    getNormal(i, normal);
    const axis = normalAxis(normal);
    axes[i] = axis;
    if (Math.abs(normal[axis]) < .985) continue;
    const x = Math.round((point[0] - min[0]) * scale);
    const y = Math.round((point[1] - min[1]) * scale);
    const z = Math.round((point[2] - min[2]) * scale);
    const key = keys[i] = (x * stride + y) * stride + z;
    adjacentFaces.set(key, (adjacentFaces.get(key) ?? 0) | (1 << axis));
  }

  // Smaller articulated parts use fewer repeat tiles, so eyes and fasteners
  // keep their silhouette colors. Broad faces have room for surface grain.
  const grid = Math.min(42, Math.max(6, Math.sqrt(count) / 2.4)) / size;
  const patternStrength = Math.min(1, count / 220);
  for (let i = 0; i < count; i++) {
    getPosition(i, point);
    getNormal(i, normal);
    const axis = axes[i];
    const tangent = axis === 0 ? 2 : 0;
    const vertical = axis === 1 ? 2 : 1;
    const u = Math.floor((point[tangent] - min[tangent]) * grid + .001);
    const v = Math.floor((point[vertical] - min[vertical]) * grid + .001);
    const w = Math.floor((point[axis] - min[axis]) * grid / 4);
    const edge = Math.abs(normal[axis]) >= .985 && (adjacentFaces.get(keys[i]) & ~(1 << axis));
    const bevel = edge ? .041 + Math.max(0, normal[1]) * .045 + Math.max(0, normal[2]) * .021 : -.016;
    const softness = material === "soft" ? .55 : 1;
    const shade = softness * bevel + patternStrength * pattern(material, u, v, w);
    // Keep a small tonal palette so repeated faces remain cheap to encode.
    detail[i] = 1 + Math.round(shade * 32) / 32;
  }
  return detail;
}
