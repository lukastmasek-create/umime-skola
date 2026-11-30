"use client";

import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { HomeWorldHeroText } from "@/i18n/home-world-hero";
import { useAccount } from "@/lib/use-account";
import { HomeWorldJuice } from "./HomeWorldJuice";
import { PixelGlyph } from "./PixelGlyph";

// Pixelový trojúhelník „přehrát“ (schodovité hrany, tmavý obrys).
function PlayIcon() {
  return (
    <svg className="uh-hero-btn-ico" width={30} height={30} viewBox="0 0 10 10" shapeRendering="crispEdges" aria-hidden="true" focusable="false">
      <path fill="#1a1033" d="M1 0h3v1h1v1h1v1h1v1h1v2H7v1H6v1H5v1H4v1H1z" />
      <path fill="#fff3d6" d="M2 1h1v1h1v1h1v1h1v2H5v1H4v1H3v1H2z" />
    </svg>
  );
}

// Dvě hlavní tlačítka hrdiny. Dokud není známo, zda je uživatel přihlášený, zobrazí se verze pro hosta
// (stejné rozměry), aby se rozložení neposouvalo. Obal .uh-hero-slot nese auru a pohupování,
// .uh-hero-sheen přejíždějící odlesk. HomeWorldJuice přidá efekty kliknutí a naklápění pro celou stránku.
export function HeroActions({ locale, text }: { locale: Locale; text: Pick<HomeWorldHeroText, "join" | "profile" | "start"> }) {
  const [account] = useAccount();
  const loggedIn = account?.loggedIn === true;
  const primary = loggedIn
    ? { href: `/${locale}/profil`, ...text.profile }
    : { href: `/${locale}/prihlaseni`, ...text.join };

  return (
    <div className="uh-hero-actions">
      <HomeWorldJuice />
      <span className="uh-hero-slot uh-hero-slot--violet">
        <Link href={primary.href} className="uh-hero-btn uh-hero-btn--violet">
          <span className="uh-hero-sheen" aria-hidden="true" />
          <span className="uh-hero-btn-ico" aria-hidden="true">
            <PixelGlyph name="people" size={30} swap={{ p: "P" }} />
          </span>
          <span className="uh-hero-btn-txt">
            <span className="uh-hero-btn-label">{primary.label}</span>
            <span className="uh-hero-btn-sub">{primary.sub}</span>
          </span>
        </Link>
      </span>
      <span className="uh-hero-slot uh-hero-slot--gold">
        <Link href={`/${locale}/kurzy`} className="uh-hero-btn uh-hero-btn--gold">
          <span className="uh-hero-sheen" aria-hidden="true" />
          <PlayIcon />
          <span className="uh-hero-btn-txt">
            <span className="uh-hero-btn-label">{text.start.label}</span>
            <span className="uh-hero-btn-sub">{text.start.sub}</span>
          </span>
        </Link>
      </span>
    </div>
  );
}
