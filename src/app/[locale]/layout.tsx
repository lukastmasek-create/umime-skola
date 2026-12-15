import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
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
import { PageGuide } from "@/components/HomeGuide";
import { HeaderScroll } from "@/components/HeaderScroll";
import { GlobalShortcuts } from "@/components/GlobalShortcuts";
import { CookieNotice } from "@/components/CookieNotice";
import { SiteMotion } from "@/components/SiteMotion";
import { OffscreenPause } from "@/components/OffscreenPause";
import { getDictionary } from "@/i18n/dictionaries";
import { isLocale, locales, type Locale } from "@/i18n/config";
import { notFound } from "next/navigation";
import { getNavigationGroups, getShortcutGroups } from "@/lib/navigation";
import { THEME_INIT_SCRIPT } from "@/lib/theme-init-script";
import { ParentalGuard } from "@/components/ParentalGuard";
import { getContactText } from "@/i18n/contact";
import { getMaterialsText } from "@/i18n/materials";
import { getHomeText } from "@/i18n/home";
import { getProText } from "@/i18n/pro";
import { PixelSky } from "@/components/HomePixelScene";
import { FooterScene } from "@/components/FooterScene";
import { SketchIcon } from "@/components/SketchIcons";
import { CONTACT_EMAIL, INSTAGRAM_HANDLE, INSTAGRAM_URL, getFooterLinks } from "@/i18n/legal";
import { SITE_URL } from "@/lib/seo";
import { tr8 } from "@/i18n/config";

const SKIP_LINK = tr8("Přeskočit na obsah", "Skip to content", "Zum Inhalt springen", "Перейти к содержимому", "Перейти до вмісту", "本文へスキップ", "Saltar al contenido", "Aller au contenu");
const SITE_INFO_LINKS = tr8("Informace o webu", "Site information", "Informationen zur Website", "Информация о сайте", "Інформація про сайт", "サイト情報", "Información del sitio", "Informations sur le site");

const OPENS_IN_NEW_TAB = tr8("otevře se na nové kartě", "opens in a new tab", "öffnet sich in einem neuen Tab", "откроется в новой вкладке", "відкриється в новій вкладці", "新しいタブで開きます", "se abre en una pestaña nueva", "s’ouvre dans un nouvel onglet");
const BACK_TO_TOP = tr8("Zpět nahoru", "Back to top", "Nach oben", "Наверх", "Нагору", "ページ上部へ", "Volver arriba", "Retour en haut");

