"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, ImageOff, Lock, Pause, Play } from "lucide-react";
import { HudFrame } from "./HudFrame";
import type { SanctuaryProfileData } from "./types";
import { buildShowcaseItems, type ShowcaseItem } from "@/components/ProfileShowcase";
import { AVATARS, isAvatarUnlocked } from "@/lib/avatars";
import { TITLES, isTitleUnlocked } from "@/lib/titles";
import { BANNERS, FRAME_IDS } from "@/lib/cosmetics";
import { getBadgeTier, rewardSrc } from "@/lib/rewards";
import { prefersReducedMotion } from "@/lib/motion";
import { getHudText } from "@/i18n/sanctuary-hud";
import type { Locale } from "@/i18n/config";
import "./hud-cards.css";
import "./reward-surfaces.css";

// Pod tímto počtem pixelů šířky se místo oběžné dráhy použije přizpůsobivá mřížka.
const ORBIT_MIN_WIDTH = 400;
const ORBIT_MAX_SIDE = 576;

// Omezený pohyb: systémové nastavení i přepínač webu (data-motion="off"). Poslouchá obojí.
function subscribeMotion(cb: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-motion"] });
  return () => {
    mq.removeEventListener("change", cb);
    mo.disconnect();
  };
}
const getReduced = () => prefersReducedMotion();
const getReducedServer = () => false;

// Náhled odměny; když se obrázek nenačte, ukáže se neutrální zástupka místo rozbitého obrázku.
function Thumb({ name, size = 256 }: { name: string; size?: number }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <span className="sx-holo-ph" aria-hidden="true">
        <ImageOff size={24} />
      </span>
    );
  }
  return <Image src={rewardSrc(name)} alt="" width={size} height={size} unoptimized onError={() => setFailed(true)} draggable={false} />;
}

