"use client";

import { Icon } from "@/components/Icon";
import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Gamepad2, Flame, Users, Play, Trophy, RotateCcw, ShoppingBag, CalendarCheck } from "lucide-react";
import { DitherBg } from "@/components/DitherBg";
import { PixelIcon } from "@/components/HomePixelArt";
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

// Ostrůvek, který plynule střídá stavy: značka, časovač do konce dne, podíl dne.
function Island({ left, endsIn, promo, reduced }: { left: string; endsIn: string; promo: string; reduced: boolean }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (reduced) return;
    const id = setInterval(() => setI((x) => (x + 1) % 3), 4000);
    return () => clearInterval(id);
  }, [reduced]);
  const pct = (() => {
    if (!left) return 0;
    const [h, m, sec] = left.split(":").map(Number);
    return Math.round(100 - ((h * 3600 + m * 60 + sec) / 86400) * 100);
  })();
  return (
    <motion.div layout={!reduced} transition={{ type: "spring", stiffness: 360, damping: 32 }} className="lobby-island" data-s={i} aria-live="off">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={i}
          initial={reduced ? false : { opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduced ? undefined : { opacity: 0, y: -5 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="inline-flex items-center gap-2"
        >
          {i === 0 && <span>⚡ Umíme</span>}
          {i === 1 && (
            <span>
              <i className="lobby-live" /> {endsIn} <b>{left || "--:--:--"}</b>
            </span>
          )}
          {i === 2 && (
            <>
              <span>
                <i className="lobby-live" /> <b>{promo}</b>
              </span>
              <span className="lobby-bar">
                <i style={{ width: `${pct}%` }} />
              </span>
            </>
          )}
        </motion.span>
      </AnimatePresence>
    </motion.div>
  );
}

export function HomeLobby({ locale, t }: { locale: string; t: HomeLobbyText }) {
  const [tab, setTab] = useState<TabKey>("play");
  const left = useUntilMidnight();
  const reduced = useReducedMotion();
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
  const quick: Record<string, { href: string; Icon: typeof Gamepad2 }> = {
    daily: { href: `${l}/denni-kviz`, Icon: CalendarCheck },
    boards: { href: `${l}/zebricky`, Icon: Trophy },
    review: { href: `${l}/opakovani`, Icon: RotateCcw },
    shop: { href: `${l}/obchod`, Icon: ShoppingBag },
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
          <div className="hidden md:block">
            <Island left={left} endsIn={t.endsIn} promo={t.promoTitle} reduced={Boolean(reduced)} />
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

        <div className="mt-5 grid gap-4 lg:grid-cols-[1.1fr_1.6fr]">
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="lobby-promo"
          >
            <DitherBg dot="rgba(255,235,220,0.28)" />
            <span className="lobby-promo-glow" aria-hidden />
            <p className="relative text-xs font-bold uppercase tracking-widest text-[#ffd9cc]">{t.promoTag}</p>
            <h3 className="relative mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl" style={{ fontFamily: "var(--font-heading)" }}>
              {t.promoTitle}
            </h3>
            <p className="relative mt-2 max-w-sm text-sm text-white/80">{t.promoText}</p>
            <p className="relative mt-4 font-mono text-sm text-white/85" aria-live="off">
              {t.endsIn} <span className="lobby-clock">{left || "--:--:--"}</span>
            </p>
            <Link href={`${l}/denni-kviz`} className="btn-bouncy btn-dot lobby-cta relative mt-5">
              <Play aria-hidden className="h-4 w-4" /> {t.promoCta}
            </Link>
          </motion.div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.ul
              key={tab}
              initial={reduced ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? undefined : { opacity: 0, y: -5, transition: { duration: 0.12 } }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-2 gap-3"
            >
              {cards[tab].map((c, i) => (
                <motion.li
                  key={c.key + i}
                  initial={reduced ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28, delay: reduced ? 0 : i * 0.045, ease: [0.22, 1, 0.36, 1] }}
                >
                  <Link href={c.href} className={`lobby-card bg-gradient-to-br ${c.grad}`}>
                    <Icon name={c.icon} size={84} className="lobby-emoji" />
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

        <div className="mt-4 flex flex-wrap gap-2">
          {t.quick.map(({ key, label }) => {
            const { href, Icon: QuickIcon } = quick[key];
            return (
              <Link key={key} href={href} className="lobby-chip">
                <QuickIcon aria-hidden className="h-4 w-4" /> {label}
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
