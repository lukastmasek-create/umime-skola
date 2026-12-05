import * as THREE from "three";
import type { GLTF } from "three/addons/loaders/GLTFLoader.js";
import { createVoxelFigure, type VoxelFormObject } from "@/components/voxel-form";
import { captureVoxelPose, prepareVoxelSurface, type VoxelPose } from "@/components/voxel-morph";
import type { AvatarDef } from "@/lib/avatars";
import { getAvatarModel } from "@/lib/avatars3d";
import { disposeObject, sharedGltfLoader } from "@/lib/three-viewer";

export type RaceWalker = VoxelFormObject & { restPose: VoxelPose; setStride?: (swing: number) => void };

/** Load the same Draco asset as the profile. The race owns and disposes its decoded copy. */
export async function loadRaceAvatar(avatar: string, signal?: AbortSignal): Promise<GLTF | null> {
  const url = getAvatarModel(avatar);
  if (!url || signal?.aborted) return null;
  try {
    const response = await fetch(url, { signal });
    if (!response.ok) return null;
    const data = await response.arrayBuffer();
    if (signal?.aborted) return null;
    const gltf = await sharedGltfLoader().parseAsync(data, THREE.LoaderUtils.extractUrlBase(url));
    if (!signal?.aborted) return gltf;
    disposeObject(gltf.scene);
  } catch {
    // Missing or unavailable GLBs use the detailed voxel figure for this race.
  }
  return null;
}

export function createRaceWalker(avatar: AvatarDef, gltf: GLTF | null, parent: THREE.Group, height: number): RaceWalker {
  if (gltf) {
    const model = gltf.scene;
    const mixer = new THREE.AnimationMixer(model);
    const idle = gltf.animations.find((clip) => clip.name === "klid");
    if (idle) mixer.clipAction(idle).play();
    mixer.setTime(0);

    const bounds = new THREE.Box3().setFromObject(model);
    const size = bounds.max.y - bounds.min.y;
    if (Number.isFinite(size) && size > 0) {
      const fit = new THREE.Group();
      const scale = height / size;
      fit.scale.setScalar(scale);
      fit.position.y = -bounds.min.y * scale;
      fit.add(model);
      const group = new THREE.Group();
      group.add(fit);
      parent.add(group);

      const pose = captureVoxelPose(group, parent);
      if (pose) {
        prepareVoxelSurface(group);
        // The idle clip moves the shoulder pivots. Add the running swing on the rigid arm meshes below them.
        const arms = ["leva", "prava"].map((side, index) => {
          const node = model.getObjectByName(`${avatar.id}_ruka_${side}_model`);
          return node ? { node, rest: node.quaternion.clone(), direction: index === 0 ? 1 : -1 } : null;
        });
        const axis = new THREE.Vector3(1, 0, 0);
        const rotation = new THREE.Quaternion();
        return {
          group,
          stageBounds: {
            radius: Math.hypot(Math.max(Math.abs(bounds.min.x), Math.abs(bounds.max.x)), Math.max(Math.abs(bounds.min.z), Math.abs(bounds.max.z))) * scale,
            bottom: 0,
            top: height,
          },
          restPose: pose,
          capture: () => captureVoxelPose(group, parent) ?? pose,
          animate(time, dt) {
            if (time === 0) mixer.setTime(0);
            else mixer.update(dt);
          },
          setStride(swing) {
            for (const arm of arms) if (arm) {
              rotation.setFromAxisAngle(axis, arm.direction * swing * .38);
              arm.node.quaternion.copy(arm.rest).multiply(rotation);
            }
          },
          dispose() {
            mixer.stopAllAction();
            mixer.uncacheRoot(model);
            group.removeFromParent();
            disposeObject(model);
          },
        };
      }
      group.removeFromParent();
    }
    mixer.stopAllAction();
    mixer.uncacheRoot(model);
    disposeObject(model);
  }
  const figure = createVoxelFigure(avatar, parent, height, { detailed: true, lights: false });
  return { ...figure, restPose: figure.capture() };
}
