import { glowSprite, runCanvasLoop, seeded } from "@/lib/fx-canvas";

// Draw in the coordinate system of the square, with its width normalized to 850.
// These are the dips in the gold strings painted into advent-square.webp.
const WIDTH = 850;
const HEIGHT = WIDTH * 941 / 1672;
const STRANDS = [
  [[399, 88], [423, 102], [454, 84]],
  [[375, 117], [419, 132], [464, 110]],
  [[360, 178], [400, 193], [454, 184], [497, 163]],
  [[320, 201], [375, 227], [450, 257], [494, 258], [535, 233]],
  [[281, 284], [330, 309], [372, 319], [417, 312]],
  [[389, 353], [451, 376], [512, 373], [583, 341]],
  [[249, 359], [307, 387], [350, 391], [396, 370]],
];
const LANTERNS = [[46, 234], [241, 252], [678, 258], [815, 236]];
const WINDOWS = [[78, 217], [101, 218], [125, 221], [166, 307], [177, 91], [664, 178], [762, 234], [788, 232], [735, 310]];
const STARS = [[68, 23], [191, 14], [242, 12], [297, 65], [524, 30], [543, 66], [773, 51]];

function stringLights() {
  const lamps: { x: number; y: number; strand: number }[] = [];
  STRANDS.forEach((points, strand) => {
    for (let i = 1; i < points.length; i++) {
      const [x, y] = points[i - 1];
      const [endX, endY] = points[i];
      const steps = Math.round((endX - x) / 10);
      for (let j = 0; j < steps; j++) {
        const f = j / steps;
        lamps.push({ x: x + f * (endX - x), y: y + f * (endY - y) + 2 * Math.sin(Math.PI * f), strand });
      }
    }
  });
  return lamps;
}

