import { memo, useMemo, type CSSProperties, type ReactNode } from "react";
import type { GameSlug } from "@/lib/games";

// Each landmark is drawn in the same 48×48 pixel tile, lit from the left.
// The scene is decorative. The quiz and the canvas keep exclusive control of input.
type Island = {
  sky: string;
  glow: string;
  stone: string;
  rim: string;
  lamp: string;
  terrain: "towers" | "grove" | "rocks";
  model: ReactNode;
};

const islands: Partial<Record<GameSlug, Island>> = {
  "space-invaders": {
    sky: "#171751", glow: "#9665ee", stone: "#5758b9", rim: "#b1dfff", lamp: "#6ffffb", terrain: "rocks",
    model: <>
      <path d="M4 37h6v-8h4v-9h3v-4h5v-2h10v2h5v4h3v8h3v13H4z" />
      <path fill="var(--stone)" d="M11 31h29v8H11zM16 21h3v-4h5v-1h6v2h4v3h3v5H16z" />
      <path fill="var(--rim)" d="M16 25v-4h3v-4h4v-1h4v2h-4v3h-3v4zM10 28h31v2H10zM7 39h35v1H7z" />
      <path d="M22 26v-5h2v-3h4v-3h4v5h-3v3h-2v3zM27 33h11v6H27z" />
      <g transform="rotate(-32 26 21)">
        <path d="M24 23V12h3V6h12v8h-9v9z" />
        <path fill="var(--rim)" d="M26 8h13v3H26zM35 6h3v9h-3z" />
        <path fill="var(--lamp)" d="M39 7h2v7h-2z" />
      </g>
      <path fill="var(--lamp)" d="M14 33h3v3h-3zM20 33h3v3h-3zM29 34h7v1h-7zM6 22h2v10H6z" />
    </>,
  },
  "pac-man": {
    sky: "#271a49", glow: "#a465ae", stone: "#614795", rim: "#baa2fe", lamp: "#ffd166", terrain: "towers",
    model: <>
      <path d="M7 42V25h5v-5h3v-5h4v-4h3V6h4v5h3v4h4v5h3v5h5v17z" />
      <path fill="var(--stone)" d="M9 40V26h5v-5h3v-5h4v-4h6v4h4v5h3v5h5v14z" />
      <path fill="var(--rim)" d="M7 26v-2h5v-5h4v-5h4v-4h3V6h2v4h-1v3h-3v4h-3v5h-4v5zM6 31h36v2H6zM9 34h3v6H9z" />
      <path d="M16 42v-9h2v-4h3v-2h6v2h3v4h2v9zM18 18h3v-2h6v2h3v6H18z" />
      <path fill="var(--lamp)" d="M20 19h2v-1h4v1h2v4h-8zM21 39v-6h2v-3h2v3h2v6zM9 28h3v2H9zM36 28h3v2h-3z" />
      <path d="M23 18h1v3h2v1h-3z" />
    </>,
  },
  snake: {
    sky: "#073e47", glow: "#79d7ac", stone: "#27857a", rim: "#b6ec8a", lamp: "#ffda65", terrain: "grove",
    model: <>
      <path d="M2 42v-7h4v-6h4v-6h4V11h-2V8h24v3h-2v12h4v6h4v6h4v7z" />
      {[0, 1, 2].map(i => <g key={i} transform={`translate(${10 - 4 * i} ${23 + 6 * i})`}>
        <rect width={28 + 8 * i} height="5" fill="var(--stone)" />
        <rect width={28 + 8 * i} height="2" fill="var(--rim)" />
      </g>)}
      <path fill="var(--stone)" d="M15 12h18v10H15zM12 9h23v2H12z" />
      <path d="M19 11h10v11H19zM19 23h10v6h2v6h2v7H15v-7h2v-6h2z" />
      <path fill="var(--rim)" d="M12 8h24v1H12zM15 13h2v7h-2zM17 39h14v1H17zM18 36h12v1H18zM19 33h10v1H19zM20 30h8v1H20zM21 27h6v1h-6zM22 24h4v1h-4z" />
      <path fill="var(--lamp)" d="M21 16h1v-2h4v2h1v4h-6zM8 31h3v2H8zM37 31h3v2h-3z" />
    </>,
  },
  breakout: {
    sky: "#45275d", glow: "#ef8863", stone: "#8f5365", rim: "#ffcd96", lamp: "#fff28c", terrain: "rocks",
    model: <>
      <path d="M5 42V21h38v21zM23 23V7h2v16z" />
      <path fill="var(--lamp)" d="M25 7h12l-3 3 3 3H25z" />
      <path fill="var(--stone)" d="M15 24h18v16H15z" />
      <path d="M18 42v-9h2v-3h8v3h2v9z" />
      {[3, 32].map(x => <g key={x} transform={`translate(${x} 13)`}>
        <path d="M0 0h3v3h2V0h3v3h2V0h3v8h-1v21H1V8H0z" />
        <path fill="var(--stone)" d="M0 4h13v3H0zM2 9h8v19H2z" />
        <path fill="var(--rim)" d="M0 4h13v1H0zM2 9h2v19H2zM6 19h4v1H6zM4 22h3v1H4z" />
        <path fill="var(--lamp)" d="M5 11h2v5H5z" />
      </g>)}
      <path fill="var(--rim)" d="M16 24h16v2H16z" />
      <path fill="var(--lamp)" d="M22 34h4v7h-4z" />
    </>,
  },
  tetris: {
    sky: "#132e64", glow: "#429be0", stone: "#2e68b0", rim: "#92e6ff", lamp: "#ffc568", terrain: "towers",
    model: <>
      <path d="M12 41V13H4V9h11V5h3v4h24v4H19v28zM34 13h1v8h-1z" />
      <path fill="var(--rim)" d="M4 9h38v1H4zM13 14h2v25h-2z" />
      <path fill="var(--stone)" d="M6 11h4v1H6zM13 11h4v1h-4zM20 11h4v1h-4zM27 11h4v1h-4zM34 11h4v1h-4z" />
      {[[3, 31], [14, 31], [25, 31], [14, 21], [29, 19]].map(([x, y]) => <g key={x + ":" + y} transform={`translate(${x} ${y})`}>
        <path d="M0 0h12v11H0z" />
        <path fill="var(--stone)" d="M1 1h10v8H1z" />
        <path fill="var(--rim)" d="M1 1h10v1H2v6H1z" />
        <path fill="var(--lamp)" d="M4 4h2v2H4zM8 4h1v2H8z" />
      </g>)}
    </>,
  },
  mole: {
    sky: "#53415a", glow: "#ffb461", stone: "#ba5649", rim: "#ffe8a6", lamp: "#ffdb46", terrain: "grove",
    model: <>
      <path d="M10 42V31h2v-9h2v-7h2v-3h4V9h8v3h4v3h2v7h2v9h2v11z" />
      <path fill="var(--stone)" d="M13 39v-9h2v-9h2v-6h4v-3h6v3h4v6h2v9h2v9z" />
      <path fill="var(--rim)" d="M13 39v-9h2v-9h3v9h-1v9zM12 29h24v2H12z" />
      <path d="M20 42v-8h2v-2h4v2h2v8z" />
      <path fill="var(--lamp)" d="M22 24h4v4h-4zM30 33h3v4h-3z" />
      <g transform="translate(24 20)">
        <g className="arcade-mill">
          {[0, 90, 180, 270].map(r => <g key={r} transform={`rotate(${r + 34})`}>
            <path d="M-1 0v-18h7v12H1v6z" />
            <path fill="var(--rim)" d="M0-17h5v3H0zM0-13h5v3H0zM0-9h5v2H0z" />
          </g>)}
          <path fill="var(--lamp)" d="M-2-2h4v4h-4z" />
        </g>
      </g>
    </>,
  },
  ninja: {
    sky: "#3d2049", glow: "#ff7093", stone: "#bb4963", rim: "#ffa492", lamp: "#ffeb95", terrain: "grove",
    model: <>
      <path d="M23 4h2v8h-2z" />
      {[0, 1, 2].map(i => <g key={i} transform={`translate(24 ${9 + 10 * i})`}>
        <rect x={-9 - 2 * i} y="5" width={18 + 4 * i} height="9" />
        <rect x={-8 - 2 * i} y="7" width={16 + 4 * i} height="5" fill="var(--stone)" />
        <path d={`M-3 0h6l9 4h${3 + 3*i}v-2h2v4h-3v1h-${28 + 6*i}v-1h-3v-4h2v2h${3 + 3*i}z`} />
        <path fill="var(--rim)" d={`M-3 0h6l9 4h${3 + 3*i}v1h-${4 + 3*i}l-9-4h-4l-9 4h-${4 + 3*i}v-1h${3 + 3*i}z`} />
        <path fill="var(--lamp)" d="M-6 8h3v3h-3zM-1 8h2v3h-2zM3 8h3v3H3z" />
      </g>)}
    </>,
  },
  minesweeper: {
    sky: "#142d44", glow: "#59b2b2", stone: "#376384", rim: "#8bd9db", lamp: "#ffae50", terrain: "rocks",
    model: <>
      <path d="M4 42v-9l6-6h4V15h4V9h12v6h4v12h4l6 6v9z" />
      <path fill="var(--stone)" d="M6 40v-6l6-6h4V15h16v13h4l6 6v6z" />
      <path d="M12 42V32h3v-4h4v-4h10v4h4v4h3v10zM19 14h10v8H19z" />
      <path fill="var(--rim)" d="M9 42V31h4v-4h4v-4h14v2H18v4h-4v4h-3v9zM15 15h18v2H15zM19 10h10v2H19z" />
      <path fill="var(--lamp)" d="M20 18h8v3h-8zM17 41v-7h3v-4h8v4h3v7zM7 35h2v3H7zM38 35h2v3h-2z" />
      <path d="M20 41v-5h2v-3h4v3h2v5z" />
    </>,
  },
};

