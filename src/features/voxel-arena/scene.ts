import * as THREE from "three";
import { getAvatar } from "@/lib/avatars";
import { contactShadow, disposeObject, precompile } from "@/lib/three-viewer";
import { getProfileAvatarForms } from "@/lib/voxel-forms";
import { createVoxelForm, morphStyleForForm, type VoxelFormObject } from "@/components/voxel-form";
import { disposeVoxelMorphPool, startVoxelMorph, type VoxelMorph, type VoxelPose } from "@/components/voxel-morph";
import { createRaceWalker, loadRaceAvatar } from "@/features/zavod-promen/race-avatar";
import { FORM_IDS, type FormId } from "@/features/zavod-promen/track";
import { createArcher } from "./archer";
import { makeLandscape } from "./landscape";
import { modelPart } from "./model-parts";
import { LANE_WIDTH, LANES_PER_SECOND, type Mode } from "./game";
import type { Flight, Impact } from "./flight";
import { createTargets } from "./targets";

export type Frame = {
  time: number;
  delta: number;
  form: FormId;
  lane: number;
  lift: number;
  duck: number;
  still: boolean;
  paused: boolean;
  focus: { target: Flight; tension: number } | null;
  shot: { golden: boolean; target: Flight; progress: number } | null;
  flights: readonly Flight[];
  impact: Impact | null;
};

const VEHICLES = { car: "car", boat: "ship", plane: "plane" } as const;
const HEIGHT = 2.1;


