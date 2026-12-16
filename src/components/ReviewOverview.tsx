"use client";

import { useState } from "react";
import { reviewPaths } from "@/i18n/review";
import type { Locale } from "@/i18n/config";
import { ReviewRunner } from "./ReviewRunner";
import { WeakSpots } from "./WeakSpots";

export function ReviewOverview({ locale }: { locale: Locale }) {
  const [signedIn, setSignedIn] = useState<boolean>();

  return (
    <>
      <section aria-labelledby="review-today-title" className="review-today-path">
        <h2 className="type-h3 review-path-heading" id="review-today-title">{reviewPaths.todayTitle[locale]}</h2>
        <ReviewRunner locale={locale} onViewerStatus={setSignedIn} />
      </section>
      <WeakSpots locale={locale} className="practice-weak-spots review-course-list" viewer={signedIn} />
    </>
  );
}
