"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { PetArt } from "@/components/idle/PetArt";
import { PetHabitat } from "./PetHabitat";
import type { PetAction } from "@/lib/pets3d";
import { fillN, getPetText } from "@/i18n/pets";
import {
  HAPPY_DECAY_PER_HOUR,
  MAX_UPGRADE_LEVEL,
  playCooldownMs,
  SPECIES,
  TREAT_POINTS_COST,
  UPGRADES,
  feedCost,
  hungerDecayPerHour,
  levelFromGrowth,
  moodOf,
  stageFromLevel,
  farmFeedGrowth,
  upgradeCost,
  type ErrorCode,
  type LevelInfo,
  type PetGameState,
  type SpeciesId,
} from "@/lib/idle/pets";
import { notifyAccountChanged } from "@/lib/account-events";
import { EventPill, type EventInfo } from "@/components/idle/EventPill";
import { cropDef, isCrop, itemPrice, productDef, type ItemId } from "@/lib/idle/farm";
import { SHOP_ITEMS } from "@/lib/shop";
import { RECIPES, petAccessoryRef } from "@/lib/craft";
import { ChallengePanel } from "@/components/idle/ChallengePanel";
import { tr8, type Locale } from "@/i18n/config";
import { getChallengeText } from "@/i18n/challenge";
import { getFarmText } from "@/i18n/farm";
import { IdleGate, useIdleDeck } from "./IdleDeck";

const CARE = tr8("Péče", "Care", "Pflege", "Уход", "Догляд", "お世話", "Cuidados", "Soins");
const SELECTED = tr8("Vybráno", "Selected", "Ausgewählt", "Выбран", "Вибрано", "選択中", "Elegido", "Sélectionné");

type Payload = {
  state: PetGameState;
  points: number;
  accessories: string[];
  farmStock?: Partial<Record<ItemId, number>>;
  event?: EventInfo;
  learningBonus: number;
  now: number;
  incomePerHour: number;
  offlineCapHours: number;
  level: LevelInfo | null;
};

type View = { data: Payload; receivedAt: number };
type Load = "loading" | "login" | "unavailable" | "ready";

const SYNC_EVERY_MS = 60_000;

function clamp(value: number) {
  return Math.max(0, Math.min(100, value));
}

