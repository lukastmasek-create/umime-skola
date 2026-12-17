import { glowSprite, seeded } from "@/lib/fx-canvas";

export type Scene = "heaven" | "earth" | "rail" | "depths";

// Design pixels in umime-art/scripts/home_descent.py, before clipping the railway.
const heights = { heaven: [400, 550], earth: [370, 500], rail: [105, 144], depths: [500, 800] };
const tau = Math.PI * 2;
const { sin, cos, round, floor } = Math;

export function createPainter(g: CanvasRenderingContext2D, scene: Scene, portrait: boolean) {
  const w = portrait ? 384 : 840;
  const h = heights[scene][Number(portrait)];
  const crop = scene === "depths" ? heights.rail[Number(portrait)] : 0;
  const rand = seeded(937 + h);
  const motes = Array.from({ length: portrait ? 65 : 112 }, () => ({
    x: rand() * w, y: rand(), speed: rand() * .6 + .4, phase: rand() * tau,
  }));
  const sun = glowSprite("255,205,88");
  const frost = glowSprite("165,241,255");
  const flame = glowSprite("255,78,10");
  const pollen = glowSprite("190,255,109");

  function box(x: number, y: number, width: number, height: number, color: string) {
    g.fillStyle = color;
    g.fillRect(round(x), round(y), width, height);
  }
  function glow(image: HTMLCanvasElement, x: number, y: number, r: number, opacity: number) {
    g.globalAlpha = opacity;
    g.drawImage(image, round(x - r), round(y - r), r * 2, r * 2);
    g.globalAlpha = 1;
  }
  function star(x: number, y: number, r: number, color: string) {
    box(x - r, y, 2 * r + 1, 1, color);
    box(x, y - r - 1, 1, 2 * r + 3, color);
  }
  function flock(t: number, y: number, bats: boolean) {
    const lead = (t * (bats ? 45 : 24) + w * .28) % (w + 130);
    for (let i = 0; i < 9; i++) {
      const x = lead - i * 11;
      const v = y + sin(t * 1.5 + i) * (bats ? 9 : 3) + (i % 2 ? -1 : 1) * i * 2;
      const wing = round(sin(t * (bats ? 14 : 8) + i) * 2);
      const ink = bats ? "#100b25" : "#1c3869";
      box(x - 1, v, 3, 2, ink);
      for (const side of [-1, 1]) {
        box(x + side * 2 - 1, v + round(wing / 2), 3, 1, ink);
        box(x + side * 4 - 1, v + wing, 3, bats ? 2 : 1, ink);
      }
    }
  }

  function heaven(t: number) {
    for (const m of motes) {
      const peak = sin(t * m.speed * 3 + m.phase);
      const y = m.y * h * .84 - 6 * sin(m.phase + t * .6);
      if (peak > .7) {
        glow(frost, m.x, y, 12, (peak - .7) * 2);
        star(m.x, y, peak > .95 ? 2 : 1, "#fffcdc");
      }
    }
    // A meteor fragments before it reaches the palace roofs.
    for (let i = 0; i < 3; i++) {
      const age = (t + i * 4.7) % 14;
      if (age > 1.5) continue;
      const x = (.86 - .28 * i) * w - 112 * age;
      const y = 52 * age;
      for (let k = 0; k < 18; k++) {
        g.globalAlpha = (1 - k / 18) * sin(age * Math.PI / 1.5);
        box(x + k * 3, y - k * 1.4, 4, 2, "#f1ffff");
      }
      glow(sun, x, y, 16, .64 * sin(age * Math.PI / 1.5));
    }
    for (const left of [true, false]) {
      const cx = left ? floor(.12 * w) : w - floor(.12 * w);
      const y = floor(h * (left ? .49 : .43));
      const radius = portrait ? 51 : 68;
      glow(sun, cx, y - 99, 29, .6 + .2 * sin(t * 2));
      star(cx + 10 * cos(t * 1.7), y - 99 + 3 * sin(t * 1.7), 2, "#fff");
      for (const side of [-1, 1]) {
        const x = cx + side * floor(radius / 2);
        for (let k = 0; k < 21; k++) {
          const phase = (t * (.52 + k % 5 * .05) + k * .37) % 1;
          const fall = phase * phase;
          g.globalAlpha = 1 - fall;
          box(x + (k * 7) % 11 - 5 + fall * sin(k + t) * 5, y + fall * (radius + 49),
            k % 3 === 0 ? 2 : 1, 2 + floor(fall * 13), k % 2 ? "#fff" : "#8cefff");
        }
        g.globalAlpha = 1;
        glow(frost, x, y + radius, 27, .7 + .13 * sin(t * 4 + side));
      }
    }
    flock(t, h * .55, false);
    // Detached sunlit wisps drift along the cloud shelf.
    for (let i = 0; i < 14; i++) {
      const x = (i * 163 + t * (4 + i % 4)) % (w + 100) - 70;
      const y = h * (.71 + .048 * (i % 5)) + 3 * sin(i + t * .5);
      box(x, y, 34, 2, "#fffff2b3");
      box(x + 11, y - 2, 15, 2, "#fffff296");
      box(x + 37, y, 8, 1, "#fff");
    }
  }

  function earth(t: number) {
    const cable = (x: number) => 12 + sin(Math.PI * x / w) * (portrait ? 29 : 26);
    for (let x = 0; x < w; x += 2) box(x, cable(x), 2, 1, "#233357");
    for (let i = 0; i < 3; i++) {
      const x = ((i / 3 + .08 + t * 19 / w) % 1) * (w + 28) - 14;
      const y = cable(x);
      const u = x + sin(t * 2 + i);
      box(x - 3, y - 1, 7, 3, "#142345");
      box(x, y, 2, 8, "#233357");
      box(u - 9, y + 7, 19, 14, "#1a2449");
      box(u - 8, y + 8, 17, 12, i % 2 ? "#e78a26" : "#d23e45");
      box(u - 8, y + 8, 17, 1, "#ffe9ad");
      for (let j = -1; j <= 1; j++) {
        box(u + j * 5 - 2, y + 10, 4, 6, "#234d77");
        box(u + j * 5 - 2, y + 10, 3, 4, "#ceffff");
      }
      box(u - 6, y + 18, 13, 1, "#fff191");
    }
    flock(t + 7, h * .15, false);
    for (const left of [true, false]) {
      const x = left ? floor(w * .072) : w - floor(w * .072);
      const y = portrait ? (left ? 104 : 118) : floor(h * (left ? .405 : .485));
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI / 2 + t * (left ? .68 : .55);
        for (let k = 2; k <= 25; k++) {
          const u = x + cos(a) * k, v = y + sin(a) * k;
          box(u, v, 2, 2, "#722d35");
          if (k < 8) continue;
          for (let j = 1; j <= 5; j++) {
            box(u - sin(a) * j, v + cos(a) * j, 2, 2, k % 6 === 1 ? "#c57942" : "#fff3c9");
          }
        }
      }
      box(x - 2, y - 2, 5, 5, "#4a2441");
      box(x - 1, y - 1, 3, 3, "#ffcb48");
    }
    for (const m of motes) {
      const pulse = (1 + sin(t * m.speed * 4 + m.phase)) / 2;
      if (m.y < .33) {
        const u = (m.x + t * 9 * m.speed) % w;
        const v = h * (.514 + m.y * .24);
        if (u > w * .19 && u < w * .81) box(u, v, round(pulse * 12), 1, "#deffff");
      } else if (m.y < .62) {
        const u = ((m.x + 14 * t * m.speed) % (w + 28)) - 14;
        const v = h * ((m.phase + t * .056 * m.speed) % 1) + sin(t + m.phase) * 6;
        box(u, v, 4, 2, m.speed > .7 ? "#ffaf48" : "#b7e267");
        box(u + 3, v + round(pulse * 4) - 2, 2, 2, "#fdde73");
      } else {
        const u = m.x + 8 * sin(t * .81 + m.phase);
        const v = m.y * h + 8 * cos(t * m.speed + m.phase);
        glow(pollen, u, v, 14, pulse * .85);
        if (pulse > .35) box(u, v, 2, 2, "#fff994");
      }
    }
  }

  function rail(t: number) {
    const y = h - 40;
    flock(t, y - 28, true);
    // Three loaded trucks and a little steam engine share one wheel phase.
    const lead = (w * .68 + t * 47) % (w + 230) - 25;
    for (let i = 3; i >= 0; i--) {
      const x = lead - i * 36;
      const top = y - 16 + round(.55 * sin(11 * t + i));
      box(x - 19, y - 6, 37, 2, "#c9aec9");
      box(x - 14, top, 29, 11, "#180e26");
      box(x - 12, top + 2, 25, 7, "#b44837");
      for (let k = -10; k < 13; k += 5) box(x + k, top + 3, 2, 5, "#723239");
      if (i) {
        for (let k = -2; k <= 2; k++) {
          const v = top - 4 - ((i + k * k) * 7) % 6;
          box(x + k * 5 - 2, v, 5, top - v, i % 2 ? "#9968ff" : "#ff941f");
          box(x + k * 5 - 1, v, 2, 3, "#fff3e1");
        }
        glow(i % 2 ? frost : sun, x, top - 3, 21, .5);
      } else {
        box(x - 13, top - 11, 14, 14, "#73283f");
        box(x - 15, top - 13, 18, 3, "#ffb140");
        box(x - 10, top - 9, 8, 8, "#ffefaf");
        box(x - 7, top - 9, 1, 8, "#66253c");
        box(x + 7, top - 9, 5, 10, "#170e29");
        box(x + 6, top - 10, 7, 3, "#ce6d47");
        box(x + 14, top + 1, 3, 4, "#fff7b2");
        glow(sun, x + 17, top + 3, 26, .95);
        for (let k = 0; k < 9; k++) {
          const age = (t + k / 9) % 1;
          const size = 3 + floor(age * 8);
          g.globalAlpha = .65 * (1 - age);
          box(x + 7 - age * 39, top - 12 - age * 24 + sin(k), size, size, "#cdbfea");
        }
        g.globalAlpha = 1;
      }
      box(x - 14, top, 29, 2, "#ffcc7b");
      for (const u of [x - 9, x + 9]) {
        box(u - 3, y - 7, 7, 7, "#120e23");
        box(u - 2, y - 6, 5, 5, "#845676");
        box(u + 2 * cos(13 * t), y - 4 + 2 * sin(13 * t), 2, 2, "#ffe4a8");
      }
    }
  }

  // The head leads a travelling wave. A segment disappears under the
  // surface at each trough, leaving a bright wake along the obsidian rim.
  function serpent(t: number) {
    const x = ((w * .57 + t * 38) % (w + 240)) - 42;
    const surface = h * .948;
    const ink = "#180f26";
    const wave = (i: number) => sin(t * 2.4 - i * .38);
    for (let i = 30; i > 0; i--) {
      const u = x - i * 5;
      const r = 8 - floor(i / 5);
      const y = surface - 4 - wave(i) * 9;
      box(u, surface, 6, 1, i % 2 ? "#ea4a2d" : "#ff9d22");
      const size = Math.min(r * 2, floor(surface - y + r));
      if (size <= 0) continue;
      if (i % 2 === 0) {
        box(u, y - r - 4, 4, 5, "#ff6028");
        box(u, y - r - 6, 2, 4, "#ffe15e");
      }
      box(u, y - r, 7, size, ink);
      box(u, y - r, 6, 2, "#c83c43");
      if (size > 6) box(u + 1, y - r + 3, 4, 3, "#77204a");
    }
    const y = surface - 14 - 5 * wave(0);
    for (let i = 0; i < 10; i++) {
      box(x - i - 4, y - 6 - i, 5, 5, "#bc3841");
      box(x - i - 4, y - 7 - i, 3, 2, "#ffd460");
    }
    box(x - 7, y - 7, 21, 17, ink);
    box(x - 4, y - 9, 15, 3, "#94213d");
    box(x + 10, y - 2, 13, 9, ink);
    box(x + 8, y + 6, 13, 2, "#ff7d32");
    box(x + 12, y + 4, 2, 3, "#fff5b1");
    box(x + 19, y + 4, 2, 3, "#fff5b1");
    box(x + 18, y - 1, 3, 2, "#ff7125");
    if (t % 4.7 < 4.54) {
      glow(sun, x + 7, y - 3, 12, .76);
      box(x + 4, y - 5, 6, 4, "#ffe84f");
      box(x + 7, y - 5, 1, 4, ink);
    }
    for (let i = 0; i < 18; i++) {
      const a = (t * 1.6 + i * .31) % 1;
      const v = y + 6 - a * (10 + i % 7) + 2 * sin(i + t * 6);
      if (sin(t * 2) > a - .3) {
        box(x + 23 + a * 36, v, 3, 2, i % 2 ? "#ff8b16" : "#fff762");
        if (i % 4 === 0) glow(flame, x + 23 + a * 36, v, 12, 1 - a);
      }
    }
  }

  function depths(t: number) {
    serpent(t);
    for (const left of [true, false]) {
      const edge = left ? 0 : w - 1, sign = left ? 1 : -1;
      const lamp = edge + sign * floor(w * (portrait ? .027 : .082));
      const flicker = .68 + .18 * sin(7 * t + sign) + .1 * cos(12 * t);
      glow(sun, lamp, floor(.29 * h) + 10, 44, flicker);
      const x = edge + sign * floor(w * (portrait ? .024 : .05));
      for (let i = 0; i < 38; i++) {
        const a = (i * .71 + t * (.53 + i % 4 * .11)) % 1;
        const y = h * (.595 + .245 * a * a);
        box(x + i % 11 - 5, y, 2, 2 + floor(a * 11), i % 2 ? "#ff5730" : "#ffec73");
      }
      glow(flame, x, .84 * h, 75, flicker);
      for (let i = 0; i < 22; i++) {
        const a = (t * .9 + i * .23) % 1;
        const u = x + a * ((i * 13) % 70 - 35);
        const y = h * .846 - 4 * a * (1 - a) * (8 + i * 1.4);
        box(u, y, 2, 3, i % 2 ? "#ff9221" : "#fff49e");
      }
      for (const level of [.42, .58, .82]) {
        const u = edge + sign * floor(w * (portrait ? .036 : .069));
        const v = floor(h * level) - 24;
        const light = (1 + sin(2 * t + level * 14 + sign)) / 2;
        glow(level < .5 ? frost : flame, u, v, 41, light * .85);
        if (light > .81) star(u, v, 2, "#fffbd7");
      }
    }
    for (const m of motes) {
      const a = (m.y + t * .14 * m.speed) % 1;
      const x = m.x + 14 * sin(m.phase + a * 8);
      const y = h * (.91 - a * .58);
      if (m.speed > .7) glow(flame, x, y, 13, (1 - a) * .85);
      g.globalAlpha = 1 - a;
      box(x, y, 2, m.speed > .8 ? 4 : 2, a < .25 ? "#fff179" : "#ff882e");
      g.globalAlpha = 1;
    }
  }

  const draw = { heaven, earth, rail, depths }[scene];
  return (t: number) => {
    const sx = g.canvas.width / w;
    const sy = g.canvas.height / (h - crop);
    g.setTransform(sx, 0, 0, sy, 0, -crop * sy);
    g.clearRect(0, crop, w, h - crop);
    draw(t);
  };
}
