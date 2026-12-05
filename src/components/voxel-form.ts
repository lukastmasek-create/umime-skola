import * as THREE from "three";
import {
  buildAvatarFigure, buildFormModel, figureKey, formKey, FORM_LIFT, FORM_MOTION, FORM_RESOLUTION, FORM_YAW,
  type AvatarForm, type BeamSpec, type EmitterSpec, type FigureTraits, type FormModel, type FormMotion, type FormRole,
  type LightSpec, type Mat, type Paint, type PartSpec, type RingSpec,
} from "@/lib/voxel-forms";
import { glowTexture, type VoxelMorphStyle, type VoxelPose } from "./voxel-morph";
import { evolutionFormSpec } from "@/lib/voxel-evolution-forms";
import { legacyEvolutionSpec } from "@/lib/voxel-legacy-characters";
import { branchVariantSpec } from "@/lib/voxel-evolution-branches";
import { themedVehicleSpec } from "@/lib/voxel-companion-vehicles";

// Sestavení tvaru je rozdělené na dvě části, aby proměna nezadrhávala:
// 1. Šablona (jednou na tvar a volby): model z mřížky převedený na stěny kostiček. Skryté stěny mezi sousedními
//    kostičkami se vynechají a každý roh stěny dostane zapečené světlo: shora světlejší, boky tmavší, zastínění
//    v koutech, světlá hrana na obrysu a tmavší pata u země. Vše je v typovaných polích nezávislých na barvách postavy.
// 2. Geometrie pro paletu postavy (barvy rohů) se ukládá do mezipaměti; další sestavení stejného tvaru jen vytvoří
//    skupiny a sítě nad hotovými buffery. Materiály jsou sdílené (žádný nový shader), záře, kužele a kruhy
//    se půjčují z poolu, aby se jejich zkompilované programy po uvolnění tvaru nezahodily.

const MAX_MORPH_CELLS = 1600;
const MAX_PARTICLES = 120;
const MAX_LIGHTS = 3;
const MAX_HALO_POINTS = 48;
const MAX_TEMPLATES = 40;
const MAX_PALETTES = 4;
const MAX_PROFILE_TEMPLATES = 9;
const MAX_PROFILE_PALETTES = 2;
const MAX_POOLED = 48;

const FORM_MORPH_STYLE: Record<FormMotion, VoxelMorphStyle> = {
  drive: "weave",
  hover: "spiral",
  spin: "bloom",
  sail: "cascade",
  still: "bloom",
};

export function morphStyleForForm(form: AvatarForm): VoxelMorphStyle {
  return legacyEvolutionSpec(form)?.style ?? branchVariantSpec(form)?.style ?? themedVehicleSpec(form)?.style ?? evolutionFormSpec(form.kind)?.style ?? FORM_MORPH_STYLE[FORM_MOTION[form.kind]];
}

export type VoxelFormObject = {
  group: THREE.Group;
  /** Rest-pose geometry envelope in parent coordinates, independent of particles and effects. */
  stageBounds: { radius: number; bottom: number; top: number };
  /** Kostičky tvaru v souřadnicích rodiče, jak právě stojí (i po otočení tažením). */
  capture: () => VoxelPose;
  animate: (time: number, dt: number) => void;
  dispose: () => void;
};

/** Palette of the character, read from its voxel cells: most common color first, then contrasting ones. */
export function paletteOf(pose: VoxelPose): Record<FormRole, THREE.Color> {
  const buckets = new Map<string, { color: THREE.Color; count: number }>();
  const hsl = { h: 0, s: 0, l: 0 };
  for (const { color } of pose.cells) {
    color.getHSL(hsl);
    const key = `${Math.round(hsl.h * 12) % 12}/${Math.round(hsl.s * 3)}/${Math.round(hsl.l * 4)}`;
    const bucket = buckets.get(key);
    if (bucket) {
      bucket.color.add(color);
      bucket.count++;
    } else buckets.set(key, { color: color.clone(), count: 1 });
  }
  const list = [...buckets.values()]
    .map((b) => {
      const color = b.color.multiplyScalar(1 / b.count);
      return { color, count: b.count, hsl: color.getHSL({ h: 0, s: 0, l: 0 }) };
    })
    .sort((a, b) => b.count - a.count);
  const vivid = list.filter((b) => b.hsl.s > .22 && b.hsl.l > .12 && b.hsl.l < .86);
  const main = (vivid[0] ?? list[0])?.color.clone() ?? new THREE.Color("#5a6cff");
  const distance = (a: THREE.Color, b: THREE.Color) => Math.abs(a.r - b.r) + Math.abs(a.g - b.g) + Math.abs(a.b - b.b);
  const second = (vivid.find((b) => distance(b.color, main) > .35) ?? list.find((b) => distance(b.color, main) > .35))?.color.clone()
    ?? main.clone().multiplyScalar(.6);
  const accent = [...vivid].sort((a, b) => b.hsl.s - a.hsl.s).find((b) => distance(b.color, main) > .3 && distance(b.color, second) > .3)?.color.clone()
    ?? new THREE.Color("#ffd24d");
  const byLight = [...list].sort((a, b) => b.hsl.l - a.hsl.l);
  const light = (byLight[0]?.color.clone() ?? new THREE.Color("#ffffff")).lerp(new THREE.Color("#ffffff"), .35);
  const dark = (byLight[byLight.length - 1]?.color.clone() ?? new THREE.Color("#1d1830")).lerp(new THREE.Color("#1d1830"), .5);
  return { main, second, accent, light, dark };
}

const ROLES: readonly FormRole[] = ["main", "second", "accent", "light", "dark"];
const palettes = new WeakMap<VoxelPose, { colors: Record<FormRole, THREE.Color>; key: string }>();
/** Paleta postavy jednou na pózu (Avatar3D a závod ji používají pro všechny tvary téže postavy). */
function characterPalette(pose: VoxelPose) {
  let entry = palettes.get(pose);
  if (!entry) {
    const colors = paletteOf(pose);
    entry = { colors, key: ROLES.map((r) => colors[r].getHexString()).join("") };
    palettes.set(pose, entry);
  }
  return entry;
}

const hexColors = new Map<string, THREE.Color>();
/** Pevná barva materiálu; sdílená instance, jen ke čtení. */
function hexColor(hex: string): THREE.Color {
  let color = hexColors.get(hex);
  if (!color) hexColors.set(hex, (color = new THREE.Color(hex)));
  return color;
}

// ---------------------------------------------------------------------------------------------
// Sdílené materiály a geometrie (nikdy se neuvolňují, takže si drží zkompilované shadery).

type Shading = "solid" | "paint" | "metal" | "glass" | "clear" | "glow";
const SHADINGS: readonly Shading[] = ["solid", "paint", "metal", "glass", "clear", "glow"];

type Shared = {
  materials: Record<Shading, THREE.Material>;
  particle: THREE.MeshStandardMaterial;
  spark: THREE.MeshBasicMaterial;
  dot: THREE.BoxGeometry;
  ring: THREE.RingGeometry;
  cones: Map<string, THREE.ConeGeometry>;
};
let shared: Shared | null = null;
function resources(): Shared {
  if (shared) return shared;
  const standard = (name: string, params: THREE.MeshStandardMaterialParameters) => {
    const material = new THREE.MeshStandardMaterial({ vertexColors: true, ...params });
    material.name = name;
    return material;
  };
  const glow = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
  glow.name = "voxel-glow";
  const ring = new THREE.RingGeometry(.86, 1, 48);
  ring.rotateX(-Math.PI / 2);
  shared = {
    materials: {
      // Matný povrch: barvu a světlo nese zapečený odstín rohů, odlesk je jen slabý.
      solid: standard("voxel-solid", { roughness: .88, metalness: 0 }),
      paint: standard("voxel-paint", { roughness: .4, metalness: .12, envMapIntensity: 1.1 }),
      metal: standard("voxel-metal", { roughness: .28, metalness: .85, envMapIntensity: 1.3 }),
      glass: standard("voxel-glass", { roughness: .05, metalness: .25, envMapIntensity: 1.9 }),
      clear: standard("voxel-clear", { roughness: .04, metalness: .1, envMapIntensity: 1.9, transparent: true, opacity: .4, depthWrite: false }),
      glow,
    },
    particle: new THREE.MeshStandardMaterial({ roughness: .9, metalness: 0 }),
    spark: new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }),
    dot: new THREE.BoxGeometry(1, 1, 1),
    ring,
    cones: new Map(),
  };
  return shared;
}

