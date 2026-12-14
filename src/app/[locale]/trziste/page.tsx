import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { PlayerMarket } from "@/components/PlayerMarket";
import { staticPageMetadata } from "@/lib/seo";
import { PageBackdrop } from "@/components/PageBackdrop";
import "./market.css";

// Samostatné okno tržiště hráčů (prodej a nákup věcí mezi hráči).
export const generateMetadata = staticPageMetadata("/trziste");

export default async function TrzistePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <div className="player-market">
      <PageBackdrop variant="arcade" tone="dark" />
      <PlayerMarket locale={locale as Locale} />
    </div>
  );
}
