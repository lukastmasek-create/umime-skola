import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FeatureStudio } from "@/components/feature-studio/FeatureStudio";
import { FEATURE_BY_ID, FEATURE_IDS, isFeatureId } from "@/lib/feature-studio/features";
import { isLocale } from "@/i18n/config";

export function generateStaticParams() {
  return FEATURE_IDS.map((feature) => ({ feature }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; feature: string }> }): Promise<Metadata> {
  const { locale, feature } = await params;
  if (!isLocale(locale) || locale !== "cs" || !isFeatureId(feature)) return { title: "404", robots: { index: false, follow: false } };
  const meta = FEATURE_BY_ID[feature];
  return {
    title: meta.title,
    description: meta.description,
    robots: { index: false, follow: false, googleBot: { index: false, follow: false, noimageindex: true, "max-image-preview": "none" } },
  };
}

export default async function UnlistedFeaturePage({ params }: { params: Promise<{ locale: string; feature: string }> }) {
  const { locale, feature } = await params;
  if (!isLocale(locale) || locale !== "cs" || !isFeatureId(feature)) notFound();
  return <FeatureStudio key={feature} feature={feature} locale={locale} />;
}
