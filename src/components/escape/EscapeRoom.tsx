"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useExitPresence } from "@/lib/use-exit-presence";
import Link from "next/link";
import { authEntryHref } from "@/lib/auth-next";
import Image from "next/image";
import { GameResultStat } from "@/components/arena/GameResultStat";
import { PxIcon } from "@/components/pixel/PixelKit";
import { RoomScene, voxelArt } from "./RoomScene";
import { PuzzleModal } from "./PuzzleModal";
import { CaseJournal, CaseNotes } from "./CaseJournal";
import { journalCopy } from "@/i18n/escape-journal";
import { foundNotes, freshJournal, journalPlaces, pinnedEvidence, recordVisit, referenceNotes, writeDigit, type Visit } from "@/lib/escape/journal";
import { getEscape } from "@/lib/escape/rewards";
import { computeStars, DANGER_PER_MISTAKE, DANGER_PER_MISTAKE_RELAXED } from "@/lib/escape/score";
import type { Hotspot, Puzzle } from "@/lib/escape/types";
import { getEscapeText } from "@/i18n/escape";
import { getDictionary } from "@/i18n/dictionaries";
import { mechanismHints } from "@/i18n/escape-mechanisms";
import { ROOM_PUZZLES } from "@/lib/escape/mechanisms";
import { getAvatar } from "@/lib/avatars";
import { getTitle } from "@/lib/titles";
import { DailyRecap } from "@/components/DailyChallenges";
import type { Locale } from "@/i18n/config";

// "between" = místnost je hotová a hráč ještě nevstoupil do další (časomíra stojí).
type Phase = "mode" | "playing" | "between" | "won" | "lost";
type SaveState = "idle" | "saving" | "saved" | "login" | "error";

