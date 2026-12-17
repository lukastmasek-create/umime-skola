"use client";

import { useEffect, useRef } from "react";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { createFantasyArena, type ArenaWeather } from "@/components/leaderboard-arena-world";
import { canvasFontFamily } from "@/lib/canvas-font";
import { arenaSceneKey } from "@/lib/leaderboard-snapshot";
import { isLegacyCharacter } from "@/lib/voxel-legacy-characters";
import { SLOT_MATERIAL, TOGGLE_NODE, type AvatarCustom } from "@/lib/avatar-custom";
import type { FrameId } from "@/lib/cosmetics";
import { withEvolvedCosmetics } from "@/lib/voxel-evolved-cosmetics";
import { cinematicAccent } from "@/lib/character-cinematic";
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
import { disposeObject, loadGltfCached, markShared, roomEnvironment, viewerPixelRatio, watchActivity } from "@/lib/three-viewer";

export type StageEntry = { id: string; name: string; avatar: string | null; value: string; profileSlug?: string; custom?: AvatarCustom; frame?: FrameId | null; kind?: "emblem"; stars?: number; detail?: string };
export type ArenaActions = { rotate: (radians: number) => void; zoom: (factor: number) => void; reset: () => void; skip: () => void; advance: (id: string) => void; focus: (id: string) => void; cheer: (id: string, partner?: string) => void; weather: (mode: ArenaWeather) => void };
export type ArenaView = { direction: [number, number, number]; target: [number, number, number]; ratio: number };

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

function canvasTexture(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, onFontReady?: () => void) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const context = c.getContext("2d")!;
  draw(context);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  // Unlike DOM text, a canvas keeps its fallback pixels after a font swap.
  if (onFontReady && document.fonts?.status === "loading") {
    let disposed = false;
    tex.addEventListener("dispose", () => { disposed = true; });
    void document.fonts.ready.then(() => {
      if (disposed) return;
      context.clearRect(0, 0, w, h);
      draw(context);
      tex.needsUpdate = true;
      onFontReady();
    });
  }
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

type LabelStyle = { font: string; invalidate: () => void };

// Cedulka se jménem a hodnotou (body nebo čas) na stolech a před stupni.
function namePlate(name: string, value: string, highlight: boolean, { font, invalidate }: LabelStyle) {
  return canvasTexture(512, 128, (g) => {
    g.fillStyle = highlight ? "#3d57ff" : "#fff6dc";
    roundRect(g, 6, 6, 500, 116, 28);
    g.fill();
    g.lineWidth = 8;
    g.strokeStyle = "#16132b";
    g.stroke();
    g.fillStyle = highlight ? "#ffffff" : "#16132b";
    g.textBaseline = "middle";
    g.font = `800 40px ${font}`;
    const valueW = g.measureText(value).width;
    let size = 48;
    const maxW = 512 - 64 - valueW - 24;
    g.font = `800 ${size}px ${font}`;
    while (g.measureText(name).width > maxW && size > 24) {
      size -= 2;
      g.font = `800 ${size}px ${font}`;
    }
    let text = name;
    while (g.measureText(text).width > maxW && text.length > 2) text = text.slice(0, -1);
    if (text !== name) text += "…";
    g.textAlign = "left";
    g.fillText(text, 32, 66);
    g.font = `800 40px ${font}`;
    g.textAlign = "right";
    g.fillStyle = highlight ? "#ffe27a" : "#5a43d6";
    g.fillText(value, 480, 66);
  }, invalidate);
}

function rankNumeral(n: number, color: string, { font, invalidate }: LabelStyle) {
  return canvasTexture(256, 256, (g) => {
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = `900 200px ${font}`;
    g.lineWidth = 18;
    g.strokeStyle = "rgba(22,19,43,0.55)";
    g.strokeText(String(n), 128, 140);
    g.fillStyle = color;
    g.fillText(String(n), 128, 140);
  }, invalidate);
}

