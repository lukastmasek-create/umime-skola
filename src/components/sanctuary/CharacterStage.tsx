"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import "./stage.css";
import { ProfileAvatar } from "@/components/ProfileAvatar";
import { ProfileBanner, profileBannerBackground } from "@/components/ProfileBanner";
import type { StageView } from "@/components/stage-view";
import { STAGE_ZOOM_MAX, STAGE_ZOOM_MIN } from "@/components/stage-view";
import { EMPTY_CUSTOM, type AvatarParts, type Slot } from "@/lib/avatar-custom";
import { BANNERS, isFrameId } from "@/lib/cosmetics";
import type { Appearance } from "@/lib/appearance-draft";
import { QUALITY_SETTINGS, type Quality } from "@/lib/hud-prefs";
import { prefersReducedMotion } from "@/lib/motion";
import { getStageText } from "@/i18n/sanctuary-stage";
import type { Locale } from "@/i18n/config";

const ZOOM_STEP = 0.15;
const ROTATE_STEP = Math.PI / 8;

// Runy na bocích podstavce (úhlové tahy v rámečku 3 × 5).
const RUNES = [
  "M1 0V5M1 1L3 3",
  "M0 0L2 2.5L0 5M2 0V5",
  "M0 0H3L0 5H3",
  "M1.5 0V5M0 1.5L3 3.5",
  "M0 0L3 5M3 0L0 5",
  "M0 5L1.5 0L3 5M0.5 3H2.5",
];

function Icon({ d }: { d: string }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true" focusable="false">
      <path d={d} />
    </svg>
  );
}

