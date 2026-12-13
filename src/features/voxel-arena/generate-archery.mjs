// Run from this directory with sculta-3d@0.4.6 on PATH: node generate-archery.mjs
// Keep model coordinates in Three.js axes by consuming Sculta's raw OBJ positions.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync, unlinkSync, rmdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const designs = {
  limb: 'box(1, 1, 1) | bevel("vertical", 0.16) | rot(90, 0, 0)',
  bracer: 'box(0.34, 0.32, 0.38) | bevel("vertical", 0.065)',
  jewel: 'cyl(0.115, 0.14, segs=8) | bevel("top_rim", 0.045)',
  ferrule: 'cyl(0.145, 0.11, segs=8) | bevel("top_rim", 0.025) | rot(90, 0, 0)',
  lantern: 'box(0.65, 0.65, 0.95) | bevel("vertical", 0.15) | rot(90, 0, 0)',
};
const dir = mkdtempSync(join(tmpdir(), "archery-"));
const geometry = {};
for (const [name, design] of Object.entries(designs)) {
  const path = join(dir, name + ".obj");
  execFileSync("sculta", ["eval", "--out", path], { input: name + " = " + design });
  const positions = [], indices = [];
  for (const line of readFileSync(path, "utf8").split("\n")) {
    const [kind, ...values] = line.trim().split(/\s+/);
    if (kind === "v") positions.push(...values.map(Number));
    // These designs have convex OBJ faces, including octagonal caps.
    if (kind === "f") {
      const face = values.map(value => Number(value.split("/")[0]) - 1);
      for (let i = 2; i < face.length; i++) indices.push(face[0], face[i - 1], face[i]);
    }
  }
  geometry[name] = { positions, indices };
  unlinkSync(path);
}
rmdirSync(dir);
writeFileSync("archery-meshes.json", JSON.stringify(geometry) + "\n");
