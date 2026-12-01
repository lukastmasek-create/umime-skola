import { SUBJECTS } from "@/lib/taxonomy";
import { HomeCoinHud } from "@/components/HomeTrans";
import Link from "next/link";
import { getLiveText } from "@/i18n/live";
import { HomeProgress } from "@/components/HomeProgress";
import { DailyQuizTeaser } from "@/components/DailyQuizTeaser";
import "./home-pixel.css";
import "./home-motion.css";
import "@/components/home-trans-cinematic.css";
import "@/components/home-forest-world.css";
import { LazyHomeLobby } from "@/components/HomeLazy";
import { HomeForestBackdrop } from "@/components/HomeForestBackdrop";
import { HeroTitle } from "@/components/HeroTitle";
import { HangIcon } from "@/components/HangDecor";
import { getHomeLobbyText } from "@/i18n/home-lobby";
import { HeroShowcase } from "@/components/HeroShowcase";
import { HomeFx } from "@/components/HomeFx";
import { HomeScene } from "@/components/HomeScene";
import { HomeMarquee } from "@/components/HomeMarquee";
import { getHomeHeroText } from "@/i18n/home-hero";
import { getHomeText } from "@/i18n/home";
import { getHomeAudienceText } from "@/i18n/home-teachers";
import { getSubjectText } from "@/i18n/subjects";
import { getDictionary } from "@/i18n/dictionaries";
import { isLocale, type Locale } from "@/i18n/config";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { SITE_NAME, SITE_URL, pageMetadata } from "@/lib/seo";
import { CONTACT_EMAIL, INSTAGRAM_URL } from "@/i18n/legal";
import { getHomeExtraText } from "@/i18n/home-extra";
import { getHomeTransText } from "@/i18n/home-trans";

const TILE_COLORS = ["#ffc933", "#ff8a6b", "#8fd0ff", "#7ee0b0"];

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const home = getDictionary(locale).home;
  // Titulek říká, co web je, ne jen jeho název.
  return pageMetadata(locale, "", `${SITE_NAME} · ${home.titleLine1} ${home.titleLine2}`, home.subtitle, { absoluteTitle: true });
}

export default async function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale as Locale);
  const badge = dict.home.badge.replace(/^[^\p{L}\p{N}]+/u, "");
  const h = getHomeText(locale as Locale);
  const a = getHomeAudienceText(locale as Locale);
  const subjectText = getSubjectText(locale as Locale);
  const x = getHomeExtraText(locale as Locale);
  const badgeIcons = ["star", "check", "bulb", "flag"] as const;
  const tt = getHomeTransText(locale as Locale);

  // Strukturovaná data (schema.org): vyhledávače i AI modely z nich poznají, co web je a pro koho.
  // Znak „<“ se escapuje, aby JSON nemohl předčasně ukončit <script>.
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: SITE_URL,
        logo: `${SITE_URL}/brand/icon-512.png`,
        sameAs: [INSTAGRAM_URL],
        email: CONTACT_EMAIL,
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: SITE_NAME,
        url: SITE_URL,
        inLanguage: locale,
        description: dict.home.subtitle,
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
      {
        "@type": "WebApplication",
        name: SITE_NAME,
        url: `${SITE_URL}/${locale}`,
        applicationCategory: "EducationalApplication",
        operatingSystem: "Any",
        inLanguage: locale,
        description: dict.home.subtitle,
        educationalLevel: ["primary education", "secondary education"],
        audience: [
          { "@type": "EducationalAudience", educationalRole: "student" },
          { "@type": "EducationalAudience", educationalRole: "parent" },
          { "@type": "EducationalAudience", educationalRole: "teacher" },
        ],
      },
    ],
  };

  return (
    <div className="space-page home-px">
      <HomeForestBackdrop />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <HomeFx />
      <HomeCoinHud t={tt} />
      {/* 1) Vesmír: hrdina a postup */}
      <section className="gradient-hero relative isolate overflow-hidden">
          <HomeScene />
          <div className="relative mx-auto flex max-w-6xl flex-col items-center px-4 pb-10 pt-12 sm:px-6 sm:pt-16 lg:pb-16 lg:pt-20">
            <div className="flex max-w-3xl flex-col items-center gap-6 text-center lg:max-w-2xl">
              <span style={{ ["--d" as string]: "0.05s" }} className="hero-in rounded-md border-2 border-[var(--edge)] bg-[var(--surface)]/80 px-2.5 py-1 text-xs font-bold uppercase tracking-widest shadow-[0_0_18px_rgba(124,108,255,0.45)]">
                {badge}
              </span>
              <h1
                className="hero-in neon-h1 text-4xl leading-[1.3] sm:text-5xl lg:text-[3.25rem]"
                style={{ ["--d" as string]: "0.18s" }}
              >
                <HeroTitle line1={dict.home.titleLine1} line2={dict.home.titleLine2} />
              </h1>
              <p className="hero-in max-w-xl text-lg leading-relaxed text-[var(--muted)]" style={{ ["--d" as string]: "0.32s" }}>{dict.home.subtitle}</p>
              <div className="hero-in flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:gap-4" style={{ ["--d" as string]: "0.46s" }}>
                <Link
                  href={`/${locale}/kurzy/zakladni`}
                  className="btn-bouncy btn-cta btn-primary btn-lg btn-dot"
                >
                  {a.playCta}
                </Link>
                <Link href={`/${locale}/hrat-spolecne`} className="btn-bouncy btn-secondary btn-lg refresh-hero-join">
                  {getLiveText(locale).join.title}
                </Link>
              </div>
              <p className="hero-in text-sm text-[var(--muted)]" style={{ ["--d" as string]: "0.58s" }}>
                {a.teacherHint}{" "}
                <Link href={`/${locale}/registrace`} className="font-bold text-[var(--accent-green)] hover:underline">
                  {a.accountLink} →
                </Link>
              </p>
            </div>
            <div className="hero-in-right w-full">
              <HeroShowcase
                locale={locale}
                t={getHomeHeroText(locale as Locale)}
                subjects={SUBJECTS.map((sj) => ({ slug: sj.slug, color: sj.color, label: subjectText.labels[sj.value] }))}
              />
            </div>
          </div>
      </section>

      <div id="hrat" className="zone hp-z1 home-anchor">
        <section className="reveal relative mx-auto max-w-6xl px-4 pb-8 pt-6 sm:px-6">
          <ul className="home-badges">
            {x.badges.map((b, i) => (
              <li key={b} className="home-badge" style={{ ["--ac" as string]: TILE_COLORS[i % TILE_COLORS.length] }}>
                <span className="home-badge-ic" aria-hidden><HangIcon kind={badgeIcons[i]} size={16} /></span>
                {b}
              </li>
            ))}
          </ul>
          <HomeProgress locale={locale} registerLabel={dict.home.createAccount} />
          <div className="mt-4">
            <DailyQuizTeaser locale={locale} />
          </div>
        </section>

        {/* 1b) Lobby: co dnes zahrajeme */}
        <HomeMarquee
          locale={locale}
          label={h.subjectsTitle}
          items={SUBJECTS.map((sj) => ({ slug: sj.slug, color: sj.color, label: subjectText.labels[sj.value] }))}
        />
        <LazyHomeLobby locale={locale} t={getHomeLobbyText(locale)} />
      </div>
    </div>
  );
}
