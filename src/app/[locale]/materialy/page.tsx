import { notFound } from "next/navigation";
import { Icon } from "@/components/Icon";
import type { Metadata } from "next";
import { getMaterialSubjects, getTopics, materialSubjectLabel } from "@/lib/materials";
import { getMaterialsText } from "@/i18n/materials";
import { isLocale, type Locale } from "@/i18n/config";
import { SpaceShell } from "@/components/SpaceShell";
import { PxCard } from "@/components/pixel/PixelKit";
import { pageMetadata } from "@/lib/seo";
import "./materials.css";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getMaterialsText(locale);
  return pageMetadata(locale, "/materialy", t.title, t.subtitle);
}

export default async function MaterialsIndexPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getMaterialsText(locale as Locale);

  return (
    <SpaceShell scene="scholars-studio" title={t.title} subtitle={t.subtitle} note={t.czechOnlyNote || undefined} wide pixel className="materials-index">
      <div className="px-grid">
        {getMaterialSubjects().map((subject) => {
          const topics = getTopics(subject.slug);
          const levels = [...new Set(topics.map((x) => x.level))].sort();
          return (
            <PxCard
              key={subject.slug}
              href={`/${locale}/materialy/${subject.slug}`}
              accent={subject.color}
              icon={<Icon name={subject.slug} size={92} />}
              title={materialSubjectLabel(subject, locale as Locale)}
              text={`${t.topics}: ${topics.length}`}
            >
              <span className="px-pills">
                {levels.map((level) => (
                  <span key={level} className="px-pill">
                    {t.levels[level].title}
                  </span>
                ))}
              </span>
            </PxCard>
          );
        })}
      </div>
    </SpaceShell>
  );
}
