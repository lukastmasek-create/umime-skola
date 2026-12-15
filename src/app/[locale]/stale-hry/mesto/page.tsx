import { notFound } from "next/navigation";
import { PersistentGameShell } from "@/components/idle/PersistentGameShell";
import { CityGame } from "@/components/idle/CityGame";
import { isLocale } from "@/i18n/config";
import { idleGameMetadata } from "@/lib/game-seo";
import "@/components/idle/orbit-companions.css";
import "@/components/idle/city-game.css";

export const generateMetadata = idleGameMetadata("mesto");

export default async function CityPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <PersistentGameShell locale={locale} world="city">
      <CityGame locale={locale} />
    </PersistentGameShell>
  );
}
