import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary } from "@/i18n/dictionaries";
import { isLocale, type Locale } from "@/i18n/config";
import { QuizTemplatesShowcase } from "@/components/QuizTemplatesShowcase";
import { PageBackdrop } from "@/components/PageBackdrop";
import { tr8 } from "@/i18n/config";
import "./catalogue-link.css";

const ALL_COURSE_SECTIONS = tr8(
  "Všechny sekce kurzů",
  "All course sections",
  "Alle Kursbereiche",
  "Все разделы курсов",
  "Усі розділи курсів",
  "すべてのコース分野",
  "Todas las secciones de cursos",
  "Toutes les sections de cours",
);

export default async function SablonyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale as Locale);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16">
      <PageBackdrop variant="blueprint" />
      <Link href={`/${locale}/kurzy`} className="qt-catalog-link">
        <span aria-hidden="true">←</span>
        <span>{ALL_COURSE_SECTIONS[locale]}</span>
      </Link>
      <h1 className="mb-1 text-3xl font-bold" style={{ fontFamily: "var(--font-heading)" }}>
        {dict.templates.title}
      </h1>
      <p className="mb-10 max-w-2xl text-[var(--muted)]">{dict.templates.subtitle}</p>
      <QuizTemplatesShowcase dict={dict} />
    </div>
  );
}
