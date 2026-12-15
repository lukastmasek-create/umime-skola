"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { defaultLocale, isLocale, tr8 } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getCategoryBySlug } from "@/lib/taxonomy";

const retry = tr8("Zkusit znovu", "Try again", "Erneut versuchen", "Попробовать снова", "Спробувати ще раз", "もう一度試す", "Intentarlo de nuevo", "Réessayer");

export default function CourseError() {
  const params = useParams<{ locale: string; category: string }>();
  const locale = isLocale(params.locale) ? params.locale : defaultLocale;
  const category = getCategoryBySlug(params.category);
  const dict = getDictionary(locale);
  const catalogHref = category ? `/${locale}/kurzy/${category.slug}` : `/${locale}/kurzy`;
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-16">
      <div className="card grid gap-4 p-6 sm:p-10">
        <p role="alert" className="text-[var(--muted)]">{dict.category.loadFailed}</p>
        <div className="flex flex-wrap gap-3">
          <button type="button" className="btn-bouncy btn-secondary btn-lg" onClick={() => window.location.reload()}>{retry[locale]}</button>
          <Link href={catalogHref} className="btn-bouncy btn-secondary btn-lg">{dict.course.backToCategory}</Link>
        </div>
      </div>
    </div>
  );
}
