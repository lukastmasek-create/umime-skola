"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode, type RefCallback } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { ArrowRight, Bell, Check, X } from "lucide-react";
import {EquippedCompanionPortrait} from "@/components/CompanionMoments";
import { fill } from "@/i18n/profile";
import { getDailyText } from "@/i18n/daily";
import type { Locale } from "@/i18n/config";

const DISMISS_KEY = "umime:nudge-dismissed";
const REMIND_KEY = "umime:remind";
const EVENING_HOUR = 16;
const NudgeSlot = createContext<RefCallback<HTMLDivElement> | null>(null);

export function ReturnNudgeSlot() {
  return <div ref={useContext(NudgeSlot)} className="streak-nudge-slot" />;
}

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
export function ReturnNudge({ locale, children }: { locale: Locale; children: ReactNode }) {
  const t = getDailyText(locale);
  const [streak, setStreak] = useState(0);
  const [remind, setRemind] = useState(false);
  const [canNotify, setCanNotify] = useState(false);
  const [notifyBlocked, setNotifyBlocked] = useState(false);
  const [reminderFeedback, setReminderFeedback] = useState<"denied" | "granted" | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [slot, setSlot] = useState<HTMLDivElement | null>(null);
  const registerSlot = useCallback((element: HTMLDivElement | null) => {
    if (!element) return;
    setSlot(element);
    return () => setSlot((current) => current === element ? null : current);
  }, []);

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
            new Notification(fill(t.nudgeStreak, data.streak.current), { body: t.nudgeHint });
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
  }, [t.nudgeStreak, t.nudgeHint]);

  async function enable() {
    if (remind || notifyBlocked || typeof Notification === "undefined") return;
    const permission = await Notification.requestPermission();
    if (permission === "denied") {
      setNotifyBlocked(true);
      setReminderFeedback("denied");
    }
    if (permission === "granted") {
      write(REMIND_KEY, "1");
      setRemind(true);
      setReminderFeedback("granted");
    }
  }

  const nudge = streak > 0 ? (
    <div className="streak-nudge" data-dismissed={dismissed || undefined} inert={dismissed}>
      <div className="streak-nudge-clip">
        <div className="streak-nudge-surface">
          <div className="streak-nudge-content">
            <div className="streak-nudge-message">
              <span className="streak-nudge-badge" aria-hidden="true"><EquippedCompanionPortrait size={38}/></span>
              <div>
                <p className="streak-nudge-title">{fill(t.nudgeStreak, streak)}</p>
                <p className="streak-nudge-hint">{t.nudgeHint}</p>
              </div>
            </div>
            <div className="streak-nudge-actions">
              <Link href={`/${locale}/kurzy/zakladni`} className="streak-nudge-action streak-nudge-primary">
                {t.nudgeOpen}
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
              {canNotify && (
                <button
                  type="button"
                  onClick={enable}
                  aria-disabled={remind || notifyBlocked || undefined}
                  tabIndex={remind || notifyBlocked ? -1 : undefined}
                  className="streak-nudge-action"
                >
                  {remind ? <Check size={17} aria-hidden="true" /> : <Bell size={17} aria-hidden="true" />}
                  <span>{remind ? t.remindOff : notifyBlocked ? t.remindBlocked : t.remindOn}</span>
                </button>
              )}
            </div>
            {/* Keep feedback in its own live region, outside the button's name. */}
            <span className="sr-only" role="status">
              {reminderFeedback === "granted" ? t.remindOff : reminderFeedback === "denied" ? t.remindBlocked : ""}
            </span>
            <button
              type="button"
              onClick={(event) => {
                write(DISMISS_KEY, today());
                if (document.activeElement === event.currentTarget) {
                  // Keep the next Tab in page content when this banner becomes inert.
                  event.currentTarget.closest("main")?.focus({ preventScroll: true });
                }
                setDismissed(true);
              }}
              className="streak-nudge-close"
              aria-label={t.nudgeDismiss}
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  ) : null;

  return (
    <NudgeSlot.Provider value={registerSlot}>
      {slot ? createPortal(nudge, slot) : nudge}
      {children}
    </NudgeSlot.Provider>
  );
}
