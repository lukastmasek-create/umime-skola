import type { Metadata } from "next";
import Link from "next/link";
import { Pixelify_Sans, Onest, Pangolin, Jersey_10, Baloo_2 } from "next/font/google";
import "../globals.css";
import "../site-chrome.css";
import "../learning-motion.css";
import "../pixel-scene.css";
import "../chrome-pixel.css";
import "../design-refresh.css";
import "../smooth-motion.css";
import "../site-footer.css";
import { siteSearch } from "@/i18n/site-search";
import { HeaderShop, MobileMenu, NavTabs } from "@/components/NavTabs";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { HeaderAccount } from "@/components/HeaderAccount";
import { ReturnNudge } from "@/components/ReturnNudge";
import { SiteLogo } from "@/components/SiteLogo";
import { HeaderScroll } from "@/components/HeaderScroll";
import { PencilScrollbar } from "@/components/PencilScrollbar";
import { GlobalShortcuts } from "@/components/GlobalShortcuts";
import { CookieNotice } from "@/components/CookieNotice";
import { SmoothScroll } from "@/components/SmoothScroll";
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
import { PixelSky } from "@/components/HomePixelScene";
import { CONTACT_EMAIL, INSTAGRAM_HANDLE, INSTAGRAM_URL, getFooterLinks } from "@/i18n/legal";
import { SITE_URL } from "@/lib/seo";
import { tr8 } from "@/i18n/config";

const FOOTER = {
  tagline: tr8("Učení, které je hra.", "Learning that's a game.", "Lernen, das ein Spiel ist.", "Учёба, которая стала игрой.", "Навчання, яке є грою.", "遊びになる学び。", "Aprender es un juego.", "Apprendre, c'est jouer."),
  nav: tr8("Patička", "Footer", "Fußzeile", "Нижнее меню", "Нижнє меню", "フッター", "Pie de página", "Pied de page"),
  project: tr8("O projektu", "About the project", "Über das Projekt", "О проекте", "Про проєкт", "プロジェクトについて", "Sobre el proyecto", "À propos du projet"),
  team: tr8("Tým", "Team", "Team", "Команда", "Команда", "チーム", "Equipo", "Équipe"),
  legal: tr8("Podmínky", "Legal", "Rechtliches", "Правила", "Правила", "規約", "Legal", "Mentions légales"),
  social: tr8("Sociální sítě", "Social media", "Soziale Medien", "Соцсети", "Соцмережі", "SNS", "Redes sociales", "Réseaux sociaux"),
  email: tr8("Napiš nám e-mail", "Email us", "Schreib uns eine E-Mail", "Напиши нам на почту", "Напиши нам листа", "メールを送る", "Escríbenos un correo", "Écris-nous un e-mail"),
};

const SKIP_LINK = tr8("Přeskočit na obsah", "Skip to content", "Zum Inhalt springen", "Перейти к содержимому", "Перейти до вмісту", "本文へスキップ", "Saltar al contenido", "Aller au contenu");

// Pixelový nadpisový font (Minecraft styl) s latin-ext pro češtinu.
const heading = Pixelify_Sans({
  subsets: ["latin", "latin-ext", "cyrillic"],
  weight: "variable",
  variable: "--font-heading",
});

// Písmo hlavního nadpisu úvodní stránky (ručně psané, s azbukou a latin-ext).
const heroFont = Pangolin({
  subsets: ["latin", "latin-ext", "cyrillic"],
  weight: "400",
  preload: false,
  variable: "--font-hero",
});

// Ověřeno proti skutečné znakové mapě: Baloo 2 obsahuje všechna česká písmena včetně ř a ů.
const playfulFont = Baloo_2({ subsets: ["latin", "latin-ext"], weight: "700", variable: "--font-playful" });

// Pixelové písmo pro nadpisy a tlačítka „arkádového“ vzhledu (Stálé hry, Únikovky, Materiály, Moje sady).
const pixel = Jersey_10({
  subsets: ["latin", "latin-ext"],
  weight: "400",
  preload: false,
  variable: "--font-pixel",
});

