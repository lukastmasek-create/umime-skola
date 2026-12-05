// Rebuild triangle surfaces on a voxel grid. Geometry stays in the source
// coordinate system so joint pivots, map footprints and attachment points work.
const AXES = [0, 1, 2];
const MIDPOINT = (a, b) => a.map((v, axis) => (v + b[axis]) * .5);

function barycentric(point, a, b, c) {
  const ab = b.map((v, axis) => v - a[axis]);
  const ac = c.map((v, axis) => v - a[axis]);
  const ap = point.map((v, axis) => v - a[axis]);
  const dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
  const d00 = dot(ab, ab), d01 = dot(ab, ac), d11 = dot(ac, ac);
  const d20 = dot(ap, ab), d21 = dot(ap, ac);
  const det = d00 * d11 - d01 * d01;
  if (det <= Number.EPSILON * d00 * d11) return [1, 0, 0];
  const v = (d11 * d20 - d01 * d21) / det;
  const w = (d00 * d21 - d01 * d20) / det;
  const weights = [Math.max(0, 1 - v - w), Math.max(0, v), Math.max(0, w)];
  const sum = weights[0] + weights[1] + weights[2];
  return weights.map((weight) => weight / sum);
}

function blend(attribute, vertices, weights, output) {
  const { values, size } = attribute;
  for (let i = 0; i < size; i++) {
    output.push(vertices.reduce((sum, index, corner) => sum + values[index * size + i] * weights[corner], 0));
  }
}

function blendSkin(joints, weights, vertices, bary, outputs) {
  const influences = new Map();
  vertices.forEach((v, corner) => {
    for (let i = 0; i < 4; i++) {
      const joint = joints.values[v * 4 + i];
      const weight = weights.values[v * 4 + i] * bary[corner];
      influences.set(joint, (influences.get(joint) ?? 0) + weight);
    }
  });
  const closest = [...influences].sort((a, b) => b[1] - a[1]).slice(0, 4);
  const total = closest.reduce((sum, [, weight]) => sum + weight, 0);
  for (let i = 0; i < 4; i++) {
    outputs.JOINTS_0.push(closest[i]?.[0] ?? 0);
    outputs.WEIGHTS_0.push(total ? (closest[i]?.[1] ?? 0) / total : Number(i === 0));
  }
}

