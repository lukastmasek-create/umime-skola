import type { ReactNode } from "react";
import "./dash-hero.css";

// Dekorativní pixelová noční krajina pro uvítací banner nástěnky (16bitový styl).
// Bez textu a bez hooků: celá scéna se sestaví jednou při načtení modulu a funguje
// na serveru i na klientovi. Levá polovina je klidná a tmavá kvůli nadpisu, který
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
  G: "#2e6a5c",
  g: "#1d4a46",
  T: "#3a2a20",
  t: "#6b4a30",
  V: "#7a5ee6",
  v: "#4b38a8",
  E: "#0d0b26",
  F: "#ff6fa8",
  U: "#5ab8ff",
  W: "#ffffff",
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
  // Plynulý přechod místo pásů: méně „pixelů“, víc hloubky.
  const stops = SKY.map(([y, c]) => <stop key={y} offset={`${Math.min(100, (y / 80) * 100)}%`} stopColor={c} />);
  return (
    <g>
      <defs>
        <linearGradient id="dash-sky-grad" x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox">
          {stops}
        </linearGradient>
      </defs>
      <rect x={0} y={0} width={W} height={82} fill="url(#dash-sky-grad)" />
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

/* ---------- Další vrstvy detailů ---------- */

/** Polární záře: dvě pomalu se vlnící opony, zleva ztlumené kvůli nadpisu. */
function aurora(): Node {
  const cols = ["#3ddc97", "#5ab8ff", "#b49cff"];
  const layers: Node[] = [];
  for (let layer = 0; layer < 2; layer++) {
    const g: Node[] = [];
    for (let x = 70; x < W; x++) {
      const fade = Math.min(1, (x - 70) / 130);
      const yc = 40 + Math.sin(x * 0.045 + layer * 2) * 7 + Math.sin(x * 0.11 + layer) * 2;
      const hgt = 10 + Math.sin(x * 0.07 + layer) * 3;
      const col = cols[Math.floor((x + layer * 38) / 58) % 3];
      for (let k = 0; k < 4; k++) {
        g.push(rect(`au${layer}-${x}-${k}`, x, Math.round(yc - hgt + (k * hgt) / 2), 1, Math.ceil(hgt / 2), col, { opacity: (0.04 + k * 0.035) * fade }));
      }
    }
    layers.push(<g key={`al${layer}`} className={layer ? "dash-hero-aur2" : "dash-hero-aur1"}>{g}</g>);
  }
  return <g>{layers}</g>;
}

/** Mléčná dráha: šikmý pás drobných hvězd a pár barevných. */
function milkyWay(): Node {
  const r = rng(321);
  const out: Node[] = [];
  for (let i = 0; i < 150; i++) {
    const u = r();
    const x = 70 + u * 230;
    const y = 26 + u * 28 + (r() - 0.5) * 16;
    const hue = r();
    out.push(rect(`mw${i}`, Math.round(x), Math.round(y), 1, 1, hue > 0.9 ? "#ff9fb2" : hue > 0.8 ? "#9fd0ff" : "#c8bfff", { opacity: 0.2 + r() * 0.35 }));
  }
  return <g>{out}</g>;
}

/** Souhvězdí s tečkovanými spojnicemi (hvězdy blikají). */
function constellations(): Node {
  const sets: [number, number][][] = [
    [[108, 34], [118, 40], [129, 37], [139, 44], [144, 53]],
    [[262, 33], [270, 38], [279, 35], [287, 41]],
  ];
  const out: Node[] = [];
  sets.forEach((pts, si) => {
    pts.forEach(([x, y], i) => {
      if (i > 0) {
        const [px, py] = pts[i - 1];
        const n = Math.max(Math.abs(x - px), Math.abs(y - py));
        for (let k = 2; k < n - 1; k += 2) out.push(rect(`cl${si}${i}${k}`, Math.round(px + ((x - px) * k) / n), Math.round(py + ((y - py) * k) / n), 1, 1, "#9fb4ff", { opacity: 0.35 }));
      }
    });
    pts.forEach(([x, y], i) => {
      out.push(
        <g key={`cs${si}${i}`} className={["dash-hero-tw1", "dash-hero-tw2", "dash-hero-tw3"][(si + i) % 3]}>
          <rect x={x - 1} y={y} width={3} height={1} fill="#fff2d4" opacity={0.7} />
          <rect x={x} y={y - 1} width={1} height={3} fill="#fff2d4" opacity={0.7} />
          <rect x={x} y={y} width={1} height={1} fill="#ffffff" />
        </g>,
      );
    });
  });
  return <g>{out}</g>;
}

/** Kráter a prstence kolem měsíce. */
function moonDetail(): Node {
  const out: Node[] = [];
  for (let a = 0; a < 40; a++) {
    const ang = (a / 40) * Math.PI * 2;
    out.push(rect(`mr${a}`, Math.round(200 + Math.cos(ang) * 15), Math.round(31 + Math.sin(ang) * 15), 1, 1, "#a98bff", { opacity: a % 2 ? 0.14 : 0.28 }));
    if (a % 2) out.push(rect(`mq${a}`, Math.round(200 + Math.cos(ang) * 19), Math.round(31 + Math.sin(ang) * 19), 1, 1, "#7a5ee6", { opacity: 0.2 }));
  }
  out.push(rect("cr1", 198, 29, 2, 1, "#e6c46a"), rect("cr2", 197, 33, 1, 2, "#e6c46a"), rect("cr3", 200, 36, 2, 1, "#e6c46a"));
  return <g>{out}</g>;
}

/** Oblaka prosvětlená měsícem, pomalu pluje sem a tam. */
function clouds(): Node {
  const defs: [number, number, number, string][] = [
    [96, 38, 58, "dash-hero-cloud1"],
    [186, 49, 52, "dash-hero-cloud2"],
    [250, 36, 44, "dash-hero-cloud1"],
  ];
  const out: Node[] = [];
  defs.forEach(([x0, y0, w, cls], ci) => {
    const g: Node[] = [];
    for (let i = 0; i < w; i++) {
      const h = Math.round(Math.sin((i / w) * Math.PI) * 3 + Math.sin(i * 0.7 + ci) * 0.9);
      if (h <= 0) continue;
      g.push(rect(`cd${ci}${i}`, x0 + i, y0 - h, 1, h + 1, "#2a2a78", { opacity: 0.55 }));
      g.push(rect(`ct${ci}${i}`, x0 + i, y0 - h, 1, 1, "#8070d8", { opacity: 0.5 }));
    }
    out.push(<g key={`cld${ci}`} className={cls}>{g}</g>);
  });
  return <g>{out}</g>;
}

/** Vesnice na protější strani údolí: komíny kouří, okna svítí, větrný mlýn se točí. */
function village(): Node {
  const out: Node[] = [];
  const houses: [number, number, number][] = [
    [132, 8, 6],
    [141, 7, 5],
    [149, 9, 7],
  ];
  const base = 79;
  houses.forEach(([x, w, h], i) => {
    out.push(rect(`vh${i}`, x, base - h, w, h, "#1e1c52"), rect(`vhl${i}`, x, base - h, 1, h, "#2e2a72"));
    const rows = 3;
    for (let k = 0; k < rows; k++) out.push(rect(`vr${i}${k}`, x - 1 + k, base - h - rows + k + 1, w + 2 - k * 2, 1, k === 0 ? "#6b52d0" : "#3a2f86"));
    out.push(rect(`vw${i}`, x + 2, base - h + 2, 1, 2, "#ffc933"), rect(`vd${i}`, x + w - 3, base - 2, 1, 2, "#0d0b26"));
    if (w > 7) out.push(rect(`vw2${i}`, x + 5, base - h + 2, 1, 2, "#ffe08b"));
    out.push(rect(`vc${i}`, x + w - 2, base - h - 4, 1, 3, "#33287a"));
    out.push(<g key={`vs${i}`} className="dash-hero-smoke" style={{ animationDelay: `${-i * 0.9}s` }}>{rect(`vsm${i}`, x + w - 2, base - h - 6, 1, 1, "#b7a2ff", { opacity: 0.6 })}</g>);
  });
  // Větrný mlýn: věž a dvě střídané sady lopatek.
  const mx = 163;
  out.push(rect("mw0", mx - 2, base - 14, 5, 14, "#2a2668"), rect("mw1", mx - 2, base - 14, 1, 14, "#3a3586"), rect("mw2", mx - 1, base - 16, 3, 2, "#4b38a8"), rect("mwd", mx, base - 3, 1, 3, "#0d0b26"), rect("mwi", mx, base - 9, 1, 2, "#ffc933"));
  const cx = mx;
  const cy = base - 16;
  const blades = (diag: boolean) => {
    const n: Node[] = [];
    for (let i = 1; i <= 7; i++) {
      if (!diag) n.push(rect(`b${i}a`, cx + i, cy, 1, 1, "#cfc6e2"), rect(`b${i}b`, cx - i, cy, 1, 1, "#cfc6e2"), rect(`b${i}c`, cx, cy + i, 1, 1, "#cfc6e2"), rect(`b${i}d`, cx, cy - i, 1, 1, "#cfc6e2"));
      else n.push(rect(`b${i}a`, cx + i, cy + i, 1, 1, "#cfc6e2"), rect(`b${i}b`, cx - i, cy - i, 1, 1, "#cfc6e2"), rect(`b${i}c`, cx - i, cy + i, 1, 1, "#cfc6e2"), rect(`b${i}d`, cx + i, cy - i, 1, 1, "#cfc6e2"));
    }
    return n;
  };
  out.push(<g key="mba" className="dash-hero-wfA">{blades(false)}</g>, <g key="mbb" className="dash-hero-wfB">{blades(true)}</g>, rect("mhub", cx, cy, 1, 1, "#ff8a6b"));
  return <g>{out}</g>;
}

/** Hrad: cihlová spára, prapory, pochodně, světýlka na cimbuří, druhá věžička a cesta k ohni. */
function castleDetail(): Node {
  const out: Node[] = [];
  // Doplněný podklad kopce až k zemi.
  out.push(rect("hillfill", 196, 82, 100, 4, "#1a1946"));
  // Druhá, nižší věžička vlevo.
  out.push(...tower("lt2", 212, 7, 50, 70), ...roof("l2r", 211, 9, 42, 51), ...windowAt("w9", 214, 56, 2));
  // Cihly na hradbách.
  for (let y = 52; y <= 58; y += 3) for (let x = 228 + ((y / 3) % 2) * 2; x < 262; x += 4) out.push(rect(`br${y}-${x}`, x, y, 1, 1, "#3a3586"));
  // Prapory na zdi.
  const banner = ["RRR", "RrR", "RRR", "RrR", "rRr", ".r."];
  out.push(...sprite("bn1", banner, 232, 50), ...sprite("bn2", banner, 253, 50));
  // Světýlka na cimbuří.
  const bulbs = ["#ff9fb2", "#7cf0d0", "#ffc933", "#9fd0ff"];
  for (let x = 229, i = 0; x < 261; x += 4, i++) {
    out.push(<g key={`bl${i}`} className={["dash-hero-tw1", "dash-hero-tw2", "dash-hero-tw3"][i % 3]}>{rect(`blb${i}`, x, 47, 1, 1, bulbs[i % 4])}</g>);
  }
  // Pochodně u brány.
  [241, 249].forEach((x, i) => {
    out.push(rect(`tp${i}`, x, 56, 1, 3, "#3a2a20"));
    out.push(
      <g key={`tg${i}`} className="dash-hero-glow">
        <g opacity={0.12}>{blob(`tgb${i}`, x, 55, 5, "#ffc933")}</g>
      </g>,
      <g key={`tfa${i}`} className="dash-hero-flameA">{rect(`tfa${i}`, x, 54, 1, 2, "#ffc933")}{rect(`tfaa${i}`, x, 53, 1, 1, "#ff8a6b")}</g>,
      <g key={`tfb${i}`} className="dash-hero-flameB">{rect(`tfb${i}`, x, 54, 1, 2, "#ffe08b")}{rect(`tfbb${i}`, x + (i ? 1 : -1), 54, 1, 1, "#ff8a6b")}</g>,
    );
  });
  // Cesta od brány dolů k táboru.
  const path: [number, number, number][] = [[244, 60, 4], [243, 62, 5], [241, 64, 6], [240, 66, 7], [241, 68, 7], [243, 70, 7], [246, 72, 8], [249, 74, 8], [251, 76, 8], [252, 78, 8], [250, 80, 10], [248, 82, 10], [246, 84, 10]];
  path.forEach(([x, y, w], i) => out.push(rect(`pa${i}`, x, y, w, 2, "#3a3568"), rect(`pah${i}`, x, y, w, 1, "#4a447c"), rect(`pas${i}`, x + w - 1, y + 1, 1, 1, "#26224a")));
  return <g>{out}</g>;
}

/** Sova na větvi velkého stromu. */
const OWL = ["b.bbb.b", "bbbbbbb", "bYYbYYb", "bYKbKYb", ".bbObb.", ".bbbbb.", ".b.b.b."];
function owl(): Node {
  return (
    <g>
      {sprite("ow", OWL, 291, 38)}
      <g className="dash-hero-blink">{rect("owb1", 292, 40, 2, 2, "#4a3552")}{rect("owb2", 295, 40, 2, 2, "#4a3552")}</g>
    </g>
  );
}

/** Tábor: stan, dalekohled, knihy na polenu, svítící houby, rákosí a potok z jezírka. */
const TELESCOPE = ["....KKK", "...KLLK", "..KLLK.", ".KLLK..", "..hh...", "..hh...", ".h.h.h.", "h..h..h"];
const MUSH_U = [".UUU.", "UWUUU", "..a..", "..a.."];
const MUSH_F = [".FFF.", "FFWFF", "..C..", "..C.."];
function campDetail(): Node {
  const out: Node[] = [];
  // Potok: z jezírka doleva přes popředí, mizí do tmy.
  const seg: [number, number, number][] = [[160, 86, 17], [144, 88, 18], [126, 90, 20], [106, 92, 22], [84, 94, 24]];
  seg.forEach(([x, y, w], i) => {
    const op = 1 - i * 0.14;
    out.push(rect(`st${i}`, x, y, w, 2, "#2e4c96", { opacity: op }), rect(`stt${i}`, x, y, w, 1, "#4f7fd6", { opacity: op }));
    out.push(<g key={`stA${i}`} className="dash-hero-wfA">{rect(`stAa${i}`, x + 3, y, 3, 1, "#9fd0ff", { opacity: op })}{rect(`stAb${i}`, x + w - 6, y + 1, 2, 1, "#9fd0ff", { opacity: op })}</g>);
    out.push(<g key={`stB${i}`} className="dash-hero-wfB">{rect(`stBa${i}`, x + 8, y + 1, 3, 1, "#9fd0ff", { opacity: op })}{rect(`stBb${i}`, x + 1, y, 2, 1, "#9fd0ff", { opacity: op })}</g>);
  });
  [[170, 87], [152, 89], [134, 91], [113, 93]].forEach(([x, y], i) => out.push(rect(`sk${i}`, x, y, 3, 2, "#4a4e88"), rect(`sks${i}`, x, y + 1, 3, 1, "#22244c")));
  // Stan se zářící klopou.
  out.push(...roof("tent", 203, 20, 72, 86));
  out.push(rect("tdoor", 211, 79, 4, 7, "#0d0b26"), rect("tdoor2", 212, 79, 2, 7, "#ffcf6a", { opacity: 0.55 }));
  out.push(rect("tflag", 213, 69, 1, 3, "#cfc6e2"), rect("tflag2", 214, 69, 3, 2, "#ffc933"));
  out.push(rect("trope1", 201, 84, 3, 1, "#8a7a6a"), rect("trope2", 223, 84, 3, 1, "#8a7a6a"));
  // Dalekohled mezi stanem a robotem.
  out.push(...sprite("tel", TELESCOPE, 227, 78));
  // Poleno s knihami u ohně.
  out.push(rect("log", 246, 84, 10, 2, "#3a2a20"), rect("logt", 246, 84, 10, 1, "#6b4a30"));
  out.push(rect("bk1", 249, 82, 6, 2, "#e5484d"), rect("bk1s", 249, 83, 6, 1, "#a3304a"), rect("bk2", 250, 80, 5, 2, "#4f7fd6"), rect("bk2s", 250, 81, 5, 1, "#2a4a96"), rect("bk3", 249, 78, 5, 2, "#ffc933"), rect("bk3s", 249, 79, 5, 1, "#c9890f"));
  // Houby a květiny (zářící) u jezírka a stanu.
  [[166, 82, MUSH_U], [198, 82, MUSH_F], [152, 83, MUSH_F], [229, 84, MUSH_U]].forEach(([x, y, sp], i) => {
    out.push(<g key={`mg${i}`} className="dash-hero-glow"><g opacity={0.14}>{blob(`mgb${i}`, (x as number) + 2, (y as number) + 1, 5, i % 2 ? "#ff6fa8" : "#5ab8ff", GROUND + 1)}</g></g>);
    out.push(...sprite(`mu${i}`, sp as string[], x as number, y as number));
  });
  // Rákosí a orosené kapradí u jezírka.
  [168, 171, 196, 199].forEach((x, i) => out.push(rect(`rd${i}`, x, 77 + (i % 2), 1, 8 - (i % 2), "#1d4a46"), rect(`rdt${i}`, x, 76 + (i % 2), 1, 2, "#3a2a20")));
  return <g>{out}</g>;
}

/** Popředí: silueta vysoké trávy a zářící květy. */
function foregroundGrass(): Node {
  const r = rng(555);
  const out: Node[] = [];
  for (let x = 0; x < W; x += 2 + Math.floor(r() * 3)) {
    const h = 3 + Math.floor(r() * (x > 150 ? 6 : 3));
    out.push(rect(`fg${x}`, x, H - h, 1, h, "#08101f"), rect(`fgl${x}`, x + 1, H - h + 1, 1, h - 1, "#0d1a30"));
  }
  const cols = ["#ff6fa8", "#5ab8ff", "#ffc933", "#b49cff"];
  for (let i = 0; i < 16; i++) {
    const x = 120 + Math.floor(r() * 190);
    const y = H - 6 - Math.floor(r() * 3);
    out.push(rect(`fs${i}`, x, y + 1, 1, 6, "#10261f"), <g key={`ff${i}`} className={["dash-hero-tw1", "dash-hero-tw2", "dash-hero-tw3"][i % 3]}>{rect(`fh${i}`, x, y, 1, 1, cols[i % 4])}{rect(`fh2${i}`, x - 1, y, 3, 1, cols[i % 4], { opacity: 0.4 })}</g>);
  }
  return <g>{out}</g>;
}

/** Mrkání očí a ocas kočky: překryvné snímky přes sprity. */
function creatureLife(): Node {
  return (
    <g>
      <g className="dash-hero-blink">
        {rect("rbe1", 240, 78, 1, 1, "#dfe4f5")}
        {rect("rbe2", 244, 78, 1, 1, "#dfe4f5")}
        {rect("cte1", 269, 77, 1, 1, "#fff2d4")}
        {rect("cte2", 273, 77, 1, 1, "#fff2d4")}
      </g>
      <g className="dash-hero-frame-a-slow">{rect("tla", 279, 80, 1, 1, "#fff2d4")}</g>
      <g className="dash-hero-frame-b-slow">{rect("tlb", 280, 80, 1, 1, "#fff2d4")}{rect("tlb2", 280, 79, 1, 1, "#fff2d4")}</g>
      <g className="dash-hero-antenna">{rect("an1", 241, 72, 3, 1, "#ffe08b")}{rect("an2", 242, 71, 1, 3, "#ffe08b")}</g>
      <g className="dash-hero-glow"><g opacity={0.14}>{blob("rbg", 242, 78, 6, "#7cf0d0")}</g></g>
    </g>
  );
}

/* ---------- Jemné vrstvy: plynulé záře, mlha, paprsky a polovičně velké detaily ---------- */

function glowDefs(): Node {
  const g = (id: string, c: string, a: number) => (
    <radialGradient key={id} id={id}>
      <stop offset="0%" stopColor={c} stopOpacity={a} />
      <stop offset="45%" stopColor={c} stopOpacity={a * 0.35} />
      <stop offset="100%" stopColor={c} stopOpacity={0} />
    </radialGradient>
  );
  return (
    <defs>
      {g("dg-gold", "#ffc933", 0.55)}
      {g("dg-fire", "#ff9a4a", 0.6)}
      {g("dg-moon", "#b9a6ff", 0.5)}
      {g("dg-mint", "#7cf0d0", 0.45)}
      {g("dg-blue", "#7fb4f0", 0.5)}
      {g("dg-pink", "#ff6fa8", 0.45)}
      <linearGradient id="dg-ray" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#d8ccff" stopOpacity={0.16} />
        <stop offset="100%" stopColor="#d8ccff" stopOpacity={0} />
      </linearGradient>
      <linearGradient id="dg-water" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#4f7fd6" />
        <stop offset="50%" stopColor="#dff0ff" />
        <stop offset="100%" stopColor="#6aa0ea" />
      </linearGradient>
      <filter id="dg-soft" x="-2%" y="-2%" width="104%" height="104%">
        <feGaussianBlur stdDeviation="0.1" />
      </filter>
      <filter id="dg-fog" x="-20%" y="-60%" width="140%" height="220%">
        <feGaussianBlur stdDeviation="3.2" />
      </filter>
    </defs>
  );
}

function glow(id: string, kind: string, cx: number, cy: number, r: number, cls?: string): Node {
  return <circle key={id} className={cls} cx={cx} cy={cy} r={r} fill={`url(#dg-${kind})`} />;
}

/** Plynulé záře: měsíc, okna, pochodně, oheň, lucerna, jezírko. */
function softGlows(): Node {
  const wins: [number, number][] = [[226, 45], [226, 52], [242, 37], [248, 37], [245, 44], [262, 47], [233, 54], [255, 54], [215, 57]];
  return (
    <g>
      {glow("gm", "moon", 200, 31, 46)}
      {wins.map(([x, y], i) => glow(`gw${i}`, "gold", x + 1, y + 1, 7, i % 3 ? undefined : "dash-hero-glow"))}
      {glow("gt1", "fire", 241, 55, 9, "dash-hero-glow")}
      {glow("gt2", "fire", 249, 55, 9, "dash-hero-glow")}
      {glow("gf", "fire", 260, 80, 30, "dash-hero-glow")}
      {glow("gl", "gold", 285, 53, 18, "dash-hero-lantern-glow")}
      {glow("gp", "blue", 183, 82, 22)}
      {glow("grb", "mint", 242, 78, 12, "dash-hero-glow")}
      {glow("gv1", "gold", 135, 74, 8)}
      {glow("gv2", "gold", 152, 72, 8)}
    </g>
  );
}

/** Paprsky měsíčního světla šikmo přes údolí. */
function moonRays(): Node {
  const out: Node[] = [];
  [[-22, 18], [-10, 10], [4, 12], [18, 14], [34, 20]].forEach(([dx, w], i) => {
    out.push(<polygon key={`ray${i}`} points={`${200 + dx * 0.15},34 ${200 + dx - w},86 ${200 + dx + w},86`} fill="url(#dg-ray)" opacity={0.55} />);
  });
  return <g className="dash-hero-rays">{out}</g>;
}

/** Mlha mezi vrstvami krajiny (rozostřené elipsy, pomalu plují). */
function fog(): Node {
  const rows: [number, number, number, number, string, string][] = [
    [90, 62, 120, 5, "#6a5acd", "dash-hero-fog1"],
    [210, 70, 140, 5, "#5a6ad8", "dash-hero-fog2"],
    [60, 78, 150, 4, "#7a6ad8", "dash-hero-fog2"],
    [270, 80, 110, 3.5, "#8f7af0", "dash-hero-fog1"],
  ];
  return (
    <g filter="url(#dg-fog)">
      {rows.map(([cx, cy, rx, ry, c, cls], i) => <ellipse key={`fg${i}`} className={cls} cx={cx} cy={cy} rx={rx} ry={ry} fill={c} opacity={0.11} />)}
    </g>
  );
}

/** Mikrohvězdy v půl-pixelovém rozlišení. */
function microStars(): Node {
  const r = rng(808);
  const out: Node[] = [];
  for (let i = 0; i < 260; i++) {
    const x = r() * W;
    const y = r() * 56;
    const b = r();
    out.push(rect(`ms${i}`, Math.round(x * 2) / 2, Math.round(y * 2) / 2, 0.5, 0.5, b > 0.8 ? "#fff2d4" : b > 0.5 ? "#c8d2ff" : "#9a86ff", { opacity: 0.25 + b * 0.5 }));
  }
  return <g>{out}</g>;
}

/** Hory v dvojnásobném rozlišení: neostré hrany, členitý hřeben, osvětlená úbočí a sníh. */
function mountainsFine(): Node {
  const peaks: [number, number, number][] = [[-10, 50, 0.7], [30, 46, 0.75], [72, 52, 0.6], [118, 44, 0.8], [160, 49, 0.7], [214, 40, 0.75], [262, 47, 0.7], [300, 42, 0.8], [340, 48, 0.7]];
  const r = rng(77);
  const out: Node[] = [];
  const step = 0.5;
  let prev = 0;
  for (let x = 0; x < W; x += step) {
    let best = 999;
    let side = false;
    for (const [px, py, sl] of peaks) {
      const h = py + Math.abs(x - px) * sl;
      if (h < best) { best = h; side = x < px; }
    }
    prev = prev * 0.6 + (r() - 0.5) * 1.6;
    const top = Math.round((best + prev) * 2) / 2;
    out.push(rect(`mf${x}`, x, top, step, 76 - top, "#2a2272"));
    if (side) out.push(rect(`mfl${x}`, x, top, step, 3.5, "#4a3aa6", { opacity: 0.9 }));
    else out.push(rect(`mfd${x}`, x, top + 1, step, 5, "#1f1a5c", { opacity: 0.7 }));
    if (top <= 46) out.push(rect(`mfs${x}`, x, top, step, Math.min(3, 47 - top), "#cfc2ff", { opacity: 0.9 }));
    // členité žíly v úbočí
    if (r() > 0.93) out.push(rect(`mfv${x}`, x, top + 4, step, 4 + r() * 6, side ? "#5c4cc0" : "#16134a", { opacity: 0.45 }));
  }
  return <g>{out}</g>;
}

/** Borovice s nepravidelným okrajem v půl-pixelech (jehličí). */
function treeFringe(id: string, xs: [number, number][], base: number, fill: string, hi: string): Node {
  const r = rng(id.length * 31 + 9);
  const out: Node[] = [];
  xs.forEach(([cx, h], k) => {
    const top = base - h;
    for (let i = 0; i < h - 2; i++) {
      const tier = i % 5;
      const hw = Math.max(0, Math.floor(i / 3) + (tier === 4 ? 1 : 0) - (tier === 0 && i > 0 ? 1 : 0));
      if (r() > 0.45) out.push(rect(`${id}fl${k}-${i}`, cx - hw - 0.5, top + i + (r() > 0.5 ? 0.5 : 0), 0.5, 0.5, fill));
      if (r() > 0.45) out.push(rect(`${id}fr${k}-${i}`, cx + hw + 1, top + i + (r() > 0.5 ? 0.5 : 0), 0.5, 0.5, fill));
      if (r() > 0.75) out.push(rect(`${id}fh${k}-${i}`, cx - hw + 0.5, top + i, 1, 0.5, hi, { opacity: 0.5 }));
    }
  });
  return <g>{out}</g>;
}

/** Struktura kamene na hradu: drobné cihly a skvrny v půl-pixelech. */
function castleStone(): Node {
  const r = rng(404);
  const out: Node[] = [];
  const zones: [number, number, number, number][] = [[228, 50, 34, 10], [222, 40, 9, 20], [238, 31, 14, 29], [258, 42, 9, 18], [212, 50, 7, 20]];
  zones.forEach(([x0, y0, w, h], zi) => {
    for (let i = 0; i < w * h * 0.5; i++) {
      const x = Math.round((x0 + r() * w) * 2) / 2;
      const y = Math.round((y0 + r() * h) * 2) / 2;
      const c = r();
      out.push(rect(`cs${zi}-${i}`, x, y, c > 0.5 ? 1 : 0.5, 0.5, c > 0.66 ? "#4a44a0" : c > 0.33 ? "#1c1950" : "#38337e", { opacity: 0.5 }));
    }
    for (let y = y0 + 2; y < y0 + h; y += 3) out.push(rect(`cj${zi}-${y}`, x0, y, w, 0.5, "#1a1748", { opacity: 0.55 }));
  });
  return <g>{out}</g>;
}

/** Listí koruny velkého stromu a zrnitost kmene. */
function leafDetail(): Node {
  const r = rng(909);
  const out: Node[] = [];
  const crowns: [number, number, number][] = [[306, 20, 14], [287, 28, 10], [319, 32, 11], [296, 38, 8], [313, 42, 8], [282, 36, 6]];
  for (let i = 0; i < 260; i++) {
    const [cx, cy, rad] = crowns[i % crowns.length];
    const a = r() * Math.PI * 2;
    const d = rad * Math.sqrt(r());
    const x = Math.round((cx + Math.cos(a) * d) * 2) / 2;
    const y = Math.round((cy + Math.sin(a) * d) * 2) / 2;
    const light = y < cy - rad * 0.25;
    out.push(rect(`lv${i}`, x, y, 1, 0.5, light ? (i % 2 ? "#4a9a82" : "#2f7a6a") : i % 2 ? "#0a2230" : "#123a46", { opacity: 0.8 }));
  }
  for (let y = 36; y < 86; y += 1.5) out.push(rect(`bk${y}`, 300 + (r() > 0.5 ? 0.5 : 0), y, 0.5, 1 + r() * 2, "#5a4568", { opacity: 0.6 }));
  return <g>{out}</g>;
}

/** Jemná tráva ve dvojnásobném rozlišení podél země. */
function fineGrass(): Node {
  const r = rng(1234);
  const out: Node[] = [];
  for (let x = 0; x < W; x += 0.5) {
    if (r() > 0.55) continue;
    const h = 1 + r() * (x > 150 ? 3.5 : 2);
    out.push(rect(`fgr${x}`, x, GROUND - h + 1, 0.5, h, r() > 0.5 ? "#2e6a5c" : "#1d4a46", { opacity: 0.9 }));
  }
  return <g>{out}</g>;
}

/* ---------- Třetí vrstva detailů ---------- */

/** Vzdálený hřeben v mlze: plynulý polygon pod ostrými horami. */
function farRidge(): Node {
  const pts: string[] = [`0,76`];
  for (let x = 0; x <= W; x += 4) pts.push(`${x},${(52 + Math.sin(x * 0.035) * 6 + Math.sin(x * 0.09 + 1) * 3).toFixed(1)}`);
  pts.push(`${W},76`);
  return <polygon points={pts.join(" ")} fill="#3a3290" opacity={0.42} />;
}

/** Šindele na střechách hradu a stanu: jemné vodorovné spáry. */
function shingles(): Node {
  const out: Node[] = [];
  const roofs: [number, number, number, number, string][] = [[221, 11, 31, 41, "a"], [236, 18, 20, 32, "b"], [257, 11, 34, 43, "c"], [211, 9, 42, 51, "d"], [203, 20, 72, 86, "e"]];
  roofs.forEach(([x0, w, apex, base, id]) => {
    const cx = x0 + w / 2;
    const rows = base - apex;
    for (let y = apex + 3; y < base - 1; y += 2) {
      const hw = ((y - apex + 1) / rows) * (w / 2);
      out.push(rect(`sh${id}${y}`, cx - hw, y + 0.5, hw * 2, 0.5, "#241a78", { opacity: 0.55 }));
      for (let x = cx - hw + 1; x < cx + hw - 1; x += 3) out.push(rect(`shj${id}${y}-${x}`, x, y - 1, 0.5, 1.5, "#241a78", { opacity: 0.4 }));
    }
  });
  return <g>{out}</g>;
}

/** Oblouková okna, vitráž, komín s kouřem a vlající praporek. */
function castleFinish(): Node {
  return (
    <g>
      {rect("ar1", 241, 35, 2, 1, "#ffe08b")}
      {rect("ar2", 247, 35, 2, 1, "#ffe08b")}
      {rect("mu1", 242, 37, 1, 3, "#1a1640")}
      {rect("mu2", 248, 37, 1, 3, "#1a1640")}
      {rect("sg1", 244, 43, 2, 1, "#ff6fa8")}
      {rect("sg2", 244, 44, 2, 1, "#5ab8ff")}
      {rect("sg3", 244, 45, 2, 1, "#7cf0d0")}
      {rect("ck", 246, 28, 2, 3, "#33287a")}
      <g className="dash-hero-smoke">{rect("cks", 246.5, 25, 1, 1, "#b7a2ff", { opacity: 0.7 })}</g>
      <g className="dash-hero-smoke" style={{ animationDelay: "-1.6s" }}>{rect("cks2", 247, 25, 1, 1, "#b7a2ff", { opacity: 0.5 })}</g>
      <g className="dash-hero-frame-b-slow">{rect("fw1", 250, 15, 1, 1, "#ff8a6b")}{rect("fw2", 250, 16, 1, 1, "#ff8a6b")}</g>
      <g className="dash-hero-frame-a-slow">{rect("fw3", 250, 16, 1, 1, "#ff8a6b")}{rect("fw4", 250, 17, 1, 1, "#ff8a6b")}</g>
    </g>
  );
}

const FERN = ["..G.G..", ".GgGgG.", "GgG.GgG", ".G...G."];

/** Vodopád: mokrý lesk, boční praménky, popínavé rostliny na útesu, kapradí a mechem obrostlé balvany. */
function waterfallDetail(): Node {
  const r = rng(2024);
  const out: Node[] = [];
  out.push(rect("wsh", 181, 48, 4, 33, "url(#dg-water)", { opacity: 0.45 }));
  [[170, 56, 24], [196, 60, 20], [174, 62, 18]].forEach(([x, y, h], i) => {
    out.push(rect(`tr${i}`, x, y, 1, h, "#9fd0ff", { opacity: 0.55 }));
    out.push(<g key={`trb${i}`} className="dash-hero-wfB">{rect(`trbb${i}`, x, y + 3, 1, 3, "#e4f3ff", { opacity: 0.9 })}{rect(`trbc${i}`, x, y + 11, 1, 3, "#e4f3ff", { opacity: 0.9 })}</g>);
  });
  for (let i = 0; i < 18; i++) {
    const x = 165 + Math.floor(r() * 36);
    if (x > 178 && x < 188) continue;
    const y = 49 + Math.floor(r() * 3);
    const len = 3 + Math.floor(r() * 8);
    out.push(rect(`vn${i}`, x, y, 0.5, len, "#2f6a52"));
    for (let k = 1; k < len; k += 2) out.push(rect(`vl${i}-${k}`, x + (k % 4 ? 0.5 : -0.5), y + k, 1, 0.5, "#3f8a68"));
  }
  out.push(...sprite("fn1", FERN, 163, 79), ...sprite("fn2", FERN, 194, 79), ...sprite("fn3", FERN, 158, 82));
  [[186, 83, 5], [168, 85, 4], [192, 85, 4]].forEach(([x, y, rad], i) => {
    out.push(...blob(`bo${i}`, x, y, rad - 1, "#3d4072", GROUND), ...blob(`bm${i}`, x - 1, y - 1, Math.max(1, rad - 3), "#4a4e88", GROUND));
    out.push(rect(`bms${i}`, x - rad + 1, y - rad + 1, rad, 1, "#2e6a5c"));
  });
  // Kruhy na hladině jezírka.
  out.push(<g key="rp1" className="dash-hero-wfA">{rect("rp1a", 175, 83, 6, 1, "#c8e7ff", { opacity: 0.6 })}{rect("rp1b", 186, 84, 5, 1, "#c8e7ff", { opacity: 0.5 })}</g>);
  out.push(<g key="rp2" className="dash-hero-wfB">{rect("rp2a", 173, 84, 8, 1, "#c8e7ff", { opacity: 0.4 })}{rect("rp2b", 185, 82, 7, 1, "#c8e7ff", { opacity: 0.55 })}</g>);
  return <g>{out}</g>;
}

/** Lucerny podél cesty, plot, rozcestník, můstek přes potok a keře s bobulemi. */
function pathDetail(): Node {
  const out: Node[] = [];
  [[237, 66], [255, 72]].forEach(([x, y], i) => {
    out.push(rect(`lp${i}`, x, y, 1, 6, "#3a2a20"), rect(`lpt${i}`, x - 1, y - 2, 3, 2, "#ffc933"), rect(`lph${i}`, x - 1, y - 2, 3, 1, "#ffe08b"), rect(`lpc${i}`, x - 1, y - 3, 3, 1, "#3a2a20"));
  });
  for (let x = 224; x <= 236; x += 4) out.push(rect(`fp${x}`, x, 70, 1, 4, "#6b4a30"), rect(`fps${x}`, x, 70, 1, 1, "#8a6a4a"));
  out.push(rect("fr1", 224, 71, 13, 1, "#3a2a20"), rect("fr2", 224, 73, 13, 1, "#3a2a20"));
  out.push(rect("sp", 200, 76, 1, 10, "#6b4a30"), rect("spa", 198, 77, 6, 2, "#8a6a4a"), rect("spat", 204, 77.5, 1, 1, "#8a6a4a"), rect("spb", 199, 80, 5, 2, "#6b4a30"), rect("spbt", 198, 80.5, 1, 1, "#6b4a30"));
  out.push(rect("brg", 146, 87, 14, 2, "#6b4a30"), rect("brg2", 146, 87, 14, 1, "#8a6a4a"), rect("bgr", 146, 85, 14, 1, "#3a2a20"));
  for (let x = 147; x <= 159; x += 4) out.push(rect(`bgp${x}`, x, 85, 1, 4, "#3a2a20"));
  [[120, 85], [133, 86], [111, 86]].forEach(([x, y], i) => {
    out.push(...blob(`bu${i}`, x, y, 3, "#14343a", GROUND + 1), ...blob(`bul${i}`, x - 1, y - 1, 2, "#1d4a46", GROUND + 1));
    out.push(rect(`bb1${i}`, x - 1, y - 1, 1, 1, "#e5484d"), rect(`bb2${i}`, x + 1, y, 1, 1, "#e5484d"));
  });
  return <g>{out}</g>;
}

/** Popředí: pampelišky, spadané lístky a okvětní plátky na zemi. */
function foregroundExtras(): Node {
  const r = rng(4242);
  const out: Node[] = [];
  for (let i = 0; i < 7; i++) {
    const x = 110 + Math.floor(r() * 200);
    const y = H - 9 - Math.floor(r() * 3);
    out.push(rect(`ds${i}`, x, y, 0.5, 9, "#10261f"), rect(`dh${i}`, x - 1, y, 3, 1, "#c8d0ff", { opacity: 0.55 }), rect(`dh2${i}`, x, y - 1, 1, 3, "#c8d0ff", { opacity: 0.55 }), rect(`dc${i}`, x, y, 1, 1, "#ffffff"));
    for (let k = 0; k < 6; k++) out.push(rect(`dd${i}${k}`, x + Math.cos(k) * 3, y + Math.sin(k) * 3, 0.5, 0.5, "#e8eaff", { opacity: 0.6 }));
  }
  for (let i = 0; i < 40; i++) {
    const x = 90 + r() * 230;
    const y = GROUND + 2 + r() * 8;
    out.push(rect(`lf${i}`, Math.round(x * 2) / 2, Math.round(y * 2) / 2, 1, 0.5, i % 3 ? "#8a4a30" : i % 3 === 1 ? "#ff6fa8" : "#c9890f", { opacity: 0.6 }));
  }
  return <g>{out}</g>;
}

const SCENE: Node = (
  <>
    {glowDefs()}
    {sky()}
    {aurora()}
    {microStars()}
    {stars()}
    {milkyWay()}
    {constellations()}
    {moon()}
    {moonDetail()}
    {clouds()}
    {moonRays()}
    {farRidge()}
    {mountainsFine()}
    {hills()}
    {fog()}
    {forest("ft", FAR_TREES, 76, "#141b42")}
    {treeFringe("ft", FAR_TREES, 76, "#141b42", "#232a66")}
    {castle()}
    {castleDetail()}
    {castleStone()}
    {shingles()}
    {castleFinish()}
    {waterfall()}
    {waterfallDetail()}
    {forest("nt", NEAR_TREES, GROUND, "#0b1729")}
    {treeFringe("nt", NEAR_TREES, GROUND, "#0b1729", "#16304a")}
    {village()}
    {bigTree()}
    {leafDetail()}
    {owl()}
    {ground()}
    {fineGrass()}
    {campDetail()}
    {pathDetail()}
    {campfire()}
    <g>{sprite("rb", ROBOT, 236, 73)}</g>
    <g>{sprite("ct", CAT, 268, 73)}</g>
    {creatureLife()}
    {foregroundGrass()}
    {foregroundExtras()}
    {softGlows()}
  </>
);

export function DashHeroScene({ className }: { className?: string }) {
  return (
    <div className={"dash-hero-scene " + (className ?? "")} aria-hidden>
      <svg
        className="dash-hero-svg"
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="xMaxYMax slice"
        shapeRendering="geometricPrecision"
        focusable="false"
      >
        <g filter="url(#dg-soft)">{SCENE}</g>
      </svg>
      <div className="dash-hero-shade" />
    </div>
  );
}
