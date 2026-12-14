"use client";

import { prefersReducedMotion } from "@/lib/motion";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { DRACO_DECODER_PATH, getAvatarAccessoryModel } from "@/lib/avatars3d";
import { AVATAR_IDLE_GESTURES, GESTURES, bodySway, resetMotion, type Gesture, type Motion } from "@/components/motion-gestures";
import {
  PATTERNS,
  SLOTS,
  SLOT_MATERIAL,
  TOGGLES,
  TOGGLE_NODE,
  ACCESSORIES,
  type AvatarCustom,
  type AvatarParts,
  type Slot,
} from "@/lib/avatar-custom";
import { legacyEvolutionSpec } from "@/lib/voxel-legacy-characters";
import { playCinematicPhase } from "@/lib/game-fx";
import {cinematicObserver,type CinematicEvent} from "@/lib/character-cinematic";
import type { StageView } from "@/components/stage-view";
import { createProfileStage, type ShowcaseBounds } from "./profile-stage-3d";
import {
  captureVoxelPose, disposeVoxelMorphPool, prepareVoxelSurface, prewarmVoxelMorph, startVoxelMorph, warmVoxelTarget, whenIdle, withFullVoxelSurface,
  type MorphStage, type VoxelMorph, type VoxelMorphStyle, type VoxelPose,
} from "./voxel-morph";
import { compileVoxelForms, createVoxelForm, morphStyleForForm, prewarmVoxelForms, type VoxelFormObject } from "./voxel-form";
import type { AvatarForm } from "@/lib/voxel-forms";

export type FormState = { on: boolean; back: boolean; index?: number; total?: number };

// Vzory se kreslí přímo do materiálu podle polohy na těle (modely nemají UV souřadnice).
// Šedá kopie textury pro přebarvení: jas se natáhne tak, aby světlá místa byla skoro bílá
// a vlastní barva vyšla sytá. Kopie se ukládá k původní textuře, počítá se jen jednou.
function grayMap(tex: THREE.Texture): THREE.Texture {
  const cached = tex.userData.grayMap as THREE.Texture | undefined;
  if (cached) return cached;
  const img = tex.image as CanvasImageSource & { width: number; height: number };
  if (!img?.width) return tex;
  const canvas = document.createElement("canvas");
  canvas.width = img.width;
  canvas.height = img.height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return tex;
  ctx.drawImage(img, 0, 0);
  const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const px = data.data;
  const lum = new Float32Array(px.length / 4);
  for (let i = 0; i < lum.length; i++) lum[i] = 0.2126 * px[i * 4] + 0.7152 * px[i * 4 + 1] + 0.0722 * px[i * 4 + 2];
  const sorted = Float32Array.from(lum).sort();
  const top = Math.max(1, sorted[Math.floor(sorted.length * 0.92)]);
  for (let i = 0; i < lum.length; i++) {
    const v = Math.min(255, (lum[i] / top) * 240);
    px[i * 4] = px[i * 4 + 1] = px[i * 4 + 2] = v;
  }
  ctx.putImageData(data, 0, 0);
  const gray = new THREE.CanvasTexture(canvas);
  gray.flipY = tex.flipY;
  gray.colorSpace = tex.colorSpace;
  gray.wrapS = tex.wrapS;
  gray.wrapT = tex.wrapT;
  gray.channel = tex.channel;
  gray.needsUpdate = true;
  tex.userData.grayMap = gray;
  return gray;
}

