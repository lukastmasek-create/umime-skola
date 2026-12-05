import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { PublicProfileView } from "./PublicProfileView";
import "../../profil/sanctuary.css";
import "@/components/sanctuary/social.css";

// Stránka nic nenačítá na serveru: data si bere klient z /api/verejny-profil/[slug] (404 pro neexistující,
// soukromý i vypnutý profil je stejné), takže HTML je pro všechny odkazy totožné.
export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  return <PublicProfileView locale={locale} slug={slug} />;
}
