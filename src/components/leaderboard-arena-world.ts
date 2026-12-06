import * as THREE from "three";

export type ArenaWeather = "magic" | "snow" | "embers" | "clear";
const TAU = Math.PI * 2;
const STONE = ["#34465b", "#43566c", "#56677a", "#303e54", "#65758a"];
const METAL = ["#b89a56", "#d9c485", "#8d7950"];
const CROWD = ["#9a81e4", "#d9a85d", "#73bfc7", "#81b695", "#d67e91", "#a9b5d5"];
const sample = (n: number) => { const x = Math.sin(n * 127.1 + 73.2) * 43758.5453; return x - Math.floor(x); };
type Block = { x: number; y: number; z: number; w: number; h: number; d: number; color: string; yaw?: number };

export function createFantasyArena(stage: THREE.Group, compact: boolean) {
  const world = new THREE.Group();
  stage.add(world);
  const blocks: Block[] = [];
  const add = (x: number, y: number, z: number, w: number, h: number, d: number, color: string, yaw = 0) =>
    blocks.push({ x, y, z, w, h, d, color, yaw });
  const cube = new THREE.BoxGeometry(1, 1, 1);
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  // Stepped terraces, individual masonry blocks and crenellations. Everything static shares one draw call.
  for (let row = 0; row < 3; row++) {
    const radius = 4.5 + row * .47;
    const count = 27 + row * 3;
    for (let i = 0; i < count; i++) {
      const a = .12 + i / (count - 1) * (Math.PI - .24);
      add(Math.cos(a) * radius, .12 + row * .26, -Math.sin(a) * radius, .64, .25, .6, STONE[(i + row) % STONE.length], a - Math.PI / 2);
    }
  }
  for (let i = 0; i < 32; i++) {
    const a = .05 + i / 31 * (Math.PI - .1);
    const x = Math.cos(a) * 6.05, z = -Math.sin(a) * 6.05, yaw = a - Math.PI / 2;
    for (let row = 0; row < 8; row++) {
      const offset = (row % 2 - .5) * .1;
      add(x + Math.cos(yaw) * offset, .17 + row * .32, z - Math.sin(yaw) * offset, .61, .31, .49, STONE[(i * 3 + row) % STONE.length], yaw);
    }
    add(x, 2.67, z, .65, .12, .58, METAL[i % 3], yaw);
    if (i % 2 === 0) add(x, 2.91, z, .43, .37, .49, STONE[2], yaw);
  }
  for (const [j, a] of [.12, .55, 1.08, 2.06, 2.59, 3.02].entries()) {
    const x = Math.cos(a) * 6.03, z = -Math.sin(a) * 6.03;
    const height = 3.3 + (j % 2) * .38;
    for (let y = 0; y < 10; y++) add(x, .18 + y * height / 10, z, .78 - y * .012, height / 10 - .012, .78 - y * .012, STONE[(y + j) % STONE.length]);
    add(x, height + .02, z, 1, .14, 1, METAL[j % 3]);
    for (const dx of [-.35, .35]) for (const dz of [-.35, .35]) add(x + dx, height + .27, z + dz, .25, .4, .25, STONE[2]);
    for (let r = 0; r < 5; r++) add(x, height + .37 + r * .19, z, .76 - r * .15, .19, .76 - r * .15, j % 2 ? "#354673" : "#50396c");
    add(x, height + 1.38, z, .12, .22, .12, "#d0ac68");
  }
  // Arena paving and radial inlaid runes are physical voxels, not a backdrop texture.
  for (let i = 0; i < 48; i++) {
    const a = i / 48 * TAU;
    for (let r = 0; r < 2; r++) {
      const radius = 3.18 + r * .17;
      add(Math.cos(a) * radius, .024, Math.sin(a) * radius, .16 + r * .04, .045, .12, i % 4 === 0 ? "#d9ba70" : "#53668c", -a);
    }
  }
  for (let i = 0; i < 26; i++) {
    const x = (i % 13 - 6) * .35, z = 1.66 + Math.floor(i / 13) * .39;
    add(x, .019, z, .33, .036, .37, STONE[(i * 3) % STONE.length]);
  }
  const masonry = new THREE.InstancedMesh(cube, new THREE.MeshStandardMaterial({ roughness: .88, metalness: .12 }), blocks.length);
  blocks.forEach((b, i) => {
    dummy.position.set(b.x, b.y, b.z); dummy.scale.set(b.w, b.h, b.d); dummy.rotation.set(0, b.yaw ?? 0, 0); dummy.updateMatrix();
    masonry.setMatrixAt(i, dummy.matrix); masonry.setColorAt(i, color.set(b.color));
  });
  masonry.instanceMatrix.needsUpdate = true;
  if (masonry.instanceColor) masonry.instanceColor.needsUpdate = true;
  masonry.receiveShadow = true;
  world.add(masonry);

  const metal = new THREE.MeshStandardMaterial({ color: "#bca46f", metalness: .55, roughness: .5 });
  const wood = new THREE.MeshStandardMaterial({ color: "#45344d", roughness: .9 });
  const torches: THREE.Group[] = [];
  const banners: THREE.Group[] = [];
  const crystals: THREE.Group[] = [];
  const portals: THREE.Group[] = [];
  const hoverTargets: THREE.Object3D[] = [];
  const mesh = (parent: THREE.Object3D, material: THREE.Material, x: number, y: number, z: number, w: number, h: number, d: number) => {
    const part = new THREE.Mesh(cube, material);
    part.position.set(x, y, z); part.scale.set(w, h, d); parent.add(part); return part;
  };
  const emissive = (c: string) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: .65, roughness: .45, metalness: .15 });
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * 2.25, z = -3.1 - (2 - Math.abs(i - 2)) * .42;
    const pole = new THREE.Group(); pole.position.set(x, 0, z); world.add(pole);
    mesh(pole, wood, 0, 1.35, 0, .09, 2.7, .09);
    mesh(pole, metal, 0, 2.52, 0, .8, .075, .075);
    const cloth = new THREE.Group(); cloth.position.set(0, 2.44, 0); pole.add(cloth); banners.push(cloth);
    const clothMat = new THREE.MeshStandardMaterial({ color: ["#3b5f9e", "#703d82", "#9d7046", "#703d82", "#3b5f9e"][i], roughness: .9 });
    for (let k = 0; k < 5; k++) mesh(cloth, clothMat, (k - 2) * .13, -.44 + Math.abs(k - 2) * .045, 0, .14, .88 - Math.abs(k - 2) * .09, .055);
    mesh(cloth, metal, 0, -.32, .045, .12, .42, .025).rotation.z = Math.PI / 4;
    mesh(cloth, metal, 0, -.32, .047, .12, .42, .025).rotation.z = -Math.PI / 4;
  }
  const flameMat = emissive("#ff9d49"), flameTip = emissive("#ffe1a0");
  for (const x of [-3.6, -2.35, 2.35, 3.6]) {
    const torch = new THREE.Group(); torch.position.set(x, 0, -1.4 - Math.abs(x) * .14); world.add(torch);
    mesh(torch, wood, 0, .58, 0, .14, 1.15, .14);
    mesh(torch, metal, 0, 1.08, 0, .36, .12, .36);
    const fire = new THREE.Group(); fire.position.y = 1.15; torch.add(fire); torches.push(fire);
    mesh(fire, flameMat, 0, .13, 0, .24, .26, .24);
    mesh(fire, flameTip, .035, .3, -.025, .13, .22, .13);
    hoverTargets.push(...fire.children);
  }
  for (const [i, x] of [-2.9, 2.9, -4.25, 4.25].entries()) {
    const g = new THREE.Group(); g.position.set(x, .8 + (i > 1 ? .35 : 0), -2.35); world.add(g); crystals.push(g);
    const mat = emissive(i % 2 ? "#b894ff" : "#75e9ef");
    for (let k = 0; k < 5; k++) {
      const size = .32 - Math.abs(k - 2) * .075;
      mesh(g, mat, 0, (k - 2) * .105, 0, size, .11, size).rotation.y = Math.PI / 4;
    }
    hoverTargets.push(...g.children);
  }
  for (const [i, x] of [0, -1.22, 1.22].entries()) {
    const g = new THREE.Group(); g.position.set(x, 1.28, -1.08); world.add(g); portals.push(g);
    const accent = ["#f1cb73", "#9bb9ef", "#df9a67"][i];
    const glow = emissive(accent);
    for (let k = 0; k < 20; k++) {
      const a = k / 20 * TAU;
      const p = mesh(g, k % 5 === 0 ? glow : metal, Math.cos(a) * .55, Math.sin(a) * .83, 0, .19, .19, .13);
      p.rotation.z = a;
    }
    const veil = new THREE.Mesh(new THREE.CircleGeometry(.49, 24), new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: .14, depthWrite: false, side: THREE.DoubleSide }));
    veil.scale.y = 1.55; veil.position.z = -.025; g.add(veil); hoverTargets.push(veil);
  }
  // Two instanced boxes per spectator, no skeletons, textures, or independent animation loops.
  const count = compact ? 28 : 64;
  const crowd = new THREE.InstancedMesh(cube, new THREE.MeshStandardMaterial({ roughness: .85 }), count * 2);
  const people = Array.from({ length: count }, (_, i) => {
    const row = i % 2, a = .27 + Math.floor(i / 2) / Math.max(1, count / 2 - 1) * (Math.PI - .54);
    const r = 4.65 + row * .48;
    return { x: Math.cos(a) * r, y: .29 + row * .27, z: -Math.sin(a) * r, phase: sample(i) * TAU, yaw: a - Math.PI / 2 };
  });
  for (let i = 0; i < count; i++) {
    crowd.setColorAt(i * 2, color.set(CROWD[i % CROWD.length]));
    crowd.setColorAt(i * 2 + 1, color.set(["#d5a77c", "#a97a58", "#dbc7ae", "#9cb4bf"][i % 4]));
  }
  if (crowd.instanceColor) crowd.instanceColor.needsUpdate = true;
  crowd.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  crowd.frustumCulled = false;
  world.add(crowd);
  const particleCount = compact ? 40 : 100;
  const positions = new Float32Array(particleCount * 3);
  const dustGeometry = new THREE.BufferGeometry();
  dustGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const dust = new THREE.Points(dustGeometry, new THREE.PointsMaterial({ color: "#ffdda0", size: compact ? .033 : .045, transparent: true, opacity: .62, depthWrite: false, blending: THREE.AdditiveBlending }));
  dust.frustumCulled = false;
  world.add(dust);
  let hovered: THREE.Object3D | null = null;
  let pulseUntil = 0;
  let pulseStart = 0;
  const pulseColor = new THREE.Color("#ffdda0");
  const idleDust = new THREE.Color("#ffdda0");
  let weather: ArenaWeather = "magic";
  const ray = new THREE.Raycaster();
  const cursor = new THREE.Vector2();
  const update = (time: number, moving: boolean) => {
    const t = moving ? time : 0;
    const celebration = moving && time < pulseUntil ? Math.sin(Math.PI * Math.min(1, (time - pulseStart) / Math.max(.01, pulseUntil - pulseStart))) : 0;
    dust.visible = weather !== "clear" || celebration > 0;
    dust.material.color.copy(idleDust).lerp(pulseColor, celebration);
    banners.forEach((b, i) => { b.rotation.y = Math.sin(t * 1.3 + i * .72) * .16; b.rotation.x = Math.sin(t + i) * .06; });
    torches.forEach((f, i) => {
      const isHovered = hovered && f.children.includes(hovered);
      const n = Math.sin(t * 7.3 + i) * .08;
      f.scale.set(1 + n, 1 + n + (isHovered ? .35 : 0), 1 + n);
    });
    crystals.forEach((c, i) => {
      c.rotation.y = t * .46 + i;
      c.position.y = (i > 1 ? 1.15 : .8) + Math.sin(t * 1.6 + i) * .12;
      c.scale.setScalar(hovered && c.children.includes(hovered) ? 1.22 : 1);
    });
    portals.forEach((p, i) => {
      const v = p.children[p.children.length - 1] as THREE.Mesh<THREE.CircleGeometry, THREE.MeshBasicMaterial>;
      v.material.opacity = .12 + .04 * Math.sin(t * 2.1 + i) + .21 * celebration + (hovered === v ? .14 : 0);
    });
    people.forEach((p, i) => {
      const hop = moving ? (.025 + .13 * celebration) * (1 + Math.sin(t * 3 + p.phase)) : 0;
      dummy.rotation.set(0, p.yaw, 0); dummy.position.set(p.x, p.y + .15 + hop, p.z); dummy.scale.set(.16, .21, .12); dummy.updateMatrix(); crowd.setMatrixAt(i * 2, dummy.matrix);
      dummy.position.y += .18; dummy.scale.set(.14, .14, .14); dummy.updateMatrix(); crowd.setMatrixAt(i * 2 + 1, dummy.matrix);
    });
    crowd.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < particleCount; i++) {
      const a = sample(i + 100) * TAU + t * .055;
      const r = .8 + sample(i + 200) * 5.2;
      positions[i * 3] = Math.cos(a) * r;
      const y = weather === "snow" ? 1 - ((sample(i + 300) + t * .12) % 1) : (sample(i + 300) + t * (weather === "embers" ? .19 : .035)) % 1;
      positions[i * 3 + 1] = .15 + y * 4.1;
      positions[i * 3 + 2] = Math.sin(a) * r;
    }
    dustGeometry.attributes.position.needsUpdate = true;
  };
  update(0, false);
  return {
    update,
    setWeather(mode: ArenaWeather) {
      weather = mode;
      idleDust.set(mode === "snow" ? "#d9efff" : mode === "embers" ? "#ff9b57" : "#ffdda0");
      dust.material.opacity = mode === "snow" ? .73 : .62;
      dust.material.size = mode === "snow" ? (compact ? .04 : .06) : (compact ? .033 : .045);
    },
    pulse(time: number, accent?: THREE.Color) { pulseStart = time; pulseUntil = time + 2.4; pulseColor.copy(accent ?? idleDust); },
    hover(camera: THREE.Camera, x: number, y: number) {
      cursor.set(x, y); ray.setFromCamera(cursor, camera);
      hovered = ray.intersectObjects(hoverTargets, false)[0]?.object ?? null;
    },
    clearHover() { hovered = null; },
  };
}
