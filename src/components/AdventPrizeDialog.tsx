"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import type { Locale } from "@/i18n/config";
import { adventGiftName, adventOrnamentName, fillAdvent, getAdventText } from "@/i18n/advent";
import { Avatar } from "@/components/Avatar";
import { AdventOrnament } from "./AdventOrnament";
import { AdventQuizCard } from "@/components/AdventQuizCard";
import {CourseCompanion,useCompanionController} from "@/components/CourseCompanion";
import { adventPrize } from "@/lib/advent";
import { notifyAccountChanged } from "@/lib/account-events";
import { prefersReducedMotion } from "@/lib/motion";
import { BANNERS, type FrameId } from "@/lib/cosmetics";
import { getShopItem, type ShopItem } from "@/lib/shop";

type Vars = CSSProperties & Record<`--${string}`, string | number>;
type WearState = "idle" | "busy" | "done" | "error";

const CONFETTI_COLORS = ["#ff5a4d", "#ffc933", "#3ddc97", "#5ab8ff", "#fff2d4"] as const;
const CONFETTI = Array.from({ length: 36 }, (_, i) => ({
  left: (i * 29 + 7) % 100,
  delay: ((i * 13) % 20) / 20,
  duration: 1.6 + ((i * 7) % 10) / 10,
  drift: ((i % 7) - 3) * 14,
  color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
}));

// Jak se věc nasadí přes /api/profil (stejné tělo jako v profilu).
function wearBody(item: ShopItem): Record<string, string> | null {
  switch (item.kind) {
    case "avatar": return { avatar: item.ref };
    case "title": return { title: item.ref };
    case "frame": return { frame: item.ref };
    case "banner": return { banner: item.ref };
    default: return null;
  }
}

export type PrizeView = { day: number; amount: number | null; fresh: boolean; duplicate: boolean; practice?: boolean; unclaimed?: boolean };

