"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import type { Locale } from "@/i18n/config";
import { adventGiftName, fillAdvent, getAdventText } from "@/i18n/advent";
import { adventQuiz } from "@/i18n/advent-quiz";
import { Avatar } from "@/components/Avatar";
import { AdventPrizeDialog, type PrizeView } from "@/components/AdventPrizeDialog";
import { ADVENT_DOORS, ADVENT_LAST_VISIBLE_DAY, adventMsToMidnight, adventPrize, canClaimDoor, canOpenDoor } from "@/lib/advent";
import { BANNERS, type FrameId } from "@/lib/cosmetics";
import { getShopItem, type ShopItem } from "@/lib/shop";
import { notifyAccountChanged } from "@/lib/account-events";
import { prefersReducedMotion } from "@/lib/motion";
import { useExitPresence } from "@/lib/use-exit-presence";
import { useAccount } from "@/lib/use-account";

type CalendarState = { today: number; opened: number[]; year: number };
type Vars = CSSProperties & Record<`--${string}`, string | number>;
const DOOR_DAYS = Array.from({ length: ADVENT_DOORS }, (_, index) => index + 1);

// --- Pixel art: každý znak v řádku je jeden pixel, barvy podle palety. ---
type PixelSprite = { rows: readonly string[]; palette: Record<string, string> };

const SPRITES: Record<"star" | "snowflake" | "cookie" | "stocking" | "gift" | "bell" | "tree" | "lock" | "medal" | "bow", PixelSprite> = {
  snowflake: {
    palette: { a: "#e5faff", b: "#72dfff", c: "#48aadf" },
    rows: [
      ".....b.....",
      "..b..a..b..",
      ".bab.a.bab.",
      "..baaaaab..",
      "...aabaa...",
      "baaaabaaaab",
      "...baaab...",
      "..bbaaabb..",
      ".bab.a.bab.",
      "..b..a..b..",
      ".....c.....",
    ],
  },
  stocking: {
    palette: { a: "#fff1d2", b: "#d8dfe8", r: "#f65152", d: "#af203f", g: "#ffd25b" },
    rows: [
      "....aaaaaaa",
      "....abbbbbb",
      ".....rrrrd.",
      ".....rgrrd.",
      ".....gggrd.",
      ".....rgrrd.",
      "...rrrrrrd.",
      ".aarrrrrbd.",
      "aabrrrrbbd.",
      "bbbrddddd..",
      ".bdddd.....",
    ],
  },
  cookie: {
    palette: { a: "#fff2dd", b: "#f6b568", c: "#a95825", d: "#682b22", r: "#ce3046" },
    rows: [
      "....bbb....",
      "...bbbbb...",
      "...bdbdb...",
      "...bacab...",
      "abbbbbbbbba",
      "abbbbrbbbba",
      "cccbbbbcccc",
      "...bbrbc...",
      "..bbbbbbc..",
      "..aabcbaa..",
      ".bbbcccbbc.",
      ".ccc...ccc.",
    ],
  },
  star: {
    palette: { y: "#ffc933", h: "#fff0a8", o: "#b8741a" },
    rows: [
      "....y....",
      "...yhy...",
      "...yhy...",
      "yyyyhyyyy",
      ".yyyhyyy.",
      "..yyhyy..",
      "..yyyyy..",
      ".yyy.yyy.",
      ".oo...oo.",
    ],
  },
  gift: {
    palette: { r: "#e0443e", d: "#a22a35", g: "#ffc933" },
    rows: [
      "..gg.gg..",
      ".g..g..g.",
      "..ggggg..",
      "rrrrgrrrr",
      "rrrrgrrrr",
      "ggggggggg",
      "rrrrgrrrr",
      "rrrrgrrrr",
      "ddddgdddd",
    ],
  },
  bell: {
    palette: { y: "#ffc933", h: "#fff0a8", o: "#b8741a", r: "#e0443e" },
    rows: [
      "....r....",
      "...yyy...",
      "..yyhyy..",
      "..yhyyy..",
      "..yhyyy..",
      ".yyyyyyy.",
      ".yyyyyyy.",
      "ooooooooo",
      "....o....",
    ],
  },
  tree: {
    palette: { g: "#2fb36b", d: "#1b7a47", y: "#ffd24d", r: "#e0443e", b: "#59a8ff", t: "#8a5a2b" },
    rows: [
      "....y....",
      "...ggg...",
      "..grggg..",
      "...ggg...",
      "..gggbg..",
      ".ggdgggg.",
      "..ggggg..",
      "....t....",
      "....t....",
    ],
  },
  medal: {
    palette: { r: "#e0443e", b: "#3b6fe0", y: "#ffc933", h: "#fff0a8" },
    rows: [
      ".r.....b.",
      ".rr...bb.",
      "..rr.bb..",
      "...rbb...",
      "..yyyyy..",
      ".yyhhhyy.",
      ".yyhyyyy.",
      ".yyyyyyy.",
      "..yyyyy..",
    ],
  },
  bow: {
    palette: { y: "#ffc933", h: "#fff0a8", o: "#b8741a" },
    rows: [
      "..yyy.yyy..",
      ".yhhyoyhhy.",
      ".yhyyoyyhy.",
      "..yyyoyyy..",
      "....yoy....",
      "....y.y....",
    ],
  },
  lock: {
    palette: { o: "#ffe6b3", k: "#3a2410" },
    rows: [
      "..ooo..",
      ".o...o.",
      ".o...o.",
      "ooooooo",
      "oookooo",
      "oookooo",
      "ooooooo",
    ],
  },
};

