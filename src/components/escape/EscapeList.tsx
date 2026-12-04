"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";
import Link from "next/link";
import Image from "next/image";
import type { EscapeText } from "@/i18n/escape";
import type { Locale } from "@/i18n/config";
import { PxIcon, PxRow } from "@/components/pixel/PixelKit";
import { voxelArt } from "./RoomScene";

export type EscapeCard = EscapeText["list"]["rooms"][number] & {
  difficulty: number;
  roomCount: number;
  minutes: number;
  // Nejlepší výsledek přihlášeného hráče (1–3 hvězdičky), když únikovku už dohrál.
  best?: number;
};

type Sort = "default" | "easiest" | "hardest" | "subject";
const SORTS: Sort[] = ["default", "easiest", "hardest", "subject"];
const STORAGE_KEY = "unikovky:list";
const COLORS = ["#7ee0b0", "#ffc933", "#8fd0ff", "#ff8a6b"];

const fill = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (_, k) => String(values[k] ?? ""));

// Výpis únikovek s řazením podle obtížnosti nebo předmětu a filtrem podle předmětu.
export function EscapeList({ locale, t, cards }: { locale: Locale; t: EscapeText["list"]; cards: EscapeCard[] }) {
  const [sort, setSort] = useState<Sort>("default");
  const [subject, setSubject] = useState<string | null>(null);

  // Zapamatovaná volba (jen pohodlí jednoho prohlížeče, bez ní stránka funguje stejně).
  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null");
      // eslint-disable-next-line react-hooks/set-state-in-effect -- načtení uložené volby po hydrataci
      if (saved && SORTS.includes(saved.sort)) setSort(saved.sort);
      if (saved && typeof saved.subject === "string" && cards.some((c) => c.subject === saved.subject)) setSubject(saved.subject);
    } catch {}
  }, [cards]);

  function remember(next: { sort: Sort; subject: string | null }) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {}
  }

  const subjects = useMemo(
    () => [...new Set(cards.map((c) => c.subject))].sort((a, b) => a.localeCompare(b, locale)),
    [cards, locale],
  );

  const visible = useMemo(() => {
    const list = cards.filter((c) => subject === null || c.subject === subject);
    const byName = (a: EscapeCard, b: EscapeCard) => a.name.localeCompare(b.name, locale);
    if (sort === "easiest") return [...list].sort((a, b) => a.difficulty - b.difficulty || byName(a, b));
    if (sort === "hardest") return [...list].sort((a, b) => b.difficulty - a.difficulty || byName(a, b));
    if (sort === "subject")
      return [...list].sort((a, b) => a.subject.localeCompare(b.subject, locale) || a.difficulty - b.difficulty || byName(a, b));
    return list;
  }, [cards, sort, subject, locale]);

  // Při řazení podle předmětu se karty seskupí pod nadpisy předmětů.
  const groups: { title: string | null; cards: EscapeCard[] }[] =
    sort === "subject"
      ? subjects
          .map((s) => ({ title: s, cards: visible.filter((c) => c.subject === s) }))
          .filter((g) => g.cards.length > 0)
      : [{ title: null, cards: visible }];

  return (
    <div className="flex flex-col gap-6">
      <div className="game-library-filters">
        <div className="flex flex-col gap-2">
          <span className="text-xs font-bold uppercase tracking-wide text-[var(--px-dim)]">{t.subjectLabel}</span>
          <div className="flex flex-wrap gap-2" role="group" aria-label={t.subjectLabel}>
            <button
              type="button"
              className="game-library-filter"
              aria-pressed={subject === null}
              onClick={() => {
                setSubject(null);
                remember({ sort, subject: null });
              }}
            >
              {t.allSubjects}
            </button>
            {subjects.map((s) => (
              <button
                key={s}
                type="button"
                className="game-library-filter"
                aria-pressed={subject === s}
                onClick={() => {
                  setSubject(s);
                  remember({ sort, subject: s });
                }}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
        <label className="game-library-sort">
          <span className="text-xs font-bold uppercase tracking-wide text-[var(--px-dim)]">{t.sortLabel}</span>
          <select
            value={sort}
            onChange={(e) => {
              const next = e.target.value as Sort;
              setSort(next);
              remember({ sort: next, subject });
            }}
            className="game-library-filter"
          >
            {SORTS.map((s) => (
              <option key={s} value={s}>
                {t.sort[s]}
              </option>
            ))}
          </select>
        </label>
      </div>

      <p className="-mt-3 text-sm text-[var(--px-dim)]" aria-live="polite">
        {fill(t.shown, { n: visible.length })}
      </p>

      {/* Skupiny předmětů tečou vedle sebe, ať jednočlenné skupiny nenechávají prázdné řádky. */}
      <div className={sort === "subject" ? "game-library-grid game-library-groups" : "contents"}>
        {groups.map((group) => (
          <section key={group.title ?? "all"} className="flex flex-col gap-3">
            {group.title && (
              <h2 className="game-library-section-title">
                {group.title}
              </h2>
            )}
            <div className={group.title ? "grid gap-5" : "game-library-grid"}>
              {group.cards.map((room) => {
                const color = COLORS[cards.indexOf(room) % COLORS.length];
                const level = t.levels[room.difficulty - 1];
                const style = { "--world-accent": color } as CSSProperties;
                const Title = group.title ? "h3" : "h2";
                const content = (
                  <>
                    <div className="game-library-art">
                      <Image
                        src={voxelArt(room.id, "cover")}
                        alt=""
                        width={640}
                        height={360}
                        className="game-library-scene escape-voxel-cover"
                        unoptimized
                      />
                      <span className="motion-card-corners" aria-hidden />
                      <span className="game-library-chip">{room.subject}</span>
                      {room.best ? (
                        <span className="game-library-chip game-library-rating" title={t.best}>
                          <span className="sr-only">{t.best}: </span>
                          <PxRow icon="star" value={room.best} max={3} label={`${t.best}: ${room.best}/3`} />
                        </span>
                      ) : null}
                    </div>
                    <div className="game-library-card-copy">
                      <Title className="game-library-card-title">{room.name}</Title>
                      <p className="text-sm text-[var(--px-dim)]">{room.description}</p>
                      <div className="game-library-room-meta text-xs font-semibold text-[var(--px-dim)]">
                        <span className="flex items-center gap-1.5">
                          <PxRow icon="sword" value={room.difficulty} max={5} label={`${t.difficulty}: ${level} (${room.difficulty}/5)`} />
                          <span>{level}</span>
                        </span>
                        <span className="flex items-center gap-1.5">
                          <PxIcon name="door" scale={2} /> {fill(t.roomsCount, { n: room.roomCount })}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <PxIcon name="hourglass" scale={2} /> {fill(t.minutes, { min: room.minutes })}
                        </span>
                      </div>
                      <span className="game-library-card-action" aria-hidden={room.available || undefined}>
                        {room.available ? t.play : t.soon} {room.available && <span>→</span>}
                      </span>
                    </div>
                  </>
                );
                return room.available ? (
                  <Link key={room.id} href={`/${locale}/unikovky/${room.id}`} className="game-library-card" style={style} data-motion-card data-motion-reveal>
                    {content}
                  </Link>
                ) : (
                  <div key={room.id} className="game-library-card game-library-card-locked" style={style}>
                    {content}
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
