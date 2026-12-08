"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import { tr8, type Locale } from "@/i18n/config";
import { getProToolsText } from "@/i18n/pro-tools";
import { errorText, proFetch } from "./api";

const saving = tr8(
  "Ukládám sadu…", "Saving your set…", "Fragenset wird gespeichert…", "Сохраняем набор…",
  "Зберігаємо набір…", "問題セットを保存しています…", "Guardando tu set…", "Enregistrement de ton jeu…",
);

// Uloží vygenerované otázky s odpovědí do vlastní sady otázek (AI doplní špatné možnosti).
export function SaveAsSet({ locale, title, items }: { locale: Locale; title: string; items: { question: string; answer: string }[] }) {
  const t = getProToolsText(locale);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [count, setCount] = useState(0);
  const inFlight = useRef(false);
  const saveButton = useRef<HTMLButtonElement>(null);
  const openLink = useRef<HTMLAnchorElement>(null);
  const moveFocus = useRef(false);

  useLayoutEffect(() => {
    // Replace focus only when the successful save removes the focused button.
    if (count > 0 && moveFocus.current) {
      moveFocus.current = false;
      if (document.activeElement === document.body) openLink.current?.focus({ preventScroll: true });
    }
  }, [count]);

  async function save() {
    if (inFlight.current || items.length === 0) return;
    inFlight.current = true;
    setBusy(true);
    setError("");
    const r = await proFetch<{ id: string; count: number }>("/api/pro/ai", { mode: "toset", locale, title, items });
    if (r.ok) {
      if (r.data?.count > 0) {
        moveFocus.current = document.activeElement === saveButton.current;
        setCount(r.data.count);
      } else {
        setError(t.errGeneric);
      }
    } else {
      setError(errorText(t, r.error));
    }
    inFlight.current = false;
    setBusy(false);
  }

  return (
    <div className="grid gap-2">
      {count === 0 && (
        <button ref={saveButton} type="button" onClick={() => void save()} disabled={items.length === 0}
          aria-disabled={busy || undefined}
          className="btn-bouncy btn-secondary min-h-11 w-fit max-w-full px-4 py-2 text-sm font-bold disabled:opacity-50 aria-disabled:cursor-wait aria-disabled:opacity-60">
          {t.saveSet}
        </button>
      )}
      <p role="status" className={`text-sm font-semibold empty:sr-only ${error ? "text-[#ff5d73]" : count > 0 ? "text-[var(--success-text)]" : "text-[var(--muted)]"}`}>
        {busy ? saving[locale] : error || (count > 0 ? t.saveSetDone.replace("{n}", String(count)) : "")}
      </p>
      {count > 0 && (
        <Link ref={openLink} href={`/${locale}/hrat-spolecne/sady`} className="inline-flex min-h-11 w-fit max-w-full items-center text-sm font-semibold text-[var(--success-text)] underline">
          {t.saveSetOpen}
        </Link>
      )}
    </div>
  );
}
