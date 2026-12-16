import { tr8, type Locale } from "@/i18n/config";

const title = tr8(
  "Test se nepodařilo načíst",
  "The test couldn’t load",
  "Der Test konnte nicht geladen werden",
  "Не удалось загрузить тест",
  "Не вдалося завантажити тест",
  "テストを読み込めませんでした",
  "No se pudo cargar el test",
  "Impossible de charger le test",
);
const help = tr8(
  "Zkus načíst stejnou obtížnost znovu, nebo se vrať do nabídky kurzů.",
  "Try loading the same difficulty again, or go back to the course catalog.",
  "Versuche, dieselbe Schwierigkeitsstufe erneut zu laden, oder kehre zur Kursübersicht zurück.",
  "Попробуй снова загрузить тест той же сложности или вернись к списку курсов.",
  "Спробуй ще раз завантажити тест тієї самої складності або повернися до списку курсів.",
  "同じ難易度でもう一度読み込むか、コース一覧に戻れます。",
  "Vuelve a cargar el mismo nivel o regresa al catálogo de cursos.",
  "Réessaie de charger le même niveau ou retourne au catalogue des cours.",
);
const retry = tr8(
  "Zkusit znovu",
  "Try again",
  "Erneut versuchen",
  "Попробовать снова",
  "Спробувати ще раз",
  "もう一度試す",
  "Intentar de nuevo",
  "Réessayer",
);
const catalog = tr8(
  "Zpět do nabídky kurzů",
  "Back to the course catalog",
  "Zurück zur Kursübersicht",
  "К списку курсов",
  "До списку курсів",
  "コース一覧に戻る",
  "Volver al catálogo de cursos",
  "Retour au catalogue des cours",
);

export function TestLoadRecovery({
  locale,
  testLabel,
  difficultyLabel,
  retryHref,
  catalogHref,
}: {
  locale: Locale;
  testLabel: string;
  difficultyLabel: string;
  retryHref: string;
  catalogHref: string;
}) {
  return (
    <section className="course-test-panel course-test-recovery" aria-labelledby="course-test-load-title">
      <div className="course-test-recovery-heading">
        <span className="course-test-recovery-mark" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M5 2h10v2h2v2h2v16H5V2zm2 2v16h10V8h-4V4H7zm4 5h2v5h-2zm0 7h2v2h-2z" />
          </svg>
        </span>
        <div>
          <p className="course-test-recovery-context">
            <span>{testLabel}</span>
            <span>{difficultyLabel}</span>
          </p>
          <h1 id="course-test-load-title" className="type-h1">{title[locale]}</h1>
        </div>
      </div>
      <p className="course-test-recovery-help">{help[locale]}</p>
      <div className="course-test-recovery-actions">
        {/* Native navigation makes a fresh server request without client JavaScript. */}
        <a href={retryHref} className="course-action" data-primary>{retry[locale]}</a>
        <a href={catalogHref} className="course-action">{catalog[locale]}</a>
      </div>
    </section>
  );
}