const PARTNERS_LABEL = tr8("Partneři", "Partners", "Partner", "Партнёры", "Партнери", "パートナー", "Socios", "Partenaires");
// Official wordmarks from each partner's homepage, served locally with the footer.
const PARTNERS = [
  { name: "INFIS", href: "https://infis.cz/", logo: "/brand/partners/infis.png", width: 367, height: 100, theme: "infis" },
  { name: "SIT Port", href: "https://sitport.cz/", logo: "/brand/partners/sit-port.svg", width: 148, height: 48, theme: "sitport" },
] as const;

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
  const footer = getFooterLinks(locale);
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
              <HeaderShop locale={locale} label={getProText(locale).nav} />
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
        <GlobalShortcuts locale={locale} groups={getShortcutGroups(locale, groups)} t={menuText} />
        <main id="obsah" tabIndex={-1} className="world flex-1 outline-none">
          <ReturnNudge locale={locale as Locale}>{children}</ReturnNudge>
        </main>
        <footer className="site-footer chrome-px relative">
          <FooterScene />
          <span className="sf-stripe-shade" aria-hidden="true" />
          <div className="sf-shell">
            <div className="sf-panel">
              <div className="sf-brand">
                <Link href={`/${locale}`} aria-label={SITE_NAME} className="sf-logo"><SiteLogo /></Link>
                <p className="sf-copy">&copy; {new Date().getFullYear()} {dict.footer.rights}</p>
                <a href={`mailto:${CONTACT_EMAIL}`} className="footer-link sf-email">
                  <SketchIcon kind="mail" size={18} />
                  <span>{CONTACT_EMAIL.slice(0, CONTACT_EMAIL_BREAK)}<wbr />{CONTACT_EMAIL.slice(CONTACT_EMAIL_BREAK)}</span>
                </a>
              </div>
              <nav className="sf-links" aria-label={SITE_INFO_LINKS[locale]}>
                <Link href={`/${locale}/o-nas`} className="footer-link sf-about"><SketchIcon kind="info" size={20} />{home.about.title}</Link>
                <Link href={`/${locale}/ochrana-soukromi`} className="footer-link sf-privacy"><SketchIcon kind="shield" size={20} />{footer.privacy}</Link>
                <Link href={`/${locale}/zasady-cookies`} className="footer-link sf-cookies">
                  <svg width="20" height="20" viewBox="0 0 16 16" aria-hidden="true" focusable="false" shapeRendering="crispEdges">
                    <path fill="#ffbe72" d="M5 2h5v3h2v2h2v5h-2v2H4v-2H2V6h1V4h2z" />
                    <path fill="#794335" d="M5 6h2v2H5zm4 3h2v2H9zm-4 2h2v2H5z" />
                  </svg>
                  {footer.cookies}
                </Link>
                <Link href={`/${locale}/kontakt`} className="footer-link sf-message"><SketchIcon kind="chat" size={20} />{getContactText(locale).nav}</Link>
                <Link href={`/${locale}/podminky`} className="footer-link sf-terms"><SketchIcon kind="scroll" size={20} />{footer.terms}</Link>
                <CookieNotice locale={locale} />
              </nav>
              <Link href={`/${locale}/pro`} className="footer-link sf-shop">
                <svg width="34" height="34" viewBox="0 0 32 32" aria-hidden="true" focusable="false" shapeRendering="crispEdges">
                  <path fill="#24172b" d="M5 4h22v3h2v3h2v8h-4v12H5V18H1v-8h2V7h2z" />
                  <path fill="#b46a4d" d="M7 16h18v12H7z" />
                  <path fill="#f3bd6a" d="M9 17h14v9H9z" />
                  <path fill="#452f48" d="M12 19h8v9h-8z" />
                  <path fill="#ffc676" d="M14 21h4v7h-4z" />
                  <path fill="#ffe5ab" d="M7 6h18v3h2v3h2v3H3v-3h2V9h2z" />
                  <path fill="#ec6d50" d="M8 6h4v6h-2v3H5v-3h2V9h1zm10 0h4v3h1v3h2v3h-5v-3h-2z" />
                  <path fill="#f79864" d="M3 15h26v2H3z" />
                </svg>
                {dict.nav.shop}
              </Link>
            </div>
            <section className="sf-panel sf-partners" aria-labelledby="footer-partners">
              <h2 id="footer-partners">{PARTNERS_LABEL[locale]}</h2>
              <ul className="sf-partner-list" role="list">
                {PARTNERS.map(({ name, href, logo, width, height, theme }) => (
                  <li key={name} className={`sf-partner sf-partner--${theme}`}>
                    <div className="sf-partner-brand">
                      <Image src={logo} alt="" width={width} height={height} unoptimized className="sf-partner-logo" />
                    </div>
                    <a href={href} target="_blank" rel="noopener noreferrer" className="sf-partner-name">
                      {name}<span aria-hidden="true">↗</span>
                      <span className="sr-only"> ({OPENS_IN_NEW_TAB[locale]})</span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
            <div className="sf-bar">
              <div className="sf-contact">
                <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="footer-link sf-instagram">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" focusable="false">
                    <rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.8" r="1" fill="currentColor" stroke="none" />
                  </svg>
                  <span>Instagram <span className="sf-handle">@{INSTAGRAM_HANDLE}</span><span className="sr-only"> ({OPENS_IN_NEW_TAB[locale]})</span></span>
                </a>
              </div>
              <a href="#page-top" className="footer-link sf-top">
                <span aria-hidden="true">↑</span>{BACK_TO_TOP[locale]}
              </a>
            </div>
            <div className="sf-tools">
              <Link href={`/${locale}/kurzy`} prefetch={false} className="footer-link">{dict.kurzyPage.title}</Link>
              <Link href={`/${locale}/materialy`} prefetch={false} className="footer-link">{getMaterialsText(locale).nav}</Link>
              <PageGuide locale={locale} />
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