const PRACTICE_ART = ["star", "snowflake", "cookie", "bell", "tree", "stocking"] as const;
const GLYPH_CYCLE = ["star", "gift", "bell", "tree"] as const;

function PixelArt({ sprite, className }: { sprite: PixelSprite; className?: string }) {
  const height = sprite.rows.length;
  const width = sprite.rows[0].length;
  const paths: Record<string, string> = {};
  sprite.rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const key = row[x];
      const fill = sprite.palette[key];
      if (!fill) {
        x++;
        continue;
      }
      let end = x + 1;
      while (end < row.length && row[end] === key) end++;
      paths[fill] = `${paths[fill] ?? ""}M${x} ${y}h${end - x}v1H${x}Z`;
      x = end;
    }
  });
  return (
    <svg className={className} viewBox={`0 0 ${width} ${height}`} shapeRendering="crispEdges" aria-hidden="true" focusable="false">
      {Object.entries(paths).map(([fill, path]) => (
        <path key={fill} d={path} fill={fill} />
      ))}
    </svg>
  );
}

// Co se ukáže za otevřeným okénkem: skutečný náhled věci z obchodu (avatar, rámeček na tvém avataru,
// ikona titulu), pozadí profilu jako stěna místnosti; jen body mají pixelový dárek.
type Shown = { shop: ShopItem[]; banner: string | null; art: "avatar" | "frame" | "title" | "none" };

function shownPrize(day: number): Shown {
  const shop = (adventPrize(day)?.items ?? []).map((id) => getShopItem(id)).filter((item): item is ShopItem => Boolean(item));
  const banner = shop.find((item) => item.kind === "banner");
  const art = shop.some((i) => i.kind === "avatar") ? "avatar" : shop.some((i) => i.kind === "frame") ? "frame" : shop.some((i) => i.kind === "title") ? "title" : "none";
  return { shop, banner: banner && banner.ref in BANNERS ? BANNERS[banner.ref] : null, art };
}

function PrizeArt({ shown, avatarId, fallback }: { shown: Shown; avatarId: string; fallback: PixelSprite }) {
  const avatar = shown.shop.find((i) => i.kind === "avatar");
  const frame = shown.shop.find((i) => i.kind === "frame");
  if (shown.art === "avatar" && avatar) {
    return (
      <span className="advent-art">
        <Avatar id={avatar.ref} size={46} frame={frame ? (frame.ref as FrameId) : null} />
      </span>
    );
  }
  if (shown.art === "frame" && frame) {
    return (
      <span className="advent-art">
        <Avatar id={avatarId} size={46} frame={frame.ref as FrameId} />
      </span>
    );
  }
  if (shown.art === "title") return <PixelArt sprite={SPRITES.medal} className="advent-prize" />;
  if (shown.art === "none" && shown.banner) return <span className="advent-prize-spacer" />;
  return <PixelArt sprite={fallback} className="advent-prize" />;
}

