import * as THREE from "three";

type Cell = { position: THREE.Vector3; color: THREE.Color };
export type VoxelPose = { cells: Cell[]; center: THREE.Vector3; size: number };
export type VoxelMorph = { update: (delta: number) => boolean; finish: () => void; mesh: THREE.InstancedMesh };

const MAX_CELLS = 1600;
// Jemnost mřížky: postava se rozpadne na kostičky o velikosti 1/GRID své výšky.
export const GRID = 34;
const DURATION = 1.75;
const ENERGY = new THREE.Color("#7fe3ff");
const SPARKS = 240;

let glowCache: THREE.CanvasTexture | null = null;
/** Měkká kulatá skvrna světla pro záře a jiskry (sdílená, nikdy se neuvolňuje). */
export function glowTexture(): THREE.Texture {
  if (glowCache) return glowCache;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const context = canvas.getContext("2d");
  if (context) {
    const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, "rgba(255,255,255,1)");
    gradient.addColorStop(.18, "rgba(255,255,255,.55)");
    gradient.addColorStop(.45, "rgba(255,255,255,.12)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 64, 64);
  }
  glowCache = new THREE.CanvasTexture(canvas);
  glowCache.colorSpace = THREE.SRGBColorSpace;
  return glowCache;
}

function colorOf(material: THREE.Material) {
  const paint = material as THREE.MeshStandardMaterial;
  return paint.color?.clone() ?? new THREE.Color("#b5c8e3");
}

function texturePixels(map: THREE.Texture) {
  const source = map.image as CanvasImageSource & { width?: number; height?: number };
  if (!source?.width || !source.height) return null;
  try {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 64;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) return null;
    context.drawImage(source, 0, 0, 64, 64);
    return context.getImageData(0, 0, 64, 64).data;
  } catch {
    return null;
  }
}

/** Sample colored surface cells in the parent coordinate system. */
export function captureVoxelPose(model: THREE.Object3D, parent: THREE.Object3D): VoxelPose | null {
  parent.updateWorldMatrix(true, true);
  const inverse = parent.matrixWorld.clone().invert();
  const bounds = new THREE.Box3();
  const parts: { mesh: THREE.Mesh; matrix: THREE.Matrix4 }[] = [];
  model.traverseVisible((part) => {
    const mesh = part as THREE.Mesh;
    if (!mesh.isMesh || mesh.getWorldScale(new THREE.Vector3()).lengthSq() < 1e-5) return;
    if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
    if (!mesh.geometry.boundingBox) return;
    const matrix = inverse.clone().multiply(mesh.matrixWorld);
    bounds.union(mesh.geometry.boundingBox.clone().applyMatrix4(matrix));
    parts.push({ mesh, matrix });
  });
  const dimensions = bounds.getSize(new THREE.Vector3());
  const size = Math.max(dimensions.x, dimensions.y, dimensions.z);
  if (!parts.length || !(size > 0)) return null;

  const cellSize = size / GRID;
  const pixels = new Map<THREE.Texture, Uint8ClampedArray | null>();
  const occupied = new Map<string, Cell>();
  const local = new THREE.Vector3(), point = new THREE.Vector3(), uv = new THREE.Vector2();
  for (const { mesh, matrix } of parts) {
    const geom = mesh.geometry;
    const positions = geom.getAttribute("position");
    const uvAttribute = geom.getAttribute("uv");
    if (!positions) continue;
    const indices = geom.index;
    const count = indices ? indices.count : positions.count;
    const materials = [mesh.material].flat();
    const groups = geom.groups.length ? geom.groups : [{ start: 0, count, materialIndex: 0 }];
    for (const group of groups) {
      const material = materials[group.materialIndex ?? 0];
      if (!material || material.opacity < .1) continue;
      const paint = colorOf(material);
      const texture = (material as THREE.MeshStandardMaterial).map;
      if (texture && !pixels.has(texture)) pixels.set(texture, texturePixels(texture));
      const textureData = texture && pixels.get(texture);
      const stride = Math.max(3, Math.floor(group.count / 9000) * 3);
      for (let i = group.start; i + 2 < group.start + group.count; i += stride) {
        const a = indices ? indices.getX(i) : i;
        const b = indices ? indices.getX(i + 1) : i + 1;
        const c = indices ? indices.getX(i + 2) : i + 2;
        point.fromBufferAttribute(positions, a)
          .add(local.fromBufferAttribute(positions, b))
          .add(local.fromBufferAttribute(positions, c))
          .multiplyScalar(1 / 3)
          .applyMatrix4(matrix);
        const x = Math.round(point.x / cellSize);
        const y = Math.round(point.y / cellSize);
        const z = Math.round(point.z / cellSize);
        const key = `${x}/${y}/${z}`;
        if (occupied.has(key)) continue;
        const color = paint.clone();
        if (texture && textureData && uvAttribute) {
          uv.set(uvAttribute.getX(a), uvAttribute.getY(a));
          texture.transformUv(uv);
          const u = Math.min(63, Math.max(0, Math.floor(uv.x * 64)));
          const v = Math.min(63, Math.max(0, Math.floor(uv.y * 64)));
          const start = (v * 64 + u) * 4;
          color.multiply(new THREE.Color().setRGB(
            textureData[start] / 255, textureData[start + 1] / 255, textureData[start + 2] / 255, THREE.SRGBColorSpace,
          ));
        }
        occupied.set(key, { position: new THREE.Vector3(x, y, z).multiplyScalar(cellSize), color });
      }
    }
  }

  const center = bounds.getCenter(new THREE.Vector3());
  const rank = (v: THREE.Vector3) => v.y * 3 / cellSize + Math.atan2(v.z - center.z, v.x - center.x);
  const ordered = [...occupied.values()].sort((a, b) => rank(a.position) - rank(b.position));
  if (!ordered.length) return null;
  const skip = Math.max(1, ordered.length / MAX_CELLS);
  const cells = Array.from({ length: Math.min(MAX_CELLS, ordered.length) }, (_, i) => ordered[Math.floor(i * skip)]);
  return { cells, center, size };
}