/** Kužel v jednotkách mřížky se špičkou v počátku (síť se zvětší velikostí kostičky). */
function coneGeometry(radius: number, length: number) {
  const { cones } = resources();
  const key = `${radius}|${length}`;
  let cone = cones.get(key);
  if (!cone) {
    cone = new THREE.ConeGeometry(radius, length, 24, 1, true);
    cone.translate(0, -length / 2, 0);
    cones.set(key, cone);
  }
  return cone;
}

const BEAM_VERTEX = `
varying vec2 vUv;
varying vec3 vNormalView;
varying vec3 vViewDir;
void main() {
  vUv = uv;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vNormalView = normalize(normalMatrix * normal);
  vViewDir = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}
`;
const BEAM_FRAGMENT = `
uniform vec3 color;
uniform float opacity;
varying vec2 vUv;
varying vec3 vNormalView;
varying vec3 vViewDir;
void main() {
  float facing = pow(abs(dot(normalize(vNormalView), normalize(vViewDir))), 1.4);
  float alpha = pow(vUv.y, 1.6) * facing * opacity;
  gl_FragColor = vec4(color, alpha);
  #include <colorspace_fragment>
}
`;

// Pooly materiálů s vlastní průhledností: po uvolnění tvaru se vrátí a další tvar je použije bez nového shaderu.
const beamPool: THREE.ShaderMaterial[] = [];
const ringPool: THREE.MeshBasicMaterial[] = [];
const haloPool: THREE.PointsMaterial[] = [];
function takeBeam(color: THREE.Color, opacity: number) {
  const material = beamPool.pop() ?? new THREE.ShaderMaterial({
    uniforms: { color: { value: new THREE.Color() }, opacity: { value: 0 } },
    vertexShader: BEAM_VERTEX, fragmentShader: BEAM_FRAGMENT,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  });
  (material.uniforms.color.value as THREE.Color).copy(color);
  material.uniforms.opacity.value = opacity;
  return material;
}
function takeRing(color: THREE.Color) {
  const material = ringPool.pop() ?? new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
  material.color.copy(color);
  material.opacity = 0;
  return material;
}
function takeHalo(size: number) {
  const material = haloPool.pop() ?? new THREE.PointsMaterial({
    map: glowTexture(), vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
  });
  material.size = size;
  material.opacity = .45;
  return material;
}
function release<T extends THREE.Material>(pool: T[], material: T) {
  if (pool.length < MAX_POOLED) pool.push(material);
  else material.dispose();
}

// ---------------------------------------------------------------------------------------------
// Šablona: stěny kostiček v typovaných polích, nezávislé na barvách postavy a velikosti kostičky.

type LayerTemplate = {
  shading: Shading;
  /** Rohy stěn v jednotkách mřížky vůči ose části. */
  positions: Float32Array;
  normals: Int8Array;
  index: Uint16Array | Uint32Array;
  /** Index barvy (do `Template.paints`) a zapečený jas každého rohu. */
  paints: Uint16Array;
  shade: Float32Array;
  /** Fáze běžícího světla (jen části, které blikají). */
  phases: Float32Array | null;
  /** Vlnění: vzdálenost od osy pro každý roh jako index do `values` (jen vlající části). */
  sway: { along: Uint16Array; values: Float32Array } | null;
  sphere: THREE.Sphere;
  /** Pořadí ve sdílených geometriích palety, -1 = geometrie vlastní každé instanci. */
  slot: number;
};
type PartTemplate = {
  name: string;
  spec: PartSpec;
  layers: LayerTemplate[];
  halo: { positions: Float32Array; members: number[][] } | null;
  dynamic: boolean;
};
type Template = {
  detailed: boolean;
  paints: Paint[];
  parts: PartTemplate[];
  emitters: EmitterSpec[];
  lights: LightSpec[];
  beams: BeamSpec[];
  rings: RingSpec[];
  /** Horní okraj nejvyšší kostičky + půl kostky (výška postavičky). */
  top: number;
  bottom: number;
  radius: number;
  capture: { pos: Float32Array; paint: Uint16Array; shade: Float32Array; part: Uint16Array };
  stats: { surfaceVoxels: number; triangles: number; materials: number };
  palettes: Map<string, THREE.BufferGeometry[]>;
  slots: LayerTemplate[];
};

// Stěny: 0 +x, 1 −x, 2 +y, 3 −y, 4 +z, 5 −z. Světlo shora, tmavší boky (přední bok +z a čelo +x
// jsou při pohledu ze tří čtvrtin vidět, mají proto rozdílný odstín), nejtmavší spodek.
const FACE_LIGHT = [.89, .78, 1.16, .6, .97, .81];
const FACE_SOFT = [.94, .9, 1, .86, .97, .9];
const RIM_LIGHT = [.05, .035, .08, 0, .055, .035];
const AO_LIGHT = [1, .84, .71, .61];
const CORNERS_POS: readonly (readonly [number, number])[] = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
const CORNERS_NEG: readonly (readonly [number, number])[] = [[-1, -1], [-1, 1], [1, 1], [1, -1]];
const HALF = .25;

function partMoves(spec: PartSpec) {
  return !!spec.bob || (!!spec.anim && spec.anim.kind !== "blink");
}
function shadingOf(m: Mat | undefined, glow: boolean): Shading {
  if (glow) return "glow";
  if (m === "metal" || m === "glass" || m === "clear" || m === "paint") return m;
  return "solid";
}

function fineFaceTint(material: Mat | undefined, u: number, v: number) {
  const hash = (Math.imul(u, 73856093) ^ Math.imul(v, 19349663)) >>> 24;
  const grain = hash / 255 - .5;
  switch (material) {
    case "metal": return (v & 7) === 0 ? .9 : (v & 7) === 1 && (u & 7) === 3 ? 1.17 : 1 + grain * .06;
    case "wood": return 1 + grain * .08 + ((v & 7) === 0 ? -.07 : .02);
    case "stone": return (v & 7) === 0 || ((u + (v >> 3) * 4) & 15) === 0 ? .88 : 1 + grain * .1;
    case "glass": return ((u + v * 2) & 15) === 1 ? 1.13 : 1 + grain * .03;
    case "tire": return ((u + (v >> 1)) & 3) === 0 ? .87 : 1.035;
    case "leaf": return 1 + grain * .15;
    default: return 1 + grain * .065;
  }
}

