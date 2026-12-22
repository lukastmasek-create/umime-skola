import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { hasPro } from "@/lib/pro-server";
import { ProPixelIcon } from "@/components/pro/ProPixelIcon";
import { getProText } from "@/i18n/pro";
import { getProToolsText } from "@/i18n/pro-tools";
import { featureAvailableIn, featuresForTab } from "@/lib/pro-tools/features";
import { isLocale, type Locale } from "@/i18n/config";
import "./pro-pixel.css";
import { ProStorefront } from "@/components/pro/ProStorefront";
import { ToolScene } from "@/components/pro/ToolScene";
import { SCHOOL_TOOLS } from "@/components/pro/SchoolShopCards";
import { getDilnaText } from "@/i18n/dilna";
import { getProTabsText } from "@/i18n/pro-tabs";
import { ProTabs } from "@/components/pro/ProTabs";

const comparisonIcons = ["kurzy", "plan", "zkouska", "offline"];

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getProText(locale);
  return pageMetadata(locale, "/pro", t.title, t.subtitle);
}

export default async function ProPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getProText(locale as Locale);

  // Stav předplatného jen přihlášenému; bez databáze stránka funguje dál jako informace.
  let status: "guest" | "active" | "none" = "guest";
  try {
    const session = await auth();
    const userId = session?.user?.id;
    if (userId) status = (await hasPro(userId)) ? "active" : "none";
  } catch {
    status = "guest";
  }

  const tools = getProToolsText(locale as Locale);

  const { tabs } = getProTabsText(locale);
  const workshop = getDilnaText(locale);
  const schoolHints = {
    gaps: tools.sGapsIntro, live: tools.sLiveIntro, test: tools.sTestIntro,
    variants: tools.sVarIntro, exit: tools.sExitIntro, cover: tools.sCoverIntro,
    meeting: tools.sMeetIntro, pace: tools.sPaceIntro, content: tools.sContentIntro,
    dilna: workshop.intro, support: tools.sSupportText,
  };
  const directories = (["pro", "rodina", "skola"] as const).map(tab => ({
    tab,
    cards: tab === "skola"
      ? SCHOOL_TOOLS.map(({ id, icon }) => ({
          icon, path: `skola#${id}`, title: id === "dilna" ? workshop.tab : tools.sTabs[id], text: schoolHints[id],
        }))
      : featuresForTab(tab).filter(({ slug }) => featureAvailableIn(slug, locale))
          .map(({ slug }) => ({ icon: slug, path: slug, ...tools.features[slug] })),
  }));

  return (
    <div className="space-page pro-pixel-page">
      <ProStorefront locale={locale as Locale} />
      <div className="pro-details mx-auto max-w-6xl px-4 sm:px-6">
        <section className="pro-comparison" aria-labelledby="pro-compare-title">
          <h2 id="pro-compare-title">{t.compareTitle}</h2>
          <div className="ps-frame pro-frame">
            <table aria-labelledby="pro-compare-title">
              <thead>
                <tr>
                  <td />
                  <th scope="col">{t.compareFree}</th>
                  <th scope="col">{t.comparePro}</th>
                </tr>
              </thead>
              <tbody>
                {t.rows.map((row, index) => (
                  <tr key={row.what}>
                    <th scope="row">
                      <div><ProPixelIcon name={comparisonIcons[index] ?? "kurzy"} />{row.what}</div>
                    </th>
                    <td>
                      <span aria-hidden="true">{row.free === row.pro ? "✓" : "—"}</span>
                      <span className="sr-only">{row.free}</span>
                    </td>
                    <td><span aria-hidden="true">✓</span><span className="sr-only">{row.pro}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <ProTabs locale={locale as Locale} active="pro" />

        <div className="ps-frame pro-frame">
          <div className="pro-frame-inner pro-frame-line">
            <p className={status === "guest" ? "login-prompt-text" : undefined}>{t.status[status]}</p>
            {status === "guest" && (
              <Link href={`/${locale}/prihlaseni`} className="login-prompt-action">
                {t.status.login}
              </Link>
            )}
          </div>
        </div>

        <section aria-labelledby="pro-tools-title">
          <h2 id="pro-tools-title">{tools.toolsTitle}</h2>
          <p className="pro-section-intro">{tools.toolsHint}</p>
          <nav className="pro-jumps" aria-label={tools.toolsTitle}>
            {directories.map(({ tab, cards }) => (
              <a key={tab} href={`#tools-${tab}`}>{tabs[tab]} <span>{cards.length}</span></a>
            ))}
          </nav>
          {directories.map(({ tab, cards }) => (
            <section key={tab} id={`tools-${tab}`} className="pro-group">
              <h3>{tabs[tab]}</h3>
              <div className="pro-card-grid">
                {cards.map(({ icon, path, title, text }) => (
                  <Link key={path} href={`/${locale}/pro/${path}`} className="ps-frame pro-frame pro-tool">
                    <div className="pro-frame-inner">
                      <ToolScene name={icon} />
                      <div className="pro-card-top"><h4>{title}</h4><span aria-hidden="true">↗</span></div>
                      <p>{text}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </section>

        <div className="ps-frame pro-frame">
          <div className="pro-frame-inner pro-frame-line">
            <p>{t.ctaText}</p>
            <Link href={`/${locale}/kontakt`} className="btn-bouncy btn-secondary btn-lg">
              {t.cta}
            </Link>
            <a className="btn-bouncy btn-primary btn-lg" href="#tarify">{t.tiersTitle} ↑</a>
          </div>
        </div>
      </div>
    </div>
  );
}
