import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { getHomeWorldHeroText } from "@/i18n/home-world-hero";
import { getHomeJourneyText } from "@/i18n/home-journey";
import { HeroActions } from "./HeroActions";
import { HomeWorldMotion } from "./HomeWorldMotion";
import { HomeWorldMascot } from "./HomeWorldMascot";
import { PixelGlyph, type GlyphName } from "./PixelGlyph";
import "./hero.css";

export function HomeWorldHero({ locale }: { locale: Locale }) {
  const t = getHomeWorldHeroText(locale);
  const j = getHomeJourneyText(locale);
  const chips: { href: string; label: string; glyph: GlyphName }[] = [
    { href: `/${locale}/kurzy`, label: t.chips.courses, glyph: "book" },
    { href: `/${locale}/stale-hry`, label: t.chips.games, glyph: "gamepad" },
    { href: `/${locale}/denni-kviz`, label: t.chips.challenges, glyph: "trophy" },
    { href: `/${locale}/zebricky`, label: t.chips.community, glyph: "people" },
  ];
  return (
    <section className="uh-hero" aria-labelledby="uh-hero-title">
      <div className="uh-hero-top uh-wrap">
        <span className="journey-kicker"><span aria-hidden="true">✦</span> {j.eyebrow}</span>
        <HomeWorldMotion locale={locale} />
      </div>
      <div className="uh-hero-content uh-wrap">
        <div className="uh-hero-copy">
          <h1 id="uh-hero-title" className="uh-hero-title">Učíme se <span>hrou.</span></h1>
          <div className="uh-hero-summary">
            <p className="uh-hero-ribbon">{t.ribbon}</p>
            <p className="uh-hero-desc">{t.description}</p>
          </div>
          <HeroActions locale={locale} text={{ joinGame: t.joinGame }} />
        </div>
        <HomeWorldMascot locale={locale} />
      </div>
      <nav className="uh-hero-chips uh-wrap" aria-label={t.chipsLabel}>
        {chips.map((chip) => <Link key={chip.href} href={chip.href} className="uh-hero-chip uh-tile"><PixelGlyph name={chip.glyph} size={30} /><span>{chip.label}</span></Link>)}
      </nav>
    </section>
  );
}