function buildTemplate(model: FormModel, detailed: boolean): Template {
  const cells = model.cells;
  const n = cells.length;

  const paints: Paint[] = [];
  const paintIndex = new Map<Paint, number>();
  const paintOf = (c: Paint) => {
    let i = paintIndex.get(c);
    if (i === undefined) {
      i = paints.length;
      paints.push(c);
      paintIndex.set(c, i);
    }
    return i;
  };

  const names = Object.keys(model.parts);
  const partIndex = new Map<string, number>(names.map((name, i) => [name, i]));
  for (const cell of cells) if (!partIndex.has(cell.p)) {
    partIndex.set(cell.p, names.length);
    names.push(cell.p);
  }
  const specs: PartSpec[] = names.map((name) => model.parts[name] ?? { pivot: [0, 0, 0] });
  const waving = specs.map((s) => s.anim?.kind === "wave");
  const dynamic = specs.map((s) => !!s.twinkle || s.anim?.kind === "blink" || s.anim?.kind === "flicker");

  // Mřížka obsazenosti v jemných kostičkách s okrajem jedné prázdné vrstvy.
  let minX = Infinity, minY = Infinity, minZ = Infinity, maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity, top = 0, radius = 0;
  for (const c of cells) {
    radius = Math.max(radius, Math.hypot(c.x, c.z));
    if (c.x < minX) minX = c.x;
    if (c.y < minY) minY = c.y;
    if (c.z < minZ) minZ = c.z;
    if (c.x > maxX) maxX = c.x;
    if (c.y > maxY) maxY = c.y;
    if (c.z > maxZ) maxZ = c.z;
    top = Math.max(top, c.y + 1 + model.cell / 2);
  }
  if (!n) minX = minY = minZ = maxX = maxY = maxZ = 0;
  const W = Math.round((maxX - minX) * 2) + 3, H = Math.round((maxY - minY) * 2) + 3, D = Math.round((maxZ - minZ) * 2) + 3;
  const stride = [1, W, W * H];
  const grid = new Int32Array(W * H * D);
  const cellAt = new Int32Array(n);
  const part = new Int32Array(n), group = new Int32Array(n), layerOf = new Int32Array(n);
  const clear = new Uint8Array(n), wave = new Uint8Array(n), glow = new Uint8Array(n);
  const paintAt = new Uint16Array(n);
  const tint = new Float32Array(n);

  type LayerBuild = { part: number; shading: Shading; faces: number; cells: number[] };
  const builds: LayerBuild[] = [];
  const layerKey = new Map<number, number>();
  for (let i = 0; i < n; i++) {
    const c = cells[i];
    const ix = Math.round((c.x - minX) * 2) + 1, iy = Math.round((c.y - minY) * 2) + 1, iz = Math.round((c.z - minZ) * 2) + 1;
    const at = ix + W * (iy + H * iz);
    cellAt[i] = at;
    grid[at] = i + 1;
    const p = partIndex.get(c.p)!;
    part[i] = p;
    // Stěny mezi kostičkami, které se hýbou spolu, jsou skryté; pohyblivá část má vlastní skupinu.
    group[i] = partMoves(specs[p]) ? p + 1 : 0;
    const isGlow = !!specs[p].glow;
    const shading = shadingOf(c.m, isGlow);
    clear[i] = shading === "clear" ? 1 : 0;
    glow[i] = isGlow ? 1 : 0;
    wave[i] = waving[p] ? 1 : 0;
    paintAt[i] = paintOf(c.c);
    tint[i] = c.t ?? 1;
    const lk = p * 8 + SHADINGS.indexOf(shading);
    let li = layerKey.get(lk);
    if (li === undefined) {
      li = builds.length;
      builds.push({ part: p, shading, faces: 0, cells: [] });
      layerKey.set(lk, li);
    }
    layerOf[i] = li;
    builds[li].cells.push(i);
  }

  // Viditelné stěny: soused ze stejné skupiny stěnu zakryje, jen průhledné sklo nezakryje neprůhlednou stěnu za ním.
  // Vlající části se ohýbají po ose x, proto stěny mezi jejich sloupci zůstanou.
  const masks = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    let mask = 0;
    const at = cellAt[i], interiorFaces = cells[i].interiorFaces ?? 0;
    for (let f = 0; f < 6; f++) {
      if (interiorFaces & (1 << f)) continue;
      const a = f >> 1;
      const j = grid[at + (f & 1 ? -1 : 1) * stride[a]];
      if (j) {
        const k = j - 1;
        if (group[k] === group[i] && (!clear[k] || clear[i]) && !(wave[i] && a === 0)) continue;
      }
      mask |= 1 << f;
    }
    masks[i] = mask;
    if (mask) {
      let faces = 0;
      for (let f = 0; f < 6; f++) if (mask & (1 << f)) faces++;
      builds[layerOf[i]].faces += faces;
    }
  }

  const occludes = (j: number, g: number) => j > 0 && group[j - 1] === g && !clear[j - 1];
  const filled = (j: number, g: number) => j > 0 && group[j - 1] === g;
  const corner = new Float64Array(3);
  const bright = new Float64Array(4);

  const partLayers: LayerTemplate[][] = names.map(() => []);
  const slots: LayerTemplate[] = [];
  for (const build of builds) {
    if (!build.faces) continue;
    const p = build.part, spec = specs[p];
    const [px, py, pz] = spec.pivot;
    // Subdivide exposed faces only. The articulated joints and coarse shell retain their dimensions.
    const divisions = detailed && !waving[p] && build.shading !== "glow" && build.shading !== "clear" ? 2 : 1;
    const quads = build.faces * divisions * divisions;
    const verts = quads * 4;
    const positions = new Float32Array(verts * 3);
    const normals = new Int8Array(verts * 3);
    const index = verts > 65535 ? new Uint32Array(quads * 6) : new Uint16Array(quads * 6);
    const vPaint = new Uint16Array(verts);
    const shade = new Float32Array(verts);
    const phases = dynamic[p] ? new Float32Array(verts) : null;
    const alongIndex = waving[p] ? new Uint16Array(verts) : null;
    const alongValues: number[] = [];
    const alongMap = new Map<number, number>();
    let v = 0, e = 0;
    let bx0 = Infinity, by0 = Infinity, bz0 = Infinity, bx1 = -Infinity, by1 = -Infinity, bz1 = -Infinity;
    for (const i of build.cells) {
      const mask = masks[i];
      if (!mask) continue;
      const c = cells[i];
      const at = cellAt[i], g = group[i];
      const lit = !glow[i] && !clear[i] && !wave[i];
      const base = tint[i] * (lit ? .84 + .16 * Math.min(1, c.y / 3) : 1);
      const local = [c.x - px, c.y - py, c.z - pz];
      const phase = c.x * .8 + c.y * .6 + c.z * .5;
      let along = 0;
      if (alongIndex) {
        const value = c.x - px;
        const k = Math.round(value * 4);
        along = alongMap.get(k) ?? -1;
        if (along < 0) {
          along = alongValues.length;
          alongValues.push(value);
          alongMap.set(k, along);
        }
      }
      for (let f = 0; f < 6; f++) {
        if (!(mask & (1 << f))) continue;
        const a = f >> 1, s = f & 1 ? -1 : 1, u = (a + 1) % 3, w = (a + 2) % 3;
        const corners = s > 0 ? CORNERS_POS : CORNERS_NEG;
        const out = at + s * stride[a];
        const face = (glow[i] || clear[i] ? FACE_SOFT[f] : FACE_LIGHT[f]) * base;
        for (let k = 0; k < 4; k++) {
          const du = corners[k][0], dv = corners[k][1];
          let light = face;
          if (lit) {
            const su = du * stride[u], sv = dv * stride[w];
            const s1 = occludes(grid[out + su], g), s2 = occludes(grid[out + sv], g);
            const ao = s1 && s2 ? 3 : +s1 + +s2 + +occludes(grid[out + su + sv], g);
            // Vypouklá hrana (vedle i nad ní je prázdno) se rozjasní, jako by byla lehce zkosená.
            const rim = (filled(grid[at + su], g) || filled(grid[out + su], g) ? 0 : 1) + (filled(grid[at + sv], g) || filled(grid[out + sv], g) ? 0 : 1);
            light *= AO_LIGHT[ao] * (1 + RIM_LIGHT[f] * rim);
          }
          bright[(du + 1) / 2 + dv + 1] = light;
        }
        const gridU = Math.round((local[u] - HALF) * 4);
        const gridV = Math.round((local[w] - HALF) * 4);
        for (let tileV = 0; tileV < divisions; tileV++) for (let tileU = 0; tileU < divisions; tileU++) {
          const tint = divisions > 1 ? fineFaceTint(c.m, gridU + tileU, gridV + tileV) : 1;
          for (const [du, dv] of corners) {
            const fu = (tileU + (du + 1) / 2) / divisions;
            const fv = (tileV + (dv + 1) / 2) / divisions;
            const low = bright[0] * (1 - fu) + bright[1] * fu;
            const high = bright[2] * (1 - fu) + bright[3] * fu;
            corner[a] = local[a] + s * HALF;
            corner[u] = local[u] + (fu * 2 - 1) * HALF;
            corner[w] = local[w] + (fv * 2 - 1) * HALF;
            const o = v * 3;
            positions[o] = corner[0];
            positions[o + 1] = corner[1];
            positions[o + 2] = corner[2];
            bx0 = Math.min(bx0, corner[0]); by0 = Math.min(by0, corner[1]); bz0 = Math.min(bz0, corner[2]);
            bx1 = Math.max(bx1, corner[0]); by1 = Math.max(by1, corner[1]); bz1 = Math.max(bz1, corner[2]);
            normals[o + a] = s * 127;
            vPaint[v] = paintAt[i];
            shade[v] = Math.min(1.4, (low * (1 - fv) + high * fv) * tint);
            if (phases) phases[v] = phase;
            if (alongIndex) alongIndex[v] = along;
            v++;
          }
          const q = v - 4;
          // Put the diagonal through the darker corners of the baked AO.
          if (bright[0] + bright[3] > bright[1] + bright[2]) {
            index[e++] = q; index[e++] = q + 1; index[e++] = q + 3;
            index[e++] = q + 1; index[e++] = q + 2; index[e++] = q + 3;
          } else {
            index[e++] = q; index[e++] = q + 1; index[e++] = q + 2;
            index[e++] = q; index[e++] = q + 2; index[e++] = q + 3;
          }
        }
      }
    }
    const center = new THREE.Vector3((bx0 + bx1) / 2, (by0 + by1) / 2, (bz0 + bz1) / 2);
    const radius = Math.hypot(bx1 - bx0, by1 - by0, bz1 - bz0) / 2 + (alongIndex ? 2 : 0);
    const layer: LayerTemplate = {
      shading: build.shading, positions, normals, index, paints: vPaint, shade, phases,
      sway: alongIndex ? { along: alongIndex, values: Float32Array.from(alongValues) } : null,
      sphere: new THREE.Sphere(center, radius),
      slot: -1,
    };
    if (!phases && !alongIndex) {
      layer.slot = slots.length;
      slots.push(layer);
    }
    partLayers[p].push(layer);
  }

  // Záře kolem svítících kostek: měkké body sečtené do světla, jeden na shluk kostiček.
  const parts: PartTemplate[] = names.map((name, p) => {
    const spec = specs[p];
    let halo: PartTemplate["halo"] = null;
    if (spec.glow) {
      const clusters = new Map<string, { x: number; y: number; z: number; paints: number[] }>();
      for (const build of builds) if (build.part === p) for (const i of build.cells) {
        const c = cells[i];
        const key = `${Math.round(c.x / 1.5)},${Math.round(c.y / 1.5)},${Math.round(c.z / 1.5)}`;
        let cluster = clusters.get(key);
        if (!cluster) clusters.set(key, (cluster = { x: 0, y: 0, z: 0, paints: [] }));
        cluster.x += c.x - spec.pivot[0];
        cluster.y += c.y - spec.pivot[1];
        cluster.z += c.z - spec.pivot[2];
        cluster.paints.push(paintAt[i]);
      }
      const list = [...clusters.values()];
      if (list.length) {
        const step = Math.max(1, list.length / MAX_HALO_POINTS);
        const picked = Array.from({ length: Math.min(MAX_HALO_POINTS, list.length) }, (_, i) => list[Math.floor(i * step)]);
        const positions = new Float32Array(picked.length * 3);
        picked.forEach((cl, i) => {
          const k = 1 / cl.paints.length;
          positions[i * 3] = cl.x * k;
          positions[i * 3 + 1] = cl.y * k;
          positions[i * 3 + 2] = cl.z * k;
        });
        halo = { positions, members: picked.map((cl) => cl.paints) };
      }
    }
    return { name, spec, layers: partLayers[p], halo, dynamic: dynamic[p] };
  });

  // Cíl proměny: stejné kostky seřazené odspodu jako při rozpadu postavy.
  const order = Array.from(masks.keys()).filter((i) => masks[i] !== 0);
  order.sort((a, b) => cells[a].y - cells[b].y || Math.atan2(cells[a].z, cells[a].x) - Math.atan2(cells[b].z, cells[b].x));
  const skip = Math.max(1, order.length / MAX_MORPH_CELLS);
  const count = Math.min(MAX_MORPH_CELLS, order.length);
  const capture = { pos: new Float32Array(count * 3), paint: new Uint16Array(count), shade: new Float32Array(count), part: new Uint16Array(count) };
  for (let k = 0; k < count; k++) {
    const i = order[Math.floor(k * skip)];
    capture.pos[k * 3] = cells[i].x;
    capture.pos[k * 3 + 1] = cells[i].y;
    capture.pos[k * 3 + 2] = cells[i].z;
    capture.paint[k] = paintAt[i];
    capture.shade[k] = tint[i];
    capture.part[k] = part[i];
  }
  const layers = partLayers.flat();
  const stats = {
    surfaceVoxels: order.length,
    triangles: layers.reduce((sum, layer) => sum + layer.index.length / 3, 0),
    materials: new Set(layers.map((layer) => layer.shading)).size,
  };

  return {
    detailed, paints, parts, stats,
    emitters: model.emitters, lights: model.lights, beams: model.beams, rings: model.rings,
    top, bottom: minY + 1 - model.cell / 2, radius: radius + model.cell / Math.SQRT2, capture, palettes: new Map(), slots,
  };
}