// Seeded integer silhouettes: no random hydration differences or work per frame.
function makeBackdrop(theme: Island) {
  let seed = parseInt(theme.sky.slice(1), 16);
  function n(limit: number) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return Math.floor(seed / 4294967296 * limit);
  }

  let stars = "", water = "", ridge = "", bank = "", flecks = "", signal = "";
  for (let i = 0; i < 68; i++) {
    stars += `M${n(320)} ${n(28)}h1v1h-1z`;
    water += `M${n(320)} ${46 + n(17)}h${2 + n(8)}v1h-9z`;
  }
  for (let x = 0; x < 320; x += 3) {
    const y = Math.round(34 + 5 * Math.sin(x / 23) + 4 * Math.cos(x / 8)) - n(4);
    ridge += `M${x} ${y}h3V47h-3z`;
  }
  for (let x = 0; x < 318; x += 6 + n(5)) {
    if (x > 118 && x < 195) continue;
    const h = 6 + n(12);
    const y = 44 - h;
    if (theme.terrain === "grove") {
      bank += `M${x} 45v-${h}h2v${h}zM${x-4} ${y+4}h2v-3h2v-3h3v3h2v3h2v4h-11z`;
      flecks += `M${x-3} ${y+4}h3v-3h1v4h-4z`;
    } else if (theme.terrain === "towers") {
      bank += `M${x} 45v-${h}h2v-2h3v2h2V45z`;
      flecks += `M${x+1} ${y+1}h2v1h-2z`;
    } else {
      bank += `M${x-2} 45l3-${h}h3l4 ${h}z`;
      flecks += `M${x-1} ${y+8}l2-7h2l-3 7z`;
    }
    signal += `M${x + 3} ${41 - n(3)}h2v2h-2z`;
  }
  return { stars, water, ridge, bank, flecks, signal };
}

