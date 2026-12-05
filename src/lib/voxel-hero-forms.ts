import type { Grid, Paint, Vec3 } from "./voxel-forms";

export type HeroFormKind =
  | "observatory"
  | "reef-gate"
  | "sky-citadel"
  | "clockwork-beetle"
  | "frost-mammoth"
  | "lantern-moth"
  | "aurora-drake"
  | "orbital-greenhouse"
  | "clockwork-airship";

const BRASS = "#c89148", GOLD = "#ffd580", INK = "#242638", STONE = "#9c95ad";
const ICE = "#b5dce9", IVORY = "#fff0ce", BLUE = "#65b9ec", TEAL = "#60ded3";
const CORAL = "#e57678", PLUM = "#805276";

function crystal(g: Grid, x: number, y: number, z: number, radius: number, height: number, color: Paint) {
  g.mat("glass", () => {
    for (let dy = 0; dy < height; dy++) {
      const r = Math.min(radius, 1 + dy, height - dy);
      for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) {
        const d = Math.abs(dx) + Math.abs(dz);
        if (d <= r + 1) g.set(x + dx, y + dy, z + dz, d === r + 1 && dx >= 0 ? ICE : color);
      }
    }
  });
}

function observatory(g: Grid) {
  g.mat("stone", () => {
    g.disc(0, 0, 18, 0, 2, STONE);
    g.disc(0, 0, 16, 3, 4, "dark");
    g.disc(0, 0, 15, 5, 14, "second");
    g.box(-5, 5, 0, 1, 15, 20, STONE);
    g.box(-4, 4, 2, 3, 14, 18, STONE);
    g.box(-3, 3, 4, 4, 14, 16, STONE);
  });
  g.disc(0, 0, 16, 15, 16, BRASS);
  g.box(-3, 3, 5, 10, 14, 15, INK);
  g.box(-2, 2, 5, 9, 15, 15, "dark");
  g.frame(-2, 2, 5, 9, 15.5, "z", 1, BRASS);
  for (const [x, z] of [[-11, 10], [11, 10], [-15, 0], [15, 0], [-9, -12], [9, -12]]) {
    g.mat("glass", () => g.box(x - 1, x + 1, 8, 11, z - 1, z + 1, BLUE));
    g.box(x - 1, x + 1, 7, 7, z - 1, z + 1, BRASS);
  }
  g.mat("paint", () => {
    for (let y = 17; y <= 31; y++) {
      const h = (y - 16) / 16;
      const r = Math.round(15 * Math.sqrt(1 - h * h));
      for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) {
        const d = Math.hypot(x, z);
        if (d > r + .35 || d < r - 2 || (Math.abs(x) < 4 && z >= 0)) continue;
        const meridian = z >= 0 && Math.abs(x) === 4;
        const seam = Math.abs(z) <= .7 || y === 18 || y === 24;
        g.set(x, y, z, meridian || seam ? BRASS : z > 0 ? "main" : "second");
      }
    }
  });
  g.part("telescope", {
    pivot: [0, 19, 1], anim: { kind: "swing", axis: "x", amp: .12, speed: 1.15 },
  }, () => {
    g.mat("metal", () => {
      for (let z = -5; z <= 18; z++) {
        const y = 19 + Math.round(z * .49);
        const collar = z === -5 || z === 2 || z >= 16;
        const radius = z >= 15 ? 4 : 3;
        for (let dx = -radius; dx <= radius; dx++) for (let dy = -radius; dy <= radius; dy++) {
          const d = Math.hypot(dx, dy);
          if (d <= radius + .2 && (d >= radius - 1.55 || z === 17)) {
            g.set(dx, y + dy, z, collar ? BRASS : INK);
          }
        }
      }
    });
    g.mat("glass", () => g.box(-2, 2, 26, 29, 18, 18, BLUE));
    g.fine(-.75, 28.5, 18.5, IVORY);
    g.fine(-1.25, 28, 18.5, ICE);
  });
  g.part("door-lamp", { pivot: [0, 12, 16], glow: true, halo: .65 }, () => {
    g.box(-1, 1, 12, 12, 16, 16, GOLD);
  });
}

