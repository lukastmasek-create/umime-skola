"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { clone as cloneModel } from "three/addons/utils/SkeletonUtils.js";
import { getAvatar } from "@/lib/avatars";
import { getAvatarModel } from "@/lib/avatars3d";
import { getProfileAvatarForms } from "@/lib/voxel-forms";
import { createVoxelFigure, createVoxelForm, morphStyleForForm, type VoxelFormObject } from "@/components/voxel-form";
import { captureVoxelPose, disposeVoxelMorphPool, startVoxelMorph, type VoxelMorph, type VoxelPose } from "@/components/voxel-morph";
import { prefersReducedMotion } from "@/lib/motion";
import { voxelDisc, voxelGlyph } from "@/lib/voxel-primitives";
import { disposeObject, loadGltfCached, markShared, roomEnvironment, viewerPixelRatio } from "@/lib/three-viewer";

export type StageEntry = { id: string; name: string; avatar: string | null; value: string };

const PODIUM_X = [0, -1.22, 1.22];
const PODIUM_H = [1.0, 0.72, 0.52];
const PODIUM_COLOR = ["#f5c542", "#c9d3df", "#d9955a"];
const STAND_H = 1.05;
const SEAT_H = 0.95;
const SEAT_Y = 0.3;
const TABLE_TOP = 0.62;
const SEAT_GAP = 0.9;

const std = (color: string | number, rough = 0.55, metal = 0) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });

function box(w: number, h: number, d: number, m: THREE.Material, r = 0.03) {
  const geometry = r > 0
    ? new RoundedBoxGeometry(w, h, d, 1, Math.min(r, w / 2 - .001, h / 2 - .001, d / 2 - .001))
    : new THREE.BoxGeometry(w, h, d);
  const mesh = new THREE.Mesh(geometry, m);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function canvasTexture(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

const FONT = '"Baloo 2", "Nunito", system-ui, sans-serif';

// Cedulka se jménem a hodnotou (body nebo čas) na stolech a před stupni.
function namePlate(name: string, value: string, highlight: boolean) {
  return canvasTexture(512, 128, (g) => {
    g.fillStyle = highlight ? "#3d57ff" : "#fff6dc";
    roundRect(g, 6, 6, 500, 116, 28);
    g.fill();
    g.lineWidth = 8;
    g.strokeStyle = "#16132b";
    g.stroke();
    g.fillStyle = highlight ? "#ffffff" : "#16132b";
    g.textBaseline = "middle";
    g.font = `800 40px ${FONT}`;
    const valueW = g.measureText(value).width;
    let size = 48;
    const maxW = 512 - 64 - valueW - 24;
    g.font = `800 ${size}px ${FONT}`;
    while (g.measureText(name).width > maxW && size > 24) {
      size -= 2;
      g.font = `800 ${size}px ${FONT}`;
    }
    let text = name;
    while (g.measureText(text).width > maxW && text.length > 2) text = text.slice(0, -1);
    if (text !== name) text += "…";
    g.textAlign = "left";
    g.fillText(text, 32, 66);
    g.font = `800 40px ${FONT}`;
    g.textAlign = "right";
    g.fillStyle = highlight ? "#ffe27a" : "#5a43d6";
    g.fillText(value, 480, 66);
  });
}

function rankNumeral(n: number, color: string) {
  return canvasTexture(256, 256, (g) => {
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = `900 200px ${FONT}`;
    g.lineWidth = 18;
    g.strokeStyle = "rgba(22,19,43,0.55)";
    g.strokeText(String(n), 128, 140);
    g.fillStyle = color;
    g.fillText(String(n), 128, 140);
  });
}

function addPlate(parent: THREE.Object3D, tex: THREE.Texture, w: number, pos: THREE.Vector3Like, tilt = 0) {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 4), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false }));
  mesh.position.set(pos.x, pos.y, pos.z);
  mesh.rotation.x = tilt;
  parent.add(mesh);
}

