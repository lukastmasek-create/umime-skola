"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { getChallengeText } from "@/i18n/challenge";
import { eventLabel } from "@/i18n/events";
import { getFarmText } from "@/i18n/farm";
import { authEntryHref } from "@/lib/auth-next";
import { notifyAccountChanged } from "@/lib/account-events";
import { prefersReducedMotion } from "@/lib/motion";
import {
  ANIMALS,
  ANIMAL_BATCH_CAP,
  CROPS,
  FERTILIZE_POINTS_COST,
  MAX_ANIMALS_PER_KIND,
  MAX_PLOTS,
  MAX_SILO_UPGRADES,
  PRODUCTS,
  SILO_STEP,
  animalIntervalMs,
  animalPrice,
  animalReady,
  buyPlot,
  collect,
  collectAll,
  cropDef,
  growMs,
  harvest,
  harvestAll,
  isCrop,
  isRipe,
  itemPrice,
  levelInfo,
  plant,
  plantAll,
  plotCost,
  plotLevel,
  plotProgress,
  seedPrice,
  sell,
  siloCapacity,
  siloUpgradeCost,
  stockTotal,
  type ActionResult,
  type CropDef,
  type CropId,
  type FarmState,
  type ItemId,
  type Order,
} from "@/lib/idle/farm";
import type { EventInfo } from "@/components/idle/EventPill";
import { ChallengePanel } from "@/components/idle/ChallengePanel";
import { tr8, type Locale } from "@/i18n/config";
import { Ico } from "./eco-icons";
import { FarmCropArt, type CropStage } from "./FarmCropArt";
import { FarmCropPlanner } from "./FarmCropPlanner";
import { VoxelBurst } from "./VoxelBurst";

type Payload = {
  state: FarmState;
  points: number;
  learningBonus: number;
  bonuses?: { learning: number; pet: number; city: number; event?: number; boost?: number };
  event?: EventInfo;
  now: number;
  gained?: { coins?: number; xp?: number; items?: number } | null;
};
type View = { data: Payload; receivedAt: number };
type Load = "loading" | "login" | "unavailable" | "ready";
type Tab = "field" | "animals" | "silo" | "orders" | "challenges";
type Local = (state: FarmState, now: number, bonus: number) => ActionResult;

const REGISTER = tr8("Vytvořit účet", "Create an account", "Konto erstellen", "Создать аккаунт", "Створити обліковий запис", "アカウントを作成", "Crear una cuenta", "Créer un compte");

type Mutation = {
  body: Record<string, unknown>;
  okText?: (gained: NonNullable<Payload["gained"]>) => string | null;
};

const EMOJI: Record<string, string> = {
  wheat: "🌾", corn: "🌽", carrot: "🥕", tomato: "🍅", strawberry: "🍓", pumpkin: "🎃", potato: "🥔", sunflower: "🌻", apple: "🍎", grapes: "🍇",
  egg: "🥚", duckegg: "🥚", milk: "🥛", wool: "🧶", cheese: "🧀", truffle: "🍄", honey: "🍯",
  chicken: "🐔", duck: "🦆", sheep: "🐑", goat: "🐐", cow: "🐄", pig: "🐖", bee: "🐝",
  cabbage: "🥬", watermelon: "🍉", cherry: "🍒", peach: "🍑", lavender: "💐", rose: "🌹",
  turkey: "🦃", alpaca: "🦙", silkworm: "🐛", turkeyegg: "🥚", alpacawool: "🧶", silk: "🧵",
};

// These crops have both a seed icon and all three growth sprites in public/farm.
const CROP_SPRITES = new Set<CropId>(["wheat", "carrot", "corn", "potato", "tomato", "strawberry", "sunflower", "pumpkin", "apple", "grapes"]);

const ICON_SPRITES = new Set<ItemId>([...CROP_SPRITES, "egg", "duckegg", "milk", "wool", "cheese", "truffle", "honey"]);
const ANIMAL_SPRITES = new Set(["chicken", "duck", "sheep", "goat", "cow", "pig", "bee"]);
const itemSprite = (id: ItemId) => ICON_SPRITES.has(id) ? `/farm/icons/${id}.webp` : undefined;

