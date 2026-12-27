import Link from "next/link";
import { notFound } from "next/navigation";
import { FEATURE_KEYS, getAudiencePagesText, type FeatureKey } from "@/i18n/audience";
import { isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getLiveText } from "@/i18n/live";
import { staticPageMetadata } from "@/lib/seo";
import StudentFeatureCard from "@/components/StudentFeatureCard";
import { PageBackdrop } from "@/components/PageBackdrop";
import { ReturnNudgeSlot } from "@/components/ReturnNudge";

import "../audience-links.css";

export const generateMetadata = staticPageMetadata("/zaci");

// Kam každá karta vede (cesta bez jazyka).
const FEATURE_PATH: Record<FeatureKey, string> = {
  courses: "/kurzy/zakladni",
  daily: "/denni-kviz",
  idle: "/stale-hry",
  escape: "/unikovky",
  together: "/hrat-spolecne",
  review: "/mapa",
  materials: "/materialy",
  profile: "/profil",
  boards: "/zebricky",
  shop: "/obchod",
  town: "/mestecko",
  team: "/tymy",
};

// Barevná plocha nahoře na kartě. Různé výšky dávají masonry rytmus (jako na obrázku).
const COVER: Record<FeatureKey, { color: string; height: number }> = {
  courses: { color: "var(--cat-1)", height: 150 },
  daily: { color: "var(--cat-4)", height: 128 },
  idle: { color: "var(--cat-3)", height: 176 },
  escape: { color: "var(--cat-5)", height: 124 },
  together: { color: "var(--cat-2)", height: 138 },
  review: { color: "var(--cat-1)", height: 164 },
  materials: { color: "var(--cat-3)", height: 134 },
  profile: { color: "var(--cat-5)", height: 142 },
  boards: { color: "var(--cat-4)", height: 134 },
  shop: { color: "var(--cat-2)", height: 170 },
  town: { color: "var(--cat-3)", height: 128 },
  team: { color: "var(--cat-1)", height: 156 },
};

const BENTO = ["#ffd24d", "#ff8a6b", "#7cc4ff", "#6ee7b7", "#c4b5fd"];

export default async function StudentsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getAudiencePagesText(locale as Locale).students;
  const heading = { fontFamily: "var(--font-heading)" };
  const schoolLabel = getDictionary(locale).categories.zakladni.label;
  const joinLabel = getLiveText(locale).join.title;

  return (
    <div className="audience-page pbd-host relative isolate overflow-hidden">
      <PageBackdrop variant="meadow-dawn" tone="dark" />
      <ReturnNudgeSlot />
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16">
        <header className="audience-note mb-8 max-w-2xl">
          <h1 className="mb-3 text-3xl font-bold sm:text-5xl" style={heading}>
            {t.title}
          </h1>
          <p className="text-lg leading-relaxed text-[var(--muted)]">{t.subtitle}</p>
          <div className="student-start-actions">
            <Link href={`/${locale}/kurzy/zakladni`} className="btn-bouncy btn-cta btn-primary btn-lg">
              {schoolLabel}
            </Link>
            <Link href={`/${locale}/hrat-spolecne`} className="btn-bouncy btn-secondary btn-lg">
              {joinLabel}
            </Link>
          </div>
          {locale === "cs" && (
            <div className="mt-5 space-y-3">
              <nav className="flex flex-wrap gap-2" aria-label="Vyber třídu">
                {Array.from({ length: 9 }, (_, i) => (
                  <Link key={i} prefetch={false} className="course-action" href={`/cs/kurzy/zakladni?trida=${i + 1}`}>{i + 1}. třída</Link>
                ))}
              </nav>
              <p><strong>Dnešní cíl pro 5. třídu</strong> — Projdi si příklad, vyber hru a zkus první test. <Link className="underline" href="/cs/kurzy/zakladni/matematika/5-trida#zlomky">Začít se zlomky</Link></p>
              <p>Je ti méně než 15 let? Potřebuješ souhlas rodiče nebo zákonného zástupce. <Link className="underline" href="/cs/ochrana-soukromi">Ochrana soukromí</Link></p>
            </div>
          )}
        </header>

        <h2 className="mb-6 text-xl font-bold sm:text-2xl" style={heading}>
          {t.cardsTitle}
        </h2>

        <noscript>
          <style>{".gc-item{opacity:1!important;transform:none!important}.gc-item .sv-pop{transform:none!important}"}</style>
        </noscript>

        {/* Masonry: karty se skládají do sloupců a mají různé výšky */}
        <ul className="mb-8 columns-1 gap-6 md:columns-2 lg:columns-3">
          {FEATURE_KEYS.filter((key) => key !== "town").map((key, idx) => {
            const feature = t.features[key];
            const cover = COVER[key];
            return (
              <StudentFeatureCard
                key={key}
                href={`/${locale}${FEATURE_PATH[key]}`}
                title={feature.title}
                text={feature.text}
                accent={BENTO[idx % BENTO.length]}
                coverHeight={cover.height}
                art={key}
                index={idx}
              />
            );
          })}
        </ul>

        <div className="audience-note flex flex-col items-start gap-3">
          <Link href={`/${locale}/kurzy/zakladni`} className="btn-bouncy btn-cta btn-primary btn-lg">
            {t.cta}
          </Link>
          <p className="text-sm text-[var(--muted)]">{t.ctaHint}</p>
        </div>

        <div className="mt-10">
          <Link href={`/${locale}/ucitele`} className="audience-help-link">
            {t.teachersLink}
          </Link>
        </div>
      </div>
    </div>
  );
}
