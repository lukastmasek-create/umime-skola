"use client";

import { useEffect } from "react";
import { saveLastCourse, type LastCourseKind } from "@/lib/last-course";

// Neviditelná značka: při otevření kurzu zapíše, kde student na tomto zařízení skončil.
export function LastCourseMark({ category, course, title, kind, difficulty = null }: {
  category: string;
  course: string;
  title: string;
  kind: LastCourseKind;
  difficulty?: number | null;
}) {
  useEffect(() => {
    saveLastCourse({ category, course, title, kind, difficulty });
  }, [category, course, title, kind, difficulty]);
  return null;
}