// Obrázek z Blenderu; když chybí, zobrazí se emoji.
function Sprite({ src, name, className = "" }: { src?: string; name: string; className?: string }) {
  const [failed, setFailed] = useState<string>();
  if (!src || failed === src) {
    return (
      <span aria-hidden className={`farm-sprite-fallback flex items-center justify-center text-4xl ${className}`}>
        <Ico e={EMOJI[name] ?? "🌱"} size="100%" />
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img loading="lazy" decoding="async" src={src} alt="" aria-hidden draggable={false} onError={() => setFailed(src)} className={`pointer-events-none select-none object-contain ${className}`} />
  );
}

function renderCrop(id: CropId, stage: CropStage, ripe = false) {
  const className = `h-full w-full ${ripe ? "farm-ripe" : ""}`;
  return CROP_SPRITES.has(id)
    ? <Sprite src={`/farm/crops/${id}_${stage}.webp`} name={id} className={className} />
    : <FarmCropArt id={id} stage={stage} className={className} />;
}

const fill = (text: string, vars: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));

function formatLeft(ms: number, t: ReturnType<typeof getFarmText>): string {
  const s = Math.max(0, Math.ceil(ms / 1000));
  if (s < 60) return `${s} s`;
  if (s < 600 && s % 60 !== 0) return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  const m = Math.ceil(s / 60);
  if (m < 60) return fill(t.minutes, { n: m });
  const h = Math.floor(m / 60);
  const hours = fill(t.hours, { n: h });
  return m % 60 ? `${hours} ${fill(t.minutes, { n: m % 60 })}` : hours;
}

function stageOf(progress: number): 1 | 2 | 3 {
  return progress >= 1 ? 3 : progress >= 0.45 ? 2 : 1;
}

function serverTime(view: View, now: number) {
  return view.data.now + Math.max(0, now - view.receivedAt);
}