// --- rekvizity ---
function cupcake() {
  const g = new THREE.Group();
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.15, 0.02, 32), std("#ffffff", 0.35));
  plate.castShadow = plate.receiveShadow = true;
  g.add(plate);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.055, 0.07, 24), std("#ff7aa8", 0.6));
  cup.position.y = 0.055;
  cup.castShadow = true;
  g.add(cup);
  const frosting = new THREE.Group();
  frosting.position.y = 0.09;
  const swirl = new THREE.Mesh(new THREE.SphereGeometry(0.085, 24, 16), std("#fff0c8", 0.4));
  swirl.scale.set(1, 0.7, 1);
  swirl.castShadow = true;
  const top = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.08, 20), std("#fff0c8", 0.4));
  top.position.y = 0.07;
  const cherry = new THREE.Mesh(new THREE.SphereGeometry(0.03, 16, 12), std("#e0242f", 0.25));
  cherry.position.y = 0.125;
  frosting.add(swirl, top, cherry);
  g.add(frosting);
  return g;
}

function juice() {
  const g = new THREE.Group();
  const glassMat = new THREE.MeshStandardMaterial({ color: "#d8f1ff", roughness: 0.1, transparent: true, opacity: 0.35 });
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.06, 0.2, 24, 1, true), glassMat);
  glass.position.y = 0.1;
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.012, 24), glassMat);
  base.position.y = 0.006;
  const liquidGeo = new THREE.CylinderGeometry(0.068, 0.056, 0.16, 24);
  liquidGeo.translate(0, 0.08, 0);
  const liquid = new THREE.Mesh(liquidGeo, std("#ff9f1c", 0.3));
  liquid.position.y = 0.01;
  const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.26, 8), std("#ff4d6d", 0.4));
  straw.position.set(0.03, 0.14, 0);
  straw.rotation.z = -0.25;
  const slice = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.01, 8, 20), std("#ffd23f", 0.4));
  slice.position.set(-0.06, 0.2, 0);
  slice.rotation.y = Math.PI / 2;
  g.add(glass, base, liquid, straw, slice);
  return g;
}

function book() {
  const g = new THREE.Group();
  const cover = std("#3d57ff", 0.5);
  const paper = std("#fffdf5", 0.8);
  const left = box(0.17, 0.02, 0.24, cover, 0.01);
  left.position.set(-0.088, 0.01, 0);
  const right = box(0.17, 0.02, 0.24, cover, 0.01);
  right.position.set(0.088, 0.01, 0);
  const pagesL = box(0.155, 0.018, 0.225, paper, 0.004);
  pagesL.position.set(-0.088, 0.027, 0);
  const pagesR = box(0.155, 0.018, 0.225, paper, 0.004);
  pagesR.position.set(0.088, 0.027, 0);
  g.add(left, right, pagesL, pagesR);
  g.rotation.x = -0.35;
  return g;
}

function popcorn() {
  const g = new THREE.Group();
  const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.085, 0.17, 24, 1, true), std("#e63946", 0.5));
  bucket.position.y = 0.085;
  bucket.castShadow = true;
  g.add(bucket);
  for (let i = 0; i < 4; i++) {
    const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.1215 - i * 0.0002, 0.0865, 0.17, 24, 1, true, i * (Math.PI / 2), 0.55), std("#ffffff", 0.5));
    stripe.position.y = 0.085;
    g.add(stripe);
  }
  const corn = std("#fff3c4", 0.7);
  for (let i = 0; i < 16; i++) {
    const p = new THREE.Mesh(new THREE.IcosahedronGeometry(0.035 + (i % 3) * 0.006, 0), corn);
    const a = (i / 16) * Math.PI * 2;
    const r = i % 2 ? 0.07 : 0.03;
    p.position.set(Math.cos(a) * r, 0.19 + (i % 4) * 0.012, Math.sin(a) * r);
    p.castShadow = true;
    g.add(p);
  }
  return g;
}

