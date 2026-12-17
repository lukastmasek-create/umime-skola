"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { authEntryHref } from "@/lib/auth-next";
import type { Locale } from "@/i18n/config";
import { adventGiftName, adventOrnamentName, fillAdvent, getAdventText } from "@/i18n/advent";
import { adventQuiz } from "@/i18n/advent-quiz";
import { Gift, LockKeyhole, RotateCcw, TreePine } from "lucide-react";
import { AdventOrnament } from "./AdventOrnament";
import { AdventPrizeDialog, type PrizeView } from "@/components/AdventPrizeDialog";
import { ADVENT_DOORS, ADVENT_LAST_VISIBLE_DAY, adventMsToMidnight, adventWindow, adventPrize, canClaimDoor, canOpenDoor } from "@/lib/advent";
import { getShopItem, type ShopItem } from "@/lib/shop";
import { notifyAccountChanged } from "@/lib/account-events";
import { prefersReducedMotion } from "@/lib/motion";
import { useExitPresence } from "@/lib/use-exit-presence";
import { useAccount, type Account } from "@/lib/use-account";

type CalendarState = { today: number; opened: number[]; year: number };
type Vars = CSSProperties & Record<`--${string}`, string | number>;
// Read in date order from the lower boughs to the star. X is relative to
// the crown, so cropping the town at the sides never crops a calendar day.
const BRANCHES = [
  { y: 81, xs: [10, 30, 50, 70, 90] },
  { y: 69, xs: [14, 32, 50, 68, 86] },
  { y: 57, xs: [20, 40, 60, 80] },
  { y: 45, xs: [24.5, 41.5, 58.5, 75.5] },
  { y: 33, xs: [33, 50, 67] },
  { y: 21, xs: [41.5, 58.5] },
  { y: 8, xs: [50] },
];
const PLACES = BRANCHES.flatMap(({ y, xs }) => xs.map((x) => ({ x, y })));

const BULB_COLORS = ["#ff7162", "#ffcb5b", "#4fe6bb", "#ffce7a"] as const;
const ORNAMENTS = ["#ce344e", "#459da6", "#f7b347", "#df4053", "#f7b347", "#459da6", "#ce344e"] as const;
const BULBS = 8;
const FLAKES = Array.from({ length: 12 }, (_, i) => ({
  left: (i * 37 + 11) % 100,
  size: 3 + (i % 3),
  duration: 9 + ((i * 5) % 8),
  delay: -((i * 7) % 13),
  drift: ((i % 5) - 2) * 10,
}));
const NEAR_FLAKES = Array.from({ length: 6 }, (_, i) => ({
  left: (i * 41 + 17) % 100,
  size: 7 + (i % 3) * 2,
  duration: 6 + ((i * 3) % 5),
  delay: -((i * 5) % 9),
  drift: ((i % 5) - 2) * 18,
}));
// Přidá se při „zatřesení“ sněhem: víc a rychlejších vloček.
const EXTRA_FLAKES = Array.from({ length: 12 }, (_, i) => ({
  left: (i * 23 + 5) % 100,
  size: 3 + (i % 4),
  duration: 2.6 + ((i * 3) % 6) / 2,
  delay: -((i * 5) % 7) / 2,
  drift: ((i % 7) - 3) * 16,
}));
const BURST = Array.from({ length: 14 }, (_, i) => {
  const angle = (i / 14) * Math.PI * 2 + 0.2;
  const reach = 34 + (i % 3) * 14;
  return { dx: Math.round(Math.cos(angle) * reach), dy: Math.round(Math.sin(angle) * reach), color: BULB_COLORS[i % 4] };
});

function TreeImage() {
  return <Image className="advent-town-art" src="/home/christmas/advent-square.webp" alt="" fill loading="eager" unoptimized />;
}

// The account and its ornaments arrive after the initial fragment navigation.
function useAdventAnchor(visible: boolean) {
  useEffect(() => {
    if (visible && location.hash === "#advent") {
      document.getElementById("advent")?.scrollIntoView({ block: "start" });
    }
  }, [visible]);
}

