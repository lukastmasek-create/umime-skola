import type { FormId } from "@/features/zavod-promen/track";

type Block = (x: number, y: number, z: number, w: number, h: number, d: number, color: number) => void;

const timber = 0x593848, gold = 0xffc15d, cream = 0xffe6ac, slate = 0x384268;
const themes = {
  walk: [0xccac8c, 0x275f63, 0x419988, 0xe94f53],
  car: [0xcf7449, 0x8e3832, 0xed9055, 0x27aca9],
  boat: [0xffe7b6, 0x893953, 0xe65349, 0x47cbd8],
  plane: [0xb6aadf, 0x413469, 0x8074c9, 0xffad48],
};

// All architecture goes into the existing static terrain batch.
export function buildRange(form: FormId, block: Block) {
  const [stone, shadow, roof, banner] = themes[form];
  const sky = form === "plane";
  const water = form === "boat";
  const desert = form === "car";
  const lights: [number, number, number][] = [];
  for (const side of [-1, 1]) {
    const x = side * 6.35;
    for (let i = 0; i < 9; i++) {
      const z = 1 - i * 5;
      const base = sky ? -1.65 : 0;
      block(x, base + 0.32, z, 0.58, 2.4, 0.58, timber);
      block(x, base + 1.49, z, 0.73, 0.17, 0.73, gold);
      block(x, base + 0.62, z - 2.5, 0.26, 0.29, 5, shadow);
      if (i % 2 === 0) {
        lights.push([x, base + 2.04, z]);
        block(x, base + 2.57, z, 0.87, 0.16, 0.87, shadow);
        block(x, base + 2.73, z, 0.45, 0.18, 0.45, gold);
        for (const dx of [-0.31, 0.31]) block(x + dx, base + 2, z, 0.07, 0.94, 0.12, timber);
      }
    }

    // Stagger the skyline, keeping the near half of the range open.
    for (let tower = 0; tower < 2; tower++) {
      const tx = side * (tower ? 6.9 : 15);
      const z = tower ? -48 : -28 + side * 3;
      const h = (tower ? 8 : 10) + side * 1.1 + (water ? 2 : 0);
      if (sky) {
        for (let i = 0; i < 6; i++) block(tx, -i * 1.1, z, 8 - i, 1.2, 7 - i, i ? slate : stone);
      }
      block(tx, h / 2, z, 4.6, h, 4.6, stone);
      for (let floor = 0; floor < 3; floor++) {
        const y = h - floor * 3;
        block(tx, y, z, 5.1, 0.38, 5.1, water && floor === 1 ? roof : shadow);
        block(tx, y - 0.31, z, 4.85, 0.26, 4.85, gold);
        for (const dx of [-1.45, 0, 1.45]) {
          block(tx + dx, y - 1.57, z + 2.31, 0.74, 1.56, 0.14, slate);
          block(tx + dx, y - 1.52, z + 2.41, 0.36, 1.09, 0.12, cream);
          block(tx + dx, y - 2.36, z + 2.51, 0.97, 0.19, 0.48, shadow);
        }
      }
      if (water) {
        block(tx, h + 1, z, 3.6, 2, 3.6, cream);
        for (const dx of [-1.8, 0, 1.8]) block(tx + dx, h + 1, z + 1.82, 0.23, 2, 0.23, slate);
      }
      const top = h + (water ? 2 : 0);
      const steps = desert ? 2 : water ? 4 : 8;
      for (let i = 0; i < steps; i++) {
        const size = 6 * (1 - i / steps);
        block(tx, top + 0.43 + i * 0.61, z, size, 0.64, size, i % 3 ? roof : shadow);
      }
      if (desert) for (let i = -2; i <= 2; i++) block(tx + i * 1.23, top + 1.4, z + 2.48, 0.78, 1.13, 0.83, stone);
      const peak = top + steps * 0.61;
      block(tx, peak + 1.15, z, 0.19, 3, 0.19, timber);
      for (let i = 0; i < 5; i++) {
        block(tx + side * (i + 0.5) * 0.54, peak + 1.76 + Math.sin(i) * 0.19, z, 0.55, 1.29 - i * 0.21, 0.19, i === 1 ? gold : banner);
      }
    }
  }

  // A stone viaduct frames the vanishing point.
  for (let i = -3; i <= 3; i++) {
    const x = i * 6;
    block(x, 1, -56, 1.62, 9, 3, stone);
    for (let step = 0; step < 3; step++) {
      block(x, 4 + step * 0.61, -56, 2.48 + step * 1.27, 0.64, 3.1, stone);
    }
    block(x, 5.99, -56, 6, 0.93, 3.5, shadow);
    block(x, 6.62, -56, 6, 0.33, 3.7, gold);
    block(x, 7, -56, 1.67, 0.85, 3, stone);
    for (let n = 0; n < 4; n++) block(x, 5.72 - n * 0.62, -54, 1.52 - n * 0.32, 0.64, 0.18, n === 1 ? gold : banner);
  }
  return lights;
}
