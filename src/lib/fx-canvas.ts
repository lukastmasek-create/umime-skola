// Sdílené pomůcky pro dekorativní 2D canvasy (světlušky, hvězdy, jiskry).
// Jeden rAF cyklus na canvas, pohyb podle uplynulého času (dt v sekundách, stejná rychlost při 60 i 144 Hz),
// pauza mimo obrazovku (IntersectionObserver) i ve skrytém panelu, změna velikosti přes ResizeObserver,
// omezené DPR a bez čtení rozložení uvnitř smyčky. Při omezení pohybu (systém nebo data-motion="off")
// se vykreslí jen jeden klidný snímek a smyčka neběží.

import { prefersReducedMotion } from "@/lib/motion";

/** Paleta webu pro částice: zlatá, korálová, nebeská, mátová, fialová a krémová. */
export const FX_PALETTE = {
  gold: "#ffc933",
  coral: "#ff8a6b",
  sky: "#8fd0ff",
  mint: "#7ee0b0",
  violet: "#b49cff",
  cream: "#fff2d4",
  navy: "#071426",
} as const;

export type LoopSize = { w: number; h: number; dpr: number };

export type CanvasLoopOptions = {
  canvas: HTMLCanvasElement;
  /** Prvek, jehož rozměry canvas kopíruje a jehož viditelnost se hlídá (výchozí: rodič canvasu). */
  host?: HTMLElement | null;
  /** Horní mez devicePixelRatio (např. 2, pro celoobrazovkové vrstvy 1.5). */
  maxDpr?: number;
  /** Pevné měřítko místo DPR: 1/3 znamená jeden pixel canvasu na 3 CSS px (pixel-art, zvětší se přes image-rendering). */
  pixelScale?: number;
  /** Okraj pro IntersectionObserver, aby se smyčka rozběhla kousek před vjezdem do obrazu. */
  rootMargin?: string;
  /** Volá se po každé změně velikosti (už s novými rozměry bitmapy). */
  resize: (size: LoopSize) => void;
  /** Jeden snímek. dt v sekundách (omezeno na 1/20 s), t = čas od startu v sekundách, still = bez pohybu. */
  draw: (dt: number, t: number, still: boolean) => void;
};

/** Spustí řízenou smyčku kreslení. Vrací úklidovou funkci. */
export function runCanvasLoop(o: CanvasLoopOptions): () => void {
  const { canvas } = o;
  const host = o.host ?? canvas.parentElement ?? canvas;
  const root = document.documentElement;
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  let raf = 0;
  let last = 0;
  let clock = 0;
  let onScreen = true;
  let still = prefersReducedMotion(media);
  let backdropPaused = root.hasAttribute("data-cookie-notice-open");
  let disposed = false;
  let measured = false;

  const running = () => !disposed && onScreen && !still && !backdropPaused && !document.hidden && measured;

  const frame = (now: number) => {
    raf = 0;
    if (!running()) return;
    const dt = last ? Math.min(0.05, Math.max(0, (now - last) / 1000)) : 1 / 60;
    last = now;
    clock += dt;
    o.draw(dt, clock, false);
    raf = requestAnimationFrame(frame);
  };
  const start = () => {
    if (raf || !running()) return;
    last = 0;
    raf = requestAnimationFrame(frame);
  };
  const stop = () => {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  };
  const drawStill = () => {
    if (!disposed && measured) o.draw(0, clock, true);
  };

  const applySize = (cssW: number, cssH: number) => {
    const w = Math.max(1, cssW);
    const h = Math.max(1, cssH);
    let dpr: number;
    if (o.pixelScale) dpr = o.pixelScale;
    else dpr = Math.min(window.devicePixelRatio || 1, o.maxDpr ?? 2);
    const bw = Math.max(1, Math.ceil(w * dpr));
    const bh = Math.max(1, Math.ceil(h * dpr));
    if (canvas.width !== bw) canvas.width = bw;
    if (canvas.height !== bh) canvas.height = bh;
    measured = true;
    o.resize({ w, h, dpr });
    if (still || backdropPaused || !onScreen) drawStill();
    else {
      // po změně bitmapy je canvas prázdný: hned dokreslit, ať nebliká
      o.draw(0, clock, false);
      start();
    }
  };

  const ro = new ResizeObserver((entries) => {
    const e = entries[entries.length - 1];
    const box = e.contentBoxSize?.[0];
    if (box) applySize(box.inlineSize, box.blockSize);
    else applySize(e.contentRect.width, e.contentRect.height);
  });
  ro.observe(host);

  const io = new IntersectionObserver(
    ([e]) => {
      onScreen = e.isIntersecting;
      if (onScreen) start();
      else stop();
    },
    { rootMargin: o.rootMargin ?? "120px 0px" },
  );
  io.observe(host);

  const onVisibility = () => {
    if (document.hidden) stop();
    else start();
  };
  document.addEventListener("visibilitychange", onVisibility);

  const onMotion = () => {
    const next = prefersReducedMotion(media);
    const reducedMotionEnabled = next && !still;
    still = next;
    backdropPaused = root.hasAttribute("data-cookie-notice-open");
    if (still || backdropPaused) stop();
    else start();
    if (reducedMotionEnabled) drawStill();
  };
  media.addEventListener("change", onMotion);
  const mo = new MutationObserver(onMotion);
  mo.observe(root, { attributes: true, attributeFilter: ["data-motion", "data-cookie-notice-open"] });

  return () => {
    disposed = true;
    stop();
    ro.disconnect();
    io.disconnect();
    mo.disconnect();
    media.removeEventListener("change", onMotion);
    document.removeEventListener("visibilitychange", onVisibility);
  };
}

const glowCache = new Map<string, HTMLCanvasElement>();

/**
 * Předkreslená měkká záře (radiální přechod) jedné barvy, 64 × 64 px. Kreslí se přes drawImage s globalAlpha,
 * takže smyčka nevytváří žádné přechody ani řetězce barev. `core` = podíl plného jádra (0..1).
 */
export function glowSprite(rgb: string, core = 0.18): HTMLCanvasElement {
  const key = `${rgb}|${core}`;
  const hit = glowCache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d");
  if (g) {
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, `rgba(${rgb},1)`);
    grad.addColorStop(core, `rgba(${rgb},0.75)`);
    grad.addColorStop(0.45, `rgba(${rgb},0.22)`);
    grad.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
  }
  glowCache.set(key, c);
  return c;
}

/** Deterministický generátor (mulberry32): stejné rozmístění při každém načtení, bez Math.random. */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
