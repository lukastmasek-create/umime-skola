import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { isLocale } from "@/i18n/config";
import RaceGame from "@/features/zavod-promen/RaceGame";
import { T } from "@/features/zavod-promen/text";

// Závod proměn: nezveřejněná hra jen na odkaz. Žádná navigace, sitemapa ani katalog na ni neodkazují
// a vyhledávače ji neindexují. Hra je česky, ostatní jazykové verze přesměrují na /cs.
export const metadata: Metadata = {
  title: T.pageTitle,
  description: T.metaDescription,
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false, noimageindex: true } },
};

export default async function ZavodPromenPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  if (locale !== "cs") redirect("/cs/zavod-promen");
  return <RaceGame />;
}
