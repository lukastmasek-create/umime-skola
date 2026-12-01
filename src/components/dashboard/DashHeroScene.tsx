import { useEffect, useRef, type ReactNode } from "react";
import "./dash-hero.css";

// Dekorativní pixelová noční krajina pro uvítací banner nástěnky (16bitový styl).
// Statická geometrie se sestaví jednou při načtení modulu.
// Levá polovina je klidná a tmavá kvůli nadpisu, který
// pokládá jiná komponenta; detaily (hrad, vodopád, oheň, robot, kočka) jsou vpravo.

const W = 320;
const H = 96;
const GROUND = 86;

const PAL: Record<string, string> = {
  K: "#1a1430",
  N: "#081b2e",
  Y: "#ffc933",
  y: "#ffe08b",
  O: "#ff8a6b",
  C: "#fff2d4",
  c: "#cfc6e2",
  P: "#ff9fb2",
  R: "#e5484d",
  r: "#a3304a",
  L: "#dfe4f5",
  H: "#9aa2cc",
  h: "#4d5585",
  M: "#7cf0d0",
  B: "#2a1f36",
  b: "#4a3552",
  w: "#9fd0ff",
  A: "#4f7fd6",
  a: "#e4f3ff",
  S: "#3d4072",
  s: "#272a52",
};

type Node = ReactNode;

function rect(key: string, x: number, y: number, w: number, h: number, fill: string, extra?: { opacity?: number }): Node {
  return <rect key={key} x={x} y={y} width={w} height={h} fill={fill} opacity={extra?.opacity} />;
}

/** Bitmapový sprite: znak = barva z PAL, „.“ = průhledné; sousední stejné pixely se slučují. */
function sprite(id: string, rows: string[], x0: number, y0: number): Node[] {
  const out: Node[] = [];
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      if (ch === "." || !PAL[ch]) {
        x++;
        continue;
      }
      const start = x;
      while (x < row.length && row[x] === ch) x++;
      out.push(rect(`${id}${y}-${start}`, x0 + start, y0 + y, x - start, 1, PAL[ch]));
    }
  });
  return out;
}

/** Sloupcový profil (hory, kopce): sloučí sousední sloupce se stejnou výškou. */
function columns(id: string, tops: number[], x0: number, bottom: number, fill: string): Node[] {
  const out: Node[] = [];
  let i = 0;
  while (i < tops.length) {
    const t = tops[i];
    const s = i;
    while (i < tops.length && tops[i] === t) i++;
    if (t < bottom) out.push(rect(`${id}${s}`, x0 + s, t, i - s, bottom - t, fill));
  }
  return out;
}

/** Kruhová skvrna z vodorovných řádků (koruna stromu, měsíc). */
function blob(id: string, cx: number, cy: number, r: number, fill: string, maxY = H): Node[] {
  const out: Node[] = [];
  for (let dy = -r; dy <= Math.min(r, maxY - cy); dy++) {
    const hw = Math.round(Math.sqrt(r * r - dy * dy));
    if (hw > 0) out.push(rect(`${id}${dy}`, cx - hw, cy + dy, hw * 2, 1, fill));
  }
  return out;
}

/** Deterministický pseudonáhodný generátor, aby se scéna na serveru i klientovi shodovala. */
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}

/* ---------- Obloha ---------- */

const SKY: [number, string][] = [
  [0, "#081b2e"],
  [16, "#0c2140"],
  [27, "#13244e"],
  [36, "#1c275c"],
  [44, "#272a6a"],
  [51, "#332b76"],
  [57, "#3f2d80"],
  [63, "#4b3289"],
];

function sky(): Node {
  const bands: Node[] = [];
  const dithers: Node[] = [];
  const defs: Node[] = [];
  SKY.forEach(([y, color], i) => {
    const next = SKY[i + 1]?.[0] ?? 80;
    bands.push(rect(`b${i}`, 0, y, W, next - y, color));
    if (i > 0) {
      // Šachovnicový přechod na hranici pásů (typický 16bitový dithering).
      const pid = `dash-hero-dith-${i}`;
      defs.push(
        <pattern key={pid} id={pid} width={2} height={2} patternUnits="userSpaceOnUse">
          <rect x={0} y={0} width={1} height={1} fill={color} />
          <rect x={1} y={1} width={1} height={1} fill={color} />
        </pattern>,
      );
      dithers.push(rect(`d${i}`, 0, y - 2, W, 2, `url(#${pid})`));
    }
  });
  return (
    <g>
      <defs>{defs}</defs>
      {bands}
      {dithers}
    </g>
  );
}

