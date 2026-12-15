import { notFound } from "next/navigation";
import { PersistentGameShell } from "@/components/idle/PersistentGameShell";
import { EconomyGame } from "@/components/idle/EconomyGame";
import { EconomyTicker } from "@/components/EconomyTicker";
import { isLocale } from "@/i18n/config";
import { idleGameMetadata } from "@/lib/game-seo";
import "@/components/idle/orbit-companions.css";
import "@/components/idle/economy-game.css";

export const generateMetadata = idleGameMetadata("ekonomika");

export default async function EconomyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <PersistentGameShell locale={locale} world="economy">
      <EconomyTicker locale={locale} inGame />
      <EconomyGame locale={locale} />
    </PersistentGameShell>
  );
}
