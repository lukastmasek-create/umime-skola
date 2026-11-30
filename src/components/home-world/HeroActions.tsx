import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { HomeWorldHeroText } from "@/i18n/home-world-hero";
import { PixelGlyph } from "./PixelGlyph";
import { getHomeJourneyText } from "@/i18n/home-journey";

// Pixelový trojúhelník „přehrát“ (schodovité hrany, tmavý obrys).
function PlayIcon() {
  return (
    <svg className="uh-hero-btn-ico" width={30} height={30} viewBox="0 0 10 10" shapeRendering="crispEdges" aria-hidden="true" focusable="false">
      <path fill="#1a1033" d="M1 0h3v1h1v1h1v1h1v1h1v2H7v1H6v1H5v1H4v1H1z" />
      <path fill="#fff3d6" d="M2 1h1v1h1v1h1v1h1v2H5v1H4v1H3v1H2z" />
    </svg>
  );
}

// Dvě hlavní tlačítka hrdiny: připojení ke hře je dostupné i bez účtu.
export function HeroActions({ locale, text }: { locale: Locale; text: Pick<HomeWorldHeroText, "joinGame"> }) {
  const journey = getHomeJourneyText(locale);

  return (
    <div className="uh-hero-actions">
      <Link href={`/${locale}/kurzy`} className="uh-hero-btn uh-hero-btn--gold">
        <PlayIcon />
        <span className="uh-hero-btn-txt">
          <span className="uh-hero-btn-label">{journey.explore}</span>
          <span className="uh-hero-btn-sub">{journey.exploreHint}</span>
        </span>
      </Link>
      <Link href={`/${locale}/hrat-spolecne`} className="uh-hero-btn uh-hero-btn--violet">
        <span className="uh-hero-btn-ico" aria-hidden="true">
          <PixelGlyph name="people" size={30} swap={{ p: "P" }} />
        </span>
        <span className="uh-hero-btn-txt">
          <span className="uh-hero-btn-label">{text.joinGame.label}</span>
          <span className="uh-hero-btn-sub">{text.joinGame.sub}</span>
        </span>
      </Link>
    </div>
  );
}
