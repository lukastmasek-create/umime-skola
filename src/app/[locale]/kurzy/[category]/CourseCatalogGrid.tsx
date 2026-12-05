"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/Icon";
import { gradeLabel } from "@/i18n/grades";
import type { Locale } from "@/i18n/config";
import type { CatalogCourse } from "@/lib/course-catalog-cards";
import type { CategorySlug } from "@/lib/taxonomy";
import { CourseCatalogCardLink } from "./CourseCatalogCardLink";

type Props = {
  courses: CatalogCourse[];
  locale: Locale;
  category: CategorySlug;
  icon: string;
  returnQuery: string;
  openLabel: string;
  previewUrl?: string;
  total: number;
  viewAll?: ReactNode;
};

export function CourseCatalogGrid({ courses, locale, category, icon, returnQuery, openLabel, previewUrl, total, viewAll }: Props) {
  const grid = useRef<HTMLDivElement>(null);
  const [preview, setPreview] = useState<{ url: string; courses: CatalogCourse[] } | null>(null);

  useEffect(() => {
    if (!previewUrl || !grid.current) return;
    const controller = new AbortController();
    const load = async () => {
      try {
        const response = await fetch(previewUrl, { signal: controller.signal });
        if (!response.ok) return;
        const courses: CatalogCourse[] = await response.json();
        if (!controller.signal.aborted) setPreview({ url: previewUrl, courses });
      } catch {
        // The full subject link remains available if the optional preview fails.
      }
    };

    if (typeof IntersectionObserver === "undefined") {
      void load();
      return () => controller.abort();
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      void load();
    }, { rootMargin: "250px 0px" });
    observer.observe(grid.current);
    return () => {
      observer.disconnect();
      controller.abort();
    };
  }, [previewUrl]);

  const extra = preview && preview.url === previewUrl ? preview.courses : [];
  const sections = new Map<string, CatalogCourse[]>();
  for (const course of [...courses, ...extra]) {
    const section = course.section ?? "";
    const items = sections.get(section);
    if (items) items.push(course);
    else sections.set(section, [course]);
  }

  return (
    <>
      <div ref={grid} className="flex flex-col gap-8">
        {[...sections].map(([section, items]) => (
          <div key={section}>
            {section && (
              <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-[var(--brand-600)]">
                {section}
              </h3>
            )}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((course) => (
                <CourseCatalogCardLink key={course.id} href={`/${locale}/kurzy/${category}/${course.slug}${returnQuery}`}>
                  <div className="course-paper-heading">
                    <span className="course-paper-icon" aria-hidden><Icon name={icon} size={30} /></span>
                    {course.grade && (
                      <span className="course-paper-grade">{gradeLabel(locale, category, course.grade)}</span>
                    )}
                  </div>
                  <h4 className="text-lg font-bold">{course.title}</h4>
                  {course.description && <p className="text-sm text-[var(--muted)]">{course.description}</p>}
                  <span className="course-paper-open">
                    <span className="course-paper-open-shine" aria-hidden="true" />
                    <span className="course-paper-open-label">{openLabel}</span>
                    <span className="course-paper-open-arrow" aria-hidden="true">→</span>
                  </span>
                </CourseCatalogCardLink>
              ))}
            </div>
          </div>
        ))}
      </div>
      {viewAll && <div className={courses.length + extra.length >= total ? "catalog-preview-complete" : undefined}>{viewAll}</div>}
    </>
  );
}