const standardTemplates = new Map<string, Template>();
const profileTemplates = new Map<string, Template>();
function remember(key: string, build: () => FormModel, detailed: boolean): Template {
  const templates = detailed ? profileTemplates : standardTemplates;
  let template = templates.get(key);
  if (template) {
    templates.delete(key);
    templates.set(key, template);
    return template;
  }
  template = buildTemplate(build(), detailed);
  templates.set(key, template);
  while (templates.size > (detailed ? MAX_PROFILE_TEMPLATES : MAX_TEMPLATES)) {
    const [oldKey, old] = templates.entries().next().value as [string, Template];
    templates.delete(oldKey);
    for (const list of old.palettes.values()) for (const geometry of list) geometry.dispose();
  }
  return template;
}
const formTemplate = (form: AvatarForm, detailed = false) => remember(`form:${formKey(form)}`, () => buildFormModel(form, detailed), detailed);
const figureTemplate = (traits: FigureTraits, detailed = false) => remember(figureKey(traits), () => buildAvatarFigure(traits), detailed);

/** Barvy všech použitých barev šablony v lineárním prostoru. */
function paintTable(template: Template, paint: (c: Paint) => THREE.Color) {
  const rgb = new Float32Array(template.paints.length * 3);
  template.paints.forEach((c, i) => {
    const color = paint(c);
    rgb[i * 3] = color.r;
    rgb[i * 3 + 1] = color.g;
    rgb[i * 3 + 2] = color.b;
  });
  return rgb;
}
function vertexColors(layer: LayerTemplate, rgb: Float32Array) {
  const { paints, shade } = layer;
  const out = new Float32Array(shade.length * 3);
  for (let v = 0, o = 0; v < shade.length; v++, o += 3) {
    const p = paints[v] * 3, k = shade[v];
    const warmth = layer.shading === "glow" || layer.shading === "clear"
      ? 0
      : (.018 * layer.normals[o + 1] + .007 * layer.normals[o + 2]) / 127;
    out[o] = rgb[p] * k * (1 + warmth);
    out[o + 1] = rgb[p + 1] * k;
    out[o + 2] = rgb[p + 2] * k * (1 - warmth);
  }
  return out;
}
function layerGeometry(layer: LayerTemplate, colors: Float32Array, positions = layer.positions) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new THREE.BufferAttribute(layer.normals, 3, true));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geometry.setIndex(new THREE.BufferAttribute(layer.index, 1));
  geometry.boundingSphere = layer.sphere.clone();
  return geometry;
}
/** Neměnné geometrie šablony obarvené paletou; sdílené mezi všemi instancemi se stejnou paletou. */
function paletteGeometries(template: Template, key: string, rgb: Float32Array) {
  let list = template.palettes.get(key);
  if (list) {
    template.palettes.delete(key);
    template.palettes.set(key, list);
    return list;
  }
  list = template.slots.map((layer) => layerGeometry(layer, vertexColors(layer, rgb)));
  template.palettes.set(key, list);
  while (template.palettes.size > (template.detailed ? MAX_PROFILE_PALETTES : MAX_PALETTES)) {
    const [oldKey, old] = template.palettes.entries().next().value as [string, THREE.BufferGeometry[]];
    template.palettes.delete(oldKey);
    for (const geometry of old) geometry.dispose();
  }
  return list;
}