function reefGate(g: Grid) {
  g.mat("stone", () => {
    g.disc(0, 0, 19, 0, 2, "dark");
    g.disc(0, 0, 17, 3, 3, STONE);
    g.box(-8, 8, 3, 3, 12, 17, STONE);
    g.box(-7, 7, 4, 4, 10, 15, ICE);
    for (const x of [-10, 10]) {
      g.box(x - 4, x + 4, 4, 5, -6, 6, "second");
      g.box(x - 3, x + 3, 6, 15, -5, 5, STONE);
      g.box(x - 4, x + 4, 15, 16, -6, 6, "light");
      for (const z of [-5, 5]) {
        g.box(x - 2, x - 2, 7, 14, z, z, "second");
        g.box(x + 2, x + 2, 7, 14, z, z, "second");
        g.box(x - 1, x + 1, 9, 12, z, z, TEAL);
      }
    }
    for (let y = 15; y <= 29; y++) for (let x = -15; x <= 15; x++) {
      const d = Math.hypot(x, y - 15);
      if (d < 7.5 || d > 14.6) continue;
      const trim = d < 8.6 || d > 13.1;
      const t = Math.atan2(y - 15, x);
      const mortar = Math.abs(Math.sin(t * 8)) < .19;
      g.box(x, x, y, y, trim ? -6 : -5, trim ? 6 : 5, trim ? "light" : mortar ? "second" : STONE);
    }
    g.box(-2, 2, 26, 28, 6, 6, "dark");
    g.box(-1, 1, 26, 28, 7, 7, BRASS);
  });
  for (const [x, z, height] of [[-16, 4, 9], [14, 9, 11], [-12, 12, 5], [12, -9, 9], [-15, -9, 8]]) {
    const sign = Math.sign(x);
    const top: Vec3 = [x, 3 + height, z];
    g.line([x, 3, z], top, CORAL);
    g.line([x, 3, z + 1], [top[0], top[1] - 1, top[2] + 1], PLUM);
    g.line([x, 5, z], [x + 3 * sign, top[1] - 2, z + 2], CORAL);
    g.line([x, 7, z], [x - 3 * sign, top[1], z - 1], "#f29494");
    g.fine(x + .25, top[1] + .5, z + .25, IVORY);
  }
  g.part("pearl", {
    pivot: [0, 32, 0], glow: true, halo: .75, anim: { kind: "float", amp: 1, speed: 1.8 },
  }, () => g.ellipsoid(0, 32, 0, 3, 2, 3, (x, y) => y > 0 && x > 0 ? IVORY : TEAL));
  g.annulus(0, 0, 4, 5, 30, BRASS);
  g.emit({ at: [13, 5, 8], dir: [0, 2.7, 0], spread: .34, rate: 3, life: 3, size: .24, grow: .8, colors: [TEAL, ICE], glow: true });
}

function skyCitadel(g: Grid) {
  g.mat("stone", () => {
    for (let y = 0; y <= 12; y++) {
      const r = 3 + y * 1.31;
      g.disc(Math.round(Math.sin(y * .65) * 2), 0, r, y, y, y > 8 ? STONE : y > 3 ? "second" : "dark");
    }
    g.disc(0, 0, 19, 13, 14, STONE);
    g.box(-10, 10, 15, 16, -9, 10, "light");
    g.box(-6, 6, 17, 24, -5, 9, "second");
    g.box(-5, 5, 17, 23, 9, 9, STONE);
    g.box(-2, 2, 17, 22, 10, 10, INK);
    g.frame(-2, 2, 17, 22, 10.5, "z", 1, BRASS);
    for (const [x, z, y] of [[-11, 4, 25], [11, 4, 25], [0, -8, 30]]) {
      g.disc(x, z, 4, 15, y, STONE);
      g.disc(x, z, 5, y - 1, y + 1, "light");
      g.cone(x, z, 5, y + 2, 6, "main");
      g.box(x - 1, x + 1, y - 5, y - 3, z + 4, z + 4, BLUE);
    }
    for (const x of [-8, -4, 0, 4, 8]) {
      g.box(x - 1, x + 1, 24, 25, 8, 9, "light");
      g.box(x - 1, x + 1, 24, 25, -6, -5, "light");
    }
  });
  g.mat("leaf", () => {
    for (const x of [-13, 13]) for (const z of [-9, 9]) g.disc(x, z, 3, 15, 15, "#7ca76b");
  });
  for (const [x, y, z] of [[-11, 5, 3], [8, 1, 4], [-4, 3, 11], [11, 5, -5]]) {
    crystal(g, x, y, z, 3, 9, BLUE);
  }
  g.part("banners", { pivot: [0, 24, 10], anim: { kind: "wave", axis: "z", amp: .35, speed: 4 } }, () => {
    for (const x of [-5, 5]) {
      g.box(x - 1, x + 1, 19, 23, 10, 10, "main");
      g.set(x, 18, 10, GOLD);
      g.set(x, 21, 10, GOLD);
    }
  });
  g.part("beacon", { pivot: [0, 38, -8], glow: true, halo: .75, twinkle: { speed: 1.4, low: .45 } }, () => {
    g.ellipsoid(0, 38, -8, 1, 2, 1, GOLD);
  });
}