function shuffleIndices(length: number): number[] {
  const arr = Array.from({ length }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  if (length > 1 && arr.every((item, index) => item === index)) {
    [arr[0], arr[1]] = [arr[1], arr[0]];
  }
  return arr;
}

const mmss = (total: number) => {
  const s = Math.max(0, total);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

const fill = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (_, k) => String(values[k] ?? ""));

export function EscapeRoom({ locale, roomId }: { locale: Locale; roomId: string }) {
  const escape = useMemo(() => getEscape(roomId, locale)!, [roomId, locale]);
  const ui = getEscapeText(locale).ui;
  const dangerLabelId = useId();
  const formatPercent = useMemo(() => new Intl.NumberFormat(locale, { style: "percent" }), [locale]);
  const listHref = `/${locale}/unikovky`;
  const limitSeconds = escape.timeLimitSeconds;

  const [phase, setPhase] = useState<Phase>("mode");
  const [stage, setStage] = useState(0);
  const [stageTimes, setStageTimes] = useState<number[]>([]);
  const [relaxed, setRelaxed] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [book, setBook] = useState(freshJournal);
  const [inventory, setInventory] = useState<string[]>([]);
  const [solved, setSolved] = useState<string[]>([]);
  const [opened, setOpened] = useState<string[]>([]);
  const [used, setUsed] = useState<string[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [danger, setDanger] = useState(0);
  const dangerPercent = formatPercent.format(danger / 100);
  const [mistakes, setMistakes] = useState(0);
  const [hints, setHints] = useState(0);
  const [puzzleHints, setPuzzleHints] = useState<Record<string, number>>({});
  const [active, setActive] = useState<{ puzzle: Puzzle; layout: number[]; entry: number } | null>(null);
  const puzzleEntry = useRef(0);
  const puzzlePresence = useExitPresence(active);
  const presentedPuzzle = puzzlePresence.value;
  const [message, setMessage] = useState<string | null>(null);
  const [loseReason, setLoseReason] = useState<"time" | "danger">("time");
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [saved, setSaved] = useState<{ xp: number; unlocked: string[] } | null>(null);

  const timerRef = useRef<number | null>(null);
  const messageTimerRef = useRef<number | null>(null);
  const secondsRef = useRef(0);
  const phaseHeading = useRef<HTMLHeadingElement>(null);
  const playingPanel = useRef<HTMLDivElement>(null);
  const previousPhase = useRef<Phase>("mode");
  const focusOnLoss = useRef(false);

  useEffect(() => {
    if (previousPhase.current === phase) return; // Do not steal focus on arrival.
    previousPhase.current = phase;
    if (phase !== "lost" || focusOnLoss.current) phaseHeading.current?.focus();
  }, [phase]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (messageTimerRef.current) window.clearTimeout(messageTimerRef.current);
    };
  }, []);

  const room = escape.rooms[stage];
  const lastStage = stage === escape.rooms.length - 1;

  const itemById = (id: string) => room.items.find((i) => i.id === id);

  function stopTimer() {
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = null;
  }

  function runTimer(relaxedMode: boolean) {
    stopTimer();
    timerRef.current = window.setInterval(() => {
      secondsRef.current += 1;
      setSeconds(secondsRef.current);
      if (!relaxedMode && secondsRef.current >= limitSeconds) lose("time");
    }, 1000);
  }

  function flash(text: string) {
    setMessage(text);
    if (messageTimerRef.current) window.clearTimeout(messageTimerRef.current);
    messageTimerRef.current = window.setTimeout(() => setMessage(null), 7000);
  }

  function addItems(ids: string[]) {
    setInventory((inv) => [...inv, ...ids.filter((id) => !inv.includes(id))]);
  }

  // Vyčistí všechno, co patří jen jedné místnosti (předměty, vyřešené hádanky, nápovědy k nim).
  function resetRoomState() {
    setBook(freshJournal());
    setInventory([]);
    setSolved([]);
    setOpened([]);
    setUsed([]);
    setSelected(null);
    setPuzzleHints({});
    setActive(null);
    setMessage(null);
  }

  function startGame(relaxedMode: boolean) {
    setRelaxed(relaxedMode);
    setStage(0);
    setStageTimes([]);
    setSeconds(0);
    secondsRef.current = 0;
    resetRoomState();
    setDanger(0);
    setMistakes(0);
    setHints(0);
    setSaveState("idle");
    setSaved(null);
    setPhase("playing");
    runTimer(relaxedMode);
  }

  function enterNextRoom() {
    resetRoomState();
    setStage((s) => s + 1);
    setPhase("playing");
    runTimer(relaxed);
  }

  function lose(reason: "time" | "danger") {
    const focused = document.activeElement;
    // The timer can expire while the player is using the site header.
    focusOnLoss.current = !focused || focused === document.body || Boolean(playingPanel.current?.contains(focused));
    stopTimer();
    setActive(null);
    setLoseReason(reason);
    setPhase("lost");
  }

  async function saveResult(sec: number, mist: number, hnt: number) {
    setSaveState("saving");
    try {
      const res = await fetch("/api/unikovky", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ room: roomId, seconds: sec, mistakes: mist, hints: hnt, relaxed }),
      });
      if (res.status === 401) {
        setSaveState("login");
        return;
      }
      const data = await res.json();
      if (!res.ok) throw new Error();
      setSaved({ xp: data.xpGained, unlocked: data.unlocked ?? [] });
      setSaveState("saved");
    } catch {
      setSaveState("error");
    }
  }

  function finishStage() {
    stopTimer();
    setStageTimes((t) => [...t, secondsRef.current]);
    if (lastStage) {
      setPhase("won");
      saveResult(secondsRef.current, mistakes, hints);
    } else {
      setPhase("between");
    }
  }

  function openPuzzle(id: string) {
    const puzzle = room.puzzles.find((p) => p.id === id);
    if (!puzzle) return;
    const layout =
      puzzle.type === "order"
        ? shuffleIndices(puzzle.items.length)
        : puzzle.type === "match"
          ? shuffleIndices(puzzle.pairs.length)
          : [];
    setActive({ puzzle, layout, entry: ++puzzleEntry.current });
  }

  function hintsFor(puzzle: Puzzle) {
    const profile = ROOM_PUZZLES[room.id];
    return profile?.device === puzzle.id ? mechanismHints(profile.mechanism, locale) : puzzle.hints;
  }

  function showRoomHint() {
    if (phase !== "playing" || active) return;
    const nextId = room.order.find((id) => !solved.includes(id));
    const puzzle = nextId ? room.puzzles.find((p) => p.id === nextId) : undefined;
    if (!nextId || !puzzle) {
      flash(ui.tryDoor);
      return;
    }
    const level = puzzleHints[nextId] ?? 0;
    if (level >= 3) {
      flash(hintsFor(puzzle)[2]);
      return;
    }
    setPuzzleHints((prev) => ({ ...prev, [nextId]: level + 1 }));
    setHints((n) => n + 1);
    flash(hintsFor(puzzle)[level]);
  }

  function visit(id: string, status: Visit) {
    setBook((previous) => recordVisit(previous, id, status));
  }

  function handleHotspot(h: Hotspot) {
    if (phase !== "playing" || active) return;

    if (h.kind === "examine") {
      visit(h.id, "done");
      flash(h.message);
      return;
    }

    if (h.kind === "use") {
      if (used.includes(h.id)) {
        visit(h.id, "done");
        flash(ui.nothingHere);
        return;
      }
      if (selected === h.item) {
        visit(h.id, "done");
        setUsed((u) => [...u, h.id]);
        setInventory((inv) => inv.filter((x) => x !== h.item));
        addItems(h.rewardItems);
        setSelected(null);
        flash(`${h.message} ${ui.gotItems}: ${h.rewardItems.map((id) => itemById(id)?.name).join(", ")}.`);
      } else {
        visit(h.id, "blocked");
        flash(h.lockedMessage);
      }
      return;
    }

    if (solved.includes(h.puzzleId)) {
      visit(h.id, "done");
      flash(ui.solved);
      return;
    }
    if (h.requiresSolved && !solved.includes(h.requiresSolved)) {
      visit(h.id, "blocked");
      flash(h.lockedMessage);
      return;
    }
    if (h.requiresItem && !opened.includes(h.id)) {
      if (selected === h.requiresItem) {
        setOpened((o) => [...o, h.id]);
      } else {
        visit(h.id, "blocked");
        flash(h.lockedMessage);
        return;
      }
    }
    visit(h.id, "entered");
    openPuzzle(h.puzzleId);
  }

  function handleSolved(puzzle: Puzzle) {
    const hotspot = room.hotspots.find((h) => h.kind === "puzzle" && h.puzzleId === puzzle.id);
    if (hotspot) visit(hotspot.id, "done");
    setSolved((s) => [...s, puzzle.id]);
    setActive(null);
    if (hotspot && hotspot.kind === "puzzle" && hotspot.requiresItem) {
      const spent = hotspot.requiresItem;
      setInventory((inv) => inv.filter((x) => x !== spent));
      setSelected(null);
    }
    const reward = puzzle.rewardItems ?? [];
    addItems(reward);
    flash(
      `${puzzle.rewardMessage}${reward.length ? ` ${ui.gotItems}: ${reward.map((id) => itemById(id)?.name).join(", ")}.` : ""}`,
    );
    if (puzzle.id === "door") finishStage();
  }

  function handleWrong() {
    const step = relaxed ? DANGER_PER_MISTAKE_RELAXED : DANGER_PER_MISTAKE;
    const next = Math.min(100, danger + step);
    setDanger(next);
    setMistakes((m) => m + 1);
    if (!relaxed && next >= 100) lose("danger");
  }

  function handleHint(puzzle: Puzzle) {
    const level = puzzleHints[puzzle.id] ?? 0;
    if (level >= 3) return;
    setPuzzleHints((prev) => ({ ...prev, [puzzle.id]: level + 1 }));
    setHints((n) => n + 1);
  }

  function handleInventory(id: string) {
    if (phase !== "playing") return;
    if (selected === null) {
      setSelected(id);
      return;
    }
    if (selected === id) {
      setSelected(null);
      return;
    }
    const recipe = room.recipes.find(
      (r) => (r.a === selected && r.b === id) || (r.a === id && r.b === selected),
    );
    if (recipe) {
      const first = selected;
      setInventory((inv) => [...inv.filter((x) => x !== first && x !== id), recipe.result]);
      setSelected(null);
      flash(recipe.message);
    } else {
      flash(ui.cantCombine);
      setSelected(id);
    }
  }

  const stars = computeStars({ seconds, mistakes, hints, relaxed, limitSeconds });
  const notes = foundNotes(room, inventory);
  const places = journalPlaces(room, book);
  const pin = pinnedEvidence(book, places, notes);
  const togglePin = (id: string) => setBook((prev) => ({ ...prev, pinned: prev.pinned === id ? null : id }));
  const progressLabel = (n: number) => fill(ui.roomProgress, { n, total: escape.rooms.length });

  // Řada teček s místnostmi: hotové, aktuální a zbývající.
  const stepper = (
    <ol className="escape-room-progress flex flex-wrap items-center gap-1.5" aria-label={progressLabel(stage + 1)}>
      {escape.rooms.map((r, i) => {
        const done = i < stage || (i === stage && (phase === "between" || phase === "won"));
        const current = i === stage && phase === "playing";
        return (
          <li
            key={r.id}
            title={progressLabel(i + 1)}
            className={`grid h-7 w-7 place-items-center border-2 border-[var(--edge)] text-xs font-bold ${
              done ? "accent-fill [--control-accent:var(--accent-green)]" : current ? "bg-[var(--brand-fill)] text-white" : "bg-[var(--surface-muted)] text-[var(--faint)]"
            }`}
          >
            {done ? "✓" : i + 1}
          </li>
        );
      })}
    </ol>
  );

  if (phase === "mode") {
    return (
      <div className="escape-voxel-game grid items-start gap-5 lg:grid-cols-[minmax(0,1.8fr)_minmax(0,1fr)]">
        <RoomScene room={escape.rooms[0]} />
        <div className="escape-voxel-panel card grid gap-6 p-4 sm:p-6">
          <div className="game-instructions flex flex-col gap-4">
            <p className="max-w-2xl">{escape.rooms[0].intro}</p>
            <div className="flex flex-wrap items-center gap-3 text-sm font-semibold text-[var(--muted)]">
              {stepper}
              <span>{fill(getEscapeText(locale).list.roomsCount, { n: escape.rooms.length })}</span>
            </div>
          </div>
          <div>
            <h2 ref={phaseHeading} tabIndex={-1} className="escape-phase-heading mb-3 text-lg font-bold" style={{ fontFamily: "var(--font-heading)" }}>
              {ui.modeTitle}
            </h2>
            <div className="grid gap-3">
              <button onClick={() => startGame(false)} className="escape-voxel-mode card card-hover p-4 text-left">
                <span className="flex items-center gap-2 text-lg font-bold"><PxIcon name="hourglass" scale={2} /> {ui.timed}</span>
                <span className="text-sm text-[var(--muted)]">{fill(ui.timedDesc, { min: Math.round(limitSeconds / 60) })}</span>
              </button>
              <button onClick={() => startGame(true)} className="escape-voxel-mode card card-hover p-4 text-left">
                <span className="flex items-center gap-2 text-lg font-bold"><PxIcon name="star" scale={2} /> {ui.relaxed}</span>
                <span className="text-sm text-[var(--muted)]">{ui.relaxedDesc}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (phase === "between") {
    const next = escape.rooms[stage + 1];
    return (
      <div className="escape-voxel-game escape-voxel-panel card flex flex-col items-start gap-5 p-4 sm:p-6">
        {stepper}
        <h2 ref={phaseHeading} tabIndex={-1} className="escape-phase-heading text-3xl font-bold" style={{ fontFamily: "var(--font-heading)" }}>
          {fill(ui.roomDone, { n: stage + 1 })}
        </h2>
        <RoomScene room={room} solved={solved} used={used} completed />
        <div className="flex flex-wrap gap-2 text-sm font-semibold">
          <span className="pill bg-[var(--surface-muted)] px-3 py-1.5">
            {ui.timeUsed}: {mmss(seconds)}
          </span>
          <span className="pill bg-[var(--surface-muted)] px-3 py-1.5">
            {ui.mistakes}: {mistakes}
          </span>
          <span className="pill bg-[var(--surface-muted)] px-3 py-1.5">
            {ui.hintsUsed}: {hints}
          </span>
        </div>
        <div className="escape-voxel-panel card w-full p-4">
          <p className="mb-1 text-xs font-bold uppercase tracking-wide text-[var(--muted)]">{progressLabel(stage + 2)}</p>
          <h3 className="mb-2 text-xl font-bold">{next.theme?.title}</h3>
          <p className="max-w-2xl text-sm text-[var(--foreground)]">{next.intro}</p>
        </div>
        <p className="text-sm text-[var(--faint)]">{ui.nextRoomNote}</p>
        <button onClick={enterNextRoom} className="btn-bouncy bg-[var(--brand-fill)] px-6 py-3 text-sm font-bold text-white">
          {ui.nextRoom} →
        </button>
      </div>
    );
  }

  if (phase === "won" || phase === "lost") {
    const won = phase === "won";
    return (
      <div className="escape-voxel-game game-result">
        <header className="escape-voxel-panel game-result-hero flex flex-col items-start gap-3" data-arena={won ? "race" : "streak"}>
          {stepper}
          <h2 ref={phaseHeading} tabIndex={-1} className="escape-phase-heading font-bold" style={{ fontFamily: "var(--font-heading)" }}>
            {won ? ui.winTitle : loseReason === "time" ? ui.loseTime : ui.loseDanger}
          </h2>
          <p className="max-w-2xl text-[var(--muted)]">{won ? room.winMessage : ui.loseText}</p>
        </header>
        {won && <RoomScene room={room} solved={solved} used={used} completed />}

        {won && (
          <dl className="game-result-stats">
            <GameResultStat label={ui.stars}>
              <span role="img" aria-label={`${stars}/3 ★`} className="tracking-wider text-[var(--game-gold)]">
                {"★".repeat(stars)}<span className="text-[var(--border-soft)]">{"★".repeat(3 - stars)}</span>
              </span>
            </GameResultStat>
            <GameResultStat label={ui.timeUsed}>{mmss(seconds)}</GameResultStat>
            <GameResultStat label={ui.mistakes}>{mistakes}</GameResultStat>
            <GameResultStat label={ui.hintsUsed}>{hints}</GameResultStat>
            {saved && saved.xp > 0 && <GameResultStat label={ui.xp}>+{saved.xp}</GameResultStat>}
          </dl>
        )}

        <div className="game-result-actions">
          <button type="button" onClick={() => setPhase("mode")} className="btn-bouncy game-result-primary font-bold">
            {ui.playAgain}
          </button>
          <Link href={listHref} className="btn-bouncy font-semibold">
            ← {ui.backToRooms}
          </Link>
        </div>

        {won && (
          <>
            {stageTimes.length > 0 && (
              <dl className="game-result-stats">
                {stageTimes.map((time, i) => (
                  <GameResultStat key={i} label={progressLabel(i + 1)}>{mmss(time - (stageTimes[i - 1] ?? 0))}</GameResultStat>
                ))}
              </dl>
            )}
            {saveState === "saved" && <DailyRecap locale={locale} refreshKey={saved?.xp ?? 0} />}
            {saved && saved.unlocked.length > 0 && (
              <div className="rounded-xl bg-[var(--brand-50)] px-4 py-3 text-sm">
                <p className="mb-1 font-bold">{ui.unlocked}</p>
                <ul className="list-inside list-disc">
                  {saved.unlocked.map((key) => {
                    const [kind, id] = key.split(":");
                    const name =
                      kind === "avatar" ? getAvatar(id).names[locale] : getTitle(id)?.names[locale] ?? id;
                    return <li key={key}>{name}</li>;
                  })}
                </ul>
              </div>
            )}
            {saveState === "login" && (
              <p className="login-prompt-text">
                {ui.loginToSave}{" "}
                <Link href={authEntryHref(locale, "prihlaseni", { next: `${listHref}/${roomId}` })}>
                  {getDictionary(locale).nav.login}
                </Link>
              </p>
            )}
            {saveState === "error" && <p className="text-sm text-[var(--danger)]">{ui.saveError}</p>}
          </>
        )}
      </div>
    );
  }

  const remaining = limitSeconds - seconds;
  const solvedHere = solved.length;
  const puzzlesHere = room.puzzles.length;

  return (
    <div ref={playingPanel} className="escape-voxel-game flex flex-col gap-4">
      <div className="escape-voxel-panel escape-room-hud card flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3">
        <div className="flex flex-wrap items-center gap-3">
          {stepper}
          <h2 ref={phaseHeading} tabIndex={-1} className="escape-phase-heading leading-tight">
            <span className="block text-xs font-semibold uppercase tracking-wide text-[var(--faint)]">{progressLabel(stage + 1)}</span>
            {room.theme?.title && <span className="block text-sm font-bold">{room.theme.title}</span>}
          </h2>
        </div>
        <div className="pill bg-[var(--surface-muted)] px-3 py-1.5 text-sm" aria-live="off">
          {relaxed ? ui.elapsed : ui.time}:{" "}
          <span className={`ml-1 font-bold tabular-nums ${!relaxed && remaining <= 60 ? "text-[var(--danger)]" : ""}`}>
            {mmss(relaxed ? seconds : remaining)}
          </span>
        </div>
        <div className="pill bg-[var(--surface-muted)] px-3 py-1.5 text-sm">
          {ui.solvedCount}: <span className="ml-1 font-bold tabular-nums">{solvedHere}/{puzzlesHere}</span>
        </div>
        <div className="escape-room-danger text-sm font-semibold">
          <div className="escape-room-danger-label">
            <span id={dangerLabelId}>{ui.danger}</span>
            <span className="escape-room-danger-value tabular-nums" aria-hidden="true">{dangerPercent}</span>
          </div>
          <div
            role="meter"
            aria-labelledby={dangerLabelId}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={danger}
            aria-valuetext={dangerPercent}
            className="escape-room-danger-meter h-3 overflow-hidden rounded-full border-2 border-[var(--edge)] bg-[var(--surface-muted)]"
          >
            <div
              aria-hidden="true"
              className="escape-room-danger-fill h-full"
              style={{
                transform: `scaleX(${danger / 100})`,
                background: danger < 50 ? "var(--accent-green)" : danger < 80 ? "var(--accent-yellow)" : "var(--danger)",
              }}
            />
          </div>
        </div>
        <button
          onClick={showRoomHint}
          className="btn-bouncy accent-fill flex items-center gap-2 px-4 py-2 text-sm font-bold"
        >
          <PxIcon name="book" scale={2} /> {ui.hint}
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="flex min-w-0 flex-col gap-3">
          <p className="game-instructions text-sm">{ui.combineHint}</p>
          <RoomScene
            key={room.id}
            room={room}
            solved={solved}
            used={used}
            danger={danger}
            selectedItem={selected}
            onHotspot={handleHotspot}
          />
          <div className={message ? "escape-voxel-panel min-h-14 bg-[var(--surface-muted)] px-4 py-3 text-sm" : "sr-only"} aria-live="polite">
            {message}
          </div>
          <CaseJournal
            locale={locale}
            book={book}
            places={places}
            pin={pin}
            onPin={togglePin}
            onOpen={(id) => {
              const hotspot = room.hotspots.find((h) => h.id === id);
              if (hotspot) handleHotspot(hotspot);
            }}
          />
        </div>

        <aside className="flex min-w-0 flex-col gap-4">
          <section className="escape-voxel-panel card p-4">
            <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-[var(--muted)]">
              {ui.inventory}
            </h3>
            {inventory.length === 0 ? (
              <p className="text-sm text-[var(--faint)]">{ui.inventoryEmpty}</p>
            ) : (
              <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
                {inventory.map((id) => {
                  const item = itemById(id);
                  if (!item) return null;
                  const isSelected = selected === id;
                  return (
                    <li key={id} className="escape-voxel-inventory-item">
                      <button
                        onClick={() => handleInventory(id)}
                        title={item.description}
                        aria-pressed={isSelected}
                        className={`escape-room-inventory flex w-full flex-wrap items-center gap-3 border-2 px-3 py-2 text-left text-sm font-semibold ${
                          isSelected
                            ? "border-[var(--brand-500)] bg-[var(--brand-50)]"
                            : "border-[var(--edge)] bg-[var(--surface)] hover:bg-[var(--surface-muted)]"
                        }`}
                      >
                        <Image
                          src={voxelArt(room.id, `items/${item.id}`)}
                          alt=""
                          width={36}
                          height={36}
                          className="h-9 w-9 shrink-0"
                          unoptimized
                        />
                        <span className="min-w-0 flex-[1_1_6rem] wrap-anywhere">{item.name}</span>
                        {isSelected && <span className="text-xs text-[var(--brand-600)]">{ui.selected}</span>}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {notes.length > 0 && (
            <CaseNotes
              locale={locale}
              book={book}
              title={ui.notes}
              notes={notes}
              total={room.items.filter((item) => !!item.note).length}
              onPin={togglePin}
              onGuess={(id, value) => setBook((prev) => writeDigit(prev, notes, id, value))}
            />
          )}
        </aside>
      </div>

      {presentedPuzzle && (
        <PuzzleModal
          key={presentedPuzzle.entry}
          closing={puzzlePresence.closing}
          puzzle={presentedPuzzle.puzzle}
          roomId={room.id}
          locale={locale}
          notes={referenceNotes(notes, book, journalCopy.guess[locale])}
          pinnedEvidence={pin}
          help={hintsFor(presentedPuzzle.puzzle)}
          layout={presentedPuzzle.layout}
          ui={ui}
          dangerPercent={dangerPercent}
          hintsShown={puzzleHints[presentedPuzzle.puzzle.id] ?? 0}
          onHint={() => handleHint(presentedPuzzle.puzzle)}
          onSolved={() => handleSolved(presentedPuzzle.puzzle)}
          onWrong={handleWrong}
          onClose={() => setActive(null)}
        />
      )}
    </div>
  );
}