// Pět barev dvířek se střídá tak, aby se na mřížce 4, 6 i 8 sloupců nevytvořily pruhy.
const DARK_RING = "#0b1220";
const LIGHT_RING = "#ffffffa6";
const DOOR_COLORS = [
  { face: "#d6403b", shade: "#8f2430", ink: "#fff2d4", ring: DARK_RING },
  { face: "#1f9d5b", shade: "#146a3e", ink: "#fff2d4", ring: DARK_RING },
  { face: "#f6e7c8", shade: "#c9b184", ink: "#9c1f2b", ring: LIGHT_RING },
  { face: "#3b6fe0", shade: "#2447a3", ink: "#fff2d4", ring: DARK_RING },
  { face: "#f2b630", shade: "#b9801a", ink: "#3a1f08", ring: LIGHT_RING },
] as const;
// Štědrovečerní okénko je zlaté s rudým číslem, ať vyčnívá z řady.
const FINALE_COLOR = { face: "#ffd24d", shade: "#c98a1a", ink: "#8a1424", ring: LIGHT_RING } as const;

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
// Velké ostré vločky před dvířky (blíž k divákovi) a hvězdy na obloze za nimi.
const NEAR_FLAKES = Array.from({ length: 6 }, (_, i) => ({
  left: (i * 41 + 17) % 100,
  size: 7 + (i % 3) * 2,
  duration: 6 + ((i * 3) % 5),
  delay: -((i * 5) % 9),
  drift: ((i % 5) - 2) * 18,
}));
const STARS = Array.from({ length: 22 }, (_, i) => ({
  x: (i * 43 + 9) % 100,
  y: Math.round(((i * 17 + 5) % 38) * 100 / 38),
  size: i % 4 === 0 ? 4 : 3,
}));
// Přidá se při „zatřesení“ sněhem: víc a rychlejších vloček.
const EXTRA_FLAKES = Array.from({ length: 12 }, (_, i) => ({
  left: (i * 23 + 5) % 100,
  size: 3 + (i % 4),
  duration: 2.6 + ((i * 3) % 6) / 2,
  delay: -((i * 5) % 7) / 2,
  drift: ((i % 7) - 3) * 16,
}));
const OPEN_ANGLE = -78;
const COMMIT_ANGLE = -40;
const BURST = Array.from({ length: 14 }, (_, i) => {
  const angle = (i / 14) * Math.PI * 2 + 0.2;
  const reach = 34 + (i % 3) * 14;
  return { dx: Math.round(Math.cos(angle) * reach), dy: Math.round(Math.sin(angle) * reach), color: BULB_COLORS[i % 4] };
});

function pointerOffset(position: number, start: number, size: number) {
  return Math.max(-1, Math.min(1, ((position - start) / Math.max(1, size)) * 2 - 1)).toFixed(2);
}