function addPattern(mat: THREE.Material) {
  const m = mat as THREE.MeshStandardMaterial;
  const uniforms = { uPat: { value: 0 }, uCol2: { value: new THREE.Color("#ffffff") } };
  m.userData.patternUniforms = uniforms;
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uPat = uniforms.uPat;
    shader.uniforms.uCol2 = uniforms.uCol2;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vObj;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvObj = position;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vObj;\nuniform float uPat;\nuniform vec3 uCol2;")
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        float pm = 0.0;
        if (uPat > 0.5 && uPat < 1.5) pm = step(0.5, fract(vObj.y * 5.0));
        else if (uPat > 1.5 && uPat < 2.5) { vec2 g = fract(vObj.xy * 4.0) - 0.5; pm = 1.0 - step(0.2, length(g)); }
        else if (uPat > 2.5 && uPat < 3.5) pm = mod(floor(vObj.x * 3.5) + floor(vObj.y * 3.5) + floor(vObj.z * 3.5), 2.0);
        else if (uPat > 3.5) pm = smoothstep(0.1, 0.5, 0.5 - length(vObj.xy - vec2(0.0, 0.0)) * 0.9);
        diffuseColor.rgb = mix(diffuseColor.rgb, uCol2, pm);`,
      );
  };
  m.customProgramCacheKey = () => "pattern";
  m.needsUpdate = true;
}

// Kliknutí střídá klipy z Blenderu s pohybem celé postavy (null = klip stačí sám).
const CLICK_REACTIONS: [string, Gesture | null][] = [
  ["radost", GESTURES.jumpSpin],
  ["tanec", null],
  ["salto", null],
  ["pozdrav", GESTURES.bow],
  ["tleskani", GESTURES.cheer],
  ["fandeni", GESTURES.skip],
  ["pirueta", null],
  ["kolo", null],
  ["karate", null],
  ["svaly", GESTURES.stretch],
  ["zpev", GESTURES.sway],
  ["ukloneni", null],
  ["smich", GESTURES.shake],
  ["prekvapeni", null],
  ["robot", null],
  ["pozdrav", GESTURES.hop],
  ["tanec", GESTURES.groove],
];
// Klipy, které si postava občas zahraje sama.
const IDLE_CLIPS = ["pozdrav", "premysleni", "unava", "cteni", "fotka", "tanec", "tleskani"];

// Živá 3D postava: klid ve smyčce, kolem toho náhodná gesta, kliknutí = radost a pokaždé jiná reakce
// (přemet, tanec, úklon, výskok), tažení = otočení, pohyb myši ji nechá koukat za kurzorem.
// Načítá se přes next/dynamic (ProfileAvatar), takže three.js stahuje jen ten, kdo ji vidí.
export default function Avatar3D({
  src,
  label,
  onReady,
  onError,
  custom,
  onParts,
  snapshotRef,
  mood,
  forms,
  formRef,
  morphStyle,
  clickTransforms,
  onTransform,
  onCinematic,
  cinematicAudio = true,
  viewRef,
  maxPixelRatio = 2,
  showcaseStage = false,
  characterId,
  highlightSlot,
}: {
  src: string;
  label: string;
  onReady: () => void;
  onError: () => void;
  custom?: AvatarCustom;
  onParts?: (parts: AvatarParts) => void;
  // Sem se po načtení modelu vloží funkce, která vyfotí portrét postavy (data URL) pro malé ikonky.
  snapshotRef?: { current: (() => string | null) | null };
  // Nálada: „sad“ = po prohře se postava pořád smutně svěšuje (klip smutek), „happy“ = tančí a raduje se.
  mood?: "sad" | "happy";
  // Proměny postavy v předměty, vozidla nebo stavby (lib/voxel-forms), procházejí se postupně a pak zpět.
  // Do formRef se vloží přepínač, který vrací stav po přepnutí: on = proměněná, back = další krok vrátí postavu.
  // který vrací, jestli je postava po přepnutí proměněná.
  forms?: AvatarForm[] | null;
  formRef?: { current: (() => FormState) | null };
  morphStyle?: VoxelMorphStyle;
  // Kliknutí na postavu ji promění (místo radosti), když má svůj tvar; onTransform hlásí nový stav.
  clickTransforms?: boolean;
  onTransform?: (state: FormState) => void;
  onCinematic?: (event:CinematicEvent)=>void;
  cinematicAudio?: boolean;
  // Volitelné ovládání pohledu zvenku (zoom, otočení, reset), viz stage-view.ts.
  viewRef?: { current: StageView | null };
  // Strop poměru pixelů vykreslování (výchozí 2, jako dřív).
  maxPixelRatio?: number;
  showcaseStage?: boolean;
  characterId?: string;
  // Část postavy, která jemně pulzuje svitem (materiály podle SLOT_MATERIAL); null = nic.
  highlightSlot?: Slot | null;
}) {
  const box = useRef<HTMLDivElement>(null);
  const ratioRef = useRef(maxPixelRatio);
  const applyRatioRef = useRef<() => void>(() => {});
  useEffect(() => {
    ratioRef.current = maxPixelRatio;
    applyRatioRef.current();
  }, [maxPixelRatio]);
  const highlightRef = useRef<Slot | null>(highlightSlot ?? null);
  useEffect(() => {
    highlightRef.current = highlightSlot ?? null;
  }, [highlightSlot]);
  const moodRef = useRef(mood);
  useEffect(() => {
    moodRef.current = mood;
  }, [mood]);
  // Callbacky v refu, aby se scéna nestavěla znovu při každém renderu rodiče.
  const handlers = useRef({ onReady, onError, onParts, onTransform, onCinematic, cinematicAudio, clickTransforms, morphStyle });
  useEffect(() => {
    handlers.current = { onReady, onError, onParts, onTransform, onCinematic, cinematicAudio, clickTransforms, morphStyle };
  });
  // Úpravy vzhledu se použijí bez nového sestavení scény.
  const formSpec = useRef(forms);
  useEffect(() => {
    formSpec.current = forms;
  }, [forms]);
  const customRef = useRef(custom);
  const applyRef = useRef<(c: AvatarCustom | undefined) => void>(() => {});
  useEffect(() => {
    customRef.current = custom;
    applyRef.current(custom);
  }, [custom]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let disposed = false;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      handlers.current.onError(); // bez WebGL zůstane SVG avatar
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, ratioRef.current));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NeutralToneMapping; // stejný vzhled jako rendery z Blenderu
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.touchAction = "pan-y";
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = 0.8;
    const key = new THREE.DirectionalLight(0xfff1dc, 2.2);
    key.position.set(-2.5, 4, 4);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.radius = 6;
    key.shadow.bias = -0.0005;
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xdfe8ff, 1.2);
    rim.position.set(2, 3, -4);
    scene.add(rim);
    const ground = new THREE.Mesh(new THREE.CircleGeometry(1.4, 48), new THREE.ShadowMaterial({ opacity: 0.16 }));
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    const camera = new THREE.PerspectiveCamera(showcaseStage ? 34 : 30, 1, 0.1, 60);
    const presentation = showcaseStage ? createProfileStage(scene,camera,characterId) : null;
    if(presentation){ground.position.y=.008;const fill=new THREE.DirectionalLight('#c3b4ff',.65);fill.position.set(4,2,2);scene.add(fill);}
    let avatarBounds:ShowcaseBounds = {radius:.8,bottom:0,top:1.9};
    const stageBounds=(b:ShowcaseBounds):ShowcaseBounds=>({radius:b.radius,bottom:b.bottom+.9,top:b.top+.9});
    camera.position.set(0, 1.2, 5.1);
    camera.lookAt(0, 1.02, 0);
    let framing: { width: number; height: number; center: number } | null = null;
    // Zoom = přiblížení (1 = výchozí záběr): vzdálenost kamery od cíle se dělí zoomem.
    const ZOOM_MIN = 0.7;
    const ZOOM_MAX = 1.6;
    let camBase = { cy: 1.2, dist: 5.1, ty: 1.02 };
    let zoomGoal = 1;
    let zoomShown = 1;
    const applyCamera = () => {
      if(presentation){presentation.update(0,false,zoomShown,undefined,true);return;}
      camera.position.set(0, camBase.ty + (camBase.cy - camBase.ty) / zoomShown, camBase.dist / zoomShown);
      camera.lookAt(0, camBase.ty, 0);
    };
    const frameModel = () => {
      if (!framing) return;
      const halfFov = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const distance = Math.max(5.1, framing.height / (1.72 * halfFov), framing.width / (1.75 * halfFov * Math.max(.25, camera.aspect)));
      const center = Math.max(1.02, framing.center);
      camBase = { cy: center + .18, dist: distance, ty: center };
      applyCamera();
    };

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = el;
      // A hidden profile tab has no viewport. Keep the last valid projection until it returns.
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      frameModel();
      camera.updateProjectionMatrix();
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(el);
    resize();
    applyRatioRef.current = () => {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, ratioRef.current));
      resize();
    };

    const systemMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const motionOff = () => prefersReducedMotion(systemMotion);
    const clock = new THREE.Clock();
    let mixer: THREE.AnimationMixer | null = null;
    let model: THREE.Object3D | null = null;
    let playJoy = () => {};
    // Klipy z Blenderu (pozdrav, tanec, čtení…) se přimíchávají přes klid váhou; vrací true, když klip model má.
    let playClip: (name: string, force?: boolean) => boolean = () => false;
    let updateClip: (dt: number) => void = () => {};
    let clipBusy = () => false;
    let clipNames = new Set<string>();
    // Celá postava visí na pivotu v pase, aby se přemet otáčel kolem těla a ne kolem chodidel.
    const PIVOT_Y = 0.9;
    const pivot = new THREE.Group();
    pivot.position.y = PIVOT_Y;
    scene.add(pivot);
    let morph: VoxelMorph | null = null;
    let shape: VoxelFormObject | null = null;
    let shapeTime = 0;
    let shapeIndex = -1;
    let characterPose: VoxelPose | null = null;
    const stage: MorphStage = { renderer, scene, camera };
    // Další tvar se v klidu postaví a jeho shadery předkompilují dopředu (skrytý), takže kliknutí jen
    // přepne viditelnost a proměna necukne. Změna vzhledu postavy (barvy, doplňky) připravený tvar zneplatní.
    let prepared: { index: number; form: AvatarForm; version: number; shape: VoxelFormObject; warm: boolean } | null = null;
    let lookVersion = 0;
    let poseVersion = -1;
    const captureCharacter = () => {
      if (!model) return null;
      const visible = model.visible;
      model.visible = true;
      characterPose = captureVoxelPose(model, pivot);
      model.visible = visible;
      poseVersion = lookVersion;
      return characterPose;
    };
    let cancelPrepare = () => {};
    let cancelFormWarmup = () => {};
    // Odložené uvolnění opuštěných tvarů: až po proměně a po pár klidných snímcích, ne uprostřed přechodu.
    const retired: VoxelFormObject[] = [];
    let calm = 0;
    const prepareNext = () => {
      cancelPrepare();
      cancelPrepare = whenIdle(() => {
        cancelPrepare = () => {};
        const list = formSpec.current;
        if (disposed || !model || morph || !list?.length) return;
        const index = shape ? shapeIndex + 1 : 0;
        if (index >= list.length) return; // další krok vrací postavu, ta je zkompilovaná
        if (prepared && prepared.index === index && prepared.form === list[index] && prepared.version === lookVersion) {
          if (prepared.warm) return;
          warmVoxelTarget(stage, pivot, prepared.shape.group, [model, shape?.group]);
          prepared.warm = true;
          return;
        }
        if (prepared) retired.push(prepared.shape);
        prepared = null;
        const pose = shape && poseVersion === lookVersion ? characterPose : captureCharacter();
        if (!pose) return;
        const built = createVoxelForm(list[index], pose, pivot, { detailed: true });
        built.group.visible = false;
        prepared = { index, form: list[index], version: lookVersion, shape: built, warm: false };
        // Kompilace až v další volné chvíli, ať stavba a překlad neběží v jednom snímku.
        prepareNext();
      });
    };
    // Postava → první tvar → další tvar → … → zpět postava; mezi tvary se kostky přeskládají rovnou.
    const toggleForm = (requested?:number): FormState => {
      yawGoal = null;
      const list = formSpec.current;
      const idle = { on: shape !== null, back: shape !== null && list !== null && list !== undefined && shapeIndex >= list.length - 1 };
      if (!model || !list?.length) return idle;
      const currentIndex=shape?shapeIndex:-1;
      const index=requested??(currentIndex+1<list.length?currentIndex+1:-1);
      if(!Number.isInteger(index)||index < -1||index>=list.length||index===currentIndex)return {on:!!shape,back:!!shape&&shapeIndex>=list.length-1,index:currentIndex,total:list.length};
      const style = handlers.current.morphStyle;
      const still = motionOff();
      const inFlight = still ? null : morph?.capture();
      if (morph) {
        morph.finish();
        morph = null;
      }
      cancelPrepare();
      if (index >= 0) {
        const leaving = shape;
        const start = leaving ? leaving.capture() : captureCharacter();
        const palettePose = poseVersion === lookVersion ? characterPose : captureCharacter();
        if (!palettePose || !start) return idle;
        const ready = prepared && prepared.index === index && prepared.form === list[index] && prepared.version === lookVersion ? prepared : null;
        if (prepared && !ready) retired.push(prepared.shape);
        prepared = null;
        shapeIndex = index;
        shape = ready?.shape ?? createVoxelForm(list[index], palettePose, pivot, { detailed: true });
        shape.group.visible = true;
        shapeTime = 0;
        const choreography=legacyEvolutionSpec(list[index]);
        presentation?.focus(stageBounds(shape.stageBounds),still?undefined:{from:leaving?stageBounds(leaving.stageBounds):avatarBounds,duration:choreography?.duration??1.55,accent:choreography?.accent});
        model.visible = false;
        if (leaving) {
          leaving.group.visible = false;
          retired.push(leaving);
        }
        // Nepřipravený tvar se předkompiluje v druhém snímku proměny, během rozletu kostek.
        if (!still) morph = startVoxelMorph(pivot, shape.group, shape.capture(), inFlight ?? start, {
          stage: ready?.warm ? null : stage,
          style: style ?? choreography?.style ?? morphStyleForForm(list[index]),
          duration: choreography?.duration,
          energyColor: choreography?.accent,
          onPhase:presentation?cinematicObserver(characterId??src,list[index].kind,choreography?.duration??1.55,choreography?.accent,e=>{if(!disposed){handlers.current.onCinematic?.(e);if(handlers.current.cinematicAudio)playCinematicPhase(e);}}):undefined,
          dissolve: { source: inFlight ? null : leaving?.group ?? model },
        });
        else prepareNext();
        return { on: true, back: shapeIndex >= list.length - 1, index: shapeIndex, total: list.length };
      }
      const leaving = shape;
      if(!leaving)return {on:false,back:false,index:-1,total:list.length};
      const leavingPose = leaving.capture();
      shape = null;
      shapeIndex = -1;
      if (prepared) retired.push(prepared.shape);
      prepared = null;
      leaving.group.visible = false;
      retired.push(leaving);
      model.visible = true;
      presentation?.focus(avatarBounds,still?undefined:{from:stageBounds(leaving.stageBounds),duration:1.55});
      const character = captureCharacter();
      if (character && !still) {
        model.visible = false;
        morph = startVoxelMorph(pivot, model, character, inFlight ?? leavingPose, {
          stage,
          onPhase:presentation?cinematicObserver(characterId??src,"base",1.55,undefined,e=>{if(!disposed){handlers.current.onCinematic?.(e);if(handlers.current.cinematicAudio)playCinematicPhase(e);}}):undefined,
          style: style ?? "cascade",
          dissolve: { source: inFlight ? null : leaving.group },
        });
      } else prepareNext();
      return { on: false, back: false, index: -1, total: list.length };
    };
    if (formRef) formRef.current = toggleForm;
    const motion: Motion = { y: 0, rotX: 0, rotY: 0, rotZ: 0, sx: 1, sy: 1 };
    // Výsledný pohyb, který se vykresluje: plynule doběhne za cílem gesta, takže žádný přechod nepůsobí skokem.
    const shown: Motion = { y: 0, rotX: 0, rotY: 0, rotZ: 0, sx: 1, sy: 1 };
    let gesture: { t: number; g: Gesture } | null = null;
    let untilIdle = 3 + Math.random() * 3;
    let moodWait = 0.6;
    let moodStep = 0;
    let reaction = Math.floor(Math.random() * CLICK_REACTIONS.length);
    let look = 0; // plynule sledovaný náklon za kurzorem
    let lookTarget = 0;
    let dragging = false;
    let eyes: { o: THREE.Object3D; sy: number }[] = [];
    let time = 0;
    let nextBlink = 2 + Math.random() * 3;
    // Otáčení z tlačítek a reset: plynule doběhne k cílovému úhlu (tažení myší ho přeruší).
    const TAU = Math.PI * 2;
    let yaw0 = 0;
    let yawGoal: { obj: THREE.Object3D; target: number } | null = null;
    const activeYaw = () => shape?.group ?? model;
    // Svit zvýrazněné části: pulzuje jen emissiveIntensity (a emissive u materiálů, které samy nesvítí).
    let applyHighlight: (slot: Slot | null, t: number, still: boolean) => void = () => {};
    if (viewRef) {
      viewRef.current = {
        setZoom: (z) => {
          if (Number.isFinite(z)) zoomGoal = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, z));
        },
        getZoom: () => zoomGoal,
        selectForm: (index) => {yawGoal=null;handlers.current.onTransform?.(toggleForm(index));},
        setEnvironmentVisible: (visible) => presentation?.setEnvironmentVisible(visible),
        skipTransformation: () => { if(morph){morph.finish();morph=null;prepareNext();} },
        rotateBy: (rad) => {
          const obj = activeYaw();
          if (!obj || !Number.isFinite(rad)) return;
          yawGoal = { obj, target: (yawGoal?.obj === obj ? yawGoal.target : obj.rotation.y) + rad };
        },
        reset: () => {
          zoomGoal = 1;
          if (!model) return;
          const obj = activeYaw()!;
          if (obj !== model) model.rotation.y = yaw0;
          const def = obj === model ? yaw0 : 0;
          yawGoal = { obj, target: def + Math.round((obj.rotation.y - def) / TAU) * TAU };
        },
      };
    }

    const draco = new DRACOLoader().setDecoderPath(DRACO_DECODER_PATH).setDecoderConfig({ type: "wasm" });
    const loader = new GLTFLoader().setDRACOLoader(draco);
    loader.load(
      src,
      (gltf) => {
        if (disposed) return;
        model = gltf.scene;
        model.traverse((o) => {
          if ((o as THREE.Mesh).isMesh) o.castShadow = true;
        });
        model.position.y = -PIVOT_Y;
        yaw0 = model.rotation.y;
        pivot.add(model);
        const bounds = new THREE.Box3().setFromObject(model);
        const size = bounds.getSize(new THREE.Vector3());
        avatarBounds={radius:Math.hypot(Math.max(Math.abs(bounds.min.x),Math.abs(bounds.max.x)),Math.max(Math.abs(bounds.min.z),Math.abs(bounds.max.z))),bottom:bounds.min.y,top:bounds.max.y};
        presentation?.focus(avatarBounds);
        framing = { width: size.x, height: size.y, center: bounds.getCenter(new THREE.Vector3()).y };
        frameModel();

        // Zjistí, co jde na modelu upravit, a uloží si původní vzhled.
        const slotMats: Record<string, THREE.MeshStandardMaterial[]> = {};
        const original = new Map<THREE.MeshStandardMaterial, { color: THREE.Color; map: THREE.Texture | null; emissive: THREE.Color }>();
        const toggleNodes: Record<string, THREE.Object3D[]> = {};
        const patternMats: THREE.Material[] = [];
        model.traverse((o) => {
          const mesh = o as THREE.Mesh;
          if (mesh.isMesh) {
            for (const mat of [mesh.material].flat() as THREE.MeshStandardMaterial[]) {
              for (const slot of SLOTS) {
                if (SLOT_MATERIAL[slot].test(mat.name) && !(slotMats[slot] ??= []).includes(mat)) {
                  slotMats[slot].push(mat);
                  original.set(mat, { color: mat.color.clone(), map: mat.map, emissive: mat.emissive.clone() });
                  if ((slot === "body" || slot === "head") && !mat.userData.patternUniforms) {
                    addPattern(mat);
                    patternMats.push(mat);
                  }
                }
              }
            }
          }
          for (const t of TOGGLES) if (TOGGLE_NODE[t].test(o.name)) (toggleNodes[t] ??= []).push(o);
        });
        const parts: AvatarParts = {
          slots: SLOTS.filter((s) => slotMats[s]?.length),
          toggles: TOGGLES.filter((t) => toggleNodes[t]?.length),
        };
        const lit = new Map<THREE.MeshStandardMaterial, { intensity: number; glows: boolean }>();
        applyHighlight = (slot, t, still) => {
          const want = slot ? slotMats[slot] ?? [] : [];
          for (const [mat, saved] of lit) {
            if (want.includes(mat)) continue;
            mat.emissiveIntensity = saved.intensity;
            if (!saved.glows) mat.emissive.setHex(0x000000);
            lit.delete(mat);
          }
          const k = still ? 0.4 : 0.28 + 0.24 * (0.5 + 0.5 * Math.sin(t * 4.5));
          for (const mat of want) {
            let saved = lit.get(mat);
            if (!saved) {
              saved = { intensity: mat.emissiveIntensity, glows: mat.emissive.getHex() !== 0 };
              lit.set(mat, saved);
              if (!saved.glows) mat.emissive.setHex(0xffc860);
            }
            mat.emissiveIntensity = saved.glows ? saved.intensity + k * 2 : k;
          }
        };
        // Doplňky z craftování: modely jsou v souřadnicích avatara, na hlavu se připínají s posunem o výšku krku.
        const findNode = (re: RegExp) => {
          let found: THREE.Object3D | null = null;
          model!.traverse((o) => {
            if (!found && re.test(o.name)) found = o;
          });
          return found as THREE.Object3D | null;
        };
        const headNode = findNode(/_hlava$/);
        const bodyNode = findNode(/_telo$/);
        const hatNodes: THREE.Object3D[] = [];
        model.traverse((o) => {
          if (/_antena_model$|^koruna/.test(o.name)) hatNodes.push(o);
        });
        const worn = new Map<string, THREE.Object3D>();
        const loadingAcc = new Set<string>();
        let wantedWorn: string[] = [];
        const syncWorn = (ids: string[]) => {
          wantedWorn = ids;
          for (const [id, obj] of worn) {
            if (ids.includes(id)) continue;
            obj.parent?.remove(obj);
            worn.delete(id);
          }
          for (const id of ids) {
            if (worn.has(id) || loadingAcc.has(id)) continue;
            const def = ACCESSORIES.find((a) => a.id === id);
            if (!def) continue;
            loadingAcc.add(id);
            loader.load(
              getAvatarAccessoryModel(id),
              (acc) => {
                loadingAcc.delete(id);
                if (disposed || !wantedWorn.includes(id) || worn.has(id)) return;
                acc.scene.traverse((o) => {
                  if ((o as THREE.Mesh).isMesh) o.castShadow = true;
                });
                if (formSpec.current?.length) prepareVoxelSurface(acc.scene);
                const host = def.mount === "head" ? headNode : bodyNode;
                if (!host) return;
                if (def.mount === "head") acc.scene.position.y = -headNode!.position.y;
                host.add(acc.scene);
                worn.set(id, acc.scene);
                lookVersion++;
                if (prepared) prepareNext();
              },
              undefined,
              () => loadingAcc.delete(id),
            );
          }
          const headWorn = ids.some((id) => ACCESSORIES.find((a) => a.id === id)?.mount === "head");
          if (headWorn) for (const n of hatNodes) n.visible = false;
        };
        applyRef.current = (c) => {
          lookVersion++;
          if (prepared) prepareNext();
          for (const slot of SLOTS) {
            for (const mat of slotMats[slot] ?? []) {
              const hex = c?.colors[slot];
              const orig = original.get(mat)!;
              // Barva je v modelu zapečená v textuře: pro vlastní barvu se textura nahradí šedou verzí
              // (zachová stínování a detaily), jinak by se nová barva s původní smíchala do špinavého odstínu.
              const map = hex && orig.map ? grayMap(orig.map) : orig.map;
              if (mat.map !== map) {
                mat.map = map;
                mat.needsUpdate = true;
              }
              if (hex) mat.color.set(hex);
              else mat.color.copy(orig.color);
              // Svítící části (svit, oči robota) mění i barvu záře.
              if (orig.emissive.getHex() !== 0) {
                if (hex) mat.emissive.set(hex);
                else mat.emissive.copy(orig.emissive);
              }
            }
          }
          for (const t of TOGGLES) for (const n of toggleNodes[t] ?? []) n.visible = !c?.hidden.includes(t);
          syncWorn(c?.worn ?? []);
          const pat = PATTERNS.indexOf(c?.pattern ?? "none");
          for (const mat of patternMats) {
            const u = mat.userData.patternUniforms as { uPat: { value: number }; uCol2: { value: THREE.Color } };
            u.uPat.value = pat;
            u.uCol2.value.set(c?.patternColor ?? "#ffffff");
          }
        };
        applyRef.current(customRef.current);
        handlers.current.onParts?.(parts);
        if (snapshotRef) {
          // Portrét (hlava a ramena) na chvíli vykreslený do plátna v malé velikosti, pak se vše vrátí.
          snapshotRef.current = () => {
            if (!model) return null;
            const SIZE = 160;
            const saved = { pos: pivot.position.clone(), rot: pivot.rotation.clone(), scale: pivot.scale.clone(), ratio: renderer.getPixelRatio() };
            pivot.position.set(0, PIVOT_Y, 0);
            pivot.rotation.set(0, 0, 0);
            pivot.scale.set(1, 1, 1);
            pivot.updateMatrixWorld(true);
            const bounds = new THREE.Box3().setFromObject(model);
            const height = bounds.max.y - bounds.min.y;
            const lookY = bounds.max.y - height * 0.3;
            const viewH = height * 0.68;
            const cam = new THREE.PerspectiveCamera(24, 1, 0.1, 30);
            cam.position.set(0, lookY + height * 0.04, viewH / 2 / Math.tan((12 * Math.PI) / 180));
            cam.lookAt(0, lookY, 0);
            const modelWasVisible = model.visible;
            const hidden = pivot.children.filter((child) => child !== model && child.visible);
            for (const child of hidden) child.visible = false;
            model.visible = true;
            ground.visible = false;
            if(presentation) presentation.group.visible=false;
            renderer.setPixelRatio(1);
            renderer.setSize(SIZE, SIZE, false);
            withFullVoxelSurface(model, () => renderer.render(scene, cam));
            let url = renderer.domElement.toDataURL("image/webp", 0.86);
            if (!url.startsWith("data:image/webp")) url = renderer.domElement.toDataURL("image/png");
            ground.visible = true;
            if(presentation) presentation.group.visible=true;
            model.visible = modelWasVisible;
            for (const child of hidden) child.visible = true;
            pivot.position.copy(saved.pos);
            pivot.rotation.copy(saved.rot);
            pivot.scale.copy(saved.scale);
            renderer.setPixelRatio(saved.ratio);
            resize();
            renderer.render(scene, camera);
            return url;
          };
        }
        // oči a jejich odlesky na mrkání: uzly „…_oko_…“, „…_odlesk_…“ bez varianty pro radost
        eyes = [];
        model.traverse((o) => {
          if (/_(oko|odlesk\d?)_/.test(o.name) && !/radost/.test(o.name)) eyes.push({ o, sy: o.scale.y });
        });
        mixer = new THREE.AnimationMixer(model);
        const clip = (name: string) => gltf.animations.find((c) => c.name === name);
        const idleClip = clip("klid");
        const idle = idleClip ? mixer.clipAction(idleClip) : null;
        idle?.play();
        const actions = new Map<string, THREE.AnimationAction>();
        for (const c of gltf.animations) {
          if (c.name === "klid") continue;
          const act = mixer.clipAction(c);
          act.setLoop(THREE.LoopOnce, 1);
          act.clampWhenFinished = true;
          act.setEffectiveWeight(0);
          actions.set(c.name, act);
        }
        clipNames = new Set(actions.keys());
        let once: { act: THREE.AnimationAction; t: number } | null = null;
        // Přerušený klip se za 0,2 s plynule vytratí, ať pózu nic neuseká.
        let leaving: { act: THREE.AnimationAction; w0: number; t: number } | null = null;
        clipBusy = () => once !== null;
        playClip = (name, force = false) => {
          const act = actions.get(name);
          if (!act || motionOff()) return false;
          if (once) {
            // Další kliknutí přeruší běžící klip (zkrátka plynule: jeho váha se jen přepne na nový).
            if (!force) return false;
            // Dřívější doznívající klip se hned zastaví, jinak by zůstal viset ve směsi.
            if (leaving && leaving.act !== act) leaving.act.stop();
            // Stejný klip znovu: nemá se vytrácet, jen se spustí od začátku.
            leaving = once.act === act ? null : { act: once.act, w0: once.act.getEffectiveWeight(), t: 0 };
            once = null;
          } else if (leaving?.act === act) {
            leaving = null;
          }
          act.reset();
          act.setLoop(THREE.LoopOnce, 1);
          act.clampWhenFinished = true;
          act.setEffectiveWeight(0);
          act.play();
          once = { act, t: 0 };
          return true;
        };
        // Váha klipu plynule roste a před koncem klesá, klid se doplňuje na 1: žádný střih.
        updateClip = (dt) => {
          let lw = 0;
          if (leaving) {
            leaving.t += dt;
            lw = leaving.w0 * Math.max(0, 1 - leaving.t / 0.2);
            leaving.act.setEffectiveWeight(lw);
            if (leaving.t >= 0.2) {
              leaving.act.stop();
              leaving = null;
              lw = 0;
            }
          }
          if (!once) {
            idle?.setEffectiveWeight(Math.max(0, 1 - lw));
            return;
          }
          once.t += dt;
          const dur = once.act.getClip().duration;
          const w = Math.min(1, once.t / 0.25, Math.max(0, (dur - once.act.time) / 0.35));
          const k = w * w * (3 - 2 * w);
          once.act.setEffectiveWeight(k);
          idle?.setEffectiveWeight(Math.max(0, 1 - k - lw));
          if (once.act.time >= dur - 0.001 || once.t > dur + 0.5) {
            once.act.stop();
            idle?.setEffectiveWeight(1);
            once = null;
          }
        };
        // Kliknutí: klip z modelu (radost, salto, tanec…) a k tomu pohyb celé postavy, každé kliknutí jiné.
        playJoy = () => {
          if (motionOff()) return;
          // Náhodná reakce, nikdy stejná dvakrát po sobě. Model nemusí mít všechny klipy (starší modely mají jen
          // klid a radost), takže chybějící klip nahradí pohyb celé postavy, pokud k němu existuje.
          const choices = CLICK_REACTIONS.map((r, i) => [r, i] as const).filter(([[name, g], i]) => i !== reaction && (actions.has(name) || g));
          if (choices.length === 0) return;
          const [[clipName, g], idx] = choices[Math.floor(Math.random() * choices.length)];
          reaction = idx;
          if (actions.has(clipName)) {
            gesture = g ? { t: 0, g } : null;
            playClip(clipName, true);
          } else if (g) {
            gesture = { t: 0, g };
          }
        };
        // Shadery kostek proměny (i jejich stínu) se přeloží hned pod načítáním, ne při prvním kliknutí.
        const forms = formSpec.current;
        if (forms?.length) prepareVoxelSurface(model);
        prewarmVoxelMorph(stage, pivot);
        if (forms?.length) {
          // Sdílené materiály tvarů (i ve stavu se třemi světly tvaru) a geometrie všech tvarů této postavy
          // se připraví hned a ve volných chvílích, takže ani první proměna nic nestaví ani nepřekládá.
          compileVoxelForms(renderer, scene, camera).catch(() => {});
          const pose = captureCharacter();
          if (pose) cancelFormWarmup = prewarmVoxelForms(forms.slice(1, 3), pose, true);
        }
        renderer.render(scene, camera);
        handlers.current.onReady();
        if (forms?.length) prepareNext();
      },
      undefined,
      () => {
        if (!disposed) handlers.current.onError();
      },
    );

    // Tažením se postava otáčí, krátké kliknutí ji rozradostní.
    let dragX: number | null = null;
    let moved = 0;
    const onDown = (e: PointerEvent) => {
      dragX = e.clientX;
      dragging = true;
      moved = 0;
      yawGoal = null;
    };
    const onMove = (e: PointerEvent) => {
      // Bez tlačítka postava jen pootočí hlavu směrem ke kurzoru.
      if (dragX === null) {
        const r = el.getBoundingClientRect();
        lookTarget = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
        return;
      }
      if (!model) return;
      if (e.buttons === 0) {
        dragX = null; // tlačítko se pustilo mimo okno: netočit při pouhém pohybu myši
        dragging = false;
        return;
      }
      const dx = e.clientX - dragX;
      dragX = e.clientX;
      moved += Math.abs(dx);
      (shape?.group ?? model).rotation.y += dx * 0.012;
    };
    const onUp = () => {
      if (dragX !== null && moved < 6) {
        if (handlers.current.clickTransforms && formSpec.current) handlers.current.onTransform?.(toggleForm());
        else playJoy();
      }
      dragX = null;
    };
    // Posouvání stránky prstem gesto zruší: nic se nespustí ani neotočí.
    const onCancel = () => {
      dragX = null;
    };
    const canvas = renderer.domElement;
    canvas.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);

    // Úhel se vyhlazuje po nejkratší cestě, takže otočka o 2π nezpůsobí zpětné otáčení.
    const angleTo = (cur: number, target: number, a: number) => {
      const d = ((((target - cur) % TAU) + 3 * Math.PI) % TAU) - Math.PI;
      return cur + d * a;
    };
    // Mimo obrazovku se nevykresluje (šetří baterii na telefonech).
    const tick = () => {
      const dt = Math.min(clock.getDelta(), 0.1);
      const still = motionOff();
      resetMotion(motion);
      if (!still && !morph) {
        updateClip(dt);
        mixer?.update(dt);
        if (gesture) {
          gesture.t += dt;
          gesture.g.run(Math.min(1, gesture.t / gesture.g.duration), motion);
          if (gesture.t >= gesture.g.duration) {
            gesture = null;
            untilIdle = 4 + Math.random() * 4;
          }
        } else if (moodRef.current) {
          // Nálada má přednost před náhodnými klipy: smutek se opakuje s krátkou pauzou, radost střídá tanec a výskok.
          if (!dragging && !clipBusy() && (moodWait -= dt) <= 0) {
            // Bez klipu se použije pohyb celé postavy (smutek = svěšení, radost = taneční gesta).
            const steps: [string, Gesture][] =
              moodRef.current === "sad"
                ? [["smutek", GESTURES.sleepy]]
                : [
                    ["tanec", GESTURES.groove],
                    ["radost", GESTURES.jumpSpin],
                    ["fandeni", GESTURES.skip],
                    ["tleskani", GESTURES.cheer],
                  ];
            const [clipName, g] = steps[moodStep++ % steps.length];
            const pause = moodRef.current === "sad" ? 1.2 : 0.8;
            if (clipNames.has(clipName)) {
              moodWait = playClip(clipName) ? pause : 1;
            } else {
              gesture = { t: 0, g };
              moodWait = pause;
            }
          }
        } else if (!dragging && !clipBusy() && (untilIdle -= dt) <= 0) {
          // V klidu střídavě jedno z nových animovaných klipů (ruce, hlava) a pohyb těla bez klipu.
          const names = IDLE_CLIPS.filter((n) => clipNames.has(n));
          if (names.length && Math.random() < 0.6 && playClip(names[Math.floor(Math.random() * names.length)])) untilIdle = 4 + Math.random() * 4;
          else gesture = { t: 0, g: AVATAR_IDLE_GESTURES[Math.floor(Math.random() * AVATAR_IDLE_GESTURES.length)] };
        }
        look += (lookTarget - look) * Math.min(1, dt * 4);
        motion.rotY += look * 0.28;
        // dýchání a mrkání
        time += dt;
        motion.sy *= 1 + 0.014 * Math.sin(time * 2.1);
        motion.sx *= 1 - 0.007 * Math.sin(time * 2.1);
        // pohyb těla v klidu: přenášení váhy a jemné houpání
        bodySway(time, motion);
        nextBlink -= dt;
        const blink = nextBlink < 0 ? Math.max(0, 1 - Math.abs(nextBlink + 0.07) / 0.07) : 0;
        if (nextBlink < -0.14) nextBlink = 2.5 + Math.random() * 3.5;
        for (const e of eyes) e.o.scale.y = e.sy * (1 - 0.88 * blink);
      }
      // vyhlazení: každý kanál doběhne za cílovou hodnotou (exponenciálně), gesta na sebe navazují
      const a = still ? 1 : 1 - Math.exp(-dt * 20);
      shown.y += (motion.y - shown.y) * a;
      shown.rotX = angleTo(shown.rotX, motion.rotX, a);
      shown.rotY = angleTo(shown.rotY, motion.rotY, a);
      shown.rotZ += (motion.rotZ - shown.rotZ) * a;
      shown.sx += (motion.sx - shown.sx) * a;
      shown.sy += (motion.sy - shown.sy) * a;
      if (yawGoal) {
        const diff = yawGoal.target - yawGoal.obj.rotation.y;
        if (still || Math.abs(diff) < 0.002) {
          yawGoal.obj.rotation.y = yawGoal.target;
          yawGoal = null;
        } else yawGoal.obj.rotation.y += diff * (1 - Math.exp(-dt * 9));
      }
      if (zoomShown !== zoomGoal) {
        const dz = zoomGoal - zoomShown;
        zoomShown = still || Math.abs(dz) < 0.0005 ? zoomGoal : zoomShown + dz * (1 - Math.exp(-dt * 10));
        if(!presentation) applyCamera();
      }
      applyHighlight(highlightRef.current, performance.now() / 1000, still);
      pivot.position.y = PIVOT_Y + shown.y;
      pivot.rotation.set(shown.rotX, shown.rotY, shown.rotZ);
      pivot.scale.set(shown.sx, shown.sy, shown.sx);
      if (shape?.group.visible && !still && !morph) shape.animate((shapeTime += dt), dt);
      if (morph && (still || !morph.update(dt))) {
        morph.finish();
        morph = null;
        prepareNext();
      }
      presentation?.update(dt,still,zoomShown,!!morph);
      renderer.render(scene, camera);
      // Opuštěné tvary se uvolní po jednom, až proměna doběhne a scéna je pár snímků v klidu.
      if (morph) calm = 0;
      else if (++calm > 8 && retired.length) retired.shift()!.dispose();
    };
    const visibility = new IntersectionObserver(([entry]) => {
      clock.getDelta();
      renderer.setAnimationLoop(entry.isIntersecting ? tick : null);
    });
    visibility.observe(el);

    return () => {
      disposed = true;
      if (viewRef) viewRef.current = null;
      applyRatioRef.current = () => {};
      visibility.disconnect();
      resizeObserver.disconnect();
      renderer.setAnimationLoop(null);
      canvas.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
      mixer?.stopAllAction();
      cancelPrepare();
      cancelFormWarmup();
      morph?.finish();
      shape?.dispose();
      prepared?.shape.dispose();
      for (const old of retired) old.dispose();
      disposeVoxelMorphPool(scene);
      if (formRef) formRef.current = null;
      applyRef.current = () => {};
      if (snapshotRef) snapshotRef.current = null;
      presentation?.dispose();
      scene.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (!mesh.isMesh) return;
        mesh.geometry.dispose();
        for (const m of [mesh.material].flat()) {
          for (const value of Object.values(m)) if (value instanceof THREE.Texture) value.dispose();
          m.dispose();
        }
      });
      env.dispose();
      pmrem.dispose();
      draco.dispose();
      renderer.dispose();
      canvas.remove();
    };
  }, [src, snapshotRef, formRef, viewRef, showcaseStage, characterId]);

  return <div ref={box} role="img" aria-label={label} title={label} className="absolute inset-0 cursor-grab" />;
}
