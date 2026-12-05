// Bake a restrained, directional voxel finish into existing base colors.
// Uses the authored normals and keeps the model's topology and material bindings.
import { voxelDetailFactors, voxelDetailMaterial } from "./detail.mjs";

const FINISH_VERSION = 2;

export function voxelFaceTint(x, y, z, strength, out) {
  const directional = 1 + strength * (-.055 + .10 * y + .048 * z - .045 * x);
  const warmth = strength * (.018 * y + .007 * z);
  out[0] = directional + warmth;
  out[1] = directional;
  out[2] = directional - warmth;
}

export function finishVoxelDocument(document, Accessor) {
  const root = document.getRoot();
  const extras = root.getExtras();
  if (extras.ucimeVoxelFinish >= FINISH_VERSION) return false;
  const needsFaceLighting = extras.ucimeVoxelFinish !== 1;

  const normal = [];
  const color = [];
  const faceTint = [1, 1, 1];
  let finished = 0;
  for (const mesh of root.listMeshes()) {
    for (const primitive of mesh.listPrimitives()) {
      const positions = primitive.getAttribute("POSITION");
      const normals = primitive.getAttribute("NORMAL");
      if (primitive.getMode() !== 4 || !normals?.getCount() || !positions) continue;

      const existing = primitive.getAttribute("COLOR_0");
      const size = existing?.getElementSize() ?? 3;
      const count = normals.getCount();
      if (existing && existing.getCount() !== count) throw Error("Inconsistent vertex colors");
      const data = size === 4 ? new Float32Array(count * size) : new Uint8Array(count * size);
      const material = primitive.getMaterial();
      const transparent = material?.getAlphaMode() === "BLEND" || material?.getExtension("KHR_materials_transmission");
      const emission = material?.getEmissiveFactor() ?? [0, 0, 0];
      const emissive = material?.getEmissiveTexture() || Math.max(...emission) > .12;
      const optical = !!(transparent || emissive);
      const strength = optical ? .4 : 1;
      const profile = voxelDetailMaterial(material?.getName(), material?.getMetallicFactor(), optical, !!material?.getBaseColorTexture());
      const detail = voxelDetailFactors(count, (i, dst) => positions.getElement(i, dst), (i, dst) => normals.getElement(i, dst), profile);

      for (let i = 0; i < count; i++) {
        const [x, y, z] = normals.getElement(i, normal);
        if (existing) existing.getElement(i, color);
        if (needsFaceLighting) voxelFaceTint(x, y, z, strength, faceTint);
        const finish = 1 + (detail[i] - 1) * (optical ? .65 : 1);
        const offset = i * size;
        for (let channel = 0; channel < 3; channel++) {
          const original = existing ? color[channel] : 1;
          const value = Math.max(0, Math.min(1, original * faceTint[channel] * finish));
          data[offset + channel] = size === 4 ? value : Math.round(255 * value);
        }
        if (size === 4) data[offset + 3] = color[3];
      }

      const buffer = (existing ?? normals).getBuffer() ?? root.listBuffers()[0];
      const accessor = document.createAccessor()
        .setType(size === 4 ? Accessor.Type.VEC4 : Accessor.Type.VEC3)
        .setArray(data).setNormalized(size === 3).setBuffer(buffer);
      primitive.setAttribute("COLOR_0", accessor);
      finished++;
    }
  }

  if (finished) root.setExtras({ ...extras, ucimeVoxelFinish: FINISH_VERSION });
  return finished > 0;
}
