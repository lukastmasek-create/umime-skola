import Link from "next/link";
import type { CSSProperties } from "react";
import type { Locale } from "@/i18n/config";
import { getHomeWorldHeroText } from "@/i18n/home-world-hero";
import { HomeWorldMascot } from "./HomeWorldMascot";
import { HeroActions } from "./HeroActions";
import { HomeWorldMotion } from "./HomeWorldMotion";
import { PixelGlyph, type GlyphName } from "./PixelGlyph";
import "./hero.css";

export function HomeWorldHero({ locale }: { locale: Locale }) {
  const t = getHomeWorldHeroText(locale);
  const chips: { href: string; label: string; glyph: GlyphName; accent: string }[] = [
    { href: `/${locale}/kurzy`, label: t.chips.courses, glyph: "book", accent: "#ffd17a" },
    { href: `/${locale}/stale-hry`, label: t.chips.games, glyph: "gamepad", accent: "#c2a3ef" },
    { href: `/${locale}/denni-kviz`, label: t.chips.challenges, glyph: "trophy", accent: "#91cafa" },
    { href: `/${locale}/zebricky`, label: t.chips.community, glyph: "people", accent: "#91dbbc" },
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
        {chips.map((chip) => (
          <Link key={chip.href} href={chip.href} className="uh-hero-chip" style={{ "--shortcut-accent": chip.accent } as CSSProperties}>
            <span className="uh-shortcut-icon" aria-hidden="true"><PixelGlyph name={chip.glyph} size={30} /></span>
            <span className="uh-shortcut-label">{chip.label}</span>
            <svg className="uh-shortcut-arrow" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" focusable="false"><path d="M3 8h9M8 3l5 5-5 5" /></svg>
          </Link>
        ))}
      </nav>
    </section>
  );
}
