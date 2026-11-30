import type { CSSProperties } from "react";

// Dekorativní „živé“ vrstvy úvodní scény a pozadí sekcí (vše aria-hidden, bez textu).
// Pozice jsou deterministické (seedovaný generátor), aby se serverový a klientský HTML shodovaly.
// Styly a animace jsou ve fx-scenery.css; při reduced-motion / data-motion="off" zůstanou statické.

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const r2 = (n: number) => Math.round(n * 100) / 100;
type Vars = CSSProperties & Record<`--${string}`, string>;

// Hvězdy na obloze (souřadnice v % obrázku 1672×941).
const STARS = (() => {
  const r = rng(7);
  return Array.from({ length: 16 }, () => ({
    x: r2(34 + r() * 64),
    y: r2(2 + r() * 24),
    d: r2(2.2 + r() * 3.4),
    delay: r2(-r() * 6),
    big: r() > 0.7,
  }));
})();

// Odlesky na řece (v % obrázku).
const GLINTS = [
  { x: 61, y: 86 }, { x: 66, y: 82.5 }, { x: 72, y: 88 }, { x: 77, y: 84 }, { x: 84, y: 89 }, { x: 90, y: 85.5 }, { x: 69, y: 91 },
];

const FIREFLIES = (() => {
  const r = rng(42);
  return Array.from({ length: 20 }, () => ({
    x: r2(2 + r() * 96),
    y: r2(38 + r() * 58),
    dx: Math.round(-40 + r() * 80),
    dy: Math.round(-70 - r() * 60),
    d: r2(7 + r() * 9),
    b: r2(1.6 + r() * 2.4),
    delay: r2(-r() * 16),
    s: r() > 0.75 ? 4 : 3,
    hue: r() > 0.8 ? "v" : r() > 0.5 ? "m" : "g",
  }));
})();

const MOTES = (() => {
  const r = rng(1337);
  return Array.from({ length: 26 }, () => ({
    x: r2(r() * 100),
    y: r2(6 + r() * 90),
    dx: Math.round(-50 + r() * 100),
    rise: Math.round(180 + r() * 260),
    d: r2(10 + r() * 12),
    delay: r2(-r() * 22),
    s: r() > 0.7 ? 4 : 3,
    hue: r() > 0.66 ? "v" : r() > 0.4 ? "m" : "g",
  }));
})();

/** Vrstva svázaná s ořezem obrázku (object-fit: cover): lucerna, slunce, vodopády, hvězdy, odlesky. */
export function HeroScenery() {
  return (
    <div className="uh-scn-stage">
      <span className="uh-scn-sweep" />
      <span className="uh-scn-stars">
        {STARS.map((s, i) => (
          <i
            key={i}
            className={s.big ? "is-big" : undefined}
            style={{ left: `${s.x}%`, top: `${s.y}%`, "--d": `${s.d}s`, "--dl": `${s.delay}s` } as Vars}
          />
        ))}
      </span>
      <span className="uh-scn-sun" />
      <span className="uh-scn-lantern"><span /></span>
      <span className="uh-scn-antenna" />
      <span className="uh-scn-castle" />
      <span className="uh-scn-fall uh-scn-fall-a"><span /></span>
      <span className="uh-scn-fall uh-scn-fall-b"><span /></span>
      <span className="uh-scn-glints">
        {GLINTS.map((g, i) => (
          <i key={i} style={{ left: `${g.x}%`, top: `${g.y}%`, "--dl": `${-i * 0.7}s` } as Vars} />
        ))}
      </span>
    </div>
  );
}

/** Volně poletující světlušky přes celý hero (posun myší má vlastní hloubku). */
export function HeroFireflies() {
  return (
    <div className="uh-scn-flies">
      {FIREFLIES.map((f, i) => (
        <i
          key={i}
          className={`uh-fly uh-fly-${f.hue}`}
          style={{
            left: `${f.x}%`, top: `${f.y}%`, width: f.s, height: f.s,
            "--dx": `${f.dx}px`, "--dy": `${f.dy}px`, "--d": `${f.d}s`, "--b": `${f.b}s`, "--dl": `${f.delay}s`,
          } as Vars}
        />
      ))}
    </div>
  );
}

/** Stoupající světélka a barevné záře za panely sekcí (uvnitř .uh-backdrop). */
export function WorldMotes() {
  return (
    <>
      <span className="uh-world-glows">
        <i className="uh-wg uh-wg-v" style={{ top: "6%", left: "-12%" }} />
        <i className="uh-wg uh-wg-g" style={{ top: "22%", right: "-14%" }} />
        <i className="uh-wg uh-wg-v" style={{ top: "46%", right: "-10%" }} />
        <i className="uh-wg uh-wg-g" style={{ top: "62%", left: "-14%" }} />
        <i className="uh-wg uh-wg-v" style={{ top: "82%", left: "30%" }} />
      </span>
      <span className="uh-world-motes">
        {MOTES.map((m, i) => (
          <i
            key={i}
            className={`uh-fly uh-mote uh-fly-${m.hue}`}
            style={{
              left: `${m.x}%`, top: `${m.y}%`, width: m.s, height: m.s,
              "--dx": `${m.dx}px`, "--rise": `${-m.rise}px`, "--d": `${m.d}s`, "--dl": `${m.delay}s`,
            } as Vars}
          />
        ))}
      </span>
    </>
  );
}
