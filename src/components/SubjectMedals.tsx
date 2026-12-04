"use client";
import { withFallbacks } from "@/i18n/config";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { RewardImage } from "@/components/RewardImage";
import { Icon } from "@/components/Icon";
import { getSubjectText } from "@/i18n/subjects";
import { SUBJECTS } from "@/lib/taxonomy";
import type { SubjectSummary } from "@/app/api/predmety/route";
import type { Locale } from "@/i18n/config";

// Medaile předmětů: za každý předmět jedna, bronzová po prvním hotovém kurzu, stříbrná od poloviny kurzů,
// zlatá po dokončení všech. Nové stupně se oslaví vyskočením medaile s konfetami; co už hráč viděl,
// si pamatuje prohlížeč (localStorage), při prvním zobrazení se jen zapíše současný stav.

const TIERS = ["bronz", "stribro", "zlato"] as const;
const STORAGE = "umime-medals-seen";

const TEXT: Record<Locale, Record<string, string>> = {
  ...withFallbacks({
  cs:{ title: "Medaile předmětů", bronz: "Bronzová medaile", stribro: "Stříbrná medaile", zlato: "Zlatá medaile", locked: "Dokonči první kurz", next: "Do dalšího stupně: {n} kurzů", all: "Máš všechny kurzy!", congrats: "Nová medaile!", ok: "Super!", done: "Hotovo {done} z {total}", summary: "{m} medailí · {c} kurzů hotovo" },
  en: { title: "Subject medals", bronz: "Bronze medal", stribro: "Silver medal", zlato: "Gold medal", locked: "Finish your first course", next: "To the next tier: {n} courses", all: "You finished every course!", congrats: "New medal!", ok: "Awesome!", done: "{done} of {total} done", summary: "{m} medals · {c} courses done" },
  de: { title: "Fächer-Medaillen", bronz: "Bronzemedaille", stribro: "Silbermedaille", zlato: "Goldmedaille", locked: "Schließe deinen ersten Kurs ab", next: "Bis zur nächsten Stufe: {n} Kurse", all: "Alle Kurse geschafft!", congrats: "Neue Medaille!", ok: "Super!", done: "{done} von {total} fertig", summary: "{m} Medaillen · {c} Kurse fertig" },
  ru: { title: "Медали по предметам", bronz: "Бронзовая медаль", stribro: "Серебряная медаль", zlato: "Золотая медаль", locked: "Пройди первый курс", next: "До следующего уровня: {n} курсов", all: "Все курсы пройдены!", congrats: "Новая медаль!", ok: "Супер!", done: "Пройдено {done} из {total}", summary: "Медалей: {m} · курсов пройдено: {c}" },
  }),
  uk: { title: "Медалі з предметів", bronz: "Бронзова медаль", stribro: "Срібна медаль", zlato: "Золота медаль", locked: "Пройди перший курс", next: "До наступного рівня: {n} курсів", all: "Ти пройшов(ла) всі курси!", congrats: "Нова медаль!", ok: "Супер!", done: "Пройдено {done} з {total}", summary: "Медалей: {m} · курсів пройдено: {c}" },
  ja: { title: "教科のメダル", bronz: "ブロンズメダル", stribro: "シルバーメダル", zlato: "ゴールドメダル", locked: "最初のコースを終えよう", next: "次のランクまで: {n} コース", all: "すべてのコースを終えました！", congrats: "新しいメダル！", ok: "すごい！", done: "{done} / {total} 完了", summary: "メダル {m} 個 · 完了したコース {c} 件" },
  es: { title: "Medallas de asignaturas", bronz: "Medalla de bronce", stribro: "Medalla de plata", zlato: "Medalla de oro", locked: "Termina tu primer curso", next: "Para el siguiente nivel: {n} cursos", all: "¡Has terminado todos los cursos!", congrats: "¡Nueva medalla!", ok: "¡Genial!", done: "{done} de {total} terminados", summary: "{m} medallas · {c} cursos terminados" },
  fr: { title: "Médailles des matières", bronz: "Médaille de bronze", stribro: "Médaille d'argent", zlato: "Médaille d'or", locked: "Termine ton premier cours", next: "Au niveau suivant : {n} cours", all: "Tu as fini tous les cours !", congrats: "Nouvelle médaille !", ok: "Super !", done: "{done} sur {total} terminés", summary: "{m} médailles · {c} cours terminés" },
};

function tierOf(s: SubjectSummary | undefined): number {
  if (!s || s.total <= 0 || s.done <= 0) return -1;
  if (s.done >= s.total) return 2;
  return s.done / s.total >= 0.5 ? 1 : 0;
}

type Won = { slug: string; label: string; tier: number };

function readSeen(): Record<string, number> | null {
  try {
    const raw = localStorage.getItem(STORAGE);
    return raw ? (JSON.parse(raw) as Record<string, number>) : null;
  } catch {
    return null;
  }
}

function writeSeen(v: Record<string, number>) {
  try {
    localStorage.setItem(STORAGE, JSON.stringify(v));
  } catch {
    /* soukromé okno, ukládání je jen pohodlí */
  }
}

