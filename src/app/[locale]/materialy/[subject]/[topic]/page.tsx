import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { getMaterialSubject, getTopic, getTopics, materialSubjectLabel } from "@/lib/materials";
import type { Block } from "@/lib/materials/types";
import { getMaterialsText } from "@/i18n/materials";
import { defaultLocale, isLocale, tr8 } from "@/i18n/config";
import { CardsBlock, QuizBlock, TopicPractice, type InteractiveLabels } from "@/components/MaterialInteractive";
import { topicPractice } from "@/lib/materials/practice";
import { relatedCourses } from "@/lib/materials/courses";
import { pageMetadata } from "@/lib/seo";
import type { CourseCatalogParams } from "@/lib/course-catalog-state";
import { FRACTIONS_LESSON, FRACTIONS_SECTION, fractionsPracticeReturnHref } from "@/lib/fractions-study-route";
import { materialGradeIndexHref, materialGradeSubjectHref, materialGradeTopicHref, readMaterialLevel } from "@/lib/material-grade-context";
import "../../materials.css";

type Params = { locale: string; subject: string; topic: string };

const backToContents = tr8(
  "Zpět na obsah", "Back to contents", "Zurück zum Inhalt", "К содержанию",
  "До змісту", "目次に戻る", "Volver al índice", "Retour au sommaire",
);

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { locale, subject: slug, topic: topicSlug } = await params;
  if (!isLocale(locale)) return {};
  const found = getTopic(slug, topicSlug);
  // The interface is translated, but lesson content is written in Czech.
  return found ? pageMetadata(defaultLocale, `/materialy/${slug}/${topicSlug}`, found.topic.title, found.topic.intro, { hasTranslations: false }) : {};
}