export async function createScene(host: HTMLDivElement, avatarId: string, mode: Mode, signal: AbortSignal) {
  const model = await loadRaceAvatar(avatarId, signal);
  signal.throwIfAborted();

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
  } catch (error) {
    if (model) disposeObject(model.scene);
    throw error;
  }

  const world = new THREE.Scene();
  const fog = new THREE.Fog(0xc3e6dc, 25, 128);
  world.fog = fog;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.65));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.setClearColor(0, 0);

  const camera = new THREE.PerspectiveCamera(54, 1, 0.1, 180);
  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  host.append(canvas);

  const skyLight = new THREE.HemisphereLight(0xfff3df, 0x5c638b, 1.7);
  const key = new THREE.DirectionalLight(0xffe9aa, 2);
  key.position.set(-7, 13, 6);
  const rim = new THREE.DirectionalLight(0xafcfff, 0.85);
  rim.position.set(6, 7, -7);
  world.add(skyLight, key, rim);

  const box = new THREE.BoxGeometry(1, 1, 1);
  const matte = new THREE.MeshStandardMaterial({ roughness: 0.92 });
  const targets = createTargets(world, camera, box, mode);
  const landscapes = new Map<FormId, ReturnType<typeof makeLandscape>>();
  const landscape = (form: FormId) => {
    const cached = landscapes.get(form);
    if (cached) return cached;
    const next = makeLandscape(form, box, matte, mode === "dodge");
    world.add(next.parent);
    landscapes.set(form, next);
    return next;
  };

  const player = new THREE.Group();
  const pivot = new THREE.Group();
  pivot.rotation.y = Math.PI;
  player.add(pivot);
  world.add(player);
  const avatar = getAvatar(avatarId);
  const walker = createRaceWalker(avatar, model, pivot, HEIGHT);
  const forms = getProfileAvatarForms(avatar.id);
  const vehiclePose = { ...walker.restPose, size: HEIGHT, center: new THREE.Vector3(0, walker.restPose.center.y, 0) };
  const shapes = new Map<FormId, VoxelFormObject>([["walk", walker]]);
  const poses = new Map<FormId, VoxelPose>([["walk", walker.restPose]]);
  for (const form of FORM_IDS) {
    if (form === "walk") continue;
    const kind = VEHICLES[form];
    const spec = forms.find((entry) => entry.kind === kind) ?? { kind };
    const shape = createVoxelForm(spec, vehiclePose, pivot, { detailed: true, lights: false });
    shape.group.rotation.y = -Math.PI / 2;
    shape.animate(0, 0);
    shapes.set(form, shape);
    poses.set(form, shape.capture());
  }

  // Profile GLBs have a rigid lower body. Give each foot an independent gait.
  const shoes = mode === "dodge" ? new THREE.InstancedMesh(modelPart("shoe"),
    new THREE.MeshStandardMaterial({ color: 0x33284e, roughness: 0.78 }), 2) : null;
  if (shoes) {
    shoes.frustumCulled = false;
    shoes.visible = false;
    player.add(shoes);
  }
  const foot = new THREE.Object3D();
  let stride = 0;
  let previousLane = 0;
  let lean = 0;
  const contact = contactShadow(1.48, 0.43);
  contact.position.y = -0.032;
  world.add(contact);

  const archer = mode === "archery" ? createArcher(world, targets.position) : null;

  let form: FormId = "walk";
  const start = landscape(form);
  start.animate(0);
  let morph: VoxelMorph | null = null;
  let formTime = 0;
  let contextLost = false;

  const viewport = { width: 1, height: 1 };
  let baseFov = 54;
  const resize = () => {
    const width = Math.max(1, host.clientWidth);
    const height = Math.max(1, host.clientHeight);
    viewport.width = width;
    viewport.height = height;
    camera.aspect = width / height;
    baseFov = camera.aspect < 0.85 ? 65 : 54;
    camera.fov = baseFov;
    const depth = camera.aspect < 0.85 ? 10.1 : 8.3;
    const laneDepth = 5.2 / (camera.aspect * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
    camera.position.set(mode === "archery" ? -1.45 : 0, mode === "archery" ? 3.95 : 4.7, mode === "dodge" ? Math.max(depth, laneDepth) : depth);
    camera.lookAt(0, mode === "archery" ? 2.65 : 2.3, -9);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    renderer.setSize(width, height, false);
  };
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(host);
  resize();

  precompile(renderer, world, camera);
  for (const [id, shape] of shapes) shape.group.visible = id === "walk";
  renderer.render(world, camera);
  host.dataset.rendered = "true";

  const lost = () => {
    contextLost = true;
    host.dataset.rendered = "false";
  };
  const restored = () => {
    contextLost = false;
    host.dataset.rendered = "true";
    resize();
  };
  canvas.addEventListener("webglcontextlost", lost);
  canvas.addEventListener("webglcontextrestored", restored);

  const draw = (frame: Frame) => {
    if (frame.form !== form) {
      morph?.finish();
      morph = null;
      const outgoing = shapes.get(form)!;
      const previous = frame.still ? null : outgoing.capture();
      outgoing.group.visible = false;
      landscape(form).parent.visible = false;
      form = frame.form;
      formTime = 0;
      const incoming = shapes.get(form)!;
      incoming.animate(0, 0);
      incoming.group.visible = true;
      const pose = poses.get(form)!;
      if (previous) {
        morph = startVoxelMorph(pivot, incoming.group, pose, previous, {
          style: form === "walk" ? "cascade" : morphStyleForForm({ kind: VEHICLES[form] }),
          duration: 0.8, castShadow: false, dissolve: { source: outgoing.group },
        });
      }
      const track = landscape(form);
      track.parent.visible = true;
      fog.color.copy(track.mist);
    }

    const delta = frame.paused ? 0 : frame.delta;
    formTime += delta;
    const shape = shapes.get(form)!;
    if (morph && (frame.still || !morph.update(delta))) {
      morph.finish();
      morph = null;
    }
    if (!morph && !frame.still && delta > 0) {
      shape.animate(formTime, delta);
      if (archer) walker.setStride?.(form === "walk" ? 0.24 + (frame.focus?.tension ?? 0) * 0.55 : 0);
    }

    player.position.set(frame.lane * LANE_WIDTH + (mode === "archery" ? 0.35 : 0), frame.lift + (form === "plane" ? 0.5 : 0), 0);
    if (shoes) {
      const turn = delta > 0 ? THREE.MathUtils.clamp((frame.lane - previousLane) / (delta * LANES_PER_SECOND), -1, 1) : 0;
      previousLane = frame.lane;
      lean = frame.still ? 0 : THREE.MathUtils.damp(lean, turn, 14, delta);
      const air = frame.lift / 1.42;
      const run = frame.still ? 0 : (1 - air) * (1 - frame.duck * 0.85);
      stride += delta * (11 + 6 * Math.abs(lean)) * run;
      const swing = Math.sin(stride) * run;
      const walking = form === "walk";
      shoes.visible = walking;
      if (walking) {
        for (let i = 0; i < 2; i++) {
          const side = i ? 1 : -1;
          const kick = Math.max(0, side * Math.cos(stride)) * run;
          foot.position.set(side * (0.28 + frame.duck * 0.1), 0.14 + kick * 0.29 + air * 0.21, side * (0.36 * swing + air * 0.23));
          foot.rotation.x = kick * 0.55;
          foot.updateMatrix();
          shoes.setMatrixAt(i, foot.matrix);
        }
        shoes.instanceMatrix.needsUpdate = true;
        if (!morph) walker.setStride?.(1.28 * swing + lean * 0.5);
      }
      pivot.position.y = walking ? 0.18 + Math.abs(swing) * 0.09 : 0;
      pivot.scale.y = walking ? 0.91 : 1;
      player.scale.y = 1 - frame.duck * 0.52;
      player.rotation.set(frame.still ? 0 : -0.16 * frame.duck + air * 0.1,
        -lean * 0.24, -lean * (form === "plane" ? 0.42 : 0.19));
      contact.scale.setScalar(1 - air * 0.33);
    }
    contact.position.x = player.position.x;
    contact.visible = form !== "plane";
    if (archer) {
      const tension = frame.shot && frame.shot.progress >= 0 ? 0 : frame.focus?.tension ?? 0;
      // Target paths live in screen space. Unproject after adjusting the lens.
      const desired = baseFov - 3.5 * tension;
      const fov = frame.still ? baseFov : THREE.MathUtils.damp(camera.fov, desired, 11, delta);
      if (Math.abs(camera.fov - fov) > 0.001) {
        camera.fov = fov;
        camera.updateProjectionMatrix();
      }
      archer.update(frame, player.position);
      pivot.rotation.y = Math.PI + 0.28 + tension * 0.24;
      player.rotation.z = frame.still ? 0 : tension * 0.045;
    }

    const flight = frame.flights[0];
    if (!frame.still || mode === "dodge") landscape(form).animate(frame.still ? 0 : archer ? formTime : frame.time, flight?.kind === "dodge" ? flight : undefined);
    if (contextLost) return null;
    if (mode === "dodge") {
      // Follow a fraction of the sidestep without rotating the horizon.
      camera.position.x = frame.still ? 0 : frame.lane * 0.48;
      camera.updateMatrixWorld();
    }
    const labels = targets.draw(frame.flights, frame.impact, frame.time, frame.still, viewport);
    renderer.render(world, camera);
    return labels;
  };

  return {
    draw,
    dispose() {
      resizeObserver.disconnect();
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", restored);
      morph?.finish();
      for (const shape of shapes.values()) shape.dispose();
      for (const field of landscapes.values()) field.dispose();
      disposeVoxelMorphPool(world);
      if (shoes) disposeObject(shoes);
      disposeObject(contact);
      targets.dispose();
      box.dispose();
      matte.dispose();
      archer?.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
      delete host.dataset.rendered;
    },
  };
}

export type ArenaScene = Awaited<ReturnType<typeof createScene>>;