// Získaná ozdoba, předměty do profilu a otázka pro daný den.
export function AdventPrizeDialog({ locale, view, year, avatarId, open, onClose }: { locale: Locale; view: PrizeView; year: number; avatarId: string; open: boolean; onClose: () => void }) {
  const t = getAdventText(locale);
  const {cue,emit}=useCompanionController();
  useEffect(()=>{if(view.fresh)emit("reward",`advent:${year}:${view.day}`);},[view.fresh,year,view.day,emit]);
  const ref = useRef<HTMLDialogElement>(null);
  const wearLocked = useRef(new Set<string>());
  const [wear, setWear] = useState<Record<string, WearState>>({});
  const prize = view.unclaimed ? null : adventPrize(view.day);
  const items = (prize?.items ?? []).map((id) => getShopItem(id)).filter((item): item is ShopItem => Boolean(item));
  const avatar = items.find((i) => i.kind === "avatar");
  const frame = items.find((i) => i.kind === "frame");
  const banner = items.find((i) => i.kind === "banner");
  const title = items.find((i) => i.kind === "title");
  const stage = banner && banner.ref in BANNERS ? BANNERS[banner.ref] : undefined;
  const points = view.amount ?? prize?.points ?? 0;

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      // On a recap without a gift, start at the stored answer rather than an unavailable option.
      dialog.querySelector<HTMLElement>(
        '.advent-wear, .advent-quiz-option:not([aria-disabled="true"]), .advent-quiz-verdict, .advent-close',
      )?.focus();
    }
  }, [open]);

  async function wearItem(item: ShopItem) {
    const body = wearBody(item);
    // The button stays focusable, so explicitly prevent duplicate activation while pending or after success.
    if (!body || wearLocked.current.has(item.id)) return;
    wearLocked.current.add(item.id);
    setWear((w) => ({ ...w, [item.id]: "busy" }));
    try {
      const res = await fetch("/api/profil", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (!res.ok) throw new Error();
      setWear((w) => ({ ...w, [item.id]: "done" }));
      notifyAccountChanged();
    } catch {
      wearLocked.current.delete(item.id);
      setWear((w) => ({ ...w, [item.id]: "error" }));
    }
  }

  // Náhled se při pohybu myši mírně natáčí, jako by stál ve výloze.
  function tilt(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || prefersReducedMotion()) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const clamp = (n: number) => Math.max(-1, Math.min(1, n)).toFixed(3);
    event.currentTarget.style.setProperty("--sx", clamp(((event.clientX - rect.left) / rect.width - 0.5) * 2));
    event.currentTarget.style.setProperty("--sy", clamp(((event.clientY - rect.top) / rect.height - 0.5) * 2));
  }

  function untilt(event: ReactPointerEvent<HTMLDivElement>) {
    event.currentTarget.style.removeProperty("--sx");
    event.currentTarget.style.removeProperty("--sy");
  }

  return (
    <dialog
      ref={ref}
      className="advent-dialog"
      aria-labelledby="advent-dialog-title"
      onClose={(event) => { if (!event.currentTarget.open) onClose(); }}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      <div className="advent-dialog-card home-main-frame">
        <div className="advent-dialog-scroll">
          {view.fresh && (
            <div className="advent-confetti" aria-hidden="true">
              {CONFETTI.map((piece, i) => (
                <i key={i} style={{ "--l": `${piece.left}%`, "--dl": `${piece.delay}s`, "--du": `${piece.duration}s`, "--dr": `${piece.drift}px`, "--c": piece.color } as Vars} />
              ))}
            </div>
          )}
          <h3 id="advent-dialog-title">{fillAdvent(view.practice ? t.door : t.giftTitle, { d: view.day })}</h3>
          {view.practice && <p className="advent-review">{t.practice}</p>}

          {!view.unclaimed && (
            <div className="advent-collection">
              <AdventOrnament day={view.day} />
              <strong>{adventOrnamentName(view.day, locale)}</strong>
            </div>
          )}

          {items.length > 0 && (
            <div className="advent-stage" onPointerMove={tilt} onPointerLeave={untilt} style={stage ? ({ background: stage } as CSSProperties) : undefined} aria-hidden="true">
              <span className="advent-stage-art">
                {avatar ? (
                  <Avatar id={avatar.ref} size={104} frame={frame ? (frame.ref as FrameId) : null} />
                ) : frame ? (
                  <Avatar id={avatarId} size={104} frame={frame.ref as FrameId} />
                ) : title ? (
                  <span className="advent-stage-title">{title.names[locale]}</span>
                ) : null}
              </span>
              {(avatar || frame) && <i className="advent-stage-shadow" />}
            </div>
          )}

          {items.length > 0 && (
            <ul className="advent-gifts">
              {items.map((item) => {
                if (!wearBody(item)) return <li key={item.id} className="advent-gift-name">{adventGiftName(item, locale)}</li>;
                const state = wear[item.id] ?? "idle";
                const name = adventGiftName(item, locale, "action");
                const label = fillAdvent(state === "done" ? t.worn : state === "busy" ? t.wearing : t.wear, { i: name });
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      className="advent-wear"
                      data-wear-state={state}
                      onClick={() => void wearItem(item)}
                      aria-busy={state === "busy" || undefined}
                      aria-disabled={state === "busy" || state === "done" || undefined}
                    >
                      {label}
                    </button>
                    <span className="sr-only" role="status">{state === "done" ? label : ""}</span>
                    {state === "error" && (
                      <p className="advent-note is-error" role="alert">{fillAdvent(t.wearFailed, { i: name })}</p>
                    )}
                  </li>
                );
              })}
            </ul>
          )}

          {view.fresh && <p className="advent-points">+{points} {t.unit}</p>}
          {!view.fresh && !view.unclaimed && <p className="advent-note">{t.collected}</p>}
          {view.duplicate && <p className="advent-note">{t.dupe}</p>}

          <div className="companion-inline-slot center"><CourseCompanion cue={cue} locale={locale} avatarOverride={avatarId}/></div>
          <AdventQuizCard practice={Boolean(view.practice)} locale={locale} day={view.day} year={year} onAnswer={correct=>emit(correct?"correct":"incorrect",`advent-quiz:${year}:${view.day}`)} />
        </div>

        <div className="advent-dialog-actions">
          <button type="button" className="advent-close" onClick={() => ref.current?.close()}>
            {t.close}
          </button>
        </div>
      </div>
    </dialog>
  );
}
