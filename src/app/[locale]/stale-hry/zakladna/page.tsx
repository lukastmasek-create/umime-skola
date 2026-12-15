import { notFound } from "next/navigation";
import { PersistentGameShell } from "@/components/idle/PersistentGameShell";
import { BaseGame } from "@/components/idle/BaseGame";
import { isLocale } from "@/i18n/config";
import { idleGameMetadata } from "@/lib/game-seo";
import "@/components/idle/orbit-companions.css";

export const generateMetadata = idleGameMetadata("zakladna");

export default async function BasePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <PersistentGameShell locale={locale} world="base">
      <BaseGame locale={locale} />
    </PersistentGameShell>
  );
}
