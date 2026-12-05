import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SUBJECTS } from "@/lib/taxonomy";
import { TeacherCta } from "@/components/TeacherCta";
import { PixelIcon } from "@/components/HomePixelArt";
import "../home-pixel.css";
import "../home-motion.css";
import "@/components/home-forest-world.css";
import { HomeCountUp } from "@/components/HomeCountUp";
import { FaqItem } from "@/components/FaqItem";
import { HomeForestBackdrop } from "@/components/HomeForestBackdrop";
import { ReturnNudgeSlot } from "@/components/ReturnNudge";
import { PcardTape } from "@/components/PcardArt";
import { HangIcon } from "@/components/HangDecor";
import { ResultsPreview } from "@/components/ResultsPreview";
import { HomeFx } from "@/components/HomeFx";
import { getHomeText } from "@/i18n/home";
import { getHomeAudienceText } from "@/i18n/home-teachers";
import { getAudiencePagesText } from "@/i18n/audience";
import { getHomeExtraText } from "@/i18n/home-extra";
import { isLocale, locales, type Locale } from "@/i18n/config";
import { pageMetadata } from "@/lib/seo";

// Stránka „O nás“: obsah dřívějších sekcí úvodní stránky (O nás, tým, Pro učitele, Časté otázky).
const TILE_COLORS = ["#ffc933", "#ff8a6b", "#8fd0ff", "#7ee0b0"];

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const h = getHomeText(locale);
  return pageMetadata(locale, "/o-nas", h.about.title, h.about.lead);
}

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const h = getHomeText(locale as Locale);
  const a = getHomeAudienceText(locale as Locale);
  const audience = getAudiencePagesText(locale as Locale);
  const x = getHomeExtraText(locale as Locale);
  const heading = { fontFamily: "var(--font-heading)" };
  const sample = [{ who: "A. K.", pct: 100 }, { who: "T. N.", pct: 100 }, { who: "E. P.", pct: 60 }, { who: "J. S.", pct: 20 }];
  const stats = [
    { n: SUBJECTS.length, label: x.stats.subjects, ac: TILE_COLORS[0] },
    { n: 5, label: x.stats.levels, ac: TILE_COLORS[1] },
    { n: locales.length, label: x.stats.languages, ac: TILE_COLORS[2] },
    { n: 0, label: x.stats.ads, ac: TILE_COLORS[3] },
  ];

  return (
    <div className="space-page home-px">
      <HomeForestBackdrop />
      <ReturnNudgeSlot />
      <HomeFx />

      {/* O nás */}
      <section id="o-nas" className="zone hp-z5 home-anchor">
        <div className="lobby-panel relative z-10">
          <div className="about-top">
            <div className="reveal">
              <div className="hp-head about-head">
                <PixelIcon kind="heart" size={52} />
                <h1 className="about-title home-h2" style={heading}>{h.about.title}</h1>
              </div>
              <p className="about-lead">{h.about.lead}</p>
            </div>
            <aside className="about-note reveal" style={{ ["--ac" as string]: TILE_COLORS[0] }}>
              <PcardTape />
              <span className="about-note-ic"><HangIcon kind="flag" size={22} /></span>
              <h3 style={heading}>{h.about.why.title}</h3>
              <p>{h.about.why.text}</p>
            </aside>
          </div>

          <ul className="home-stats reveal">
            {stats.map((st, i) => (
              <li key={st.label} className="home-stat" style={{ ["--ac" as string]: st.ac, ["--i" as string]: i }}>
                <HomeCountUp value={st.n} delay={i * 120} className="home-stat-n" />
                <span className="home-stat-l">{st.label}</span>
              </li>
            ))}
          </ul>

          <ol className="about-points">
            {h.about.points.map((point, i) => (
              <li key={point.title} className="about-point reveal reveal-stagger" style={{ ["--ac" as string]: TILE_COLORS[i % TILE_COLORS.length], ["--i" as string]: i }}>
                <span className="about-num" aria-hidden>{String(i + 1).padStart(2, "0")}</span>
                <span className="about-pic"><HangIcon kind={(["bulb", "bolt", "star"] as const)[i % 3]} size={22} /></span>
                <h3 style={heading}>{point.title}</h3>
                <p>{point.text}</p>
              </li>
            ))}
            <li className="about-point reveal reveal-stagger" style={{ ["--ac" as string]: TILE_COLORS[3], ["--i" as string]: 3 }}>
              <span className="about-num" aria-hidden>{String(h.about.points.length + 1).padStart(2, "0")}</span>
              <span className="about-pic"><HangIcon kind="search" size={22} /></span>
              <h3 style={heading}>{h.about.problem.title}</h3>
              <p>{h.about.problem.text}</p>
            </li>
          </ol>

          <h3 id="tym" className="about-team-title home-anchor reveal" style={heading}>{h.about.teamTitle}</h3>
          <ul className="about-team">
            {h.about.team.map((member, i) => (
              <li key={member.name} className="about-person reveal reveal-stagger" style={{ ["--ac" as string]: TILE_COLORS[i % TILE_COLORS.length], ["--i" as string]: i % 4 }}>
                <span className="about-avatar" aria-hidden>
                  {member.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
                </span>
                <h4 style={heading}>{member.name}</h4>
                <span className="about-role">{member.role}</span>
                <p>{member.bio}</p>
              </li>
            ))}
          </ul>

          <div className="about-contact reveal">
            <span className="about-pic"><HangIcon kind="pulse" size={22} /></span>
            <div className="about-contact-txt">
              <a href={`mailto:${h.about.email}`}>{h.about.email}</a>
            </div>
            <Link href={`/${locale}/kontakt`} className="btn-bouncy btn-secondary btn-lg">
              {h.about.contact} →
            </Link>
          </div>
        </div>
      </section>

      {/* Pro učitele */}
      <section id="pro-ucitele" className="zone hp-z4 home-anchor">
        <div className="lobby-panel relative z-10">
          <div className="grid items-center gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-10">
            <div>
              <p className="reveal mb-2 text-xs font-bold uppercase tracking-widest text-[var(--success-text)]">{a.teachers.eyebrow}</p>
              <div className="reveal hp-head mb-4">
                <PixelIcon kind="board" />
                <h2 className="home-h2 text-2xl font-bold tracking-tight sm:text-3xl" style={heading}>
                  {a.teachers.title}
                </h2>
              </div>
              <p className="reveal mb-5 max-w-xl text-lg leading-relaxed text-[var(--muted)]">{a.teachers.lead}</p>
              <ul className="gcard-cycle grid gap-3 sm:grid-cols-2">
                {a.teachers.points.map((point, i) => (
                  <li key={point.title} className="reveal reveal-stagger gcard gcard-hover home-tpoint p-4" style={{ ["--i" as string]: i % 2 }}>
                    <span className="home-tpoint-num" aria-hidden>{String(i + 1).padStart(2, "0")}</span>
                    <h3 className="gcard-title mb-1">{point.title}</h3>
                    <p className="text-sm leading-relaxed text-[var(--muted)]">{point.text}</p>
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex flex-col items-start gap-2">
                <TeacherCta locale={locale as Locale} className="btn-bouncy btn-cta btn-primary btn-lg">
                  {a.teachers.cta}
                </TeacherCta>
                <p className="text-sm text-[var(--muted)]">{a.teachers.ctaHint}</p>
                <Link href={`/${locale}/ucitele`} className="text-sm font-bold text-[var(--success-text)] hover:underline">
                  {audience.teachers.homeLink}
                </Link>
              </div>
            </div>
            {/* Ilustrační ukázka přehledu výsledků (není to živá data) */}
            <ResultsPreview
              className="reveal"
              title={a.teachers.previewTitle}
              due={a.teachers.previewDue}
              badge={a.teachers.previewSample}
              doneLabel={a.teachers.previewDone}
              rows={sample}
            />
          </div>
        </div>
      </section>

      {/* Časté otázky */}
      <section className="zone hp-z5">
        <div className="relative z-10">
          <div id="otazky" className="lobby-panel home-faq home-anchor">
            <div className="reveal hp-head mb-5">
              <PixelIcon kind="ask" />
              <h2 className="home-h2 text-2xl font-bold tracking-tight sm:text-3xl" style={heading}>{x.faq.title}</h2>
            </div>
            <div className="home-faq-list">
              {x.faq.items.map((item, i) => (
                <FaqItem
                  key={item.q}
                  q={item.q}
                  a={item.a}
                  variant="home"
                  style={{ ["--ac" as string]: TILE_COLORS[i % TILE_COLORS.length], ["--i" as string]: i % 2 }}
                />
              ))}
            </div>
            <Link href={`/${locale}/ochrana-soukromi`} className="mt-4 inline-block text-sm font-bold text-[var(--success-text)] hover:underline">
              {x.faq.privacy} →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
