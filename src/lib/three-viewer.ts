import * as THREE from "three";
import { GLTFLoader, type GLTF } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { DRACO_DECODER_PATH } from "@/lib/avatars3d";

// Společný základ 3D prohlížečů webu (žebříček, pokoj, obchod, encyklopedie, simulace, panenka…):
// jeden barevný řetězec (sRGB + jemné tónování), jedno sdílené načítání modelů (jeden Draco dekodér
// a mezipaměť GLB), měkké odlesky okolí, kontaktní stín, hlídání viditelnosti (mimo obrazovku a na
// skryté záložce se nekreslí), plynulé tlumení a úklid GPU zdrojů. Avatary, mazlíčci a závod proměn
// mají vlastní stack.

/** Strop poměru pixelů: nad ~1,75 už oko rozdíl nepozná, GPU ale kreslí až 2× víc pixelů. */
export const VIEWER_MAX_DPR = 1.75;

export function viewerPixelRatio(max = VIEWER_MAX_DPR): number {
  if (typeof window === "undefined") return 1;
  return Math.min(window.devicePixelRatio || 1, max);
}

export type RendererLook = {
  /** Výchozí Neutral (Khronos PBR Neutral): drží základní barvy modelů, jen změkčí přepaly. */
  toneMapping?: THREE.ToneMapping;
  exposure?: number;
  maxPixelRatio?: number;
};

/** Barevný řetězec a rozlišení rendereru (sRGB výstup, tónování, strop DPR). */
export function tuneRenderer(renderer: THREE.WebGLRenderer, look: RendererLook = {}) {
  renderer.setPixelRatio(viewerPixelRatio(look.maxPixelRatio));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = look.toneMapping ?? THREE.NeutralToneMapping;
  renderer.toneMappingExposure = look.exposure ?? 1;
}

// ------------------------------------------------------------------------------------ modely (GLB)
let loader: GLTFLoader | null = null;
const gltfCache = new Map<string, Promise<GLTF>>();

/** Jeden GLTFLoader s jedním Draco dekodérem (jeho web workery) pro celý web. */
export function sharedGltfLoader(): GLTFLoader {
  if (!loader) {
    const draco = new DRACOLoader().setDecoderPath(DRACO_DECODER_PATH).setDecoderConfig({ type: "wasm" });
    loader = new GLTFLoader().setDRACOLoader(draco);
  }
  return loader;
}

/**
 * Načte GLB jednou a dál vrací stejný výsledek. Scénu z mezipaměti vždy klonujte (`clone(true)` nebo
 * SkeletonUtils.clone) a sítě označte `markShared`, ať je úklid scény nesmaže ostatním.
 */
export function loadGltfCached(url: string): Promise<GLTF> {
  let p = gltfCache.get(url);
  if (!p) {
    p = sharedGltfLoader().loadAsync(url);
    gltfCache.set(url, p);
    p.catch(() => gltfCache.delete(url));
  }
  return p;
}

/** Sítě sdílí geometrii a materiály s mezipamětí modelů: `disposeObject` je přeskočí. */
export function markShared<T extends THREE.Object3D>(root: T): T {
  root.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) o.userData.shared = true;
  });
  return root;
}

// ---------------------------------------------------------------------------------- světlo a okolí
/** Měkké odlesky z „pokoje“ (PMREM). Vrací texturu pro `scene.environment` a její úklid. */
export function roomEnvironment(renderer: THREE.WebGLRenderer, blur = 0.04): { texture: THREE.Texture; dispose: () => void } {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const target = pmrem.fromScene(room, blur);
  pmrem.dispose();
  room.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.geometry) m.geometry.dispose();
    if (m.material) for (const mt of [m.material].flat()) mt.dispose();
  });
  return { texture: target.texture, dispose: () => target.dispose() };
}

let blobCanvas: HTMLCanvasElement | null = null;
/**
 * Měkký kontaktní stín (kruhová skvrna pod modelem). Levnější než stínová mapa a model díky ní „stojí“.
 * Plocha leží v rovině XZ; vlastní texturu i materiál uklidí běžný úklid scény.
 */
