"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { defaultLocale, isLocale, tr8, type Locale } from "@/i18n/config";
import { PageBackdrop } from "@/components/PageBackdrop";
import "./public-info.css";

const TEXT: Record<Locale, { title: string; body: string; home: string; courses: string }> = {
  cs: {
    title: "Tahle stránka se ztratila",
    body: "Odkaz je starý, nebo stránka neexistuje.",
    home: "Na úvodní stránku",
    courses: "Procházet kurzy",
  },
  en: {
    title: "This page got lost in space",
    body: "The link is old or the page doesn't exist.",
    home: "Back to the homepage",
    courses: "Browse courses",
  },
  de: {
    title: "Diese Seite hat sich verirrt",
    body: "Der Link ist alt oder die Seite existiert nicht.",
    home: "Zur Startseite",
    courses: "Kurse ansehen",
  },
  ru: {
    title: "Эта страница потерялась",
    body: "Ссылка устарела или страницы не существует.",
    home: "На главную",
    courses: "Смотреть курсы",
  },
  uk: {
    title: "Ця сторінка загубилася в космосі",
    body: "Посилання застаріле або сторінки не існує.",
    home: "На головну сторінку",
    courses: "Переглянути курси",
  },
  ja: {
    title: "このページは宇宙で迷子になりました",
    body: "リンクが古いか、ページが存在しません。",
    home: "トップページへ",
    courses: "コースを見る",
  },
  es: {
    title: "Esta página se perdió en el espacio",
    body: "El enlace es antiguo o la página no existe.",
    home: "Ir a la página principal",
    courses: "Ver cursos",
  },
  fr: {
    title: "Cette page s'est perdue dans l'espace",
    body: "Le lien est ancien ou la page n'existe pas.",
    home: "Retour à l'accueil",
    courses: "Parcourir les cours",
  },
};

const SCHOOL_LABEL = tr8(
  "Kurzy pro základní školu", "Primary school courses", "Kurse für die Grundschule",
  "Курсы для начальной школы", "Курси для початкової школи", "小学校向けコース",
  "Cursos de primaria", "Cours pour l’école primaire",
);
const MATERIALS_LABEL = tr8(
  "Výukové materiály", "Learning materials", "Lernmaterialien", "Учебные материалы",
  "Навчальні матеріали", "学習教材", "Materiales de aprendizaje", "Ressources pédagogiques",
);

export function NotFoundView() {
  // not-found nedostává params, jazyk proto vezmeme z první části adresy.
  const [, first = "", section, category, item] = (usePathname() ?? "").split("/");
  const locale: Locale = isLocale(first) ? first : defaultLocale;
  const t = TEXT[locale];
  const home = { path: "", label: t.home };
  const existingCourses = { path: "/kurzy", label: t.courses };
  let recovery: { path: string; label: string } | undefined;
  if (isLocale(first) && section === "kurzy" && category === "zakladni" && item) {
    recovery = { path: "/kurzy/zakladni", label: SCHOOL_LABEL[locale] };
  } else if (isLocale(first) && section === "materialy" && category) {
    recovery = { path: "/materialy", label: MATERIALS_LABEL[locale] };
  }
  const actions = recovery ? [recovery, home] : [home, existingCourses];

  return (
    <div className="info-screen missing-page site-page-content mx-auto max-w-xl text-center">
      <PageBackdrop variant="starfield" tone="dark" />
      <div className="missing-panel">
        <p
          className="text-6xl font-extrabold text-[var(--accent-yellow)] sm:text-8xl"
          style={{ fontFamily: "var(--font-heading)" }}
          aria-hidden
        >
          404
        </p>
        <h1 className="mt-4 text-2xl font-bold sm:text-3xl" style={{ fontFamily: "var(--font-heading)" }}>
          {t.title}
        </h1>
        <p className="mt-3 text-[var(--muted)]">{t.body}</p>
        <div className="mt-8 grid gap-4">
          {actions.map(({ path, label }, i) => (
            <Link
              key={path}
              href={`/${locale}${path}`}
              className={`btn-bouncy inline-flex min-h-11 items-center justify-center px-5 py-2.5 font-bold ${i === 0 ? "bg-[var(--brand-fill)] text-white" : "bg-[var(--surface)]"}`}
            >
              {label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
