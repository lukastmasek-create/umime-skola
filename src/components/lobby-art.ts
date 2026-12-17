import { glowSprite } from "@/lib/fx-canvas";

// Coordinates belong to the unmirrored 510 × 125 panorama. The card applies the
// same crop and reflection to both layers. All trajectories use elapsed seconds.
type Brush = CanvasRenderingContext2D;
const { round, sin, cos, abs, PI } = Math;
const turn = PI * 2;
const gold = "255,195,58";
const mint = "87,255,190";
const ice = "73,248,255";
const lilac = "235,126,255";

function pixel(g: Brush, x: number, y: number, w: number, h: number, ink: string) {
  g.fillStyle = ink;
  g.fillRect(round(x), round(y), w, h);
}

function halo(g: Brush, x: number, y: number, radius: number, rgb: string, light: number) {
  g.globalAlpha = light;
  g.drawImage(glowSprite(rgb), x - radius, y - radius, radius * 2, radius * 2);
  g.globalAlpha = 1;
}

function glint(g: Brush, x: number, y: number, rgb: string, strength: number) {
  if (strength < .04) return;
  const r = round(strength * 4);
  halo(g, x, y, 5 + r * 2, rgb, strength);
  g.globalAlpha = strength;
  pixel(g, x - r, y, 2 * r + 1, 1, "#fffcee");
  pixel(g, x, y - r - 1, 1, 2 * r + 3, "#fffcee");
  g.globalAlpha = 1;
}

function waterfall(g: Brush, t: number, x: number, y: number, width: number, drop: number) {
  for (let i = 0; i < width * 2; i++) {
    const age = (t * (1.3 + i % 3 * .2) + i * .381) % 1;
    g.globalAlpha = .8 * sin(age * PI);
    pixel(g, x + i % width, y + age * age * drop, 1, 1 + round(age * 4), i % 2 ? "#dbffff" : "#7adfff");
  }
  g.globalAlpha = 1;
}

function fire(g: Brush, t: number, x: number, y: number, torch: boolean) {
  const wind = sin(t * 9 + x) + .6 * sin(t * 15 + y);
  const height = (torch ? 14 : 8) + round(wind * (torch ? 3 : 1));
  halo(g, x, y - 4, torch ? 29 : 16, gold, .48 + .13 * wind);
  for (let k = 0; k < height; k++) {
    const u = k / height;
    const r = round((torch ? 4 : 1.5) * (1 - u));
    const left = x + sin(wind - u * 4) * u * (torch ? 3 : 1);
    pixel(g, left - r, y - k, r * 2 + 1, 1, u > .7 ? "#ff9323" : "#ffda53");
    if (r) pixel(g, left - r + 1, y - k, r * 2 - 1, 1, "#fffddd");
  }
  if (!torch) return;
  for (let i = 0; i < 7; i++) {
    const u = (t * .91 + i * .38 + x) % 1;
    g.globalAlpha = 1 - u;
    pixel(g, x + 5 * sin(i * 5 + t + u * 3), y - 6 - u * 25, 1, 2, "#ffed82");
  }
  g.globalAlpha = 1;
}

function daily(g: Brush, t: number) {
  waterfall(g, t, 236, 48, 5, 12);
  waterfall(g, t, 251, 63, 5, 15);
  halo(g, 357, 41, 46, gold, .35 + .18 * sin(t * 1.9));
  // The tower's second hand ticks independently of the live quiz countdown.
  const angle = Math.floor(t) * turn / 60;
  for (let r = 0; r <= 6; r++) pixel(g, 317 + r * sin(angle), 57 - r * cos(angle), 1, 1, "#9d271a");
  glint(g, 378, 27, gold, Math.max(0, sin(t * 2.4)));
  glint(g, 411, 26, gold, Math.max(0, sin(t * 2.4 - 1.2)));
  // A pair of butterflies winds around the calendar, wings folding edge-on.
  for (let i = 0; i < 2; i++) {
    const phase = t * 1.15 + i * PI;
    const x = 396 + 59 * cos(phase) + 7 * sin(phase * 3);
    const y = 44 + 36 * sin(phase) + 7 * sin(phase * 4);
    const span = 1 + round(4 * abs(sin(phase * 11)));
    halo(g, x, y, 10, i ? lilac : gold, .48);
    for (let side = -1; side <= 1; side += 2) {
      const root = x + (side > 0 ? 1 : 0);
      pixel(g, root, y - 3, side * span, 4, i ? "#ff9abd" : "#ffb623");
      pixel(g, x + side * span, y - 4, 1, 3, "#fffbee");
      pixel(g, root, y + 1, side * Math.ceil(span * .7), 2, i ? "#ffcee8" : "#fff090");
    }
    pixel(g, x, y - 1, 1, 4, "#693546");
  }
}