function stars(): Node {
  const r = rng(7);
  const out: Node[] = [];
  for (let i = 0; i < 70; i++) {
    const x = Math.floor(r() * W);
    const y = Math.floor(r() * 52);
    if (x > 186 && x < 214 && y > 18 && y < 44) continue; // místo pro měsíc
    const bright = r();
    out.push(rect(`s${i}`, x, y, 1, 1, bright > 0.7 ? "#fff2d4" : "#a98bff", { opacity: bright > 0.7 ? 0.9 : 0.55 }));
  }
  const big: [number, number, string][] = [
    [176, 24, "dash-hero-tw1"],
    [226, 12, "dash-hero-tw2"],
    [272, 18, "dash-hero-tw3"],
    [160, 38, "dash-hero-tw2"],
    [132, 14, "dash-hero-tw1"],
    [248, 30, ""],
    [92, 26, "dash-hero-tw3"],
    [314, 8, ""],
  ];
  big.forEach(([x, y, cls], i) => {
    out.push(
      <g key={`B${i}`} className={cls || undefined}>
        <rect x={x - 1} y={y} width={3} height={1} fill="#fff2d4" opacity={0.55} />
        <rect x={x} y={y - 1} width={1} height={3} fill="#fff2d4" opacity={0.55} />
        <rect x={x} y={y} width={1} height={1} fill="#ffffff" />
      </g>,
    );
  });
  return <g>{out}</g>;
}

function moon(): Node {
  const cx = 200;
  const cy = 31;
  const out: Node[] = [];
  // Jemné halo ve dvou stupních.
  out.push(
    <g key="h1" opacity={0.08}>{blob("h1", cx, cy, 10, "#a98bff")}</g>,
    <g key="h2" opacity={0.1}>{blob("h2", cx, cy, 8, "#a98bff")}</g>,
  );
  for (let y = -6; y <= 6; y++) {
    for (let x = -6; x <= 6; x++) {
      const inside = x * x + y * y <= 30;
      const cut = (x - 3) * (x - 3) + (y + 2) * (y + 2) <= 26;
      if (inside && !cut) {
        const edge = (x - 3) * (x - 3) + (y + 2) * (y + 2) <= 34;
        out.push(rect(`m${x},${y}`, cx + x, cy + y, 1, 1, edge ? "#ffe08b" : "#fff2d4"));
      }
    }
  }
  return <g>{out}</g>;
}

/* ---------- Hory, kopce, lesy ---------- */

function mountains(): Node {
  const peaks: [number, number, number][] = [
    [-10, 50, 0.7],
    [30, 46, 0.75],
    [72, 52, 0.6],
    [118, 44, 0.8],
    [160, 49, 0.7],
    [214, 40, 0.75],
    [262, 47, 0.7],
    [300, 42, 0.8],
    [340, 48, 0.7],
  ];
  const tops: number[] = [];
  const lit: boolean[] = [];
  for (let x = 0; x < W; x++) {
    let best = 999;
    let side = false;
    for (const [px, py, s] of peaks) {
      const h = Math.round(py + Math.abs(x - px) * s);
      if (h < best) {
        best = h;
        side = x < px;
      }
    }
    tops.push(best);
    lit.push(side);
  }
  const out: Node[] = columns("mt", tops, 0, 76, "#2c2470");
  // Osvětlená (levá) úbočí a sněhové čepice nejvyšších štítů.
  tops.forEach((t, x) => {
    if (lit[x]) out.push(rect(`ml${x}`, x, t, 1, 3, "#4a3aa6"));
    if (t <= 45) out.push(rect(`ms${x}`, x, t, 1, Math.min(2, 46 - t), "#b7a2ff", { opacity: 0.85 }));
  });
  return <g>{out}</g>;
}