type Bounds = { minY: number; maxY: number; radius: number };
function boundsOf(pose: VoxelPose, center: THREE.Vector3): Bounds {
  let minY = Infinity, maxY = -Infinity, radius = 0;
  for (const { position } of pose.cells) {
    minY = Math.min(minY, position.y);
    maxY = Math.max(maxY, position.y);
    radius = Math.max(radius, Math.hypot(position.x - center.x, position.z - center.z));
  }
  return { minY, maxY: Math.max(maxY, minY + 1e-4), radius };
}

/** Materiál kostek, které při letu svítí vlastní barvou (atribut instanceGlow, 0 = bez záře). */
function glowingMaterial() {
  const material = new THREE.MeshStandardMaterial({ roughness: .55, metalness: .1 });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nattribute float instanceGlow;\nvarying float vGlow;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvGlow = instanceGlow;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float vGlow;")
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vGlow * 1.6;");
  };
  material.customProgramCacheKey = () => "voxel-morph-glow";
  return material;
}

/**
 * Proměna z kostek: snímací kruh projede starým tvarem a uvolní kostky, ty se rozletí ve víru kolem osy,
 * svítí a převrací se, pak se odspodu skládají do nového tvaru za druhým kruhem. Na konci se nový model
 * objeví v záblesku s rázovou vlnou po zemi. Všechny efekty jsou potomci `mesh`, takže se skryjí s ním.
 */