function escape(g: Brush, t: number) {
  fire(g, t, 333, 55, true);
  fire(g, t, 466, 54, true);
  const pulse = .5 + .5 * sin(t * 2.6);
  halo(g, 397, 48, 42, ice, .22 + .49 * pulse);
  halo(g, 397, 95, 25, ice, .12 + .36 * pulse);
  // Three converging trails pull sparks into the keyhole.
  for (let i = 0; i < 3; i++) {
    for (let k = 0; k < 15; k++) {
      const u = (t * .48 + i / 3 + 1 - k * .013) % 1;
      const a = i * turn / 3 + u * 4.7;
      const x = 397 + (1 - u) * 55 * cos(a);
      const y = 46 + (1 - u) * 40 * sin(a);
      const brightness = sin(u * PI);
      if (!k) glint(g, x, y, ice, brightness);
      g.globalAlpha = (1 - k / 15) * brightness;
      pixel(g, x, y, 2, 1, "#8cffff");
    }
  }
  for (let i = 0; i < 26; i++) {
    const u = (i * .618 + t * .46) % 1;
    g.globalAlpha = sin(u * PI) * .8;
    pixel(g, 385 + (i * 13) % 21 + 5 * sin(i + t * 3), 115 + u * 10, 3 + i % 7, 1, "#baffff");
  }
  g.globalAlpha = 1;
}

function review(g: Brush, t: number) {
  fire(g, t, 263, 54, false);
  fire(g, t, 277, 63, false);
  fire(g, t, 492, 65, false);
  halo(g, 370, 60, 46, mint, .4 + .17 * sin(t * 2.6));
  // Twin ribbons unfurl from the binding, each carrying a bright leading rune.
  for (let side = -1; side <= 1; side += 2) {
    for (let k = 0; k < 31; k++) {
      const u = (t * .43 + side * .14 + 1 - k * .014) % 1;
      const x = 370 + side * u * (58 + 20 * sin(u * 7 - t * 2));
      const y = 59 - 60 * u + 8 * sin(u * turn) * u;
      if (!k) glint(g, x, y, mint, sin(u * PI));
      g.globalAlpha = (1 - k / 31) * sin(u * PI);
      pixel(g, x, y, 2, 2, "#b1ffca");
    }
  }
  g.globalAlpha = 1;
  for (let i = 0; i < 22; i++) {
    const u = (t * (.26 + i % 4 * .04) + i * .618) % 1;
    const x = 370 + ((i * 37) % 121 - 60) * (.5 + u) + 4 * sin(i + t * 3);
    glint(g, x, 72 - u * 73, mint, sin(u * PI) * (i % 3 ? .35 : .9));
  }
}