function laptop() {
  const g = new THREE.Group();
  const body = std("#aeb7c9", 0.35, 0.7);
  const base = box(0.34, 0.02, 0.24, body, 0.01);
  base.position.y = 0.01;
  const screenTex = canvasTexture(128, 96, (c) => {
    c.fillStyle = "#14224a";
    c.fillRect(0, 0, 128, 96);
    c.fillStyle = "#4cc9f0";
    for (let i = 0; i < 6; i++) c.fillRect(10, 12 + i * 13, 30 + ((i * 37) % 70), 6);
    c.fillStyle = "#ffc933";
    c.fillRect(100, 12, 18, 18);
  });
  const lid = box(0.34, 0.24, 0.015, body, 0.008);
  lid.position.set(0, 0.14, -0.11);
  lid.rotation.x = -0.18;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.2), new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false }));
  screen.position.set(0, 0.14, -0.1);
  screen.rotation.x = -0.18;
  screen.position.z += 0.012;
  const keys = box(0.28, 0.006, 0.12, std("#3d4256", 0.6), 0.003);
  keys.position.set(0, 0.023, 0.03);
  g.add(base, lid, screen, keys);
  // Obrazovka je otočená k postavě (ta sedí za stolem, tedy na opačné straně), proto se celý notebook otáčí zády ke kameře.
  g.rotation.y = Math.PI;
  return g;
}

function cards() {
  const g = new THREE.Group();
  const backs = ["#e63946", "#3d57ff", "#2fbf71"];
  for (let i = 0; i < 3; i++) {
    const card = box(0.09, 0.004, 0.13, std("#ffffff", 0.5), 0.002);
    card.position.set((i - 1) * 0.08, 0.004 + i * 0.001, 0);
    card.rotation.y = (i - 1) * -0.35;
    const mark = new THREE.Mesh(new THREE.CircleGeometry(0.022, 16), new THREE.MeshBasicMaterial({ color: backs[i] }));
    mark.rotation.x = -Math.PI / 2;
    mark.position.y = 0.0025;
    card.add(mark);
    g.add(card);
  }
  const stack = box(0.09, 0.03, 0.13, std("#3d57ff", 0.5), 0.004);
  stack.position.set(0.24, 0.015, 0.02);
  g.add(stack);
  return g;
}

function cocoa() {
  const g = new THREE.Group();
  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.1, 24), std("#ff8fa3", 0.4));
  mug.position.y = 0.05;
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.008, 8, 16), std("#ff8fa3", 0.4));
  handle.position.set(0.065, 0.055, 0);
  const drink = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.004, 24), std("#6b3f2a", 0.3));
  drink.position.y = 0.095;
  g.add(mug, handle, drink);
  return g;
}

function cameraProp() {
  const g = new THREE.Group();
  const body = box(0.2, 0.12, 0.1, std("#2b2f3a", 0.4, 0.5), 0.02);
  body.position.y = 0.06;
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.06, 20), std("#aeb7c9", 0.25, 0.8));
  lens.rotation.x = Math.PI / 2;
  lens.position.set(0, 0.07, 0.08);
  const glass = new THREE.Mesh(new THREE.CircleGeometry(0.032, 20), std("#4cc9f0", 0.05, 0.3));
  glass.position.set(0, 0.07, 0.111);
  g.add(body, lens, glass);
  return g;
}

const TABLE_PROPS = [cameraProp, popcorn, laptop, cards, book, cocoa, cupcake, juice];

// --- odměny za místa: pohár, medaile a růžice ---
function trophyCup(): THREE.Group {
  const g = new THREE.Group();
  const gold = std("#ffce57", .72, .30);
  const highlight = std("#ffe198", .66, .32);
  for (const [w, depth, h, y] of [[.19, .16, .051, .027], [.13, .11, .04, .07], [.055, .06, .12, .148], [.12, .11, .035, .22]]) {
    const plinth = box(w, h, depth, gold, 0);
    plinth.position.y = y;
    g.add(plinth);
  }
  for (let i = 0; i < 7; i++) {
    const radius = .072 + i * .0084;
    const ring = new THREE.Mesh(voxelDisc(radius, .032, 6, radius * .62), i === 6 ? highlight : gold);
    ring.position.y = .248 + i * .032;
    ring.castShadow = true;
    g.add(ring);
  }
  for (const side of [-1, 1]) {
    for (const [x, y, w, h] of [[.136, .394, .073, .027], [.171, .359, .023, .06], [.132, .324, .064, .023]]) {
      const handle = box(w, h, .033, gold, 0);
      handle.position.set(side * x, y, 0);
      g.add(handle);
    }
  }
  return g;
}

