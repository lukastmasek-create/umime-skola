import { notFound } from "next/navigation";
import { PersistentGameShell } from "@/components/idle/PersistentGameShell";
import { PetGame } from "@/components/idle/PetGame";
import { isLocale } from "@/i18n/config";
import { idleGameMetadata } from "@/lib/game-seo";
import "@/components/idle/orbit-companions.css";

export const generateMetadata = idleGameMetadata("mazlicci");

export default async function PetsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <PersistentGameShell locale={locale} world="pet">
      <PetGame locale={locale} />
    </PersistentGameShell>
  );
}
