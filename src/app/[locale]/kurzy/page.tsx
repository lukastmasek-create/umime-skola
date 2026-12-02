import Link from "next/link";
import { notFound } from "next/navigation";
import { CATEGORIES } from "@/lib/taxonomy";
import { getDictionary } from "@/i18n/dictionaries";
import { isLocale, type Locale } from "@/i18n/config";
import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import "./kurzy-cards.css";

const ACCENTS = ["#ffc933", "#ff8a6b", "#8fd0ff", "#7ee0b0"];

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
      <div className="kc-wrap mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16">
      <header className="kc-head">
        <h1 className="mb-2 text-3xl font-bold" style={{ fontFamily: "var(--font-heading)" }}>
          {dict.kurzyPage.title}
        </h1>
        <p className="mb-4">{dict.kurzyPage.subtitle}</p>
        <Link
          href={`/${locale}/kurzy/sablony`}
          className="kc-templates mb-8 inline-flex items-center gap-1.5 text-sm font-semibold"
        >
          {dict.templates.title} →
        </Link>
      </header>
      <div className="kc-stairs">
        {CATEGORIES.map((cat, i) => (
          <div key={cat.slug} className="kc-slot" style={{ "--kc": ACCENTS[i % ACCENTS.length] } as CSSProperties}>
            <Link href={`/${locale}/kurzy/${cat.slug}`} className="kc-card">
              <span className="kc-art">
                <span className="kc-glow" aria-hidden />
                <span className="kc-pad" aria-hidden />
                <span className="kc-step" aria-hidden>{i + 1}</span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="kc-icon" src={`/home/kurzy/${cat.slug}.webp`} width={512} height={512} alt="" aria-hidden loading="lazy" decoding="async" />
              </span>
              <div className="kc-body">
                <h2 className="kc-title">{dict.categories[cat.slug].label}</h2>
                <p className="kc-text">{dict.categories[cat.slug].description}</p>
                <span className="kc-go" aria-hidden>→</span>
              </div>
            </Link>
          </div>
        ))}
      </div>
      </div>
    </div>
  );
}