function clockworkBeetle(g: Grid) {
  g.mat("paint", () => {
    g.ellipsoid(-2, 11, 0, 15, 8, 11, "dark");
    g.ellipsoid(-3, 13, 0, 14, 8, 11, (x, y, z) => {
      const shoulder = x > 7 || Math.abs(z) > 8;
      if (z === 0 || y === 1 || x === -8) return BRASS;
      return shoulder ? "second" : "main";
    }, true);
    g.ellipsoid(11, 11, 0, 7, 6, 7, "second");
  });
  g.mat("metal", () => {
    g.ellipsoid(15, 10, 0, 4, 3, 5, INK);
    g.box(-13, 6, 8, 9, -7, 7, INK);
    g.box(-10, -5, 12, 14, -10, -9, BRASS);
    g.box(-10, -5, 12, 14, 9, 10, BRASS);
  });
  for (const [i, x] of [-10, -2, 7].entries()) for (const side of [-1, 1]) {
    const name = `leg-${i}-${side}`;
    const z = 8 * side;
    const knee = 14 * side;
    const foot = 18 * side;
    g.part(name, { pivot: [x, 10, z], anim: { kind: "swing", axis: "z", amp: .22, speed: 6, phase: (i + (side > 0 ? 1 : 0)) * Math.PI } }, () => {
      g.mat("metal", () => {
        g.ellipsoid(x, 10, z, 2, 2, 2, BRASS);
        g.box(x - 1, x + 1, 10, 11, Math.min(z, knee), Math.max(z, knee), "second");
        g.ellipsoid(x, 10, knee, 2, 2, 2, BRASS);
        for (let y = 3; y < 10; y++) {
          const zz = knee + Math.floor((10 - y) / 2) * side;
          g.box(x - 1, x + 1, y, y, zz - 1, zz + 1, y === 6 ? BRASS : INK);
        }
        g.box(x - 2, x + 2, 0, 2, foot - 1, foot + 1, "dark");
        g.set(x + 2, 1, foot, BRASS);
      });
    });
  }
  g.part("headlights", { pivot: [16, 12, 0], glow: true, halo: .9, twinkle: { speed: 1.3, low: .6 } }, () => {
    g.box(16, 17, 12, 13, -5, -4, TEAL);
    g.box(16, 17, 12, 13, 4, 5, TEAL);
  });
  for (const z of [-5, 5]) {
    g.line([14, 15, z], [19, 21, z * 2], BRASS);
    g.ellipsoid(19, 21, z * 2, 1, 1, 1, GOLD);
  }
}

