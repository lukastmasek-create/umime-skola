import { notFound } from "next/navigation";
import { PersistentGameShell } from "@/components/idle/PersistentGameShell";
import { FarmGame } from "@/components/idle/FarmGame";
import { isLocale } from "@/i18n/config";
import { idleGameMetadata } from "@/lib/game-seo";
import "@/components/idle/farm-game.css";
import "@/components/idle/farm-fullscreen.css";

export const generateMetadata = idleGameMetadata("farma");

export default async function FarmPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <PersistentGameShell locale={locale} world="farm">
      <FarmGame locale={locale} />
    </PersistentGameShell>
  );
}
