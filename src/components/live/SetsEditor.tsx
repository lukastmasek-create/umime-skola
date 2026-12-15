"use client";

import { useExitPresence } from "@/lib/use-exit-presence";

import Link from "next/link";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, ClipboardList, Copy, ImagePlus, Pencil, Play, Plus, Trash2, X } from "lucide-react";
import { Icon } from "@/components/Icon";
import { fmt, getLiveText } from "@/i18n/live";
import { getDictionary } from "@/i18n/dictionaries";
import { getSetsExtraText } from "@/i18n/sets-extra";
import type { Locale } from "@/i18n/config";
import { authEntryHref } from "@/lib/auth-next";
import { MAX_IMAGE_CHARS, isChoice } from "@/lib/live/logic";
import type { SetItem } from "@/lib/live/types";
import { SET_ICON } from "@/lib/game-icons";
import { prefersReducedMotion } from "@/lib/motion";
import { liveApi } from "./api";
import { errorText } from "./LiveRoom";
import { OPTION_STYLES } from "./shared";

type SetRow = { id: string; title: string; questions: SetItem[] };
type Kind = "choice" | "pairs" | "word" | "order";
type PairRow = { left: string; right: string };
type DraftQuestion = {
  uid: number;
  kind: Kind;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  image: string;
  pairs: PairRow[];
  word: string;
  ordered: string[];
};
type Draft = { id: string | null; title: string; questions: DraftQuestion[] };

const MAX_QUESTIONS = 100;
let uidCounter = 0;
const nextUid = () => ++uidCounter;
const blankPairs = (): PairRow[] => [0, 1, 2, 3].map(() => ({ left: "", right: "" }));
const blankQuestion = (): DraftQuestion => ({ uid: nextUid(), kind: "choice", prompt: "", options: ["", "", "", ""], correctIndex: 0, explanation: "", image: "", pairs: blankPairs(), word: "", ordered: ["", "", "", ""] });
const fromStored = (q: SetItem): DraftQuestion => {
  if (isChoice(q)) {
    return { ...blankQuestion(), prompt: q.prompt, options: [...q.options, "", "", "", ""].slice(0, 4), correctIndex: q.correctIndex, explanation: q.explanation ?? "", image: q.image ?? "" };
  }
  if (q.kind === "pairs") return { ...blankQuestion(), kind: "pairs", pairs: q.pairs.map((p) => ({ ...p })) };
  if (q.kind === "word") return { ...blankQuestion(), kind: "word", word: q.word, prompt: q.clue };
  return { ...blankQuestion(), kind: "order", prompt: q.prompt, ordered: [...q.items] };
};

const WORD_RE = /^\p{L}{3,11}$/u;

/** Rozpracovaná otázka jako položka sady, nebo null, když něco chybí. */
function toPayload(q: DraftQuestion): SetItem | null {
  if (q.kind === "pairs") {
    const rows = q.pairs.map((p) => ({ left: p.left.trim(), right: p.right.trim() }));
    if (rows.length < 4 || rows.length > 8 || rows.some((p) => !p.left || !p.right)) return null;
    return { kind: "pairs", pairs: rows };
  }
  if (q.kind === "order") {
    const prompt = q.prompt.trim();
    const items = q.ordered.map((o) => o.trim());
    return prompt && items.every((o) => o) ? { kind: "order", prompt, items } : null;
  }
  if (q.kind === "word") {
    const word = q.word.trim();
    const clue = q.prompt.trim();
    return WORD_RE.test(word) && clue ? { kind: "word", word, clue } : null;
  }
  const prompt = q.prompt.trim();
  const options = q.options.map((o) => o.trim());
  if (!prompt || options.some((o) => !o)) return null;
  const explanation = q.explanation.trim();
  return {
    prompt,
    options,
    correctIndex: q.correctIndex,
    ...(explanation ? { explanation } : {}),
    ...(q.image ? { image: q.image } : {}),
  };
}

