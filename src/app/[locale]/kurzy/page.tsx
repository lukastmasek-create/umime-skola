import Link from "next/link";
import { notFound } from "next/navigation";
import { CATEGORIES } from "@/lib/taxonomy";
import { getDictionary } from "@/i18n/dictionaries";
import { isLocale, type Locale } from "@/i18n/config";
import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { CZECH_GRADE_FIVE_MATH_PATH } from "@/lib/math-grade-hub";
import { KurzyHero } from "@/components/KurzyHero";
import { ReturnNudgeSlot } from "@/components/ReturnNudge";
import { getKurzyHeroText } from "@/i18n/kurzy-hero";
import "./kurzy-cards.css";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale).kurzyPage;
  return pageMetadata(locale, "/kurzy", t.title, t.subtitle);
}

export default async function KurzyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale as Locale);
  const hero = getKurzyHeroText(locale as Locale);

  return (
    <div className="kc-page">
      {/* Dekorativní pozadí: sticky vrstva o výšce okna, takže se nezvětšuje s délkou stránky. */}
      <div className="kc-bg" aria-hidden>
        <picture>
          <source media="(max-width: 760px)" srcSet="/home/kurzy/bg-v1-mobile.webp" width={1024} height={1536} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/home/kurzy/bg-v1.webp" width={1536} height={1024} alt="" decoding="async" fetchPriority="low" />
        </picture>
      </div>
      <ReturnNudgeSlot />
      <div className="kc-wrap mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16">
      <KurzyHero
        eyebrow={hero.eyebrow}
        title={dict.kurzyPage.title}
        subtitle={dict.kurzyPage.subtitle}
        target={hero.target}
        labels={CATEGORIES.map((c) => dict.categories[c.slug].label)}
        accents={CATEGORIES.map((category) => category.accent)}
        templatesHref={`/${locale}/kurzy/sablony`}
        templatesText={dict.templates.title}
      />
      {locale === "cs" && (
        <Link
          href={CZECH_GRADE_FIVE_MATH_PATH}
          prefetch={false}
          className="kc-study-link"
          aria-labelledby="kc-grade-five-title"
          aria-describedby="kc-grade-five-hint"
        >
          <span className="kc-study-badge" aria-hidden="true">5.</span>
          <div className="kc-study-copy">
            <h2 id="kc-grade-five-title">Matematika pro 5. třídu</h2>
            <p id="kc-grade-five-hint">Začni řešeným příkladem na zlomky a hned si je procvič.</p>
          </div>
          <span className="kc-study-arrow" aria-hidden="true">→</span>
        </Link>
      )}
      <ul className="kc-stairs" role="list">
        {CATEGORIES.map((cat, i) => (
          <li key={cat.slug} className="kc-slot" data-i={i} style={{ "--kc": cat.accent } as CSSProperties}>
            <Link
              href={`/${locale}/kurzy/${cat.slug}`}
              className="kc-card"
              data-motion-card
              aria-labelledby={`kc-title-${cat.slug}`}
              aria-describedby={`kc-description-${cat.slug}`}
            >
              <div className="kc-in">
              <span className="kc-art">
                <span className="kc-glow" aria-hidden />
                <span className="kc-pad" aria-hidden />
                <span className="motion-card-corners" aria-hidden="true" />
                <span className="kc-step" aria-hidden>{i + 1}</span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="kc-icon" src={`/home/kurzy/${cat.slug}.webp`} width={512} height={512} alt="" aria-hidden loading="lazy" decoding="async" />
              </span>
              <div className="kc-body">
                <h2 id={`kc-title-${cat.slug}`} className="kc-title">{dict.categories[cat.slug].label}</h2>
                <p id={`kc-description-${cat.slug}`} className="kc-text">{dict.categories[cat.slug].description}</p>
                <span className="kc-go" aria-hidden>→</span>
              </div>
              </div>
            </Link>
          </li>
        ))}
      </ul>
      </div>
    </div>
  );
}