const formPaint = (colors: Record<FormRole, THREE.Color>) => (c: Paint) => (c.startsWith("#") ? hexColor(c) : colors[c as FormRole]);
const figurePaint = (c: Paint) => hexColor(c.startsWith("#") ? c : "#b5c8e3");

// ---------------------------------------------------------------------------------------------
// Veřejné API

/**
 * Builds the character's form (vehicle, object or building) in the coordinate system of `parent`,
 * standing where the character stands and colored by the character's own palette. Moving parts
 * (wheels, propellers, flags, a hammer), particles (exhaust, smoke, sparks, bubbles), real lights,
 * light cones and ripples play in `animate`. Repeated builds reuse the cached template and geometry.
 */
export function createVoxelForm(form: AvatarForm, character: VoxelPose, parent: THREE.Object3D, opts: { lights?: boolean; detailed?: boolean } = {}): VoxelFormObject {
  const palette = characterPalette(character);
  const branch = legacyEvolutionSpec(form) ?? branchVariantSpec(form);
  const vehicle = branch ?? themedVehicleSpec(form);
  let floor = Infinity;
  for (const cell of character.cells) floor = Math.min(floor, cell.position.y);
  floor -= character.size / 68;
  return createVoxelObject(formTemplate(form, opts.detailed), parent, {
    cs: character.size / (23 * (vehicle?.resolution ?? FORM_RESOLUTION[form.kind] ?? 1)),
    paint: formPaint(palette.colors),
    paletteKey: palette.key,
    position: new THREE.Vector3(character.center.x, floor + character.size * (vehicle?.lift ?? FORM_LIFT[form.kind] ?? 0), character.center.z),
    yaw: vehicle?.yaw ?? FORM_YAW[form.kind],
    motion: branch?.motion ?? FORM_MOTION[form.kind],
    size: character.size,
    name: "Voxel form",
    lights: opts.lights ?? true,
    padLights: true,
  });
}

/** Postavička z kostek pro avatary bez 3D modelu, vysoká `height`, stojí na y = 0 rodiče. */
export function createVoxelFigure(traits: FigureTraits, parent: THREE.Object3D, height: number, opts: { lights?: boolean; detailed?: boolean } = {}): VoxelFormObject {
  const template = figureTemplate(traits, opts.detailed);
  return createVoxelObject(template, parent, {
    cs: height / (template.top || 1),
    paint: figurePaint,
    paletteKey: "figure",
    position: new THREE.Vector3(0, 0, 0),
    yaw: 0,
    motion: "still",
    size: height,
    name: "Voxel figure",
    lights: opts.lights ?? true,
    padLights: template.lights.length > 0,
  });
}

/**
 * Připraví tvar dopředu: postaví šablonu (model, skryté stěny, zapečené světlo) a s `character` i obarvenou
 * geometrii pro jeho paletu. Další `createVoxelForm` se stejným tvarem a postavou už jen sestaví sítě.
 * Opakované volání je levné (vyhledání v mezipaměti).
 */
export function prewarmVoxelForm(form: AvatarForm, character?: VoxelPose, detailed = false): void {
  const template = formTemplate(form, detailed);
  if (!character) return;
  const palette = characterPalette(character);
  paletteGeometries(template, palette.key, paintTable(template, formPaint(palette.colors)));
}

/** Připraví postavičku z kostek dopředu (šablona i geometrie). */
export function prewarmVoxelFigure(traits: FigureTraits): void {
  const template = figureTemplate(traits);
  paletteGeometries(template, "figure", paintTable(template, figurePaint));
}

/**
 * Připraví několik tvarů po jednom ve volných chvílích prohlížeče (requestIdleCallback, jinak setTimeout),
 * aby příprava sama nezadrhla snímek. Vrací funkci, která zbytek zruší.
 */
export function prewarmVoxelForms(forms: readonly AvatarForm[], character?: VoxelPose, detailed = false): () => void {
  let cancelled = false;
  let i = 0;
  let handle: number | ReturnType<typeof setTimeout> | null = null;
  const idle = typeof window !== "undefined" && typeof window.requestIdleCallback === "function";
  const schedule = () => {
    handle = idle ? window.requestIdleCallback(step, { timeout: 600 }) : setTimeout(step, 16);
  };
  const step = () => {
    handle = null;
    if (cancelled || i >= forms.length) return;
    prewarmVoxelForm(forms[i++], character, detailed);
    if (i < forms.length) schedule();
  };
  schedule();
  return () => {
    cancelled = true;
    if (handle === null) return;
    if (idle) window.cancelIdleCallback(handle as number);
    else clearTimeout(handle as ReturnType<typeof setTimeout>);
  };
}

/**
 * Zkompiluje shadery tvarů dopředu: sdílené materiály, částice, záře, kužele a kruhy. S `lights` (výchozí)
 * dočasně přidá do scény tři bodová světla, která každý tvar se světly nese, takže se ve stejném stavu
 * světel předkompilují i ostatní materiály scény (avatar, zem) a první proměna nečeká na shadery.
 */
export function compileVoxelForms(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera, opts: { lights?: boolean } = {}): Promise<void> {
  const r = resources();
  const probe = new THREE.Group();
  probe.name = "Voxel shader warm-up";
  const triangle = new THREE.BufferGeometry();
  triangle.setAttribute("position", new THREE.BufferAttribute(new Float32Array([0, 0, 0, 1e-4, 0, 0, 0, 1e-4, 0]), 3));
  triangle.setAttribute("normal", new THREE.BufferAttribute(new Int8Array([0, 0, 127, 0, 0, 127, 0, 0, 127]), 3, true));
  triangle.setAttribute("color", new THREE.BufferAttribute(new Float32Array(9), 3));
  for (const kind of SHADINGS) {
    const mesh = new THREE.Mesh(triangle, r.materials[kind]);
    mesh.castShadow = kind !== "glow" && kind !== "clear";
    probe.add(mesh);
  }
  for (const material of [r.particle, r.spark]) {
    const mesh = new THREE.InstancedMesh(r.dot, material, 1);
    mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(3), 3);
    probe.add(mesh);
  }
  const beam = takeBeam(new THREE.Color(), 0), ring = takeRing(new THREE.Color()), halo = takeHalo(1);
  probe.add(new THREE.Mesh(coneGeometry(1, 1), beam), new THREE.Mesh(r.ring, ring), new THREE.Points(triangle, halo));
  if (opts.lights ?? true) for (let i = 0; i < MAX_LIGHTS; i++) probe.add(new THREE.PointLight(0xffffff, 0, 1, 2));
  scene.add(probe);
  let done: Promise<unknown>;
  try {
    // compileAsync zkompiluje synchronně a pak jen čeká, než ovladač dokončí paralelní překlad.
    done = typeof renderer.compileAsync === "function" ? renderer.compileAsync(scene, camera) : Promise.resolve(renderer.compile(scene, camera));
  } finally {
    scene.remove(probe);
  }
  const finish = () => {
    release(beamPool, beam);
    release(ringPool, ring);
    release(haloPool, halo);
    triangle.dispose();
  };
  return done.then(finish, finish);
}