export function startVoxelMorph(parent: THREE.Object3D, model: THREE.Object3D, next: VoxelPose, previous?: VoxelPose | null): VoxelMorph {
  const geometry = new THREE.BoxGeometry(1, 1, 1);
  const material = glowingMaterial();
  const amount = Math.max(next.cells.length, previous?.cells.length ?? 0);
  const glow = new THREE.InstancedBufferAttribute(new Float32Array(amount), 1);
  glow.setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute("instanceGlow", glow);
  const mesh = new THREE.InstancedMesh(geometry, material, amount);
  mesh.name = "Voxel transition";
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled = false;
  mesh.castShadow = true;
  parent.add(mesh);

  const span = next.size;
  const axis = next.center.clone();
  const from = previous?.cells.length ? boundsOf(previous, axis) : { minY: next.center.y - span * .3, maxY: next.center.y + span * .5, radius: span * .45 };
  const to = boundsOf(next, axis);
  const hash = (i: number, k: number) => {
    const h = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
    return h - Math.floor(h);
  };

  const fragments = Array.from({ length: amount }, (_, i) => {
    const target = next.cells[Math.floor(i * next.cells.length / amount)];
    const original = previous?.cells[Math.floor(i * previous.cells.length / amount)];
    const j = hash(i, 1);
    const angle = i * 2.399963;
    const radius = span * (.19 + hash(i, 2) * .26);
    const start = original?.position.clone() ?? axis.clone().add(new THREE.Vector3(
      Math.cos(angle) * radius, (hash(i, 3) - .3) * span * .86, Math.sin(angle) * radius,
    ));
    const h0 = Math.min(1, Math.max(0, (start.y - from.minY) / (from.maxY - from.minY)));
    const h1 = (target.position.y - to.minY) / (to.maxY - to.minY);
    const a0 = Math.atan2(start.z - axis.z, start.x - axis.x);
    const a1 = Math.atan2(target.position.z - axis.z, target.position.x - axis.x);
    const turn = ((a1 - a0) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) + Math.PI * 2 * (j > .55 ? 1 : 0) + Math.PI;
    return {
      target, original, start, j,
      ts: .02 + h0 * .2 + j * .05,
      te: .5 + h1 * .3 + j * .05,
      a0, turn,
      r0: Math.hypot(start.x - axis.x, start.z - axis.z),
      r1: Math.hypot(target.position.x - axis.x, target.position.z - axis.z),
      rm: span * (.38 + j * .22),
      arc: span * (.12 + j * .2),
      spin: (2 + j * 3) * (i % 2 ? 1 : -1),
    };
  });

  // Jiskry: zásoba bodů, které se sčítají se scénou a mizí ztmavnutím.
  const sparkPositions = new Float32Array(SPARKS * 3);
  const sparkColors = new Float32Array(SPARKS * 3);
  const sparkGeometry = new THREE.BufferGeometry();
  sparkGeometry.setAttribute("position", new THREE.BufferAttribute(sparkPositions, 3).setUsage(THREE.DynamicDrawUsage));
  sparkGeometry.setAttribute("color", new THREE.BufferAttribute(sparkColors, 3).setUsage(THREE.DynamicDrawUsage));
  const sparkMaterial = new THREE.PointsMaterial({
    size: span / GRID * 3.2, map: glowTexture(), vertexColors: true, transparent: true,
    blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
  });
  const sparkPoints = new THREE.Points(sparkGeometry, sparkMaterial);
  sparkPoints.frustumCulled = false;
  sparkPoints.renderOrder = 5;
  mesh.add(sparkPoints);
  type Spark = { p: THREE.Vector3; v: THREE.Vector3; c: THREE.Color; age: number; life: number };
  const sparks: Spark[] = [];
  const emit = (at: THREE.Vector3, c: THREE.Color, speed: number) => {
    if (sparks.length >= SPARKS) return;
    const v = new THREE.Vector3(Math.random() - .5, Math.random() * .8 + .1, Math.random() - .5).normalize().multiplyScalar(speed * (.4 + Math.random() * .8));
    sparks.push({ p: at.clone(), v, c: c.clone().lerp(ENERGY, .4), age: 0, life: .35 + Math.random() * .45 });
  };

  // Kruhy: snímací (projede starým tvarem), stavěcí (jede nahoru s novým) a rázová vlna po zemi.
  const ringGeometry = new THREE.RingGeometry(.9, 1, 64);
  ringGeometry.rotateX(-Math.PI / 2);
  const ringMaterial = () => new THREE.MeshBasicMaterial({
    color: ENERGY, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false,
  });
  const scan = new THREE.Mesh(ringGeometry, ringMaterial());
  const build = new THREE.Mesh(ringGeometry, ringMaterial());
  const shock = new THREE.Mesh(ringGeometry, ringMaterial());
  for (const ring of [scan, build, shock]) {
    ring.position.set(axis.x, 0, axis.z);
    ring.renderOrder = 4;
    ring.visible = false;
    mesh.add(ring);
  }
  const flashMaterial = new THREE.SpriteMaterial({ map: glowTexture(), color: ENERGY, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const flash = new THREE.Sprite(flashMaterial);
  flash.position.copy(axis);
  flash.renderOrder = 6;
  flash.visible = false;
  mesh.add(flash);

  const cube = new THREE.Object3D();
  const color = new THREE.Color();
  const point = new THREE.Vector3();
  const cell = span / GRID;
  let elapsed = 0;
  let last = 0;
  let active = true;
  let shocked = false;
  const clamp = (x: number) => Math.min(1, Math.max(0, x));
  const ease = (x: number) => x * x * (3 - 2 * x);
  const bump = (p: number, a: number, b: number) => (p > a && p < b ? Math.sin(Math.PI * (p - a) / (b - a)) : 0);

  function paint(progress: number, dt: number) {
    model.visible = progress >= .88;
    const scanY = from.minY + (from.maxY - from.minY) * clamp(progress / .24);
    const vanish = 1 - ease(clamp((progress - .88) / .12));
    fragments.forEach((f, i) => {
      const { target, original, start, j, ts, te } = f;
      const u = clamp((progress - ts) / (te - ts));
      const e = ease(u);
      const air = Math.sin(Math.PI * u);
      let shine = 0;
      if (u <= 0) {
        cube.position.copy(start);
        cube.rotation.set(0, 0, 0);
        if (original) shine = clamp(1 - Math.abs(start.y - scanY) / (span * .07)) * .9;
      } else if (u >= 1) {
        cube.position.copy(target.position);
        cube.rotation.set(0, 0, 0);
        shine = clamp(1 - (progress - te) / .08);
      } else {
        const angle = f.a0 + f.turn * e;
        const base = f.r0 + (f.r1 - f.r0) * e;
        const r = base + (f.rm - base) * air;
        cube.position.set(axis.x + Math.cos(angle) * r, start.y + (target.position.y - start.y) * e + air * f.arc, axis.z + Math.sin(angle) * r);
        const tumble = air * f.spin;
        cube.rotation.set(tumble * .9, tumble * 1.3, tumble * .5);
        shine = .25 + .75 * air;
      }
      const born = original ? 1 : ease(clamp((progress - ts) / .08));
      const pop = progress > te ? 1 + .45 * clamp(1 - (progress - te) / .06) : 1;
      const scale = cell * (.62 + j * .3) * born * (1 - .35 * air) * pop * vanish;
      cube.scale.setScalar(Math.max(scale, 1e-5));
      cube.updateMatrix();
      mesh.setMatrixAt(i, cube.matrix);
      color.copy(original?.color ?? target.color).lerp(target.color, e).lerp(ENERGY, .55 * air);
      mesh.setColorAt(i, color);
      glow.setX(i, shine);
      // Jiskry při uvolnění a při dopadu kostky.
      if (dt > 0) {
        if (last < ts && progress >= ts && hash(i, 7) < .15) emit(start, color, span * .5);
        if (last < te && progress >= te && hash(i, 8) < .25) emit(target.position, target.color, span * .6);
      }
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    glow.needsUpdate = true;

    const showRing = (ring: THREE.Mesh, y: number, radius: number, opacity: number) => {
      ring.visible = opacity > .01;
      ring.position.y = y;
      ring.scale.setScalar(Math.max(radius, 1e-4));
      (ring.material as THREE.MeshBasicMaterial).opacity = opacity;
    };
    showRing(scan, scanY, from.radius * 1.15 + cell * 2, previous ? bump(progress, 0, .26) * .85 : 0);
    const buildH = clamp((progress - .5) / .3);
    showRing(build, to.minY + (to.maxY - to.minY) * buildH, to.radius * 1.15 + cell * 2, bump(progress, .48, .87) * .85);
    const k = clamp((progress - .86) / .14);
    showRing(shock, to.minY - cell * .4, span * (.3 + k * 1.0), progress > .86 ? (1 - k) * .8 : 0);
    const f = bump(progress, .84, .98);
    flash.visible = f > .01;
    flashMaterial.opacity = f * .8;
    flash.scale.setScalar(span * (.4 + 1.2 * clamp((progress - .84) / .14)));
    if (dt > 0 && !shocked && progress >= .86) {
      shocked = true;
      for (let n = 0; n < 40; n++) {
        const a = (n / 40) * Math.PI * 2;
        point.set(axis.x + Math.cos(a) * to.radius * .8, to.minY, axis.z + Math.sin(a) * to.radius * .8);
        emit(point, ENERGY, span * .7);
      }
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.age += dt;
      if (s.age >= s.life) {
        sparks.splice(i, 1);
        continue;
      }
      s.v.y -= span * 1.6 * dt;
      s.v.multiplyScalar(Math.exp(-2.2 * dt));
      s.p.addScaledVector(s.v, dt);
    }
    for (let i = 0; i < SPARKS; i++) {
      const s = sparks[i];
      if (s) {
        s.p.toArray(sparkPositions, i * 3);
        const fade = 1 - s.age / s.life;
        sparkColors[i * 3] = s.c.r * fade;
        sparkColors[i * 3 + 1] = s.c.g * fade;
        sparkColors[i * 3 + 2] = s.c.b * fade;
      } else {
        sparkColors[i * 3] = sparkColors[i * 3 + 1] = sparkColors[i * 3 + 2] = 0;
      }
    }
    sparkGeometry.attributes.position.needsUpdate = true;
    sparkGeometry.attributes.color.needsUpdate = true;
    sparkGeometry.setDrawRange(0, Math.max(1, sparks.length));
    last = progress;
  }

  function finish() {
    if (!active) return;
    active = false;
    model.visible = true;
    mesh.removeFromParent();
    mesh.dispose();
    geometry.dispose();
    material.dispose();
    sparkGeometry.dispose();
    sparkMaterial.dispose();
    ringGeometry.dispose();
    for (const ring of [scan, build, shock]) (ring.material as THREE.Material).dispose();
    flashMaterial.dispose();
  }

  paint(0, 0);
  return {
    mesh,
    finish,
    update(delta) {
      elapsed += delta;
      if (elapsed >= DURATION) finish();
      else paint(elapsed / DURATION, Math.min(delta, .05));
      return active;
    },
  };
}