function hills(): Node {
  const peaks: [number, number, number][] = [
    [10, 62, 0.25],
    [80, 64, 0.22],
    [150, 61, 0.28],
    [205, 63, 0.3],
    [310, 60, 0.3],
  ];
  const tops: number[] = [];
  for (let x = 0; x < W; x++) {
    let best = 999;
    for (const [px, py, s] of peaks) best = Math.min(best, Math.round(py + Math.abs(x - px) * s));
    tops.push(best);
  }
  return <g>{columns("hl", tops, 0, 82, "#1d1b4e")}</g>;
}

function pine(id: string, cx: number, base: number, height: number, fill: string): Node[] {
  const out: Node[] = [];
  const top = base - height;
  for (let i = 0; i < height - 2; i++) {
    const tier = i % 5;
    const hw = Math.max(0, Math.floor(i / 3) + (tier === 4 ? 1 : 0) - (tier === 0 && i > 0 ? 1 : 0));
    out.push(rect(`${id}r${i}`, cx - hw, top + i, hw * 2 + 1, 1, fill));
  }
  out.push(rect(`${id}t`, cx, base - 2, 1, 2, fill));
  return out;
}

function forest(id: string, xs: [number, number][], base: number, fill: string): Node {
  return <g>{xs.flatMap(([x, h], i) => pine(`${id}${i}`, x, base, h, fill))}</g>;
}

const FAR_TREES: [number, number][] = [];
const NEAR_TREES: [number, number][] = [];
{
  const r = rng(42);
  for (let x = -2; x < W + 4; x += 4 + Math.floor(r() * 3)) FAR_TREES.push([x, 9 + Math.floor(r() * 7)]);
  for (let x = -3; x < 168; x += 5 + Math.floor(r() * 4)) NEAR_TREES.push([x, 13 + Math.floor(r() * 9)]);
  for (let x = 200; x < 224; x += 6 + Math.floor(r() * 3)) NEAR_TREES.push([x, 12 + Math.floor(r() * 6)]);
}

/* ---------- Hrad na kopci ---------- */

function roof(id: string, x0: number, w: number, apex: number, base: number): Node[] {
  const out: Node[] = [];
  const cx = x0 + w / 2;
  const rows = base - apex;
  for (let i = 0; i < rows; i++) {
    const hw = Math.max(1, Math.ceil(((i + 1) / rows) * (w / 2)));
    out.push(rect(`${id}a${i}`, cx - hw, apex + i, hw, 1, "#7a5ee6"));
    out.push(rect(`${id}b${i}`, cx, apex + i, hw, 1, "#4b38a8"));
    if (i > 0) out.push(rect(`${id}c${i}`, cx - hw, apex + i, 1, 1, "#a98bff"));
  }
  out.push(rect(`${id}e`, x0, base - 1, w, 1, "#33287a"));
  return out;
}

function tower(id: string, x: number, w: number, top: number, base: number): Node[] {
  return [
    rect(`${id}w`, x, top, w, base - top, "#2e2a72"),
    rect(`${id}l`, x, top, 1, base - top, "#3d3888"),
    rect(`${id}s`, x + w - 2, top, 2, base - top, "#221f58"),
  ];
}

function windowAt(id: string, x: number, y: number, h = 3): Node[] {
  return [rect(`${id}`, x, y, 2, h, "#ffc933"), rect(`${id}t`, x, y, 1, 1, "#ffe08b"), rect(`${id}f`, x, y + h, 2, 1, "#1a1640")];
}

