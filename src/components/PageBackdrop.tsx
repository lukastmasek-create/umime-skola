import type { CSSProperties, ReactNode } from "react";
import "@/app/page-backdrops.css";

// Coded (procedural) page backdrops for routes that would otherwise sit on the plain body.
// Pure markup: no hooks and no client JavaScript, so server pages and client views can both use it.
// Place it as the first child of the page's root element. It fills the nearest positioned ancestor
// (normally `main.world`) behind the content, and its scene layer sticks to the viewport while the
// page scrolls. Roots that paint their own background (e.g. `.space-page`) add `pbd-host` and pass
// tone="dark". Styles, theme colours and motion gating live in src/app/page-backdrops.css.

export type PageBackdropVariant = "night-forest" | "starfield" | "blueprint" | "library" | "meadow-dawn" | "arcade";

type PageBackdropProps = {
  variant: PageBackdropVariant;
  /** "dark" keeps the dark palette in the light theme too (for always-dark hosts such as `.space-page`). */
  tone?: "auto" | "dark";
  className?: string;
};

export function PageBackdrop({ variant, tone = "auto", className = "" }: PageBackdropProps) {
  return (
    <div
      className={`pbd pbd--${variant}${className ? ` ${className}` : ""}`}
      data-tone={tone === "dark" ? "dark" : undefined}
      aria-hidden="true"
    >
      <div className="pbd-view">{SCENES[variant]}</div>
    </div>
  );
}

/* ---------- deterministic generators (integer maths only, identical on server and client) ---------- */

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** One stepped pixel pine: a staircase up the left side, a 4px tip, mirrored down the right. */
function pine(cx: number, base: number, h: number, w: number): string {
  const tiers = Math.max(4, Math.round(h / 16));
  const step = Math.max(4, Math.round(h / tiers));
  const left: [number, number][] = [];
  for (let i = 0; i < tiers; i++) {
    const hw = Math.max(3, Math.round((w / 2) * (1 - i / tiers)));
    const y0 = base - i * step;
    left.push([cx - hw, y0], [cx - hw, y0 - step]);
  }
  const top = base - tiers * step;
  left.push([cx - 2, top], [cx - 2, top - 6]);
  const right = left.map(([x, y]) => [2 * cx - x, y] as [number, number]).reverse();
  return `M${[...left, ...right].map(([x, y]) => `${x} ${y}`).join("L")}Z`;
}

function forest(seed: number, count: number, minH: number, maxH: number, base: number, width = 1600): string {
  const r = rng(seed);
  const gap = width / count;
  let d = "";
  for (let i = 0; i < count; i++) {
    const h = Math.round(minH + r() * (maxH - minH));
    const cx = Math.round(i * gap + r() * gap * 0.8);
    d += pine(cx, base, h, Math.round(h * (0.5 + r() * 0.16)));
  }
  // Ground strip under the trunks, wider than the view box so the slice crop never shows an edge.
  return `${d}M-40 ${base - 2}H${width + 40}V400H-40Z`;
}

/** Stepped rolling hill: random control heights every 160 units, eased and quantised to 8px steps. */
function hill(seed: number, baseY: number, amp: number, width = 1600, height = 320): string {
  const r = rng(seed);
  const ctrl = Array.from({ length: Math.ceil(width / 160) + 2 }, () => r());
  let d = `M-16 ${height}`;
  for (let x = -16; x <= width + 16; x += 16) {
    const p = (x + 16) / 160;
    const i = Math.floor(p);
    const t = p - i;
    const e = t * t * (3 - 2 * t);
    const v = ctrl[i] + (ctrl[i + 1] - ctrl[i]) * e;
    const y = Math.round((baseY - amp * v) / 8) * 8;
    d += `V${y}H${x + 16}`;
  }
  return `${d}V${height}Z`;
}

/** Shelf of pixel book spines, grouped by colour so the SVG stays at five paths. */
function shelf(seed: number, width = 1600, base = 200): string[] {
  const r = rng(seed);
  const groups = ["", "", "", "", ""];
  let x = -8;
  while (x < width + 8) {
    const w = 10 + Math.round(r() * 14);
    const h = 44 + Math.round(r() * 52);
    const tilt = r() > 0.92;
    const g = Math.floor(r() * groups.length);
    groups[g] += tilt ? `M${x} ${base}h${w}l${Math.round(h * 0.3)} -${h}h-${w}Z` : `M${x} ${base}h${w}v-${h}h-${w}Z`;
    x += w + (tilt ? Math.round(h * 0.3) : 0) + 2 + Math.round(r() * 3);
  }
  return groups;
}

const NF_FAR = forest(11, 26, 70, 130, 252);
const NF_NEAR = forest(29, 15, 120, 210, 268);
const MD_HILLS = [hill(5, 214, 70), hill(17, 250, 60), hill(23, 290, 46)];
const LB_BOOKS = shelf(41);

