import type { Metadata } from "next";
import Link from "next/link";
import { DotGothic16, Jersey_10, Onest, Pangolin, Pixelify_Sans } from "next/font/google";
import "../globals.css";
import "../site-chrome.css";
import "../learning-motion.css";
import "../pixel-scene.css";
import "../chrome-pixel.css";
import "../design-refresh.css";
import "../smooth-motion.css";
import "../type-refresh.css";
import "../interaction-refresh.css";
import { siteSearch } from "@/i18n/site-search";
import { HeaderShop, MobileMenu, NavTabs } from "@/components/NavTabs";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { HeaderAccount } from "@/components/HeaderAccount";
import { ReturnNudge } from "@/components/ReturnNudge";
import { SiteLogo } from "@/components/SiteLogo";
import { SketchIcon } from "@/components/SketchIcons";
import { HeaderScroll } from "@/components/HeaderScroll";
import { GlobalShortcuts } from "@/components/GlobalShortcuts";
import { CookieNotice } from "@/components/CookieNotice";
import { SiteMotion } from "@/components/SiteMotion";
import { OffscreenPause } from "@/components/OffscreenPause";
import { getDictionary } from "@/i18n/dictionaries";
import { isLocale, locales, type Locale } from "@/i18n/config";
import { notFound } from "next/navigation";
import { getNavigationGroups } from "@/lib/navigation";
import { THEME_INIT_SCRIPT } from "@/lib/theme-init-script";
import { ParentalGuard } from "@/components/ParentalGuard";
import { getContactText } from "@/i18n/contact";
import { getHomeText } from "@/i18n/home";
import { PixelGround, PixelSeam, PixelSky } from "@/components/HomePixelScene";
import { FooterScene } from "@/components/FooterScene";
import { CONTACT_EMAIL, INSTAGRAM_HANDLE, INSTAGRAM_URL, getFooterLinks } from "@/i18n/legal";
import { SITE_URL } from "@/lib/seo";
import { tr8 } from "@/i18n/config";

const SKIP_LINK = tr8("Přeskočit na obsah", "Skip to content", "Zum Inhalt springen", "Перейти к содержимому", "Перейти до вмісту", "本文へスキップ", "Saltar al contenido", "Aller au contenu");
const SITE_INFO_LINKS = tr8("Informace o webu", "Site information", "Informationen zur Website", "Информация о сайте", "Інформація про сайт", "サイト情報", "Información del sitio", "Informations sur le site");

const OPENS_IN_NEW_TAB = tr8("otevře se na nové kartě", "opens in a new tab", "öffnet sich in einem neuen Tab", "откроется в новой вкладке", "відкриється в новій вкладці", "新しいタブで開きます", "se abre en una pestaña nueva", "s’ouvre dans un nouvel onglet");
const BACK_TO_TOP = tr8("Zpět nahoru", "Back to top", "Nach oben", "Наверх", "Нагору", "ページ上部へ", "Volver arriba", "Retour en haut");

const CONTACT_EMAIL_BREAK = CONTACT_EMAIL.lastIndexOf("@") + 1;

// Font loading. Every face swaps in over a metric-matched local fallback (adjustFontFallback,
// on by default) so the late swap does not shift layout. Only Pixelify Sans and Onest are
// preloaded: they carry the header, headings and body on every route. globals.css chains the
// variables so missing glyphs fall through to a face that has them:
// Jersey 10 (Latin only) -> Pixelify Sans (Latin + Cyrillic) -> DotGothic16 (Japanese) -> Onest.
const heading = Pixelify_Sans({
  subsets: ["latin", "latin-ext", "cyrillic"],
  weight: "variable",
  display: "swap",
  variable: "--font-display",
});

const hero = Pangolin({
  subsets: ["latin", "latin-ext", "cyrillic"],
  weight: "400",
  display: "swap",
  preload: false,
  variable: "--font-handwritten",
});

const arcade = Jersey_10({
  subsets: ["latin", "latin-ext"],
  weight: "400",
  display: "swap",
  preload: false,
  variable: "--font-arcade",
});

// Pixel display face for Japanese headings: Pixelify Sans and Jersey 10 have no kana or kanji.
// Not preloaded; the browser fetches only the unicode-range slices a Japanese page uses.
const pixelJapanese = DotGothic16({
  weight: "400",
  display: "swap",
  preload: false,
  variable: "--font-pixel-jp",
});

const body = Onest({
  subsets: ["latin", "latin-ext", "cyrillic"],
  display: "swap",
  variable: "--font-body",
});

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

const SITE_NAME = "Učíme se hrou";
const SITE_DESCRIPTION = "Online příprava na základku, střední, přijímačky i maturitu";

