import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getSocialText } from "@/i18n/social";
import { SocialView } from "@/components/SocialView";
import { staticPageMetadata } from "@/lib/seo";
import { PageBackdrop } from "@/components/PageBackdrop";

export const generateMetadata = staticPageMetadata("/parta");

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getSocialText(locale as Locale);

  return (
    <div className="site-page-content mx-auto max-w-4xl">
      <PageBackdrop variant="meadow-dawn" tone="dark" />
      <header className="site-page-heading text-[#fff6e2] [--muted:#d3ddf2] [--brand-500:#96aaff]">
        <h1>{t.title}</h1>
        <p>{t.subtitle}</p>
      </header>
      <SocialView locale={locale as Locale} />
    </div>
  );
}