/** Načte obrázek, zmenší ho (delší strana max 640 px) a vrátí JPEG jako data URL, které se vejde do limitu. */
async function shrinkImage(file: File): Promise<string | null> {
  if (!/^image\/(jpeg|png|webp|gif|bmp)$/.test(file.type)) return null;
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = url;
    });
    for (const [max, quality] of [[640, 0.78], [520, 0.7], [420, 0.6], [320, 0.5]] as const) {
      const scale = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
      const ctx = canvas.getContext("2d");
      if (!ctx) return null;
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const data = canvas.toDataURL("image/jpeg", quality);
      if (data.length <= Math.min(MAX_IMAGE_CHARS, 90_000)) return data;
    }
    return null;
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Řádky „otázka; správná; špatná; špatná; špatná“ (středník nebo tabulátor) na otázky se zamíchanými možnostmi. */
function parseBulk(text: string): DraftQuestion[] {
  const out: DraftQuestion[] = [];
  for (const line of text.split(/\r?\n/)) {
    const parts = (line.includes("\t") ? line.split("\t") : line.split(";")).map((p) => p.trim());
    if (parts.length < 5 || parts.slice(0, 5).some((p) => !p)) continue;
    const [prompt, ...opts] = parts.slice(0, 5);
    const order = [0, 1, 2, 3].sort(() => Math.random() - 0.5);
    out.push({
      uid: nextUid(),
      prompt: prompt.slice(0, 300),
      options: order.map((i) => opts[i].slice(0, 120)),
      correctIndex: order.indexOf(0),
      explanation: "",
      image: "",
      kind: "choice",
      pairs: blankPairs(),
      word: "",
      ordered: ["", "", "", ""],
    });
  }
  return out;
}

