// Run from this directory with sculta-3d@0.4.6 on PATH: node generate-models.mjs
// Keep model coordinates in Three.js axes by consuming Sculta's raw OBJ positions.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync, unlinkSync, rmdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const designs = {
  duct: "cyl(0.58, 0.32, segs=12) | cut(cyl(0.41, 0.6, segs=12))",
  turbine: "gear(10, module=0.062, h=0.14, bore=0.095)",
  shoe: "box(0.46, 0.28, 0.76) | bevel(vertical, 0.09)",
  beacon: "cyl(0.38, 0.75, segs=8) | bevel(top_rim, 0.09) | rot(90, 0, 0)",
};
const dir = mkdtempSync(join(tmpdir(), "uhni-"));
const geometry = {};
for (const [name, design] of Object.entries(designs)) {
  const path = join(dir, name + ".obj");
  execFileSync("sculta", ["eval", "--out", path], { input: name + " = " + design });
  const positions = [], indices = [];
  for (const line of readFileSync(path, "utf8").split("\n")) {
    const [kind, ...values] = line.trim().split(/\s+/);
    if (kind === "v") positions.push(...values.map(Number));
    if (kind === "f") indices.push(...values.map(value => Number(value.split("/")[0]) - 1));
  }
  geometry[name] = { positions, indices };
  unlinkSync(path);
}
rmdirSync(dir);
writeFileSync("sculta-meshes.json", JSON.stringify(geometry) + "\n");
