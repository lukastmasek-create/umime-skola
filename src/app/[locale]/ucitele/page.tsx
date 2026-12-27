import { authEntryHref } from "@/lib/auth-next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FaqItem } from "@/components/FaqItem";
import LiveCardItem from "@/components/LiveCardItem";
import TeacherArt, { type TeacherArtKind } from "@/components/TeacherArt";
import { TeacherCta } from "@/components/TeacherCta";
import { getAudiencePagesText } from "@/i18n/audience";
import { getTeacherIntro } from "@/i18n/teacher-intro";
import { isLocale, type Locale } from "@/i18n/config";
import { staticPageMetadata } from "@/lib/seo";
import { PageBackdrop } from "@/components/PageBackdrop";

import "../audience-links.css";

export const generateMetadata = staticPageMetadata("/ucitele");

const ACCENTS = ["#ffd24d", "#ff8a6b", "#7cc4ff", "#6ee7b7", "#c4b5fd"];
const STEP_ART: TeacherArtKind[] = ["class", "assign", "chart"];
const POINT_ART: TeacherArtKind[] = ["minute", "deadline", "overview", "shield"];
const FEATURE_ART: TeacherArtKind[] = ["code", "approve", "targets", "weak", "chat", "pin"];

export default async function TeachersPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getAudiencePagesText(locale as Locale).teachers;
  const intro = getTeacherIntro(locale);
  const heading = { fontFamily: "var(--font-heading)" };

  return (
    <div className="audience-page">
      <PageBackdrop variant="blueprint" tone="dark" />
      {/* Hlavní blok stránky */}
      <section className="zone zone-tech text-[#f6f1e4] [--muted:#e0e0ef] [--success-text:#92f0bf]">
        <div className="mx-auto max-w-4xl px-4 py-8 text-center sm:px-6 sm:py-14">
          <p className="mb-3 text-xs font-bold uppercase tracking-widest text-[var(--success-text)]">{t.nav}</p>
          <h1 className="mb-4 text-3xl font-bold text-balance sm:text-5xl" style={heading}>
            {intro.title}
          </h1>
          <p className="mx-auto mb-6 max-w-2xl text-base leading-relaxed sm:text-lg text-[var(--muted)]">{intro.subtitle}</p>
          <div className="flex flex-col items-center gap-4">
            <Link href={`/${locale}/hrat-spolecne/nova`} className="btn-bouncy btn-cta btn-primary btn-lg">
              {intro.quiz}
            </Link>
            <TeacherCta locale={locale as Locale} className="btn-bouncy btn-secondary btn-lg">
              {t.cta}
            </TeacherCta>
            <p className="text-sm text-[var(--muted)]">{t.ctaHint}</p>
          </div>
          <nav aria-label={t.nav} className="mt-4 flex flex-wrap justify-center gap-x-6 gap-y-2">
            <a href="#jak-spustit-kviz" className="audience-help-link">{intro.guideTitle}</a>
            <a href="#ceny" className="audience-help-link">{intro.costsTitle}</a>
            <a href="#faq" className="audience-help-link">{t.faqTitle}</a>
          </nav>
        </div>
      </section>

      <noscript>
        <style>{".gc-item{opacity:1!important;transform:none!important}"}</style>
      </noscript>

      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
        {locale === "cs" && (
          <section className="audience-note mb-8 space-y-4" aria-labelledby="trida-nanecisto">
            <h2 id="trida-nanecisto" className="text-xl font-bold">Nanečisto ve fiktivní 5. B</h2>
            <p>Nic se nezadává ani neukládá. Třídu si rozdělte do dvojic a každé dvojici ukažte stejnou otázku.</p>
            {/* Reviewed examples from matematika-5-6/part-1.cjs, mat-zlomky-pocitani. */}
            <ol className="list-decimal space-y-3 pl-6">
              <li>Kolik je 3/7 + 2/7? Vyberte z možností 4/7, 5/7, 6/7 a 5/14.
                <details><summary className="cursor-pointer py-3 font-bold">Ukázat řešení</summary>5/7. Sčítáme sedminy, takže jmenovatel zůstává stejný.</details>
              </li>
              <li>Liška vybrala 5/14. Nechte ji nakreslit sedm stejných dílů a vybarvit nejprve tři a potom další dva.</li>
              <li>Ověřte porozumění druhou otázkou. Kolik je 7/8 − 3/8?
                <details><summary className="cursor-pointer py-3 font-bold">Vyhodnotit druhou otázku</summary>Zbývají 4/8, tedy polovina. Přijměte oba zápisy.</details>
              </li>
            </ol>
            <p>V živém kvízu stačí žákům přezdívka a kód. Kód sdílejte jen se třídou. Pro ukládání úkolů použijte Týmy s účty. U dětí do 15 let je třeba souhlas rodiče nebo zákonného zástupce.</p>
            <div className="flex flex-wrap gap-4">
              <Link className="audience-help-link" href="/cs/kurzy/zakladni/mat-zlomky-pocitani?predmet=matematika&trida=5">Prohlédnout kurz</Link>
              <Link className="audience-help-link" href={authEntryHref("cs", "prihlaseni", { role: "teacher", next: "/cs/tymy" })}>Přihlásit se do Týmů</Link>
            </div>
          </section>
        )}
        <section className="teacher-quiz-guide audience-note mb-12" aria-labelledby="jak-spustit-kviz">
          <h2 id="jak-spustit-kviz" tabIndex={-1} className="mb-5 text-xl font-bold sm:text-2xl" style={heading}>{intro.guideTitle}</h2>
          <ol className="teacher-quiz-steps" role="list">
            {intro.guideSteps.map((step, i) => (
              <li key={step.title}>
                <span className="teacher-quiz-number" aria-hidden="true">{i + 1}</span>
                <div className="teacher-quiz-step-copy">
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                  {i === 1 && <a href={`/${locale}/hrat-spolecne#live-pin`} className="audience-help-link">{intro.pupilLink}</a>}
                </div>
                {i < 2 && (
                  <figure>
                    <Image
                      src={i === 0 ? "/home/ucitele-nova-hra.webp" : "/home/ucitele-kod-hry.webp"}
                      width={i === 0 ? 896 : 1080}
                      height={i === 0 ? 406 : 287}
                      alt=""
                      sizes="(min-width: 896px) 410px, (min-width: 768px) 45vw, 100vw"
                      className="h-auto w-full rounded-xl"
                    />
                    <figcaption>{i === 0 ? intro.setup : intro.join}</figcaption>
                  </figure>
                )}
              </li>
            ))}
          </ol>
        </section>

        {/* Tři kroky jako zvýrazněné karty; prostřední je vybraná */}
        <section className="mb-16">
          <p className="mb-2 text-center text-xs font-bold uppercase tracking-widest text-[var(--success-text)]">{t.stepsTitle}</p>
          <ol className="gcard-cycle mt-8 grid gap-6 lg:grid-cols-3">
            {t.steps.map((step, i) => {
              const featured = i === 1;
              return (
                <LiveCardItem
                  key={step.title}
                  index={i}
                  accent={ACCENTS[i]}
                  className={`audience-step relative h-full ${featured ? "gcard-on" : ""}`}
                >
                  <div className="gcard-cover h-[150px]">
                    <TeacherArt kind={STEP_ART[i]} />
                  </div>
                  <div className="min-w-0 p-4 sm:p-5">
                    <h2 className="mb-2 flex items-center gap-3 text-xl font-bold" style={heading}>
                      <span aria-hidden className="audience-step-number">{i + 1}</span>
                      {step.title}
                    </h2>
                    <p className="text-sm leading-relaxed text-[var(--muted)]">{step.text}</p>
                  </div>
                </LiveCardItem>
              );
            })}
          </ol>
        </section>

        <ul className="gcard-cycle mb-12 grid gap-4 sm:grid-cols-2">
          {t.points.map((point, i) => (
            <LiveCardItem key={point.title} index={i} accent={ACCENTS[(i + 3) % 5]} className="h-full pb-5">
              <div className="gcard-cover mb-4" style={{ height: 132 }}>
                <TeacherArt kind={POINT_ART[i]} />
              </div>
              <h2 className="gcard-title mb-1 px-5 text-lg" style={heading}>
                {point.title}
              </h2>
              <p className="px-5 text-sm leading-relaxed text-[var(--muted)]">{point.text}</p>
            </LiveCardItem>
          ))}
        </ul>

        <section className="audience-note mb-12">
          <h2 id="ceny" tabIndex={-1} className="mb-3 text-xl font-bold sm:text-2xl" style={heading}>{intro.costsTitle}</h2>
          <p className="mb-2 text-[var(--muted)]">{intro.free}</p>
          <p className="text-[var(--muted)]">{intro.paid} {locale === "cs" && "Platba je ukázková. Tarif Škola se nabízí pouze ročně za 12 000 Kč."}</p>
        </section>

        <section className="mb-12">
          <h2 className="mb-5 text-xl font-bold sm:text-2xl" style={heading}>
            {t.featuresTitle}
          </h2>
          <ul className="gcard-cycle grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {t.features.map((feature, i) => (
              <LiveCardItem key={feature.title} index={i} accent={ACCENTS[(i + 1) % 5]} className="h-full pb-5">
                <div className="gcard-cover mb-4" style={{ height: 124 }}>
                  <TeacherArt kind={FEATURE_ART[i]} />
                </div>
                <h3 className="gcard-title mb-1 px-5">{feature.title}</h3>
                <p className="px-5 text-sm leading-relaxed text-[var(--muted)]">{feature.text}</p>
              </LiveCardItem>
            ))}
          </ul>
        </section>

        <section className="mb-12">
          <h2 id="faq" tabIndex={-1} className="mb-5 text-xl font-bold sm:text-2xl" style={heading}>
            {t.faqTitle}
          </h2>
          <div className="grid gap-4">
            {t.faq.map((item) => (
              <FaqItem key={item.q} q={item.q} a={item.a} />
            ))}
          </div>
        </section>

        <section className="audience-note mb-12">
          <h2 className="mb-3 text-xl font-bold sm:text-2xl" style={heading}>{intro.operatorTitle}</h2>
          <p className="mb-3 text-[var(--muted)]">{intro.operator}</p>
          <Link href={`/${locale}/kontakt`} className="audience-help-link">{intro.contact}</Link>
        </section>

        {/* Závěrečný CTA pás */}
        <section className="gcard flex flex-col items-center gap-4 p-4 text-center sm:p-8" style={{ ["--gc" as string]: "#6ee7b7" }}>
          <p className="max-w-xl text-base text-[var(--muted)]">{t.ctaHint}</p>
          <TeacherCta locale={locale as Locale} className="btn-bouncy btn-cta btn-primary btn-lg">
            {t.cta}
          </TeacherCta>
        </section>

        <div className="mt-10">
          <Link href={`/${locale}/zaci`} className="audience-help-link">
            {t.studentsLink}
          </Link>
        </div>
      </div>
    </div>
  );
}
