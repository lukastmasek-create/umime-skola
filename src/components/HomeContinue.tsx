"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { tr8, type Locale } from "@/i18n/config";
import { getTestText } from "@/i18n/test";
import { LAST_COURSE_KEY, lastCoursePath, loadLastCourse, type LastCourse } from "@/lib/last-course";

const HEADING = tr8("Pokračuj v učení", "Keep learning", "Weiterlernen", "Продолжить обучение", "Продовжити навчання", "学習をつづける", "Sigue aprendiendo", "Continuer à apprendre");
const ACTION = tr8("Pokračovat", "Continue", "Weiter", "Продолжить", "Продовжити", "続ける", "Continuar", "Continuer");

// Karta „kde jsi skončil“: ukáže se jen tehdy, když si toto zařízení opravdu pamatuje otevřený kurz.
export function HomeContinue({ locale, difficulties }: { locale: Locale; difficulties: readonly string[] }) {
  const [last, setLast] = useState<LastCourse | null>(null);
  useEffect(() => {
    const refresh = () => setLast(loadLastCourse());
    const onStorage = ({ key }: StorageEvent) => {
      if (key === LAST_COURSE_KEY || key === null) refresh();
    };
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) refresh();
    };

    refresh();
    window.addEventListener("storage", onStorage);
    window.addEventListener("pageshow", onPageShow);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, []);
  if (!last) return null;

  const { openCourse, openTest } = getTestText(locale);
  const action = last.kind === "test" ? openTest : last.kind === "kurz" ? openCourse : ACTION[locale];
  const level = last.difficulty ? difficulties[last.difficulty - 1] : null;
  return (
    <section className="home-continue mx-auto max-w-6xl px-4 sm:px-6" aria-labelledby="home-continue-title">
      <div className="home-continue-depth">
        <div className="home-dashboard-entry home-main-frame">
          <span className="home-dashboard-entry-icon" aria-hidden="true">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
              <path d="M4 5.5C4 4.7 4.7 4 5.5 4H11v15H5.5C4.7 19 4 18.3 4 17.5zM20 5.5c0-.8-.7-1.5-1.5-1.5H13v15h5.5c.8 0 1.5-.7 1.5-1.5z" />
            </svg>
          </span>
          <div className="home-dashboard-entry-copy">
            <h2 id="home-continue-title">{HEADING[locale]}</h2>
            <p>
              <span id="home-continue-course">{last.title}</span>
              {level && <><span aria-hidden="true"> · </span><span id="home-continue-level">{level}</span></>}
            </p>
          </div>
          <Link
            href={`/${locale}${lastCoursePath(last)}`}
            className="home-dashboard-entry-link"
            aria-labelledby="home-continue-action home-continue-course"
            aria-describedby={level ? "home-continue-level" : undefined}
          >
            <span id="home-continue-action">{action}</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