function medal(color: string, ribbon: string): THREE.Group {
  const g = new THREE.Group();
  const disc = new THREE.Mesh(voxelDisc(.104, .03, 9), std(color, 0.22, 0.95));
  disc.rotation.x = Math.PI / 2;
  disc.position.y = 0.26;
  disc.castShadow = true;
  const rim = new THREE.Mesh(voxelDisc(.109, .023, 9, .079), std(color, 0.15, 1));
  rim.position.set(0, .26, .014);
  rim.rotation.x = Math.PI / 2;
  const star = new THREE.Mesh(voxelGlyph(["..#..", "..#..", "#####", ".###.", ".#.#."], .098, .008), std("#ffffff", 0.3, 0.6));
  star.position.set(0, .26, .023);
  const band = box(0.07, 0.15, 0.012, std(ribbon, 0.7), 0.004);
  band.position.y = 0.4;
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.08, 16), std("#3a2b7d", 0.5));
  stand.position.y = 0.04;
  g.add(disc, rim, star, band, stand);
  return g;
}

function rosette(color: string): THREE.Group {
  const g = new THREE.Group();
  const m = std(color, 0.5);
  for (const sx of [-1, 1]) {
    const tail = box(0.045, 0.14, 0.01, m, 0.004);
    tail.position.set(sx * 0.03, -0.1, 0);
    tail.rotation.z = sx * 0.22;
    g.add(tail);
  }
  const ruffle = new THREE.Mesh(voxelDisc(.076, .018, 6), m);
  ruffle.rotation.x = Math.PI / 2;
  const core = new THREE.Mesh(voxelDisc(.042, .022, 5), std("#fff6dc", 0.4));
  core.rotation.x = Math.PI / 2;
  core.position.z = 0.006;
  g.add(ruffle, core);
  return g;
}

const ROSETTE_COLORS = ["#8f5bff", "#3d57ff", "#2fbf71", "#ff4fa3", "#ff8f3d"];

// --- postavy ---
type StageCharacter = {
  root: THREE.Group;
  model: THREE.Object3D;
  avatar: string;
  pose: VoxelPose | null;
  form: VoxelFormObject | null;
  formIndex: number;
};

function crown() {
  const g = new THREE.Group();
  const gold = std("#ffcf33", 0.25, 0.9);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.12, 24, 1, true), gold);
  (band.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
  g.add(band);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.14, 12), gold);
    spike.position.set(Math.cos(a) * 0.185, 0.12, Math.sin(a) * 0.185);
    const gem = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 10), std(["#e63946", "#3d57ff", "#2fbf71", "#ff4fa3", "#8f5bff"][i], 0.15));
    gem.position.set(Math.cos(a) * 0.19, 0.2, Math.sin(a) * 0.19);
    g.add(spike, gem);
  }
  g.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) o.castShadow = true;
  });
  return g;
}

type Slot = { rank: number; parent: THREE.Object3D; x: number; y: number; z: number; height: number; kind: "podium" | "seat"; entry: StageEntry };