export const ArcadeLandscape = memo(function ArcadeLandscape({
  game, energy, compact = false,
}: { game: GameSlug; energy: number; compact?: boolean }) {
  const theme = islands[game] ?? islands["space-invaders"]!;
  const scene = useMemo(() => compact ? null : makeBackdrop(theme), [theme, compact]);
  return (
    <svg
      className={compact ? "arcade-crest" : "arcade-landscape"}
      aria-hidden="true" focusable="false"
      viewBox={compact ? "136 2 48 48" : "0 0 320 64"}
      preserveAspectRatio="xMidYMid slice" shapeRendering="crispEdges"
      data-powered={energy >= 1 || undefined}
      style={{
        "--stone": theme.stone, "--rim": theme.rim, "--charge": Math.round(energy * 100) + "%",
        "--light": theme.lamp, backgroundColor: theme.sky,
      } as CSSProperties}
    >
      <path fill={theme.glow} opacity=".35" d="M0 10h320v54H0z" />
      {scene && <>
        <path d="M0 21h320v26H0z" fill={theme.glow} opacity=".53" />
        <path d="M0 32h320v15H0z" fill={theme.glow} />
        <path className="arcade-beams" d="M142 39 85 0h19l41 39zM149 39 121 0h11l19 39zM172 39 190 0h14l-29 39zM179 39 226 0h21l-65 39z" fill={theme.lamp} opacity={energy * .21} />
        <path d={scene.stars} fill="#fff" opacity=".7" />
        <path fill={theme.rim} d="M215 16h3v-3h4v-2h7v2h4v3h2v9h-2v3h-4v2h-7v-2h-4v-3h-3z" />
        <path className="arcade-mist" fill={theme.rim} opacity=".56" d="M42 22h6v-2h5v-2h12v2h4v2h9v2H42zM198 24h9v-2h11v2h22v2h-42zM252 17h6v-2h9v2h4v1h-19z" />
        <path d={scene.ridge} fill={theme.sky} opacity=".48" />
        <path d={scene.bank} fill={theme.sky} />
        <path d={scene.flecks} fill={theme.rim} opacity=".52" />
        <path d={scene.signal} fill="var(--lamp)" />
        <path fill={theme.stone} d="M0 45h320v19H0z" />
        <path fill={theme.rim} opacity=".4" d={scene.water} />
        <path fill="var(--lamp)" opacity=".6" d="M90 47h4v2h-4zM85 50h10v1H85zM91 53h3v1h-3zM214 48h8v1h-8zM219 50h6v1h-6zM216 53h8v1h-8z" />
        <path fill="#10192e" d="M0 48h25v2h9v3h18v2h15v3h23v3h24v3H0zM320 49h-18v4h-25v2h-14v2h-32v3h-14v2h-19v2h122z" />
      </>}
      <g transform="translate(136 3)" fill="#121931">{theme.model}</g>
      <path d="M118 47h8v-3h9v-1h50v1h9v3h8v4h-7v3h-70v-3h-7z" fill="#121931" />
      <path d="M126 45h68v1h-68zM121 48h78v1h-78z" fill={theme.rim} opacity=".7" />
      {scene && <>
        <path fill="var(--lamp)" d="M135 56h18v1h-18zM164 57h22v1h-22zM152 60h16v1h-16z" opacity=".55" />
        {Array.from({ length: 5 }, (_, i) =>
          <path key={i} d={`M${139 + i * 9} 50h6v2h-6z`} fill={energy >= (i + 1) / 5 ? theme.lamp : theme.stone} />
        )}
      </>}
    </svg>
  );
});