const body = Onest({
  subsets: ["latin", "latin-ext", "cyrillic"],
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
  const loc = locale as Locale;
  const legal = getFooterLinks(loc);

  const navLink =
    "rounded-lg px-2 py-1.5 text-xs font-semibold text-[var(--muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--foreground)] sm:px-3 sm:py-2 sm:text-sm";

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`h-full antialiased ${heading.variable} ${body.variable} ${heroFont.variable} ${pixel.variable} ${playfulFont.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body
        className="min-h-full flex flex-col text-[var(--foreground)]"
        style={{ fontFamily: "var(--font-body), var(--font-sans)" }}
      >
        <a href="#obsah" className="skip-link">
          {SKIP_LINK[locale as Locale]}
        </a>
        <header className="site-header chrome-px sticky top-0 z-40">
          <PixelSky seed={61} clouds={false} className="chrome-sky" />
          <HeaderScroll />
          <div className="site-header-in mx-auto flex max-w-6xl items-center justify-between gap-1.5 px-3 py-1.5 min-[400px]:gap-3 min-[400px]:px-4 sm:px-6 xl:max-w-7xl">
            <Link href={`/${locale}`} className="site-logo shrink-0">
              <SiteLogo />
            </Link>
            <NavTabs groups={groups} />
            <div className="flex shrink-0 items-center justify-end gap-1 text-sm sm:gap-1.5">
              <Link href={`/${locale}/hledat`} aria-label={siteSearch.title[locale]} title={siteSearch.title[locale]} className="site-search-link">
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden>
                  <circle cx="10" cy="10" r="6.5" /><path d="m15 15 5 5" />
                </svg>
              </Link>
              <HeaderShop locale={locale as Locale} label={dict.nav.shop} />
              <LanguageSwitcher current={locale as Locale} />
              <HeaderAccount
                locale={locale as Locale}
                loginLabel={dict.nav.login}
                registerLabel={dict.nav.register}
                linkClass={navLink}
              />
              <MobileMenu locale={locale} groups={groups} t={menuText} />
            </div>
          </div>
        </header>
        <ReturnNudge locale={locale as Locale} />
        <ParentalGuard locale={locale as Locale} />
        <PencilScrollbar />
        <SiteMotion />
        <SmoothScroll />
        <OffscreenPause />
        <GlobalShortcuts locale={locale} groups={groups} t={menuText} />
        <div className="site-stage flex flex-1 flex-col">
        <main id="obsah" tabIndex={-1} className="world flex-1 outline-none">{children}</main>
        <footer className="site-footer uh-footer">
          <div className="uh-footer-in">
            <div className="uh-footer-brand">
              <Link href={`/${locale}`} aria-label="Učíme se hrou" className="uh-footer-logo"><SiteLogo /></Link>
              <p className="uh-footer-tag">{FOOTER.tagline[loc]}</p>
            </div>
            <span className="uh-footer-div" aria-hidden />
            <nav className="uh-footer-cols" aria-label={FOOTER.nav[loc]}>
              <div>
                <h2 className="uh-footer-h">{home.about.title}</h2>
                <ul className="uh-footer-links">
                  <li><Link href={`/${locale}/o-nas`}>{FOOTER.project[loc]}</Link></li>
                  <li><Link href={`/${locale}/o-nas#tym`}>{FOOTER.team[loc]}</Link></li>
                  <li><Link href={`/${locale}/kontakt`}>{getContactText(loc).nav}</Link></li>
                </ul>
              </div>
              <div>
                <h2 className="uh-footer-h">{FOOTER.legal[loc]}</h2>
                <ul className="uh-footer-links">
                  <li><Link href={`/${locale}/podminky`}>{legal.terms}</Link></li>
                  <li><Link href={`/${locale}/ochrana-soukromi`}>{legal.privacy}</Link></li>
                  <li><Link href={`/${locale}/zasady-cookies`}>{legal.cookies}</Link></li>
                  <li><CookieNotice locale={loc} /></li>
                </ul>
              </div>
              <div>
                <h2 className="uh-footer-h">{FOOTER.social[loc]}</h2>
                <ul className="uh-footer-social">
                  <li>
                    <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="uh-footer-soc" aria-label={`Instagram @${INSTAGRAM_HANDLE}`} title={`Instagram @${INSTAGRAM_HANDLE}`}>
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden>
                        <rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4.2" /><circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none" />
                      </svg>
                    </a>
                  </li>
                  <li>
                    <a href={`mailto:${CONTACT_EMAIL}`} className="uh-footer-soc" aria-label={`${FOOTER.email[loc]}: ${CONTACT_EMAIL}`} title={CONTACT_EMAIL}>
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" aria-hidden>
                        <rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3.5 6.5 8.5 7 8.5-7" />
                      </svg>
                    </a>
                  </li>
                </ul>
              </div>
            </nav>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="uh-footer-art"
            src="/home/ucime/footer-960.webp"
            srcSet="/home/ucime/footer-960.webp 960w, /home/ucime/footer-full.webp 2000w"
            sizes="(min-width: 1280px) 58vw, 100vw"
            width={2000}
            height={667}
            alt=""
            loading="lazy"
            decoding="async"
          />
          <p className="uh-footer-copy">
            &copy; {new Date().getFullYear()} {dict.footer.rights}
          </p>
        </footer>
        </div>
      </body>
    </html>
  );
}