export default function HoloGallery({ locale, profile, delay = 0 }: { locale: Locale; profile: SanctuaryProfileData; delay?: number }) {
  const t = getHudText(locale);
  const reduced = useSyncExternalStore(subscribeMotion, getReduced, getReducedServer);
  const [paused, setPaused] = useState(false);
  const [selected, setSelected] = useState(0);
  const [width, setWidth] = useState(0);
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const level = profile.level ?? 1;
  const rank = profile.rank ?? null;
  const unlocks = profile.unlocks;
  const items = useMemo<ShowcaseItem[]>(() => {
    const list = unlocks ?? [];
    const ownedFrames = FRAME_IDS.filter((f) => list.includes(`frame:${f}`)).length;
    const ownedBanners = Object.keys(BANNERS).filter((b) => list.includes(`banner:${b}`)).length;
    return buildShowcaseItems(locale, {
      level,
      rank,
      points: profile.points ?? 0,
      avatars: AVATARS.filter((a) => isAvatarUnlocked(a, level, list)).length,
      titles: TITLES.filter((x) => isTitleUnlocked(x, level, list)).length,
      looks: ownedFrames + ownedBanners,
    });
  }, [locale, level, rank, profile.points, unlocks]);

  // Šířka stage se sleduje ResizeObserverem (jen při změně šířky, výška z ní vychází, takže nevzniká smyčka).
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const w = Math.round(entries[0].contentRect.width);
      setWidth((prev) => (Math.abs(prev - w) >= 1 ? w : prev));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const orbit = width >= ORBIT_MIN_WIDTH;
  const side = Math.min(width, ORBIT_MAX_SIDE);
  // Reserve room for the corners and focus ring when two cards pass diagonally.
  const card = Math.max(56, Math.min(88, Math.floor(side * 0.16)));
  const radius = Math.max(0, Math.round(side / 2 - card * 0.62 - 4));
  const n = items.length;
  const sel = Math.min(selected, n - 1);
  const item = items[sel];

  const select = useCallback(
    (i: number, focus = false) => {
      const next = (i + n) % n;
      setSelected(next);
      if (focus) cardRefs.current[next]?.focus();
    },
    [n],
  );

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    let next: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = sel + 1;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = sel - 1;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = n - 1;
    if (next == null) return;
    e.preventDefault();
    select(next, true);
  }

  // Centrální trofej: skutečný pohár podle pořadí (1.–3. místo), jinak odznak úrovně. Nic se nevymýšlí.
  const cup = rank === 1 ? "pohar_zlato" : rank === 2 ? "pohar_stribro" : rank === 3 ? "pohar_bronz" : null;
  const coreImage = cup ?? `odznak_${getBadgeTier(level).id}`;
  const coreItem = items.find((i) => i.id === (cup ? "trophy" : "badge"));
  const unavailable = profile.degraded || profile.level == null;
  const titleId = "sx-holo-title";
  const detailId = "sx-holo-detail";

  return (
    <HudFrame tone="violet" delay={delay} aria-labelledby={titleId} className="sx-holo">
      <header className="sx-reward-head">
        <div>
          <h2 id={titleId} className="sx-title">{t.galleryTitle}</h2>
          <p className="sx-hc-hint" id="sx-holo-hint">{t.galleryHint}</p>
        </div>
        {/* Always outside the spinning cards, including at the narrowest orbit size. */}
        {coreItem && (
          <p className="sx-holo-core-cap">
            {coreItem.label}
            {coreItem.value ? ` · ${coreItem.value}` : ""}
          </p>
        )}
      </header>
      {unavailable && <p className="sx-notice" data-kind="error" role="status">{t.unavailable}</p>}

      <div
        ref={stageRef}
        className="sx-holo-stage"
        data-mode={orbit ? "orbit" : "grid"}
        data-paused={paused ? "true" : undefined}
        data-static={reduced ? "true" : undefined}
        style={{ ["--side" as string]: `${side}px`, ["--card" as string]: `${card}px`, ["--r" as string]: `${radius}px` }}
      >
        <div className="sx-holo-core">
          <div className="sx-holo-core-img">
            <span className="sx-holo-halo sx-deco" aria-hidden="true" />
            <span className="sx-holo-ring sx-deco" aria-hidden="true" />
            <Thumb key={coreImage} name={coreImage} size={512} />
          </div>
        </div>

        <div className="sx-holo-orbit" role="radiogroup" aria-label={t.rewardsList} aria-describedby="sx-holo-hint" onKeyDown={onKeyDown}>
          {items.map((it, i) => {
            const angle = (-90 + (360 / n) * i) * (Math.PI / 180);
            const x = Math.round(Math.cos(angle) * radius);
            const y = Math.round(Math.sin(angle) * radius);
            const checked = i === sel;
            return (
              <span key={it.id} className="sx-holo-slot" style={{ ["--x" as string]: `${x}px`, ["--y" as string]: `${y}px` }}>
                <span className="sx-holo-counter">
                  <button
                    type="button"
                    role="radio"
                    aria-checked={checked}
                    tabIndex={checked ? 0 : -1}
                    ref={(el) => {
                      cardRefs.current[i] = el;
                    }}
                    className="sx-holo-card"
                    data-locked={it.unlocked ? undefined : "true"}
                    onClick={() => select(i)}
                  >
                    <span className="sx-holo-thumb">
                      <Thumb name={it.image} />
                      {!it.unlocked && (
                        <span className="sx-holo-lock" aria-hidden="true">
                          <Lock size={12} />
                        </span>
                      )}
                      {/* Long numbers belong in the detail and grid label, never over the artwork. */}
                      {it.value && it.value.length <= 4 && (
                        <span className="sx-holo-val" aria-hidden="true">
                          {it.value}
                        </span>
                      )}
                    </span>
                    <span className="sx-holo-label">
                      {it.label}
                      {it.value ? ` · ${it.value}` : ""}
                      <span className="sx-hc-sr">{` (${it.unlocked ? t.unlocked : t.locked})`}</span>
                    </span>
                  </button>
                </span>
              </span>
            );
          })}
        </div>
      </div>

      <div className="sx-holo-controls">
        <button type="button" className="sx-btn" data-variant="ghost" onClick={() => select(sel - 1, true)} aria-label={t.prev}>
          <ChevronLeft size={22} aria-hidden="true" />
        </button>
        <button type="button" className="sx-btn" data-variant="ghost" onClick={() => select(sel + 1, true)} aria-label={t.next}>
          <ChevronRight size={22} aria-hidden="true" />
        </button>
        {!reduced && (
          <button type="button" className="sx-btn" data-variant="ghost" aria-pressed={paused} onClick={() => setPaused((p) => !p)}>
            {paused ? <Play size={18} aria-hidden="true" /> : <Pause size={18} aria-hidden="true" />}
            {t.pause}
          </button>
        )}
      </div>

      <div id={detailId} className="sx-holo-detail" aria-live="polite" aria-atomic="true" aria-label={t.details}>
        <h3>
          {item.label}
          {item.value ? ` · ${item.value}` : ""}
        </h3>
        <p className="sx-holo-state" data-locked={item.unlocked ? undefined : "true"}>
          {item.unlocked ? t.unlocked : (
            <>
              <Lock size={16} aria-hidden="true" />
              {t.locked}
            </>
          )}
        </p>
        {!item.unlocked && item.hint && <p className="sx-reward-hint">{item.hint}</p>}
        {item.href && (
          <Link href={item.href} className="sx-btn" data-variant="primary" style={{ marginTop: "0.5rem" }}>
            {t.open}
          </Link>
        )}
      </div>
    </HudFrame>
  );
}

export { HoloGallery };
