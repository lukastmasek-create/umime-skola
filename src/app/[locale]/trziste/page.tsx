import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getPlayerMarketText } from "@/i18n/player-market";
import { PlayerMarket } from "@/components/PlayerMarket";
import { staticPageMetadata } from "@/lib/seo";
import { PageBackdrop } from "@/components/PageBackdrop";

// Samostatné okno tržiště hráčů (prodej a nákup věcí mezi hráči).
export const generateMetadata = staticPageMetadata("/trziste");

export default async function TrzistePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getPlayerMarketText(locale as Locale);
  return (
    <div className="site-page-content mx-auto max-w-6xl">
      <PageBackdrop variant="arcade" tone="dark" />
      <header className="site-page-heading text-[#fff6e2] [--muted:#d3ddf2] [--brand-500:#96aaff]">
        <h1>{t.title}</h1>
      </header>
      <PlayerMarket locale={locale as Locale} />
    </div>
  );
}