/** Uvolní všechny uložené šablony a geometrie (např. při odchodu ze stránky s mnoha avatary). */
export function clearVoxelFormCache(): void {
  for (const cache of [standardTemplates, profileTemplates]) {
    for (const template of cache.values()) for (const list of template.palettes.values()) for (const geometry of list) geometry.dispose();
    cache.clear();
  }
}

// ---------------------------------------------------------------------------------------------
// Instance tvaru

type ObjectOptions = {
  cs: number; paint: (c: Paint) => THREE.Color; paletteKey: string; position: THREE.Vector3; yaw: number; motion: FormMotion;
  size: number; name: string; lights: boolean; padLights: boolean;
};
type DynamicLayer = { attr: THREE.BufferAttribute; base: Float32Array; phases: Float32Array };
type SwayLayer = { attr: THREE.BufferAttribute; base: Float32Array; along: Uint16Array; values: Float32Array; offsets: Float32Array };
type PartObject = {
  spec: PartSpec;
  holder: THREE.Group;
  base: THREE.Vector3;
  colors: DynamicLayer[];
  sways: SwayLayer[];
  halo: THREE.PointsMaterial | null;
  lights: { light: THREE.PointLight; intensity: number }[];
  beams: { material: THREE.ShaderMaterial; opacity: number; pulse: number }[];
  dynamic: boolean;
};
type EmitterObject = {
  spec: EmitterSpec;
  count: number;
  mesh: THREE.InstancedMesh | null;
  /** Stav částic v typovaných polích: poloha, rychlost, stáří, délka života (v jednotkách mřížky). */
  state: Float32Array;
  tint: Uint8Array;
  live: Uint8Array;
  shown: Uint8Array;
  alive: number;
  cursor: number;
  debt: number;
  nextBurst: number;
  colors: THREE.Color[];
  ramp: THREE.Color[] | null;
};
type RingObject = { mesh: THREE.Mesh; material: THREE.MeshBasicMaterial; from: number; to: number; period: number; offset: number; opacity: number };

const AXES = { x: new THREE.Vector3(1, 0, 0), y: new THREE.Vector3(0, 1, 0), z: new THREE.Vector3(0, 0, 1) };
const DOWN = new THREE.Vector3(0, -1, 0);
const HIDDEN = new THREE.Matrix4().makeScale(0, 0, 0);
const STATE = 8; // x, y, z, vx, vy, vz, age, life