function castle(): Node {
  const out: Node[] = [];
  // Kopec pod hradem.
  const tops: number[] = [];
  for (let x = 196; x <= 296; x++) tops.push(Math.min(82, 58 + Math.round(((x - 246) / 34) ** 2 * 14)));
  out.push(...columns("hill", tops, 196, 82, "#1a1946"));
  tops.forEach((t, i) => out.push(rect(`hillt${i}`, 196 + i, t, 1, 1, "#2a2862")));

  // Hradby se cimbuřím.
  out.push(rect("cw", 228, 50, 34, 10, "#2a2668"), rect("cws", 228, 50, 34, 1, "#3a3586"));
  for (let x = 228; x < 262; x += 3) out.push(rect(`cr${x}`, x, 48, 2, 2, "#2a2668"));
  out.push(...tower("lt", 222, 9, 40, 60), ...roof("ltr", 221, 11, 31, 41));
  out.push(...tower("kp", 238, 14, 31, 60), ...roof("kpr", 236, 18, 20, 32));
  out.push(...tower("rt", 258, 9, 42, 60), ...roof("rtr", 257, 11, 34, 43));
  // Praporek na hlavní věži.
  out.push(rect("pole", 245, 15, 1, 6, "#cfc6e2"), rect("flag1", 246, 15, 4, 2, "#ff8a6b"), rect("flag2", 246, 17, 2, 1, "#ff8a6b"));
  // Rozsvícená okna.
  out.push(
    ...windowAt("w1", 225, 44),
    ...windowAt("w2", 225, 51, 2),
    ...windowAt("w3", 241, 36),
    ...windowAt("w4", 247, 36),
    ...windowAt("w5", 244, 43),
    ...windowAt("w6", 261, 46),
    ...windowAt("w7", 232, 53, 2),
    ...windowAt("w8", 254, 53, 2),
  );
  // Brána.
  out.push(rect("gate", 243, 54, 4, 6, "#0d0b26"), rect("gatet", 244, 53, 2, 1, "#0d0b26"), rect("gatel", 243, 58, 4, 2, "#3a2a20"));
  return <g>{out}</g>;
}

/* ---------- Vodopád ---------- */

function waterfall(): Node {
  const out: Node[] = [];
  const tops: number[] = [];
  const r = rng(11);
  for (let x = 164; x <= 202; x++) {
    const d = Math.max(0, Math.abs(x - 183) - 6);
    tops.push(Math.min(GROUND, 48 + Math.round(d * 1.6) + (d > 0 ? Math.floor(r() * 2) : 0)));
  }
  out.push(...columns("cl", tops, 164, GROUND, "#2d2f63"));
  tops.forEach((t, i) => {
    const x = 164 + i;
    if (t <= 49) out.push(rect(`mo${i}`, x, t, 1, 1, "#2f6a5e"), rect(`mo2${i}`, x, t + 1, 1, 1, "#24504f"));
    else out.push(rect(`ed${i}`, x, t, 1, 1, x < 183 ? "#4a4e88" : "#22244c"));
    if (x > 186) out.push(rect(`sh${i}`, x, t + 1, 1, GROUND - t - 1, "#232552"));
  });
  for (let i = 0; i < 26; i++) {
    const x = 167 + Math.floor(r() * 32);
    const y = 52 + Math.floor(r() * 30);
    if (y > tops[x - 164] + 1 && (x < 179 || x > 186)) out.push(rect(`st${i}`, x, y, 2, 1, i % 2 ? "#4a4e88" : "#1f2148"));
  }
  // Proud vody.
  const cols = ["#4f7fd6", "#9fd0ff", "#c8e7ff", "#9fd0ff", "#7fb4f0", "#4f7fd6"];
  cols.forEach((c, i) => out.push(rect(`wf${i}`, 180 + i, 48, 1, 33, c)));
  const frame = (id: string, offset: number) => {
    const n: Node[] = [];
    for (let y = 49 + offset; y < 79; y += 4) {
      n.push(rect(`${id}${y}a`, 181 + ((y >> 2) % 3), y, 1, 2, "#e4f3ff"));
      n.push(rect(`${id}${y}b`, 184 - ((y >> 2) % 2), y + 1, 1, 1, "#e4f3ff"));
    }
    return n;
  };
  out.push(
    <g key="wfa" className="dash-hero-wfA">{frame("fa", 0)}</g>,
    <g key="wfb" className="dash-hero-wfB">{frame("fb", 2)}</g>,
  );
  // Jezírko a pěna.
  out.push(rect("pool", 171, 81, 24, 4, "#3d63b8"), rect("pool2", 173, 85, 20, 1, "#2e4c96"));
  out.push(rect("pl1", 174, 82, 3, 1, "#9fd0ff"), rect("pl2", 188, 83, 3, 1, "#9fd0ff"));
  out.push(rect("fo1", 177, 80, 12, 1, "#e4f3ff"), rect("fo2", 179, 79, 8, 1, "#c8e7ff", { opacity: 0.8 }));
  return <g>{out}</g>;
}

/* ---------- Velký strom s lucernou ---------- */

