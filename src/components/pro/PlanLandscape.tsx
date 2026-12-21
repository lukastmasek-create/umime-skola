"use client";

import { useEffect, useRef } from "react";
import type { CheckoutPlan } from "@/lib/pro-checkout";

type World = Exclude<CheckoutPlan, "custom">;
const palettes = {
  individual: {
    sky: ["#362484", "#9864ea", "#ffd2bd"], moon: "#fff2cf", light: "#ffb8ed",
    stars: [[14, 14], [56, 22], [125, 12], [34, 6], [70, 10], [141, 27]],
    hills: ["#8950a4", "#543589", "#382766"], pine: "#1d1b4c", leaf: "#8961cf",
    water: "#171337", roof: "#6241b6", wall: "#9570bd", shadow: "#453577",
  },
  family: {
    sky: ["#14529b", "#32bdda", "#ffefb5"], moon: "#fff9c1", light: "#95ffe0",
    stars: [[21, 21], [66, 12], [136, 25], [35, 8], [91, 19], [115, 6]],
    hills: ["#448c99", "#256c83", "#155061"], pine: "#072d41", leaf: "#38bb92",
    water: "#081f31", roof: "#bc4933", wall: "#da8853", shadow: "#803e3d",
  },
  school: {
    sky: ["#532987", "#ee8193", "#ffe892"], moon: "#fff5ac", light: "#ffdc74",
    stars: [[16, 16], [65, 24], [125, 10], [49, 7], [96, 13], [137, 24]],
    hills: ["#c16369", "#904969", "#613967"], pine: "#331e42", leaf: "#ee8651",
    water: "#21152b", roof: "#2b4384", wall: "#f7b467", shadow: "#a95447",
  },
};