/* ---------- small helpers ---------- */

type Spot = readonly [x: number, y: number, delay: number, duration: number, wide?: 1];

function at([x, y, delay, duration]: Spot, extra?: Record<string, string>): CSSProperties {
  return { "--x": `${x}%`, "--y": `${y}%`, "--d": `${-delay}s`, "--t": `${duration}s`, ...extra } as CSSProperties;
}

const CLOUD = "M16 24h8v-8h8V8h24V0h24v8h8v8h16v8h8v8H8v-8h8z";
const SPARK = "M3 0h2v3h3v2H5v3H3V5H0V3h3z";
const COIN = "M2 0h4v1h1v1h1v4H7v1H6v1H2V7H1V6H0V2h1V1h1z";
const MOON = "M5 0h6v1h2v1h1v1h1v2h1v6h-1v2h-1v1h-1v1h-2v1H5v-1H3v-1H2v-1H1v-2H0V5h1V3h1V2h1V1h2z";

function Stars() {
  return (
    <>
      <span className="pbd-stars pbd-stars--a" />
      <span className="pbd-stars pbd-stars--b" />
    </>
  );
}

function Fireflies({ spots }: { spots: readonly Spot[] }) {
  return (
    <>
      {spots.map((s, i) => (
        <span key={i} className="pbd-fly" data-wide={s[4] ? "" : undefined} style={at(s, { "--dx": `${(i % 3) * 14 - 14}px`, "--dy": `${-18 - (i % 4) * 8}px` })} />
      ))}
    </>
  );
}

function Cube({ spot, tone }: { spot: Spot; tone: "violet" | "blue" | "mint" | "gold" }) {
  return (
    <svg className={`pbd-cube pbd-cube--${tone}`} data-wide={spot[4] ? "" : undefined} style={at(spot)} viewBox="0 0 40 46">
      <path className="pbd-cube-top" d="M20 2 38 12 20 22 2 12Z" />
      <path className="pbd-cube-left" d="M2 12 20 22v22L2 34Z" />
      <path className="pbd-cube-right" d="M20 22 38 12v22L20 44Z" />
      <path className="pbd-cube-edge" d="M20 2 38 12v22L20 44 2 34V12Zm0 20v22M2 12l18 10 18-10" />
    </svg>
  );
}

/* ---------- scenes ---------- */

const FOREST_FLIES: readonly Spot[] = [
  [8, 62, 0, 11], [19, 74, 3, 13], [31, 58, 6, 12, 1], [46, 70, 2, 14], [58, 63, 8, 11, 1],
  [67, 78, 4, 13], [79, 60, 7, 12], [90, 72, 1, 14, 1], [38, 84, 9, 12, 1],
];

const nightForest: ReactNode = (
  <>
    <span className="pbd-glow" />
    <Stars />
    <svg className="pbd-moon" viewBox="0 0 16 16" shapeRendering="crispEdges">
      <path d={MOON} />
      <path className="pbd-moon-crater" d="M5 4h2v2H5zm5 5h2v2h-2zM6 10h1v1H6z" />
    </svg>
    <span className="pbd-fog" />
    <svg className="pbd-land" viewBox="0 0 1600 300" preserveAspectRatio="xMidYMax slice" shapeRendering="crispEdges">
      <path className="pbd-far" d={NF_FAR} />
      <path className="pbd-near" d={NF_NEAR} />
    </svg>
    <Fireflies spots={FOREST_FLIES} />
  </>
);

const starfield: ReactNode = (
  <>
    <span className="pbd-glow" />
    <span className="pbd-aurora pbd-aurora--a" />
    <span className="pbd-aurora pbd-aurora--b" />
    <Stars />
    <svg className="pbd-planet" viewBox="-8 -4 32 24" shapeRendering="crispEdges">
      <path className="pbd-planet-body" d="M5 0h6v1h2v1h1v1h1v2h1v6h-1v2h-1v1h-1v1h-2v1H5v-1H3v-1H2v-1H1v-2H0V5h1V3h1V2h1V1h2z" />
      <path className="pbd-planet-shade" d="M11 1h2v1h1v1h1v2h1v6h-1v2h-1v1h-1v1h-2v1H9v-2h2v-2h1V7h-1V3h-1V1z" />
      <path className="pbd-planet-ring" d="M-6 8h28v2H-6z" />
    </svg>
    <span className="pbd-shoot" style={at([78, 10, 0, 13])} />
    <span className="pbd-shoot" data-wide="" style={at([42, 6, 6, 17])} />
    <Fireflies spots={[[14, 30, 0, 12], [72, 48, 5, 14, 1], [36, 66, 9, 13]]} />
  </>
);