export function AdventCalendar({ locale }: { locale: Locale }) {
  const t = getAdventText(locale);
  const [account] = useAccount();
  const loggedIn = account?.loggedIn === true;
  const [state, setState] = useState<CalendarState | null>(null);
  const calendarShown = loggedIn && state !== null;
  const [busy, setBusy] = useState<number | null>(null);
  const [fresh, setFresh] = useState<number | null>(null);
  const [message, setMessage] = useState<{ today: number; text: string; error: boolean } | null>(null);
  const [prizeView, setPrizeView] = useState<PrizeView | null>(null);
  const { value: retainedPrize } = useExitPresence(prizeView);
  const [shake, setShake] = useState<number | null>(null);
  const [fx, setFx] = useState({ lights: false, snow: false });
  const drag = useRef<{ day: number; id: number; x0: number; y0: number; width: number; active: boolean; angle: number } | null>(null);
  const suppressClick = useRef(false);
  const timers = useRef<number[]>([]);
  const depthRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const depthPointer = useRef<{ x: number; y: number; target: Element | null } | null>(null);
  const depthFrame = useRef(0);
  const dragFrame = useRef(0);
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
      cancelAnimationFrame(depthFrame.current);
      cancelAnimationFrame(dragFrame.current);
      depthFrame.current = 0;
      dragFrame.current = 0;
      depthPointer.current = null;
      drag.current = null;
    };
  }, [calendarShown]);

  const load = useCallback(async (signal?: AbortSignal) => {
    try {
      const res = await fetch("/api/advent", { signal });
      if (!res.ok) return;
      const data = await res.json();
      if (signal?.aborted) return;
      setState(data?.active === true ? { today: data.today, opened: data.opened, year: Number.isInteger(data.year) ? data.year : new Date().getFullYear() } : null);
    } catch {
      /* Kalendář je bonus: když se nenačte, na stránce prostě není. */
    }
  }, []);

  useEffect(() => {
    if (!loggedIn) return;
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
  }, [loggedIn, load]);

  if (!loggedIn || !state) return null;

  const opened = new Set(state.opened);
  const ready = canClaimDoor(state.today, state.today) && !opened.has(state.today);
  const subject = adventQuiz(state.today)?.subject[locale];
  const prompt = ready
    ? `${fillAdvent(t.today, { d: state.today })} ${t.drag}`
    : state.today >= ADVENT_DOORS ? t.finished : t.caughtUp;
  const status = busy !== null && !opened.has(busy)
    ? { text: fillAdvent(t.opening, { d: busy }), error: false }
    : message?.today === state.today
      ? message
      : { text: prompt, error: false };

  const avatarId = account?.loggedIn ? account.avatar : "robot";

  // Read geometry before updating the scenery and the active door once per frame.
  function depthMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || drag.current?.active) return;
    const target = event.target instanceof Element ? event.target : null;
    depthPointer.current = { x: event.clientX, y: event.clientY, target };
    if (depthFrame.current) return;
    depthFrame.current = requestAnimationFrame(() => {
      depthFrame.current = 0;
      const panel = depthRef.current;
      const scene = sceneRef.current;
      const point = depthPointer.current;
      if (!panel || !scene || !point || prefersReducedMotion()) return;
      const door = point.target?.closest<HTMLButtonElement>(".advent-door:not(.is-locked)");
      const rect = panel.getBoundingClientRect();
      const doorRect = door?.getBoundingClientRect();
      scene.style.setProperty("--hx", pointerOffset(point.x, rect.left, rect.width));
      scene.style.setProperty("--hy", pointerOffset(point.y, rect.top, rect.height));
      if (door && doorRect) tiltDoor(door, doorRect, point.x, point.y);
    });
  }

  function depthReset() {
    cancelAnimationFrame(depthFrame.current);
    depthFrame.current = 0;
    depthPointer.current = null;
    sceneRef.current?.style.removeProperty("--hx");
    sceneRef.current?.style.removeProperty("--hy");
  }

  function tiltDoor(door: HTMLButtonElement, rect: DOMRect, x: number, y: number) {
    door.style.setProperty("--tx", pointerOffset(x, rect.left, rect.width));
    door.style.setProperty("--ty", pointerOffset(y, rect.top, rect.height));
  }

  function untiltDoor(door: HTMLButtonElement) {
    const point = depthPointer.current;
    if (point?.target && door.contains(point.target)) point.target = null;
    door.style.removeProperty("--tx");
    door.style.removeProperty("--ty");
  }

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

  // Přetahování dvířek: vodorovný tah vlevo otáčí dvířka kolem pantů; po puštění za čtyřicet stupňů se otevřou.
  function onPointerDown(event: ReactPointerEvent<HTMLButtonElement>, day: number) {
    if (event.button !== 0 || busy !== null) return;
    const rect = event.currentTarget.getBoundingClientRect();
    drag.current = { day, id: event.pointerId, x0: event.clientX, y0: event.clientY, width: Math.max(rect.width, 1), active: false, angle: 0 };
  }

  function onPointerMove(event: ReactPointerEvent<HTMLButtonElement>, day: number) {
    const d = drag.current;
    if (!d || d.day !== day || d.id !== event.pointerId) return;
    const dx = event.clientX - d.x0;
    const dy = event.clientY - d.y0;
    const door = event.currentTarget;
    if (!d.active) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy)) return;
      d.active = true;
      depthReset();
      untiltDoor(door);
      door.setPointerCapture(event.pointerId);
      door.classList.add("is-dragging");
    }
    d.angle = Math.max(OPEN_ANGLE, Math.min(0, (dx / (d.width * 0.85)) * -OPEN_ANGLE));
    if (dragFrame.current) return;
    dragFrame.current = requestAnimationFrame(() => {
      dragFrame.current = 0;
      if (drag.current === d) door.style.setProperty("--drag", `${d.angle}deg`);
    });
  }

  function endDrag(event: ReactPointerEvent<HTMLButtonElement>, day: number, cancelled: boolean) {
    const d = drag.current;
    if (!d || d.day !== day || d.id !== event.pointerId) return;
    drag.current = null;
    if (!d.active) return;
    cancelAnimationFrame(dragFrame.current);
    dragFrame.current = 0;
    const el = event.currentTarget;
    // Po tahu přijde ještě klik; ten se musí zahodit, ať dvířka neotevře podruhé.
    suppressClick.current = true;
    later(() => (suppressClick.current = false), 80);
    const clear = () => {
      el.classList.remove("is-dragging", "is-committing");
      el.style.removeProperty("--drag");
    };
    if (!cancelled && d.angle <= COMMIT_ANGLE) {
      el.classList.add("is-committing");
      el.style.setProperty("--drag", `${OPEN_ANGLE}deg`);
      void openDoor(day).finally(clear);
    } else {
      clear();
    }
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
        // Keep a second door from replacing this gift while the first swings open.
        const reveal = () => {
          setPrizeView(reward);
          setBusy(null);
        };
        if (prefersReducedMotion()) reveal();
        else later(reveal, 850);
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
    <section className="home-advent mx-auto max-w-6xl px-4 sm:px-6" aria-labelledby="advent-title">
      <div ref={depthRef} className="home-advent-depth" onPointerMove={depthMove} onPointerLeave={depthReset}>
        <div className={`advent home-main-frame${fx.lights ? " is-lights" : ""}${fx.snow ? " is-blizzard" : ""}`}>
          <button type="button" className="advent-garland" aria-label={t.lights} onClick={lightShow}>
            <svg viewBox="0 0 100 28" preserveAspectRatio="none">
              <path d={`M0 6${" q6.25 18 12.5 0".repeat(BULBS)}`} fill="none" vectorEffect="non-scaling-stroke" />
            </svg>
            {Array.from({ length: BULBS }, (_, i) => (
              <i key={i} style={{ "--i": i, "--bulb": BULB_COLORS[i % BULB_COLORS.length] } as Vars} />
            ))}
            {ORNAMENTS.map((color, i) => (
              <span className="advent-ornament" aria-hidden="true" key={i} style={{ "--i": i + 1, "--bauble": color } as Vars} />
            ))}
          </button>
          <div ref={sceneRef} className="advent-scene" aria-hidden="true">
            <div className="advent-stars">
              {STARS.map((star, i) => (
                <i key={i} style={{ "--x": `${star.x}%`, "--y": `${star.y}%`, "--z": `${star.size}px` } as Vars} />
              ))}
            </div>
            <div className="advent-trees is-far" />
            <div className="advent-trees is-mid" />
            <div className="advent-trees is-near" />
          </div>
          <div className="advent-snow is-far" aria-hidden="true">
            {FLAKES.map((flake, i) => (
              <i
                key={i}
                style={{
                  "--x": `${flake.left}%`,
                  "--s": `${Math.max(2, flake.size - 1)}px`,
                  "--t": `${flake.duration}s`,
                  "--w": `${flake.delay}s`,
                  "--drift": `${flake.drift}px`,
                } as Vars}
              />
            ))}
          </div>
          <div className="advent-snow is-near" aria-hidden="true">
            {NEAR_FLAKES.map((flake, i) => (
              <i
                key={i}
                style={{
                  "--x": `${flake.left}%`,
                  "--s": `${flake.size}px`,
                  "--t": `${flake.duration}s`,
                  "--w": `${flake.delay}s`,
                  "--drift": `${flake.drift}px`,
                } as Vars}
              />
            ))}
            {fx.snow &&
              EXTRA_FLAKES.map((flake, i) => (
                <i
                  key={`extra-${i}`}
                  className="is-extra"
                  style={{
                    "--x": `${flake.left}%`,
                    "--s": `${flake.size}px`,
                    "--t": `${flake.duration}s`,
                    "--w": `${flake.delay}s`,
                    "--drift": `${flake.drift}px`,
                  } as Vars}
                />
              ))}
          </div>

          <header className="advent-head">
            <button type="button" className="advent-tree" aria-label={t.snow} onClick={shakeSnow}>
              <PixelArt sprite={SPRITES.tree} className="advent-head-tree" />
            </button>
            <div className="advent-head-copy">
              <h2 id="advent-title">{t.title}</h2>
              <p className="advent-lead">{fillAdvent(t.lead, { d: ADVENT_LAST_VISIBLE_DAY })}</p>
            </div>
            <div className="advent-count">
              <span>{fillAdvent(t.progress, { n: opened.size })}</span>
              <span className="advent-bar" aria-hidden="true">
                <i style={{ width: `${percent}%` }} />
              </span>
            </div>
          </header>

          <p className={`advent-status${status.error ? " is-error" : ""}`} role="status" aria-live="polite">
            {ready && status.text === prompt && subject && <strong className="advent-subject">{subject}</strong>}
            <span>{status.text}</span>
          </p>

          <ol className="advent-grid">
            {DOOR_DAYS.map((day, index) => {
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
              const shown = shownPrize(day);
              const hasGift = shown.shop.length > 0;
              const giftNames = shown.shop.map((item) => adventGiftName(item, locale)).join(", ");
              const color = day === ADVENT_DOORS ? FINALE_COLOR : DOOR_COLORS[index % DOOR_COLORS.length];
              const glyph = SPRITES[GLYPH_CYCLE[index % GLYPH_CYCLE.length]];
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
                isReady ? "is-today" : "",
                past ? "is-practice" : "",
                earned ? "is-earned" : "",
                day === ADVENT_DOORS ? "is-finale" : "",
                hasGift && (!past || earned) ? "has-gift" : "",
                busy === day ? "is-busy" : "",
                shake === day ? "is-shake" : "",
                fresh === day && !past ? "is-fresh" : "",
              ]
                .filter(Boolean)
                .join(" ");
              return (
                <li key={day}>
                  <button
                    type="button"
                    className={classes}
                    aria-disabled={locked || busy !== null || undefined}
                    aria-current={day === state.today ? "date" : undefined}
                    aria-label={label}
                    title={opening ? fillAdvent(t.opening, { d: day }) : label}
                    onClick={() => {
                      if (suppressClick.current || busy !== null) return;
                      if (locked) nudge(day, state.today, lockText);
                      else void openDoor(day);
                    }}
                    onPointerDown={isOpen || locked ? undefined : (event) => onPointerDown(event, day)}
                    onPointerMove={isOpen || locked ? undefined : (event) => onPointerMove(event, day)}
                    onPointerLeave={(event) => untiltDoor(event.currentTarget)}
                    onPointerUp={isOpen || locked ? undefined : (event) => endDrag(event, day, false)}
                    onPointerCancel={isOpen || locked ? undefined : (event) => endDrag(event, day, true)}
                    style={{ "--face": color.face, "--shade": color.shade, "--ink": color.ink, "--ring": color.ring, "--i": index } as Vars}
                  >
                    <i className="advent-cast" aria-hidden="true" />
                    <span className="advent-box" aria-hidden="true">
                      {!locked && (
                        <>
                          <span className="advent-wall advent-wall-l" />
                          <span className="advent-wall advent-wall-r" />
                          <span className="advent-wall advent-wall-t" />
                          <span className="advent-wall advent-wall-b" />
                          <span className="advent-room" style={shown.banner && isOpen && !past ? ({ background: shown.banner } as CSSProperties) : undefined}>
                            {past ? (
                              <>
                                <PixelArt sprite={SPRITES[PRACTICE_ART[index % PRACTICE_ART.length]]} className="advent-keepsake" />
                                <b className="advent-date">{day}</b>
                                {earned && <i className="advent-stamp" />}
                              </>
                            ) : isOpen && (
                              <>
                                <PrizeArt shown={shown} avatarId={avatarId} fallback={glyph} />
                                <b className="advent-amount">+{amount}</b>
                              </>
                            )}
                          </span>
                          <span className="advent-leaf-back" />
                        </>
                      )}
                      <span className="advent-leaf">
                        {!past && <span className="advent-num">{day}</span>}
                        {locked ? <PixelArt sprite={SPRITES.lock} className="advent-lock" /> : <i className="advent-knob" />}
                        {!locked && <i className="advent-leaf-edge" />}
                      </span>
                      {hasGift && !isOpen && <PixelArt sprite={SPRITES.bow} className="advent-bow" />}
                    </span>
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
          <div className="advent-drift" aria-hidden="true" />
        </div>
      </div>
      {retainedPrize && (
        <AdventPrizeDialog
          key={retainedPrize.day}
          locale={locale}
          view={retainedPrize}
          open={Boolean(prizeView)}
          year={state.year}
          avatarId={avatarId}
          onClose={() => {
            setPrizeView(null);
            setMessage(null);
          }}
        />
      )}
    </section>
  );
}
