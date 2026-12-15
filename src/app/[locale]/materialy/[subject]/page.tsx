import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/Icon";
import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { getMaterialSubject, getTopics, materialSubjectLabel } from "@/lib/materials";
import { getMaterialsText } from "@/i18n/materials";
import { isLocale, type Locale } from "@/i18n/config";
import { pageMetadata } from "@/lib/seo";
import "../materials.css";

type Params = { locale: string; subject: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { locale, subject: slug } = await params;
  const subject = getMaterialSubject(slug);
  if (!isLocale(locale) || !subject) return {};
  const t = getMaterialsText(locale);
  const label = materialSubjectLabel(subject, locale);
  return pageMetadata(locale, `/materialy/${slug}`, `${label} – ${t.title}`, `${label}: ${t.subtitle}`);
}

export default async function MaterialsSubjectPage({ params }: { params: Promise<Params> }) {
  const { locale, subject: slug } = await params;
  if (!isLocale(locale)) notFound();
  const subject = getMaterialSubject(slug);
  const topics = getTopics(slug);
  if (!subject || topics.length === 0) notFound();
  const t = getMaterialsText(locale as Locale);
  const label = materialSubjectLabel(subject, locale as Locale);
  const levels = ([1, 2, 3, 4] as const).filter((level) => topics.some((x) => x.level === level));

  return (
    <div data-world={subject.slug} className="materials-subject mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16" style={{ "--materials-accent": subject.color } as CSSProperties}>
      <Link href={`/${locale}/materialy`} className="materials-back">
        <span aria-hidden="true">←</span> {t.allSubjects}
      </Link>
      <header className="materials-hero">
        <span className="materials-emblem" aria-hidden="true">
          <Icon name={subject.slug} size={52} />
        </span>
        <div>
          <h1>{label}</h1>
          <p className="materials-lead">{t.subtitle}</p>
          {t.czechOnlyNote && <p className="materials-note">{t.czechOnlyNote}</p>}
        </div>
      </header>

      <nav aria-label={t.contents} className="materials-levels">
        {levels.map((level) => (
          <a key={level} href={`#uroven-${level}`}>
            <strong>{t.levels[level].title}</strong>
            <span>{t.levels[level].hint}</span>
          </a>
        ))}
      </nav>

      <div className="flex flex-col gap-12">
        {levels.map((level) => (
          <section key={level}>
            <h2
              id={`uroven-${level}`}
              tabIndex={-1}
              className="mb-1 scroll-mt-28 rounded-sm text-2xl font-bold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              {t.levels[level].title}
            </h2>
            <p className="mb-5 text-sm font-semibold uppercase tracking-wide text-[var(--brand-600)]">{t.levels[level].hint}</p>
            <div className="materials-topic-grid">
              {topics
                .filter((x) => x.level === level)
                .map((topic) => (
                  <Link
                    key={topic.slug}
                    prefetch={false}
                    href={`/${locale}/materialy/${slug}/${topic.slug}`}
                    className="materials-topic-link"
                    data-motion-reveal=""
                  >
                    <h3 className="text-lg font-semibold">{topic.title}</h3>
                    <p className="text-sm text-[var(--muted)]">{topic.intro}</p>
                    <span className="materials-arrow" aria-hidden="true">→</span>
                  </Link>
                ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