export function animateAdventTown(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("2d");
  const panel = canvas.closest(".advent");
  if (!context || !panel || typeof IntersectionObserver === "undefined" || typeof ResizeObserver === "undefined") return;

  const ctx = context;
  const rand = seeded(2412);
  const gold = glowSprite("255,181,54");
  const ice = glowSprite("184,237,255");
  const lamps = stringLights();
  const colors = [glowSprite("255,61,83"), gold, glowSprite("48,255,194"), glowSprite("70,178,255")];
  const flakes = Array.from({ length: 270 }, (_, i) => ({
    x: rand() * WIDTH, y: rand() * HEIGHT,
    size: i % 11 === 0 ? 3 : (i % 3 === 0 ? 2 : 1),
    phase: rand() * 6.28, speed: 10 + rand() * 16,
  }));

  // Each vertical slice of the aurora has its own moving hem and brightness.
  const slice = document.createElement("canvas");
  slice.width = 3;
  slice.height = 64;
  const strip = slice.getContext("2d");
  if (!strip) return;
  const curtain = strip.createLinearGradient(0, 0, 0, slice.height);
  curtain.addColorStop(0, "#3542ff00");
  curtain.addColorStop(.68, "#26f8dc77");
  curtain.addColorStop(.88, "#54ffa9");
  curtain.addColorStop(1, "#21ffec00");
  strip.fillStyle = curtain;
  strip.fillRect(0, 0, slice.width, slice.height);

  function glow(sprite: HTMLCanvasElement, x: number, y: number, r: number, alpha: number) {
    ctx.globalAlpha = alpha;
    ctx.drawImage(sprite, x - r, y - r, 2 * r, 2 * r);
  }

  function aurora(x0: number, width: number, startY: number, slope: number, t: number) {
    for (let i = 0; i < width; i += 3) {
      const x = x0 + i;
      if ((x >= 634 && x <= 644) || (x >= 686 && x <= 701)) continue; // church spires
      const wave = Math.sin(i / 23 - t * .6);
      const hem = startY + i * slope + wave * 6 + 3 * Math.cos(i / 11 + t);
      const strength = .5 + .5 * Math.sin(x / 14 - 1.4 * t);
      ctx.globalAlpha = (.22 + strength * .35) * Math.sin(Math.PI * i / width);
      const height = 35 + 27 * strength + 7 * Math.sin(x * 2.4);
      ctx.drawImage(slice, x, hem - height, 3.2, height);
    }
  }

  function sky(t: number) {
    aurora(207, 176, 76, -.29, t);
    aurora(474, 140, 37, -.32, t);
    aurora(576, 270, 83, -.23, t);
    for (const [x, y] of STARS) {
      const pulse = (.5 + .5 * Math.sin(t * 2.4 + x)) ** 4;
      glow(ice, x, y, 11, pulse * .75);
      ctx.fillStyle = "#fff";
      ctx.fillRect(x - 4, y, 9, 1);
      ctx.fillRect(x, y - 5, 1, 11);
    }
    const progress = (t + 9) % 12;
    if (progress < 1.4) {
      const x = 570 - progress * 173, y = 1 + progress * 35;
      ctx.fillStyle = "#ecfcff";
      for (let i = 0; i < 16; i++) {
        ctx.globalAlpha = (1 - i / 16) * Math.sin(Math.PI * progress / 1.4);
        ctx.fillRect(x + i * 3, y - i * .61, 3, 1.6);
      }
      glow(ice, x, y, 9, .88 * Math.sin(Math.PI * progress / 1.4));
    }
  }

  // Follow the moonlit gap over the fir. Sample the same path for the sled,
  // the team and the fading trail so they bank together on the climb.
  const altitude = (x: number) => 17 + 25 * ((x - 425) / 425) ** 2 + 3 * Math.sin(x / 77);
  function sleigh(t: number) {
    const x = t % 21 * 78 - 125;
    if (x > WIDTH + 85) return;
    for (let i = 0; i < 32; i++) {
      const age = (t + i * .618) % 1;
      const px = x - age * 74;
      const py = altitude(px) + 7 + (i % 7 - 3) * age * 2;
      ctx.globalAlpha = 1 - age;
      ctx.fillStyle = i % 2 ? "#fff6b8" : "#ffbc40";
      ctx.fillRect(px, py, 1 + i % 2, 1 + i % 2);
    }
    const ink = "#150f32";
    const brass = "#ffca62";
    // Each animal stretches and folds its legs on a separate beat.
    const y = altitude(x);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = brass;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + 21, y + 3);
    for (let i = 0; i < 2; i++) {
      const dx = x + 36 + i * 27;
      const beat = t * 9 - i * 1.8;
      const dy = altitude(dx) - 2 * Math.sin(beat);
      ctx.quadraticCurveTo(dx - 6, dy + 6, dx + 11, dy);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(dx + 11, dy);
      ctx.fillStyle = ink;
      ctx.fillRect(dx, dy - 1, 12, 5);
      ctx.fillRect(dx - 2, dy - 2, 3, 3);
      ctx.fillRect(dx + 9, dy - 5, 4, 6);
      ctx.fillRect(dx + 11, dy - 6, 6, 4);
      ctx.fillRect(dx + 8, dy - 8, 5, 2);
      ctx.fillRect(dx + 7, dy - 11, 1.5, 5);
      ctx.fillRect(dx + 10, dy - 10, 1.5, 3);
      for (let leg = 0; leg < 4; leg++) {
        const reach = (leg < 2 ? -1 : 1) * (3 + 3 * Math.cos(beat + leg % 2));
        for (let k = 0; k < 5; k++) {
          ctx.fillRect(dx + (leg < 2 ? 2 : 9) + reach * k / 4, dy + 3 + k - Math.abs(reach) / 3, 2, 1.5);
        }
      }
      ctx.fillStyle = brass;
      ctx.fillRect(dx + 9, dy - 2, 4, 1.5);
      ctx.fillRect(dx + 16, dy - 5, 2, 2);
    }
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.atan2(altitude(x + 25) - y, 25));
    ctx.fillStyle = ink;
    ctx.fillRect(1, -6, 9, 10);
    ctx.fillRect(11, -9, 7, 11);
    ctx.fillRect(-2, -2, 24, 6);
    ctx.fillRect(1, 4, 18, 3);
    ctx.fillStyle = "#db2041";
    ctx.fillRect(1, 0, 19, 4);
    ctx.fillRect(12, -8, 5, 5);
    ctx.fillStyle = brass;
    ctx.fillRect(4, -6, 2, 6);
    ctx.fillRect(-1, -2, 23, 1.5);
    ctx.fillRect(-2, 7, 24, 1.5);
    ctx.fillRect(21, 5, 3, 2);
    ctx.fillRect(22, -4, 2, 3);
    ctx.fillStyle = "#fff6dd";
    ctx.fillRect(11, -5, 7, 2);
    ctx.restore();
    glow(gold, x + 80, altitude(x + 80) - 4, 7, .85);
  }

  const chimneys = [[37, 72], [816, 102]];
  const falls = [74, 81, 91, 120, 128, 134];
  function town(t: number) {
    for (const [x, y] of LANTERNS) {
      const flicker = .48 + .11 * Math.sin(4 * t + x) + .05 * Math.sin(13 * t + x);
      glow(gold, x, y, 39, flicker);
      glow(gold, x, y + 129, 31, flicker * .36);
    }
    for (const [x, y] of WINDOWS) glow(gold, x, y, 24, .24 + .18 * Math.sin(x + t * 1.8));

    // The smoke disperses downwind. Water accelerates between the two basins.
    for (const [x, y] of chimneys) {
      for (let i = 0; i < 9; i++) {
        const p = (t * .22 + i / 9) % 1;
        glow(ice, x + p * (22 + 8 * Math.sin(t - 5 * p)), y - p * 59, 7 + 16 * p, .23 * (1 - p));
      }
    }
    ctx.fillStyle = "#eaffff";
    for (const x of falls) {
      for (let i = 0; i < 3; i++) {
        const fall = (t * 1.7 + x * .37 + i / 3) % 1;
        ctx.globalAlpha = .8 * (1 - fall * .45);
        ctx.fillRect(x, 318 + 34 * fall ** 2, 1.5, 1 + 4 * fall);
        ctx.fillRect(x + 3 * fall, 356 - Math.sin(Math.PI * fall) * 4, 1.5, 1.5);
      }
    }
  }

  function tree(t: number, lights: boolean) {
    lamps.forEach(({ x, y, strand }, i) => {
      const wave = (.5 + .5 * Math.sin(t * (lights ? 5 : 1.9) - x / 33 + strand * 1.5)) ** 3;
      const color = colors[(i + strand) % colors.length];
      glow(lights || i % 3 === 0 ? color : gold, x, y, (lights ? 15 : 9) + wave * 7, .33 + .6 * wave);
      ctx.fillStyle = "#fff8d2";
      ctx.globalAlpha = .7 + .3 * wave;
      ctx.fillRect(x - 1, y - 1, 2, 2);
    });
  }

  let previous = 0, snowfall = 0, gust = 0;
  return runCanvasLoop({
    canvas, host: canvas, pixelScale: .8, rootMargin: "0px",
    resize({ w, h, dpr }) {
      // Match object-fit: cover, including the horizontal crop on phones.
      const scale = Math.max(w / WIDTH, h / HEIGHT) * dpr;
      ctx.setTransform(scale, 0, 0, scale, (w * dpr - WIDTH * scale) / 2, (h * dpr - HEIGHT * scale) / 2);
    },
    draw(dt, t, still) {
      const elapsed = t - previous;
      if (dt && elapsed < 1 / 30) return;
      previous = t;
      ctx.clearRect(-2, -2, WIDTH + 4, HEIGHT + 4);
      sky(t);
      if (!still) sleigh(t);
      town(t);
      tree(t, !still && panel.classList.contains("is-lights"));
      if (still) return;

      // Integrate speed so changing the weather never teleports existing flakes.
      gust += (Number(panel.classList.contains("is-blizzard")) - gust) * Math.min(1, elapsed * 3);
      snowfall += elapsed * (1 + 2 * gust);
      ctx.fillStyle = "#fff";
      for (let i = 0; i < flakes.length; i++) {
        if (i >= 150 && gust < .01) break;
        const { x, y, phase, speed, size } = flakes[i];
        const drift = Math.sin(t * .9 + phase) * size * 5 + snowfall * (4 + size * 2);
        ctx.globalAlpha = (.36 + .16 * size) * (i < 150 ? 1 : gust);
        ctx.fillRect((x + WIDTH + drift) % WIDTH, (y + snowfall * speed * size) % HEIGHT, size, size);
      }
    },
  });
}