function addPlate(parent: THREE.Object3D, tex: THREE.Texture, w: number, pos: THREE.Vector3Like, tilt = 0) {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 4), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false }));
  mesh.position.set(pos.x, pos.y, pos.z);
  mesh.rotation.x = tilt;
  parent.add(mesh);
  return mesh;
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
  emblem: boolean;
  figure: VoxelFormObject | null;
  pose: VoxelPose | null;
  form: VoxelFormObject | null;
  formIndex: number;
};

/** Neutral 3D heraldic sculpture for aggregate ranks and opt-out competitors. */
function protectedEmblem(height: number, rank: number) {
  const g = new THREE.Group();
  const metal = std(PODIUM_COLOR[rank - 1] ?? "#a9b9d0", .42, .65);
  const stone = std("#405574", .82, .18);
  const light = new THREE.MeshStandardMaterial({ color: "#b9daef", emissive: "#6dacc7", emissiveIntensity: .34, roughness: .48 });
  const plinth = box(.57, .13, .43, stone, 0); plinth.position.y = .065; g.add(plinth);
  const shield = new THREE.Mesh(voxelGlyph(["#######","#######","#######","#######",".#####.","..###..","...#..."], .7, .17), stone);
  shield.position.y = .62; shield.castShadow = true; g.add(shield);
  const rim = new THREE.Mesh(voxelGlyph(["#######","#.....#","#.....#","#.....#",".#...#.","..#.#..","...#..."], .72, .045), metal);
  rim.position.set(0,.62,.102); g.add(rim);
  const mark = new THREE.Mesh(voxelGlyph(["..#..",".###.","#####",".###.","..#.."], .27, .035), light);
  mark.position.set(0,.65,.13); g.add(mark);
  g.scale.setScalar(height / 1.0);
  return g;
}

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
  compact, weather, actionsRef, viewRef, introSeen, lastAnimated, orderKey, movements, onSelect, onRankAnimation,
}: {
  entries: StageEntry[];
  highlightId?: string;
  label: string;
  transformLabel: string;
  onReady: () => void;
  onError: () => void;
  compact: boolean;
  weather: ArenaWeather;
  actionsRef: { current: ArenaActions | null };
  viewRef: { current: ArenaView | null };
  introSeen: { current: boolean };
  lastAnimated: { current: string | null };
  orderKey: string;
  movements: Record<string, number>;
  onSelect: (id: string) => void;
  onRankAnimation: (rise: boolean) => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const controls = useRef(new Map<string, HTMLButtonElement>());
  const hoveredId = useRef<string | null>(null);
  const handlers = useRef({ onReady, onError });
  useEffect(() => {
    handlers.current = { onReady, onError };
  });

  const latestEntries = useRef(entries);
  const latestWeather = useRef(weather);
  const updateEntries = useRef<((value: StageEntry[]) => void) | null>(null);
  useEffect(() => { latestEntries.current = entries; updateEntries.current?.(entries); }, [entries]);
  useEffect(() => { latestWeather.current = weather; actionsRef.current?.weather(weather); }, [weather, actionsRef]);
  const entryKey = arenaSceneKey(entries);
  useEffect(() => {
    const element = host.current;
    if (!element) return;
    const el: HTMLDivElement = element;
    let disposed = false;

    let renderer: THREE.WebGLRenderer;
    try {
      // The voxel page transition samples this canvas after the stage has drawn.
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    } catch {
      handlers.current.onError();
      return;
    }
    renderer.setPixelRatio(viewerPixelRatio(compact ? 1 : 1.5));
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
    key.shadow.mapSize.set(compact ? 768 : 1536, compact ? 768 : 1536);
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
    const orbit = new OrbitControls(camera, canvas);
    orbit.enablePan = false;
    orbit.enableDamping = false;
    orbit.minAzimuthAngle = -Math.PI / 3;
    orbit.maxAzimuthAngle = Math.PI / 3;
    orbit.minPolarAngle = .8;
    orbit.maxPolarAngle = 1.48;
    orbit.rotateSpeed = .52;
    orbit.zoomSpeed = .65;
    let baseDistance = 1;
    let cameraInitialized = false;
    const target = new THREE.Vector3(0, sideCount ? 1.3 : 1.52, 0);

    // --- jeviště ---
    const stage = new THREE.Group();
    scene.add(stage);
    const floor = new THREE.Mesh(new THREE.CircleGeometry(7.5, 64), new THREE.MeshPhysicalMaterial({ color: "#283747", roughness: 0.82, metalness: 0.08, clearcoat: 0.12, clearcoatRoughness: 0.5 }));
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    stage.add(floor);
    const carpet = new THREE.Mesh(
      new THREE.CircleGeometry(3.0, 64),
      new THREE.MeshStandardMaterial({
        map: canvasTexture(256, 256, (g) => {
          const grad = g.createRadialGradient(128, 128, 10, 128, 128, 128);
          grad.addColorStop(0, "#476286");
          grad.addColorStop(0.7, "#343c65");
          grad.addColorStop(1, "#1c2943");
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

    const fantasy = createFantasyArena(stage, compact);
    fantasy.setWeather(latestWeather.current);
    scene.fog = new THREE.FogExp2("#141c35", .027);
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

    // Coalesce all late label paints into one frame, including in reduced motion.
    let labelFrame = 0;
    const labelStyle = {
      font: canvasFontFamily(),
      invalidate() {
        if (disposed || labelFrame) return;
        labelFrame = requestAnimationFrame(() => { labelFrame = 0; draw(); });
      },
    };

    // --- stupně ---
    const podiumGroups: THREE.Group[] = [];
    const trophies: THREE.Group[] = [];
    for (let i = 0; i < Math.min(3, entries.length); i++) {
      const h = PODIUM_H[i];
      const podium = new THREE.Group();
      podiumGroups.push(podium);
      stage.add(podium);
      const body = box(1.1, h, 1.0, new THREE.MeshPhysicalMaterial({ color: ["#5b4b37", "#43536b", "#60483d"][i], roughness: .77, clearcoat: .12, clearcoatRoughness: .55 }), 0);
      body.position.set(PODIUM_X[i], h / 2, 0);
      podium.add(body);
      const cap = box(1.14, 0.07, 1.04, std(PODIUM_COLOR[i], .67, .30), 0);
      cap.position.set(PODIUM_X[i], h + 0.01, 0);
      podium.add(cap);
      const num = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), new THREE.MeshBasicMaterial({ map: rankNumeral(i + 1, PODIUM_COLOR[i], labelStyle), transparent: true, toneMapped: false }));
      num.position.set(PODIUM_X[i], h * 0.58, 0.502);
      podium.add(num);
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
      podiumGroups[i].add(obj);
      trophies.push(obj);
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
      slots.push({ rank: i + 1, parent: podiumGroups[i], x: PODIUM_X[i], y: PODIUM_H[i] + 0.045, z: 0, height: STAND_H, kind: "podium", entry });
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
    const plates = new Map<string, { mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>; name: string; value: string }>();
    const ownedMaterials = new Set<THREE.Material>();
    const bounds = new THREE.Box3();
    const point = new THREE.Vector3();
    let active: { morph: VoxelMorph; outgoing: VoxelFormObject | null } | null = null;
    let frame = 0;
    let last = 0;
    const mixers = new Map<string, THREE.AnimationMixer>();
    let ambientFrame = 0;
    let lastAmbient = 0;
    let elapsed = 0;
    let sequenceAt = -10;
    let playIntro = false;
    let playChanges = false;
    let loadedReady = false;
    let skipSequence = false;
    let lastProjected = -10;
    let sequenceWasActive = false;
    let greeting: { a: string; b?: string; start: number } | null = null;

    function positionControls(width: number, height: number) {
      for (const [id, character] of characters) {
        const button = controls.current.get(id);
        if (!button) continue;
        bounds.setFromObject(character.form?.group ?? character.model);
        if (bounds.isEmpty()) { button.hidden = true; continue; }
        const center = bounds.getCenter(point).project(camera);
        if (center.z < -1 || center.z > 1 || Math.abs(center.x) > 1.25 || Math.abs(center.y) > 1.25) { button.hidden = true; continue; }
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
        if (![left, right, top, bottom].every(Number.isFinite) || right < 0 || bottom < 0 || left > width || top > height) { button.hidden = true; continue; }
        button.style.left = `${(left + right) / 2}px`;
        button.style.top = `${(top + bottom) / 2}px`;
        button.style.width = `${Math.min(width, Math.max(44, right - left))}px`;
        button.style.height = `${Math.min(height, Math.max(44, bottom - top))}px`;
        button.hidden = false;
      }
    }

    function draw(updateShadows = false) {
      if (disposed || renderer.getContext().isContextLost()) return;
      if (updateShadows) renderer.shadowMap.needsUpdate = true;
      renderer.render(scene, camera);
    }

    function updateView() {
      if (!cameraInitialized) return;
      const delta = camera.position.clone().sub(orbit.target);
      const ratio = delta.length() / baseDistance;
      const direction = delta.normalize();
      viewRef.current = { direction: [direction.x, direction.y, direction.z], target: [orbit.target.x, orbit.target.y, orbit.target.z], ratio };
      camera.updateMatrixWorld();
      positionControls(el.clientWidth, el.clientHeight);
      draw();
    }
    orbit.addEventListener("change", updateView);

    function fitStage() {
      if (disposed) return;
      const { clientWidth: width, clientHeight: height } = el;
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      const spread = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const distance = Math.max(halfW / (spread * camera.aspect), 2.15 / spread);
      const defaultPosition = new THREE.Vector3(0, 2.5 + distance * .05, distance);
      baseDistance = defaultPosition.distanceTo(target);
      orbit.minDistance = baseDistance * .68;
      orbit.maxDistance = baseDistance * 1.4;
      const saved = viewRef.current;
      orbit.target.copy(saved ? new THREE.Vector3(...saved.target) : target);
      if (saved) camera.position.copy(orbit.target).addScaledVector(new THREE.Vector3(...saved.direction), baseDistance * THREE.MathUtils.clamp(saved.ratio, .68, 1.4));
      else camera.position.copy(defaultPosition);
      camera.lookAt(orbit.target);
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      cameraInitialized = true;
      orbit.update();
      positionControls(width, height);
      draw(true);
    }

    function resetCamera() { viewRef.current = null; fitStage(); }
    function focus(id: string) {
      const character = characters.get(id);
      if (!character) return;
      const center = character.root.getWorldPosition(new THREE.Vector3());
      center.y += .65;
      const offset = camera.position.clone().sub(orbit.target).normalize().multiplyScalar(baseDistance * .68);
      orbit.target.copy(center);
      camera.position.copy(center).add(offset);
      orbit.update();
    }
    function cheer(id: string, partner?: string) {
      const first = characters.get(id), second = partner && partner !== id ? characters.get(partner) : undefined;
      if (!first || first.emblem) return;
      greeting = { a: id, b: second ? partner : undefined, start: elapsed };
      const accent = new THREE.Color(cinematicAccent(first.avatar));
      if (second) accent.lerp(new THREE.Color(cinematicAccent(second.avatar)), .5);
      fantasy.pulse(elapsed, accent);
      if (prefersReducedMotion(motionPreference)) { fantasy.update(elapsed, false); draw(); }
    }
    function rotate(radians: number) {
      const spherical = new THREE.Spherical().setFromVector3(camera.position.clone().sub(orbit.target));
      spherical.theta = THREE.MathUtils.clamp(spherical.theta + radians, orbit.minAzimuthAngle, orbit.maxAzimuthAngle);
      camera.position.copy(orbit.target).add(new THREE.Vector3().setFromSpherical(spherical));
      orbit.update();
    }
    function zoom(factor: number) {
      const offset = camera.position.clone().sub(orbit.target);
      const length = THREE.MathUtils.clamp(offset.length() * factor, orbit.minDistance, orbit.maxDistance);
      camera.position.copy(orbit.target).addScaledVector(offset.normalize(), length);
      orbit.update();
    }
    function onArenaHover(event: PointerEvent) {
      const r = canvas.getBoundingClientRect();
      if (!r.width || !r.height || event.buttons) return;
      fantasy.hover(camera, (event.clientX - r.left) / r.width * 2 - 1, 1 - (event.clientY - r.top) / r.height * 2);
      if (prefersReducedMotion(motionPreference)) { fantasy.update(elapsed, false); draw(); }
    }
    function clearHover() { fantasy.clearHover(); if (prefersReducedMotion(motionPreference)) { fantasy.update(elapsed, false); draw(); } }
    canvas.addEventListener("pointermove", onArenaHover);
    canvas.addEventListener("pointerleave", clearHover);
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
      if (!character || character.emblem || disposed) return;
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
      const entry = latestEntries.current.find(e => e.id === id);
      const forms = withEvolvedCosmetics(getProfileAvatarForms(character.avatar), entry?.custom, entry?.frame);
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
          energyColor: cinematicAccent(character.avatar),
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

    function animateWorld(dt: number) {
      if (!loadedReady || disposed) return;
      const reduced = prefersReducedMotion(motionPreference);
      const age = Math.max(0, elapsed - sequenceAt);
      const moving = !reduced && !skipSequence;
      const intro = moving && playIntro && age < 1.65;
      const changed = moving && playChanges && age < 1.5;
      if (greeting && (elapsed - greeting.start >= 1.8 || reduced)) greeting = null;
      for (let i = 0; i < podiumGroups.length; i++) {
        const progress = THREE.MathUtils.clamp((age - i * .13) / 1.15, 0, 1);
        const emerge = intro ? -PODIUM_H[i] * Math.pow(1 - progress, 3) : 0;
        const delta = movements[entries[i].id] ?? 0;
        const p = THREE.MathUtils.clamp(age / 1.5, 0, 1);
        const ease = 1 - Math.pow(1 - p, 3);
        const old = i + delta;
        const movingBetweenPodiums = changed && delta !== 0 && old >= 0 && old < podiumGroups.length;
        const rankShift = changed && delta ? Math.sign(delta) * Math.sin(Math.PI * p) * .2 : 0;
        podiumGroups[i].position.x = movingBetweenPodiums ? (PODIUM_X[old] - PODIUM_X[i]) * (1 - ease) : 0;
        podiumGroups[i].position.z = movingBetweenPodiums ? Math.sin(Math.PI * p) * (delta > 0 ? .55 : -.55) : 0;
        podiumGroups[i].position.y = emerge + rankShift + (movingBetweenPodiums ? (PODIUM_H[old] - PODIUM_H[i]) * (1 - ease) : 0);
        const trophy = trophies[i];
        if (trophy) trophy.rotation.y = reduced ? 0 : elapsed * .38 + (hoveredId.current === entries[i].id ? Math.sin(elapsed * 3) * .32 : 0);
      }
      for (const [id, c] of characters) {
        const mixer = mixers.get(id);
        if (!reduced && !active && c.model.visible) { mixer?.update(dt); c.figure?.animate(elapsed, dt); }
        if (!reduced && !active) c.form?.animate(elapsed, dt);
        const delta = movements[id] ?? 0;
        const bounce = changed && delta > 0 ? Math.sin(Math.PI * age / 1.5) * .07 : 0;
        const hovered = hoveredId.current === id && !active;
        if (!active) {
          const scale = intro ? .65 + .35 * Math.min(1, age / .8) : 1;
          const greetAge = greeting && (greeting.a === id || greeting.b === id) ? elapsed - greeting.start : null;
          const greetWave = greetAge === null ? 0 : Math.sin(greetAge / 1.8 * Math.PI);
          c.root.rotation.y = greetWave * (greeting?.b === id ? -.28 : .28);
          c.root.scale.setScalar(scale * (hovered ? 1.035 : 1) * (1 + bounce + greetWave * .12));
        }
      }
      fantasy.update(elapsed, !reduced);
      if (reduced || dt === 0 || elapsed - lastProjected > .12) { positionControls(el.clientWidth, el.clientHeight); lastProjected = elapsed; }
      const sequenceActive = intro || changed;
      draw(sequenceActive || sequenceWasActive);
      sequenceWasActive = sequenceActive;
    }
    function scheduleAmbient() {
      if (ambientFrame || disposed || !loadedReady || !activity.active() || prefersReducedMotion(motionPreference)) return;
      lastAmbient = 0;
      ambientFrame = requestAnimationFrame(ambientTick);
    }
    function ambientTick(now: number) {
      ambientFrame = 0;
      if (disposed || !activity.active() || prefersReducedMotion(motionPreference)) return;
      const dt = lastAmbient ? Math.min(.067, (now - lastAmbient) / 1000) : 0;
      if (lastAmbient && now - lastAmbient < (compact ? 32 : 25)) { ambientFrame = requestAnimationFrame(ambientTick); return; }
      lastAmbient = now;
      elapsed += dt;
      if (!active) animateWorld(dt);
      ambientFrame = requestAnimationFrame(ambientTick);
    }
    const activity = watchActivity(el, running => {
      if (!running) { cancelAnimationFrame(ambientFrame); ambientFrame = 0; finishTransform(); }
      else scheduleAmbient();
    });
    function motionChanged() {
      if (prefersReducedMotion(motionPreference)) {
        cancelAnimationFrame(ambientFrame); ambientFrame = 0; finishTransform(); animateWorld(0);
      } else scheduleAmbient();
    }
    motionPreference.addEventListener("change", motionChanged);
    const motionObserver = new MutationObserver(motionChanged);
    motionObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-motion"] });

    void Promise.all(slots.map(async (slot) => {
      const avatar = getAvatar(slot.entry.avatar);
      const file = slot.entry.kind === "emblem" || isLegacyCharacter(avatar.id) ? null : getAvatarModel(avatar.id);
      const gltf = file ? await loadGltfCached(file).catch(() => null) : null;
      return { slot, avatar, gltf };
    })).then((loaded) => {
      if (disposed) return;
      for (const { slot, avatar, gltf } of loaded) {
        const root = new THREE.Group();
        root.position.set(slot.x, slot.y, slot.z);
        slot.parent.add(root);

        let model: THREE.Object3D;
        let figure: VoxelFormObject | null = null;
        if (slot.entry.kind === "emblem") {
          model = protectedEmblem(slot.height, slot.rank); root.add(model);
        } else if (gltf) {
          model = markShared(cloneModel(gltf.scene));
          bounds.setFromObject(model);
          model.scale.multiplyScalar(slot.height / Math.max(bounds.max.y - bounds.min.y, .01));
          bounds.setFromObject(model);
          model.position.set(-(bounds.min.x + bounds.max.x) / 2, -bounds.min.y, -(bounds.min.z + bounds.max.z) / 2);
          model.traverse((part) => {
            if (part instanceof THREE.Mesh) part.castShadow = true;
          });
          root.add(model);
          // Existing avatar style is only supplied by the server for the viewer or an enabled public profile.
          if (slot.entry.custom) {
            const custom = slot.entry.custom;
            model.traverse(part => {
              if (custom.hidden.some(toggle => TOGGLE_NODE[toggle].test(part.name))) part.visible = false;
              if (!(part instanceof THREE.Mesh)) return;
              const tint = (mat: THREE.Material) => {
                const slot = Object.keys(SLOT_MATERIAL).find(key => SLOT_MATERIAL[key as keyof typeof SLOT_MATERIAL].test(mat.name)) as keyof typeof SLOT_MATERIAL | undefined;
                const hex = slot ? custom.colors[slot] : undefined;
                if (!hex || !(mat instanceof THREE.MeshStandardMaterial)) return mat;
                const copy = mat.clone(); copy.color.set(hex); ownedMaterials.add(copy); return copy;
              };
              part.material = Array.isArray(part.material) ? part.material.map(tint) : tint(part.material);
            });
          }
          const idle = gltf.animations.find(a => a.name === "klid");
          if (idle) { const mixer = new THREE.AnimationMixer(model); mixer.clipAction(idle).play(); mixers.set(slot.entry.id, mixer); }
        } else {
          figure = createVoxelFigure({ ...avatar, remodel: isLegacyCharacter(avatar.id), custom: slot.entry.custom }, root, slot.height, { detailed: true, lights: false });
          figures.push(figure);
          model = figure.group;
        }
        characters.set(slot.entry.id, { root, model, avatar: avatar.id, emblem: slot.entry.kind === "emblem", figure, pose: null, form: null, formIndex: -1 });

        const current = latestEntries.current.find(e => e.id === slot.entry.id) ?? slot.entry;
        const tex = namePlate(current.name, current.value, current.id === highlightId, labelStyle);
        const plate = slot.kind === "podium"
          ? addPlate(slot.parent, tex, 1.1, { x: slot.x, y: 0.2, z: 0.75 }, -0.95)
          : addPlate(slot.parent, tex, 0.84, { x: slot.x, y: 0.33, z: 0.965 });
        plates.set(current.id, { mesh: plate, name: current.name, value: current.value });
        if (slot.kind !== "podium") {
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
          slot.parent.add(winnerCrown);
        }
      }
      updateEntries.current = (nextEntries) => {
        if (disposed || arenaSceneKey(nextEntries) !== entryKey) return;
        let changed = false;
        for (const entry of nextEntries) {
          const plate = plates.get(entry.id);
          if (!plate || (plate.name === entry.name && plate.value === entry.value)) continue;
          const previous = plate.mesh.material.map;
          plate.mesh.material.map = namePlate(entry.name, entry.value, entry.id === highlightId, labelStyle);
          plate.mesh.material.needsUpdate = true;
          previous?.dispose(); plate.name = entry.name; plate.value = entry.value; changed = true;
        }
        if (changed) draw();
      };
      const reduced = prefersReducedMotion(motionPreference);
      let sessionSeen = introSeen.current;
      try { sessionSeen = sessionSeen || sessionStorage.getItem("ush:leaderboard-arena-entrance:v1") === "1"; } catch { /* private browsing */ }
      playIntro = !sessionSeen && !reduced;
      introSeen.current = true;
      try { sessionStorage.setItem("ush:leaderboard-arena-entrance:v1", "1"); } catch { /* optional preference */ }
      playChanges = !reduced && lastAnimated.current !== orderKey && Object.keys(movements).length > 0;
      lastAnimated.current = orderKey;
      sequenceAt = elapsed;
      if (playChanges || playIntro) fantasy.pulse(elapsed);
      if (playChanges) onRankAnimation(Object.values(movements).some(n => n > 0));
      loadedReady = true;
      actionsRef.current = { rotate, zoom, reset: resetCamera, advance: transform, focus, cheer, weather: mode => { fantasy.setWeather(mode); fantasy.update(elapsed, !prefersReducedMotion(motionPreference)); draw(); }, skip: () => { skipSequence = true; finishTransform(); animateWorld(0); } };
      fitStage();
      animateWorld(0);
      handlers.current.onReady();
      scheduleAmbient();
    }).catch(() => {
      if (!disposed) handlers.current.onError();
    });

    const onContextLost = () => handlers.current.onError();
    canvas.addEventListener("webglcontextlost", onContextLost);
    return () => {
      disposed = true;
      actionsRef.current = null;
      updateEntries.current = null;
      cancelAnimationFrame(ambientFrame);
      cancelAnimationFrame(labelFrame);
      activity.stop();
      motionObserver.disconnect();
      motionPreference.removeEventListener("change", motionChanged);
      canvas.removeEventListener("pointermove", onArenaHover);
      canvas.removeEventListener("pointerleave", clearHover);
      orbit.removeEventListener("change", updateView);
      orbit.dispose();
      for (const mixer of mixers.values()) mixer.stopAllAction();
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
  }, [entryKey, highlightId, compact]); // eslint-disable-line react-hooks/exhaustive-deps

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
          aria-label={`${transformLabel} · ${entry.name} · ${entry.value}`}
          onPointerEnter={() => { hoveredId.current = entry.id; }}
          onPointerLeave={() => { hoveredId.current = null; }}
          onFocus={() => { hoveredId.current = entry.id; }}
          onBlur={() => { hoveredId.current = null; }}
          onClick={() => onSelect(entry.id)}
        />
      ))}
    </>
  );
}