function bigTree(): Node {
  const out: Node[] = [];
  // Kmen se zúžením a kořeny.
  out.push(rect("tk", 299, 34, 11, 52, "#2a1f36"), rect("tkl", 299, 34, 2, 52, "#4a3552"), rect("tkd", 307, 34, 3, 52, "#1d1528"));
  out.push(rect("rt1", 295, 82, 4, 4, "#2a1f36"), rect("rt2", 293, 84, 3, 2, "#2a1f36"), rect("rt3", 310, 81, 4, 5, "#1d1528"), rect("rt4", 313, 84, 4, 2, "#1d1528"));
  out.push(rect("kn", 302, 62, 2, 3, "#1d1528"), rect("kn2", 304, 48, 1, 4, "#1d1528"));
  // Koruna: tmavé skvrny + měsícem osvětlené vrcholky.
  const crowns: [number, number, number][] = [
    [306, 20, 14],
    [287, 28, 10],
    [319, 32, 11],
    [296, 38, 8],
    [313, 42, 8],
    [282, 36, 6],
  ];
  crowns.forEach(([x, y, r], i) => out.push(...blob(`c0${i}`, x, y, r, "#0d2a36")));
  crowns.forEach(([x, y, r], i) => out.push(...blob(`c1${i}`, x - 2, y - 2, r - 3, "#16404a")));
  crowns.forEach(([x, y, r], i) => out.push(...blob(`c2${i}`, x - 4, y - 4, Math.max(1, r - 7), "#2a5f5a")));
  const r = rng(5);
  for (let i = 0; i < 28; i++) {
    const [x, y, rad] = crowns[i % crowns.length];
    const a = r() * Math.PI * 2;
    const d = rad * (0.4 + r() * 0.5);
    out.push(rect(`lf${i}`, Math.round(x + Math.cos(a) * d), Math.round(y + Math.sin(a) * d), 2, 1, i % 3 ? "#0a2230" : "#3a7a6a"));
  }
  // Větev a lucerna.
  out.push(rect("br1", 290, 45, 10, 2, "#2a1f36"), rect("br2", 283, 46, 8, 2, "#2a1f36"), rect("br3", 283, 46, 8, 1, "#4a3552"));
  out.push(rect("rope", 285, 48, 1, 3, "#8a7a6a"));
  out.push(
    <g key="lglow" className="dash-hero-lantern-glow">
      <g opacity={0.07}>{blob("lg1", 285, 53, 9, "#ffc933")}</g>
      <g opacity={0.1}>{blob("lg2", 285, 53, 6, "#ffc933")}</g>
      <g opacity={0.12}>{blob("lg3", 285, 53, 4, "#ffe08b")}</g>
    </g>,
  );
  out.push(...sprite("ln", [".BBB.", "BYyYB", "ByCyB", "BYyYB", ".BBB.", "..B.."], 283, 51));
  return <g>{out}</g>;
}

/* ---------- Postavy a oheň ---------- */

const ROBOT = [
  "......Y......",
  "......h......",
  "..hhhhhhhhh..",
  ".hLLLLLLLLLHh",
  ".hLKKKKKKKLHh",
  ".hLKMKKKMKLHh",
  ".hLKKMMMKKLHh",
  ".hLLLLLLLLLHh",
  "..hHHHHHHHHh.",
  "...hLLOLLHh..",
  "..hLLLLLLLHh.",
  ".hHhLLLLLHhHh",
  "..hhh...hhh..",
];

const BOOKS = [
  "..rrrrrrr",
  ".rCCCCCCr",
  ".RRRRRRRR",
  "AaaaaaaaA",
  "AAAAAAAAA",
  ".cCCCCCc.",
  ".SSSSSSS.",
];

const CAT = [
  "C.....C.....",
  "CC...CC.....",
  "CPCCCPC.....",
  "CCCCCCC.....",
  "CKCCCKC.....",
  "CCCPCCC.....",
  ".CCCCC......",
  "RRRRRRR.....",
  ".CRrCCCCc..C",
  ".CRCCCCCCc.C",
  ".CCCCCCCCc.C",
  ".CCCCCCCCcCC",
  ".cCCc.cCCcc.",
];

const FLAME_A = ["...O...", "...YO..", "..OYY..", "..YyYO.", ".OYyyO.", ".OYyyYO", "OYyCyYO", ".OYYYO."];
const FLAME_B = ["....O..", "..OY...", "..YYO..", ".OYyY..", ".OYyyO.", "OYyyyO.", "OYyCyYO", ".OYYYO."];

