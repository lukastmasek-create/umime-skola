#!/usr/bin/env node
// Run from the repository root with the offline GLTF-Transform and Draco
// packages installed in VOXEL_TOOLS (or in the usual Node resolution path).
// Pass source GLBs to rebuild them; --output DIR mirrors paths under public/.
// --compress-only packs GLBs already produced by the arcade art generator.
// --finish-only updates the shading of shipped GLBs without voxelizing again.
import { copyFile, mkdir, rename, stat } from "node:fs/promises";
import { createRequire } from "node:module";
import { basename, dirname, join, relative, resolve } from "node:path";
import { voxelSurface } from "./surface.mjs";
import { finishVoxelDocument } from "./finish.mjs";

const require = process.env.VOXEL_TOOLS
  ? createRequire(resolve(process.env.VOXEL_TOOLS, "package.json"))
  : createRequire(import.meta.url);
const { NodeIO, Accessor, PropertyType, getBounds, VertexLayout } = require("@gltf-transform/core");
const { ALL_EXTENSIONS, KHRDracoMeshCompression } = require("@gltf-transform/extensions");
const { draco, listTextureInfoByMaterial, prune } = require("@gltf-transform/functions");
const draco3d = require("draco3dgltf");

const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).setVertexLayout(VertexLayout.SEPARATE);
io.registerDependencies({
  "draco3d.decoder": await draco3d.createDecoderModule(),
  "draco3d.encoder": await draco3d.createEncoderModule(),
});

function readAttribute(accessor) {
  const size = accessor.getElementSize();
  if (!accessor.getNormalized()) return { values: accessor.getArray(), size };
  const values = new Float32Array(accessor.getCount() * size);
  const item = [];
  for (let i = 0; i < accessor.getCount(); i++) values.set(accessor.getElement(i, item), i * size);
  return { values, size };
}

function addAccessor(doc, buffer, type, values, normalized = false) {
  return doc.createAccessor().setType(type).setBuffer(buffer).setArray(values).setNormalized(normalized);
}

function rebuildPrimitive(doc, primitive, spacing, buffer, maxCells) {
  const position = primitive.getAttribute("POSITION");
  if (!position || primitive.getMode() !== 4) throw new Error("Expected a triangle mesh");
  const material = primitive.getMaterial();
  const attributes = {};
  for (const name of primitive.listSemantics()) {
    if (name === "POSITION" || name === "NORMAL" || name === "TANGENT") continue;
    if (name.startsWith("TEXCOORD_") && !(material && listTextureInfoByMaterial(material).length)) continue;
    attributes[name] = readAttribute(primitive.getAttribute(name));
  }
  const targets = new Map();
  primitive.listTargets().forEach((target, index) => {
    for (const name of target.listSemantics()) {
      const key = `target_${index}_${name}`;
      attributes[key] = readAttribute(target.getAttribute(name));
      targets.set(key, { target, name });
    }
  });
  const voxel = voxelSurface(position.getArray(), primitive.getIndices()?.getArray(), spacing, attributes, maxCells);
  if (!voxel) return 0;
  for (const name of primitive.listSemantics()) primitive.setAttribute(name, null);
  const sizeToType = [Accessor.Type.SCALAR, Accessor.Type.VEC2, Accessor.Type.VEC3, Accessor.Type.VEC4];
  for (const [name, values] of Object.entries(voxel.attributes)) {
    const size = attributes[name]?.size ?? 3;
    const type = sizeToType[size - 1];
    let array;
    if (name.startsWith("JOINTS_")) array = Uint16Array.from(values);
    else if (name.startsWith("COLOR_")) array = Uint8Array.from(values, (v) => Math.round(Math.max(0, Math.min(1, v)) * 255));
    else array = Float32Array.from(values);
    const accessor = addAccessor(doc, buffer, type, array, name.startsWith("COLOR_"));
    const morph = targets.get(name);
    if (morph) morph.target.setAttribute(morph.name, accessor);
    else primitive.setAttribute(name, accessor);
  }
  const IndexArray = voxel.attributes.POSITION.length / 3 <= 65535 ? Uint16Array : Uint32Array;
  primitive.setIndices(addAccessor(doc, buffer, Accessor.Type.SCALAR, IndexArray.from(voxel.indices)));
  return voxel.voxelCount;
}

