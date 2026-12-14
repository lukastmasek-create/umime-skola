import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { SanctuaryProfile } from "@/components/sanctuary/SanctuaryProfile";
import { ReturnNudgeSlot } from "@/components/ReturnNudge";
import "./profile.css";
import "./profile-motion.css";
import "./sanctuary.css";
import "./profile-depth.css";
import "./tasks.css";
import "./profile-corners.css";

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  // Profil má vlastní temný vzhled bez ohledu na světlý motiv webu (viz docs/SANCTUARY.md).
  return (
    <div className="profile-page sx">
      <ReturnNudgeSlot />
      <SanctuaryProfile locale={locale as Locale} />
    </div>
  );
}
