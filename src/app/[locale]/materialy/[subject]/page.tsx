import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/Icon";
import type { Metadata } from "next";
import { getMaterialSubject, getTopics, materialSubjectLabel } from "@/lib/materials";
import { getMaterialsText } from "@/i18n/materials";
import { isLocale, type Locale } from "@/i18n/config";
import { pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { materialSubjectJsonLd } from "@/lib/materials-seo";

type Params = { locale: string; subject: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { locale, subject: slug } = await params;
  const subject = getMaterialSubject(slug);
  if (!isLocale(locale) || !subject) return {};
  const t = getMaterialsText(locale);
  return pageMetadata(locale, `/materialy/${slug}`, `${materialSubjectLabel(subject, locale)} – ${t.title}`, t.subtitle);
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
    <div data-world={subject.slug} className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16">
      <JsonLd
        data={materialSubjectJsonLd({
          locale: locale as Locale,
          indexTitle: t.title,
          subjectSlug: slug,
          subjectLabel: label,
          description: t.subtitle,
          topics,
        })}
      />
      <Link href={`/${locale}/materialy`} className="mb-4 inline-flex text-sm font-semibold text-[var(--brand-600)] hover:underline">
        ← {t.allSubjects}
      </Link>
      <h1 className="mb-2 flex items-center gap-3 text-3xl font-bold" style={{ fontFamily: "var(--font-heading)" }}>
        <span
          aria-hidden
          className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-[var(--edge)] text-2xl"
          style={{ background: subject.color }}
        >
          <Icon name={subject.slug} size={36} />
        </span>
        {label}
      </h1>
      <p className="mb-2 text-[var(--muted)]">{t.subtitle}</p>
      {t.czechOnlyNote && <p className="mb-6 text-sm font-semibold text-[var(--brand-600)]">{t.czechOnlyNote}</p>}

      <nav aria-label={t.contents} className="mb-10 mt-6 flex flex-wrap gap-2">
        {levels.map((level) => (
          <a key={level} href={`#uroven-${level}`} className="pill bg-[var(--surface-muted)] px-4 py-2 text-sm text-[var(--muted)] hover:bg-[var(--brand-50)]">
            {t.levels[level].title} · {t.levels[level].hint}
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
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {topics
                .filter((x) => x.level === level)
                .map((topic) => (
                  <Link
                    key={topic.slug}
                    prefetch={false}
                    href={`/${locale}/materialy/${slug}/${topic.slug}`}
                    className="card card-hover flex flex-col gap-2 overflow-hidden p-5 pt-6"
                    style={{ borderTop: `8px solid ${subject.color}` }}
                  >
                    <h3 className="text-lg font-semibold">{topic.title}</h3>
                    <p className="text-sm text-[var(--muted)]">{topic.intro}</p>
                  </Link>
                ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
