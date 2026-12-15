import Link from "next/link";
import { MaterialTopicFinder } from "./MaterialTopicFinder";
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

      <MaterialTopicFinder
        locale={locale}
        subject={subject.slug}
        topics={topics.map(({ slug, level, title, intro }) => ({ slug, level, title, intro }))}
        levels={levels.map((level) => ({ level, ...t.levels[level] }))}
        contentsLabel={t.contents}
      />
    </div>
  );
}
