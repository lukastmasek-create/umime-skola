import type { Metadata } from "next";
import { getSocialText } from "@/i18n/sanctuary-social";
import { isLocale } from "@/i18n/config";

// Veřejný profil se nesmí indexovat. Titulek je pro všechny odkazy stejný, takže neprozradí, jestli profil existuje.
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const robots = { index: false, follow: false, nocache: true };
  if (!isLocale(locale)) return { robots };
  return { title: getSocialText(locale).publicPageTitle, robots };
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