function fireworks(g: Brush, age: number, x: number, y: number, ink: string) {
  if (age > 1.9) return;
  if (age < .48) {
    for (let i = 0; i < 9; i++) {
      const u = (age - i * .014) / .48;
      if (u < 0) continue;
      g.globalAlpha = 1 - i / 9;
      pixel(g, x - 8 * (1 - u), y + 52 * (1 - u), 2, 2, "#fff7bd");
    }
    g.globalAlpha = 1;
    return;
  }
  const u = (age - .48) / 1.42;
  halo(g, x, y, 26, lilac, (1 - u) ** 3);
  for (let i = 0; i < 24; i++) {
    const a = turn * i / 24;
    const speed = i % 2 ? 19 : 29;
    for (let k = 0; k < 5; k++) {
      const p = Math.max(0, u - k * .026);
      const r = speed * p * (2 - p);
      g.globalAlpha = (1 - u * u) * (1 - k * .19);
      pixel(g, x + r * cos(a), y + r * sin(a) + 20 * p * p, 2, 1, k ? ink : "#fffbea");
    }
  }
  g.globalAlpha = 1;
}

const confetti = ["#ff94da", "#ffe367", "#aefff5", "#fff4d2"];
function boards(g: Brush, t: number) {
  fireworks(g, (t + .6) % 3.8, 315, 17, "#f4a1ff");
  fireworks(g, (t + 2.5) % 3.8, 468, 9, "#ffcca8");
  const shine = (t * .4) % 1;
  glint(g, 366 + 50 * shine, 22 - 6 * sin(shine * PI), gold, sin(shine * PI));
  glint(g, 390, 35, gold, Math.max(0, -sin(shine * turn)));
  for (let i = 0; i < 29; i++) {
    const u = (t * (.19 + i % 4 * .025) + i * .618) % 1;
    const x = 276 + i * 67 % 230 + 11 * sin(i + u * 9);
    const flip = abs(sin(i + t * 5));
    pixel(g, x, u * 134 - 5, 1 + round(3 * flip), 3 - round(2 * flip), confetti[i % 4]);
  }
}

function together(g: Brush, t: number) {
  waterfall(g, t, 198, 71, 10, 24);
  waterfall(g, t, 275, 30, 2, 14);
  waterfall(g, t, 308, 15, 2, 24);
  // A spell travels from the blue staff to the high-five, then bursts into stars.
  const age = (t + .8) % 3.2;
  halo(g, 465, 45, 18, ice, .45 + .22 * sin(t * 4));
  for (let k = 0; k < 22; k++) {
    const u = (age - .018 * k) / 1.28;
    if (u < 0 || u > 1) continue;
    const x = 465 - 74 * u;
    const y = 45 - 17 * u - 31 * sin(u * PI);
    if (!k) glint(g, x, y, ice, 1);
    g.globalAlpha = 1 - k / 22;
    pixel(g, x, y, 2, 2, "#afffff");
  }
  g.globalAlpha = 1;
  if (age < 1.28) return;
  const u = (age - 1.28) / 1.92;
  halo(g, 391, 28, 33, gold, (1 - u) ** 3);
  for (let i = 0; i < 14; i++) {
    const a = turn * i / 14;
    const r = (i % 2 ? 48 : 32) * u * (2 - u);
    glint(g, 391 + r * cos(a), 28 + r * sin(a) + 32 * u * u, gold, 1 - u);
  }
}

function shop(g: Brush, t: number) {
  halo(g, 319, 78, 26, lilac, .52 + .22 * sin(t * 2.6));
  halo(g, 377, 59, 24, gold, .57 + .11 * sin(t * 5.2));
  for (let i = 0; i < 12; i++) {
    const u = (t * .4 + i * .618) % 1;
    glint(g, 319 + (i * 7 % 23) - 11 + 4 * sin(i + u * 8), 83 - u * 44, ice, .74 * sin(PI * u));
  }
  // Coins tumble from the treasure chest and land on the adjacent pile.
  for (let i = 0; i < 3; i++) {
    const age = (t + i * .53) % 3.6;
    if (age > 1.42) continue;
    const u = age / 1.42;
    const x = 380 + 26 * u;
    const y = 81 + 7 * u - (34 + i * 6) * 4 * u * (1 - u);
    const r = round(3 * abs(cos(u * turn * 2)));
    g.globalAlpha = Math.min(1, u * 12, (1 - u) * 12);
    pixel(g, x - r - 1, y - 3, r * 2 + 3, 7, "#8b3c12");
    pixel(g, x - r, y - 4, r * 2 + 1, 8, "#ffae19");
    pixel(g, x - r, y - 3, r * 2 + 1, 5, "#ffed71");
    pixel(g, x - r, y - 2, 1, 3, "#fffde6");
    g.globalAlpha = 1;
    if (u > .84) glint(g, 406, 87, gold, sin(PI * (u - .84) / .16));
  }
}

