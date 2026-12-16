import { notFound } from "next/navigation";
import { Icon } from "@/components/Icon";
import type { Metadata } from "next";
import { getMaterialSubjects, getTopics, materialSubjectLabel } from "@/lib/materials";
import { getMaterialsText } from "@/i18n/materials";
import { isLocale, tr8 } from "@/i18n/config";
import { SpaceShell } from "@/components/SpaceShell";
import { PxCard } from "@/components/pixel/PixelKit";
import { pageMetadata } from "@/lib/seo";
import "./materials.css";

const LEVELS = [1, 2, 3, 4] as const;
const gradeTitle = tr8("Vyber učivo podle třídy", "Browse by grade", "Nach Klassenstufe stöbern", "Выбери материалы по классу", "Вибери матеріали за класом", "学年で教材を探す", "Explora por curso", "Parcourir par niveau");
const gradeHelp = tr8("Vyber rozsah tříd a pak předmět. Otevře se přímo odpovídající učivo.", "Pick a grade range, then a subject to open the matching section.", "Wähle eine Klassenstufe und dann ein Fach, um den passenden Abschnitt zu öffnen.", "Выбери классы и предмет, чтобы открыть нужный раздел.", "Вибери класи, а потім предмет, щоб відкрити потрібний розділ.", "学年の範囲と科目を選ぶと、対応する教材が開きます。", "Elige un grupo de cursos y luego una asignatura para abrir la sección correspondiente.", "Choisis une tranche de niveaux, puis une matière pour ouvrir la section correspondante.");
const shownTopics = tr8("Zobrazená témata: {n}", "Topics shown: {n}", "Angezeigte Themen: {n}", "Показано тем: {n}", "Показано тем: {n}", "表示されるテーマ：{n}", "Temas mostrados: {n}", "Sujets affichés : {n}");
const indexFilterId = "materialy-podle-tridy";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getMaterialsText(locale);
  return pageMetadata(locale, "/materialy", t.title, t.subtitle);
}

export default async function MaterialsIndexPage({ params, searchParams }: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ uroven?: string | string[] }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getMaterialsText(locale);
  const { uroven } = await searchParams;
  const subjects = getMaterialSubjects().map((subject) => ({ subject, topics: getTopics(subject.slug) }));
  const levels = LEVELS.filter((level) => subjects.some(({ topics }) => topics.some((topic) => topic.level === level)));
  const selected = levels.find((level) => uroven === String(level));
  const results = subjects
    .map(({ subject, topics }) => ({ subject, topics: selected ? topics.filter((topic) => topic.level === selected) : topics }))
    .filter(({ topics }) => topics.length > 0);
  const formatCount = new Intl.NumberFormat(locale);
  const base = `/${locale}/materialy`;

  return (
    <SpaceShell scene="scholars-studio" title={t.title} subtitle={t.subtitle} note={t.czechOnlyNote || undefined} wide pixel className="materials-index">
      {levels.length > 0 && (
        <div className="materials-grade-panel">
          <h2 id={indexFilterId} tabIndex={-1}>{gradeTitle[locale]}</h2>
          <p>{gradeHelp[locale]}</p>
          <nav aria-labelledby={indexFilterId} className="materials-grade-nav">
            <a href={`${base}#${indexFilterId}`} aria-current={selected ? undefined : "page"}>{t.allSubjects}</a>
            {levels.map((level) => (
              <a
                key={level}
                href={`${base}?uroven=${level}#${indexFilterId}`}
                aria-current={selected === level ? "page" : undefined}
              >
                {level === 4 ? t.levels[level].title : t.levels[level].hint}
              </a>
            ))}
          </nav>
          {selected && (
            <p className="materials-grade-count">
              {shownTopics[locale].replace("{n}", formatCount.format(results.reduce((sum, { topics }) => sum + topics.length, 0)))}
            </p>
          )}
        </div>
      )}
      <div className="px-grid">
        {results.map(({ subject, topics }) => {
          const subjectLevels = levels.filter((level) => topics.some((topic) => topic.level === level));
          return (
            <PxCard
              key={subject.slug}
              href={`${base}/${subject.slug}${selected ? `#uroven-${selected}` : ""}`}
              accent={subject.color}
              icon={<Icon name={subject.slug} size={92} />}
              title={materialSubjectLabel(subject, locale)}
              text={`${t.topics}: ${formatCount.format(topics.length)}`}
            >
              <span className="px-pills">
                {subjectLevels.map((level) => (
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