export function contactShadow(radius = 1, opacity = 0.3, color: THREE.ColorRepresentation = "#16132b"): THREE.Mesh {
  if (!blobCanvas) {
    blobCanvas = document.createElement("canvas");
    blobCanvas.width = blobCanvas.height = 128;
    const g = blobCanvas.getContext("2d")!;
    const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.45, "rgba(255,255,255,0.55)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(blobCanvas);
  const mat = new THREE.MeshBasicMaterial({ map: tex, color, transparent: true, opacity, depthWrite: false, toneMapped: false, fog: false });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(radius * 2, radius * 2), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.renderOrder = -1;
  mesh.raycast = () => {}; // stín se nedá „kliknout“
  return mesh;
}

// ------------------------------------------------------------------------------- běh a viditelnost
/**
 * Hlídá, jestli má smysl kreslit: prvek je (s rezervou) na obrazovce a záložka je vidět.
 * `onChange` se volá při každé změně; `active()` vrací aktuální stav.
 */
export function watchActivity(el: Element, onChange?: (active: boolean) => void, rootMargin = "160px"): { active: () => boolean; stop: () => void } {
  let onScreen = true;
  let shown = typeof document === "undefined" ? true : !document.hidden;
  let state = onScreen && shown;
  const emit = () => {
    const next = onScreen && shown;
    if (next === state) return;
    state = next;
    onChange?.(next);
  };
  const io =
    typeof IntersectionObserver === "undefined"
      ? null
      : new IntersectionObserver(
          (entries) => {
            onScreen = entries[entries.length - 1]?.isIntersecting ?? true;
            emit();
          },
          { rootMargin },
        );
  io?.observe(el);
  const onVis = () => {
    shown = !document.hidden;
    emit();
  };
  document.addEventListener("visibilitychange", onVis);
  return {
    active: () => state,
    stop() {
      io?.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    },
  };
}

/**
 * Přeloží shadery a nahraje textury předem, dokud je plátno ještě skryté, aby první viditelný snímek
 * nezadrhl. (Záměrně synchronně: compileAsync po úklidu scény dál dotazuje zrušené programy.)
 */
export function precompile(renderer: THREE.WebGLRenderer, scene: THREE.Object3D, camera: THREE.Camera) {
  try {
    renderer.compile(scene, camera);
    scene.traverse((o) => {
      const m = (o as THREE.Mesh).material;
      if (!m) return;
      for (const mt of [m].flat())
        for (const v of Object.values(mt)) if (v && (v as THREE.Texture).isTexture) renderer.initTexture(v as THREE.Texture);
    });
  } catch {
    // nevadí: shadery a textury se připraví při prvním vykreslení
  }
}

/** Plátno se po prvním snímku plynule objeví (při omezeném pohybu hned). */
export function fadeInCanvas(canvas: HTMLElement, reduced: boolean, ms = 420) {
  if (reduced) {
    canvas.style.opacity = "1";
    return;
  }
  canvas.style.opacity = "0";
  canvas.style.transition = `opacity ${ms}ms cubic-bezier(.22,1,.36,1)`;
  requestAnimationFrame(() => requestAnimationFrame(() => (canvas.style.opacity = "1")));
}

// ---------------------------------------------------------------------------------- pohyb a easing
/** Tlumené dohánění cíle nezávislé na snímkové frekvenci (λ ≈ rychlost, 8–12 je svižné). */
export const damp = (current: number, target: number, lambda: number, dt: number) => current + (target - current) * (1 - Math.exp(-lambda * dt));

/** Jako `damp`, ale úhel jde nejkratší cestou. */
export const dampAngle = (current: number, target: number, lambda: number, dt: number) => {
  const d = Math.atan2(Math.sin(target - current), Math.cos(target - current));
  return current + d * (1 - Math.exp(-lambda * dt));
};

/** Nástup s jemným překmitem (0 → 1, krátce přes 1 a zpět). */
export const easeOutBack = (t: number, overshoot = 1.35) => {
  const u = Math.min(1, Math.max(0, t)) - 1;
  return 1 + (overshoot + 1) * u * u * u + overshoot * u * u;
};

// ------------------------------------------------------------------------------------------ úklid
/** Uvolní geometrie, materiály a jejich textury podstromu; sítě označené `markShared` přeskočí. */
export function disposeObject(root: THREE.Object3D, keepShared = true) {
  const geos = new Set<THREE.BufferGeometry>();
  const mats = new Set<THREE.Material>();
  root.traverse((o) => {
    if (keepShared && o.userData.shared) return;
    const m = o as THREE.Mesh;
    if ((o as THREE.InstancedMesh).isInstancedMesh) (o as THREE.InstancedMesh).dispose();
    if (m.geometry) geos.add(m.geometry);
    if (m.material) for (const mt of [m.material].flat()) mats.add(mt);
  });
  geos.forEach((g) => g.dispose());
  mats.forEach((mt) => {
    for (const v of Object.values(mt)) if (v && (v as THREE.Texture).isTexture) (v as THREE.Texture).dispose();
    mt.dispose();
  });
}