function campfire(): Node {
  const fx = 257;
  const fy = 76;
  return (
    <g>
      <g className="dash-hero-glow">
        <g opacity={0.05}>{blob("g1", fx + 3, fy + 7, 17, "#ffc933", GROUND + 1)}</g>
        <g opacity={0.07}>{blob("g2", fx + 3, fy + 7, 11, "#ff8a6b", GROUND + 1)}</g>
        <g opacity={0.1}>{blob("g3", fx + 3, fy + 6, 6, "#ffe08b", GROUND + 1)}</g>
      </g>
      {/* Teplý odlesk na zemi. */}
      {rect("gl", fx - 10, GROUND, 27, 1, "#ff8a6b", { opacity: 0.35 })}
      <g className="dash-hero-flameA">{sprite("fa", FLAME_A, fx, fy)}</g>
      <g className="dash-hero-flameB">{sprite("fb", FLAME_B, fx, fy)}</g>
      {sprite("lg", ["bB.....Bb", ".BbBbBbB.", "Bb.....bB"], fx - 1, 83)}
      {sprite("rk", ["SS.........SS", "sSs.......sSs"], fx - 3, 84)}
      <g className="dash-hero-ember">
        {rect("e1", fx + 2, fy - 4, 1, 1, "#ffe08b")}
        {rect("e2", fx + 5, fy - 7, 1, 1, "#ff8a6b")}
      </g>
    </g>
  );
}

/* ---------- Popředí ---------- */

function ground(): Node {
  const out: Node[] = [];
  out.push(rect("dirt", 0, GROUND, W, H - GROUND, "#111a33"));
  out.push(rect("grass", 0, GROUND, W, 2, "#1d4a46"), rect("grass2", 0, GROUND + 2, W, 1, "#14343a"));
  const r = rng(99);
  for (let x = 0; x < W; x += 3 + Math.floor(r() * 6)) {
    const tall = r() > 0.5;
    out.push(rect(`tf${x}`, x, GROUND - 1, 1, 1, "#1d4a46"));
    if (tall) out.push(rect(`tg${x}`, x + 1, GROUND - 2, 1, 2, x > 160 ? "#2e6a5c" : "#1d4a46"));
  }
  for (let i = 0; i < 34; i++) {
    const x = Math.floor(r() * W);
    const y = GROUND + 4 + Math.floor(r() * 7);
    const w = 2 + Math.floor(r() * 3);
    out.push(rect(`sn${i}`, x, y, w, 1, x > 150 ? "#2b3366" : "#1c2448"), rect(`sd${i}`, x, y + 1, w, 1, "#0b1226"));
  }
  return <g>{out}</g>;
}

const SCENE: Node = (
  <>
    {sky()}
    {stars()}
    {moon()}
    {mountains()}
    {hills()}
    {forest("ft", FAR_TREES, 76, "#141b42")}
    {castle()}
    {waterfall()}
    {forest("nt", NEAR_TREES, GROUND, "#0b1729")}
    {bigTree()}
    {ground()}
    <g className="dash-hero-atom">
      {rect("robotShadow", 226, 88, 14, 1, "#071226", { opacity: 0.65 })}
      <g className="dash-hero-step">
        {sprite("rb", ROBOT, 225, 75)}
        {sprite("bk", BOOKS, 234, 80)}
      </g>
    </g>
    <g className="dash-hero-cat">
      {rect("catShadow", 284, 93, 10, 1, "#071226", { opacity: 0.65 })}
      <g className="dash-hero-step">{sprite("ct", CAT, 283, 80)}</g>
    </g>
    {campfire()}
  </>
);

export function DashHeroScene() {
  const sceneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(([entry]) => {
      scene.toggleAttribute("data-offscreen", !entry.isIntersecting);
    });
    observer.observe(scene);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={sceneRef} className="dash-hero-scene" aria-hidden>
      <svg
        className="dash-hero-svg"
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="xMaxYMax slice"
        shapeRendering="crispEdges"
        focusable="false"
      >
        {SCENE}
      </svg>
      <div className="dash-hero-shade" />
    </div>
  );
}