export function voxelSurface(positions, indices, spacing, attributes = {}, maxCells = 96) {
  const low = [Infinity, Infinity, Infinity], high = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < positions.length; i += 3) {
    for (const axis of AXES) {
      low[axis] = Math.min(low[axis], positions[i + axis]);
      high[axis] = Math.max(high[axis], positions[i + axis]);
    }
  }
  const span = high.map((value, axis) => value - low[axis]);
  const largest = Math.max(...span);
  if (!Number.isFinite(largest) || largest < 1e-10) return null;

  // Refine small parts independently to keep eyes, buckles and trims readable.
  const unit = Math.min(spacing, largest / 7);
  const size = span.map((length) => Math.max(1, Math.min(maxCells, Math.round(length / unit))));
  const step = span.map((length, axis) => Math.max(length, unit * .035) / size[axis]);
  const origin = low.map((value, axis) => value - (step[axis] * size[axis] - span[axis]) * .5);
  const dims = size.map((value) => value + 2);
  const stride = [1, dims[0], dims[0] * dims[1]];
  const samples = new Int32Array(dims[0] * dims[1] * dims[2]);
  const occupied = [];
  const length = indices?.length ?? positions.length / 3;
  const vertexId = (i) => indices?.[i] ?? i;
  const vertex = (i) => AXES.map((axis) => positions[3 * vertexId(i) + axis]);
  const gridPositions = new Float32Array(positions.length);
  for (let i = 0; i < positions.length; i++) {
    const axis = i % 3;
    gridPositions[i] = (positions[i] - origin[axis]) / step[axis];
  }
  const gridVertex = (i) => AXES.map((axis) => gridPositions[3 * vertexId(i) + axis]);
  const distance = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;

  function stamp(x, y, z, triangle) {
    const cell = 1 + Math.max(0, Math.min(size[0] - 1, Math.floor(x)))
      + stride[1] * (1 + Math.max(0, Math.min(size[1] - 1, Math.floor(y))))
      + stride[2] * (1 + Math.max(0, Math.min(size[2] - 1, Math.floor(z))));
    if (!samples[cell]) {
      occupied.push(cell);
      samples[cell] = triangle + 1;
    }
  }

  // Subdivide in grid units. Long thin triangles and open surfaces are sampled
  // as well as solid volumes, including capes and individual glass panes.
  function sample(a, b, c, triangle) {
    const ab = distance(a, b), bc = distance(b, c), ca = distance(c, a);
    if (Math.max(ab, bc, ca) <= .72) {
      stamp(a[0], a[1], a[2], triangle);
      stamp(b[0], b[1], b[2], triangle);
      stamp(c[0], c[1], c[2], triangle);
      stamp((a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3, (a[2] + b[2] + c[2]) / 3, triangle);
      return;
    }
    if (ab >= bc && ab >= ca) {
      const m = MIDPOINT(a, b);
      sample(a, m, c, triangle);
      sample(m, b, c, triangle);
    } else if (bc >= ca) {
      const m = MIDPOINT(b, c);
      sample(a, b, m, triangle);
      sample(a, m, c, triangle);
    } else {
      const m = MIDPOINT(c, a);
      sample(a, b, m, triangle);
      sample(m, b, c, triangle);
    }
  }

  for (let i = 0; i < length; i += 3) {
    sample(gridVertex(i), gridVertex(i + 1), gridVertex(i + 2), i);
  }

  // Omit faces sealed inside a closed shell. Open geometry stays double-sided.
  // Some props are assembled from separate panels, so retain every connection
  // to the exterior rather than assuming the input is watertight.
  const air = new Uint8Array(samples.length);
  const queue = new Int32Array(samples.length);
  let tail = 1;
  air[0] = 1;
  for (let head = 0; head < tail; head++) {
    const cell = queue[head];
    const x = cell % dims[0], y = Math.floor(cell / dims[0]) % dims[1], z = Math.floor(cell / stride[2]);
    for (const [axis, coord] of [[0, x], [1, y], [2, z]]) {
      for (const sign of [-1, 1]) {
        if (coord + sign < 0 || coord + sign >= dims[axis]) continue;
        const next = cell + sign * stride[axis];
        if (air[next] || samples[next]) continue;
        air[next] = 1;
        queue[tail++] = next;
      }
    }
  }

  const output = { POSITION: [], NORMAL: [], ...Object.fromEntries(Object.keys(attributes).map((key) => [key, []])) };
  const faces = [];
  const editable = Object.keys(attributes).filter((key) => key !== "JOINTS_0" && key !== "WEIGHTS_0");
  const skinned = attributes.JOINTS_0 && attributes.WEIGHTS_0;
  const simple = !editable.length && !skinned;
  if (simple) output.COLOR_0 = [];

  for (const axis of AXES) {
    const u = (axis + 1) % 3, v = (axis + 2) % 3;
    for (const sign of [-1, 1]) {
      const normal = AXES.map((j) => j === axis ? sign : 0);
      const visible = new Uint8Array(samples.length);
      for (const cell of occupied) {
        if (!air[cell + sign * stride[axis]]) continue;
        const hash = (Math.imul(cell, 2654435761) >>> 24) % 16;
        // Sparse highlights in otherwise even planes keep the scale of the
        // grid visible across flat stone, metal and cloth.
        visible[cell] = !simple || hash > 3 ? 1 : hash % 2 + 2;
      }
      for (const cell of occupied) {
        const color = visible[cell];
        if (!color) continue;
        const grid = [cell % dims[0] - 1, Math.floor(cell / dims[0]) % dims[1] - 1, Math.floor(cell / stride[2]) - 1];
        let width = 1, height = 1;
        if (simple) {
          while (visible[cell + width * stride[u]] === color) width++;
          rows: while (visible[cell + height * stride[v]] === color) {
            for (let col = 1; col < width; col++) {
              if (visible[cell + height * stride[v] + col * stride[u]] !== color) break rows;
            }
            height++;
          }
        }
        for (let row = 0; row < height; row++) {
          for (let col = 0; col < width; col++) visible[cell + row * stride[v] + col * stride[u]] = 0;
        }
        const start = output.POSITION.length / 3;
        const i = samples[cell] - 1;
        const source = simple ? null : [vertexId(i), vertexId(i + 1), vertexId(i + 2)];
        const triangle = simple ? null : [vertex(i), vertex(i + 1), vertex(i + 2)];
        const corners = sign > 0 ? [[0, 0], [width, 0], [width, height], [0, height]]
          : [[0, height], [width, height], [width, 0], [0, 0]];
        for (const [s, t] of corners) {
          const p = grid.map((j, k) => origin[k] + j * step[k]);
          p[u] += s * step[u];
          p[v] += t * step[v];
          if (sign > 0) p[axis] += step[axis];
          output.POSITION.push(...p);
          output.NORMAL.push(...normal);
          if (simple) {
            const tint = color === 1 ? .97 : color === 2 ? .82 : .89;
            output.COLOR_0.push(tint, tint, tint);
          } else {
            const weights = barycentric(p, ...triangle);
            for (const key of editable) blend(attributes[key], source, weights, output[key]);
            if (skinned) blendSkin(attributes.JOINTS_0, attributes.WEIGHTS_0, source, weights, output);
          }
        }
        faces.push(start, start + 1, start + 2, start, start + 2, start + 3);
      }
    }
  }
  return { attributes: output, indices: faces, voxelCount: occupied.length };
}