// One low-resolution painting per card. All coordinates are in art pixels.
// Keep the middle of the lake dark for live, resizable HTML labels.
function paint(ctx: CanvasRenderingContext2D, sky: CanvasRenderingContext2D, tier: World) {
  const p = palettes[tier];
  let seed = tier === "individual" ? 9 : tier === "family" ? 31 : 71;
  function roll(n: number) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return Math.floor((seed / 4294967296) * n);
  }
  function block(x: number, y: number, w: number, h: number, color: string) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  function disk(x: number, y: number, radius: number, color: string) {
    for (let i = -radius; i <= radius; i++) {
      const dx = Math.round(Math.sqrt(radius * radius - i * i));
      block(x - dx, y + i, 2 * dx + 1, 1, color);
    }
  }
  const ink = "#10142f";
  const gold = "#ffc458";
  const dusk = ctx.createLinearGradient(0, 0, 0, 51);
  p.sky.forEach((color, i) => dusk.addColorStop(i / 2, color));
  ctx.fillStyle = dusk;
  ctx.fillRect(0, 0, 160, 76);
  for (let i = 0; i < 95; i++) {
    const x = roll(160), y = roll(42);
    block(x, y, 1, 1, i % 2 ? "#ffffffb0" : "#ffffff54");
  }
  const moonX = tier === "family" ? 112 : 39;
  const glow = ctx.createRadialGradient(moonX, 24, 8, moonX, 24, 32);
  glow.addColorStop(0, p.moon + "80");
  glow.addColorStop(.42, p.light + "36");
  glow.addColorStop(1, p.light + "00");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 160, 56);
  for (const r of [16, 13]) disk(moonX, 24, r, "#ffebad18");
  disk(moonX, 24, 10, p.moon);
  if (tier === "individual") disk(moonX + 4, 20, 9, "#563699");
  for (let i = 0; i < 14; i++) {
    const x = roll(180) - 16, y = 16 + roll(27);
    for (let j = 0; j < 5; j++) block(x + roll(16), y - roll(4), 6 + roll(15), 2, "#fff0de32");
    block(x - 3, y, 23 + roll(12), 1, "#fff0de77");
  }

  function fir(x: number, base: number, h: number, color: string, edge: string) {
    block(x - 1, base - h, 2, h, color);
    for (let j = 2; j < h - 2; j++) {
      const w = Math.ceil(j * .17 + (j % 6) * .52);
      block(x - w, base - h + j, 2 * w + 1, 1, color);
      if (j % 6 < 4) block(x < 80 ? x + w - 1 : x - w, base - h + j, 1 + roll(3), 1, edge);
    }
  }
  p.hills.forEach((color, layer) => {
    let noise = 0;
    for (let x = 0; x < 160; x++) {
      noise = Math.max(-3, Math.min(3, noise + roll(3) - 1));
      const y = Math.round(41 + 10 * layer + 6 * Math.sin(x / 8 + layer * 3)
        + 4 * Math.sin(x / 4.7 + layer) + noise);
      block(x, y, 1, 75 - y, color);
      if (!layer && y < 39) block(x, y, 1, 1 + roll(40 - y), "#ffdeea8c");
      if (layer === 2 && roll(4) === 0) fir(x, y + 4, 7 + roll(11), color, color);
    }
  });

  // Keep the stars behind the rooflines, with a separate exposure for the village.
  sky.drawImage(ctx.canvas, 0, 0);
  ctx.clearRect(0, 0, 160, 232);

  function windowAt(x: number, y: number) {
    block(x - 1, y - 1, 6, 8, ink);
    block(x, y, 4, 6, gold);
    block(x, y, 4, 3, "#fff6af");
    block(x + 2, y, 1, 6, p.shadow);
    block(x, y + 2, 4, 1, p.shadow);
    block(x - 1, y + 6, 6, 1, p.light);
    disk(x + 2, y + 3, 7, "#ff95351a");
    disk(x + 2, y + 3, 4, "#ffcf5933");
  }
  function house(x: number, base: number, radius: number, h: number, peak: number) {
    const y = base - h;
    block(x - radius - 1, y, radius * 2 + 3, h + 1, ink);
    block(x - radius, y, radius * 2 + 1, h, p.wall);
    block(x + 2, y, radius - 1, h, p.shadow);
    for (let i = 0; i < h; i += 3) block(x - radius, y + i, radius * 2, 1, "#361f4d45");
    for (let i = 0; i <= peak; i++) {
      const w = Math.floor((radius + 3) * i / peak);
      block(x - w - 1, y - peak + i, 2 * w + 3, 2, ink);
      block(x - w, y - peak + i, 2 * w + 1, 1, p.roof);
      block(x - w, y - peak + i, 1 + roll(2), 1, p.light);
      block(x + 1, y - peak + i, w, 1, "#14123d75");
      if (w > 4 && i % 3 === 0) block(x - roll(w), y - peak + i, 3, 1, "#ffffff50");
    }
    block(x - radius - 2, y + 1, radius * 2 + 5, 2, ink);
    for (let row = y + 5; row + 6 < base; row += 11) {
      for (let col = x - radius + 2; col + 4 < x + radius; col += 8) windowAt(col, row);
    }
  }
  function flag(x: number, y: number) {
    block(x, y - 9, 1, 10, ink);
    for (let j = 0; j < 5; j++) block(x + 1, y - 9 + j, 9 - j, 1, j < 2 ? "#ffaf73" : "#f33e54");
    block(x, y - 10, 1, 1, gold);
  }
  if (tier === "individual") {
    house(71, 69, 13, 14, 11);
    house(87, 67, 13, 26, 10);
    // Copper dome and angled telescope.
    disk(87, 39, 14, ink);
    disk(87, 39, 13, "#665ac0");
    disk(84, 37, 10, "#9d8fea");
    disk(81, 34, 5, "#cec4ff");
    for (let j = 0; j < 22; j++) {
      const y = 35 - Math.floor(j * .64);
      block(90 + j, y, 2, 7, ink);
      block(90 + j, y + 1, 1, 2, gold);
      if (j % 8 === 3 || j > 18) block(90 + j, y - 1, 1, 9, "#383263");
    }
    block(111, 21, 2, 6, "#b1faff");
    block(71, 39, 33, 5, ink);
    block(71, 40, 33, 1, gold);
    block(74, 44, 27, 3, p.shadow);
  } else if (tier === "family") {
    for (let j = 0; j < 6; j++) disk(62 - j * 2, 29 - j * 3, 1 + j, "#e5faff45");
    block(59, 29, 6, 22, "#754044");
    block(58, 28, 8, 3, ink);
    house(69, 69, 18, 19, 17);
    house(94, 70, 13, 15, 13);
    house(80, 68, 11, 24, 21);
    disk(80, 37, 4, ink);
    disk(80, 37, 3, gold);
    windowAt(78, 35);
    block(76, 57, 8, 12, ink);
    block(78, 58, 4, 10, gold);
    for (const x of [49, 111]) fir(x, 71, 27, p.pine, p.leaf);
  } else {
    house(80, 70, 27, 19, 9);
    for (const x of [55, 105]) {
      house(x, 68, 7, 25, 16);
      flag(x, 27);
    }
    house(80, 69, 10, 35, 18);
    flag(80, 16);
    disk(80, 43, 7, ink);
    disk(80, 43, 6, gold);
    disk(80, 43, 5, "#fff4bc");
    block(80, 39, 1, 5, ink);
    block(80, 43, 4, 1, ink);
    disk(80, 63, 5, ink);
    block(75, 63, 11, 7, ink);
    block(77, 62, 7, 7, gold);
  }
  for (let x = 0; x < 160; x++) {
    const y = 68 + roll(3) - Math.floor(Math.abs(80 - x) / 18);
    block(x, y, 1, 76 - y, p.pine);
    block(x, y, 1, 1 + roll(2), p.leaf);
  }
  block(0, 75, 160, 157, p.water);
  for (let i = 0; i < 570; i++) {
    const y = roll(157);
    block(roll(160), 75 + y, 1 + roll(11), 1, p.leaf + (y < 8 ? "75" : "15"));
    if (i < 38) block(67 + roll(22), 75 + roll(7), 1 + roll(9), 1, "#ffd9749e");
  }
  // Broken bands of moonlight, aligned with the moon in each landscape.
  [18, 8, 14, 5, 10, 4, 2].forEach((w, i) => {
    block(moonX - w / 2 + (i % 2 ? 2 : -1), 75 + i, w, 1, p.moon + (i % 2 ? "52" : "ab"));
  });
  for (const side of [-1, 1]) {
    const edge = (d: number) => side < 0 ? d : 159 - d;
    for (const d of [33, 24, 18, 10, 0]) fir(edge(d), 79 + roll(5), 65 - d + roll(11), p.pine, p.leaf);
    for (let y = 77; y < 232; y++) {
      const w = Math.max(3, 28 - (y - 77)) + roll(5) + Math.max(0, (y - 217) * 2);
      block(side < 0 ? 0 : 160 - w, y, w, 1, p.pine);
      block(edge(w), y, 2, 1, p.leaf + "88");
    }
    for (let i = 0; i < 42; i++) {
      const y = 70 + roll(162), x = edge(roll(y < 84 || y > 218 ? 29 : 8));
      disk(x, y, 2 + roll(3), p.leaf + "50");
      block(x, y, 1, 1, p.light);
    }
  }
}

