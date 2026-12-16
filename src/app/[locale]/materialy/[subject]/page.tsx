import Link from "next/link";
import { MaterialTopicFinder } from "./MaterialTopicFinder";
import { notFound } from "next/navigation";
import { Icon } from "@/components/Icon";
import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { getMaterialSubject, getTopics, materialSubjectLabel } from "@/lib/materials";
import { getMaterialsText } from "@/i18n/materials";
import { isLocale, tr8 } from "@/i18n/config";
import { pageMetadata } from "@/lib/seo";
import { MATERIAL_LEVELS, materialGradeIndexHref, readMaterialLevel } from "@/lib/material-grade-context";
import "../materials.css";

const backToGrade = tr8(
  "Zpět na výběr předmětu: {grade}", "Back to subjects: {grade}", "Zurück zur Fächerauswahl: {grade}",
  "Назад к выбору предмета: {grade}", "Назад до вибору предмета: {grade}", "科目の選択に戻る：{grade}",
  "Volver a las asignaturas: {grade}", "Retour aux matières : {grade}",
);

type Params = { locale: string; subject: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { locale, subject: slug } = await params;
  const subject = getMaterialSubject(slug);
  if (!isLocale(locale) || !subject) return {};
  const t = getMaterialsText(locale);
  const label = materialSubjectLabel(subject, locale);
  return pageMetadata(locale, `/materialy/${slug}`, `${label} – ${t.title}`, `${label}: ${t.subtitle}`);
}

export default async function MaterialsSubjectPage({ params, searchParams }: {
  params: Promise<Params>;
  searchParams: Promise<{ uroven?: string | string[] }>;
}) {
  const { locale, subject: slug } = await params;
  if (!isLocale(locale)) notFound();
  const subject = getMaterialSubject(slug);
  const topics = getTopics(slug);
  if (!subject || topics.length === 0) notFound();
  const t = getMaterialsText(locale);
  const label = materialSubjectLabel(subject, locale);
  const levels = MATERIAL_LEVELS.filter((level) => topics.some((x) => x.level === level));

  const selected = readMaterialLevel((await searchParams).uroven, levels);
  const gradeReturn = selected === undefined ? undefined : {
    level: selected,
    href: materialGradeIndexHref(locale, selected),
    label: backToGrade[locale].replace("{grade}", selected === 4 ? t.levels[selected].title : t.levels[selected].hint),
  };

  return (
    <div data-world={subject.slug} className="materials-subject mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16" style={{ "--materials-accent": subject.color } as CSSProperties}>
      <Link href={gradeReturn?.href ?? `/${locale}/materialy`} className="materials-back materials-subject-back">
        <span aria-hidden="true">←</span> <span>{gradeReturn?.label ?? t.allSubjects}</span>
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
        gradeReturn={gradeReturn}
      />
    </div>
  );
}
