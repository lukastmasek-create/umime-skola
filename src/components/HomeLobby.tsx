"use client";

import { Icon } from "@/components/Icon";
import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Gamepad2, Flame, Users } from "lucide-react";
import { PixelIcon } from "@/components/HomePixelArt";
import type { HomeLobbyText } from "@/i18n/home-lobby";

const stickerNames: Record<string, string> = { shop: "shop-bag" };
const companions: Record<string, string[]> = {
  farm: ["farm", "pets"], city: ["city", "economy"], economy: ["economy", "boards"],
  pets: ["pets", "farm"], daily: ["daily", "boards"], escape: ["escape", "daily"],
  review: ["review", "daily"], boards: ["boards", "economy"], together: ["together", "daily"], shop: ["shop-bag", "boards"],
};
function LobbyStickers({ kind }: { kind: string }) {
  return <span className="lobby-stickers" aria-hidden="true">
    <span className="lobby-sticker-orbit" />
    <Icon name={stickerNames[kind] ?? kind} size={100} className="lobby-sticker-main" />
    {companions[kind].map((name, i) => <Icon key={name} name={name} size={36} className={`lobby-sticker-mini lobby-sticker-mini-${i}`} />)}
    <span className="lobby-sticker-star">✦</span>
  </span>;
}

type TabKey = "play" | "challenge" | "together";
type Card = { key: string; href: string };

// Zbývá do půlnoci (denní výzva se mění o půlnoci); před načtením prázdné, ať nedojde k nesouladu při hydrataci.
function useUntilMidnight() {
  const [t, setT] = useState("");
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const end = new Date(now);
      end.setHours(24, 0, 0, 0);
      const s = Math.max(0, Math.floor((end.getTime() - now.getTime()) / 1000));
      const p = (n: number) => String(n).padStart(2, "0");
      setT(`${p(Math.floor(s / 3600))}:${p(Math.floor((s % 3600) / 60))}:${p(s % 60)}`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return t;
}

export function HomeLobby({ locale, t }: { locale: string; t: HomeLobbyText }) {
  const [tab, setTab] = useState<TabKey>("play");
  const left = useUntilMidnight();
  const reduced = useReducedMotion();
  const l = `/${locale}`;

  const cards: Record<TabKey, Card[]> = {
    play: [
      { key: "farm", href: `${l}/stale-hry/farma` },
      { key: "city", href: `${l}/stale-hry/mesto` },
      { key: "economy", href: `${l}/stale-hry/ekonomika` },
      { key: "pets", href: `${l}/stale-hry/mazlicci` },
    ],
    challenge: [
      { key: "daily", href: `${l}/denni-kviz` },
      { key: "escape", href: `${l}/unikovky` },
      { key: "review", href: `${l}/opakovani` },
      { key: "boards", href: `${l}/zebricky` },
    ],
    together: [
      { key: "together", href: `${l}/hrat-spolecne` },
      { key: "boards", href: `${l}/zebricky` },
      { key: "shop", href: `${l}/obchod` },
      { key: "escape", href: `${l}/unikovky` },
    ],
  };

  const tabs: [TabKey, string, typeof Gamepad2][] = [
    ["play", t.tabs.play, Gamepad2],
    ["challenge", t.tabs.challenge, Flame],
    ["together", t.tabs.together, Users],
  ];
  const quick: Record<string, Card> = {
    daily: { key: "daily", href: `${l}/denni-kviz` },
    boards: { key: "boards", href: `${l}/zebricky` },
    review: { key: "review", href: `${l}/opakovani` },
    shop: { key: "shop", href: `${l}/obchod` },
  };

  return (
    <section className="relative mx-auto max-w-6xl px-4 pb-16 sm:px-6" aria-labelledby="lobby-title">
      <div className="lobby-shell">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="hp-head">
            <PixelIcon kind="pad" />
            <h2 id="lobby-title" className="text-2xl font-bold tracking-tight sm:text-3xl" style={{ fontFamily: "var(--font-heading)" }}>
              {t.title}
            </h2>
          </div>
          <div role="tablist" aria-label={t.title} className="lobby-tabs">
            {tabs.map(([k, label, TabIcon]) => (
              <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className="lobby-tab">
                {tab === k && (
                  <motion.span
                    layoutId={reduced ? undefined : "lobby-pill"}
                    className="lobby-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 34, mass: 0.7 }}
                  />
                )}
                <span className="relative flex items-center gap-1.5">
                  <TabIcon aria-hidden className="h-4 w-4" /> {label}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5">
          <AnimatePresence mode="wait" initial={false}>
            <motion.ul
              key={tab}
              initial={reduced ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? undefined : { opacity: 0, y: -5, transition: { duration: 0.12 } }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="lobby-game-grid grid grid-cols-2 gap-4"
            >
              {cards[tab].map((c, i) => (
                <motion.li
                  key={c.key + i}
                  initial={reduced ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28, delay: reduced ? 0 : i * 0.045, ease: [0.22, 1, 0.36, 1] }}
                >
                  <Link href={c.href} className="lobby-card lobby-pixel-card" data-game={c.key}>
                    <span className="lobby-card-topline" aria-hidden="true">
                      <span>{t.tabs[tab]}</span><span className="lobby-card-index">{String(i + 1).padStart(2, "0")}</span>
                    </span>
                    <LobbyStickers kind={c.key} />
                    <span className="lobby-card-copy">
                      <span className="lobby-card-name">{t.games[c.key].name}</span>
                      <span className="lobby-card-description">{t.games[c.key].tag}</span>
                    </span>
                    <span className="lobby-card-footer" aria-hidden="true">
                      <span className="lobby-card-pips"><i /><i /><i /></span>
                      <span className="lobby-card-action">{t.playBtn}<span className="lobby-pixel-arrow">→</span></span>
                    </span>
                  </Link>
                </motion.li>
              ))}
            </motion.ul>
          </AnimatePresence>
        </div>

        <ul className="lobby-quick-grid mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4" aria-label={t.promoTag}>
          {t.quick.map(({ key, label }) => {
            const c = quick[key];
            return (
              <li key={key} className="min-w-0">
                <Link href={c.href} className="lobby-card lobby-pixel-card lobby-feature-card" data-game={key}>
                  <LobbyStickers kind={key} />
                  <span className="lobby-card-copy">
                    <span className="lobby-card-name">{label}</span>
                    <span className="lobby-card-description">{t.games[key].tag}</span>
                  </span>
                  <span className="lobby-card-footer">
                    {key === "daily" ? (
                      <span className="lobby-feature-clock" aria-live="off">{t.endsIn} <span className="font-mono tabular-nums">{left || "--:--:--"}</span></span>
                    ) : <span className="lobby-card-pips" aria-hidden="true"><i /><i /><i /></span>}
                    <span className="lobby-pixel-arrow" aria-hidden="true">→</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
