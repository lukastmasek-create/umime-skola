// Run from this directory with sculta-3d@0.4.6 on PATH: node generate-models.mjs
// Keep model coordinates in Three.js axes by consuming Sculta's raw OBJ positions.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ShapeUtils, Vector2, Vector3 } from "three";

const designs = {
  duct: "cyl(0.58, 0.32, segs=12) | cut(cyl(0.41, 0.6, segs=12))",
  turbine: "gear(10, module=0.062, h=0.14, bore=0.095)",
  shoe: "box(0.46, 0.28, 0.76) | bevel(vertical, 0.09)",
  beacon: "cyl(0.38, 0.75, segs=8) | bevel(top_rim, 0.09) | rot(90, 0, 0)",
};

// OBJ faces aren't triangle lists. Project each polygon separately onto its
// largest plane, then restore its original winding (including the bore wall).
function appendFace(name, face, vertices, indices) {
  const points = face.map(i => vertices[i]);
  if (face.length < 3 || points.some(p => !p)) throw new Error(`${name}: invalid OBJ face`);
  const normal = new Vector3();
  for (let i = 0; i < points.length; i++) {
    normal.add(new Vector3().crossVectors(points[i], points[(i + 1) % points.length]));
  }
  if (normal.lengthSq() < 1e-20) throw new Error(`${name}: degenerate face`);
  if (face.length === 3) {
    indices.push(...face);
    return;
  }
  const abs = normal.toArray().map(Math.abs);
  const axis = abs.indexOf(Math.max(...abs));
  const contour = points.map(p => new Vector2(p.getComponent((axis + 1) % 3), p.getComponent((axis + 2) % 3)));
  const triangles = ShapeUtils.triangulateShape(contour, []);
  if (triangles.length !== face.length - 2) throw new Error(`${name}: incomplete triangulation`);
  for (const [a, b, c] of triangles) {
    const area = ShapeUtils.area([contour[a], contour[b], contour[c]]);
    if (Math.abs(area) < 1e-10) throw new Error(`${name}: degenerate triangle`);
    if (area * normal.getComponent(axis) > 0) indices.push(face[a], face[b], face[c]);
    else indices.push(face[a], face[c], face[b]);
  }
}

function readMesh(name, obj) {
  const vertices = [], indices = [];
  for (const line of obj.split("\n")) {
    const [kind, ...values] = line.split("#")[0].trim().split(/\s+/);
    if (kind === "v") {
      const xyz = values.slice(0, 3).map(Number);
      if (xyz.length !== 3 || !xyz.every(Number.isFinite)) throw new Error(`${name}: invalid vertex`);
      vertices.push(new Vector3(...xyz));
    }
    if (kind === "f") {
      const face = values.map(value => {
        const index = Number(value.split("/")[0]);
        return index < 0 ? vertices.length + index : index - 1;
      });
      appendFace(name, face, vertices, indices);
    }
  }
  if (!indices.length) throw new Error(`${name}: empty mesh`);
  return { positions: vertices.flatMap(p => p.toArray()), indices };
}

const dir = mkdtempSync(join(tmpdir(), "uhni-"));
const geometry = {};
try {
  for (const [name, design] of Object.entries(designs)) {
    const path = join(dir, name + ".obj");
    execFileSync("sculta", ["eval", "--out", path], { input: name + " = " + design });
    geometry[name] = readMesh(name, readFileSync(path, "utf8"));
  }
} finally {
  rmSync(dir, { recursive: true, force: true });
}
writeFileSync("sculta-meshes.json", JSON.stringify(geometry) + "\n");