export function FarmGame({ locale }: { locale: Locale }) {
  const t = getFarmText(locale);
  const [load, setLoad] = useState<Load>("loading");
  const [view, setView] = useState<View | null>(null);
  const [tab, setTab] = useState<Tab>("field");
  const tabsId = useId();
  const [picked, setSeed] = useState<CropId>("wheat");
  const [nowMs, setNowMs] = useState(0);
  const [toast, setToast] = useState<{ text: string; ok: boolean } | null>(null);
  const [harvestFx, setHarvestFx] = useState<Record<number, number>>({});
  const harvestCount = useRef(0);
  const [busy, setBusy] = useState(false);
  const queue = useRef<Mutation[]>([]);
  const confirmed = useRef<View | null>(null);
  const viewRef = useRef<View | null>(null);
  const readVersion = useRef(0);
  const refreshAfterSave = useRef(false);
  const toastTimer = useRef<number | undefined>(undefined);

  const say = useCallback((text: string, ok = false) => {
    window.clearTimeout(toastTimer.current);
    setToast({ text, ok });
    toastTimer.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  const errorText = useCallback((code?: string) => (t.errors as Record<string, string>)[code ?? "generic"] ?? t.errors.generic, [t]);

  const display = useCallback((next: View | null) => {
    viewRef.current = next;
    setView(next);
    setNowMs(Date.now());
  }, []);

  const accept = useCallback((data: Payload) => {
    if (!data?.state) throw new Error("Missing farm state");
    confirmed.current = { data, receivedAt: Date.now() };
    // A newer preview is already visible while its request is waiting.
    if (!queue.current.length) display(confirmed.current);
  }, [display]);

  const requireLogin = useCallback(() => {
    queue.current.length = 0;
    refreshAfterSave.current = false;
    confirmed.current = null;
    display(null);
    setLoad("login");
    setToast(null);
    setHarvestFx({});
    setSeed("wheat");
  }, [display]);

  const refresh = useCallback(async () => {
    if (queue.current.length) {
      refreshAfterSave.current = true;
      return;
    }
    refreshAfterSave.current = false;
    const version = ++readVersion.current;
    try {
      const res = await fetch("/api/stale-hry/farma", { cache: "no-store", signal: AbortSignal.timeout?.(20_000) });
      if (version !== readVersion.current) return;
      if (res.status === 401) return requireLogin();
      if (!res.ok) throw new Error("Farm unavailable");
      const data = (await res.json()) as Payload;
      if (version !== readVersion.current) return;
      accept(data);
      setLoad("ready");
    } catch {
      if (version === readVersion.current) setLoad((c) => (c === "ready" ? c : "unavailable"));
    }
  }, [accept, requireLogin]);

  useEffect(() => {
    const first = window.setTimeout(() => void refresh(), 0);
    const tick = window.setInterval(() => setNowMs(Date.now()), 1000);
    const sync = window.setInterval(() => void refresh(), 60_000);
    return () => {
      readVersion.current++;
      window.clearTimeout(first);
      window.clearTimeout(toastTimer.current);
      window.clearInterval(tick);
      window.clearInterval(sync);
    };
  }, [refresh]);

  const clock = view ? serverTime(view, nowMs) : 0;

  async function save() {
    while (queue.current.length) {
      const { body, okText } = queue.current[0];
      let message = t.errors.generic;
      try {
        const res = await fetch("/api/stale-hry/farma", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
          signal: AbortSignal.timeout?.(40_000),
        });
        if (res.status === 401) {
          requireLogin();
          break;
        }
        const json = await res.json();
        if (!res.ok) {
          message = errorText(json?.error);
          throw new Error(message);
        }
        queue.current.shift();
        accept(json);
        if (body.action === "fertilize") notifyAccountChanged();
        const msg = okText?.(json.gained ?? {});
        if (msg) say(msg, true);
      } catch {
        // Later taps may rely on the rejected action. Don't apply them to a different farm.
        queue.current.length = 0;
        setBusy(true);
        display(confirmed.current);
        setHarvestFx({});
        say(message);
        await refresh();
        break;
      }
    }
    setBusy(false);
    if (refreshAfterSave.current) void refresh();
  }

  function act(body: Mutation["body"], local?: Local, okText?: Mutation["okText"]) {
    const current = viewRef.current;
    if (!current || busy) return;
    if (local) {
      const result = local(current.data.state, serverTime(current, Date.now()), current.data.learningBonus);
      if (!result.ok) {
        say(errorText(result.error));
        return;
      }
      if ((body.action === "harvest" || body.action === "harvestAll") && !prefersReducedMotion()) {
        const id = ++harvestCount.current;
        const changes: Record<number, number> = {};
        current.data.state.plots.forEach((plot, i) => {
          if (plot && !result.state.plots[i]) changes[i] = id;
        });
        setHarvestFx((active) => ({ ...active, ...changes }));
      }
      display({ ...current, data: { ...current.data, state: result.state } });
    } else {
      // No safe local preview for point spending, purchases or random replacement orders.
      setBusy(true);
    }
    readVersion.current++;
    if (queue.current.push({ body, okText }) === 1) void save();
  }

  const header = (
    <header className="farm-hero">
      <h1 className="type-display">{t.title}</h1>
      {load !== "ready" && <p>{t.subtitle}</p>}
    </header>
  );

  if (load === "loading") {
    return (
      <div>
        {header}
        <p className="card idle-game-status text-[var(--muted)]" role="status">{t.loading}</p>
      </div>
    );
  }
  if (load === "login") {
    return (
      <div>
        {header}
        <div className="card idle-game-status flex flex-wrap items-center gap-3 sm:justify-between">
          <p className="login-prompt-text">{t.loginRequired}</p>
          <div className="farm-entry-actions">
            <Link href={authEntryHref(locale, "prihlaseni", { next: `/${locale}/stale-hry/farma` })} className="login-prompt-action">
              {t.login}
            </Link>
            <Link href={authEntryHref(locale, "registrace", { next: `/${locale}/stale-hry/farma` })} className="farm-entry-secondary">
              {REGISTER[locale]}
            </Link>
          </div>
        </div>
      </div>
    );
  }
  if (load === "unavailable" || !view) {
    return (
      <div>
        {header}
        <div className="card idle-game-status flex flex-wrap items-center gap-3 sm:justify-between">
          <p role="status">{t.unavailable}</p>
          <button type="button" className="login-prompt-action" onClick={() => { setLoad("loading"); void refresh(); }}>
            {t.retry}
          </button>
        </div>
      </div>
    );
  }

  const { state, points, learningBonus, bonuses, event } = view.data;
  const info = levelInfo(state.xp);
  const { level } = info;
  const seed = cropDef(picked).level <= level ? picked : "wheat";
  const selectedCrop = cropDef(seed).names[locale];
  const price = seedPrice(state, seed);
  const emptyPlots = state.plots.filter((plot) => !plot).length;
  const plantCount = Math.min(emptyPlots, price === 0 ? 1 : Math.floor(state.coins / price));
  const unlocked = CROPS.filter((c) => c.level <= level);
  const locked = CROPS.filter((c) => c.level > level);
  const capacity = siloCapacity(state);
  const used = stockTotal(state);
  const ripeCount = state.plots.filter((p) => isRipe(p, clock, learningBonus)).length;
  const harvestable = Math.min(ripeCount, Math.max(0, capacity - used));
  const siloBlocked = ripeCount > 0 && !harvestable;
  const priority = harvestable ? "harvest" : plantCount && !siloBlocked ? "plant" : "stock";
  const nextRipe = state.plots.reduce((ms, plot) => plot
    ? Math.min(ms, plot.plantedAt + growMs(plot.crop, learningBonus) - clock)
    : ms, Infinity);
  const readyAnimals = ANIMALS.reduce((s, a) => s + animalReady(a.id, state.animals[a.id], clock, learningBonus), 0);
  const itemName = (id: ItemId) => (isCrop(id) ? cropDef(id).names[locale] : PRODUCTS.find((p) => p.id === id)!.names[locale]);
  const canDeliver = (o: Order) => o.items.every((i) => (state.stock[i.item] ?? 0) >= i.qty);
  const deliverable = state.orders.filter(canDeliver).length;
  const stockEntries = (Object.entries(state.stock) as [ItemId, number][]).filter(([, q]) => q > 0);
  const stockValue = stockEntries.reduce((s, [id, q]) => s + itemPrice(id) * q, 0);
  const levelLabel = fill(t.level, { n: level });
  const eventName = event?.events ? eventLabel(event.events, event.focus, locale) : "";
  const eventBonus = bonuses?.event ?? event?.total ?? 0;
  const speedSources = [
    bonuses && bonuses.learning > 0 && fill(t.bonusLearning, { n: Math.round(bonuses.learning * 100) }),
    bonuses && bonuses.pet > 0 && fill(t.bonusPet, { n: Math.round(bonuses.pet * 100) }),
    bonuses && bonuses.city > 0 && fill(t.bonusCity, { n: Math.round(bonuses.city * 100) }),
    eventBonus > 0 && [fill(t.bonusEvent, { n: Math.round(eventBonus * 100) }), eventName].filter(Boolean).join(" · "),
    bonuses?.boost && fill(t.bonusBoost, { n: Math.round(bonuses.boost * 100) }),
  ].filter((source) => typeof source === "string");

  const challenge = getChallengeText(locale);
  const coins = (n: number) => `${n.toLocaleString(locale)} ${challenge.currency.farm}`;

  const tabs: { id: Tab; label: string; ready?: string }[] = [
    { id: "field", label: t.tabs.field, ready: ripeCount ? `${t.harvest}: ${ripeCount}` : undefined },
    { id: "animals", label: t.tabs.animals, ready: readyAnimals ? fill(t.collect, { n: readyAnimals }) : undefined },
    { id: "silo", label: t.tabs.silo },
    { id: "orders", label: t.tabs.orders, ready: deliverable ? `${t.deliver}: ${deliverable}` : undefined },
    { id: "challenges", label: challenge.title },
  ];

  function focusTab(id: Tab) {
    setTab(id);
    document.getElementById(`${tabsId}-tab-${id}`)?.focus();
  }

  const panelProps = (id: Tab) => ({
    id: `${tabsId}-panel-${id}`,
    role: "tabpanel",
    "aria-labelledby": `${tabsId}-tab-${id}`,
    hidden: tab !== id,
    tabIndex: 0,
    "aria-busy": busy,
  });

  function renderSeed(c: CropDef) {
    const isLocked = level < c.level;
    const active = seed === c.id;
    return (
      <button
        key={c.id}
        type="button"
        disabled={isLocked}
        aria-pressed={active}
        onClick={() => setSeed(c.id)}
        className="farm-seed"
      >
        <span className="farm-seed-art">
          <Sprite src={itemSprite(c.id)} name={c.id} className="size-full" />
        </span>
        <strong className="farm-seed-name">{c.names[locale]}</strong>
        <span className="farm-seed-meta">
          {isLocked ? (
            <span>{fill(t.levelNeeded, { n: c.level })}</span>
          ) : (
            <>
              <span className="farm-price">{coins(seedPrice(state, c.id))}</span>
              <span>{formatLeft(growMs(c.id, learningBonus), t)}</span>
            </>
          )}
          {active && <span className="farm-seed-picked" aria-hidden="true">✓</span>}
        </span>
      </button>
    );
  }

  return (
    <div>
      <div className="farm-overview">
        {header}

        <div className="card farm-hud">
          <dl className="farm-wallet">
            <div>
              <dt>{t.coins}</dt>
              <dd>{state.coins.toLocaleString(locale)}</dd>
            </div>
            <div>
              <dt>{t.points}</dt>
              <dd>{points.toLocaleString(locale)}</dd>
            </div>
          </dl>
          <div className="farm-level">
            <div className="farm-level-label">
              <strong>{levelLabel}</strong>
              <span>{info.maxed ? t.maxLevel : fill(t.toNext, { n: info.needed - info.intoLevel })}</span>
            </div>
            <div
              className="farm-level-meter"
              role="progressbar"
              aria-label={levelLabel}
              aria-valuenow={info.percent}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div className="idle-game-meter h-full bg-[var(--accent-green)]" style={{ width: `${info.percent}%` }} />
            </div>
          </div>
          {learningBonus > 0 && (
            <div className="farm-bonuses">
              <details className="farm-speed">
                <summary>{fill(t.speedBonus, { n: Math.round(learningBonus * 100) })}</summary>
                {speedSources.length > 0 && (
                  <ul>
                    {speedSources.map((source) => <li key={source}>{source}</li>)}
                  </ul>
                )}
                <p>{t.speedHint}</p>
              </details>
            </div>
          )}
        </div>
      </div>

      <div className="farm-tabs" role="tablist" aria-label={t.title}>
        {tabs.map((x, index) => (
          <button
            key={x.id}
            type="button"
            role="tab"
            id={`${tabsId}-tab-${x.id}`}
            aria-controls={`${tabsId}-panel-${x.id}`}
            aria-selected={tab === x.id}
            aria-label={x.ready ? `${x.label} · ${x.ready}` : undefined}
            title={x.ready}
            tabIndex={tab === x.id ? 0 : -1}
            onClick={() => setTab(x.id)}
            onKeyDown={(event) => {
              const last = tabs.length - 1;
              const next = event.key === "ArrowRight" ? (index + 1) % tabs.length
                : event.key === "ArrowLeft" ? (index + last) % tabs.length
                : event.key === "Home" ? 0
                : event.key === "End" ? last
                : null;
              if (next === null) return;
              event.preventDefault();
              focusTab(tabs[next].id);
            }}
          >
            {x.label}
            {x.ready && <span className="farm-tab-ready" aria-hidden="true" />}
          </button>
        ))}
      </div>

      <div {...panelProps("field")}>
        {tab === "field" && <div className="farm-field">
          <div className="farm-actions" role="group" aria-label={t.tabs.field}>
            <button
              type="button"
              disabled={busy || plantCount === 0}
              onClick={() => act({ action: "plantAll", crop: seed }, (s, n) => plantAll(s, seed, n), () => t.toast.planted)}
              className={`btn-bouncy farm-plant ${priority === "plant" ? "farm-primary" : "farm-secondary"}`}
            >
              {t.plantAll}
              <span>
                <span>{plantCount > 0 && `${plantCount}× `}{selectedCrop}</span>{" "}
                {plantCount > 0 && <span className="farm-price">{coins(plantCount * price)}</span>}
              </span>
            </button>
            <button
              type="button"
              disabled={busy || !harvestable}
              onClick={() => act({ action: "harvestAll" }, harvestAll, (g) => fill(t.toast.harvested, { n: g.items ?? 0 }))}
              className={`btn-bouncy farm-harvest ${priority === "harvest" ? "farm-primary" : "farm-secondary"}`}
            >
              {t.harvestAll} {harvestable > 0 && `(${harvestable})`}
              {nextRipe > 0 && Number.isFinite(nextRipe) && (
                <span className="farm-next">{fill(t.growing, { t: formatLeft(nextRipe, t) })}</span>
              )}
            </button>
            {used > 0 && (
              <button
                type="button"
                onClick={() => focusTab(deliverable ? "orders" : "silo")}
                className={`btn-bouncy farm-jump ${priority === "stock" ? "farm-primary" : "farm-secondary"}`}
              >
                {deliverable ? `${t.tabs.orders} (${deliverable})` : fill(t.siloUsed, { a: used, b: capacity })}
              </button>
            )}
            {siloBlocked ? (
              <p className="farm-note" role="status">{t.errors["silo-full"]}</p>
            ) : emptyPlots > 0 && !plantCount && (
              <p className="farm-note" role="status">{t.errors["not-enough-coins"]}</p>
            )}
          </div>

          <FarmCropPlanner
            locale={locale}
            state={state}
            seed={seed}
            bonus={learningBonus}
            onSelect={setSeed}
            renderCrop={renderCrop}
            formatTime={formatLeft}
          />

          <section className="card farm-seed-panel" aria-labelledby={`${tabsId}-seeds`}>
            <div className="farm-section-head">
              <h2 id={`${tabsId}-seeds`} className="type-h3">{t.seedsTitle}</h2>
              <details className="farm-help">
                <summary>{t.howToPlay}</summary>
                <p>{t.subtitle} {t.seedHint}</p>
              </details>
            </div>
            <div className="farm-crop-grid">{unlocked.map(renderSeed)}</div>
            {locked.length > 0 && (
              <details className="farm-locked">
                <summary>{t.lockedSeeds} ({locked.length})</summary>
                <div className="farm-crop-grid">{locked.map(renderSeed)}</div>
              </details>
            )}
          </section>

          <section className="card farm-plot-panel" aria-labelledby={`${tabsId}-plots`}>
            <div className="farm-section-head">
              <h2 id={`${tabsId}-plots`} className="type-h3">{t.plotsTitle}</h2>
            </div>
            <div className="farm-plot-grid">
              {state.plots.map((plot, i) => {
                const progress = plotProgress(plot, clock, learningBonus);
                const stage = stageOf(progress);
                const effect = harvestFx[i];
                const ripe = !!plot && progress >= 1;
                const left = plot ? formatLeft((1 - progress) * growMs(plot.crop, learningBonus), t) : "";
                const cropName = cropDef(plot?.crop ?? seed).names[locale];
                const label = plot
                  ? `${cropName}: ${ripe ? t.harvest : fill(t.growing, { t: left })} · ${i + 1}`
                  : `${t.plant} · ${cropName} · ${t.emptyPlot} ${i + 1} · ${coins(price)}`;
                return (
                  <div key={i} className="relative">
                    <button
                      type="button"
                      aria-label={label}
                      disabled={busy || (plot ? !ripe : !plantCount)}
                      onClick={() => {
                        if (!plot) {
                          act({ action: "plant", plot: i, crop: seed }, (s, n) => plant(s, i, seed, n), () => t.toast.planted);
                        } else if (ripe) {
                          act({ action: "harvest", plot: i }, (s, n, b) => harvest(s, i, n, b), (g) => fill(t.toast.harvested, { n: g.items ?? 1 }));
                        }
                      }}
                      className="farm-plot"
                      data-ripe={ripe || undefined}
                      data-growing={(!!plot && !ripe) || undefined}
                    >
                      <span className="farm-plot-bed" aria-hidden="true">
                        {plot && (
                          <span key={`${plot.crop}-${plot.plantedAt}-${stage}`} className="farm-voxel-grow absolute inset-0 block">
                            {renderCrop(plot.crop, stage, ripe)}
                          </span>
                        )}
                        {plot && !ripe && <span className="farm-plot-progress" aria-hidden style={{ width: `${progress * 100}%` }} />}
                        {effect && (
                          <VoxelBurst key={effect} kind="harvest" className="left-1/2 top-[60%]" onComplete={() => {
                            setHarvestFx((active) => {
                              if (active[i] !== effect) return active;
                              const next = { ...active };
                              delete next[i];
                              return next;
                            });
                          }} />
                        )}
                      </span>
                      <span className="farm-plot-label">
                        {plot ? <>{cropName}<br />{ripe ? t.harvest : left}</> : t.plant}
                      </span>
                    </button>
                    {plot && !ripe && points >= FERTILIZE_POINTS_COST && (
                      <button
                        type="button"
                        title={t.fertilizeHint}
                        aria-label={`${fill(t.fertilize, { n: FERTILIZE_POINTS_COST })} · ${cropName} · ${i + 1}`}
                        disabled={busy}
                        onClick={() => act({ action: "fertilize", plot: i }, undefined, () => t.toast.fertilized)}
                        className="farm-fertilize flex items-center justify-center border-2 border-[var(--edge)] bg-[var(--accent-yellow)] text-sm leading-none hover:brightness-110"
                      >
                        {fill(t.fertilize, { n: FERTILIZE_POINTS_COST })}
                      </button>
                    )}
                  </div>
                );
              })}
              {state.plots.length < MAX_PLOTS && (
                <button
                  type="button"
                  onClick={() => act({ action: "buyPlot" }, (s) => buyPlot(s), () => t.toast.bought)}
                  disabled={busy || level < plotLevel(state.plots.length) || state.coins < plotCost(state.plots.length)}
                  className="farm-plot-buy"
                >
                  <span>{fill(t.buyPlot, { n: coins(plotCost(state.plots.length)) })}</span>
                  {level < plotLevel(state.plots.length) && <span>{fill(t.levelNeeded, { n: plotLevel(state.plots.length) })}</span>}
                </button>
              )}
            </div>
          </section>
        </div>}
      </div>

      <div {...panelProps("animals")}>
        {tab === "animals" && <section className="farm-stage">
          <div className="card farm-stage-head">
            <div>
              <h2 className="text-lg font-bold" style={{ fontFamily: "var(--font-heading)" }}>
                {t.animalsTitle}
              </h2>
              <p className="max-w-2xl text-sm text-[var(--muted)]">{t.animalsHint}</p>
            </div>
            <button
              type="button"
              disabled={busy || readyAnimals === 0}
              onClick={() => act({ action: "collectAll" }, (s, n, b) => collectAll(s, n, b), (g) => fill(t.toast.collected, { n: g.items ?? 0 }))}
              className="btn-bouncy farm-primary px-4 py-2 font-bold"
            >
              {t.collectAll}
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {ANIMALS.map((a) => {
              const stock = state.animals[a.id];
              const owned = stock?.count ?? 0;
              const locked = level < a.level;
              const ready = animalReady(a.id, stock, clock, learningBonus);
              const interval = animalIntervalMs(a.id, learningBonus);
              const full = owned > 0 && ready >= owned * ANIMAL_BATCH_CAP;
              const frac = stock && !full ? ((clock - stock.lastCollect) % interval) / interval : full ? 1 : 0;
              const price = animalPrice(a.id, owned);
              return (
                <article key={a.id} className={`card flex flex-col gap-3 p-4 ${locked ? "farm-animal-locked" : ""}`}>
                  <div className="flex items-center gap-3">
                    <Sprite src={ANIMAL_SPRITES.has(a.id) ? `/farm/animals/${a.id}.webp` : undefined} name={a.id} className="h-20 w-20 shrink-0" />
                    <div className="min-w-0">
                      <h3 className="font-bold leading-tight">{a.names[locale]}</h3>
                      <p className="text-xs text-[var(--muted)]">{fill(t.owned, { n: owned, max: MAX_ANIMALS_PER_KIND })}</p>
                      <p className="mt-1 text-xs text-[var(--muted)]">
                        {fill(t.makes, { name: PRODUCTS.find((p) => p.id === a.product)!.names[locale], t: formatLeft(interval, t) })}
                      </p>
                    </div>
                  </div>
                  {owned > 0 && (
                    <div>
                      <div className="h-3 overflow-hidden rounded-full border-2 border-[var(--edge)] bg-[var(--surface-muted)]">
                        <div className="idle-game-meter h-full bg-[var(--accent-yellow)]" style={{ width: `${Math.round(frac * 100)}%` }} />
                      </div>
                      <p className="mt-1 text-xs text-[var(--muted)]">{ready > 0 ? `${ready}×` : t.nothingYet}{!full && ` · ${fill(t.nextIn, { t: formatLeft((1 - frac) * interval, t) })}`}</p>
                    </div>
                  )}
                  <div className="mt-auto flex flex-wrap gap-2">
                    {ready > 0 && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => act({ action: "collect", animal: a.id }, (s, n, b) => collect(s, a.id, n, b), (g) => fill(t.toast.collected, { n: g.items ?? 0 }))}
                        className="btn-bouncy farm-secondary flex-1 px-3 py-2 font-bold"
                      >
                        {fill(t.collect, { n: ready })}
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={busy || locked || owned >= MAX_ANIMALS_PER_KIND || state.coins < price}
                      onClick={() => act({ action: "buyAnimal", animal: a.id }, undefined, () => t.toast.bought)}
                      className="btn-bouncy farm-secondary flex-1 px-3 py-2 font-bold"
                    >
                      {locked ? fill(t.levelNeeded, { n: a.level }) : owned >= MAX_ANIMALS_PER_KIND ? t.maxAnimals : fill(t.buyAnimal, { n: coins(price) })}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>}
      </div>

      <div {...panelProps("silo")}>
        {tab === "silo" && <section className="farm-stage">
          <div className="card farm-stage-silo">
            <h2 className="type-h3">{t.siloTitle}</h2>
            <div className="mb-1 flex flex-wrap justify-between gap-x-3 gap-y-1 text-sm font-semibold tabular-nums">
              <span>{fill(t.siloUsed, { a: used, b: capacity })}</span>
              <span className="text-[var(--muted)]">{state.siloUpgrades} / {MAX_SILO_UPGRADES}</span>
            </div>
            <div className="h-3.5 overflow-hidden rounded-full border-2 border-[var(--edge)] bg-[var(--surface-muted)]"
              role="progressbar" aria-label={t.siloTitle} aria-valuenow={Math.min(used, capacity)} aria-valuemax={capacity}
              aria-valuetext={fill(t.siloUsed, { a: used, b: capacity })}>
              <div className={`idle-game-meter h-full ${used >= capacity ? "bg-[var(--danger-fill)]" : "bg-[var(--accent-green)]"}`} style={{ width: `${Math.min(100, (used / capacity) * 100)}%` }} />
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                disabled={busy || stockEntries.length === 0}
                onClick={() => act({ action: "sell", item: "all" }, (s) => sell(s, "all"), (g) => fill(t.toast.sold, { n: g.coins ?? 0 }))}
                className="btn-bouncy farm-primary px-4 py-2 font-bold"
              >
                {fill(t.sellAll, { n: coins(stockValue) })}
              </button>
              <button
                type="button"
                disabled={busy || state.siloUpgrades >= MAX_SILO_UPGRADES || state.coins < siloUpgradeCost(state.siloUpgrades)}
                onClick={() => act({ action: "upgradeSilo" }, undefined, () => t.toast.upgraded)}
                className="btn-bouncy farm-secondary px-4 py-2 font-bold"
              >
                {state.siloUpgrades >= MAX_SILO_UPGRADES ? t.maxSilo : fill(t.upgradeSilo, { n: coins(siloUpgradeCost(state.siloUpgrades)), cap: SILO_STEP })}
              </button>
            </div>
          </div>
          {stockEntries.length === 0 ? (
            <div className="card farm-stage-empty">
              <p>{t.siloEmpty}</p>
              <button type="button" className="btn-bouncy farm-secondary" onClick={() => focusTab("field")}>{t.tabs.field}</button>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {stockEntries.map(([id, qty]) => (
                <div key={id} className="card farm-stock-item flex flex-wrap items-center gap-3 p-3">
                  <Sprite src={itemSprite(id)} name={id} className="h-14 w-14 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="font-bold leading-tight">
                      {itemName(id)} <span className="text-[var(--muted)]">×{qty}</span>
                    </p>
                    <p className="text-xs text-[var(--muted)]">{fill(t.each, { n: coins(itemPrice(id)) })}</p>
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => act({ action: "sell", item: id }, (s) => sell(s, id), (g) => fill(t.toast.sold, { n: g.coins ?? 0 }))}
                    className="btn-bouncy farm-secondary shrink-0 px-3 py-1.5 font-bold"
                  >
                    {fill(t.sell, { n: coins(itemPrice(id) * qty) })}
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>}
      </div>

      <div {...panelProps("orders")}>
        {tab === "orders" && <section className="farm-stage">
          <div className="card farm-stage-head">
            <div>
              <h2 className="type-h3">{t.ordersTitle}</h2>
              <p>{t.ordersHint}</p>
            </div>
            <span className="farm-orders-done">{fill(t.ordersDone, { n: state.ordersDone })}</span>
          </div>
          <div className="farm-order-grid">
            {state.orders.map((o) => {
              const ok = canDeliver(o);
              return (
                <article key={o.id} className="card farm-order-card flex flex-col gap-3" data-ready={ok || undefined}>
                  <ul className="flex flex-col gap-2">
                    {o.items.map((i) => {
                      const have = state.stock[i.item] ?? 0;
                      return (
                        <li key={i.item} className="flex items-center gap-2">
                          <Sprite src={itemSprite(i.item)} name={i.item} className="h-10 w-10 shrink-0" />
                          <span className="min-w-0 flex-1 font-semibold">{itemName(i.item)}</span>
                          <span className={`pill px-2 py-0.5 text-xs ${have >= i.qty ? "accent-fill [--control-accent:var(--accent-green)]" : "bg-[var(--surface-muted)]"}`}>
                            {have}/{i.qty}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                  <p className="text-sm font-semibold">
                    {t.reward}: <span className="farm-price">{coins(o.coins)}</span> · {o.xp} XP
                  </p>
                  <button
                    type="button"
                    disabled={busy || !ok}
                    onClick={() => act({ action: "deliver", order: o.id }, undefined, (g) => fill(t.toast.delivered, { n: g.coins ?? o.coins }))}
                    className="btn-bouncy farm-primary mt-auto px-4 py-2 font-bold"
                  >
                    {t.deliver}
                  </button>
                </article>
              );
            })}
          </div>
        </section>}
      </div>

      {/* Keep the current question and pending answer when switching farm tabs. */}
      <div {...panelProps("challenges")}>
        <ChallengePanel game="farm" locale={locale} onChange={() => void refresh()} />
      </div>

      {toast && (
        <div
          role="status"
          className={`pill pointer-events-none fixed inset-x-0 bottom-6 z-50 mx-auto w-fit px-4 py-2 text-sm shadow-lg ${
            toast.ok ? "accent-fill [--control-accent:var(--accent-green)]" : "bg-[var(--danger-fill)] text-white"
          }`}
        >
          {toast.text}
        </div>
      )}
    </div>
  );
}
