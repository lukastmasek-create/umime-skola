import { BoxGeometry, type BufferGeometry } from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

function combine(parts: BoxGeometry[]) {
  const mesh = mergeGeometries(parts)!;
  for (const part of parts) part.dispose();
  return mesh;
}

/** Rows of hard-edged cells with a circular or hollow cross-section in XZ. */
export function voxelDisc(radius: number, height: number, divisions = 8, innerRadius = 0): BufferGeometry {
  const cell = radius / (divisions + .5);
  const rows: BoxGeometry[] = [];
  for (let z = -divisions; z <= divisions; z++) {
    const limit = Math.floor(Math.sqrt(divisions * divisions - z * z));
    const gap = Math.ceil(Math.sqrt(Math.max(0, (innerRadius / cell) ** 2 - z * z)));
    if (gap === 0) rows.push(new BoxGeometry((limit * 2 + 1) * cell, height, cell).translate(0, 0, z * cell));
    else if (limit >= gap) {
      const row = (limit - gap + 1) * cell;
      const center = (limit + gap) * cell / 2;
      for (const side of [-1, 1]) rows.push(new BoxGeometry(row, height, cell).translate(side * center, 0, z * cell));
    }
  }
  return combine(rows);
}

/** Fixed-grid ellipsoids whose surfaces keep the steps under animation. */
export function voxelEllipsoid(rx: number, ry: number, rz: number, divisions = 6, upper = false): BufferGeometry {
  const dx = rx / (divisions + .5), dy = ry / (divisions + .5), dz = rz / (divisions + .5);
  const rows: BoxGeometry[] = [];
  for (let y = upper ? 0 : -divisions; y <= divisions; y++) {
    for (let z = -divisions; z <= divisions; z++) {
      const cross = divisions * divisions - y * y - z * z;
      if (cross < 0) continue;
      const span = (Math.floor(Math.sqrt(cross)) * 2 + 1) * dx;
      rows.push(new BoxGeometry(span, dy, dz).translate(0, (y + (upper ? .5 : 0)) * dy, z * dz));
    }
  }
  return combine(rows);
}

/** Build a shallow 3D symbol from runs of filled cells. */
export function voxelGlyph(lines: readonly string[], size: number, depth: number): BufferGeometry {
  const cell = size / lines[0].length;
  const rows: BoxGeometry[] = [];
  lines.forEach((line, y) => {
    for (const match of line.matchAll(/#+/g)) {
      const width = match[0].length;
      const x = match.index ?? 0;
      rows.push(new BoxGeometry(width * cell, cell, depth)
        .translate(((x + width * .5) - line.length * .5) * cell, (lines.length * .5 - y - .5) * cell, 0));
    }
  });
  return combine(rows);
}