function Bar({ value, color, label }: { value: number; color: string; label: string }) {
  return (
    <div>
      <div className="mb-1 flex flex-wrap gap-x-2 justify-between text-xs font-semibold text-[var(--muted)]">
        <span>{label}</span>
        <span>{Math.round(value)} %</span>
      </div>
      <div
        className="oc-meter"
        role="progressbar"
        aria-valuenow={Math.round(value)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
      >
        <div className="idle-game-meter h-full" style={{ width: `${value}%`, background: color }} />
      </div>
    </div>
  );
}

function PetPortrait({ species }: { species: SpeciesId }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <PetArt species={species} stage={2} mood="happy" size={124} />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/pets/${species}-happy.webp`} width="124" height="124" alt="" loading="lazy" decoding="async" onError={() => setFailed(true)} />;
}

export function PetGame({ locale }: { locale: Locale }) {
  const t = getPetText(locale);
  const challenge = getChallengeText(locale);
  const deck = useIdleDeck<"care" | "upgrades" | "pets" | "challenges">("care");
  const habitat = useRef<HTMLElement>(null);
  const [previewHours, setPreviewHours] = useState(0);
  const readVersion = useRef(0);
  const [view, setView] = useState<View | null>(null);
  const [load, setLoad] = useState<Load>("loading");
  const [nowMs, setNowMs] = useState(0);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);
  const [nameDraft, setNameDraft] = useState("");
  // Poslední úspěšná akce, kterou 3D mazlíček přehraje (krmení, hraní, pamlsek).
  const [petAction, setPetAction] = useState<{ id: number; kind: PetAction; gain: number } | null>(null);

  const apply = useCallback((data: Payload) => {
    const now = Date.now();
    readVersion.current++;
    setView({ data, receivedAt: now });
    setNowMs(now);
    setLoad("ready");
  }, []);

  const sync = useCallback(async () => {
    const version = ++readVersion.current;
    try {
      const res = await fetch("/api/stale-hry/mazlicci", { cache: "no-store" });
      if (version !== readVersion.current) return;
      if (res.status === 401) {
        setLoad("login");
        return;
      }
      if (!res.ok) {
        setLoad((current) => (current === "ready" ? current : "unavailable"));
        return;
      }
      const data = await res.json();
      if (version === readVersion.current) apply(data);
    } catch {
      if (version === readVersion.current) setLoad((current) => (current === "ready" ? current : "unavailable"));
    }
  }, [apply]);

  useEffect(() => {
    const first = window.setTimeout(sync, 0);
    const id = window.setInterval(sync, SYNC_EVERY_MS);
    return () => {
      window.clearTimeout(first);
      window.clearTimeout(toastTimer.current);
      window.clearInterval(id);
    };
  }, [sync]);

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  function showMessage(text: string, ok = false) {
    window.clearTimeout(toastTimer.current);
    setMessage({ text, ok });
    toastTimer.current = window.setTimeout(() => setMessage(null), 3500);
  }

  async function act(body: Record<string, unknown>) {
    if (busy) return;
    readVersion.current++;
    setBusy(true);
    try {
      const res = await fetch("/api/stale-hry/mazlicci", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 401) return setLoad("login");
        const code = (json.error as ErrorCode | "conflict" | undefined) ?? "generic";
        showMessage((t.errors[code] ?? t.errors.generic) + (json.detail ? ` (${json.detail})` : ""));
        if (code === "conflict") void sync();
        return;
      }
      apply(json);
      setPreviewHours(0);
      const kind: PetAction | null = body.action === "feed" || body.action === "feedFarm" ? "feed" : body.action === "play" ? "play" : body.action === "treat" ? "joy" : null;
      if (kind) {
        const before = view?.data.state;
        const after: PetGameState = json.state;
        const gain = before?.active && before.active === after.active
          ? (after.pets[before.active]?.growth ?? 0) - (before.pets[before.active]?.growth ?? 0) : 0;
        setPetAction((prev) => ({ id: (prev?.id ?? 0) + 1, kind, gain }));
      }
      if (body.action === "adopt") {
        setPetAction(null);
        setNameDraft("");
        deck.jump("care");
        requestAnimationFrame(() => habitat.current?.focus());
      }
      if (body.action === "treat" || body.action === "adopt") notifyAccountChanged();
      if (body.action === "rename") setNameDraft("");
      if (body.action === "feedFarm") showMessage(t.farmFeedDone, true);
    } catch {
      showMessage(t.errors.generic);
    } finally {
      setBusy(false);
    }
  }

  if (load !== "ready" || !view) {
    return <IdleGate locale={locale} slug="mazlicci" text={t} intro={t.subtitle} prompt={t.loginRequired} load={load}
      retry={() => { setLoad("loading"); void sync(); }} />;
  }

  const { data, receivedAt } = view;
  const state = data.state;
  const hoursSince = Math.max(0, (nowMs - receivedAt) / 3_600_000);
  const coins = Math.floor(state.coins + data.incomePerHour * hoursSince);
  const toastEl = message && <div role="status" className="oc-toast" data-ok={message.ok}>{message.text}</div>;

  const header = (
    <header className="oc-card oc-head">
      <h1>{t.title}</h1>
      <dl className="oc-balances">
        {state.active && <div><dt>{t.coins}</dt><dd>{coins.toLocaleString(locale)}</dd></div>}
        <div><dt>{t.points}</dt><dd>{data.points.toLocaleString(locale)}</dd></div>
      </dl>
    </header>
  );

  const speciesPicker = (title: string, hint?: string) => (
    <section className="oc-stack">
      <h2>{title}</h2>
      {hint && <p className="oc-muted">{hint}</p>}
      <div className="oc-species">
        {SPECIES.map((s) => {
          const owned = state.pets[s.id];
          const affordable = data.points >= s.pointsCost;
          const isActive = state.active === s.id;
          const label = owned?.name || t.species[s.id];
          return (
            <article key={s.id} className="oc-card oc-choice" data-active={isActive}>
              <div className="oc-portrait" aria-hidden>
                <PetPortrait species={s.id} />
              </div>
              <h3>{label}</h3>
              <p className="oc-muted">{owned ? `${t.level} ${levelFromGrowth(owned.growth)}` : s.pointsCost === 0 ? t.free : fillN(t.pointsCost, s.pointsCost)}</p>
              <button
                type="button"
                disabled={busy || isActive || (!owned && !affordable)}
                onClick={() => act({ action: "adopt", species: s.id })}
                className={`oc-btn ${!owned && !s.pointsCost ? "oc-main" : ""}`}
              >
                <span>{isActive ? SELECTED[locale] : !owned && !affordable ? fillN(t.needPoints, s.pointsCost - data.points) : owned ? t.switchPet : t.adopt}</span>
                <span className="sr-only">: {label}</span>
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );

  if (!state.active || !state.pets[state.active]) {
    return (
      <div className="oc-game oc-pets">
        {header}
        {speciesPicker(t.chooseTitle, t.chooseHint)}
        {toastEl}
      </div>
    );
  }

  const stats = state.pets[state.active]!;
  const hunger = clamp(stats.hunger - hungerDecayPerHour(state) * hoursSince);
  const happy = clamp(stats.happy - HAPPY_DECAY_PER_HOUR * hoursSince);
  const level = data.level ?? { level: levelFromGrowth(stats.growth), percent: 0, intoLevel: 0, needed: 0, maxed: false };
  const mood = moodOf({ ...stats, hunger, happy });
  const serverNow = data.now + (nowMs - receivedAt);
  const cooldownLeft = Math.max(0, Math.ceil((state.lastPlayAt + playCooldownMs(state) - serverNow) / 1000));
  const feedPrice = feedCost(level.level);
  const bonusPercent = Math.round(data.learningBonus * 100);

  const name = stats.name || t.species[state.active];
  const preferFeed = (mood === "hungry" || cooldownLeft > 0) && coins >= feedPrice;
  const stock = (Object.entries(data.farmStock ?? {}) as [ItemId, number][]).filter(([, qty]) => qty > 0);

  return (
    <div className="oc-game oc-pets">
      {header}
      {deck.navigation(t.title, [
        { key: "care", label: CARE[locale] },
        { key: "upgrades", label: t.upgradesTitle },
        { key: "pets", label: t.title },
        { key: "challenges", label: challenge.title },
      ])}

      <div {...deck.panel("care")}>
        <div className="oc-care">
          <section ref={habitat} className="oc-card oc-pet-stage" aria-label={name} tabIndex={-1}>
            <PetHabitat
              state={state}
              current={{ ...stats, hunger, happy }}
              locale={locale}
              hours={previewHours}
              onHours={setPreviewHours}
              species={state.active}
              stage={stageFromLevel(level.level)}
              maxed={level.maxed}
              accessory={stats.accessory}
              action={petAction}
              label={name}
            />
            {petAction && petAction.gain > 0 && (
              <span key={petAction.id} className="oc-gain" aria-hidden onAnimationEnd={() => {
                setPetAction((current) => current && current.id === petAction.id ? { ...current, gain: 0 } : current);
              }}>{fillN(t.farmFeedGain, petAction.gain)}</span>
            )}
          </section>

          <section className="oc-card oc-stack">
            <div className="oc-needs">
              <Bar value={hunger} color={hunger < 25 ? "var(--game-coral)" : "var(--game-mint)"} label={t.hunger} />
              <Bar value={happy} color={happy < 30 ? "var(--game-coral)" : "var(--game-sky)"} label={t.happy} />
            </div>

            <div className="oc-actions">
              <button type="button" disabled={busy || coins < feedPrice} onClick={() => act({ action: "feed" })}
                className={`oc-btn ${preferFeed ? "oc-main" : ""}`}>
                {fillN(t.feed, feedPrice)}
              </button>
              <button type="button" disabled={busy || cooldownLeft > 0} onClick={() => act({ action: "play" })}
                className={`oc-btn ${!preferFeed ? "oc-main" : ""}`}>
                {t.play}{cooldownLeft > 0 && ` · ${fillN(t.playIn, cooldownLeft)}`}
              </button>
              <button type="button" disabled={busy || data.points < TREAT_POINTS_COST} onClick={() => act({ action: "treat" })}
                className="oc-btn" title={t.treatHint}>
                {fillN(t.treat, TREAT_POINTS_COST)}
              </button>
            </div>

            <div>
              <div className="oc-row">
                <h2>{t.level} {level.level}</h2>
                <span className="oc-muted">{level.maxed ? t.maxLevel : fillN(t.toNext, level.needed - level.intoLevel)}</span>
              </div>
              <div className="oc-meter oc-level" role="progressbar" aria-label={t.level} aria-valuenow={level.percent} aria-valuemin={0} aria-valuemax={100}>
                <div className="idle-game-meter" style={{ width: `${level.percent}%` }} />
              </div>
            </div>

            <details className="oc-details">
              <summary>{t.farmFeedTitle} ({stock.length})</summary>
              <p>{t.farmFeedHint}</p>
              {stock.length === 0 ? (
                <div className="oc-stack">
                  <p>{t.farmFeedEmpty}</p>
                  <Link href={`/${locale}/stale-hry/farma`} className="oc-btn">{getFarmText(locale).title}</Link>
                </div>
              ) : (
                <ul className="oc-stack">
                  {stock.map(([id, qty]) => {
                    const name = isCrop(id) ? cropDef(id).names[locale] : productDef(id as Parameters<typeof productDef>[0]).names[locale];
                    return (
                      <li key={id}>
                        <button type="button" disabled={busy || !state.active} onClick={() => act({ action: "feedFarm", item: id })}
                          className="oc-btn oc-stock">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img loading="lazy" decoding="async" src={`/farm/icons/${id}.webp`} alt="" width="34" height="34" onError={(e) => { e.currentTarget.hidden = true; }} />
                          <span>{name} ×{qty}</span>
                          <span className="oc-good">{fillN(t.farmFeedGain, farmFeedGrowth(itemPrice(id)))}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </details>
            <div className="oc-row">
              <span>{fillN(t.perHour, Math.round(data.incomePerHour))}</span>
              {bonusPercent > 0 && <span className="oc-good">{fillN(t.learningBonus, bonusPercent)}</span>}
              <EventPill event={data.event} locale={locale} />
            </div>
            <details className="oc-details">
              <summary>{getFarmText(locale).howToPlay}</summary>
              <p>{t.subtitle}</p>
              <p>{t.treatHint}</p>
              <p>{fillN(t.offlineNote, data.offlineCapHours)} {t.learningHint}</p>
            </details>
          </section>

          <div className="oc-card oc-custom">
            <details className="oc-details">
              <summary>{t.rename}</summary>
              <form className="oc-row" onSubmit={(e) => {
                e.preventDefault();
                if (nameDraft.trim()) void act({ action: "rename", name: nameDraft });
              }}>
                <input value={nameDraft} onChange={(e) => setNameDraft(e.target.value)} maxLength={16}
                  placeholder={t.namePlaceholder} aria-label={t.rename} />
                <button type="submit" disabled={busy || !nameDraft.trim()} className="oc-btn">{t.save}</button>
              </form>
            </details>
            <details className="oc-details">
              <summary>{t.accessoriesTitle}</summary>
              <div className="oc-options">
                {[null, ...data.accessories].map((ref) => {
                  const item = ref ? SHOP_ITEMS.find((i) => i.kind === "pet" && i.ref === ref) ?? RECIPES.find((r) => r.category === "pet-acc" && petAccessoryRef(r) === ref) : null;
                  return (
                    <button key={ref ?? "none"} type="button" disabled={busy}
                      onClick={() => act({ action: "accessory", accessory: ref })}
                      aria-pressed={(stats.accessory ?? null) === ref} className="oc-btn">
                      <PetArt species={state.active!} stage={2} mood="happy" size={44} accessory={ref} />
                      {item ? item.names[locale] : t.noAccessory}
                    </button>
                  );
                })}
              </div>
            </details>
          </div>
        </div>
      </div>
      <div {...deck.panel("upgrades")}>
        <div className="oc-tiles">
          {UPGRADES.map((id) => {
            const lvl = state.upgrades[id];
            const maxed = lvl >= MAX_UPGRADE_LEVEL;
            const cost = upgradeCost(lvl);
            return (
              <article key={id} className="oc-card oc-upgrade">
                <div className="oc-row">
                  <h2>{t.upgrades[id].name}</h2>
                  <span>{t.upgradeLevel} {lvl}/{MAX_UPGRADE_LEVEL}</span>
                </div>
                <div className="oc-rank" aria-hidden>
                  {Array.from({ length: MAX_UPGRADE_LEVEL }, (_, n) => <span key={n} data-on={n < lvl} />)}
                </div>
                <p className="oc-muted">{t.upgrades[id].effect}</p>
                <button type="button" disabled={busy || maxed || coins < cost} onClick={() => act({ action: "upgrade", upgrade: id })} className="oc-btn oc-main">
                  {maxed ? t.maxed : `${fillN(t.buy, cost.toLocaleString(locale))} ${challenge.currency.pets}`}
                </button>
              </article>
            );
          })}
        </div>
      </div>
      <div {...deck.panel("pets")}>{speciesPicker(t.switchPet)}</div>
      <div {...deck.panel("challenges")}><ChallengePanel game="pets" locale={locale} onChange={() => void sync()} /></div>
      {toastEl}
    </div>
  );
}
