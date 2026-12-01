import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { getHomeWorldHeroText } from "@/i18n/home-world-hero";
import { HomeWorldMascot } from "./HomeWorldMascot";
import { HeroActions } from "./HeroActions";
import { HomeWorldMotion } from "./HomeWorldMotion";
import { PixelGlyph, type GlyphName } from "./PixelGlyph";
import "./hero.css";

export function HomeWorldHero({ locale }: { locale: Locale }) {
  const t = getHomeWorldHeroText(locale);
  const chips: { href: string; label: string; glyph: GlyphName }[] = [
    { href: `/${locale}/kurzy`, label: t.chips.courses, glyph: "book" },
    { href: `/${locale}/stale-hry`, label: t.chips.games, glyph: "gamepad" },
    { href: `/${locale}/denni-kviz`, label: t.chips.challenges, glyph: "trophy" },
    { href: `/${locale}/zebricky`, label: t.chips.community, glyph: "people" },
  ];
  return (
    <section className="uh-hero" aria-labelledby="uh-hero-title">
      <div className="uh-hero-top uh-wrap">
        <HomeWorldMotion locale={locale} />
      </div>
      <div className="uh-hero-content uh-wrap">
        {/* Decorative art; all text and actions remain live HTML. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="reference-hero-art" src="/home/reference/hero.webp" width={1536} height={1024} alt="" fetchPriority="high" />
        <div className="uh-hero-copy">
          <h1 id="uh-hero-title" className="uh-hero-title">Učíme se <span>hrou.</span></h1>
          <p className="uh-hero-ribbon">{t.ribbon}</p>
          <HeroActions locale={locale} text={{ joinGame: t.joinGame }} />
        </div>
        <HomeWorldMascot locale={locale} illustrated />
      </div>
      <nav className="uh-hero-chips uh-wrap" aria-label={t.chipsLabel}>
        {chips.map((chip) => <Link key={chip.href} href={chip.href} className="uh-hero-chip"><PixelGlyph name={chip.glyph} size={30} /><span>{chip.label}</span><b aria-hidden="true">›</b></Link>)}
      </nav>
    </section>
  );
}
