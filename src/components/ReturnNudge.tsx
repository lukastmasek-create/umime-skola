"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { fill } from "@/i18n/profile";
import { getDailyText } from "@/i18n/daily";
import type { Locale } from "@/i18n/config";

const DISMISS_KEY = "umime:nudge-dismissed";
const REMIND_KEY = "umime:remind";
const EVENING_HOUR = 16;

function today() {
  return new Date().toLocaleDateString("sv");
}

function read(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // bez úložiště se jen nepamatuje volba
  }
}

// Večerní upozornění, že série dnes končí. Ukáže se jako lišta nad stránkou a,
// pokud si to hráč zapnul, i jako oznámení prohlížeče (funguje při otevřeném webu;
// skutečné push upozornění by potřebovalo server s push službou).
export function ReturnNudge({ locale }: { locale: Locale }) {
  const t = getDailyText(locale);
  const [streak, setStreak] = useState(0);
  const [remind, setRemind] = useState(false);
  const [canNotify, setCanNotify] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let timer: number | undefined;

    function checkOrSchedule() {
      const now = new Date();
      if (now.getHours() < EVENING_HOUR) {
        const evening = new Date(now);
        evening.setHours(EVENING_HOUR, 0, 0, 0);
        timer = window.setTimeout(checkOrSchedule, evening.getTime() - now.getTime());
        return;
      }

      const day = today();
      if (read(DISMISS_KEY) === day) return;
      fetch("/api/denni-vyzvy")
        .then((r) => r.json())
        .then((data) => {
          if (cancelled || day !== today() || read(DISMISS_KEY) === day || !data.loggedIn || data.error || !data.streak?.atRisk) return;
          setStreak(data.streak.current);
          const supported = typeof Notification !== "undefined";
          setCanNotify(supported && Notification.permission !== "denied");
          const on = supported && Notification.permission === "granted" && read(REMIND_KEY) === "1";
          setRemind(on);
          if (on && read("umime:notified") !== day) {
            new Notification(fill(t.nudgeStreak, data.streak.current));
            write("umime:notified", day);
          }
        })
        .catch(() => {
          // A failed browser notification must not mark the day or remove the in-page banner.
        });
    }

    checkOrSchedule();
    return () => {
      cancelled = true;
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [t.nudgeStreak]);

  async function enable() {
    if (remind || typeof Notification === "undefined") return;
    const permission = await Notification.requestPermission();
    if (permission === "granted") {
      write(REMIND_KEY, "1");
      setRemind(true);
    }
  }

  if (streak <= 0) return null;

  const actionClass = "inline-flex min-h-11 items-center underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2";

  return (
    <div className="streak-nudge" data-dismissed={dismissed || undefined} inert={dismissed}>
      <div className="streak-nudge-clip">
        <div className="streak-nudge-surface px-3 pt-3 pb-2 min-[400px]:px-4 sm:px-6">
          <div className="streak-nudge-content mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-start gap-2 text-sm xl:max-w-7xl">
            <div className="flex flex-wrap items-center gap-x-4 font-semibold">
              <p className="py-2 font-bold [overflow-wrap:anywhere]">{fill(t.nudgeStreak, streak)}</p>
              <Link href={`/${locale}/kurzy/zakladni`} className={`${actionClass} text-[#ffd86b]`}>
                {t.nudgeOpen}
              </Link>
              {canNotify && (
                <button
                  type="button"
                  onClick={enable}
                  aria-disabled={remind || undefined}
                  tabIndex={remind ? -1 : undefined}
                  className={`${actionClass}${remind ? " gap-1.5 cursor-default no-underline text-[#b3f4d0]" : ""}`}
                >
                  {remind && <span aria-hidden="true">✓</span>}
                  <span aria-live="polite">{remind ? t.remindOff : t.remindOn}</span>
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                write(DISMISS_KEY, today());
                setDismissed(true);
              }}
              className="grid size-11 place-items-center rounded-md hover:bg-[#153449] focus-visible:outline-2 focus-visible:outline-offset-2"
              aria-label={t.nudgeDismiss}
            >
              ✕
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