export function PlanLandscape({ tier }: { tier: World }) {
  const sky = useRef<HTMLCanvasElement>(null);
  const night = useRef<HTMLCanvasElement>(null);
  const village = useRef<HTMLCanvasElement>(null);
  const lake = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    // Split at the shoreline so a long translated label stretches only the lake.
    const painting = document.createElement("canvas");
    painting.width = 160;
    painting.height = 232;
    const ctx = painting.getContext("2d");
    const horizon = sky.current?.getContext("2d");
    const shade = night.current?.getContext("2d");
    const light = village.current?.getContext("2d");
    if (!ctx || !horizon || !shade || !light) return;
    paint(ctx, horizon, tier);
    // Tint only opaque pixels. The sky can brighten first without shining
    // through the buildings, even partway through a reversed transition.
    shade.clearRect(0, 0, 160, 82);
    shade.drawImage(painting, 0, 0);
    shade.save();
    shade.globalCompositeOperation = "source-atop";
    const ink = shade.createRadialGradient(80, 46, 12, 80, 46, 59);
    ink.addColorStop(0, "#060e29b5");
    ink.addColorStop(1, "#04091bef");
    shade.fillStyle = ink;
    shade.fillRect(0, 0, 160, 82);
    shade.restore();
    light.clearRect(0, 0, 160, 82);
    light.drawImage(painting, 0, 0);
    lake.current?.getContext("2d")?.drawImage(painting, 0, -82);
  }, [tier]);
  return <div className="ps-world" aria-hidden="true">
    <div className="ps-scene">
      <canvas ref={sky} className="ps-dusk" width="160" height="82" />
      <svg className="ps-stars" viewBox="0 0 160 82" preserveAspectRatio="none" shapeRendering="crispEdges">
        {palettes[tier].stars.map(([x, y], i) => (
          <path key={x} transform={`translate(${x} ${y})`}
            d={i % 2 ? "M0 -2h1v2h2v1h-2v2H0V1h-2V0h2Z" : "M0 -4h1v3h1v1h2v1H2v1H1v3H0V2h-1V1h-2V0h2v-1h1Z"} />
        ))}
        <path className="ps-meteor" d="M0 0h3v1H0zm3 -1h3v1H3zm3 -1h3v1H6zm3 -1h3v1H9zm3 -1h3v1h-3z" />
      </svg>
      <svg className="ps-clouds" viewBox="0 0 160 82" preserveAspectRatio="none" shapeRendering="crispEdges">
        {[[-15,28], [53,14], [120,32]].map(([x,y]) => <g key={x} transform={`translate(${x} ${y})`}>
          <path fill="#fff5df" d="M0 9h6V6h5V3h4V0h9v2h4v4h6v2h5v2h5v2H0Z" />
          <path fill="#d5c9ff" d="M3 11h10V9h5V6h8v2h5v2h9v2H3Zm8 3h16v1H11Z" />
        </g>)}
      </svg>
      <canvas ref={night} width="160" height="82" />
      <canvas ref={village} className="ps-village" width="160" height="82" />
    </div>
    <canvas ref={lake} className="ps-water" width="160" height="150" />
  </div>;
}
