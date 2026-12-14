"use client";

import { useState } from "react";
import type { Locale } from "@/i18n/config";
import { getProToolsText } from "@/i18n/pro-tools";
import { ProPixelIcon } from "./ProPixelIcon";
import { SaveAsSet } from "./SaveAsSet";
import { errorText, imageToDataUrl, proFetch } from "./api";

type Result = { task: string; method: string; examples: { question: string; answer: string }[] };

// Fotka úlohy → pět podobných příkladů na procvičení stejného postupu.
export function PhotoTasks({ locale }: { locale: Locale }) {
  const t = getProToolsText(locale);
  const [preview, setPreview] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [shown, setShown] = useState<Record<number, boolean>>({});

  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setResult(null);
    setShown({});
    setBusy(true);
    try {
      const image = await imageToDataUrl(file);
      setPreview(image);
      const r = await proFetch<Result>("/api/pro/ai", { mode: "photo", locale, image });
      if (!r.ok) setError(errorText(t, r.error));
      else if (r.data.examples.length === 0) setError(t.photoNone);
      else setResult(r.data);
    } catch {
      setError(t.errGeneric);
    }
    setBusy(false);
  }

  return (
    <div className="lab-workspace">
      <div className="lab-intro">
        <ProPixelIcon name="fotka" />
        <p>{t.photoIntro}</p>
      </div>
      <label className="lab-key lab-primary w-fit">
        {busy ? t.thinking : t.photoPick}
        <input type="file" accept="image/*" capture="environment" onChange={pick} disabled={busy} className="sr-only" />
      </label>
      {error && <p role="alert" className="font-semibold text-[var(--danger)]">{error}</p>}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {preview && <img loading="lazy" decoding="async" src={preview} alt="" className="max-h-56 w-fit rounded-xl border-2 border-[var(--edge)]" />}
      {result && (
        <section className="lab-examples grid gap-3">
          {result.task && (
            <p className="text-sm">
              <span className="font-bold">{t.photoTask}: </span>
              {result.task}
            </p>
          )}
          {result.method && (
            <p className="text-sm">
              <span className="font-bold">{t.photoMethod}: </span>
              {result.method}
            </p>
          )}
          <ol className="grid gap-3">
            {result.examples.map((ex, i) => (
              <li key={i} className="lab-example">
                <p className="lab-tab font-semibold">
                  <span className="lab-number">{i + 1}</span> {ex.question}
                </p>
                {shown[i] ? (
                  <p className="lab-answer" role="status">
                    {t.correctAnswer}: {ex.answer}
                  </p>
                ) : (
                  <button type="button" onClick={() => setShown((s) => ({ ...s, [i]: true }))} className="lab-key mt-2">
                    {t.showAnswer}
                  </button>
                )}
              </li>
            ))}
          </ol>
          <SaveAsSet locale={locale} title={result.task.slice(0, 80)} items={result.examples} />
        </section>
      )}
    </div>
  );
}
