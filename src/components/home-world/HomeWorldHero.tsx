import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { getHomeWorldHeroText } from "@/i18n/home-world-hero";
import { HeroActions } from "./HeroActions";
import { PixelGlyph, type GlyphName } from "./PixelGlyph";
import { HeroFireflies, HeroScenery } from "./HomeWorldScenery";
import "./hero.css";

// Ilustrovaný úvod nové úvodní stránky: celoplošná pixelová scéna, znak, nadpis, stuha, popis,
// dvě hlavní tlačítka a čtyři rychlé odkazy. Obrázek je čistě dekorativní (bez textu).
export function HomeWorldHero({ locale }: { locale: Locale }) {
  const t = getHomeWorldHeroText(locale);
  const chips: { href: string; label: string; glyph: GlyphName; swap?: Record<string, string> }[] = [
    { href: `/${locale}/kurzy`, label: t.chips.courses, glyph: "bolt" },
    { href: `/${locale}/stale-hry`, label: t.chips.games, glyph: "gamepad" },
    { href: `/${locale}/denni-kviz`, label: t.chips.challenges, glyph: "trophy" },
    { href: `/${locale}/zebricky`, label: t.chips.community, glyph: "people", swap: { p: "P" } },
  ];

  return (
    <section className="uh-hero" aria-labelledby="uh-hero-title">
      <div className="uh-hero-art" aria-hidden="true">
        {/* Kamera: obrázek + vrstva svázaná s jeho ořezem; posouvá ji paralaxa (HomeWorldFx). */}
        <div className="uh-scn-cam">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="uh-hero-img uh-pixel"
            src="/home/ucime/hero-full.webp"
            srcSet="/home/ucime/hero-960.webp 960w, /home/ucime/hero-full.webp 1672w"
            sizes="100vw"
            width={1672}
            height={941}
            alt=""
            fetchPriority="high"
            decoding="async"
          />
          <HeroScenery />
        </div>
        <span className="uh-hero-shade" />
        <HeroFireflies />
      </div>

      <div className="uh-hero-content uh-wrap">
        <PixelGlyph name="emblem" size={110} className="uh-hero-emblem" />
        <h1 id="uh-hero-title" className="uh-hero-title">{t.title}</h1>
        <p className="uh-hero-ribbon"><span>{t.ribbon}</span></p>
        <p className="uh-hero-desc">{t.description}</p>
        <HeroActions locale={locale} text={{ join: t.join, profile: t.profile, start: t.start }} />
        <nav className="uh-hero-chips" aria-label={t.chipsLabel}>
          {chips.map((c) => (
            <Link key={c.href} href={c.href} className="uh-hero-chip">
              <PixelGlyph name={c.glyph} size={22} swap={c.swap} />
              <span>{c.label}</span>
            </Link>
          ))}
        </nav>
      </div>
    </section>
  );
}