function frostMammoth(g: Grid) {
  g.ellipsoid(-3, 14, 0, 15, 10, 9, (x, y, z) => {
    if (y >= 7) return x < 3 ? ICE : IVORY;
    if (y < -4 || Math.abs(z) > 6 && (x + 2) % 4 === 0) return "second";
    return "main";
  });
  g.ellipsoid(7, 17, 0, 8, 9, 9, (x, y) => y >= 5 ? ICE : x > 2 ? "light" : "main");
  g.ellipsoid(12, 17, 0, 7, 7, 6, (x, y) => y > 5 ? IVORY : x > 3 ? "light" : "main");
  for (const [i, x] of [-12, 6].entries()) for (const z of [-5, 5]) {
    g.part(`leg-${i}-${z}`, { pivot: [x, 12, z], anim: { kind: "swing", axis: "z", amp: .12, speed: 4.5, phase: (i + (z > 0 ? 1 : 0)) * Math.PI } }, () => {
      g.ellipsoid(x, 7, z, 3, 6, 3, (dx, dy) => dy < -3 ? "second" : dx < 0 ? "main" : "light");
      g.box(x - 3, x + 3, 0, 2, z - 3, z + 3, "second");
      for (const toe of [-2, 0, 2]) g.set(x + 3, 1, z + toe, IVORY);
    });
  }
  for (const side of [-1, 1]) {
    g.ellipsoid(8, 17, side * 7, 4, 5, 2, (x, y, z) => Math.abs(z) > 1 && x > -2 && y > -3 ? PLUM : "second");
    g.box(14, 15, 19, 20, side * 5, side * 5, INK);
    g.fine(15.25, 20.25, side * 5.5, IVORY);
    for (let x = 14; x <= 23; x++) {
      const bend = x - 14;
      const y = 13 - Math.floor(bend * .59) + Math.floor(bend * bend * .093);
      const z = (4 + Math.floor(bend * .36)) * side;
      if (x > 20) g.set(x, y, z, IVORY);
      else g.ellipsoid(x, y, z, 1, bend < 4 ? 2 : 1, 1, IVORY);
    }
  }
  g.part("trunk", { pivot: [17, 16, 0], anim: { kind: "swing", axis: "z", amp: .19, speed: 2.2 } }, () => {
    for (let y = 6; y <= 17; y++) {
      const x = 17 + Math.round(3 * ((y - 12) / 6) ** 2);
      const color = y % 4 === 1 ? "second" : "main";
      g.box(x - 1, x + 1, y, y, -2, 2, color);
    }
    g.ellipsoid(21, 6, 0, 2, 1, 2, "light");
    g.set(22, 7, -1, INK);
    g.set(22, 7, 1, INK);
  });
  g.part("tail", { pivot: [-15, 14, 0], anim: { kind: "swing", axis: "y", amp: .26, speed: 3 } }, () => {
    g.line([-15, 14, 0], [-21, 9, 0], "second");
    g.ellipsoid(-21, 9, 0, 2, 2, 2, "dark");
  });
}

function lanternMoth(g: Grid) {
  g.ellipsoid(-2, 6, 0, 12, 5, 5, (x, y, z) => x % 4 === 0 ? BRASS : y > 1 || Math.abs(z) < 2 ? "second" : "dark");
  g.ellipsoid(8, 7, 0, 6, 5, 5, "main");
  g.ellipsoid(13, 8, 0, 4, 4, 4, "light");
  g.part("lantern", { pivot: [-13, 5, 0], glow: true, halo: 1.3, twinkle: { speed: 1.25, low: .58 } }, () => {
    g.ellipsoid(-12, 5, 0, 3, 3, 3, (x, y) => x < 0 || y > 1 ? GOLD : CORAL);
  });
  for (const side of [-1, 1]) {
    g.ellipsoid(14, 9, side * 3, 2, 2, 1, INK);
    g.fine(15.25, 10.25, side * 3.75, IVORY);
    g.line([13, 11, side * 2], [17, 16, side * 6], BRASS);
    g.ellipsoid(17, 16, side * 6, 1, 1, 1, GOLD);
    g.part(`wing-${side}`, { pivot: [2, 8, side * 3], anim: { kind: "swing", axis: "x", amp: side * .21, speed: 4.6 } }, () => {
      for (let span = 3; span <= 24; span++) {
        const z = span * side;
        const y = 8 + Math.floor((span - 3) * .52);
        const tip = 12 - Math.round((span - 13) ** 2 / 21);
        const notch = span > 14 ? Math.ceil((span - 14) * .45) : 0;
        const tail = Math.max(-18, -10 - Math.min(7, span - 3)) + notch;
        for (let x = tail; x <= tip; x++) {
          const margin = Math.min(tip - x, x - tail, 24 - span);
          const pupil = ((x - 1) / 3.8) ** 2 + ((span - 16) / 4.8) ** 2;
          const rear = ((x + 10) / 2.9) ** 2 + ((span - 12) / 3.4) ** 2;
          const vein = x + Math.round(span * .35) === 5 || x + Math.round(span * .77) === 2;
          const upper = margin <= 1 ? INK : pupil < .24 ? INK : pupil < .56 ? TEAL : pupil < 1 ? GOLD
            : rear < .7 ? CORAL : vein ? BRASS : margin < 4 ? "accent" : x < -5 ? "second" : "main";
          g.set(x, y, z, upper);
          if (margin > 1) g.set(x, y - 1, z, pupil < 1 || rear < .7 || vein ? upper : "second");
          if (pupil >= .56 && pupil < .67) g.fine(x + .25, y + .5, z + .25, IVORY);
        }
      }
    });
  }
  g.emit({ at: [-13, 5, 0], dir: [-1.5, 1.2, 0], spread: .6, rate: 5, life: 1.7, size: .2, colors: [GOLD, CORAL], glow: true });
}