// The static homepage has no trustworthy build-time date. Check Prague time
// on hydration, independently of both network requests.
function subscribeToSeason(notify: () => void) {
  let timer: number;
  function refresh() {
    window.clearTimeout(timer);
    timer = window.setTimeout(refresh, adventMsToMidnight(new Date()));
    notify();
  }
  timer = window.setTimeout(refresh, adventMsToMidnight(new Date()));
  document.addEventListener("visibilitychange", refresh);
  return () => {
    window.clearTimeout(timer);
    document.removeEventListener("visibilitychange", refresh);
  };
}

const inAdvent = () => adventWindow(new Date()).active;
const serverSeason = () => false;

function PreviewOrnaments() {
  return PLACES.map(({ x, y }, index) => (
    <li key={index} style={{
      left: `${x}%`, top: `${y}%`,
      "--branch-delay": `${(BRANCHES[0].y - y) * 18}ms`,
    } as Vars}>
      <AdventOrnament day={index + 1} />
    </li>
  ));
}

function TreePreview({ locale, retry }: { locale: Locale; retry?: () => void }) {
  const t = getAdventText(locale);
  return (
    <section className="home-advent" id="advent" aria-labelledby="advent-title">
      <div className="home-advent-depth">
        <div className="advent advent-preview home-main-frame">
          <header className="advent-head">
            <div className="advent-head-copy">
              <h2 id="advent-title">{t.title}</h2>
              <p className="advent-lead">{retry ? t.unavailable : t.preview}</p>
            </div>
            {retry ? (
              <button type="button" className="advent-preview-action" onClick={retry}>{t.retry}</button>
            ) : (
              <Link className="advent-preview-action" href={authEntryHref(locale, "prihlaseni", { next: `/${locale}/#advent` })}>
                {t.signIn}
              </Link>
            )}
          </header>
          <div className="advent-town" aria-hidden="true">
            <TreeImage />
            <ol className="advent-crown"><PreviewOrnaments /></ol>
          </div>
        </div>
      </div>
    </section>
  );
}

export function AdventTree({ locale }: { locale: Locale }) {
  const [account] = useAccount();
  const inSeason = useSyncExternalStore(subscribeToSeason, inAdvent, serverSeason);
  useAdventAnchor(inSeason);
  if (account && !account.loggedIn) return inSeason ? <TreePreview locale={locale} /> : null;
  return <PlayerTree key={account?.userId} locale={locale} inSeason={inSeason} account={account} />;
}

