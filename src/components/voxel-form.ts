import * as THREE from "three";
import {
  buildAvatarFigure, buildFormModel, FORM_MOTION, FORM_YAW,
  type AvatarForm, type EmitterSpec, type FigureTraits, type FormCell, type FormModel, type FormMotion, type FormRole, type Paint, type PartSpec,
} from "@/lib/voxel-forms";
import { glowTexture, type VoxelPose } from "./voxel-morph";

const MAX_MORPH_CELLS = 1600;
const MAX_PARTICLES = 120;
const MAX_LIGHTS = 3;
const MAX_HALO_POINTS = 48;

export type VoxelFormObject = {
  group: THREE.Group;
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

type Shading = "solid" | "paint" | "metal" | "glass" | "clear" | "glow";
type Layer = { mesh: THREE.InstancedMesh; cells: FormCell[]; colors: THREE.Color[]; phases: number[] };
type PartObject = {
  spec: PartSpec;
  holder: THREE.Group;
  base: THREE.Vector3;
  layers: Layer[];
  halo: THREE.PointsMaterial | null;
  lights: { light: THREE.PointLight; intensity: number }[];
  beams: { material: THREE.ShaderMaterial; opacity: number; pulse: number }[];
  dynamic: boolean;
};
type Particle = { x: number; y: number; z: number; vx: number; vy: number; vz: number; age: number; life: number; tint: number };
type EmitterObject = { spec: EmitterSpec; mesh: THREE.InstancedMesh; particles: Particle[]; debt: number; nextBurst: number; colors: THREE.Color[]; ramp: THREE.Color[] | null };
type RingObject = { mesh: THREE.Mesh; material: THREE.MeshBasicMaterial; from: number; to: number; period: number; offset: number; opacity: number };

const AXES = { x: new THREE.Vector3(1, 0, 0), y: new THREE.Vector3(0, 1, 0), z: new THREE.Vector3(0, 0, 1) };
const DOWN = new THREE.Vector3(0, -1, 0);

/**
 * Builds the character's form (vehicle, object or building) in the coordinate system of `parent`,
 * standing where the character stands and colored by the character's own palette. Moving parts
 * (wheels, propellers, flags, a hammer), particles (exhaust, smoke, sparks, bubbles), real lights,
 * light cones and ripples play in `animate`.
 */
export function createVoxelForm(form: AvatarForm, character: VoxelPose, parent: THREE.Object3D, opts: { lights?: boolean } = {}): VoxelFormObject {
  const palette = paletteOf(character);
  let floor = Infinity;
  for (const cell of character.cells) floor = Math.min(floor, cell.position.y);
  floor -= character.size / 68;
  return createVoxelObject(buildFormModel(form), parent, {
    cs: character.size / 23,
    paint: (c) => (c.startsWith("#") ? new THREE.Color(c) : palette[c as FormRole].clone()),
    position: new THREE.Vector3(character.center.x, floor, character.center.z),
    yaw: FORM_YAW[form.kind],
    motion: FORM_MOTION[form.kind],
    size: character.size,
    name: "Voxel form",
    lights: opts.lights ?? true,
  });
}

/** Postavička z kostek pro avatary bez 3D modelu, vysoká `height`, stojí na y = 0 rodiče. */
export function createVoxelFigure(traits: FigureTraits, parent: THREE.Object3D, height: number, opts: { lights?: boolean } = {}): VoxelFormObject {
  const model = buildAvatarFigure(traits);
  let top = 0;
  for (const cell of model.cells) top = Math.max(top, cell.y + 1 + model.cell / 2);
  const cs = height / top;
  return createVoxelObject(model, parent, {
    cs,
    paint: (c) => new THREE.Color(c.startsWith("#") ? c : "#b5c8e3"),
    position: new THREE.Vector3(0, 0, 0),
    yaw: 0,
    motion: "still",
    size: height,
    name: "Voxel figure",
    lights: opts.lights ?? true,
  });
}

type ObjectOptions = {
  cs: number; paint: (c: Paint) => THREE.Color; position: THREE.Vector3; yaw: number; motion: FormMotion; size: number; name: string; lights: boolean;
};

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

function createVoxelObject(model: FormModel, parent: THREE.Object3D, options: ObjectOptions): VoxelFormObject {
  const { cs, paint, motion } = options;
  const group = new THREE.Group();
  group.name = options.name;
  group.position.copy(options.position);
  group.rotation.y = options.yaw;
  parent.add(group);

  // Bod modelu → místo ve skupině. Spodek nejnižší kostičky leží půl kostky nad počátkem, jako dřív.
  const P = (x: number, y: number, z: number, out = new THREE.Vector3()) => out.set(x * cs, (y + 1) * cs, z * cs);

  const geometry = new THREE.BoxGeometry(cs * model.cell, cs * model.cell, cs * model.cell);
  const dot = new THREE.BoxGeometry(cs, cs, cs);
  const materials: Record<Shading, THREE.Material> = {
    solid: new THREE.MeshStandardMaterial({ roughness: .82, metalness: .04 }),
    paint: new THREE.MeshStandardMaterial({ roughness: .36, metalness: .16 }),
    metal: new THREE.MeshStandardMaterial({ roughness: .3, metalness: .82 }),
    glass: new THREE.MeshStandardMaterial({ roughness: .06, metalness: .2, envMapIntensity: 1.6 }),
    clear: new THREE.MeshStandardMaterial({ roughness: .05, metalness: .1, envMapIntensity: 1.6, transparent: true, opacity: .38, depthWrite: false }),
    glow: new THREE.MeshBasicMaterial({ toneMapped: false }),
  };
  const spark = new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  const disposables: { dispose: () => void }[] = [];
  const holder = new THREE.Object3D();
  const shadingOf = (cell: FormCell, glow: boolean): Shading => {
    if (glow) return "glow";
    switch (cell.m) {
      case "metal": case "glass": case "clear": case "paint": return cell.m;
      default: return "solid";
    }
  };

  // Každá část má vlastní skupinu s osou v pivotu, aby se mohla točit, kývat nebo kroužit.
  const byPart = new Map<string, FormCell[]>();
  for (const name of Object.keys(model.parts)) byPart.set(name, []);
  for (const cell of model.cells) (byPart.get(cell.p) ?? byPart.set(cell.p, []).get(cell.p)!).push(cell);
  const parts: PartObject[] = [];
  const partByName = new Map<string, PartObject>();
  const colorsByCell = new Map<FormCell, THREE.Color>();
  for (const [name, cells] of byPart) {
    const spec: PartSpec = model.parts[name] ?? { pivot: [0, 0, 0] };
    const part = new THREE.Group();
    const base = P(...spec.pivot);
    part.position.copy(base);
    group.add(part);
    const glow = !!spec.glow;
    const buckets = new Map<Shading, FormCell[]>();
    for (const cell of cells) {
      const kind = shadingOf(cell, glow);
      (buckets.get(kind) ?? buckets.set(kind, []).get(kind)!).push(cell);
    }
    const layers: Layer[] = [];
    for (const [kind, list] of buckets) {
      const mesh = new THREE.InstancedMesh(geometry, materials[kind], list.length);
      mesh.castShadow = kind !== "glow" && kind !== "clear";
      if (kind === "clear") mesh.renderOrder = 2;
      const colors = list.map((cell) => paint(cell.c).multiplyScalar(cell.t ?? 1));
      list.forEach((cell, i) => {
        P(cell.x, cell.y, cell.z, holder.position).sub(base);
        holder.updateMatrix();
        mesh.setMatrixAt(i, holder.matrix);
        mesh.setColorAt(i, colors[i]);
        colorsByCell.set(cell, colors[i]);
      });
      part.add(mesh);
      layers.push({ mesh, cells: list, colors, phases: list.map((c) => c.x * .8 + c.y * .6 + c.z * .5) });
    }

    // Záře kolem svítících kostek: měkké body sečtené do světla, jedna kulička na shluk kostiček.
    let halo: THREE.PointsMaterial | null = null;
    if (glow && cells.length) {
      const clusters = new Map<string, { p: THREE.Vector3; c: THREE.Color; n: number }>();
      for (const cell of cells) {
        const key = `${Math.round(cell.x / 1.5)},${Math.round(cell.y / 1.5)},${Math.round(cell.z / 1.5)}`;
        const cluster = clusters.get(key) ?? clusters.set(key, { p: new THREE.Vector3(), c: new THREE.Color(0, 0, 0), n: 0 }).get(key)!;
        cluster.p.add(P(cell.x, cell.y, cell.z).sub(base));
        cluster.c.add(paint(cell.c));
        cluster.n++;
      }
      const list = [...clusters.values()];
      const step = Math.max(1, list.length / MAX_HALO_POINTS);
      const picked = Array.from({ length: Math.min(MAX_HALO_POINTS, list.length) }, (_, i) => list[Math.floor(i * step)]);
      const positions = new Float32Array(picked.length * 3);
      const tints = new Float32Array(picked.length * 3);
      picked.forEach(({ p, c, n }, i) => {
        p.multiplyScalar(1 / n).toArray(positions, i * 3);
        c.multiplyScalar(1 / n).toArray(tints, i * 3);
      });
      const haloGeometry = new THREE.BufferGeometry();
      haloGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      haloGeometry.setAttribute("color", new THREE.BufferAttribute(tints, 3));
      halo = new THREE.PointsMaterial({
        size: cs * 9 * (spec.halo ?? 1), map: glowTexture(), vertexColors: true, transparent: true, opacity: .45,
        blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
      });
      const points = new THREE.Points(haloGeometry, halo);
      points.renderOrder = 3;
      part.add(points);
      disposables.push(haloGeometry, halo);
    }
    const anim = spec.anim?.kind;
    const object: PartObject = {
      spec, holder: part, base, layers, halo, lights: [], beams: [],
      dynamic: !!spec.twinkle || anim === "blink" || anim === "flicker",
    };
    parts.push(object);
    partByName.set(name, object);
  }

  // Skutečná světla (nejvýš tři): svítí na tvar i okolí a blikají se svou částí.
  const lights = options.lights ? model.lights.slice(0, MAX_LIGHTS) : [];
  for (const spec of lights) {
    const owner = spec.part ? partByName.get(spec.part) : undefined;
    const intensity = spec.intensity * (4 * cs) ** 2;
    const light = new THREE.PointLight(paint(spec.color), intensity, spec.range * cs, 2);
    P(...spec.at, light.position);
    if (owner) {
      light.position.sub(owner.base);
      owner.holder.add(light);
      owner.lights.push({ light, intensity });
    } else group.add(light);
    disposables.push(light);
  }

  // Světelné kužele: reflektory, paprsek majáku, vlečný paprsek, plamen motoru.
  for (const spec of model.beams) {
    const owner = spec.part ? partByName.get(spec.part) : undefined;
    const coneGeometry = new THREE.ConeGeometry(spec.radius * cs, spec.length * cs, 24, 1, true);
    coneGeometry.translate(0, -spec.length * cs / 2, 0);
    const material = new THREE.ShaderMaterial({
      uniforms: { color: { value: paint(spec.color) }, opacity: { value: spec.opacity } },
      vertexShader: BEAM_VERTEX, fragmentShader: BEAM_FRAGMENT,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    });
    const cone = new THREE.Mesh(coneGeometry, material);
    cone.renderOrder = 4;
    cone.quaternion.setFromUnitVectors(DOWN, new THREE.Vector3(...spec.dir).normalize());
    P(...spec.at, cone.position);
    const entry = { material, opacity: spec.opacity, pulse: spec.pulse ?? 0 };
    if (owner) {
      cone.position.sub(owner.base);
      owner.holder.add(cone);
      owner.beams.push(entry);
    } else {
      group.add(cone);
      if (entry.pulse) parts.push({ spec: { pivot: [0, 0, 0] }, holder: new THREE.Group(), base: new THREE.Vector3(), layers: [], halo: null, lights: [], beams: [entry], dynamic: true });
    }
    disposables.push(coneGeometry, material);
  }

  // Rozbíhavé kruhy na zemi a na vodě.
  const ringGeometry = new THREE.RingGeometry(.86, 1, 48);
  ringGeometry.rotateX(-Math.PI / 2);
  const rings: RingObject[] = [];
  for (const spec of model.rings) {
    const count = spec.count ?? 1;
    for (let i = 0; i < count; i++) {
      const material = new THREE.MeshBasicMaterial({ color: paint(spec.color), transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
      const mesh = new THREE.Mesh(ringGeometry, material);
      mesh.renderOrder = 1;
      P(...spec.at, mesh.position);
      group.add(mesh);
      rings.push({ mesh, material, from: spec.from, to: spec.to, period: spec.period, offset: i / count, opacity: spec.opacity ?? .4 });
      disposables.push(material);
    }
  }
  function animateRings(t: number | null) {
    for (const ring of rings) {
      const k = t === null ? (.4 + ring.offset) % 1 : (t / ring.period + ring.offset) % 1;
      ring.mesh.scale.setScalar(Math.max(1e-4, (ring.from + (ring.to - ring.from) * k) * cs));
      ring.material.opacity = ring.opacity * (1 - k) * Math.min(1, k * 6);
    }
  }

  // Částice: malá zásoba kostiček na zdroj, které se znovu používají.
  const emitters: EmitterObject[] = model.emitters.map((spec) => {
    const count = Math.min(MAX_PARTICLES, Math.ceil((spec.burst ? spec.burst.count * Math.ceil(spec.life / spec.burst.period + 1) : spec.rate * spec.life) * 1.2) + 2);
    const mesh = new THREE.InstancedMesh(dot, spec.glow ? spark : materials.solid, count);
    mesh.frustumCulled = false;
    mesh.renderOrder = spec.glow ? 3 : 0;
    holder.position.set(0, 0, 0);
    holder.scale.setScalar(0);
    holder.updateMatrix();
    for (let i = 0; i < count; i++) {
      mesh.setMatrixAt(i, holder.matrix);
      mesh.setColorAt(i, new THREE.Color(0, 0, 0));
    }
    holder.scale.setScalar(1);
    group.add(mesh);
    return { spec, mesh, particles: [], debt: 0, nextBurst: 0, colors: spec.colors.map(paint), ramp: spec.ramp ? spec.ramp.map(paint) : null };
  });

  // Cíl proměny: stejné kostky v souřadnicích rodiče, seřazené odspodu jako při rozpadu postavy.
  const cells = model.cells;
  const order = cells.map((_, i) => i).sort((a, b) => cells[a].y - cells[b].y || Math.atan2(cells[a].z, cells[a].x) - Math.atan2(cells[b].z, cells[b].x));
  const skip = Math.max(1, order.length / MAX_MORPH_CELLS);
  const picked = Array.from({ length: Math.min(MAX_MORPH_CELLS, order.length) }, (_, i) => order[Math.floor(i * skip)]);
  const capture = (): VoxelPose => {
    group.updateMatrix();
    const poseCells = picked.map((i) => ({
      position: P(cells[i].x, cells[i].y, cells[i].z).applyMatrix4(group.matrix),
      color: colorsByCell.get(cells[i])!.clone(),
    }));
    const bounds = new THREE.Box3().setFromPoints(poseCells.map((c) => c.position));
    // Velikost kostek během proměny se řídí velikostí postavy, aby se kostky nezvětšily.
    return { cells: poseCells, center: bounds.getCenter(new THREE.Vector3()), size: options.size };
  };

  const baseY = group.position.y;
  const baseYaw = group.rotation.y;
  const color = new THREE.Color();
  const offset = new THREE.Vector3();
  const center = new THREE.Vector3();

  function animateParts(t: number) {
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
          for (const layer of part.layers) {
            layer.cells.forEach((cell, i) => {
              const along = cell.x - spec.pivot[0];
              const sway = Math.sin(t * anim.speed - Math.abs(along) * .9) * anim.amp * Math.min(1, Math.abs(along) / 2);
              const up = anim.axis === "y" ? sway : 0;
              holder.position.set(along * cs, (cell.y - spec.pivot[1] + up) * cs, (cell.z - spec.pivot[2] + sway - up) * cs);
              holder.updateMatrix();
              layer.mesh.setMatrixAt(i, holder.matrix);
            });
            layer.mesh.instanceMatrix.needsUpdate = true;
          }
          break;
        case "blink":
          break;
      }
      if (spec.bob) node.position.y += Math.sin(t * spec.bob.speed) * spec.bob.amp * cs;
      if (!part.dynamic) continue;
      const tw = spec.twinkle;
      const blink = anim?.kind === "blink" ? anim.speed : 0;
      // Jas celé části (pro záři, světla a kužele); u běžící vlny je to průměr.
      const twLevel = tw ? (tw.chase ? (tw.low ?? 0) + (1 - (tw.low ?? 0)) * .5 : (tw.low ?? 0) + (1 - (tw.low ?? 0)) * (.5 + .5 * Math.sin(t * tw.speed * Math.PI + (tw.phase ?? 0)))) : 1;
      const partLevel = level * twLevel * (blink ? .7 : 1);
      for (const layer of part.layers) {
        layer.colors.forEach((base, i) => {
          let k = level;
          if (tw) {
            const low = tw.low ?? 0;
            k *= tw.chase ? low + (1 - low) * (.5 + .5 * Math.sin(t * tw.speed * Math.PI + (tw.phase ?? 0) - layer.phases[i])) : twLevel;
          }
          if (blink) k *= .35 + .65 * (.5 + .5 * Math.sin(t * blink * Math.PI + layer.phases[i] * 1.6));
          layer.mesh.setColorAt(i, color.copy(base).multiplyScalar(k));
        });
        if (layer.mesh.instanceColor) layer.mesh.instanceColor.needsUpdate = true;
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
      const { spec, particles } = emitter;
      const spawn = () => {
        if (particles.length >= emitter.mesh.count) return;
        const area = spec.area ?? [0, 0, 0];
        const spread = spec.spread ?? 0;
        particles.push({
          x: spec.at[0] + (Math.random() - .5) * area[0], y: spec.at[1] + (Math.random() - .5) * area[1], z: spec.at[2] + (Math.random() - .5) * area[2],
          vx: spec.dir[0] + (Math.random() - .5) * spread, vy: spec.dir[1] + (Math.random() - .5) * spread, vz: spec.dir[2] + (Math.random() - .5) * spread,
          age: 0, life: spec.life * (.75 + Math.random() * .5), tint: Math.floor(Math.random() * emitter.colors.length),
        });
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
      for (const p of particles) {
        p.age += dt;
        p.vy -= (spec.gravity ?? 0) * dt;
        p.vx *= drag;
        p.vy *= drag;
        p.vz *= drag;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.z += p.vz * dt;
        if (swirl) {
          const dx = p.x - spec.at[0], dz = p.z - spec.at[2];
          p.x = spec.at[0] + dx * cos - dz * sin;
          p.z = spec.at[2] + dx * sin + dz * cos;
        }
      }
      for (let i = particles.length - 1; i >= 0; i--) if (particles[i].age >= particles[i].life) particles.splice(i, 1);
      for (let i = 0; i < emitter.mesh.count; i++) {
        const p = particles[i];
        if (p) {
          const k = p.age / p.life;
          const grow = 1 + ((spec.grow ?? 1) - 1) * k;
          const fade = k > .7 ? 1 - (k - .7) / .3 : 1;
          const appear = Math.min(1, k * 8);
          P(p.x, p.y, p.z, holder.position);
          holder.scale.setScalar(Math.max(1e-4, spec.size * grow * fade * appear));
          holder.rotation.set(p.age * 2, p.age * 3, 0);
          if (emitter.ramp) {
            const at = Math.min(.999, k) * (emitter.ramp.length - 1);
            const j = Math.floor(at);
            color.copy(emitter.ramp[j]).lerp(emitter.ramp[Math.min(j + 1, emitter.ramp.length - 1)], at - j);
          } else color.copy(emitter.colors[p.tint]);
          // Svítící částice se sčítají se scénou, proto mizí ztmavnutím.
          if (spec.glow) color.multiplyScalar(fade);
          emitter.mesh.setColorAt(i, color);
        } else holder.scale.setScalar(0);
        holder.updateMatrix();
        emitter.mesh.setMatrixAt(i, holder.matrix);
      }
      holder.rotation.set(0, 0, 0);
      holder.scale.setScalar(1);
      emitter.mesh.instanceMatrix.needsUpdate = true;
      if (emitter.mesh.instanceColor) emitter.mesh.instanceColor.needsUpdate = true;
    }
  }

  animateParts(0);
  animateRings(null);

  return {
    group,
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
      group.removeFromParent();
      for (const part of parts) for (const layer of part.layers) layer.mesh.dispose();
      for (const emitter of emitters) emitter.mesh.dispose();
      for (const item of disposables) item.dispose();
      ringGeometry.dispose();
      geometry.dispose();
      dot.dispose();
      for (const material of Object.values(materials)) material.dispose();
      spark.dispose();
    },
  };
}
