"use client";

import { useId, useState, type ReactNode } from "react";
import Link from "next/link";
import { tr8, type Locale } from "@/i18n/config";
import { getTeamsEdx } from "@/i18n/teams-edx";
import { getTeamsAll } from "@/i18n/teams-more";
import { tfill } from "@/i18n/teams";
import { fmtDate } from "./api";
import { Pill } from "./ui";
import type { Assignment } from "./types";
import { EdxStats, type Stat } from "./EdxStats";

const ICON_PLAY = <path d="M8 5v14l11-7z" fill="currentColor" />;

const jumpToDetails = tr8(
  "Přejít na podrobnosti",
  "Jump to details",
  "Zu den Details",
  "К подробностям",
  "До подробиць",
  "詳細へ移動",
  "Ir a los detalles",
  "Aller aux détails",
);
const returnToSelection = tr8(
  "Zpět na vybrané zadání",
  "Back to selected assignment",
  "Zurück zur ausgewählten Aufgabe",
  "К выбранному заданию",
  "До вибраного завдання",
  "選択した課題に戻る",
  "Volver a la tarea seleccionada",
  "Revenir au devoir sélectionné",
);

type Props = { locale: Locale; teamId: string; teacher: boolean; active: Assignment[]; visible: Assignment[]; students: number; isDone: (a: Assignment) => boolean };

