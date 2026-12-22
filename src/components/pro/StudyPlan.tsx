"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { studyCalendar } from "@/lib/pro-tools/calendar";
import { tr8, type Locale } from "@/i18n/config";
import { getProToolsText } from "@/i18n/pro-tools";
import type { PlanDay, PlanTask } from "@/lib/pro-tools/plan";
import { errorText, proFetch } from "./api";

// Seznam dnů plánu; používá ho osobní plán i plán na prázdniny.
export function PlanList({ plan, locale, showCalendarDates = false }: { plan: PlanDay[]; locale: Locale; showCalendarDates?: boolean }) {
  const t = getProToolsText(locale);
  const [time, setTime] = useState("16:00");
  const fmt = new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "numeric" });

  function label(task: PlanTask) {
    switch (task.kind) {
      case "review":
        return { text: task.due > 0 ? t.planReviewDue.replace("{n}", String(task.due)) : t.planReview, href: `/${locale}/opakovani` };
      case "weak":
        return { text: t.planWeak.replace("{course}", task.title), href: `/${locale}/kurzy/${task.href}` };
      case "fresh":
        return { text: t.planFresh.replace("{course}", task.title), href: `/${locale}/kurzy/${task.href}` };
      case "exam":
        return { text: t.planExam, href: `/${locale}/pro/zkouska` };
      default:
        return { text: t.planRest, href: `/${locale}/opakovani` };
    }
  }

  function downloadPlan() {
    const ics = studyCalendar(plan, time, label, window.location.origin);
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "ucime-pro.ics";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <>
      {plan.length > 0 && (
        <div className="mb-5 flex flex-wrap items-center gap-3 print:hidden">
          <label className="flex flex-wrap items-center gap-2 font-semibold">
            {tr8("Čas učení", "Study time", "Lernzeit", "Время учёбы", "Час навчання", "学習時間", "Hora de estudio", "Heure de révision")[locale]}
            <input type="time" value={time} onChange={event => setTime(event.target.value)} className="rounded border border-current p-2" />
          </label>
          <button type="button" className="btn-bouncy btn-secondary btn-lg" onClick={downloadPlan} disabled={!/^\d{2}:\d{2}$/.test(time)}>
            {tr8("Stáhnout do kalendáře", "Download for calendar", "Kalenderdatei laden", "Скачать для календаря", "Завантажити для календаря", "カレンダー用にダウンロード", "Descargar para el calendario", "Télécharger pour le calendrier")[locale]} (.ics)
          </button>
        </div>
      )}
      <ol className="grid gap-3">
        {plan.map((d, i) => (
          <li key={d.date} className={`card p-4 ${!showCalendarDates && i === 0 ? "ring-2 ring-[var(--brand-500)]" : ""}`}>
            <p className="mb-2 flex items-center justify-between text-sm font-bold">
              <span className="capitalize">{!showCalendarDates && i === 0 ? t.today : fmt.format(new Date(d.date + "T12:00:00"))}</span>
              <span className="text-[var(--muted)]">{d.tasks.reduce((s, x) => s + x.minutes, 0)} min</span>
            </p>
            <ul className="grid gap-2">
              {d.tasks.map((task, j) => {
                const l = label(task);
                return (
                  <li key={j}>
                    <Link href={l.href} className="flex items-center justify-between gap-3 rounded-xl border-2 border-[var(--edge)] px-3 py-2 text-sm font-semibold hover:bg-[var(--surface-muted)]">
                      <span>{l.text}</span>
                      <span className="shrink-0 text-xs text-[var(--muted)]">{task.minutes} min</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </li>
        ))}
      </ol>
    </>
  );
}

// Osobní plán učení: sedm dní po 15 minutách podle slabých míst.
export function StudyPlan({ locale }: { locale: Locale }) {
  const t = getProToolsText(locale);
  const [plan, setPlan] = useState<PlanDay[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    void proFetch<{ plan: PlanDay[] }>("/api/pro/plan").then((r) => (r.ok ? setPlan(r.data.plan) : setError(errorText(t, r.error))));
  }, [t]);

  if (error) return <p className="card p-4 text-sm font-semibold">{error}</p>;
  if (!plan) return <p className="text-sm text-[var(--muted)]">{t.loading}</p>;

  return (
    <div>
      <p className="mb-4 text-sm text-[var(--muted)]">{t.planIntro}</p>
      <PlanList plan={plan} locale={locale} />
    </div>
  );
}
