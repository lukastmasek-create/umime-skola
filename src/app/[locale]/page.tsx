import Link from "next/link";
import { Rubik } from "next/font/google";
import { ChevronDown, ChevronRight, Gamepad2, Play, Users } from "lucide-react";
import { getLiveText } from "@/i18n/live";
import { DailyQuizTeaser } from "@/components/DailyQuizTeaser";
import { Icon } from "@/components/Icon";
import "./home-pixel.css";
import "./home-motion.css";
import "@/components/home-trans-cinematic.css";
import "@/components/home-forest-world.css";
import "./home-hero-entry.css";
import "./home-unified.css";
import "./home-playful-motion.css";
import "./home-depth.css";
import "./home-continue.css";
import "./home-advent.css";
import "./home-hero-depth.css";
import "./home-landscape.css";
import { HomeLobby } from "@/components/HomeLobby";
import { HomeContinue } from "@/components/HomeContinue";
import { HomeGuide } from "@/components/HomeGuide";
import { HomeRegistrationNote } from "@/components/HomeRegistrationNote";
import { AdventCalendar } from "@/components/AdventCalendar";
import { getTestText } from "@/i18n/test";
import { HomeForestBackdrop } from "@/components/HomeForestBackdrop";
import { HomeForestEdges } from "@/components/HomeForestEdges";
import { ReturnNudgeSlot } from "@/components/ReturnNudge";
import { HeroTitle } from "@/components/HeroTitle";
import { getHomeLobbyText } from "@/i18n/home-lobby";
import { getHomeAudienceText } from "@/i18n/home-teachers";
import { getDictionary } from "@/i18n/dictionaries";
import { isLocale, tr8, type Locale } from "@/i18n/config";
import { getDashboardText } from "@/i18n/dashboard";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { SITE_NAME, SITE_URL, pageMetadata } from "@/lib/seo";
import { CONTACT_EMAIL, INSTAGRAM_URL } from "@/i18n/legal";

const heroDisplay = Rubik({
  weight: "900",
  subsets: ["latin", "latin-ext", "cyrillic"],
  display: "swap",
  preload: false,
  variable: "--font-home-hero",
});

const OPEN_DASHBOARD = tr8("Otevřít přehled", "Open dashboard", "Übersicht öffnen", "Открыть обзор", "Відкрити огляд", "ダッシュボードを開く", "Abrir mi panel", "Ouvrir mon tableau de bord");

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
  const a = getHomeAudienceText(locale as Locale);
  const dashboard = getDashboardText(locale);
  const lobby = getHomeLobbyText(locale);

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
    <div className="space-page home-px home-landscape">
      <HomeForestBackdrop />
      <ReturnNudgeSlot />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <section className="gradient-hero home-panorama relative isolate" aria-labelledby="home-title">
        <div className="home-hero-motes" aria-hidden="true">
          {Array.from({ length: 8 }, (_, index) => <i key={index} />)}
        </div>
        <HomeForestEdges />
        <div className="home-hero-layout">
          <div className="home-hero-copy">
            <h1 id="home-title" className={`home-hero-title ${heroDisplay.variable}`}>
              <HeroTitle line1={dict.home.titleLine1} line2={dict.home.titleLine2} />
            </h1>
            <p className="home-hero-lead">{dict.home.subtitle}</p>
          </div>
          <div className="home-hero-actions">
            <div className="home-hero-action-depth">
              <Link href={`/${locale}/kurzy`} className="home-hero-action home-hero-action--gold">
                <Play size={22} aria-hidden="true" />
                <span>{a.playCta}</span>
              </Link>
            </div>
            <div className="home-hero-action-depth">
              <Link href={`/${locale}/hrat-spolecne`} className="home-hero-action home-hero-action--sky">
                <Users size={22} aria-hidden="true" />
                <span>{getLiveText(locale).join.title}</span>
              </Link>
            </div>
          </div>
          <nav className="home-glade-signs" aria-label={lobby.quickTitle}>
            <Link href={`/${locale}/denni-kviz`} className="home-glade-sign home-glade-sign--daily">
              <span className="home-glade-sign-mark" aria-hidden="true"><Icon name="daily" size={20} /></span>
              <span>{lobby.promoTitle}</span>
              <ChevronRight className="home-glade-sign-arrow" aria-hidden="true" size={16} />
            </Link>
            <a href="#hrat" className="home-glade-sign home-glade-sign--games">
              <span className="home-glade-sign-mark" aria-hidden="true"><Gamepad2 size={20} /></span>
              <span>{lobby.tabs.play}</span>
              <ChevronDown className="home-glade-sign-arrow" aria-hidden="true" size={16} />
            </a>
          </nav>
          <div className="home-hero-support">
            <HomeGuide locale={locale} />
            <HomeRegistrationNote locale={locale} hint={a.teacherHint} linkLabel={a.accountLink} />
          </div>
        </div>
      </section>

      <div className="zone hp-z1 home-lobby-zone">
        <div id="home-lobby-intro">
          <div className="home-dashboard-entry-depth">
            <aside className="home-dashboard-entry home-main-frame" aria-labelledby="home-dashboard-title">
              <span className="home-dashboard-entry-icon" aria-hidden="true">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 3h7v7H3zM14 3h7v11h-7zM3 14h7v7H3zM14 18h7v3h-7z" />
                </svg>
              </span>
              <div className="home-dashboard-entry-copy">
                <h2 id="home-dashboard-title">{dashboard.menuLink}</h2>
                <p>{dashboard.description}</p>
              </div>
              <Link href={`/${locale}/prehled`} className="home-dashboard-entry-link">
                <span>{OPEN_DASHBOARD[locale]}</span>
              </Link>
            </aside>
          </div>
          <HomeContinue locale={locale as Locale} difficulties={getTestText(locale as Locale).difficulties} />
          <AdventCalendar locale={locale as Locale} />
          <section className="home-daily-status relative mx-auto max-w-6xl px-4 sm:px-6">
            <DailyQuizTeaser locale={locale} />
          </section>
        </div>

        {/* 1b) Lobby: co dnes zahrajeme */}
        <HomeLobby locale={locale} t={lobby} />
      </div>
    </div>
  );
}
