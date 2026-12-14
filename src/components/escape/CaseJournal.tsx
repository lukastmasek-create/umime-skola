"use client";

import { PxIcon } from "@/components/pixel/PixelKit";
import { journalCopy as text, reflect } from "@/i18n/escape-journal";
import type { Locale } from "@/i18n/config";
import type { FoundNote, Journal, JournalPlace } from "@/lib/escape/journal";
import "./case-journal.css";

type Common = { locale: Locale; book: Journal; onPin: (id: string) => void };

function Pin({ id, label, locale, book, onPin }: Common & { id: string; label: string }) {
  const active = book.pinned === id;
  return (
    <button className="case-pin" type="button" aria-pressed={active} onClick={() => onPin(id)}>
      <span aria-hidden="true">{active ? "◆" : "◇"}</span> {active ? text.unpin[locale] : text.pin[locale]}
      <span className="sr-only"> · {label}</span>
    </button>
  );
}

export function CaseJournal({ places, onOpen, pin, ...common }: Common & {
  places: JournalPlace[];
  onOpen: (id: string) => void;
  pin?: { label: string; text: string };
}) {
  const { book, locale } = common;
  const current = places.find((p) => p.id === book.current);
  return (
    <section className="case-journal escape-voxel-panel card" aria-label={text.title[locale]}>
      <header>
        <h3><PxIcon name="book" scale={2} /> {text.title[locale]}</h3>
        <span>{text.seen[locale]} {places.filter((p) => p.visit).length}/{places.length}</span>
      </header>
      <p className="case-explain">{text.desk[locale]}</p>
      <div className="case-places">
        {places.map((place) => (
          <button type="button" key={place.id} data-visit={place.visit ?? "fresh"}
            aria-current={book.current === place.id ? "location" : undefined}
            onClick={(event) => {
              // U dotyku nemusí prohlížeč přesunout focus před otevřením modálu.
              event.currentTarget.focus({ preventScroll: true });
              onOpen(place.id);
            }}>
            <span className="case-marker" aria-hidden="true">
              {place.visit === "blocked" ? <PxIcon name="lock" scale={2} /> : place.visit === "done" ? "✓" : place.visit === "entered" ? "…" : "?"}
            </span>
            <span>{place.label}<small>{text[place.visit ?? "fresh"][locale]}</small></span>
          </button>
        ))}
      </div>
      {current && (
        <div className="case-receipt">
          <div>
            <strong>{current.label}</strong>
            {current.text && <p>{current.text}</p>}
            {current.method && <p className="case-reflection">{reflect[current.method][locale]}</p>}
          </div>
          {current.text && <Pin {...common} id={current.id} label={current.label} />}
        </div>
      )}
      {pin && book.pinned && book.pinned !== current?.id && (
        <div className="case-receipt"><strong>{pin.label}</strong><Pin {...common} id={book.pinned} label={pin.label} /></div>
      )}
    </section>
  );
}

export function CaseNotes({ notes, total, title, onGuess, ...common }: Common & {
  notes: FoundNote[];
  total: number;
  title: string;
  onGuess: (id: string, value: string) => void;
}) {
  const { locale, book } = common;
  return (
    <section className="case-notes escape-voxel-panel card" aria-label={title}>
      <h3>{title} {notes.length}/{total}</h3>
      <p className="case-explain">{text.draft[locale]}</p>
      <ol>
        {notes.map((item) => (
          <li key={item.id}>
            <strong>{item.name}</strong>
            <p>{item.note}</p>
            <div className="case-desk">
              <label>
                {text.guess[locale]}
                <span className="sr-only"> · {item.name}</span>
                <input type="text" inputMode="numeric" autoComplete="off" maxLength={1} placeholder="?"
                  value={book.digits[item.id] ?? ""}
                  onFocus={(event) => event.currentTarget.select()}
                  onChange={(event) => onGuess(item.id, event.currentTarget.value)} />
              </label>
              <Pin {...common} id={item.id} label={item.name} />
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
