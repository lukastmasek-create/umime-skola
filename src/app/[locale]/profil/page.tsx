import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { ProfileView } from "@/components/ProfileView";
import "./profile.css";
import "./profile-motion.css";

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <div className="profile-page">
      <picture className="profile-backdrop" aria-hidden="true">
        <source media="(max-width: 639px)" srcSet="/home/profil/lantern-river-v1-small.webp" width={960} height={640} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/home/profil/lantern-river-v1.webp" width={1536} height={1024} alt="" decoding="async" fetchPriority="high" />
      </picture>
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-9">
        <ProfileView locale={locale as Locale} />
      </div>
    </div>
  );
}