async function rebuild(file, output) {
  const document = await io.read(file);
  const detail = !compressOnly && !finishOnly ? rebuildDocument(document, file) : null;
  const finished = finishVoxelDocument(document, Accessor);
  if (finishOnly && !finished && file === output) {
    console.log(`${relative(process.cwd(), file)}  finish already applied or no triangle normals`);
    return;
  }
  const path = resolve(output);
  await mkdir(dirname(path), { recursive: true });
  // Keep the original readable until the entire replacement is written.
  const temp = join(dirname(path), "." + basename(path) + ".tmp.glb");
  if (finishOnly && !finished) {
    await copyFile(file, temp);
  } else {
    await document.transform(prune({ propertyTypes: [PropertyType.ACCESSOR], keepAttributes: true, keepSolidTextures: true }));
    if (finishOnly) {
      // The high-level draco() transform welds vertices first. Retain the
      // authored vertices and morph-target indexing for this shading-only pass.
      document.createExtension(KHRDracoMeshCompression).setRequired(true).setEncoderOptions({
        method: KHRDracoMeshCompression.EncoderMethod.EDGEBREAKER,
        encodeSpeed: 6, decodeSpeed: 6,
        quantizationBits: { POSITION: 16, COLOR: 12 },
      });
    } else {
      await document.transform(draco({ encodeSpeed: 6, decodeSpeed: 6, quantizePosition: 16, quantizeColor: 12 }));
    }
    await io.write(temp, document);
  }
  await rename(temp, path);
  const counts = detail ? `  ${detail.voxels} voxels / ${detail.triangles} tris / ${detail.materials} materials` : "";
  console.log(`${relative(process.cwd(), path)}  ${Math.round((await stat(path)).size / 1024)} KiB${counts}`);
}

function rebuildDocument(document, file) {
  const root = document.getRoot();
  const scene = root.getDefaultScene() ?? root.listScenes()[0];
  const { min, max } = getBounds(scene);
  const isProfileModel = /[\\/]avatars-3d[\\/]/.test(file);
  const isSettlement = /[\\/](mestecko3d|mesto3d)[\\/]/.test(file);
  const grid = isProfileModel ? 112 : isSettlement || root.listSkins().length ? 72 : 54;
  const worldSpacing = Math.max(...max.map((v, axis) => v - min[axis])) / grid;
  const meshScales = new Map();
  for (const node of root.listNodes()) {
    const mesh = node.getMesh();
    if (!mesh) continue;
    const scale = Math.max(...node.getWorldScale().map(Math.abs));
    meshScales.set(mesh, Math.max(scale, meshScales.get(mesh) ?? 0));
  }
  const buffer = root.listBuffers()[0];
  let voxels = 0;
  let triangles = 0;
  const materials = new Set();
  for (const mesh of root.listMeshes()) {
    const scale = meshScales.get(mesh) || 1;
    for (const primitive of mesh.listPrimitives()) {
      voxels += rebuildPrimitive(document, primitive, worldSpacing / scale, buffer, isProfileModel ? grid : 96);
      if (isProfileModel) {
        triangles += (primitive.getIndices()?.getCount() ?? primitive.getAttribute("POSITION").getCount()) / 3;
        materials.add(primitive.getMaterial());
      }
    }
  }

  for (const material of root.listMaterials()) {
    if (material.getExtension("KHR_materials_transmission")) continue;
    material.setRoughnessFactor(Math.max(.68, material.getRoughnessFactor()));
    material.getExtension("KHR_materials_clearcoat")?.setClearcoatFactor(.08);
  }

  if (!isProfileModel) return null;
  const detail = { grid, voxels, triangles, materials: materials.size };
  root.setExtras({ ...root.getExtras(), ucimeProfileVoxelDetail: detail });
  return detail;
}

const args = process.argv.slice(2);
const compressOnly = args[0] === "--compress-only";
const finishOnly = args[0] === "--finish-only";
if (compressOnly || finishOnly) args.shift();
const destination = args[0] === "--output" ? args.splice(0, 2)[1] : null;
if (!args.length) throw new Error("Pass one or more .glb files from public/");
for (const file of args) {
  const path = resolve(file);
  await rebuild(path, destination ? resolve(destination, relative("public", path)) : path);
}