export default function LeaderboardStage3D({
  entries,
  highlightId,
  label,
  transformLabel,
  onReady,
  onError,
}: {
  entries: StageEntry[];
  highlightId?: string;
  label: string;
  transformLabel: string;
  onReady: () => void;
  onError: () => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const controls = useRef(new Map<string, HTMLButtonElement>());
  const transformRef = useRef<((id: string) => void) | null>(null);
  const handlers = useRef({ onReady, onError });
  useEffect(() => {
    handlers.current = { onReady, onError };
  });

  const entryKey = JSON.stringify(entries);
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let disposed = false;

    let renderer: THREE.WebGLRenderer;
    try {
      // The voxel page transition samples this canvas after the stage has drawn.
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    } catch {
      handlers.current.onError();
      return;
    }
    renderer.setPixelRatio(viewerPixelRatio(1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate = false;
    const canvas = renderer.domElement;
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    el.appendChild(canvas);

    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const scene = new THREE.Scene();
    const room = roomEnvironment(renderer);
    scene.environment = room.texture;
    scene.environmentIntensity = 0.75;
    const key = new THREE.DirectionalLight(0xfff0d8, 2.4);
    key.position.set(-3, 6, 5);
    key.castShadow = true;
    key.shadow.mapSize.set(1536, 1536);
    key.shadow.camera.left = -7;
    key.shadow.camera.right = 7;
    key.shadow.camera.top = 5;
    key.shadow.camera.bottom = -3;
    key.shadow.camera.far = 20;
    key.shadow.radius = 5;
    key.shadow.bias = -0.0004;
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xb9c8ff, 1.1);
    rim.position.set(4, 4, -5);
    scene.add(rim);
    scene.add(new THREE.HemisphereLight(0xdfe6ff, 0x4a3a8a, 0.55));

    const sideCount = Math.min(4, Math.ceil(Math.max(0, entries.length - 3) / 2));
    const tableW = sideCount * SEAT_GAP + 0.35;
    const halfW = sideCount ? 2.2 + tableW + 1.15 : 2.2;
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
    const stageView = { renderer, scene, camera };

    // --- jeviště ---
    const stage = new THREE.Group();
    scene.add(stage);
    const floor = new THREE.Mesh(new THREE.CircleGeometry(7.5, 64), new THREE.MeshPhysicalMaterial({ color: "#3a2b7d", roughness: 0.5, metalness: 0.08, clearcoat: 0.35, clearcoatRoughness: 0.5 }));
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    stage.add(floor);
    const carpet = new THREE.Mesh(
      new THREE.CircleGeometry(3.0, 64),
      new THREE.MeshStandardMaterial({
        map: canvasTexture(256, 256, (g) => {
          const grad = g.createRadialGradient(128, 128, 10, 128, 128, 128);
          grad.addColorStop(0, "#ff6b8b");
          grad.addColorStop(0.7, "#d63d6a");
          grad.addColorStop(1, "#a62650");
          g.fillStyle = grad;
          g.fillRect(0, 0, 256, 256);
        }),
        roughness: 0.9,
      }),
    );
    carpet.rotation.x = -Math.PI / 2;
    carpet.position.y = 0.004;
    carpet.receiveShadow = true;
    stage.add(carpet);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(3.0, 0.035, 8, 96), std("#ffcf33", 0.3, 0.8));
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.012;
    stage.add(ring);

    // Girlanda vlaječek vzadu
    const bunting = new THREE.Group();
    bunting.position.set(0, 3.15, -1.6);
    const flagColors = ["#ff5d73", "#ffc933", "#4cc9f0", "#7ee0b0", "#b388ff"];
    for (let i = 0; i < 17; i++) {
      const x = -5.6 + i * 0.7;
      const sag = Math.sin((i / 16) * Math.PI) * -0.45;
      const flag = new THREE.Mesh(
        new THREE.ConeGeometry(0.17, 0.34, 3),
        new THREE.MeshStandardMaterial({ color: flagColors[i % flagColors.length], roughness: 0.7, side: THREE.DoubleSide }),
      );
      flag.rotation.set(Math.PI, 0, 0);
      flag.rotation.y = Math.PI / 6;
      flag.position.set(x, sag - 0.1, 0);
      bunting.add(flag);
    }
    const rope = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 17 }, (_, i) => new THREE.Vector3(-5.6 + i * 0.7, Math.sin((i / 16) * Math.PI) * -0.45, 0))), 40, 0.012, 6),
      std("#f3e9ff", 0.8),
    );
    bunting.add(rope);
    stage.add(bunting);

    // Závěsy po stranách a bodové světlo na vítěze: scéna působí jako skutečné pódium.
    const curtainMat = new THREE.MeshStandardMaterial({ color: "#8f1f4a", roughness: 0.75, side: THREE.DoubleSide });
    for (const side of [-1, 1]) {
      const geo = new THREE.PlaneGeometry(2.4, 4.4, 48, 1);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin(pos.getX(i) * 5.2) * 0.12);
      geo.computeVertexNormals();
      const curtain = new THREE.Mesh(geo, curtainMat);
      curtain.position.set(side * (halfW + 0.9), 2.2, -2.2);
      curtain.receiveShadow = true;
      stage.add(curtain);
    }
    const spot = new THREE.SpotLight(0xfff0d0, 38, 14, 0.5, 0.7, 1.4);
    spot.position.set(0, 6.5, 3.2);
    spot.target.position.set(0, 1, 0);
    scene.add(spot, spot.target);

    // Světelné kužele nad stupni
    for (const [x, tilt] of [[-2.4, 0.42], [2.4, -0.42]] as const) {
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(0.95, 5.2, 28, 1, true),
        new THREE.MeshBasicMaterial({ color: 0xfff1c9, transparent: true, opacity: 0.07, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }),
      );
      cone.position.set(x, 3.05, -0.4);
      cone.rotation.z = tilt;
      stage.add(cone);
    }

    // --- stupně ---
    for (let i = 0; i < Math.min(3, entries.length); i++) {
      const h = PODIUM_H[i];
      const body = box(1.1, h, 1.0, new THREE.MeshPhysicalMaterial({ color: "#f4ecff", roughness: .77, clearcoat: .12, clearcoatRoughness: .55 }), 0);
      body.position.set(PODIUM_X[i], h / 2, 0);
      stage.add(body);
      const cap = box(1.14, 0.07, 1.04, std(PODIUM_COLOR[i], .67, .30), 0);
      cap.position.set(PODIUM_X[i], h + 0.01, 0);
      stage.add(cap);
      const num = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), new THREE.MeshBasicMaterial({ map: rankNumeral(i + 1, PODIUM_COLOR[i]), transparent: true, toneMapped: false }));
      num.position.set(PODIUM_X[i], h * 0.58, 0.502);
      stage.add(num);
    }

    // Odměny za místa stojí na stupních: zlatý pohár, stříbrná a bronzová medaile.
    [
      { obj: trophyCup(), scale: 0.85 },
      { obj: medal("#d6dee8", "#3d57ff"), scale: 1.05 },
      { obj: medal("#d9955a", "#2fbf71"), scale: 1.05 },
    ].slice(0, entries.length).forEach(({ obj, scale }, i) => {
      obj.scale.setScalar(scale);
      obj.position.set(PODIUM_X[i] + 0.38, PODIUM_H[i] + 0.045, 0.22);
      obj.traverse((o) => {
        if ((o as THREE.Mesh).isMesh) o.castShadow = true;
      });
      stage.add(obj);
    });

    const tables: THREE.Group[] = [];
    for (const side of sideCount ? [-1, 1] : []) {
      const t = new THREE.Group();
      const cx = side * (2.2 + tableW / 2);
      t.position.set(cx, 0, 0.85);
      t.rotation.y = -side * 0.42;
      const wood = std("#c98b4f", 0.55);
      const darkWood = std("#8d5a2b", 0.6);
      const top = box(tableW, 0.07, 0.8, wood, 0.03);
      top.position.set(0, TABLE_TOP - 0.035, 0.55);
      const apron = box(tableW, TABLE_TOP - 0.07, 0.06, darkWood, 0.02);
      apron.position.set(0, (TABLE_TOP - 0.07) / 2, 0.93);
      const bench = box(tableW, 0.07, 0.42, darkWood, 0.03);
      bench.position.set(0, SEAT_Y - 0.035, -0.12);
      const benchSide = box(tableW, SEAT_Y - 0.07, 0.06, darkWood, 0.02);
      benchSide.position.set(0, (SEAT_Y - 0.07) / 2, -0.12);
      t.add(top, apron, bench, benchSide);
      for (const lx of [-tableW / 2 + 0.1, tableW / 2 - 0.1]) {
        const leg = box(0.08, TABLE_TOP, 0.08, darkWood, 0.02);
        leg.position.set(lx, TABLE_TOP / 2, 0.45);
        t.add(leg);
      }
      stage.add(t);
      tables.push(t);
    }

    // Pořadí: 1.–3. na stupních; 4., 6., 8. vlevo od středu ven, 5., 7., 9. vpravo.
    const slots: Slot[] = [];
    entries.slice(0, 3).forEach((entry, i) => {
      slots.push({ rank: i + 1, parent: stage, x: PODIUM_X[i], y: PODIUM_H[i] + 0.045, z: 0, height: STAND_H, kind: "podium", entry });
    });
    entries.slice(3, 3 + sideCount * 2).forEach((entry, i) => {
      const side = i % 2; // 0 vlevo, 1 vpravo
      const index = Math.floor(i / 2); // 0 = u středu
      const seat = side === 0 ? sideCount - 1 - index : index;
      const local = (seat - (sideCount - 1) / 2) * SEAT_GAP;
      slots.push({ rank: i + 4, parent: tables[side], x: local, y: SEAT_Y, z: 0.05, height: SEAT_H, kind: "seat", entry });
    });

    const characters = new Map<string, StageCharacter>();
    const figures: VoxelFormObject[] = [];
    const ownedMaterials = new Set<THREE.Material>();
    const bounds = new THREE.Box3();
    const point = new THREE.Vector3();
    let active: { morph: VoxelMorph; outgoing: VoxelFormObject | null } | null = null;
    let frame = 0;
    let last = 0;

    function positionControls(width: number, height: number) {
      for (const [id, character] of characters) {
        const button = controls.current.get(id);
        if (!button) continue;
        bounds.setFromObject(character.form?.group ?? character.model);
        if (bounds.isEmpty()) continue;
        let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity;
        for (const x of [bounds.min.x, bounds.max.x]) {
          for (const y of [bounds.min.y, bounds.max.y]) {
            for (const z of [bounds.min.z, bounds.max.z]) {
              point.set(x, y, z).project(camera);
              const px = (point.x + 1) * width / 2;
              const py = (1 - point.y) * height / 2;
              left = Math.min(left, px);
              right = Math.max(right, px);
              top = Math.min(top, py);
              bottom = Math.max(bottom, py);
            }
          }
        }
        button.style.left = `${(left + right) / 2}px`;
        button.style.top = `${(top + bottom) / 2}px`;
        button.style.width = `${Math.max(44, right - left)}px`;
        button.style.height = `${Math.max(44, bottom - top)}px`;
        button.hidden = false;
      }
    }

    function draw(updateShadows = false) {
      if (disposed || renderer.getContext().isContextLost()) return;
      if (updateShadows) renderer.shadowMap.needsUpdate = true;
      renderer.render(scene, camera);
    }

    function fitStage() {
      if (!el || disposed) return;
      const { clientWidth: width, clientHeight: height } = el;
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      const spread = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const distance = Math.max(halfW / (spread * camera.aspect), 2.15 / spread);
      camera.position.set(0, 2.5 + distance * 0.05, distance);
      camera.lookAt(0, sideCount ? 1.3 : 1.52, 0);
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      positionControls(width, height);
      draw(true);
    }

    const resizeObserver = new ResizeObserver(fitStage);
    resizeObserver.observe(el);

    function finishTransform() {
      cancelAnimationFrame(frame);
      if (!active) return;
      active.morph.finish();
      active.outgoing?.dispose();
      active = null;
    }

    function tick(now: number) {
      if (active && !prefersReducedMotion(motionPreference) && active.morph.update((now - last) / 1000)) {
        last = now;
        draw();
        frame = requestAnimationFrame(tick);
      } else {
        finishTransform();
        if (el) positionControls(el.clientWidth, el.clientHeight);
        draw(true);
      }
    }

    function transform(id: string) {
      const character = characters.get(id);
      if (!character || !el) return;
      finishTransform();

      const { model, root } = character;
      if (!character.pose) {
        character.pose = captureVoxelPose(model, root);
        if (!character.pose) return;
        // The GLB cache shares materials across viewers. The dissolve needs its own copies.
        const copies = new Map<THREE.Material, THREE.Material>();
        const copyMaterial = (material: THREE.Material) => {
          let copy = copies.get(material);
          if (!copy) {
            copy = material.clone();
            copies.set(material, copy);
            ownedMaterials.add(copy);
          }
          return copy;
        };
        model.traverse((part) => {
          if (!(part instanceof THREE.Mesh) || !part.userData.shared) return;
          part.material = Array.isArray(part.material) ? part.material.map(copyMaterial) : copyMaterial(part.material);
        });
      }
      const pose = character.pose;
      const outgoing = character.form;
      const from = outgoing?.group ?? model;
      const forms = getProfileAvatarForms(character.avatar);
      const next = forms[character.formIndex + 1];
      const incoming = next ? createVoxelForm(next, pose, root, { detailed: true, lights: false }) : null;
      const to = incoming?.group ?? model;
      character.form = incoming;
      character.formIndex = incoming ? character.formIndex + 1 : -1;
      from.visible = false;
      to.visible = true;

      if (prefersReducedMotion(motionPreference)) {
        outgoing?.dispose();
        positionControls(el.clientWidth, el.clientHeight);
        draw(true);
        return;
      }

      active = {
        morph: startVoxelMorph(root, to, incoming?.capture() ?? pose, outgoing?.capture() ?? pose, {
          style: next ? morphStyleForForm(next) : "cascade",
          dissolve: { source: from },
          castShadow: false,
          stage: stageView,
        }),
        outgoing,
      };
      last = performance.now();
      draw(true);
      frame = requestAnimationFrame(tick);
    }

    void Promise.all(slots.map(async (slot) => {
      const avatar = getAvatar(slot.entry.avatar);
      const file = getAvatarModel(avatar.id);
      const gltf = file ? await loadGltfCached(file).catch(() => null) : null;
      return { slot, avatar, gltf };
    })).then((loaded) => {
      if (disposed) return;
      for (const { slot, avatar, gltf } of loaded) {
        const root = new THREE.Group();
        root.position.set(slot.x, slot.y, slot.z);
        slot.parent.add(root);

        let model: THREE.Object3D;
        if (gltf) {
          model = markShared(cloneModel(gltf.scene));
          bounds.setFromObject(model);
          model.scale.multiplyScalar(slot.height / Math.max(bounds.max.y - bounds.min.y, .01));
          bounds.setFromObject(model);
          model.position.set(-(bounds.min.x + bounds.max.x) / 2, -bounds.min.y, -(bounds.min.z + bounds.max.z) / 2);
          model.traverse((part) => {
            if (part instanceof THREE.Mesh) part.castShadow = true;
          });
          root.add(model);
        } else {
          const figure = createVoxelFigure(avatar, root, slot.height, { detailed: true, lights: false });
          figures.push(figure);
          model = figure.group;
        }
        characters.set(slot.entry.id, { root, model, avatar: avatar.id, pose: null, form: null, formIndex: -1 });

        const tex = namePlate(slot.entry.name, slot.entry.value, slot.entry.id === highlightId);
        if (slot.kind === "podium") {
          addPlate(stage, tex, 1.1, { x: slot.x, y: 0.2, z: 0.75 }, -0.95);
        } else {
          addPlate(slot.parent, tex, 0.84, { x: slot.x, y: 0.33, z: 0.965 });
          const rosetteMesh = rosette(ROSETTE_COLORS[(slot.rank - 4) % ROSETTE_COLORS.length]);
          rosetteMesh.position.set(slot.x, 0.5, 0.975);
          rosetteMesh.scale.setScalar(0.8);
          const prop = TABLE_PROPS[slot.rank - 4]();
          prop.position.set(slot.x, TABLE_TOP, 0.52);
          slot.parent.add(rosetteMesh, prop);
        }
        if (slot.rank === 1) {
          const winnerCrown = crown();
          winnerCrown.position.set(slot.x, slot.y + slot.height + 0.25, 0);
          stage.add(winnerCrown);
        }
      }
      transformRef.current = transform;
      fitStage();
      handlers.current.onReady();
    }).catch(() => {
      if (!disposed) handlers.current.onError();
    });

    const onContextLost = () => handlers.current.onError();
    canvas.addEventListener("webglcontextlost", onContextLost);
    return () => {
      disposed = true;
      transformRef.current = null;
      canvas.removeEventListener("webglcontextlost", onContextLost);
      resizeObserver.disconnect();
      finishTransform();
      disposeVoxelMorphPool(scene);
      for (const character of characters.values()) character.form?.dispose();
      for (const figure of figures) figure.dispose();
      for (const material of ownedMaterials) material.dispose();
      disposeObject(scene);
      room.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    };
  }, [entryKey, highlightId]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <div ref={host} role="img" aria-label={label} className="absolute inset-0" />
      {entries.map((entry) => (
        <button
          key={entry.id}
          ref={(button) => {
            if (button) controls.current.set(entry.id, button);
            else controls.current.delete(entry.id);
          }}
          type="button"
          className="leaderboard-character"
          hidden
          aria-label={`${transformLabel} · ${entry.name}`}
          onClick={() => transformRef.current?.(entry.id)}
        />
      ))}
    </>
  );
}
