#!/usr/bin/env node
// Render thumbnails from the same GLBs the site loads. Requires the project's
// npm dependencies and Chromium (set CHROMIUM if it is not at /usr/bin/chromium).
// Town figures keep their existing square sprite-sheet frames and foot anchors.
import { createServer } from "node:http";
import { readFile, writeFile } from "node:fs/promises";
import { extname, resolve, relative, sep } from "node:path";
import { chromium } from "playwright-core";
import sharp from "sharp";

const root = resolve(import.meta.dirname, "../..");
const mime = { ".js": "text/javascript", ".wasm": "application/wasm", ".glb": "model/gltf-binary" };
const html = `<!doctype html><meta charset="utf-8">
<script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/"}}</script>
<script type="module">
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
const draco = new DRACOLoader().setDecoderPath("/public/draco/").setWorkerLimit(2);
const loader = new GLTFLoader().setDRACOLoader(draco);
const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping;
const scene = new THREE.Scene();
scene.add(new THREE.HemisphereLight("#ffeddb", "#a9b5f9", 1.65));
for (const [pos, color, strength] of [
  [[-3, 5, 6], "#ffebcf", 2.45],
  [[5, 3, -3], "#b1cffc", 1.7],
]) {
  const sun = new THREE.DirectionalLight(color, strength);
  sun.position.set(...pos);
  scene.add(sun);
}

function boundsOf(model) {
  model.updateMatrixWorld(true);
  const bounds = new THREE.Box3();
  model.traverseVisible((part) => {
    if (!part.isMesh || part.getWorldScale(new THREE.Vector3()).length() < .008) return;
    if (!part.geometry.boundingBox) part.geometry.computeBoundingBox();
    bounds.union(part.geometry.boundingBox.clone().applyMatrix4(part.matrixWorld));
  });
  return bounds;
}

window.capture = async (url, kind, shots) => {
  const { scene: model, animations } = await loader.loadAsync(url);
  scene.add(model);
  const tracks = kind === "town" ? animations.flatMap((clip) => clip.tracks) : [];
  const clip = tracks.length ? new THREE.AnimationClip("town", -1, tracks)
    : kind === "shop" ? animations[0] : animations.find((value) => value.name === "klid");
  const mixer = new THREE.AnimationMixer(model);
  if (clip) mixer.clipAction(clip).play();
  mixer.setTime(0);
  const output = {};
  for (const { id, width, height, samples = 1, frame } of shots) {
    if (kind === "pet") {
      model.traverse((part) => {
        const match = /^nalada_([a-z]+)_/.exec(part.name);
        if (match) part.visible = match[1] === id;
      });
    }
    const bounds = boundsOf(model);
    const center = bounds.getCenter(new THREE.Vector3());
    const dims = bounds.getSize(new THREE.Vector3());
    const portrait = id === "portret";
    if (frame) center.set(0, frame[1], 0);
    if (portrait) {
      let head;
      model.traverse((part) => { if (!head && /_hlava_model$/.test(part.name)) head = part; });
      if (head) {
        const headBounds = new THREE.Box3().setFromObject(head, true);
        center.copy(headBounds.getCenter(new THREE.Vector3()));
        center.y -= dims.y * .04;
        center.z = 0;
      } else {
        center.y = bounds.max.y - dims.y * .27;
      }
    }
    const direction = kind === "avatar" ? [portrait ? .12 : .23, .105, 1]
      : kind === "pet" ? [.29, .20, 1] : kind === "town" ? [0, .165, 1] : [.55, .50, 1];
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, .01, 1000);
    camera.position.copy(center).addScaledVector(new THREE.Vector3(...direction).normalize(), Math.max(dims.length(), 1) * 2.5);
    camera.lookAt(center);
    camera.updateMatrixWorld();
    let horizontal = 0, vertical = 0;
    for (const x of [bounds.min.x, bounds.max.x]) {
      for (const y of [bounds.min.y, bounds.max.y]) {
        for (const z of [bounds.min.z, bounds.max.z]) {
          const point = new THREE.Vector3(x, y, z).applyMatrix4(camera.matrixWorldInverse);
          horizontal = Math.max(horizontal, Math.abs(point.x));
          vertical = Math.max(vertical, Math.abs(point.y));
        }
      }
    }
    const aspect = width / height;
    const half = frame ? frame[0] * .5 : portrait ? Math.max(dims.y * .33, dims.x * .27)
      : Math.max(horizontal / aspect, vertical) * (kind === "shop" ? 1.22 : 1.08);
    Object.assign(camera, { left: -half * aspect, right: half * aspect, top: half, bottom: -half });
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
    const frames = [];
    for (let frame = 0; frame < samples; frame++) {
      if ((kind === "shop" || kind === "town") && clip) mixer.setTime(clip.duration * frame / samples);
      renderer.render(scene, camera);
      frames.push(renderer.domElement.toDataURL("image/png").split(",")[1]);
    }
    output[id] = frames;
  }
  mixer.stopAllAction();
  model.traverse((part) => {
    if (!part.isMesh) return;
    part.geometry.dispose();
    for (const material of [part.material].flat()) {
      for (const value of Object.values(material)) if (value?.isTexture) value.dispose();
      material.dispose();
    }
  });
  scene.remove(model);
  return output;
};
</script>`;