/** Zadání v týmu: pruh se statistikami, seznam zadání s výsledkem a tlačítkem Hrát a detail vybraného zadání. */
export function EdxAssignments({ locale, teamId, teacher, active, visible, students, isDone }: Props) {
  const t = getTeamsAll(locale);
  const e = getTeamsEdx(locale);
  const [sel, setSel] = useState<string | null>(null);
  const cur = visible.find((a) => a.id === sel) ?? visible[0];
  const instanceId = useId();
  const detailsId = `task-details-${instanceId}`;
  const detailsHeadingId = `${detailsId}-title`;
  const selectionId = `task-selection-${instanceId}`;

  const sumDone = active.reduce((n, a) => n + (a.done ?? 0), 0);
  const sumTotal = active.reduce((n, a) => n + (a.students ?? 0), 0);
  const passedN = active.filter(isDone).length;
  const tried = active.filter((a) => (a.used ?? 0) > 0);
  const avg = tried.length ? Math.round(tried.reduce((n, a) => n + Math.min(a.best ?? 0, 100), 0) / tried.length) : 0;
  const stats: Stat[] = teacher
    ? [
        { value: String(students), label: e.stStudents },
        { value: String(active.length), label: e.stTasks },
        { value: `${sumDone}/${sumTotal}`, label: t.filterDone },
        { value: String(Math.max(0, sumTotal - sumDone)), label: e.stWaiting },
      ]
    : [
        { value: String(active.length), label: e.stTasks },
        { value: `${passedN}/${active.length}`, label: t.filterDone },
        { value: `${avg} %`, label: e.stAvg },
        { value: String(active.length - passedN), label: e.stWaiting },
      ];

  const canPlay = (a: Assignment) => !teacher && !a.archived && (a.maxAttempts == null || (a.used ?? 0) < a.maxAttempts);
  const play = (a: Assignment, big = false) =>
    canPlay(a) && (
      <Link
        href={`/${locale}/tymy/${teamId}/zadani/${a.id}?hrat=1`}
        className={`edx-action edx-play inline-flex items-center justify-center gap-1.5 font-bold ${big ? "justify-center px-5 py-2.5 text-sm" : "px-3.5 py-2 text-xs"}`}
      >
        <svg aria-hidden viewBox="0 0 24 24" className="size-3.5">{ICON_PLAY}</svg>
        {e.play}
      </Link>
    );
  const value = (a: Assignment) => (teacher ? `${a.done ?? 0}/${a.students ?? 0}` : (a.used ?? 0) > 0 ? `${a.best ?? 0} %` : "—");
  const frac = (a: Assignment) => (teacher ? ((a.students ?? 0) > 0 ? (a.done ?? 0) / (a.students ?? 1) : 0) : Math.min((a.best ?? 0) / 100, 1));

  const dot = (c: string) => <span aria-hidden className="size-2 rounded-full" style={{ background: c }} />;
  const line = (c: string | null, label: string, v: ReactNode) => (
    <div key={label} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-sm">
      <span className="flex items-center gap-2 text-[var(--muted)]">{c && dot(c)}{label}</span>
      <b>{v}</b>
    </div>
  );

  return (
    <div className="flex flex-col gap-5">
      <EdxStats stats={stats} label={e.stTasks} />

      {visible.length > 0 && cur && (
        <div className="edx-assignments grid items-start gap-5">
          <section className="card edx-task-list flex flex-col gap-3 p-5" aria-label={e.listTitle}>
            <div>
              <h2 className="text-xl font-extrabold">{e.listTitle}</h2>
              <p className="text-sm text-[var(--muted)]">{e.listSub}</p>
            </div>
            <ul className="flex flex-col gap-3">
              {visible.map((a) => (
                <li key={a.id} className="flex flex-wrap items-center gap-2">
                  <button type="button" id={cur.id === a.id ? selectionId : undefined} onClick={() => setSel(a.id)} aria-controls={detailsId} aria-pressed={cur.id === a.id} className="edx-task flex flex-wrap items-center justify-between gap-2 px-3 py-3">
                    <b>{a.title}</b>
                    <span className="font-bold tabular-nums">{value(a)}</span>
                    <span className="w-full text-sm text-[var(--muted)]">
                      {tfill(t.taskMeta, a.questions, a.passPercent)}{a.dueAt ? ` · ${tfill(t.due, fmtDate(locale, a.dueAt))}` : ""}
                    </span>
                    <span aria-hidden className="h-1.5 w-full overflow-hidden bg-[var(--edge)]">
                      <span className="block h-full bg-[var(--accent-green)]" style={{ width: `${Math.round(frac(a) * 100)}%` }} />
                    </span>
                  </button>
                  {play(a)}
                  {cur.id === a.id && (
                    <a className="edx-action edx-task-jump inline-flex items-center justify-center gap-2 px-3 py-2 font-bold" href={`#${detailsHeadingId}`}>
                      <span>{jumpToDetails[locale]}</span><span aria-hidden="true">↓</span>
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </section>

          <aside id={detailsId} className="card edx-task-details flex flex-col gap-4 p-5" aria-labelledby={detailsHeadingId}>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <h3 id={detailsHeadingId} tabIndex={-1} key={cur.id} className="edx-pop text-lg font-extrabold leading-tight">{cur.title}</h3>
              {teacher && (cur.students ?? 0) - (cur.done ?? 0) > 0 && <Pill tone="danger">{tfill(e.missing, (cur.students ?? 0) - (cur.done ?? 0))}</Pill>}
              {!teacher && cur.due === "overdue" && !isDone(cur) && <Pill tone="danger">{t.afterDeadline}</Pill>}
              {!teacher && cur.due === "soon" && !isDone(cur) && <Pill tone="warn">{t.dueSoon}</Pill>}
              {!teacher && isDone(cur) && <Pill tone="good">{t.sDone}</Pill>}
            </div>
            {cur.description && <p className="text-sm text-[var(--muted)]">{cur.description}</p>}
            {teacher ? (
              <>
                <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-[var(--surface-muted)]" aria-hidden>
                  {(() => {
                    const n = Math.max(cur.students ?? 0, 1);
                    const done = cur.done ?? 0;
                    const viewed = Math.max((cur.viewed ?? 0) - done, 0);
                    return <><span style={{ width: `${(done / n) * 100}%`, background: "var(--accent-green)" }} /><span style={{ width: `${(viewed / n) * 100}%`, background: "var(--accent-yellow)" }} /></>;
                  })()}
                </div>
                <div className="flex flex-col gap-2.5">
                  {line("var(--accent-green)", t.sDone, cur.done ?? 0)}
                  {line("var(--accent-yellow)", t.sViewed, Math.max((cur.viewed ?? 0) - (cur.done ?? 0), 0))}
                  {line("var(--border-soft)", t.sNew, Math.max((cur.students ?? 0) - (cur.viewed ?? 0), 0))}
                </div>
              </>
            ) : (
              <div className="flex flex-col gap-2.5">
                {line(null, e.dBest, `${cur.best ?? 0} %`)}
                {line(null, e.dAttempts, `${cur.used ?? 0}${cur.maxAttempts != null ? ` / ${cur.maxAttempts}` : ""}`)}
                {cur.maxAttempts != null && line(null, e.dLeft, Math.max(0, cur.maxAttempts - (cur.used ?? 0)))}
                {line(null, e.dDue, cur.dueAt ? fmtDate(locale, cur.dueAt) : e.noDue)}
              </div>
            )}
            <div className="flex flex-col gap-2 border-t border-[var(--border-soft)] pt-4">
              {play(cur, true)}
              <Link href={`/${locale}/tymy/${teamId}/zadani/${cur.id}`} className="edx-action px-5 py-2.5 text-center text-sm font-bold">{e.openTask}</Link>
              <a className="edx-action edx-task-jump inline-flex items-center justify-center gap-2 px-3 py-2 font-bold" href={`#${selectionId}`}>
                <span aria-hidden="true">↑</span><span>{returnToSelection[locale]}</span>
              </a>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