export function SubjectMedals({ locale }: { locale: Locale }) {
  const t = TEXT[locale];
  const labels = getSubjectText(locale).labels;
  const [data, setData] = useState<Record<string, SubjectSummary> | null>(null);
  const [queue, setQueue] = useState<Won[]>([]);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const hero = queue[0];
  const celebrating = Boolean(hero);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (celebrating && !dialog.open) dialog.showModal();
    if (!celebrating && dialog.open) dialog.close();
  }, [celebrating]);


  useEffect(() => {
    let alive = true;
    fetch("/api/predmety")
      .then((r) => r.json())
      .then((d) => {
        if (alive && d.loggedIn && d.subjects) setData(d.subjects);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const rows = useMemo(
    () => SUBJECTS.map((s) => ({ slug: s.slug, label: labels[s.value], color: s.color, sum: data?.[s.slug], tier: tierOf(data?.[s.slug]) })),
    [data, labels],
  );

  useEffect(() => {
    if (!data) return;
    const now: Record<string, number> = {};
    rows.forEach((r) => (now[r.slug] = r.tier));
    const seen = readSeen();
    if (!seen) {
      writeSeen(now);
      return;
    }
    const won = rows.filter((r) => r.tier > (seen[r.slug] ?? -1)).map((r) => ({ slug: r.slug, label: r.label, tier: r.tier }));
    // oslava se vyhodnotí až po načtení postupu a stavu z localStorage, jiný zdroj než props
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (won.length) setQueue(won);
  }, [data, rows]);

  function dismiss() {
    const first = queue[0];
    const seen = readSeen() ?? {};
    if (first) seen[first.slug] = first.tier;
    writeSeen(seen);
    setQueue((q) => q.slice(1));
  }

  if (!data) return null;
  const medals = rows.filter((r) => r.tier >= 0).length;
  const courses = rows.reduce((n, r) => n + (r.sum?.done ?? 0), 0);

  return (
    <section className="card p-4 sm:p-6">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-xl font-extrabold" style={{ fontFamily: "var(--font-heading)" }}>
          {t.title}
        </h2>
        <span className="text-sm font-bold text-[var(--muted)]">{t.summary.replace("{m}", String(medals)).replace("{c}", String(courses))}</span>
      </div>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">
        {rows.map((r) => {
          const left = r.sum ? (r.tier === 0 ? Math.ceil(r.sum.total / 2) - r.sum.done : r.tier === 1 ? r.sum.total - r.sum.done : 0) : 0;
          const hint = r.tier < 0 ? t.locked : r.tier === 2 ? t.all : t.next.replace("{n}", String(Math.max(1, left)));
          return (
            <li key={r.slug}>
              <Link
                href={`/${locale}/kurzy/zakladni?predmet=${r.slug}#vyber-kurzu`}
                className="medal-card group relative flex h-full flex-col items-center gap-1 rounded-2xl border-2 border-[var(--edge)] bg-[var(--surface-muted)] p-2 text-center transition-transform hover:-translate-y-1"
                title={hint}
              >
                <span className={`medal relative block w-full max-w-[120px] ${r.tier === 2 ? "medal-gold" : ""}`} style={r.tier < 0 ? { filter: "grayscale(1) brightness(0.6)", opacity: 0.45 } : undefined}>
                  <RewardImage name={`medaile_${TIERS[Math.max(0, r.tier)]}`} size={256} className="h-auto w-full" />
                  <Icon name={r.slug} fluid className="absolute left-1/2 top-[55%] h-[34%] w-[34%] -translate-x-1/2 -translate-y-1/2" />
                </span>
                <span className="text-xs font-extrabold leading-tight">{r.label}</span>
                {r.sum && <span className="text-xs font-semibold text-[var(--muted)]">{t.done.replace("{done}", String(r.sum.done)).replace("{total}", String(r.sum.total))}</span>}
              </Link>
            </li>
          );
        })}
      </ul>

      <dialog
        ref={dialogRef}
        className="medal-celebrate"
        aria-labelledby="subject-medal-title"
        aria-describedby="subject-medal-result"
        onCancel={(event) => {
          // Acknowledge one queued medal, keeping the dialog open until the last one.
          event.preventDefault();
          dismiss();
        }}
      >
        {hero && (
          <div
            className="relative flex min-h-full items-center justify-center p-4"
            onClick={(event) => {
              if (event.target === event.currentTarget) dismiss();
            }}
          >
            <div className="confetti" aria-hidden>
              {Array.from({ length: 36 }, (_, i) => (
                <i key={i} style={{ ["--i" as string]: i }} />
              ))}
            </div>
            <div className="relative z-10 flex min-w-0 max-w-sm flex-col items-center gap-3 rounded-3xl border-4 border-[#16132b] bg-[var(--surface)] p-6 text-center shadow-[0_8px_0_rgba(0,0,0,0.4)]">
              <h3 id="subject-medal-title" className="text-2xl font-extrabold" style={{ fontFamily: "var(--font-heading)" }}>
                {t.congrats}
              </h3>
              <span className="medal-pop relative block w-48 max-w-full" aria-hidden>
                <RewardImage name={`medaile_${TIERS[hero.tier]}`} size={256} className="h-auto w-full drop-shadow-[0_10px_14px_rgba(0,0,0,0.35)]" preload />
                <Icon name={hero.slug} fluid className="absolute left-1/2 top-[55%] h-[34%] w-[34%] -translate-x-1/2 -translate-y-1/2" />
              </span>
              <p id="subject-medal-result" className="font-bold" aria-live="polite" aria-atomic="true">
                {t[TIERS[hero.tier]]} · {hero.label}
              </p>
              <button type="button" onClick={dismiss} className="btn-bouncy accent-fill min-h-11 px-6 py-2 text-base font-extrabold">
                {t.ok}
              </button>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