const blueprint: ReactNode = (
  <>
    <span className="pbd-glow" />
    <span className="pbd-ruler" />
    <svg className="pbd-compass" viewBox="0 0 200 200" data-wide="">
      <circle cx="100" cy="100" r="92" />
      <circle cx="100" cy="100" r="60" strokeDasharray="6 8" />
      <path d="M100 0v200M0 100h200M35 35l130 130M165 35 35 165" />
    </svg>
    <span className="pbd-scan" />
    <Cube spot={[9, 22, 0, 9]} tone="violet" />
    <Cube spot={[84, 16, 3, 11]} tone="blue" />
    <Cube spot={[70, 62, 5, 10, 1]} tone="mint" />
    <Cube spot={[18, 70, 2, 12, 1]} tone="gold" />
    <Cube spot={[48, 84, 7, 10, 1]} tone="blue" />
    <Cube spot={[93, 78, 4, 13]} tone="violet" />
  </>
);

const GLYPHS: readonly [string, Spot][] = [
  ["A", [7, 24, 0, 18]], ["π", [22, 62, 5, 21]], ["?", [88, 30, 9, 19]], ["ž", [76, 70, 3, 22, 1]],
  ["Σ", [55, 18, 12, 20, 1]], ["§", [37, 82, 7, 23, 1]], ["√", [94, 56, 14, 18]], ["Ω", [14, 88, 10, 24, 1]],
];

const library: ReactNode = (
  <>
    <span className="pbd-glow" />
    <span className="pbd-lamp" />
    {GLYPHS.map(([g, s], i) => (
      <span key={i} className="pbd-glyph" data-wide={s[4] ? "" : undefined} style={at(s)}>
        {g}
      </span>
    ))}
    <svg className="pbd-shelf" viewBox="0 0 1600 220" preserveAspectRatio="xMidYMax slice" shapeRendering="crispEdges">
      {LB_BOOKS.map((d, i) => (
        <path key={i} className={`pbd-book pbd-book--${i}`} d={d} />
      ))}
      <path className="pbd-board" d="M-40 200H1640v20H-40z" />
    </svg>
    <Fireflies spots={[[30, 40, 2, 15], [64, 52, 8, 13, 1], [82, 20, 5, 16, 1]]} />
  </>
);

const CLOUDS: readonly Spot[] = [[6, 14, 0, 48], [40, 8, 20, 64, 1], [70, 22, 35, 56]];

const meadowDawn: ReactNode = (
  <>
    <span className="pbd-glow" />
    <Stars />
    <span className="pbd-sun" />
    {CLOUDS.map((s, i) => (
      <svg key={i} className="pbd-cloud" data-wide={s[4] ? "" : undefined} style={at(s)} viewBox="0 0 112 32" shapeRendering="crispEdges">
        <path d={CLOUD} />
      </svg>
    ))}
    <svg className="pbd-hills" viewBox="0 0 1600 320" preserveAspectRatio="xMidYMax slice" shapeRendering="crispEdges">
      <path className="pbd-hill pbd-hill--1" d={MD_HILLS[0]} />
      <path className="pbd-hill pbd-hill--2" d={MD_HILLS[1]} />
      <path className="pbd-hill pbd-hill--3" d={MD_HILLS[2]} />
      <path className="pbd-flowers pbd-flowers--a" d="M120 300h4v4h-4zm260 -8h4v4h-4zm310 12h4v4h-4zm420 -6h4v4h-4zm300 4h4v4h-4z" />
      <path className="pbd-flowers pbd-flowers--b" d="M210 306h4v4h-4zm330 -4h4v4h-4zm380 2h4v4h-4zm260 -6h4v4h-4zm250 8h4v4h-4z" />
    </svg>
    <Fireflies spots={[[12, 70, 0, 12], [34, 78, 4, 14, 1], [61, 72, 8, 13], [86, 80, 2, 12, 1]]} />
  </>
);

const PIXELS: readonly Spot[] = [[10, 26, 0, 7], [86, 20, 2, 8], [24, 54, 4, 9, 1], [74, 48, 1, 7, 1]];

const arcade: ReactNode = (
  <>
    <span className="pbd-glow" />
    <Stars />
    <span className="pbd-sun" />
    <span className="pbd-floor">
      <span className="pbd-floor-grid" />
    </span>
    <span className="pbd-horizon" />
    {PIXELS.map((s, i) => (
      <svg key={i} className={i % 2 ? "pbd-pixel pbd-pixel--coin" : "pbd-pixel pbd-pixel--spark"} data-wide={s[4] ? "" : undefined} style={at(s)} viewBox="0 0 8 8" shapeRendering="crispEdges">
        <path d={i % 2 ? COIN : SPARK} />
        {i % 2 ? <path className="pbd-coin-mark" d="M3 2h2v4H3z" /> : null}
      </svg>
    ))}
  </>
);

const SCENES: Record<PageBackdropVariant, ReactNode> = {
  "night-forest": nightForest,
  starfield,
  blueprint,
  library,
  "meadow-dawn": meadowDawn,
  arcade,
};