// Podstavec je jedno SVG natažené do boxu (preserveAspectRatio none), takže se vždy drží procent scény.
function buildPedestal(tiers: number, uid: string) {
  const RY = 5;
  const SIDE = 8;
  const STEP = 7;
  const first = 47;
  const top = first - STEP * (tiers - 1);
  const minY = top - RY - 1.5;
  const height = 60 - minY;
  const parts = [];
  for (let i = 0; i < tiers; i++) {
    const w = 100 - 15 * i;
    const x0 = (100 - w) / 2;
    const x1 = x0 + w;
    const c = first - STEP * i;
    const isTop = i === tiers - 1;
    parts.push(
      <g key={i}>
        <path d={`M${x0} ${c}V${c + SIDE}A${w / 2} ${RY} 0 0 0 ${x1} ${c + SIDE}V${c}Z`} fill={`url(#${uid}s)`} />
        <path d={`M${x0} ${c}V${c + SIDE}A${w / 2} ${RY} 0 0 0 ${x1} ${c + SIDE}V${c}Z`} fill={`url(#${uid}p)`} opacity="0.5" />
        <ellipse cx="50" cy={c} rx={w / 2} ry={RY} fill={`url(#${uid}t)`} stroke={isTop ? "#f4c76b" : "#6d5aa6"} strokeWidth="1.4" vectorEffect="non-scaling-stroke" />
        {i < 2 && tiers > 1 && RUNES.slice(0, i === 0 ? 6 : 4).map((d, k, all) => {
          const gap = (w - 14) / all.length;
          const x = x0 + 7 + gap * (k + 0.5) - 1.5;
          return (
            <g key={k} transform={`translate(${x} ${c + 1.6}) scale(0.9 0.62)`} fill="none" stroke="#f4c76b" strokeWidth="1.3" vectorEffect="non-scaling-stroke">
              <path className="sx-ped-rune sx-deco" style={{ "--d": `${(k * 0.7 + i * 1.3).toFixed(1)}s` } as CSSProperties} d={d} vectorEffect="non-scaling-stroke" />
            </g>
          );
        })}
      </g>,
    );
  }
  const pedH = height * 0.6;
  const frac = (top - minY) / height;
  const style = { "--ped-h": `${pedH.toFixed(2)}%`, "--face": `${(frac * 100).toFixed(2)}%` } as CSSProperties;
  return {
    feet: 2 + pedH * (1 - frac),
    node: (
      <div className="sx-ped" style={style}>
        <svg className="sx-ped-svg" viewBox={`0 ${minY} 100 ${height}`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id={`${uid}s`} x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="#1c1530" /><stop offset="0.35" stopColor="#4a3f6e" /><stop offset="0.6" stopColor="#3a3059" /><stop offset="1" stopColor="#1a1229" />
            </linearGradient>
            <radialGradient id={`${uid}t`} cx="0.5" cy="0.4" r="0.7">
              <stop offset="0" stopColor="#6f6296" /><stop offset="1" stopColor="#3c3260" />
            </radialGradient>
            <pattern id={`${uid}p`} width="9" height="5" patternUnits="userSpaceOnUse">
              <path d="M0 0H9M0 5H9M0 0V2.5M4.5 2.5V5" stroke="#0c0818" strokeWidth="0.5" fill="none" />
              <rect width="9" height="5" fill="none" />
            </pattern>
          </defs>
          {parts}
        </svg>
        <div className="sx-ped-glow" />
        <div className="sx-ped-cast" />
      </div>
    ),
  };
}

type Props = {
  locale: Locale;
  appearance: Appearance;
  avatarLabel: string;
  icon?: string | null;
  quality: Quality;
  snapshotRef: { current: (() => string | null) | null };
  onParts: (p: AvatarParts) => void;
  transformLabels: { to: string; back: string };
  highlightSlot?: Slot | null;
  loading?: boolean;
  floatingEnabled?: boolean;
};

export function CharacterStage({ locale, appearance, avatarLabel, quality, snapshotRef, onParts, transformLabels, highlightSlot, loading, floatingEnabled }: Props) {
  const t = getStageText(locale);
  const q = QUALITY_SETTINGS[quality];
  const wrapRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  const avatarBoxRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<StageView | null>(null);
  const [zoomUi, setZoomUi] = useState(1);
  const [out, setOut] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const flipFrom = useRef<DOMRect | null>(null);
  const anim = useRef<Animation | null>(null);
  const outRef = useRef(false);

  const floating = out && !dismissed && floatingEnabled !== false && !loading;
  const floatingRef = useRef(floating);
  floatingRef.current = floating;

  // Vzhled se čte z konceptu: avatar, rámeček, vlastní barvy a proměna.
  const frame = isFrameId(appearance.frame) ? appearance.frame : null;
  const custom = appearance.custom[appearance.avatar] ?? EMPTY_CUSTOM;
  const morphStyle = appearance.transition === "auto" ? undefined : appearance.transition;
  const bannerId = appearance.banner && BANNERS[appearance.banner] ? appearance.banner : null;

  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const ped = useMemo(() => buildPedestal(q.pedestalTiers, uid), [q.pedestalTiers, uid]);

  // ---- Zoom a otáčení z tlačítek ----
  const zoomBy = useCallback((delta: number) => {
    const v = viewRef.current;
    if (!v) return;
    v.setZoom(v.getZoom() + delta);
    setZoomUi(v.getZoom());
  }, []);
  const rotate = useCallback((rad: number) => viewRef.current?.rotateBy(rad), []);
  const resetView = useCallback(() => {
    viewRef.current?.reset();
    setZoomUi(1);
  }, []);

  // Kolečko myši přibližuje; preventDefault jen dokud se zoom ještě může změnit, takže na mezích stránka dál rolují.
  useEffect(() => {
    const box = avatarBoxRef.current;
    if (!box) return;
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey || floatingRef.current) return;
      const v = viewRef.current;
      if (!v || e.deltaY === 0) return;
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1;
      const z = v.getZoom();
      const next = Math.min(STAGE_ZOOM_MAX, Math.max(STAGE_ZOOM_MIN, z * Math.exp((-e.deltaY * unit) * 0.0015)));
      if (Math.abs(next - z) < 1e-4) return;
      e.preventDefault();
      v.setZoom(next);
      setZoomUi(next);
    };
    box.addEventListener("wheel", onWheel, { passive: false });
    return () => box.removeEventListener("wheel", onWheel);
  }, [loading]);

  // ---- Plovoucí náhled: tentýž prvek přepnutý na fixní roh ----
  const measure = useCallback(() => {
    flipFrom.current = stageRef.current?.getBoundingClientRect() ?? null;
  }, []);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([e]) => {
        const past = e.intersectionRatio <= 0.1 && e.boundingClientRect.top < 0;
        const back = e.intersectionRatio >= 0.35 || e.boundingClientRect.top >= 0;
        if (past && !outRef.current) {
          outRef.current = true;
          measure();
          setOut(true);
        } else if (back) {
          if (outRef.current) {
            outRef.current = false;
            measure();
            setOut(false);
          }
          setDismissed(false);
        }
      },
      { threshold: [0, 0.1, 0.35] },
    );
    io.observe(wrap);
    return () => io.disconnect();
  }, [measure]);

  // Rozevřený šuplík šatníku malý náhled schová.
  useEffect(() => {
    const check = () => setDrawerOpen(document.querySelector('[data-sx-drawer-open="true"]') !== null);
    check();
    const mo = new MutationObserver(check);
    mo.observe(document.body, { attributes: true, attributeFilter: ["data-sx-drawer-open"], subtree: true });
    return () => mo.disconnect();
  }, []);

  // FLIP: z posledního známého obdélníku do nového jen přes transform (při omezeném pohybu hned).
  useLayoutEffect(() => {
    const from = flipFrom.current;
    flipFrom.current = null;
    const el = stageRef.current;
    if (!from || !el || prefersReducedMotion() || typeof el.animate !== "function") return;
    const to = el.getBoundingClientRect();
    if (!to.width || !to.height || !from.width || !from.height) return;
    anim.current?.cancel();
    anim.current = el.animate(
      [
        { transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})` },
        { transform: "none" },
      ],
      { duration: 380, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
  }, [floating]);
  useEffect(() => () => anim.current?.cancel(), []);

  const dismiss = () => {
    flipFrom.current = null;
    setDismissed(true);
  };
  const scrollBack = () => {
    wrapRef.current?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
  };

  const motes = useMemo(
    () => Array.from({ length: q.particles }, (_, i) => ({
      x: 8 + ((i * 37) % 84),
      y: 4 + ((i * 13) % 34),
      s: 2 + (i % 3),
      t: 10 + (i % 5) * 2.5,
      d: -((i * 1.7) % 12),
      dx: ((i % 5) - 2) * 0.8,
    })),
    [q.particles],
  );

  if (loading) {
    return (
      <div className="sx-stage-wrap" ref={wrapRef}>
        <section className="sx-stage" data-skeleton="true" aria-label={t.stageLabel} aria-busy="true">
          <div className="sx-stage-scene sx-skel" role="status" aria-label={t.loading} />
        </section>
      </div>
    );
  }

  const { feet, node } = ped;
  const useLive = q.liveBackdrop;
  return (
    <div className="sx-stage-wrap" ref={wrapRef}>
      <section
        ref={stageRef}
        className="sx-stage"
        aria-label={t.stageLabel}
        aria-describedby={`${uid}hint`}
        data-floating={floating ? "true" : "false"}
        data-hidden={floating && drawerOpen ? "true" : undefined}
        data-quality={quality}
      >
        <div className="sx-stage-scene" style={{ "--feet": `${feet.toFixed(2)}%` } as CSSProperties}>
          <svg className="sx-stage-env" viewBox="0 0 100 140" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
            <rect width="100" height="140" fill="#0e0922" />
            <path d="M0 140V0h14v140zM86 0h14v140H86z" fill="#171034" />
            <path d="M14 140V58Q14 14 50 4Q86 14 86 58V140" fill="#120b28" stroke="#2d2358" strokeWidth="1.2" />
            <path d="M24 140V62Q24 26 50 16Q76 26 76 62V140" fill="none" stroke="#241b49" strokeWidth="1" />
            <path d="M0 22Q25 12 50 2Q75 12 100 22" fill="none" stroke="#20183f" strokeWidth="0.8" />
            <path d="M0 108H100M0 124H100" stroke="#1a1238" strokeWidth="0.6" />
            <path d="M0 0h6v140H0zM94 0h6v140h-6z" fill="#0a0618" />
            <path d="M0 14h14v3H0zM86 14h14v3H86z" fill="#2d2358" />
          </svg>
          {q.fogLayers >= 1 && <div className="sx-stage-fog sx-deco" />}
          {q.beams && (
            <>
              <div className="sx-stage-beam sx-deco" style={{ "--x": "16%", "--d": "0s" } as CSSProperties} />
              <div className="sx-stage-beam sx-deco" style={{ "--x": "46%", "--d": "-3s" } as CSSProperties} />
              <div className="sx-stage-beam sx-deco" style={{ "--x": "72%", "--d": "-6s" } as CSSProperties} />
            </>
          )}
          <div className="sx-stage-backdrop" role="presentation" aria-hidden="true">
            <div className="sx-stage-backdrop-stone" />
            <div className="sx-stage-backdrop-gold" />
            <div className="sx-stage-window">
              {bannerId ? (
                useLive ? <ProfileBanner id={bannerId} /> : <div className="profile-cover" aria-hidden="true" style={{ "--profile-banner": profileBannerBackground(bannerId) } as CSSProperties} />
              ) : (
                <div className="sx-stage-window-default" />
              )}
            </div>
            <span className="sx-stage-stud" data-p="tl" />
            <span className="sx-stage-stud" data-p="tr" />
          </div>
          <div className="sx-ped-shadow" aria-hidden="true" />
          <div aria-hidden="true" style={{ position: "absolute", inset: 0 }}>{node}</div>
          {q.fogLayers >= 2 && <div className="sx-stage-fog sx-deco" data-layer="front" aria-hidden="true" />}
          {motes.map((m, i) => (
            <span key={i} className="sx-stage-mote sx-deco" aria-hidden="true" style={{ "--x": `${m.x}%`, "--y": `${m.y}%`, "--s": `${m.s}px`, "--t": `${m.t}s`, "--d": `${m.d}s`, "--dx": `${m.dx}rem` } as CSSProperties} />
          ))}
          <div className="sx-stage-spot sx-deco" aria-hidden="true" />
          <div className="sx-stage-avatar" ref={avatarBoxRef}>
            <ProfileAvatar
              id={appearance.avatar}
              label={avatarLabel}
              frame={frame}
              custom={custom}
              onParts={onParts}
              snapshotRef={snapshotRef}
              className="h-full w-full"
              svgSize={140}
              transformLabels={transformLabels}
              morphStyle={morphStyle}
              viewRef={viewRef}
              highlightSlot={highlightSlot}
              maxPixelRatio={q.pixelRatio}
            />
          </div>
          <div className="sx-stage-rim" aria-hidden="true" />
        </div>

        <p id={`${uid}hint`} className="sx-stage-sr sx-stage-hint">{t.hint}</p>
        <div className="sx-stage-bar" role="toolbar" aria-label={t.toolbarLabel}>
          <button type="button" className="sx-btn" data-variant="ghost" aria-label={t.zoomIn} title={t.zoomIn} aria-disabled={zoomUi >= STAGE_ZOOM_MAX - 1e-3} onClick={() => zoomBy(ZOOM_STEP)}>
            <Icon d="M12 5v14M5 12h14" />
          </button>
          <button type="button" className="sx-btn" data-variant="ghost" aria-label={t.zoomOut} title={t.zoomOut} aria-disabled={zoomUi <= STAGE_ZOOM_MIN + 1e-3} onClick={() => zoomBy(-ZOOM_STEP)}>
            <Icon d="M5 12h14" />
          </button>
          <button type="button" className="sx-btn" data-variant="ghost" aria-label={t.rotateLeft} title={t.rotateLeft} onClick={() => rotate(-ROTATE_STEP)}>
            <Icon d="M10 5L4 11l6 6M4 11h10a6 6 0 0 1 6 6" />
          </button>
          <button type="button" className="sx-btn" data-variant="ghost" aria-label={t.rotateRight} title={t.rotateRight} onClick={() => rotate(ROTATE_STEP)}>
            <Icon d="M14 5l6 6-6 6M20 11H10a6 6 0 0 0-6 6" />
          </button>
          <button type="button" className="sx-btn" data-variant="ghost" aria-label={t.resetView} title={t.resetView} onClick={resetView}>
            <Icon d="M4 12a8 8 0 1 0 3-6.2M4 4v5h5" />
          </button>
        </div>

        <button type="button" className="sx-btn sx-stage-float-btn" data-variant="ghost" data-side="back" aria-label={t.floatingBack} title={t.floatingBack} onClick={scrollBack}>
          <Icon d="M12 19V6M6 12l6-6 6 6" />
        </button>
        <button type="button" className="sx-btn sx-stage-float-btn" data-variant="ghost" data-side="close" aria-label={t.floatingClose} title={t.floatingClose} onClick={dismiss}>
          <Icon d="M6 6l12 12M18 6L6 18" />
        </button>
      </section>
    </div>
  );
}