function PlayerTree({ locale, inSeason, account }: {
  locale: Locale;
  inSeason: boolean;
  account: Extract<Account, { loggedIn: true }> | null;
}) {
  const t = getAdventText(locale);
  const [unavailable, setUnavailable] = useState(false);
  // undefined = waiting for profile/calendar, null = server says out of season.
  const [state, setState] = useState<CalendarState | null>();
  const signedIn = account !== null;
  const pending = state === undefined && !unavailable && inSeason;
  const calendarShown = pending || !!state;
  useAdventAnchor(!!state && !inSeason);
  const [busy, setBusy] = useState<number | null>(null);
  const [fresh, setFresh] = useState<number | null>(null);
  const [message, setMessage] = useState<{ today: number; text: string; error: boolean } | null>(null);
  const [prizeView, setPrizeView] = useState<PrizeView | null>(null);
  const { value: retainedPrize } = useExitPresence(prizeView);
  const [shake, setShake] = useState<number | null>(null);
  const [fx, setFx] = useState({ lights: false, snow: false });
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const suppressClick = useRef(false);
  const timers = useRef<number[]>([]);
  const depthRef = useRef<HTMLDivElement>(null);
  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };
  useEffect(() => {
    const list = timers.current;
    return () => list.forEach((id) => window.clearTimeout(id));
  }, []);
  useEffect(() => {
    const panel = depthRef.current;
    if (!calendarShown || !panel) return;
    const canObserve = typeof IntersectionObserver !== "undefined";
    let inView = !canObserve;
    const sync = () => panel.toggleAttribute("data-advent-active", inView && !document.hidden);
    const observer = canObserve ? new IntersectionObserver(([entry]) => {
      inView = Boolean(entry?.isIntersecting);
      sync();
    }) : null;
    observer?.observe(panel);
    document.addEventListener("visibilitychange", sync);
    sync();
    return () => {
      observer?.disconnect();
      document.removeEventListener("visibilitychange", sync);
      panel.removeAttribute("data-advent-active");
      drag.current = null;
    };
  }, [calendarShown]);

  const load = useCallback(async (signal?: AbortSignal) => {
    try {
      const res = await fetch("/api/advent", { signal, cache: "no-store" });
      if (!res.ok) throw new Error("Advent unavailable");
      const data = await res.json();
      if (signal?.aborted) return;
      setUnavailable(data?.loggedIn === false);
      setState(data?.active === true ? { today: data.today, opened: data.opened, year: Number.isInteger(data.year) ? data.year : new Date().getFullYear() } : null);
    } catch {
      if (!signal?.aborted) setUnavailable(true);
    }
  }, []);

  useEffect(() => {
    if (!signedIn) return;
    let timer: number;
    let controller: AbortController | undefined;
    function refresh() {
      window.clearTimeout(timer);
      timer = window.setTimeout(refresh, adventMsToMidnight(new Date()));
      controller?.abort();
      controller = new AbortController();
      void load(controller.signal);
    }
    function refreshWhenVisible() {
      if (document.visibilityState === "visible") refresh();
    }

    refresh();
    document.addEventListener("visibilitychange", refreshWhenVisible);
    window.addEventListener("online", refreshWhenVisible);
    return () => {
      window.clearTimeout(timer);
      controller?.abort();
      document.removeEventListener("visibilitychange", refreshWhenVisible);
      window.removeEventListener("online", refreshWhenVisible);
    };
  }, [load, signedIn]);

  if (!calendarShown) return unavailable && inSeason ? <TreePreview locale={locale} retry={() => void load()} /> : null;

  const Control = pending ? "span" : "button";
  const controlProps = pending ? { "aria-hidden": true } : { type: "button" as const };
  const opened = new Set(state?.opened);
  const ready = !!state && canClaimDoor(state.today, state.today) && !opened.has(state.today);
  const subject = state && adventQuiz(state.today)?.subject[locale];
  const prompt = !state ? t.preparing
    : ready ? fillAdvent(t.today, { d: state.today })
    : state.today >= ADVENT_DOORS ? t.finished : t.caughtUp;
  const status = busy !== null && !opened.has(busy)
    ? { text: fillAdvent(t.opening, { d: busy }), error: false }
    : message && message.today === state?.today
      ? message
      : { text: prompt, error: false };

  function nudge(day: number, today: number, explanation: string) {
    setShake(day);
    setMessage({ today, text: explanation, error: false });
    later(() => setShake(null), 600);
  }

  function lightShow() {
    setFx((f) => ({ ...f, lights: true }));
    later(() => setFx((f) => ({ ...f, lights: false })), 5200);
  }

  function shakeSnow() {
    setFx((f) => ({ ...f, snow: true }));
    later(() => setFx((f) => ({ ...f, snow: false })), 4800);
  }

  // Keep the previous horizontal swipe shortcut alongside click and keyboard.
  function endSwipe(event: ReactPointerEvent<HTMLButtonElement>, day: number) {
    const start = drag.current;
    drag.current = null;
    if (!start || start.id !== event.pointerId) return;
    const distance = Math.abs(event.clientX - start.x);
    if (distance < 24 || distance < Math.abs(event.clientY - start.y)) return;
    suppressClick.current = true;
    later(() => { suppressClick.current = false; }, 100);
    void openDoor(day);
  }

  async function openDoor(day: number) {
    if (busy !== null || !state) return;
    const { today } = state;
    if (!canOpenDoor(day, today)) return;
    if (day < today || opened.has(day)) {
      // Zpětné procvičení je čistě místní. Získané věci si lze dál nasadit.
      setPrizeView({ day, amount: null, fresh: false, duplicate: false, practice: day < today, unclaimed: !opened.has(day) });
      return;
    }
    if (!canClaimDoor(day, today)) return;
    setBusy(day);
    setMessage(null);
    try {
      const res = await fetch("/api/advent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ day }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.ok === true) {
        const claimed: number[] = data.opened;
        setState((previous) => previous && {
          ...previous,
          opened: [...new Set([...previous.opened, ...claimed])],
        });
        setFresh(day);
        const names = ((data.items ?? []) as { id: string; duplicate: boolean }[])
          .map((entry) => getShopItem(entry.id))
          .filter((item): item is ShopItem => Boolean(item))
          .map((item) => adventGiftName(item, locale))
          .join(", ");
        const dupe = ((data.items ?? []) as { duplicate: boolean }[]).some((entry) => entry.duplicate);
        const base = names ? fillAdvent(t.wonItems, { d: day, n: data.amount, i: names }) : fillAdvent(t.won, { d: day, n: data.amount });
        setMessage({ today, text: dupe ? `${base} ${t.dupe}` : base, error: false });
        notifyAccountChanged();
        const reward = { day, amount: data.amount, fresh: true, duplicate: dupe };
        // Let the ornament settle on the branch before the dialog takes focus.
        const reveal = () => {
          setPrizeView(reward);
          setBusy(null);
        };
        if (prefersReducedMotion()) reveal();
        else later(reveal, 600);
        return;
      } else if (data?.error === "already-open" || data?.error === "locked" || data?.error === "inactive") {
        await load();
      } else {
        setMessage({ today, text: t.error, error: true });
      }
    } catch {
      setMessage({ today, text: t.error, error: true });
    }
    setBusy(null);
  }

  const percent = Math.round((opened.size / ADVENT_DOORS) * 100);

  return (
    <section id="advent" className="home-advent mx-auto max-w-6xl px-4 sm:px-6" aria-labelledby="advent-title" aria-busy={pending}>
      <div ref={depthRef} className="home-advent-depth">
        <div className={`advent home-main-frame${fx.lights ? " is-lights" : ""}${fx.snow ? " is-blizzard" : ""}`}>
          <Control {...controlProps} className="advent-garland" aria-label={t.lights} onClick={pending ? undefined : lightShow}>
            <svg viewBox="0 0 100 28" preserveAspectRatio="none">
              <path d={`M0 6${" q6.25 18 12.5 0".repeat(BULBS)}`} fill="none" vectorEffect="non-scaling-stroke" />
            </svg>
            {Array.from({ length: BULBS }, (_, i) => (
              <i key={i} style={{ "--i": i, "--bulb": BULB_COLORS[i % BULB_COLORS.length] } as Vars} />
            ))}
            {ORNAMENTS.map((color, i) => (
              <span className="advent-ornament" aria-hidden="true" key={i} style={{ "--i": i + 1, "--bauble": color } as Vars} />
            ))}
          </Control>
          <header className="advent-head">
            <Control {...controlProps} className="advent-tree" aria-label={t.snow} onClick={pending ? undefined : shakeSnow}>
              <TreePine className="advent-head-tree" fill="#1e896f" color="#abffe1" aria-hidden="true" />
            </Control>
            <div className="advent-head-copy">
              <h2 id="advent-title">{t.title}</h2>
              <p className="advent-lead">{fillAdvent(t.lead, { d: ADVENT_LAST_VISIBLE_DAY })}</p>
            </div>
            <div className="advent-count" aria-hidden={pending}>
              <span>{pending ? t.progress.replace("{n}", "–") : fillAdvent(t.progress, { n: opened.size })}</span>
              <span className="advent-bar" aria-hidden="true">
                <i style={{ width: `${percent}%` }} />
              </span>
            </div>
          </header>

          <p className={`advent-status${status.error ? " is-error" : ""}`} role="status" aria-live="polite">
            {ready && status.text === prompt && subject && <strong className="advent-subject">{subject}</strong>}
            <span>{status.text}</span>
          </p>

          <div className="advent-town">
            <TreeImage />
            <div className="advent-snow" aria-hidden="true">
              {[...FLAKES, ...NEAR_FLAKES, ...(fx.snow ? EXTRA_FLAKES : [])].map((flake, i) => (
                <i key={i} style={{
                  "--x": `${flake.left}%`, "--s": `${flake.size}px`,
                  "--t": `${flake.duration}s`, "--w": `${flake.delay}s`,
                  "--drift": `${flake.drift}px`,
                } as Vars} />
              ))}
            </div>
            <ol className="advent-crown" aria-hidden={pending}>
              {!state ? <PreviewOrnaments /> : PLACES.map(({ x, y }, index) => {
                const day = index + 1;
                const past = day < state.today;
                const earned = opened.has(day);
                const locked = !canOpenDoor(day, state.today);
                const isOpen = !locked && (past || earned);
                const isReady = !locked && !isOpen;
                const topic = adventQuiz(day)?.subject[locale];
                const opening = busy === day && !isOpen;
                const lockText = fillAdvent(t.locked, { d: day });
                const prize = adventPrize(day);
                const amount = prize?.points ?? 0;
                const gifts = (prize?.items ?? []).map((id) => getShopItem(id)).filter((item): item is ShopItem => Boolean(item));
                const hasGift = gifts.length > 0;
                const giftNames = gifts.map((item) => adventGiftName(item, locale)).join(", ");
                const special = hasGift ? ` ${t.special}.` : "";
                const label = past
                  ? [fillAdvent(t.door, { d: day }), topic, t.practice, earned ? t.collected : "", earned ? giftNames : ""].filter(Boolean).join(". ")
                  : isOpen
                  ? `${fillAdvent(t.door, { d: day })}. ${giftNames ? `${giftNames}. ` : ""}${fillAdvent(t.opened, { n: amount })}`
                  : locked
                    ? `${fillAdvent(t.door, { d: day })}. ${lockText}.${special}`
                    : `${fillAdvent(t.door, { d: day })}. ${topic}. ${t.ready}.${special}`;
                const classes = [
                  "advent-door",
                  isOpen ? "is-open" : locked ? "is-locked" : "is-ready",
                  past ? "is-practice" : "",
                  earned ? "is-earned" : "",
                  day === ADVENT_DOORS ? "is-finale" : "",
                  busy === day ? "is-busy" : "",
                  shake === day ? "is-shake" : "",
                  fresh === day && !past ? "is-fresh" : "",
                ]
                  .filter(Boolean)
                  .join(" ");
                return (
                  <li key={day} style={{ left: `${x}%`, top: `${y}%` }}>
                    <button
                      type="button"
                      className={classes}
                      aria-disabled={locked || busy !== null || undefined}
                      aria-current={day === state.today ? "date" : undefined}
                      aria-label={earned ? `${label}. ${adventOrnamentName(day, locale)}` : label}
                      title={opening ? fillAdvent(t.opening, { d: day }) : label}
                      onClick={() => {
                        if (suppressClick.current || busy !== null) return;
                        if (locked) nudge(day, state.today, lockText);
                        else void openDoor(day);
                      }}
                      onPointerDown={isReady ? (event) => {
                        if (event.button !== 0 || busy !== null) return;
                        drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
                        event.currentTarget.setPointerCapture(event.pointerId);
                      } : undefined}
                      onPointerUp={isReady ? (event) => endSwipe(event, day) : undefined}
                      onPointerCancel={() => { drag.current = null; }}
                    >
                      {earned ? (
                        <AdventOrnament day={day} />
                      ) : (
                        <span className="advent-glass" aria-hidden="true">
                          {locked ? <LockKeyhole /> : past ? <RotateCcw /> : <Gift />}
                        </span>
                      )}
                      <span className="advent-num" aria-hidden="true">{day}</span>
                      {fresh === day && isOpen && !past && (
                        <span className="advent-burst" aria-hidden="true">
                          {BURST.map((piece, i) => (
                            <i key={i} style={{ "--dx": `${piece.dx}px`, "--dy": `${piece.dy}px`, "--c": piece.color } as Vars} />
                          ))}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>
      {retainedPrize && state && account && (
        <AdventPrizeDialog
          key={retainedPrize.day}
          locale={locale}
          view={retainedPrize}
          open={Boolean(prizeView)}
          year={state.year}
          avatarId={account.avatar}
          onClose={() => {
            setPrizeView(null);
            setMessage(null);
          }}
        />
      )}
    </section>
  );
}