export function SetsEditor({ locale }: { locale: Locale }) {
  const t = getLiveText(locale);
  const x = getSetsExtraText(locale);
  const kindLabels = { choice: x.kindChoice, pairs: x.kindPairs, word: x.kindWord, order: x.kindOrder };
  const [sets, setSets] = useState<SetRow[] | null>(null);
  const [login, setLogin] = useState(false);
  const [draft, setDraftState] = useState<Draft | null>(null);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulk, setBulk] = useState("");
  const bulkPresence = useExitPresence(bulkOpen && draft !== null ? bulk : null);
  const bulkPanelId = useId();
  const bulkTrigger = useRef<HTMLButtonElement>(null);
  const focusUid = useRef<number | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const newSet = useRef<HTMLButtonElement>(null);
  const editing = draft !== null;
  const wasEditing = useRef(false);
  const questionActionFocus = useRef<{ uid: number; control: "up" | "down" | "kind" } | null>(null);

  const setDraft = (d: Draft | null, markDirty = true) => {
    setDraftState(d);
    setDirty(d !== null && markDirty);
  };

  const load = useCallback(async () => {
    const r = await liveApi<{ sets: SetRow[] }>("/sets");
    if (r.ok) setSets(r.sets);
    else if (r.status === 401) setLogin(true);
    else setError(r.error);
  }, []);

  useEffect(() => {
    // Načtení při otevření stránky; výsledek se uloží do stavu až po odpovědi serveru.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  // Neuložené změny: upozornění při zavření nebo obnovení stránky.
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  // Opening a set far down the shelf must not land halfway through the new view.
  useLayoutEffect(() => {
    if (wasEditing.current === editing) return;
    wasEditing.current = editing;
    const target = editing ? root.current?.querySelector<HTMLElement>(".sd-heading") : newSet.current;
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: "nearest", behavior: "instant" });
  }, [editing]);

  // Po přidání otázky se kurzor přesune do jejího prvního pole.
  useEffect(() => {
    if (focusUid.current === null) return;
    const el = root.current?.querySelector<HTMLElement>(`[data-f="${focusUid.current}-0"]`);
    focusUid.current = null;
    el?.focus({ preventScroll: true });
    el?.scrollIntoView({ block: "center", behavior: prefersReducedMotion() ? "instant" : "smooth" });
  }, [draft]);

  useLayoutEffect(() => {
    const target = questionActionFocus.current;
    if (!target) return;
    questionActionFocus.current = null;
    root.current
      ?.querySelector<HTMLElement>(`[data-sets-question="${target.uid}"] [data-sets-focus="${target.control}"]`)
      ?.focus();
  }, [draft]);

  async function save() {
    if (!draft || busy) return;
    const payload = draft.questions.map(toPayload);
    const questions = payload.filter((q): q is SetItem => q !== null);
    if (!draft.title.trim() || questions.length === 0 || questions.length !== payload.length) {
      setError("invalid");
      return;
    }
    setBusy(true);
    setError(null);
    const body = { title: draft.title.trim(), questions };
    const r = draft.id ? await liveApi(`/sets/${draft.id}`, { method: "PUT", body }) : await liveApi("/sets", { body });
    setBusy(false);
    if (!r.ok) return setError(r.error);
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
    setDraft(null);
    void load();
  }

  async function remove(id: string) {
    if (!window.confirm(t.sets.confirmRemove)) return;
    await liveApi(`/sets/${id}`, { method: "DELETE" });
    void load();
  }

  function leaveDraft() {
    if (dirty && !window.confirm(x.unsaved)) return;
    setDraft(null);
    setError(null);
    setNotice(null);
    setBulkOpen(false);
  }

  const field = "sd-field";
  const errMsg = error && (
    <p role="alert" className="font-semibold text-[var(--danger)]">
      {error === "invalid" ? t.sets.invalid : error === "images-too-large" ? x.tooLarge : errorText(t, error)}
    </p>
  );

  if (login) {
    return (
      <div className="sd-panel sd-gate mx-auto flex max-w-md flex-col items-center gap-4 text-center">
        <p className="login-prompt-text">{t.sets.loginRequired}</p>
        <Link href={authEntryHref(locale, "prihlaseni", { next: `/${locale}/hrat-spolecne/sady` })} className="sd-action is-primary">
          {getDictionary(locale).nav.login}
        </Link>
      </div>
    );
  }

  if (draft) {
    const update = (patch: Partial<Draft>) => setDraft({ ...draft, ...patch });
    const setQ = (i: number, patch: Partial<DraftQuestion>) =>
      update({ questions: draft.questions.map((q, k) => (k === i ? { ...q, ...patch } : q)) });
    const addQuestion = (at = draft.questions.length) => {
      if (draft.questions.length >= MAX_QUESTIONS) return;
      const q = blankQuestion();
      focusUid.current = q.uid;
      update({ questions: [...draft.questions.slice(0, at), q, ...draft.questions.slice(at)] });
    };
    const move = (i: number, dir: -1 | 1) => {
      const j = i + dir;
      if (j < 0 || j >= draft.questions.length) return;
      const list = [...draft.questions];
      [list[i], list[j]] = [list[j], list[i]];
      const canMoveAgain = j + dir >= 0 && j + dir < list.length;
      questionActionFocus.current = { uid: list[j].uid, control: !canMoveAgain ? "kind" : dir < 0 ? "up" : "down" };
      update({ questions: list });
    };
    const removeQuestion = (i: number) => {
      const remaining = draft.questions.filter((_, k) => k !== i);
      const neighbor = remaining[Math.min(i, remaining.length - 1)];
      if (neighbor) questionActionFocus.current = { uid: neighbor.uid, control: "kind" };
      update({ questions: remaining });
    };
    const duplicate = (i: number) => {
      if (draft.questions.length >= MAX_QUESTIONS) return;
      const copy = { ...draft.questions[i], uid: nextUid(), options: [...draft.questions[i].options], pairs: draft.questions[i].pairs.map((p) => ({ ...p })), ordered: [...draft.questions[i].ordered] };
      focusUid.current = copy.uid;
      update({ questions: [...draft.questions.slice(0, i + 1), copy, ...draft.questions.slice(i + 1)] });
    };
    const attachImage = async (i: number, file: File | undefined) => {
      if (!file) return;
      const data = await shrinkImage(file);
      if (!data) return setError("bad-image");
      setError(null);
      setQ(i, { image: data });
    };
    const applyBulk = () => {
      const room = MAX_QUESTIONS - draft.questions.length;
      const parsed = parseBulk(bulk).slice(0, Math.max(0, room));
      if (parsed.length === 0) return setNotice(x.importNone);
      // Prázdná první otázka (výchozí stav nové sady) se nahradí importem.
      const base = draft.questions.length === 1 && !draft.questions[0].prompt.trim() ? [] : draft.questions;
      update({ questions: [...base, ...parsed] });
      setNotice(fmt(x.importDone, { n: parsed.length }));
      bulkTrigger.current?.focus({ preventScroll: true });
      setBulk("");
      setBulkOpen(false);
    };
    // Enter v poli skočí na další pole (otázka → 4 možnosti → vysvětlení → další otázka), Ctrl+Enter přidá otázku.
    const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, i: number, n: number) => {
      if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
      e.preventDefault();
      if (e.ctrlKey || e.metaKey) return addQuestion(i + 1);
      const q = draft.questions[i];
      const next = root.current?.querySelector<HTMLElement>(`[data-f="${q.uid}-${n + 1}"]`);
      if (next) return next.focus();
      const nextQ = draft.questions[i + 1];
      if (nextQ) return root.current?.querySelector<HTMLElement>(`[data-f="${nextQ.uid}-0"]`)?.focus();
      addQuestion();
    };
    const imageError = error === "bad-image";
    return (
      <div
        ref={root}
        className="sd-editor mx-auto flex max-w-3xl flex-col gap-5"
        onKeyDown={(e) => {
          if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
            e.preventDefault();
            void save();
          }
        }}
      >
        <div className="sd-panel sd-heading" tabIndex={-1}>
          <label className="flex flex-col gap-2 font-semibold">
            {t.sets.setTitle}
            <input value={draft.title} onChange={(e) => update({ title: e.target.value })} maxLength={80} className={field} />
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <span className="sd-count">{fmt(x.counter, { n: draft.questions.length })}</span>
            <span className="sd-tips">{x.shortcuts}</span>
          </div>
        </div>
        {draft.questions.map((q, i) => (
          <fieldset key={q.uid} data-sets-question={q.uid} className="sd-panel flex flex-col gap-3">
            <legend className="sr-only">
              {t.sets.prompt} {i + 1}
            </legend>
            <div className="sd-tools">
              <span className="sd-num" key={i} aria-hidden>
                {i + 1}
              </span>
              <button type="button" data-sets-focus="up" onClick={() => move(i, -1)} disabled={i === 0} className="sd-action sd-icon" aria-label={x.moveUp} title={x.moveUp}>
                <ArrowUp aria-hidden className="h-4 w-4" />
              </button>
              <button type="button" data-sets-focus="down" onClick={() => move(i, 1)} disabled={i === draft.questions.length - 1} className="sd-action sd-icon" aria-label={x.moveDown} title={x.moveDown}>
                <ArrowDown aria-hidden className="h-4 w-4" />
              </button>
              <button type="button" onClick={() => duplicate(i)} disabled={draft.questions.length >= MAX_QUESTIONS} className="sd-action sd-icon" aria-label={x.duplicate} title={x.duplicate}>
                <Copy aria-hidden className="h-4 w-4" />
              </button>
              {draft.questions.length > 1 && (
                <button type="button" onClick={() => removeQuestion(i)} className="sd-action sd-icon is-danger" aria-label={t.sets.removeQuestion} title={t.sets.removeQuestion}>
                  <X aria-hidden className="h-4 w-4" />
                </button>
              )}
            </div>
            <label className="flex flex-col gap-1 text-sm font-semibold">
              {x.kindLabel}
              <span className="sd-field sd-kind">
                <span aria-hidden>{kindLabels[q.kind]}</span>
                <select data-sets-focus="kind" value={q.kind} onChange={(e) => setQ(i, { kind: e.target.value as Kind })}>
                  {Object.entries(kindLabels).map(([value, name]) => <option key={value} value={value}>{name}</option>)}
                </select>
              </span>
            </label>
            {q.kind === "pairs" && (
              <div className="flex flex-col gap-2">
                <p className="text-sm text-[var(--muted)]">{x.pairsHint}</p>
                {q.pairs.map((p, k) => (
                  <div key={k} className="sd-pair">
                    <input data-f={k === 0 ? `${q.uid}-0` : undefined} value={p.left} onChange={(e) => setQ(i, { pairs: q.pairs.map((v, n) => (n === k ? { ...v, left: e.target.value } : v)) })} placeholder={x.pairLeft} aria-label={`${x.pairLeft} ${k + 1}`} maxLength={80} className={`${field} min-w-0 flex-1`} />
                    <span aria-hidden className="text-[var(--faint)]">↔</span>
                    <input value={p.right} onChange={(e) => setQ(i, { pairs: q.pairs.map((v, n) => (n === k ? { ...v, right: e.target.value } : v)) })} placeholder={x.pairRight} aria-label={`${x.pairRight} ${k + 1}`} maxLength={80} className={`${field} min-w-0 flex-1`} />
                    <button type="button" disabled={q.pairs.length <= 4} onClick={() => setQ(i, { pairs: q.pairs.filter((_, n) => n !== k) })} className="sd-action sd-icon is-danger" aria-label={x.removePair} title={x.removePair}>
                      <X aria-hidden className="h-4 w-4" />
                    </button>
                  </div>
                ))}
                <button type="button" disabled={q.pairs.length >= 8} onClick={() => setQ(i, { pairs: [...q.pairs, { left: "", right: "" }] })} className="sd-action self-start">
                  <Plus aria-hidden className="h-4 w-4" /> {x.addPair}
                </button>
              </div>
            )}
            {q.kind === "word" && (
              <>
                <label className="flex flex-col gap-1 text-sm font-semibold">
                  {x.wordLabel}
                  <input value={q.word} onChange={(e) => setQ(i, { word: e.target.value.replace(/[^\p{L}]/gu, "") })} maxLength={11} className={field} />
                </label>
                <label className="flex flex-col gap-1 text-sm font-semibold">
                  {x.clueLabel}
                  <input data-f={`${q.uid}-0`} value={q.prompt} onChange={(e) => setQ(i, { prompt: e.target.value })} onKeyDown={(e) => onKeyDown(e, i, 0)} maxLength={300} className={field} />
                </label>
              </>
            )}
            {q.kind === "order" && (
              <div className="flex flex-col gap-2">
                <label className="flex flex-col gap-1 text-sm font-semibold">
                  {x.orderPrompt}
                  <input data-f={`${q.uid}-0`} value={q.prompt} onChange={(e) => setQ(i, { prompt: e.target.value })} onKeyDown={(e) => onKeyDown(e, i, 0)} maxLength={300} className={field} />
                </label>
                <p className="text-sm text-[var(--muted)]">{x.orderHint}</p>
                {q.ordered.map((o, k) => (
                  <label key={k} className="flex flex-col gap-1 font-semibold">
                    {fmt(x.orderItem, { n: k + 1 })}
                    <input
                      value={o}
                      onChange={(e) => setQ(i, { ordered: q.ordered.map((v, n) => (n === k ? e.target.value : v)) })}
                      maxLength={120}
                      className={field}
                    />
                  </label>
                ))}
              </div>
            )}
            {q.kind === "choice" && (
              <>
                <label className="flex flex-col gap-1 text-sm font-semibold">
                  {t.sets.prompt} {i + 1}
                  <input data-f={`${q.uid}-0`} value={q.prompt} onChange={(e) => setQ(i, { prompt: e.target.value })} onKeyDown={(e) => onKeyDown(e, i, 0)} maxLength={300} className={field} />
                </label>
                <div className="flex flex-wrap items-start gap-3">
                  {q.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img loading="lazy" decoding="async" src={q.image} alt="" className="sd-preview max-h-32 max-w-full object-contain" />
                  ) : null}
                  <div className="flex flex-col gap-1">
                    <label className="sd-action self-start">
                      <ImagePlus aria-hidden className="h-4 w-4" /> {q.image ? x.changeImage : x.addImage}
                      <input
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={(e) => {
                          void attachImage(i, e.target.files?.[0]);
                          e.target.value = "";
                        }}
                      />
                    </label>
                    {q.image && (
                      <button type="button" onClick={() => setQ(i, { image: "" })} className="sd-action is-danger self-start">
                        {x.removeImage}
                      </button>
                    )}
                  </div>
                </div>
                <div className="sd-options">
                  {q.options.map((o, k) => (
                    <div key={k} className="sd-option">
                      <label title={t.sets.correct}>
                        <input
                          type="radio"
                          name={`correct-${q.uid}`}
                          checked={q.correctIndex === k}
                          onChange={() => setQ(i, { correctIndex: k })}
                          aria-label={`${t.sets.correct}: ${fmt(t.sets.option, { n: k + 1 })}`}
                        />
                        <span aria-hidden style={{ color: OPTION_STYLES[k].bg }}>{OPTION_STYLES[k].shape}</span>
                      </label>
                      <input
                        data-f={`${q.uid}-${k + 1}`}
                        value={o}
                        onChange={(e) => setQ(i, { options: q.options.map((v, n) => (n === k ? e.target.value : v)) })}
                        onKeyDown={(e) => onKeyDown(e, i, k + 1)}
                        placeholder={fmt(t.sets.option, { n: k + 1 })}
                        aria-label={fmt(t.sets.option, { n: k + 1 })}
                        maxLength={120}
                        className={`${field} min-w-0 flex-1`}
                      />
                    </div>
                  ))}
                </div>
                <label className="flex flex-col gap-1 text-sm font-semibold">
                  {t.sets.explanation}
                  <input data-f={`${q.uid}-5`} value={q.explanation} onChange={(e) => setQ(i, { explanation: e.target.value })} onKeyDown={(e) => onKeyDown(e, i, 5)} maxLength={400} className={field} />
                </label>
              </>
            )}
          </fieldset>
        ))}
        {draft.questions.some((q) => q.kind === "choice") && <p className="sd-panel sd-status text-sm text-[var(--faint)]">{x.imageHint}</p>}
        <div className="sd-panel sd-status flex flex-wrap gap-3">
          <button type="button" onClick={() => addQuestion()} disabled={draft.questions.length >= MAX_QUESTIONS} className="sd-action">
            <Plus aria-hidden className="h-4 w-4" /> {t.sets.addQuestion}
          </button>
          <button type="button" ref={bulkTrigger} onClick={() => setBulkOpen((v) => !v)} className="sd-action" aria-expanded={bulkOpen} aria-controls={bulkPanelId}>
            <ClipboardList aria-hidden className="h-4 w-4" /> {x.importButton}
          </button>
        </div>
        {bulkPresence.value !== null && (
          <div id={bulkPanelId} className="sd-panel flex flex-col gap-3" {...bulkPresence.exitProps}>
            <h2 className="type-h4 font-bold">{x.importTitle}</h2>
            <p className="text-sm text-[var(--muted)]">{x.importHint}</p>
            <textarea aria-label={x.importTitle} value={bulkPresence.closing ? bulkPresence.value : bulk} onChange={(e) => setBulk(e.target.value)} rows={6} className={`${field} font-mono text-sm`} placeholder="Hlavní město Francie; Paříž; Řím; Madrid; Berlín" />
            <button type="button" onClick={applyBulk} className="sd-action is-primary self-start">
              {x.importApply}
            </button>
          </div>
        )}
        {notice && (
          <p role="status" className="font-semibold text-[var(--muted)]">
            {notice}
          </p>
        )}
        <div className="sd-panel sd-save">
          {imageError ? <p role="alert" className="font-semibold">{x.imageBad}</p> : errMsg}
          <button type="button" onClick={save} disabled={busy} className="sd-action is-primary">
            {t.sets.save}
          </button>
          <button type="button" onClick={leaveDraft} className="sd-action">
            {t.sets.cancel}
          </button>
        </div>
      </div>
    );
  }

  // Seznam sad: karty ve stylu lobby na homepage, každá s vlastní barvou a nálepkou.
  return (
    <div className="sd-list flex flex-col gap-5">
      <div className="sd-panel sd-shelf flex flex-wrap items-center justify-between gap-3">
        <button type="button" ref={newSet} onClick={() => setDraft({ id: null, title: "", questions: [blankQuestion()] }, false)} className="sd-action is-primary">
          <Plus aria-hidden className="h-4 w-4" /> {t.sets.newSet}
        </button>
        {saved && <p role="status" className="sd-confirm">{t.sets.saved}</p>}
      </div>
      {errMsg}
      {sets === null ? (
        !error && <p role="status" className="sd-panel sd-status text-[var(--muted)]">{t.create.loading}</p>
      ) : (
        <ul className="sd-grid">
          {sets.map((s) => {
            // Vzácnost rámu podle počtu otázek: málo = šedá, víc = modrá, fialová, zlatá.
            const n = s.questions.length;
            const rarity = n >= 60 ? "is-legend" : n >= 30 ? "is-epic" : n >= 10 ? "is-rare" : "";
            return (
              <li key={s.id} className={`sd-panel sd-set ${rarity}`} data-motion-reveal>
                <div className="sd-set-head">
                  <span className="sd-emblem">
                    <Icon name={SET_ICON} size={40} />
                  </span>
                  <span className="min-w-0">
                    <span className="type-h4 block font-bold">{s.title}</span>
                    <span className="sd-tag block">
                      {locale === "cs" && n >= 1 && n <= 4 ? `${n} ${n === 1 ? "otázka" : "otázky"}` : fmt(t.sets.questions, { n })}
                      {s.questions.some((q) => isChoice(q) && q.image) ? " · 🖼" : ""}
                    </span>
                  </span>
                </div>
                <div className="sd-actions">
                  <Link href={`/${locale}/hrat-spolecne/sady/${s.id}`} className="sd-action is-play">
                    <Play aria-hidden className="h-4 w-4" /> {x.play}
                  </Link>
                  <button type="button" onClick={() => setDraft({ id: s.id, title: s.title, questions: s.questions.map(fromStored) }, false)} className="sd-action">
                    <Pencil aria-hidden className="h-4 w-4" /> {t.sets.edit}
                  </button>
                  <button type="button" onClick={() => remove(s.id)} className="sd-action is-danger">
                    <Trash2 aria-hidden className="h-4 w-4" /> {t.sets.remove}
                  </button>
                </div>
              </li>
            );
          })}
          {/* Prázdný slot: nová sada. Jediný slot, když zatím nic není. */}
          <li>
            <button type="button" onClick={() => setDraft({ id: null, title: "", questions: [blankQuestion()] }, false)} className="sd-panel sd-empty">
              <Plus aria-hidden className="h-7 w-7" />
              <span>{sets.length === 0 ? t.sets.empty : t.sets.newSet}</span>
            </button>
          </li>
        </ul>
      )}
    </div>
  );
}
