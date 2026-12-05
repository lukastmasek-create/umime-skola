import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { ProfileView } from "@/components/ProfileView";
import { ReturnNudgeSlot } from "@/components/ReturnNudge";
import "./profile.css";
import "./profile-motion.css";

const PROFILE_SCENES = [
  { scene: "river", file: "lantern-river-v1" },
  { scene: "bridge", file: "lantern-bridge-v1" },
  { scene: "lake", file: "lantern-lake-v1" },
] as const;

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <div className="profile-page">
      <div className="profile-backdrops" aria-hidden="true">
        {PROFILE_SCENES.map(({ scene, file }) => (
          <div key={scene} className="profile-backdrop" data-scene={scene}>
            <picture>
              <source media="(max-width: 639px)" type="image/avif" srcSet={`/home/profil/${file}-small.avif`} width={960} height={640} />
              <source media="(max-width: 639px)" type="image/webp" srcSet={`/home/profil/${file}-small.webp`} width={960} height={640} />
              <source type="image/avif" srcSet={`/home/profil/${file}.avif`} />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/home/profil/${file}.webp`}
                width={1536}
                height={1024}
                alt=""
                decoding="async"
                loading={scene === "river" ? "eager" : "lazy"}
                fetchPriority={scene === "river" ? "high" : "low"}
              />
            </picture>
          </div>
        ))}
      </div>
      <div className="profile-fireflies" aria-hidden="true" />
      <ReturnNudgeSlot />
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-9">
        <ProfileView locale={locale as Locale} />
      </div>
    </div>
  );
}
