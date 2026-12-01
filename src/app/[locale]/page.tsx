import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getDictionary } from "@/i18n/dictionaries";
import { isLocale, type Locale } from "@/i18n/config";
import { SITE_NAME, SITE_URL, pageMetadata } from "@/lib/seo";
import { CONTACT_EMAIL, INSTAGRAM_URL } from "@/i18n/legal";
import "@/components/home-world/base.css";
import { HomeWorldHero } from "@/components/home-world/HomeWorldHero";
import { HomeWorldDashboard } from "@/components/home-world/HomeWorldDashboard";
import { HomeWorldSubjects } from "@/components/home-world/HomeWorldSubjects";
import { HomeWorldBanner } from "@/components/home-world/HomeWorldBanner";
import { HomeWorldStats } from "@/components/home-world/HomeWorldStats";
import "@/components/home-world/reference.css";
import { HomeWorldPaths } from "@/components/home-world/HomeWorldPaths";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const home = getDictionary(locale).home;
  // Titulek říká, co web je, ne jen jeho název.
  return pageMetadata(locale, "", `${SITE_NAME} · ${home.titleLine1} ${home.titleLine2}`, home.subtitle, { absoluteTitle: true });
}

// Úvodní stránka „svět“: ilustrovaný hero, osobní přehled, předměty, banner světů a statistiky.
// Dřívější sekce Pro učitele, O nás a FAQ jsou na /o-nas.
export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  const dict = getDictionary(locale);

  // Strukturovaná data (schema.org). Znak „<“ se escapuje, aby JSON nemohl ukončit <script>.
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: SITE_NAME, url: SITE_URL, logo: `${SITE_URL}/brand/icon-512.png`, sameAs: [INSTAGRAM_URL], email: CONTACT_EMAIL },
      { "@type": "WebSite", "@id": `${SITE_URL}/#website`, name: SITE_NAME, url: SITE_URL, inLanguage: locale, description: dict.home.subtitle, publisher: { "@id": `${SITE_URL}/#organization` } },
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
    <div className="uh-home reference-home">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div className="reference-columns">
        <div className="reference-column reference-start">
          <HomeWorldHero locale={locale} />
          <HomeWorldPaths locale={locale} />
        </div>
        <div className="reference-column reference-play">
          <HomeWorldSubjects locale={locale} />
          <HomeWorldBanner locale={locale} />
        </div>
        <div className="reference-column reference-progress">
          <HomeWorldDashboard locale={locale} />
          <HomeWorldStats locale={locale} />
        </div>
      </div>
    </div>
  );
}