// Ikony a favicon jsou souborové konvence v src/app (icon.svg, apple-icon.png, favicon.ico,
// manifest.ts), náhled odkazu v této složce (opengraph-image.png, twitter-image.png).
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_NAME, template: `%s · ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  openGraph: { title: SITE_NAME, description: SITE_DESCRIPTION, siteName: SITE_NAME, type: "website" },
};

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const groups = getNavigationGroups(locale, dict);
  const home = getHomeText(locale);
  const menuText = { menu: home.menu, closeMenu: home.closeMenu, languages: home.languages };

  const navLink =
    "rounded-lg px-2 py-1.5 text-xs font-semibold text-[var(--muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--foreground)] sm:px-3 sm:py-2 sm:text-sm";

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`h-full antialiased ${body.variable} ${heading.variable} ${hero.variable} ${arcade.variable} ${pixelJapanese.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body
        id="page-top"
        tabIndex={-1}
        className="min-h-full flex flex-col text-[var(--foreground)]"
        style={{ fontFamily: "var(--font-copy)" }}
      >
        <a href="#obsah" className="skip-link">
          {SKIP_LINK[locale as Locale]}
        </a>
        <header className="site-header chrome-px sticky top-0 z-40">
          <PixelSky seed={61} clouds={false} className="chrome-sky" />
          <HeaderScroll />
          <div className="site-header-in">
            <Link href={`/${locale}`} className="site-logo">
              <SiteLogo />
            </Link>
            <div className="header-navigation">
              <NavTabs groups={groups} />
              <HeaderShop locale={locale as Locale} label={dict.nav.shop} />
              <MobileMenu locale={locale} groups={groups} t={menuText} />
            </div>
            <div className="header-actions">
              <Link href={`/${locale}/hledat`} aria-label={siteSearch.submit[locale]} title={siteSearch.title[locale]} className="chrome-header-action site-search-link">
                <svg className="shrink-0" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden>
                  <circle cx="10" cy="10" r="6.5" /><path d="m15 15 5 5" />
                </svg>
              </Link>
              <LanguageSwitcher current={locale as Locale} />
              <HeaderAccount
                locale={locale as Locale}
                loginLabel={dict.nav.login}
                registerLabel={dict.nav.register}
                linkClass={navLink}
              />
            </div>
          </div>
        </header>
        <ParentalGuard locale={locale as Locale} />
        <SiteMotion />
        <OffscreenPause />
        <GlobalShortcuts locale={locale} groups={groups} t={menuText} />
        <main id="obsah" tabIndex={-1} className="world flex-1 outline-none">
          <ReturnNudge locale={locale as Locale}>{children}</ReturnNudge>
        </main>
        <footer className="site-footer chrome-px relative">
          <PixelSeam seed={47} className="sf-seam" />
          <PixelSky seed={47} moon="moon" className="chrome-sky" />
          <div className="sf-wrap mx-auto max-w-6xl px-4 sm:px-6">
            <div className="sf-panel">
              <div className="sf-brand">
                <Link href={`/${locale}`} aria-label="Učíme se hrou" className="sf-logo"><SiteLogo /></Link>
                <Link href={`/${locale}/pro`} className="sf-shop">{dict.nav.shop} <span aria-hidden>↗</span></Link>
              </div>
              <nav className="sf-links" aria-label={SITE_INFO_LINKS[locale]}>
                <Link href={`/${locale}/o-nas`} className="footer-link">
                  <SketchIcon kind="info" size={16} className="sketch-chip-ico" />
                  {home.about.title}
                </Link>
                <Link href={`/${locale}/kontakt`} className="footer-link">
                  <SketchIcon kind="mail" size={16} className="sketch-chip-ico" />
                  {getContactText(locale as Locale).nav}
                </Link>
                <Link href={`/${locale}/ochrana-soukromi`} className="footer-link">
                  <SketchIcon kind="shield" size={16} className="sketch-chip-ico" />
                  {getFooterLinks(locale as Locale).privacy}
                </Link>
                <Link href={`/${locale}/podminky`} className="footer-link">
                  <SketchIcon kind="scroll" size={16} className="sketch-chip-ico" />
                  {getFooterLinks(locale as Locale).terms}
                </Link>
                <Link href={`/${locale}/zasady-cookies`} className="footer-link">
                  <SketchIcon kind="info" size={16} className="sketch-chip-ico" />
                  {getFooterLinks(locale as Locale).cookies}
                </Link>
                <CookieNotice locale={locale as Locale} />
              </nav>
              <div className="sf-contact">
                <a href={`mailto:${CONTACT_EMAIL}`} className="footer-link">
                  <SketchIcon kind="mail" size={16} className="sketch-chip-ico" />
                  <span>{CONTACT_EMAIL.slice(0, CONTACT_EMAIL_BREAK)}<wbr />{CONTACT_EMAIL.slice(CONTACT_EMAIL_BREAK)}</span>
                </a>
                <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="footer-link">
                  <SketchIcon kind="camera" size={16} className="sketch-chip-ico" />
                  <span>
                    Instagram @{INSTAGRAM_HANDLE} <span aria-hidden="true">↗</span>
                    <span className="sr-only"> ({OPENS_IN_NEW_TAB[locale]})</span>
                  </span>
                </a>
                <a href="#page-top" className="footer-link">
                  <span className="sketch-chip-ico" aria-hidden>↑</span>
                  {BACK_TO_TOP[locale]}
                </a>
              </div>
            </div>
          </div>
          <FooterScene />
          <PixelGround kind="forest" seed={77} className="sf-ground" bare />
          <p className="sf-copy">
            &copy; {new Date().getFullYear()} {dict.footer.rights}
          </p>
        </footer>
      </body>
    </html>
  );
}
