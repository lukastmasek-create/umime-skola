import Link from "next/link";
import type { CSSProperties } from "react";
import { getDictionary } from "@/i18n/dictionaries";
import { getHomeJourneyText } from "@/i18n/home-journey";
import type { Locale } from "@/i18n/config";
import { CATEGORIES } from "@/lib/taxonomy";
import { PixelGlyph, type GlyphName } from "./PixelGlyph";

const GLYPHS: GlyphName[] = ["book", "globe", "bolt", "trophy", "quill"];
const ART = ["school", "academy", "exams", "trophy"];
const COLORS = ["#8ce4c5", "#99c9ff", "#ffc86a", "#d5b6ff", "#ffb4a1"];

export function HomeWorldPaths({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const t = getHomeJourneyText(locale);
  const paths = [...CATEGORIES.map((category) => ({ slug: category.slug, label: dict.categories[category.slug].label })), { slug: "sablony", label: dict.templates.title }];
  return (
    <section id="stupne" className="journey-paths uh-wrap" aria-labelledby="journey-path-title">
      <div className="journey-section-intro">
        <h2 className="uh-h2" id="journey-path-title">{t.paths}</h2>
      </div>
      <nav className="journey-path-grid" aria-labelledby="journey-path-title">
        {paths.map((path, i) => (
          <Link className="journey-path" href={`/${locale}/kurzy/${path.slug}`} key={path.slug} style={{ "--path-color": COLORS[i] } as CSSProperties}>
            {i < 4 ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={`/home/reference/${ART[i]}.webp`} width={384} height={341} alt="" loading="lazy" decoding="async" />
            ) : <PixelGlyph name={GLYPHS[i]} size={36} />}
            <span>{path.label}</span>
            <svg width="12" height="14" viewBox="0 0 12 14" fill="currentColor" aria-hidden="true" shapeRendering="crispEdges"><path d="M2 1h3v3H2zM5 4h3v3H5zM8 7H5v3h3zM5 10H2v3h3z" /></svg>
          </Link>
        ))}
      </nav>
    </section>
  );
}
