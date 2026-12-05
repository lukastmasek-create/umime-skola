import { notFound } from "next/navigation";
import { GameLibraryNav } from "@/components/GameLibraryNav";
import { LiveHome } from "@/components/live/LiveHome";
import { FullscreenFrame } from "@/components/FullscreenFrame";
import { ReturnNudgeSlot } from "@/components/ReturnNudge";
import { isLocale } from "@/i18n/config";
import { staticPageMetadata } from "@/lib/seo";

export const generateMetadata = staticPageMetadata("/hrat-spolecne");

export default async function PlayTogetherPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <div className="game-library-together">
      <ReturnNudgeSlot />
      <FullscreenFrame locale={locale} toolbar={<GameLibraryNav locale={locale} current="hrat-spolecne" />}>
        <LiveHome locale={locale} />
      </FullscreenFrame>
    </div>
  );
}
