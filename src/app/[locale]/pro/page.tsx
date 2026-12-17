import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { hasPro } from "@/lib/pro-server";
import { ProPixelIcon } from "@/components/pro/ProPixelIcon";
import { getProText } from "@/i18n/pro";
import { ReviewRound } from "@/components/pro/ReviewRound";
import { getProToolsText } from "@/i18n/pro-tools";
import { featureAvailableIn, featuresForTab } from "@/lib/pro-tools/features";
import { isLocale, type Locale } from "@/i18n/config";
import "./pro-pixel.css";
import { ProStorefront } from "@/components/pro/ProStorefront";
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

  const cs = locale === "cs";
  const sample = cs ? [
    { front: "Kolik je 15 % z 200?", back: "30", explanation: "Deset procent je 20 a dalších pět procent je 10." },
    { front: "Jak se nazývá přeměna vody v led?", back: "Tuhnutí neboli mrznutí." },
    { front: "Které město je hlavním městem Polska?", back: "Varšava" },
  ] : [
    { front: "What is 15% of 200?", back: "30", explanation: "Ten percent is 20 and another five percent is 10." },
    { front: "What is the change from liquid water to ice called?", back: "Freezing" },
    { front: "What is the capital of Poland?", back: "Warsaw" },
  ];
  const tools = getProToolsText(locale as Locale);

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

        {(cs || locale === "en") && (
          <section className="pro-preview" aria-labelledby="pro-preview-title">
            <div>
              <ProPixelIcon name="poznamky" />
              <h2 id="pro-preview-title">{cs ? "Zkus si tři kartičky" : "Try three flashcards"}</h2>
              <p>{cs
                ? "Odpověz, odkryj řešení a vyber, co si chceš zopakovat. V PRO takhle procvičíš vlastní poznámky i otázky ze sešitu chyb."
                : "Answer, reveal the solution and choose what to retry. In PRO you can practise with your own notes and mistake notebook."}</p>
            </div>
            <ReviewRound cards={sample} locale={locale} />
          </section>
        )}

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
          <div className="pro-card-grid">
            {featuresForTab("pro").filter((f) => featureAvailableIn(f.slug, locale)).map(({ slug }) => (
              <Link key={slug} href={`/${locale}/pro/${slug}`} className="ps-frame pro-frame pro-tool">
                <div className="pro-frame-inner">
                  <div className="pro-card-top">
                    <ProPixelIcon name={slug} />
                    <span aria-hidden="true">↗</span>
                  </div>
                  <h3>{tools.features[slug].title}</h3>
                  <p>{tools.features[slug].text}</p>
                </div>
              </Link>
            ))}
          </div>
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
