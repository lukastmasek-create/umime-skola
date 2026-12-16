import { tr8, type Locale } from "@/i18n/config";
import { getAllGradesLabel, gradeLabel } from "@/i18n/grades";
import { siteSearch } from "@/i18n/site-search";
import { COURSE_RESULTS_ANCHOR, courseCatalogQuery } from "@/lib/course-catalog-state";
import type { CategorySlug } from "@/lib/taxonomy";
import "./catalog-recovery.css";

const subjectKind = tr8("Předmět", "Subject", "Fach", "Предмет", "Предмет", "教科", "Asignatura", "Matière");
const gradeKind = tr8("Třída", "Grade", "Klassenstufe", "Класс", "Клас", "学年", "Curso", "Classe");
const searchKind = tr8("Hledání", "Search", "Suche", "Поиск", "Пошук", "検索", "Búsqueda", "Recherche");
const allSubjects = tr8("Všechny předměty", "All subjects", "Alle Fächer", "Все предметы", "Усі предмети", "すべての教科", "Todas las asignaturas", "Toutes les matières");
const broadenSearch = tr8("Hledat ve všech kurzech", "Search all courses", "In allen Kursen suchen", "Искать по всем курсам", "Шукати в усіх курсах", "すべてのコースを検索", "Buscar en todos los cursos", "Rechercher dans tous les cours");
const reset = tr8("Zobrazit všechny kurzy bez filtrů", "Show all courses without filters", "Alle Kurse ohne Filter anzeigen", "Показать все курсы без фильтров", "Показати всі курси без фільтрів", "絞り込みなしで全コースを表示", "Ver todos los cursos sin filtros", "Afficher tous les cours sans filtres");

type Props = {
  locale: Locale;
  category: CategorySlug;
  message: string;
  subject?: { slug: string; label: string };
  grade?: number;
  query: string;
  hasSearchCandidates: boolean;
  canWidenSubject: boolean;
};

export function CourseCatalogRecovery({ locale, category, message, subject, grade, query, hasSearchCandidates, canWidenSubject }: Props) {
  const href = (subjectSlug?: string, value?: number, term?: string) =>
    `/${locale}/kurzy/${category}${courseCatalogQuery(subjectSlug, value, term)}#${COURSE_RESULTS_ANCHOR}`;
  const filters = [
    grade === undefined ? null : {
      key: "grade", type: gradeKind[locale], value: gradeLabel(locale, category, grade),
      action: getAllGradesLabel(locale), href: href(subject?.slug, undefined, query),
    },
    subject ? {
      key: "subject", type: subjectKind[locale], value: subject.label,
      action: allSubjects[locale], href: canWidenSubject ? href(undefined, grade, query) : undefined,
    } : null,
    query ? {
      key: "search", type: searchKind[locale], value: query,
      action: siteSearch.clear[locale], href: hasSearchCandidates ? href(subject?.slug, grade) : undefined,
    } : null,
  ].filter((filter) => filter !== null);

  const fullReset = href();
  const showReset = !filters.some((filter) => filter.href === fullReset);
  const showBroaden = Boolean(query && subject && grade !== undefined);
  return (
    <section className="catalog-recovery" aria-labelledby="catalog-recovery-title">
      <h2 id="catalog-recovery-title">{message}</h2>
      <dl className="catalog-recovery-filters">
        {filters.map((filter) => (
          <div className="catalog-recovery-filter" key={filter.key}>
            <dt>{filter.type}</dt>
            <dd>
              <bdi>{filter.value}</bdi>
              {filter.href && (
                <a className="catalog-recovery-action" href={filter.href}>
                  {filter.action}
                </a>
              )}
            </dd>
          </div>
        ))}
      </dl>
      {(showReset || showBroaden) && (
        <div className="catalog-recovery-footer">
          {showBroaden && (
            <a className="catalog-recovery-action" href={href(undefined, undefined, query)}>{broadenSearch[locale]}</a>
          )}
          {showReset && (
            <a className="catalog-recovery-action" href={fullReset}>{reset[locale]}</a>
          )}
        </div>
      )}
    </section>
  );
}
