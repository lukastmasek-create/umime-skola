"use client";

import { deferInitialRead } from "@/lib/defer-initial-read";
import { useEffect, useId, useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { getDailyQuizText } from "@/i18n/daily-quiz";
import { dailyQuizMsToReset } from "@/lib/daily-quiz";
import { dayKey } from "@/lib/gamify";
import { useAccount } from "@/lib/use-account";
import type { Locale } from "@/i18n/config";

type Status = { loggedIn: boolean; date: string; started: boolean; finished: boolean; score: number; points: number };

// Karta na úvodní stránce: stav dnešního denního kvízu a odkaz na hru.
export function DailyQuizTeaser({ locale }: { locale: Locale }) {
  const [account] = useAccount();
  return account?.loggedIn ? <AccountQuizStatus locale={locale} /> : null;
}

function AccountQuizStatus({ locale }: { locale: Locale }) {
  const t = getDailyQuizText(locale);
  const id = useId();
  const [s, setS] = useState<Status | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let controller: AbortController | undefined;
    let requestedDay: string | undefined;

    function syncDay() {
      const now = Date.now();
      const day = dayKey(new Date(now));
      clearTimeout(timer);
      timer = setTimeout(syncDay, dailyQuizMsToReset(now));
      if (day === requestedDay) return;

      requestedDay = day;
      setS(null);
      controller?.abort();
      const request = new AbortController();
      controller = request;
      function allowRetry() {
        // Keep this day deduplicated while loading, but let a later foreground
        // or reconnect event recover a failed status read without a reload.
        if (!request.signal.aborted) requestedDay = undefined;
      }

      fetch("/api/denni-kviz", { signal: request.signal })
        .then((r) => r.ok ? r.json() : null)
        .then((d: Status | null) => {
          if (request.signal.aborted) return;
          if (d?.date === day && day === dayKey(new Date())) setS(d);
          else allowRetry();
        })
        .catch(allowRetry);
    }

    function syncVisibleDay() {
      if (document.visibilityState === "visible") syncDay();
    }

    const cancel = deferInitialRead(syncDay);
    window.addEventListener("pageshow", syncVisibleDay);
    window.addEventListener("online", syncVisibleDay);
    document.addEventListener("visibilitychange", syncVisibleDay);
    return () => {
      cancel();
      clearTimeout(timer);
      controller?.abort();
      window.removeEventListener("pageshow", syncVisibleDay);
      window.removeEventListener("online", syncVisibleDay);
      document.removeEventListener("visibilitychange", syncVisibleDay);
    };
  }, []);

  // The lobby owns the live countdown; this card shows only the current day's personal result.
  if (!s?.loggedIn || !(s.started || s.finished)) return null;
  const done = s.finished;
  const text = done
    ? t.teaserDone.replace("{n}", String(s.score)).replace("{p}", String(s.points))
    : t.teaserContinue;

  return (
    <div className="home-daily-card home-main-frame flex flex-wrap items-center gap-4 p-5">
      <span className="home-guest-ic shrink-0" style={{ background: "var(--accent-yellow)", color: "#14132a" }} aria-hidden>
        <Icon name="daily" size={26} />
      </span>
      <div className="min-w-0 flex-1">
        <h2 id={`${id}-title`} className="text-lg font-bold" style={{ fontFamily: "var(--font-heading)" }}>
          {t.title}
        </h2>
        <p id={`${id}-status`} className="text-sm text-[var(--muted)]">{text}</p>
      </div>
      <Link
        href={`/${locale}/denni-kviz`}
        className="btn-bouncy btn-primary px-5 py-2.5 text-sm font-bold"
        aria-labelledby={`${id}-action ${id}-title`}
        aria-describedby={`${id}-status`}
      >
        <span id={`${id}-action`}>{done ? t.teaserOpen : t.teaserPlay}</span>
      </Link>
    </div>
  );
}