function createVoxelObject(template: Template, parent: THREE.Object3D, options: ObjectOptions): VoxelFormObject {
  const { cs, paint, motion } = options;
  const r = resources();
  const group = new THREE.Group();
  group.name = options.name;
  group.userData.voxelStats = template.stats;
  group.position.copy(options.position);
  group.rotation.y = options.yaw;
  parent.add(group);

  // Bod modelu → místo ve skupině. Spodek nejnižší kostičky leží půl kostky nad počátkem, jako dřív.
  const P = (x: number, y: number, z: number, out = new THREE.Vector3()) => out.set(x * cs, (y + 1) * cs, z * cs);

  const rgb = paintTable(template, paint);
  const sharedGeometries = paletteGeometries(template, options.paletteKey, rgb);
  const owned: THREE.BufferGeometry[] = [];
  const ownedMaterials = new Map<Shading, THREE.Material>();
  const pooled: (() => void)[] = [];

  // Každá část má vlastní skupinu s osou v pivotu, aby se mohla točit, kývat nebo kroužit.
  const parts: PartObject[] = [];
  const partByName = new Map<string, PartObject>();
  for (const pt of template.parts) {
    const spec = pt.spec;
    const holder = new THREE.Group();
    const base = P(...spec.pivot);
    holder.position.copy(base);
    group.add(holder);
    const object: PartObject = { spec, holder, base, colors: [], sways: [], halo: null, lights: [], beams: [], dynamic: pt.dynamic };
    for (const layer of pt.layers) {
      let geometry: THREE.BufferGeometry;
      if (layer.slot >= 0) geometry = sharedGeometries[layer.slot];
      else {
        const colors = vertexColors(layer, rgb);
        const positions = layer.sway ? layer.positions.slice() : layer.positions;
        geometry = layerGeometry(layer, layer.phases ? colors.slice() : colors, positions);
        owned.push(geometry);
        if (layer.phases) {
          const attr = geometry.getAttribute("color") as THREE.BufferAttribute;
          attr.setUsage(THREE.DynamicDrawUsage);
          object.colors.push({ attr, base: colors, phases: layer.phases });
        }
        if (layer.sway) {
          const attr = geometry.getAttribute("position") as THREE.BufferAttribute;
          attr.setUsage(THREE.DynamicDrawUsage);
          object.sways.push({ attr, base: layer.positions, along: layer.sway.along, values: layer.sway.values, offsets: new Float32Array(layer.sway.values.length) });
        }
      }
      let material = r.materials[layer.shading];
      if (template.detailed) {
        // The profile dissolve adjusts opacity per model. Keep the cached geometry shared.
        const existing = ownedMaterials.get(layer.shading);
        material = existing ?? material.clone();
        if (!existing) {
          material.alphaHash = !material.transparent;
          ownedMaterials.set(layer.shading, material);
        }
      }
      const mesh = new THREE.Mesh(geometry, material);
      mesh.scale.setScalar(cs);
      mesh.castShadow = layer.shading !== "glow" && layer.shading !== "clear";
      if (layer.shading === "clear") mesh.renderOrder = 2;
      if (layer.sway) mesh.frustumCulled = false;
      holder.add(mesh);
    }
    if (pt.halo) {
      const { positions, members } = pt.halo;
      const tints = new Float32Array(members.length * 3);
      members.forEach((list, i) => {
        let red = 0, green = 0, blue = 0;
        for (const p of list) {
          red += rgb[p * 3];
          green += rgb[p * 3 + 1];
          blue += rgb[p * 3 + 2];
        }
        const k = 1 / list.length;
        tints[i * 3] = red * k;
        tints[i * 3 + 1] = green * k;
        tints[i * 3 + 2] = blue * k;
      });
      const haloGeometry = new THREE.BufferGeometry();
      haloGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      haloGeometry.setAttribute("color", new THREE.BufferAttribute(tints, 3));
      const material = takeHalo(cs * 9 * (spec.halo ?? 1));
      const points = new THREE.Points(haloGeometry, material);
      points.scale.setScalar(cs);
      points.renderOrder = 3;
      holder.add(points);
      object.halo = material;
      owned.push(haloGeometry);
      pooled.push(() => release(haloPool, material));
    }
    parts.push(object);
    partByName.set(pt.name, object);
  }

  // Skutečná světla (nejvýš tři): svítí na tvar i okolí a blikají se svou částí. Tvary jich mají vždy stejně
  // (chybějící mají nulový jas), aby se při přechodu mezi tvary neměnil počet světel ve scéně a nepřekládaly shadery.
  if (options.lights) {
    const specs = template.lights.slice(0, MAX_LIGHTS);
    for (const spec of specs) {
      const owner = spec.part ? partByName.get(spec.part) : undefined;
      const intensity = spec.intensity * (4 * cs) ** 2;
      const light = new THREE.PointLight(paint(spec.color), intensity, spec.range * cs, 2);
      P(...spec.at, light.position);
      if (owner) {
        light.position.sub(owner.base);
        owner.holder.add(light);
        owner.lights.push({ light, intensity });
      } else group.add(light);
    }
    if (options.padLights) for (let i = specs.length; i < MAX_LIGHTS; i++) {
      const filler = new THREE.PointLight(0xffffff, 0, cs, 2);
      filler.name = "Voxel light slot";
      group.add(filler);
    }
  }

  // Světelné kužele: reflektory, paprsek majáku, vlečný paprsek, plamen motoru.
  for (const spec of template.beams) {
    const owner = spec.part ? partByName.get(spec.part) : undefined;
    const material = takeBeam(paint(spec.color), spec.opacity);
    pooled.push(() => release(beamPool, material));
    const cone = new THREE.Mesh(coneGeometry(spec.radius, spec.length), material);
    cone.renderOrder = 4;
    cone.scale.setScalar(cs);
    cone.quaternion.setFromUnitVectors(DOWN, new THREE.Vector3(...spec.dir).normalize());
    P(...spec.at, cone.position);
    const entry = { material, opacity: spec.opacity, pulse: spec.pulse ?? 0 };
    if (owner) {
      cone.position.sub(owner.base);
      owner.holder.add(cone);
      owner.beams.push(entry);
    } else {
      group.add(cone);
      if (entry.pulse) parts.push({ spec: { pivot: [0, 0, 0] }, holder: new THREE.Group(), base: new THREE.Vector3(), colors: [], sways: [], halo: null, lights: [], beams: [entry], dynamic: true });
    }
  }

  // Rozbíhavé kruhy na zemi a na vodě.
  const rings: RingObject[] = [];
  for (const spec of template.rings) {
    const count = spec.count ?? 1;
    for (let i = 0; i < count; i++) {
      const material = takeRing(paint(spec.color));
      pooled.push(() => release(ringPool, material));
      const mesh = new THREE.Mesh(r.ring, material);
      mesh.renderOrder = 1;
      P(...spec.at, mesh.position);
      group.add(mesh);
      rings.push({ mesh, material, from: spec.from, to: spec.to, period: spec.period, offset: i / count, opacity: spec.opacity ?? .4 });
    }
  }
  function animateRings(t: number | null) {
    for (const ring of rings) {
      const k = t === null ? (.4 + ring.offset) % 1 : (t / ring.period + ring.offset) % 1;
      ring.mesh.scale.setScalar(Math.max(1e-4, (ring.from + (ring.to - ring.from) * k) * cs));
      ring.material.opacity = ring.opacity * (1 - k) * Math.min(1, k * 6);
    }
  }

  // Částice: malá zásoba kostiček na zdroj; síť vznikne až při prvním pohybu (s vypnutým pohybem vůbec).
  const emitters: EmitterObject[] = template.emitters.map((spec) => {
    const count = Math.min(MAX_PARTICLES, Math.ceil((spec.burst ? spec.burst.count * Math.ceil(spec.life / spec.burst.period + 1) : spec.rate * spec.life) * 1.2) + 2);
    return {
      spec, count, mesh: null,
      state: new Float32Array(count * STATE), tint: new Uint8Array(count), live: new Uint8Array(count), shown: new Uint8Array(count),
      alive: 0, cursor: 0, debt: 0, nextBurst: 0,
      colors: spec.colors.map((c) => paint(c).clone()), ramp: spec.ramp ? spec.ramp.map((c) => paint(c).clone()) : null,
    };
  });
  function emitterMesh(emitter: EmitterObject) {
    const mesh = new THREE.InstancedMesh(r.dot, emitter.spec.glow ? r.spark : r.particle, emitter.count);
    mesh.frustumCulled = false;
    mesh.renderOrder = emitter.spec.glow ? 3 : 0;
    const matrices = mesh.instanceMatrix.array as Float32Array;
    matrices.fill(0);
    for (let i = 0; i < emitter.count; i++) matrices[i * 16 + 15] = 1;
    mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(emitter.count * 3), 3);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
    group.add(mesh);
    emitter.mesh = mesh;
    return mesh;
  }

  const baseY = group.position.y;
  const baseYaw = group.rotation.y;
  const color = new THREE.Color();
  const offset = new THREE.Vector3();
  const center = new THREE.Vector3();
  const matrix = new THREE.Matrix4();
  const spot = new THREE.Vector3();
  const turn = new THREE.Quaternion();
  const euler = new THREE.Euler();
  const scale = new THREE.Vector3();

  let partTime = 0;
  const waveOffset = (anim: Extract<NonNullable<PartSpec["anim"]>, { kind: "wave" }>, x: number) => {
    const distance = Math.abs(x);
    return Math.sin(partTime * anim.speed - distance * .9) * anim.amp * Math.min(1, distance / 2);
  };
  function animateParts(t: number) {
    partTime = t;
    for (const part of parts) {
      const { spec, holder: node, base } = part;
      const anim = spec.anim;
      node.position.copy(base);
      let level = 1;
      if (anim) switch (anim.kind) {
        case "spin":
          node.setRotationFromAxisAngle(AXES[anim.axis], t * anim.speed);
          break;
        case "swing":
          node.setRotationFromAxisAngle(AXES[anim.axis], Math.sin(t * anim.speed + (anim.phase ?? 0)) * anim.amp);
          break;
        case "strike":
          node.setRotationFromAxisAngle(AXES[anim.axis], -anim.amp * Math.abs(Math.sin(t * anim.speed)) ** .7);
          break;
        case "float":
          node.position.y += Math.sin(t * anim.speed) * anim.amp * cs;
          break;
        case "flicker": {
          const k = .75 + .25 * Math.sin(t * anim.speed) * Math.sin(t * anim.speed * 1.7 + 1);
          node.scale.set(.9 + k * .1, k * 1.15, .9 + k * .1);
          level = .45 + .65 * k;
          break;
        }
        case "orbit": {
          const angle = t * anim.speed + (anim.phase ?? 0);
          P(...anim.center, center);
          offset.copy(base).sub(center).applyAxisAngle(AXES[anim.axis], angle);
          node.position.copy(center).add(offset);
          if (!anim.upright) node.setRotationFromAxisAngle(AXES[anim.axis], angle);
          break;
        }
        case "wave":
          // Sloupce kostiček se vlní podle vzdálenosti od osy; posun se spočítá jednou na sloupec.
          for (const sway of part.sways) {
            const { values, offsets, along, base: from, attr } = sway;
            for (let k = 0; k < values.length; k++) {
              offsets[k] = waveOffset(anim, values[k]);
            }
            const to = attr.array as Float32Array;
            const axis = anim.axis === "y" ? 1 : 2;
            to.set(from);
            for (let v = 0; v < along.length; v++) to[v * 3 + axis] += offsets[along[v]];
            attr.needsUpdate = true;
          }
          break;
        case "blink":
          break;
      }
      if (spec.bob) node.position.y += Math.sin(t * spec.bob.speed) * spec.bob.amp * cs;
      if (!part.dynamic) continue;
      const tw = spec.twinkle;
      const blink = anim?.kind === "blink" ? anim.speed : 0;
      const low = tw?.low ?? 0;
      // Jas celé části (pro záři, světla a kužele); u běžící vlny je to průměr.
      const twLevel = tw ? (tw.chase ? low + (1 - low) * .5 : low + (1 - low) * (.5 + .5 * Math.sin(t * tw.speed * Math.PI + (tw.phase ?? 0)))) : 1;
      const partLevel = level * twLevel * (blink ? .7 : 1);
      const uniform = !(tw?.chase) && !blink;
      for (const layer of part.colors) {
        const { base: from, phases, attr } = layer;
        const to = attr.array as Float32Array;
        const flat = level * twLevel;
        for (let v = 0, o = 0; v < phases.length; v++, o += 3) {
          let k = flat;
          if (!uniform) {
            k = level;
            if (tw) k *= tw.chase ? low + (1 - low) * (.5 + .5 * Math.sin(t * tw.speed * Math.PI + (tw.phase ?? 0) - phases[v])) : twLevel;
            if (blink) k *= .35 + .65 * (.5 + .5 * Math.sin(t * blink * Math.PI + phases[v] * 1.6));
          }
          to[o] = from[o] * k;
          to[o + 1] = from[o + 1] * k;
          to[o + 2] = from[o + 2] * k;
        }
        attr.needsUpdate = true;
      }
      if (part.halo) part.halo.opacity = .45 * Math.min(1.2, partLevel);
      for (const { light, intensity } of part.lights) light.intensity = intensity * partLevel;
      for (const beam of part.beams) {
        const pulse = beam.pulse ? .78 + .22 * Math.sin(t * beam.pulse) : 1;
        beam.material.uniforms.opacity.value = beam.opacity * Math.min(1.1, partLevel) * pulse;
      }
    }
  }

  function animateParticles(dt: number, t: number) {
    for (const emitter of emitters) {
      const { spec, state, live, shown, tint, count } = emitter;
      const mesh = emitter.mesh ?? emitterMesh(emitter);
      const spawn = () => {
        if (emitter.alive >= count) return;
        let i = emitter.cursor;
        while (live[i]) i = (i + 1) % count;
        emitter.cursor = (i + 1) % count;
        const area = spec.area ?? [0, 0, 0];
        const spread = spec.spread ?? 0;
        const o = i * STATE;
        state[o] = spec.at[0] + (Math.random() - .5) * area[0];
        state[o + 1] = spec.at[1] + (Math.random() - .5) * area[1];
        state[o + 2] = spec.at[2] + (Math.random() - .5) * area[2];
        state[o + 3] = spec.dir[0] + (Math.random() - .5) * spread;
        state[o + 4] = spec.dir[1] + (Math.random() - .5) * spread;
        state[o + 5] = spec.dir[2] + (Math.random() - .5) * spread;
        state[o + 6] = 0;
        state[o + 7] = spec.life * (.75 + Math.random() * .5);
        tint[i] = Math.floor(Math.random() * emitter.colors.length);
        live[i] = 1;
        emitter.alive++;
      };
      if (spec.burst) {
        if (t >= emitter.nextBurst) {
          for (let i = 0; i < spec.burst.count; i++) spawn();
          emitter.nextBurst = (Math.floor(t / spec.burst.period) + 1) * spec.burst.period;
        }
      } else {
        emitter.debt += dt * spec.rate;
        while (emitter.debt >= 1) {
          spawn();
          emitter.debt--;
        }
      }
      const drag = spec.drag ? Math.exp(-spec.drag * dt) : 1;
      const swirl = (spec.swirl ?? 0) * dt;
      const cos = Math.cos(swirl), sin = Math.sin(swirl);
      const gravity = (spec.gravity ?? 0) * dt;
      const matrices = mesh.instanceMatrix.array as Float32Array;
      const tints = mesh.instanceColor!.array as Float32Array;
      let changed = false;
      for (let i = 0; i < count; i++) {
        if (!live[i]) {
          if (shown[i]) {
            HIDDEN.toArray(matrices, i * 16);
            shown[i] = 0;
            changed = true;
          }
          continue;
        }
        const o = i * STATE;
        const age = (state[o + 6] += dt);
        const life = state[o + 7];
        if (age >= life) {
          live[i] = 0;
          emitter.alive--;
          HIDDEN.toArray(matrices, i * 16);
          shown[i] = 0;
          changed = true;
          continue;
        }
        state[o + 4] -= gravity;
        state[o + 3] *= drag;
        state[o + 4] *= drag;
        state[o + 5] *= drag;
        let x = (state[o] += state[o + 3] * dt);
        const y = (state[o + 1] += state[o + 4] * dt);
        let z = (state[o + 2] += state[o + 5] * dt);
        if (swirl) {
          const dx = x - spec.at[0], dz = z - spec.at[2];
          x = state[o] = spec.at[0] + dx * cos - dz * sin;
          z = state[o + 2] = spec.at[2] + dx * sin + dz * cos;
        }
        const k = age / life;
        const grow = 1 + ((spec.grow ?? 1) - 1) * k;
        const fade = k > .7 ? 1 - (k - .7) / .3 : 1;
        const appear = Math.min(1, k * 8);
        P(x, y, z, spot);
        turn.setFromEuler(euler.set(age * 2, age * 3, 0));
        scale.setScalar(Math.max(1e-4, spec.size * grow * fade * appear) * cs);
        matrix.compose(spot, turn, scale).toArray(matrices, i * 16);
        if (emitter.ramp) {
          const at = Math.min(.999, k) * (emitter.ramp.length - 1);
          const j = Math.floor(at);
          color.copy(emitter.ramp[j]).lerp(emitter.ramp[Math.min(j + 1, emitter.ramp.length - 1)], at - j);
        } else color.copy(emitter.colors[tint[i]]);
        // Svítící částice se sčítají se scénou, proto mizí ztmavnutím.
        if (spec.glow) color.multiplyScalar(fade);
        tints[i * 3] = color.r;
        tints[i * 3 + 1] = color.g;
        tints[i * 3 + 2] = color.b;
        shown[i] = 1;
        changed = true;
      }
      if (changed) {
        mesh.instanceMatrix.needsUpdate = true;
        mesh.instanceColor!.needsUpdate = true;
      }
    }
  }

  // Cíl proměny: stejné kostky v souřadnicích rodiče, seřazené odspodu jako při rozpadu postavy.
  const capture = (): VoxelPose => {
    group.updateMatrix();
    for (const { holder } of parts) holder.updateMatrix();
    const { pos, paint: paints, shade, part: partAt } = template.capture;
    const cells = Array.from({ length: paints.length }, (_, i) => {
      const { spec, holder } = parts[partAt[i]];
      const [x, y, z] = spec.pivot;
      const position = new THREE.Vector3(pos[i * 3] - x, pos[i * 3 + 1] - y, pos[i * 3 + 2] - z);
      if (spec.anim?.kind === "wave") {
        const offset = waveOffset(spec.anim, position.x);
        if (spec.anim.axis === "y") position.y += offset;
        else position.z += offset;
      }
      position.multiplyScalar(cs).applyMatrix4(holder.matrix).applyMatrix4(group.matrix);
      return { position, color: new THREE.Color().fromArray(rgb, paints[i] * 3).multiplyScalar(shade[i]) };
    });
    const bounds = new THREE.Box3().setFromPoints(cells.map((c) => c.position));
    // Velikost kostek během proměny se řídí velikostí postavy, aby se kostky nezvětšily.
    return { cells, center: bounds.getCenter(new THREE.Vector3()), size: options.size };
  };

  animateParts(0);
  animateRings(null);

  let disposed = false;
  return {
    group,
    stageBounds: {
      radius: template.radius * cs + Math.hypot(options.position.x, options.position.z),
      bottom: template.bottom * cs + options.position.y,
      top: template.top * cs + options.position.y,
    },
    capture,
    animate(time, dt) {
      if (motion === "drive") {
        group.position.y = baseY + Math.abs(Math.sin(time * 9)) * cs * .12;
        group.rotation.z = Math.sin(time * 9) * .006;
      } else if (motion === "hover") {
        group.position.y = baseY + (Math.sin(time * 2) * .5 + .5) * cs * .8;
        group.rotation.z = Math.sin(time * 1.3) * .03;
      } else if (motion === "spin") {
        group.position.y = baseY + (Math.sin(time * 2) * .5 + .5) * cs * .9;
        group.rotation.y = baseYaw + time * .6;
      } else if (motion === "sail") {
        group.position.y = baseY + Math.sin(time * 1.6) * cs * .25;
        group.rotation.x = Math.sin(time * 1.1) * .05;
        group.rotation.z = Math.sin(time * 1.6) * .03;
      }
      animateParts(time);
      animateRings(time);
      animateParticles(Math.min(dt, .05), time);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      group.removeFromParent();
      // Sdílené materiály a geometrie palety zůstávají v mezipaměti; uvolní se jen to, co patří této instanci.
      for (const emitter of emitters) emitter.mesh?.dispose();
      for (const geometry of owned) geometry.dispose();
      for (const material of ownedMaterials.values()) material.dispose();
      for (const give of pooled) give();
      group.traverse((o) => {
        if ((o as THREE.PointLight).isPointLight) (o as THREE.PointLight).dispose();
      });
    },
  };
}
