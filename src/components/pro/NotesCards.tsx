"use client";

import { useState } from "react";
import type { Locale } from "@/i18n/config";
import { getProToolsText } from "@/i18n/pro-tools";
import { ReviewRound } from "./ReviewRound";
import { SaveAsSet } from "./SaveAsSet";
import { ProPixelIcon } from "./ProPixelIcon";
import { errorText, imageToDataUrl, proFetch } from "./api";

const PAPER_COLORS = ["#ffc933", "#ff8a6b", "#8fd0ff", "#7ee0b0"];

type Card = { front: string; back: string };

// Import z poznámek: z textu nebo fotky vzniknou kartičky na učení.
export function NotesCards({ locale }: { locale: Locale }) {
  const t = getProToolsText(locale);
  const [text, setText] = useState("");
  const [photoData, setPhotoData] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [title, setTitle] = useState("");
  const [cards, setCards] = useState<Card[]>([]);
  const [generation, setGeneration] = useState(0);
  const [flipped, setFlipped] = useState<Record<number, boolean>>({});

  async function make() {
    const image = photoData ?? undefined;
    setBusy(true);
    setError("");
    setFlipped({});
    const r = await proFetch<{ title: string; cards: Card[] }>("/api/pro/ai", { mode: "notes", locale, text: text.trim() || undefined, image });
    setBusy(false);
    if (!r.ok) return setError(errorText(t, r.error));
    if (r.data.cards.length === 0) return setError(t.notesNone);
    setTitle(r.data.title);
    setGeneration(previous => previous + 1);
    setCards(r.data.cards);
  }

  async function photo(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError("");
    try {
      setPhotoData(await imageToDataUrl(file));
    } catch {
      setError(t.errGeneric);
    }
  }

  return (
    <div className="lab-workspace">
      <div className="lab-intro">
        <ProPixelIcon name="poznamky" />
        <p>{t.notesIntro}</p>
      </div>
      <textarea aria-label={t.notesPlaceholder} value={text} onChange={(e) => setText(e.target.value)} rows={7} maxLength={4000} placeholder={t.notesPlaceholder} className="lab-notes-input" />
      <div className="lab-actions">
        <button type="button" onClick={() => void make()} disabled={busy || (text.trim().length < 20 && !photoData)} className="lab-key lab-primary">
          {busy ? t.thinking : t.notesMake}
        </button>
        <label className="lab-key">
          {t.notesPhoto}
          <input type="file" accept="image/*" onChange={photo} disabled={busy} className="sr-only" />
        </label>
      </div>
      {photoData && (
        <div className="lab-actions">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img loading="lazy" decoding="async" src={photoData} alt={t.tutorPhotoAlt} className="h-20 rounded-lg border-2 border-[var(--edge)] object-cover" />
          <button type="button" onClick={() => setPhotoData(null)} className="lab-key">
            {t.tutorRemovePhoto}
          </button>
        </div>
      )}
      {error && <p role="alert" className="font-semibold text-[var(--danger)]">{error}</p>}
      {cards.length > 0 && (
        <section>
          {title && (
            <h2 className="mb-2 text-lg font-bold" style={{ fontFamily: "var(--font-heading)" }}>
              {title}
            </h2>
          )}
          <div className="mb-5"><ReviewRound key={generation} cards={cards} locale={locale} /></div>
          <div className="lab-deck">
            {cards.map((c, i) => (
              <button
                key={i}
                type="button"
                aria-pressed={!!flipped[i]}
                onClick={() => setFlipped((f) => ({ ...f, [i]: !f[i] }))}
                className="lab-key lab-flip"
                style={{ ["--foil" as string]: PAPER_COLORS[i % PAPER_COLORS.length] }}
              >
                <span className="lab-tab">
                  <span className="lab-number">{String(i + 1).padStart(2, "0")}</span>
                  {flipped[i] ? t.notesBack : t.notesFront}
                </span>
                {/* Reserve the taller side so turning a card never shifts its neighbours. */}
                <span className="lab-face" aria-hidden={!!flipped[i]}>{c.front}</span>
                <span className="lab-face" aria-hidden={!flipped[i]}>{c.back}</span>
              </button>
            ))}
          </div>
          <div className="mt-3">
            <SaveAsSet locale={locale} title={title} items={cards.map((c) => ({ question: c.front, answer: c.back }))} />
          </div>
        </section>
      )}
    </div>
  );
}
