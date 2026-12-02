"use client";

import { useState, useSyncExternalStore } from "react";
import { MysteryView } from "./MysteryView";
import { MYSTERIES } from "./mysteries";
import { emptyProgress, getServerSnapshot, getSnapshot, isStorageFailed, resetProgress, subscribe, updateProgress } from "./store";
import { T } from "./text";
import { btnPrimary, card } from "./ui";

export default function DetectiveApp() {
  const store = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [openId, setOpenId] = useState<string | null>(null);
  const mystery = MYSTERIES.find((m) => m.id === openId);

  if (mystery) {
    const progress = store.mysteries[mystery.id] ?? emptyProgress();
    return (
      <MysteryView
        key={mystery.id}
        mystery={mystery}
        progress={progress}
        update={(fn) => updateProgress(mystery.id, fn)}
        onBack={() => setOpenId(null)}
        onReset={() => {
          if (window.confirm(T.resetConfirm)) resetProgress(mystery.id);
        }}
      />
    );
  }

  return (
    <section aria-labelledby="list-h">
      <h2 id="list-h" className="mb-4 text-xl font-bold">
        {T.listTitle}
      </h2>
      <ul className="grid gap-4 md:grid-cols-3">
        {MYSTERIES.map((m) => {
          const p = store.mysteries[m.id];
          const started = !!p && (p.evidence.length > 0 || p.statements.length > 0);
          return (
            <li key={m.id} className={`${card} flex flex-col`}>
              <span className="text-xs font-bold uppercase tracking-wide text-[var(--faint)]">{T.difficulty[m.difficulty]}</span>
              <h3 className="mt-1 text-lg font-bold leading-snug">{m.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-[var(--muted)]">{m.tagline}</p>
              <p className="mt-3 text-sm" aria-label={p?.best && p.best.grade !== "D" ? T.stars(p.best.stars) : T.notSolved}>
                {p?.best && p.best.grade !== "D" ? (
                  <span className="font-bold text-[var(--success-text)]">
                    {T.solved}
                    <span aria-hidden> · {"★".repeat(p.best.stars)}{"☆".repeat(3 - p.best.stars)}</span>
                  </span>
                ) : (
                  <span className="text-[var(--faint)]">{T.notSolved}</span>
                )}
              </p>
              <button type="button" className={`${btnPrimary} mt-3`} onClick={() => setOpenId(m.id)}>
                {started ? T.resume : T.start}
              </button>
            </li>
          );
        })}
      </ul>
      <p className="mt-4 text-xs text-[var(--faint)]">{isStorageFailed() ? T.noStorage : T.storageNote}</p>
    </section>
  );
}
