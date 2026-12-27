import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { pageMetadata, SITE_URL } from "@/lib/seo";
import { COURSE_RESULTS_ANCHOR, courseCatalogQuery } from "@/lib/course-catalog-state";
import { CZECH_GRADE_FIVE_MATH_PATH } from "@/lib/math-grade-hub";
import "./math-grade-hub.css";

const title = "Matematika pro 5. třídu: příklady a procvičování";
const description =
  "Procvič si matematiku pro 5. třídu. Zlomky, desetinná čísla a obvod i obsah obdélníku: řešené příklady krok za krokem a další úlohy s vysvětlením.";
const courseBase = "/cs/kurzy/zakladni";
const gradeFiveMathQuery = courseCatalogQuery("matematika", 5);
const catalogHref = (locale: Locale) =>
  `/${locale}/kurzy/zakladni${gradeFiveMathQuery}#${COURSE_RESULTS_ANCHOR}`;
const materialBase = "/cs/materialy/matematika";

const fractionsCourse = `${courseBase}/mat-zlomky-pocitani`;

const topics = [
  {
    id: "desetinna-cisla",
    title: "Násobení a dělení desetinných čísel",
    intro: "Při dělení deseti má každá číslice desetkrát menší hodnotu. Z jednotek se stanou desetiny a z desetin setiny.",
    question: "Kolik je 3,6 : 10?",
    answer: "3,6 : 10 = 0,36",
    steps: "Tři jednotky se změní na tři desetiny. Šest desetin se změní na šest setin. V jednotkách zůstane nula.",
    exercise: "Zkus: Kolik je 4,2 × 10?",
    solution: "42. Čtyři jednotky se změní na čtyři desítky a dvě desetiny na dvě jednotky.",
    lesson: "desetinna-cisla",
    lessonLabel: "Výklad: Desetinná čísla",
    course: "mat-nasobeni-deleni-desetinnych",
    courseLabel: "Procvičit desetinná čísla",
  },
  {
    id: "obvod-a-obsah",
    title: "Obvod a obsah obdélníku",
    intro: "Obvod je délka kolem útvaru. Obsah říká, kolik jednotkových čtverců se vejde dovnitř.",
    question: "Jaký je obvod a obsah obdélníku o stranách 8 cm a 3 cm?",
    answer: "Obvod je 22 cm, obsah je 24 cm².",
    steps: "U obvodu sečti všechny čtyři strany: 8 + 3 + 8 + 3 = 22. U obsahu vynásob délku a šířku: 8 × 3 = 24.",
    exercise: "Zkus: Jaký je obvod a obsah obdélníku o stranách 6 cm a 4 cm?",
    solution: "Obvod je 20 cm (6 + 4 + 6 + 4), obsah je 24 cm² (6 × 4). Dva obdélníky mohou mít stejný obsah, ale jiný obvod.",
    lesson: "obvod-obsah-objem",
    lessonLabel: "Výklad: Obvod, obsah a objem",
    course: "mat-obvod-obsah",
    courseLabel: "Procvičit obvod a obsah",
  },
] as const;

type Props = { params: Promise<{ locale: string }> };

function requireCzech(locale: string) {
  if (!isLocale(locale)) notFound();
  if (locale !== "cs") redirect(catalogHref(locale));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  requireCzech(locale);

  const path = CZECH_GRADE_FIVE_MATH_PATH.slice("/cs".length);
  const metadata = pageMetadata("cs", path, title, description);
  return {
    ...metadata,
    openGraph: { ...metadata.openGraph, alternateLocale: [] },
    // There are no translated equivalents to advertise for this lesson.
    alternates: { canonical: `${SITE_URL}${CZECH_GRADE_FIVE_MATH_PATH}` },
  };
}