function auroraDrake(g: Grid) {
  g.mat("paint", () => {
    g.ellipsoid(-4, 10, 0, 13, 7, 7, (x, y) => y < -2 ? "light" : x % 4 === 0 && y > 3 ? TEAL : "main");
    for (let x = 4; x <= 13; x++) {
      const y = 11 + Math.floor((x - 3) * .67);
      g.ellipsoid(x, y, 0, 2, 4, 4, (_, dy) => dy < -1 ? "light" : "main");
    }
    g.ellipsoid(15, 17, 0, 6, 5, 5, (_, y) => y > 1 ? "main" : "second");
    g.box(16, 20, 14, 16, -3, 3, "light");
    g.box(19, 20, 15, 15, -3, 3, INK);
    for (const z of [-5, 5]) {
      g.box(13, 15, 18, 19, z, z, INK);
      g.fine(15.25, 19.25, z + Math.sign(z) * .5, GOLD);
      g.line([11, 20, z - Math.sign(z)], [8, 24, z], IVORY);
      g.box(3, 5, 4, 6, z - 1, z + 1, "second");
      g.line([5, 4, z], [7, 3, z], IVORY);
    }
  });
  for (let x = -13; x <= 7; x += 3) {
    const y = x < -8 ? 15 : 17;
    g.line([x, y, 0], [x - 1, y + 2, 0], BLUE);
  }
  g.part("tail", { pivot: [-15, 9, 0], anim: { kind: "swing", axis: "y", amp: .3, speed: 2.4 } }, () => {
    for (let x = -24; x <= -14; x++) {
      const y = 6 + Math.floor((x + 24) / 3);
      const z = Math.floor(Math.sin((x + 24) * .45) * 2);
      g.ellipsoid(x, y, z, 2, x < -20 ? 1 : 2, x < -20 ? 1 : 2, x % 3 === 0 ? TEAL : "main");
    }
    crystal(g, -24, 6, 0, 2, 4, BLUE);
  });
  for (const side of [-1, 1]) {
    g.part(`wing-${side}`, {
      pivot: [0, 15, side * 4], anim: { kind: "swing", axis: "x", amp: side * .18, speed: 3.8 },
    }, () => {
      for (let span = 4; span <= 24; span++) {
        const z = side * span;
        const y = 15 + Math.floor((span - 4) * .58);
        const front = 6 - Math.floor((span - 4) * .52);
        const scallop = span % 5 <= 1 ? 2 : 0;
        const back = front - Math.max(2, 18 - Math.floor((span - 9) ** 2 / 13) - scallop);
        for (let x = back; x <= front; x++) {
          const edge = front - x;
          const rib = edge === Math.round(span * .35) || edge === Math.round(span * .63);
          const membrane = rib ? IVORY : edge % 5 <= 1 ? BLUE : edge % 4 === 0 ? TEAL : "second";
          g.set(x, y, z, edge === 0 ? TEAL : x === back ? BLUE : membrane);
          if (rib || edge <= 1) g.set(x, y - 1, z, rib ? TEAL : "main");
        }
      }
    });
  }
}