// The four worlds have a short authored event over the same artwork. Keep
// smaller movements going between those events, even when video can't play.
function farm(g: Brush, t: number) {
  // A flock crosses the valley in a staggered formation.
  for (let i = 0; i < 5; i++) {
    const x = ((t * 29 + 180) % 540) - abs(2 - i) * 13;
    const y = 16 + 7 * sin(x / 53) + (i - 2) * 5;
    const wing = round(3 * sin(13 * t - i));
    g.globalAlpha = Math.min(1, Math.max(0, (367 - x) / 40));
    for (let k = -4; k <= 4; k++) {
      const height = abs(k) / 4;
      pixel(g, x + k, y - height * wing - sin(height * PI), 1, 1, "#332b43");
    }
  }
  g.globalAlpha = 1;
  // A gust bends the golden foreground just in front of the fence.
  for (let i = 0; i < 60; i++) {
    const x = 299 + i * 3.6;
    const y = 131 - i * .35 + (i * 11 % 13);
    const bend = 5 + 6 * sin(t * 2 - x / 42) + 1.5 * sin(i + t * 5);
    for (let k = 0; k < 18; k++) {
      const u = k / 18;
      const head = k > 9;
      pixel(g, x + bend * u ** 2 + (head && k % 2 ? 1 : 0), y - k, head ? 2 : 1, 2,
        head ? (i % 3 ? "#ffdc67" : "#fff3a7") : "#a3651e");
    }
  }
  for (let i = 0; i < 12; i++) {
    const u = (i * .53 + t * .16) % 1;
    g.globalAlpha = sin(u * PI);
    pixel(g, 500 - u * 210, 8 + u * 92 + 11 * sin(i + u * 10), 3, 1 + round(abs(sin(i + t * 6))), "#ffefa1");
  }
}

function city(g: Brush, t: number) {
  // Window lights chase along the painted train on the elevated track.
  for (let i = 0; i < 11; i++) {
    const x = 431 + i * 4.3;
    const pulse = Math.max(0, sin(t * 3 - i * .38)) ** 4;
    halo(g, x, 73 - i * 1.18, 5, gold, pulse * .85);
  }
  for (let i = 0; i < 82; i++) {
    const u = (i * .618 + t * (.38 + i % 4 * .04)) % 1;
    const x = 217 + i * 97 % 294 + 6 * sin(i + 4 * u);
    const y = 102 + i * 13 % 23 + 3 * u;
    g.globalAlpha = sin(u * PI) ** 2 * .88;
    pixel(g, x, y, 2 + i % 9, 1, i % 2 ? "#ffc56b" : "#b4eaff");
  }
  g.globalAlpha = 1;
  // A launch passes in front of the moored yacht, trailing a broken wake.
  const bow = 174 + (t * 42 + 143) % 440;
  const water = 118 + sin(t * 5);
  for (let i = 0; i < 26; i++) {
    g.globalAlpha = (1 - i / 26) * .95;
    pixel(g, bow - 22 - i * 2, water + sin(i + t * 7) * (1 + i * .12), 3, 1, "#e5faff");
  }
  g.globalAlpha = 1;
  pixel(g, bow - 23, water - 4, 24, 2, "#fff6cb");
  pixel(g, bow - 23, water - 2, 20, 2, "#332553");
  pixel(g, bow - 18, water - 7, 10, 3, "#58375f");
  pixel(g, bow - 17, water - 7, 6, 2, "#fba856");
  pixel(g, bow - 20, water - 8, 11, 1, "#fffbea");
  halo(g, bow - 1, water - 4, 7, gold, .8);
  glint(g, 395, 8, gold, .5 + .5 * sin(t * 3));
  glint(g, 343, 13, ice, .45 + .45 * sin(t * 3 + 2));
}

