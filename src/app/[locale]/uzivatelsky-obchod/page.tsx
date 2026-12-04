import { notFound } from "next/navigation";
import { MarketWorld } from "@/components/MarketWorld";
import { ShopView } from "@/components/ShopView";
import { isLocale, type Locale } from "@/i18n/config";
import { staticPageMetadata } from "@/lib/seo";
import { PageBackdrop } from "@/components/PageBackdrop";

export const generateMetadata = staticPageMetadata("/uzivatelsky-obchod");

export default async function MarketplacePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ seznam?: string; svet?: string; film?: string }>;
}) {
  const { locale } = await params;
  const { seznam, svet, film } = await searchParams;
  if (!isLocale(locale)) notFound();

  // Hlavní je prostředí (přístav); klasický seznam zboží zůstává pod odkazem ?seznam=1 pro dárky a balíčky.
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16">
      <PageBackdrop variant="arcade" />
      {seznam ? <ShopView locale={locale as Locale} /> : <MarketWorld locale={locale as Locale} initialWorld={svet === "space" || svet === "pirate" || svet === "forest" || svet === "castle" || svet === "sea" ? svet : undefined} film={film === "1"} />}
    </div>
  );
}
