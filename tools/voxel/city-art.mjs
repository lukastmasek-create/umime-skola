#!/usr/bin/env node
// Render City assets with the same renderer, dimensions and footprint as
// the game. Install @napi-rs/canvas in VOXEL_TOOLS for offline rendering.
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";
import sharp from "sharp";

const require = process.env.VOXEL_TOOLS
  ? createRequire(resolve(process.env.VOXEL_TOOLS, "package.json"))
  : createRequire(import.meta.url);
const { createCanvas } = require("@napi-rs/canvas");
const directory = "public/city/sprites";
const temp = await mkdtemp(join(tmpdir(), "city-voxels-"));
try {
  const compiled = join(temp, "renderer.mjs");
  await build({
    entryPoints: ["src/components/idle/city-render.ts"],
    jsx: "automatic", bundle: true, platform: "node", format: "esm", outfile: compiled,
  });
  const { drawCitySprite } = await import(pathToFileURL(compiled).href);
  const { sprites } = JSON.parse(await readFile(join(directory, "manifest.json"), "utf8"));
  for (const id of sprites) {
    const file = join(directory, id + ".png");
    const { width, height } = await sharp(file).metadata();
    const canvas = createCanvas(width, height);
    drawCitySprite(canvas.getContext("2d"), id, width, height);
    const pixels = canvas.getContext("2d").getImageData(0, 0, width, height).data;
    if (!pixels.some((value, i) => i % 4 === 3 && value >= 200)) throw new Error(`Unpainted City sprite: ${id}`);
    await writeFile(file, canvas.toBuffer("image/png"));
  }
} finally {
  await rm(temp, { recursive: true, force: true });
}