const shopLights = [[268, 74], [295, 77], [409, 85], [444, 85], [472, 87]];
function economy(g: Brush, t: number) {
  // Evening rain, then expanding rings in the reflected light on the cobbles.
  for (const [x, y] of shopLights) {
    const strength = .38 + .17 * sin(t * 3 + x) + .09 * cos(t * 7 + y);
    halo(g, x, y, 20, gold, strength);
    halo(g, x, 114, 13, gold, strength * .7);
  }
  for (let i = 0; i < 66; i++) {
    const u = (t * (.94 + i % 3 * .13) + i * .618) % 1;
    const x = 160 + i * 71 % 350;
    const y = 100 + i * 17 % 24;
    if (u < .74) {
      g.globalAlpha = .2 + (i % 4) * .06;
      const fall = (1 - u / .74) * 130;
      pixel(g, x + fall * .17, y - fall, 1, 3, "#fff0db");
      pixel(g, x + fall * .17 + 1, y - fall - 3, 1, 3, "#fff0db");
    } else {
      const age = (u - .74) / .26;
      g.globalAlpha = (1 - age) * .74;
      pixel(g, x - 6 * age, y, 1 + round(2 * age), 1, "#ffc5a4");
      pixel(g, x + 5 * age, y, 1 + round(2 * age), 1, "#ffe6b5");
    }
  }
}

// A calico on the garden path follows the fireflies with its tail.
const kitten = [
  " #     # ", " #o# #w# ", " #oowww# ", "#ooowwwo#", "#o#wow#o#",
  "#wwwpwww#", " #wwwww# ", " #oowww# ", "#ooowwwo#", "#oowwwwo#",
  "#oowowwo#", "#www#www#", " ####### ",
];
const fur: Record<string, string> = { "#": "#392336", o: "#eb853e", w: "#fff1c9", p: "#c54449" };
function pets(g: Brush, t: number) {
  halo(g, 372, 62, 37, gold, .29 + .1 * sin(t * 2));
  for (let i = 0; i < 22; i++) {
    const phase = i * 7 + t * (.9 + i % 5 * .14);
    const x = 228 + i * 61 % 256 + 12 * cos(phase);
    const y = 75 + i * 37 % 45 + 10 * sin(phase * 1.4);
    const pulse = .5 + .5 * sin(t * 3 + i * 5);
    halo(g, x, y, 8, gold, pulse * .85);
    g.globalAlpha = pulse;
    pixel(g, x, y, 1.5, 1.5, "#fffe9c");
  }
  g.globalAlpha = 1;
  pixel(g, 339, 100, 19, 2, "#28152e99");
  for (let i = 0; i <= 12; i++) {
    const x = 349 - i;
    const y = 98 - (5 + 4 * sin(t * 3)) * (i / 12) ** 2;
    pixel(g, x, y, 3, 4, fur["#"]);
    pixel(g, x, y + 1, 2, 2, i > 9 ? fur.w : fur.o);
  }
  kitten.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const color = fur[row[x]];
      if (color) pixel(g, 347 + x, y + 88 + (y < 7 && sin(t * 2) > .62 ? 1 : 0), 1, 1, color);
    }
  });
}

export function paintLobbyArt(ctx: CanvasRenderingContext2D, key: string, time: number) {
  switch (key) {
    case "farm": farm(ctx, time); break;
    case "city": city(ctx, time); break;
    case "economy": economy(ctx, time); break;
    case "pets": pets(ctx, time); break;
    case "daily": daily(ctx, time); break;
    case "escape": escape(ctx, time); break;
    case "review": review(ctx, time); break;
    case "boards": boards(ctx, time); break;
    case "together": together(ctx, time); break;
    case "shop": shop(ctx, time); break;
  }
}