const server = createServer(async (req, res) => {
  const pathname = new URL(req.url, "http://localhost").pathname;
  if (pathname === "/") {
    res.writeHead(200, { "Content-Type": "text/html" }).end(html);
    return;
  }
  const modules = pathname.startsWith("/three/");
  const base = resolve(root, modules ? "node_modules" : "");
  const file = resolve(base, "." + decodeURIComponent(pathname));
  try {
    if (!file.startsWith(base + sep)) throw new Error("Outside preview directory");
    const buffer = await readFile(file);
    res.writeHead(200, { "Content-Type": mime[extname(file)] ?? "application/octet-stream" }).end(buffer);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
});

const townFrames = {
  hrdina: [1.6, .55], knihovnice: [1.7, .62], pekar: [1.9, .62], farmar: [1.9, .62],
  babicka: [1.7, .55], kluk: [1.7, .55], pes: [1.3, .28], kocka: [1.2, .27],
  ovce: [1.4, .33], slepice: [.9, .20],
};

async function previewTasks(file) {
  const path = file.slice(0, -4);
  if (path.startsWith("public/home/mesto3d/")) {
    const id = path.split("/").at(-1);
    const frame = townFrames[id.split("_")[0]];
    const target = "public/home/mesto/" + id.replaceAll("_", "-") + ".webp";
    const { width, height } = await sharp(resolve(root, target)).metadata();
    return ["town", [{ id, target, width: height, height, samples: width / height, frame, sheet: true }]];
  }
  if (path.includes("/accessories/")) return ["prop", [{ id: "preview", target: path + ".png", width: 512, height: 512 }]];
  if (path.startsWith("public/avatars-3d/")) return ["avatar", [
    { id: "portret", target: path + "-portret.webp", width: 384, height: 384, shrink: 256 },
    { id: "postava", target: path + "-postava.webp", width: 512, height: 512, crop: true },
  ]];
  if (path.startsWith("public/pets/")) return ["pet", ["happy", "ok", "sad", "hungry"].map((id) =>
    ({ id, target: path + "-" + id + ".webp", width: 256, height: 256 }))];
  if (path.startsWith("public/shop-models/")) return ["shop", [
    { id: "loop", target: path + ".webp", width: 288, height: 288, samples: 24 },
    { id: "preview", target: path + ".png", width: 512, height: 512 },
  ]];
  throw new Error(`No preview layout defined for ${file}`);
}

try {
  const widths = new Map();
  const page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${server.address().port}/`);
  await page.waitForFunction(() => !!window.capture);
  for (const path of process.argv.slice(2)) {
    const file = relative(root, resolve(path));
    const [kind, shots] = await previewTasks(file);
    const output = await page.evaluate(({ url, kind, shots }) => window.capture(url, kind, shots), {
      url: "/" + file, kind, shots,
    });
    for (const { id, target, width, height, shrink, crop, samples, sheet } of shots) {
      const frames = output[id].map((frame) => Buffer.from(frame, "base64"));
      let outputImage = sharp(frames[0]);
      if (sheet) {
        outputImage = sharp({ create: { width: width * samples, height, channels: 4, background: "#00000000" } })
          .composite(frames.map((input, frame) => ({ input, left: frame * width, top: 0 })));
      } else if (samples > 1) {
        const rgba = await Promise.all(frames.map((frame) => sharp(frame).ensureAlpha().raw().toBuffer()));
        outputImage = sharp(Buffer.concat(rgba), { raw: { width, height: height * samples, pageHeight: height, channels: 4 } });
      }
      if (crop) outputImage = outputImage.trim({ background: "#00000000" }).resize({ height: 256 });
      if (shrink) outputImage = outputImage.resize(shrink, shrink);
      if (target.endsWith(".webp")) outputImage = outputImage.webp({ quality: 87, effort: 3, ...(sheet ? {} : { delay: 83, loop: 0 }) });
      const info = await outputImage.toFile(resolve(root, target));
      if (crop) widths.set(file.split("/").at(-1).slice(0, -4), info.width);
    }
    console.log("Rendered", file);
  }
  if (widths.size) {
    const path = resolve(root, "src/lib/avatars3d.ts");
    const previous = await readFile(path, "utf8");
    const updated = previous.replace(/(file: "([^"]+)", figureWidth: )\d+/g, (match, prefix, id) =>
      widths.has(id) ? prefix + widths.get(id) : match);
    if (previous !== updated) await writeFile(path, updated);
  }
} finally {
  await browser.close();
  server.close();
}