function BlockView({ block, labels, live, headingId }: { block: Block; headingId: string; labels: { examples: string; tip: string; tableScrollHint: string }; live: InteractiveLabels }) {
  switch (block.type) {
    case "quiz":
      return <QuizBlock question={block.question} options={block.options} answer={block.answer} why={block.why} labels={live} />;
    case "cards":
      return <CardsBlock items={block.items} labels={live} />;
    case "p":
      return <p lang="cs" className="leading-relaxed">{block.text}</p>;
    case "list": {
      const Tag = block.ordered ? "ol" : "ul";
      return (
        <Tag lang="cs" className={`flex flex-col gap-1.5 pl-6 leading-relaxed ${block.ordered ? "list-decimal" : "list-disc"}`}>
          {block.items.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </Tag>
      );
    }
    case "table": {
      const width = block.head.length <= 2 ? undefined : block.head.length === 3 ? "medium" : "wide";
      return (
        <div className="materials-table" data-table-width={width}>
          {width && (
            <p className="materials-table-hint">
              <span aria-hidden="true">↔</span>
              <span>{labels.tableScrollHint}</span>
            </p>
          )}
          <div
            role="group"
            aria-labelledby={headingId}
            tabIndex={0}
            className="materials-table-scroll rounded-xl border-2 border-[var(--edge)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
          >
            <table lang="cs" className="w-full border-collapse text-left text-sm">
              <thead className="bg-[var(--brand-50)] text-[var(--brand-700)]">
                <tr>
                  {block.head.map((cell, c) => (
                    <th key={c} scope="col" className="px-3 py-2 font-bold">
                      {cell}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((row, r) => (
                  <tr key={r} className="border-t border-[var(--border-soft)]">
                    {row.map((cell, i) => (
                      <td key={i} className="px-3 py-2 align-top">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
    }
    case "examples":
      return (
        <div className="rounded-xl border-2 border-[var(--border-soft)] bg-[var(--surface-muted)] p-4">
          <p className="mb-2 text-xs font-bold uppercase tracking-wide text-[var(--muted)]">{labels.examples}</p>
          <ul lang="cs" className="flex flex-col gap-1.5 leading-relaxed">
            {block.items.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </div>
      );
    case "tip":
      return (
        <div className="rounded-xl border-2 border-[var(--edge)] accent-fill p-4">
          <span className="font-bold">{labels.tip}: </span>
          <span lang="cs">{block.text}</span>
        </div>
      );
  }
}

export default async function MaterialTopicPage({ params, searchParams }: {
  params: Promise<Params>;
  searchParams: Promise<CourseCatalogParams & { uroven?: string | string[]; zKurzu?: string | string[] }>;
}) {
  const { locale, subject: slug, topic: topicSlug } = await params;
  if (!isLocale(locale)) notFound();
  const subject = getMaterialSubject(slug);
  const found = getTopic(slug, topicSlug);
  if (!subject || !found) notFound();
  const { topic, prev, next } = found;
  const t = getMaterialsText(locale);
  const label = materialSubjectLabel(subject, locale);
  // Preserve the explicitly selected grade, even if a pupil opens a lesson in another band.
  const requested = await searchParams;
  const scopedLevel = readMaterialLevel(requested.uroven, getTopics(slug).map((item) => item.level));
  const fractionsPracticeReturn = locale === "cs" && slug === "matematika" && topic.slug === FRACTIONS_LESSON
    ? fractionsPracticeReturnHref(requested)
    : undefined;
  const gradeLabel = scopedLevel === undefined ? undefined : t.levels[scopedLevel][scopedLevel === 4 ? "title" : "hint"];
  const practiceHref = `/${locale}/kurzy/${topic.level === 4 ? "prijimacky" : "zakladni"}?predmet=${slug}`;
  const practice = topicPractice(topic);
  const courses = await relatedCourses(subject.value, topic);
  const hasPractice = practice.cards.length > 0 || practice.questions.length > 0;
  const hasSuggestedCourses = Boolean(subject.value && courses.length > 0);

  return (
    <article data-world={subject.slug} className="materials-reading type-prose mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14" style={{ "--materials-accent": subject.color } as CSSProperties}>
      <nav className="materials-trail" aria-label={t.title}>
        <ol role="list">
          <li>
            <Link href={scopedLevel === undefined ? `/${locale}/materialy` : materialGradeIndexHref(locale, scopedLevel)} className="materials-back materials-trail-index">
              {gradeLabel ? `${t.nav} · ${gradeLabel}` : t.nav}
            </Link>
          </li>
          <li>
            <span aria-hidden="true">›</span>
            {/* Native fragment navigation also moves focus to the matching level heading. */}
            <a href={materialGradeSubjectHref(locale, slug, scopedLevel, topic.level)} className="materials-back">
              {label}
            </a>
          </li>
        </ol>
      </nav>
      <header className="materials-hero">
        <div>
          <p className="materials-note">{t.levels[topic.level].title} · {t.levels[topic.level].hint}</p>
          <h1 lang="cs">{topic.title}</h1>
          <p lang="cs" className="materials-lead">{topic.intro}</p>
        </div>
      </header>

      <nav aria-label={t.contents} className="materials-contents mb-8 p-4">
        <h2 id="obsah-tematu" tabIndex={-1} className="materials-study-target mb-2 rounded-sm text-xs font-bold uppercase tracking-wide text-[var(--muted)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current">{t.contents}</h2>
        {(hasPractice || hasSuggestedCourses) && (
          <ul className="materials-study-jumps" role="list">
            {hasPractice && (
              <li><a href="#procviceni-tematu"><span aria-hidden="true">↓</span>{t.interactive.practice}</a></li>
            )}
            {hasSuggestedCourses && (
              <li><a href="#kurzy-k-tematu"><span aria-hidden="true">↓</span>{t.practice}</a></li>
            )}
          </ul>
        )}
        <ol className="flex list-decimal flex-col gap-1 pl-5 text-sm">
          {topic.sections.map((section, i) => (
            <li key={section.heading}>
              <a
                href={`#sekce-${i + 1}`}
                lang="cs"
                className="flex min-h-11 items-center rounded-md px-2 py-2 font-semibold text-[var(--brand-600)] underline decoration-[var(--border-soft)] underline-offset-4 hover:bg-[var(--brand-50)] hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
              >
                {section.heading}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <div className="flex flex-col gap-10">
        {topic.sections.map((section, i) => (
          <section key={section.heading} className="materials-reading-section">
            <h2
              id={`sekce-${i + 1}`}
              lang="cs"
              tabIndex={-1}
              className="mb-3 scroll-mt-28 rounded-sm text-xl font-bold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current"
            >
              {section.heading}
            </h2>
            <div className="flex flex-col gap-4">
              {section.blocks.map((block, j) => (
                <BlockView key={j} block={block} labels={t} live={t.interactive} headingId={`sekce-${i + 1}`} />
              ))}
              {fractionsPracticeReturn && i + 1 === FRACTIONS_SECTION && (
                <a href={fractionsPracticeReturn} className="materials-back materials-course-return">
                  <span aria-hidden="true">←</span> Zpět na procvičování zlomků
                </a>
              )}
            </div>
          </section>
        ))}
      </div>

      <aside className="materials-contents mt-10 p-5">
        <h2 className="mb-2 text-lg font-bold">{t.remember}</h2>
        <ul lang="cs" className="flex list-disc flex-col gap-1.5 pl-5 leading-relaxed">
          {topic.remember.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      </aside>

      <TopicPractice cards={practice.cards} questions={practice.questions} labels={t.interactive} headingId="procviceni-tematu" />

      {subject.value && (
        <section
          aria-labelledby="kurzy-k-tematu"
          className="mt-8 flex flex-col items-start gap-3 rounded-2xl border-2 border-[var(--edge)] bg-[var(--brand-50)] p-5"
        >
          <h2 id="kurzy-k-tematu" tabIndex={-1} className="type-h3 materials-study-target">{t.practice}</h2>
          <p className="text-sm text-[var(--muted)]">{t.practiceHint}</p>
          <div className="flex flex-wrap gap-2">
            {courses.map((c) => (
              <Link key={c.slug} href={`/${locale}/kurzy/${c.category}/${c.slug}`} className="btn-bouncy bg-[var(--brand-fill)] px-4 py-2 text-sm font-bold text-white">
                {c.title}
              </Link>
            ))}
            <Link href={practiceHref} className={`btn-bouncy px-4 py-2 text-sm font-bold ${courses.length ? "bg-[var(--surface)]" : "bg-[var(--brand-fill)] text-white"}`}>
              {courses.length ? t.allCourses : t.practice} →
            </Link>
          </div>
        </section>
      )}

      <div className="materials-page-links">
        {prev ? (
          <Link href={materialGradeTopicHref(locale, slug, prev.slug, scopedLevel)} className="materials-topic-link">
            <span className="text-xs font-bold uppercase tracking-wide text-[var(--muted)]">← {t.prev}</span>
            <span lang="cs" className="mt-1 block font-semibold">{prev.title}</span>
          </Link>
        ) : null}
        {next && (
          <Link href={materialGradeTopicHref(locale, slug, next.slug, scopedLevel)} className="materials-topic-link">
            <span className="text-xs font-bold uppercase tracking-wide text-[var(--muted)]">{t.next} →</span>
            <span lang="cs" className="mt-1 block font-semibold">{next.title}</span>
          </Link>
        )}
      </div>

      {topic.sections.length > 1 && (
        <a href="#obsah-tematu" className="materials-back mt-5">
          <span aria-hidden="true">↑</span> {backToContents[locale]}
        </a>
      )}
    </article>
  );
}
