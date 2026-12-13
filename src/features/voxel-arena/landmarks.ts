import * as THREE from "three";
import type { FormId } from "@/features/zavod-promen/track";

type Block = (x: number, y: number, z: number, w: number, h: number, d: number, color: number) => void;

const cream = 0xffedbf, wood = 0x774035, brass = 0xffb636, iron = 0x333353;
const red = 0xe44444, blue = 0x218fa6, green = 0x3c985b;

// The moving pieces share one local coordinate system per range. Only the
// parent transform changes on a frame, even for the train and its carriages.
export function makeLandmark(form: FormId, terrain: Block, box: THREE.BoxGeometry, matte: THREE.MeshStandardMaterial) {
  const pieces: number[][] = [];
  const add: Block = (...part) => pieces.push(part);
  let move: (time: number) => void;

  if (form === "walk") {
    const x = -9, z = -23;
    for (let tier = 0; tier < 6; tier++) {
      const w = 5.2 - tier * 0.39;
      terrain(x, tier * 1.5, z, w, 1.52, w, cream);
      terrain(x, tier * 1.5 + 0.74, z, w + 0.1, 0.16, w + 0.1, wood);
    }
    for (let i = 0; i < 5; i++) terrain(x, 8.6 + i * 0.53, z, 5 - i, 0.56, 5 - i, i ? red : wood);
    terrain(x, 1.14, z + 2.64, 1.36, 2.4, 0.24, wood);
    terrain(x, 7.3, z + 2, 0.7, 0.7, 2.3, wood);
    for (const sign of [-1, 1]) {
      add(sign * 2.14, 0, 0, 4.3, 0.25, 0.32, wood);
      add(0, sign * 2.14, 0, 0.25, 4.3, 0.32, wood);
      for (let i = 0; i < 6; i++) {
        const r = sign * (1.43 + i * 0.5);
        const color = i === 5 ? red : cream;
        add(r, sign * 0.55, 0, 0.46, 0.95, 0.14, color);
        add(-sign * 0.55, r, 0, 0.95, 0.46, 0.14, color);
      }
    }
    add(0, 0, 0.24, 0.96, 0.96, 0.55, brass);
    add(0, 0, 0.57, 0.52, 0.52, 0.17, iron);
    move = time => {
      mesh.position.set(x, 7.3, z + 3.2);
      mesh.rotation.z = 0.4 + time * 0.48;
    };
  } else if (form === "car") {
    for (const side of [-1, 1]) terrain(0, 4.6, -32 + side * 0.86, 90, 0.24, 0.21, iron);
    terrain(0, 4.1, -32, 90, 0.8, 2.8, wood);
    for (let i = -5; i <= 5; i++) {
      terrain(i * 8, 1.63, -32, 1.15, 4.4, 2.5, wood);
      terrain(i * 8, 3.1, -32, 3.4, 1.34, 2.62, wood);
    }
    for (let i = 0; i < 4; i++) {
      const x = -i * 5.7;
      add(x, 0.84, 0, 5.6, 0.38, 2.18, iron);
      add(x, 1.55, 0, 5, 1.2, 2, i % 2 ? blue : red);
      for (const side of [-1, 1]) {
        add(x + side * 1.56, 0.54, 1, 1.02, 1.04, 0.46, iron);
        add(x + side * 1.56, 0.54, 1.26, 0.51, 0.51, 0.13, brass);
      }
      if (i) {
        add(x, 2.76, 0, 4.95, 1.32, 1.96, cream);
        for (let j = -1; j <= 1; j++) add(x + j * 1.5, 2.75, 1, 1, 0.93, 0.15, iron);
        add(x, 3.51, 0, 5.31, 0.38, 2.34, iron);
      }
    }
    add(-1.3, 2.76, 0, 2.2, 1.5, 2, red);
    add(-1.3, 2.83, 1, 1.32, 1, 0.15, cream);
    add(-1.3, 3.55, 0, 2.7, 0.28, 2.42, iron);
    add(1.45, 2.68, 0, 0.66, 1.71, 0.66, iron);
    add(1.45, 3.54, 0, 1, 0.4, 1, brass);
    move = time => mesh.position.set(((time * 4.3 + 68) % 160) - 80, 4.72, -32);
  } else if (form === "boat") {
    for (let i = 0; i < 3; i++) add(0, 0.51 * i, 0, 6 + i * 1.2, 0.54, 2.3 + i * 0.38, i === 1 ? cream : wood);
    add(0, 4.8, 0, 0.24, 8.4, 0.24, wood);
    add(0, 7.72, 0, 5.75, 0.22, 0.21, wood);
    for (let i = 0; i < 9; i++) {
      const w = 0.6 + i * 0.32;
      add(-w / 2 - 0.17, 7.27 - i * 0.61, 0, w, 0.63, 0.21, i % 4 === 2 ? red : cream);
      add(w / 2 + 0.17, 6.85 - i * 0.61, 0, w, 0.63, 0.22, i % 4 === 2 ? brass : blue);
    }
    add(-0.88, 8.65, 0, 1.7, 0.74, 0.16, red);
    for (let i = -2; i <= 2; i++) add(i * 1.27, 0.94, 1.56, 0.39, 0.39, 0.1, brass);
    move = time => {
      mesh.position.set(Math.sin(time * 0.27 + 0.8) * 2.1, 0.15 + Math.sin(time * 1.6) * 0.13, -31);
      mesh.rotation.set(0, -0.46, Math.sin(time * 1.2) * 0.048);
    };
  } else {
    for (let i = -8; i <= 8; i++) {
      const size = 5.6 - Math.floor(i * i / 10) * 0.72;
      add(i * 0.85, 0, 0, 0.86, size, size, Math.abs(i) % 5 === 3 ? red : cream);
      add(i * 0.85, -0.42, size / 2, 0.86, 0.45, 0.12, brass);
    }
    add(-6.5, 1.32, 0, 2.36, 4.53, 0.37, red);
    add(-6.5, 0, 0, 2.36, 0.37, 7.55, red);
    for (const side of [-1, 1]) add(side * 2, -3.27, 0, 0.18, 1.83, 0.18, iron);
    add(0, -4.46, 0, 5.6, 1.44, 2, wood);
    for (let i = -2; i <= 2; i++) add(i, -4.33, 1.05, 0.66, 0.64, 0.18, brass);
    move = time => mesh.position.set(13 * Math.sin(time * 0.13), 13 + Math.cos(time * 0.74), -34);
  }

  // Silhouettes and small foreground props along both sides of the track.
  for (const side of [-1, 1]) for (let i = 0; i < 7; i++) {
    const x = side * (4.72 + 0.38 * Math.sin(i * 7)), z = -2 - i * 5;
    if (form === "walk") {
      for (let j = 0; j < 5; j++) {
        const h = 0.21 + (j % 3) * 0.13;
        const dx = x + j * side * 0.24;
        terrain(dx, h / 2 - 0.05, z + Math.sin(j), 0.17, h, 0.18, green);
        if (j % 2) terrain(dx, h, z + Math.sin(j), 0.22, 0.21, 0.23, j === 1 ? brass : red);
      }
      terrain(x, 0.12, z, 0.19, 0.38, 0.19, cream);
      terrain(x, 0.36, z, 0.6, 0.21, 0.56, red);
      terrain(x, 0.52, z, 0.34, 0.12, 0.34, cream);
    } else if (form === "boat") {
      terrain(x, -0.02, z, 1.16, 0.1, 0.95, green);
      terrain(x + 0.13, 0.1, z, 0.56, 0.2, 0.56, 0xff93ad);
      terrain(x + 0.13, 0.24, z, 0.22, 0.16, 0.22, brass);
      for (let j = 0; j < 3; j++) terrain(x + side * (0.63 + j * 0.17), 0.34, z - j * 0.25, 0.1, 0.92 + j * 0.19, 0.1, green);
    } else if (form === "car") {
      terrain(x, 0.13, z, 1.18, 0.34, 0.86, 0xbf6541);
      terrain(x + 0.12, 0.45, z, 0.79, 0.33, 0.69, 0xf29c63);
      terrain(x, 0.7, z, 0.16, 1.51, 0.16, iron);
      terrain(x, 1.47, z, 1.35, 0.84, 0.16, brass);
      for (let j = -1; j <= 1; j++) terrain(x + Math.abs(j) * side * 0.22, 1.47 + j * 0.2, z + 0.11, 0.43, 0.19, 0.09, iron);
    } else {
      for (let j = 0; j < 4; j++) terrain(x * 1.4, -2 - j * 0.52, z, 3.6 - j * 0.83, 0.54, 3.4 - j * 0.78, j ? 0x776aaf : 0xb9c6ef);
      for (let j = -1; j <= 1; j++) terrain(x * 1.4 + j * 0.43, -1.32, z, 0.39, 1.97 - Math.abs(j), 0.4, j ? 0x67dfea : 0xf3b5ff);
    }
  }

  const mesh = new THREE.InstancedMesh(box, matte, pieces.length);
  const matrix = new THREE.Matrix4(), color = new THREE.Color();
  pieces.forEach(([x, y, z, w, h, d, paint], i) => {
    mesh.setMatrixAt(i, matrix.makeScale(w, h, d).setPosition(x, y, z));
    mesh.setColorAt(i, color.setHex(paint));
  });
  mesh.computeBoundingSphere();
  move(0);
  return { mesh, move };
}