export default async function GradeFiveMathPage({ params }: Props) {
  const { locale } = await params;
  requireCzech(locale);

  return (
    <article className="grade-math">
      <nav className="grade-math-trail" aria-label="Kde se nacházíš">
        <Link prefetch={false} href="/cs/kurzy">Kurzy</Link>
        <span aria-hidden="true">›</span>
        <Link prefetch={false} href="/cs/kurzy/zakladni">Základní škola</Link>
      </nav>

      <header className="grade-math-panel grade-math-intro">
        <p className="grade-math-kicker">5. ročník základní školy</p>
        <h1 className="type-h1">{title}</h1>
        <p>Začni jedním řešeným příkladem. Zkus podobnou úlohu bez nápovědy a potom otevři kurz, kde si téma procvičíš s vysvětlením.</p>
        <nav className="grade-math-actions" aria-label="Přejít na příklady">
          <a className="grade-math-action" href="#zlomky">Zlomky</a>
          <a className="grade-math-action" href="#desetinna-cisla">Desetinná čísla</a>
          <a className="grade-math-action" href="#obvod-a-obsah">Obvod a obsah</a>
        </nav>
      </header>

      <section aria-labelledby="priklady">
        <h2 id="priklady" className="type-h2">Řešené příklady a cvičení</h2>
        <section
          id="zlomky"
          tabIndex={-1}
          className="grade-math-panel grade-math-topic grade-math-fraction"
          aria-labelledby="zlomky-nadpis"
        >
          <p className="grade-math-kicker">Začni tady · zlomky</p>
          <h3 id="zlomky-nadpis" className="type-h3">Zlomky se stejným jmenovatelem</h3>

          <div className="grade-math-fraction-work">
            <figure className="grade-math-fraction-model">
              <div className="grade-math-fraction-strip" aria-hidden="true">
                <span data-piece="first" />
                <span data-piece="added" />
                <span data-piece="added" />
                <span />
                <span />
              </div>
              <p className="grade-math-equation"><strong>1/5 + 2/5 = 3/5</strong></p>
              <figcaption>Tři vybarvené díly z pěti stejných dílů celku.</figcaption>
            </figure>
            <ol className="grade-math-fraction-steps">
              <li><strong>Sečti počet dílů:</strong> 1 + 2 = 3.</li>
              <li><strong>Ponech jmenovatel 5:</strong> celek je pořád rozdělený na pět stejných dílů. Výsledek jsou tři pětiny.</li>
            </ol>
          </div>

          <div className="grade-math-actions">
            <Link prefetch={false} className="grade-math-action" href={`${fractionsCourse}/kurz/1${gradeFiveMathQuery}`}>Vybrat hru se zlomky</Link>
            <Link prefetch={false} className="grade-math-action grade-math-action-main" href={`${fractionsCourse}/test/1${gradeFiveMathQuery}`}>Procvičit zlomky – 1. úroveň</Link>
            <Link prefetch={false} className="grade-math-action" href={`${fractionsCourse}${gradeFiveMathQuery}`}>Všechny úrovně kurzu</Link>
            <Link prefetch={false} className="grade-math-action" href={`${materialBase}/zlomky-zaklad`}>Výklad: Co je zlomek</Link>
          </div>

          <div className="grade-math-practice">
            <p>Zkus: Kolik je 3/8 + 2/8?</p>
            <details>
              <summary>Zobrazit řešení</summary>
              <p>5/8. Sečti 3 + 2 a jmenovatel 8 nech stejný.</p>
            </details>
          </div>
        </section>
        <div className="grade-math-tiles">
          {topics.map((topic) => (
            <section id={topic.id} key={topic.id} className="grade-math-panel grade-math-topic" aria-labelledby={`${topic.id}-nadpis`}>
              <h3 id={`${topic.id}-nadpis`} className="type-h3">{topic.title}</h3>
              <p>{topic.intro}</p>
              <div className="grade-math-example">
                <p>{topic.question}</p>
                <p><strong>{topic.answer}</strong></p>
                <p>{topic.steps}</p>
              </div>
              <div className="grade-math-practice">
                <p>{topic.exercise}</p>
                <details>
                  <summary>Zobrazit řešení</summary>
                  <p>{topic.solution}</p>
                </details>
              </div>
              <div className="grade-math-actions">
                <Link prefetch={false} className="grade-math-action grade-math-action-main" href={`${courseBase}/${topic.course}`}>{topic.courseLabel}</Link>
                <Link prefetch={false} className="grade-math-action" href={`${materialBase}/${topic.lesson}`}>{topic.lessonLabel}</Link>
              </div>
            </section>
          ))}
        </div>
      </section>

      <aside className="grade-math-panel grade-math-intro" aria-labelledby="dalsi-matematika">
        <h2 id="dalsi-matematika" className="type-h2">Chceš procvičit další téma?</h2>
        <p>V přehledu máš další témata pro 5. třídu včetně slovních úloh a geometrie.</p>
        <div className="grade-math-actions">
          <Link prefetch={false} className="grade-math-action grade-math-action-main" href={catalogHref("cs")}>Všechny kurzy matematiky pro 5. třídu</Link>
        </div>
      </aside>
    </article>
  );
}
