"use client";

import { Icon } from "@/components/Icon";
import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Gamepad2, Flame, Users, Play } from "lucide-react";
import { PixelIcon } from "@/components/HomePixelArt";
import { useMotionPreference } from "./useMotionPreference";
import type { HomeLobbyText } from "@/i18n/home-lobby";

type TabKey = "play" | "challenge" | "together";
type Card = { key: string; href: string; icon: string; grad: string };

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
  const reduced = useMotionPreference();
  const l = `/${locale}`;

  const cards: Record<TabKey, Card[]> = {
    play: [
      { key: "farm", href: `${l}/stale-hry/farma`, icon: "farm", grad: "from-[#2fae6d] to-[#0c3b2c]" },
      { key: "city", href: `${l}/stale-hry/mesto`, icon: "city", grad: "from-[#3b5bff] to-[#0e1a5c]" },
      { key: "economy", href: `${l}/stale-hry/ekonomika`, icon: "economy", grad: "from-[#e0584a] to-[#5a1f2b]" },
      { key: "pets", href: `${l}/stale-hry/mazlicci`, icon: "pets", grad: "from-[#7b3dff] to-[#1a0d4d]" },
    ],
    challenge: [
      { key: "daily", href: `${l}/denni-kviz`, icon: "daily", grad: "from-[#3b5bff] to-[#0e1a5c]" },
      { key: "escape", href: `${l}/unikovky`, icon: "escape", grad: "from-[#1ec5ff] to-[#0a2b4d]" },
      { key: "review", href: `${l}/opakovani`, icon: "review", grad: "from-[#f2a35e] to-[#7a2a2a]" },
      { key: "boards", href: `${l}/zebricky`, icon: "boards", grad: "from-[#ffc933] to-[#7a4a0a]" },
    ],
    together: [
      { key: "together", href: `${l}/hrat-spolecne`, icon: "together", grad: "from-[#e0584a] to-[#5a1f2b]" },
      { key: "boards", href: `${l}/zebricky`, icon: "boards", grad: "from-[#ffc933] to-[#7a4a0a]" },
      { key: "shop", href: `${l}/obchod`, icon: "shop-bag", grad: "from-[#7b3dff] to-[#1a0d4d]" },
      { key: "escape", href: `${l}/unikovky`, icon: "escape", grad: "from-[#1ec5ff] to-[#0a2b4d]" },
    ],
  };

  const tabs: [TabKey, string, typeof Gamepad2][] = [
    ["play", t.tabs.play, Gamepad2],
    ["challenge", t.tabs.challenge, Flame],
    ["together", t.tabs.together, Users],
  ];
  const quick: Record<string, Card> = {
    daily: { key: "daily", href: `${l}/denni-kviz`, icon: "daily", grad: "from-[#e0584a] to-[#5a1f2b]" },
    boards: { key: "boards", href: `${l}/zebricky`, icon: "boards", grad: "from-[#d69a27] to-[#5c3214]" },
    review: { key: "review", href: `${l}/opakovani`, icon: "review", grad: "from-[#398d84] to-[#173e57]" },
    shop: { key: "shop", href: `${l}/obchod`, icon: "shop-bag", grad: "from-[#754bd9] to-[#231651]" },
  };

  return (
    <section className="relative mx-auto max-w-6xl px-4 pb-16 sm:px-6" aria-labelledby="lobby-title">
      <div className="lobby-shell" data-motion-reveal>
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
              initial={reduced ? false : { opacity: 0.65 }}
              animate={{ opacity: 1 }}
              exit={reduced ? undefined : { opacity: 0.55, transition: { duration: 0.1 } }}
              transition={{ duration: reduced ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-2 gap-3"
            >
              {cards[tab].map((c, i) => (
                <motion.li
                  key={c.key + i}
                  initial={reduced ? false : { y: 14, scale: 0.97 }}
                  animate={{ y: 0, scale: 1 }}
                  transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 305, damping: 22, delay: i * 0.045 }}
                >
                  <Link href={c.href} className={`lobby-card bg-gradient-to-br ${c.grad}`}>
                    <Icon name={c.icon} size={64} className="lobby-emoji" />
                    <span className="lobby-play" aria-hidden>
                      <Play className="h-4 w-4" />
                    </span>
                    <span className="relative mt-auto block">
                      <span className="block text-lg font-bold leading-tight">{t.games[c.key].name}</span>
                      <span className="block text-xs text-white/75">{t.games[c.key].tag}</span>
                    </span>
                  </Link>
                </motion.li>
              ))}
            </motion.ul>
          </AnimatePresence>
        </div>

        <ul className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label={t.promoTag}>
          {t.quick.map(({ key, label }) => {
            const c = quick[key];
            return (
              <li key={key} className="min-w-0">
                <Link href={c.href} className={`lobby-card lobby-feature-card bg-gradient-to-br ${c.grad}`}>
                  <Icon name={c.icon} size={64} className="lobby-emoji" />
                  <span className="lobby-play" aria-hidden><Play className="h-4 w-4" /></span>
                  <span className="relative mt-auto block min-w-0">
                    <span className="block text-lg font-bold leading-tight">{label}</span>
                    <span className="block text-xs text-white/85">{t.games[key].tag}</span>
                    {key === "daily" && <span className="lobby-feature-clock block text-xs text-white/90" aria-live="off">{t.endsIn} <span className="font-mono tabular-nums">{left || "--:--:--"}</span></span>}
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