function orbitalGreenhouse(g: Grid) {
  g.mat("metal", () => {
    g.disc(0, 0, 14, 0, 2, "dark");
    g.disc(0, 0, 18, 3, 5, "second");
    g.disc(0, 0, 17, 6, 6, IVORY);
    g.annulus(0, 0, 15, 17, 7, BRASS);
    for (const side of [-1, 1]) {
      g.box(side < 0 ? -23 : 15, side < 0 ? -15 : 23, 4, 5, -5, 5, INK);
      g.box(side < 0 ? -23 : 18, side < 0 ? -18 : 23, 6, 6, -6, 6, BLUE);
      for (const z of [-5, 0, 5]) {
        g.line([side * 18, 7, z], [side * 23, 7, z], BRASS);
      }
    }
  });
  g.mat("stone", () => {
    g.disc(0, 0, 13, 7, 7, "#667b69");
    g.box(-5, 5, 7, 7, 7, 15, ICE);
    g.box(-9, -5, 8, 8, -5, 6, "#958476");
    g.box(5, 9, 8, 8, -5, 6, "#958476");
  });
  for (const [x, z, height] of [[-8, -3, 8], [7, -4, 10], [0, -7, 11], [-8, 6, 5], [8, 5, 6]]) {
    g.line([x, 8, z], [x, 8 + height, z], "#8a604b");
    g.mat("leaf", () => {
      g.ellipsoid(x, 8 + height, z, 3, 3, 3, (dx, dy) => dy > 1 ? "#a8cc79" : dx < 0 ? "#577d59" : "#7ba85f");
      g.ellipsoid(x - 2, 9 + height, z + 1, 2, 2, 2, "#82ab68");
    });
    g.fine(x + .25, 9 + height, z + 2.5, CORAL);
  }
  for (let y = 8; y <= 24; y++) {
    const rise = (y - 8) / 17;
    const r = Math.round(15 * Math.sqrt(1 - rise * rise));
    for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) {
      const radius = Math.hypot(x, z);
      if (radius < r - .65 || radius > r + .42) continue;
      const angle = Math.atan2(z, x);
      const rib = Math.abs(Math.sin(angle * 4)) < .105 || y % 6 === 2;
      if (z > 7 && Math.abs(x) < 7 && y < 18) continue;
      if (rib) g.set(x, y, z, y % 6 === 2 ? BRASS : "light");
      else if (z < -2 || y > 20 || Math.abs(x) > 12) {
        g.mat("glass", () => g.set(x, y, z, (x + y + z) % 6 === 0 ? ICE : BLUE));
      }
    }
  }
  g.part("beacon", { pivot: [0, 25, 0], glow: true, halo: .65, twinkle: { speed: 1.1, low: .55 } }, () => {
    g.ellipsoid(0, 25, 0, 2, 1, 2, TEAL);
  });
  g.ring({ at: [0, 2, 0], color: TEAL, from: 15, to: 20, period: 3.2, count: 1, opacity: .23 });
}

function clockworkAirship(g: Grid) {
  g.mat("paint", () => {
    g.ellipsoid(0, 19, 0, 20, 8, 9, (x, y, z) => {
      if (Math.abs(x + 2) % 6 === 0) return BRASS;
      if (y < -4) return "second";
      if (y > 5 || Math.abs(z) > 5 && x > 3) return "light";
      return "main";
    });
  });
  g.mat("metal", () => {
    g.cylinderX(-21, -19, 19, 0, 3, BRASS);
    g.cylinderX(19, 21, 19, 0, 2, INK);
    g.box(-9, 9, 1, 2, -4, 4, INK);
    g.ellipsoid(0, 5, 0, 9, 4, 5, (x, y) => y > 1 ? BRASS : x > 4 ? "main" : "second");
    for (const x of [-7, 6]) for (const z of [-5, 5]) {
      g.line([x, 7, z], [x + 2, 14, z - Math.sign(z)], BRASS);
      g.set(x, 7, z, IVORY);
    }
    for (const z of [-8, 8]) {
      g.line([-17, 19, z], [-21, 21, z], INK);
      g.box(-20, -16, 20, 21, z - 1, z + 1, "main");
    }
  });
  g.mat("glass", () => {
    for (const z of [-5, 5]) for (const x of [-5, -1, 3, 7]) {
      g.box(x - 1, x + 1, 5, 6, z, z, BLUE);
      g.fine(x - .25, 6.25, z + Math.sign(z) * .5, ICE);
    }
  });
  for (const [z, speed] of [[-8, -8], [8, 8]]) {
    g.part(`rotor-${z}`, { pivot: [-21, 20, z], anim: { kind: "spin", axis: "x", speed } }, () => {
      g.cylinderX(-22, -21, 20, z, 1, GOLD);
      for (const [dy, dz] of [[4, 0], [0, 4], [-4, 0], [0, -4]]) {
        g.line([-22, 20, z], [-22, 20 + dy, z + dz], BRASS);
        g.set(-22, 20 + dy, z + dz, GOLD);
      }
    });
  }
  g.part("bow-lamps", { pivot: [8, 4, 0], glow: true, halo: .75 }, () => {
    g.set(9, 4, -2, GOLD);
    g.set(9, 4, 2, GOLD);
  });
}

export const HERO_FORM_BUILDERS: Record<HeroFormKind, (g: Grid) => void> = {
  observatory,
  "reef-gate": reefGate,
  "sky-citadel": skyCitadel,
  "clockwork-beetle": clockworkBeetle,
  "frost-mammoth": frostMammoth,
  "lantern-moth": lanternMoth,
  "aurora-drake": auroraDrake,
  "orbital-greenhouse": orbitalGreenhouse,
  "clockwork-airship": clockworkAirship,
};
