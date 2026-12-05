import { notFound } from "next/navigation";
import { experimentalMetadata } from "@/features/experimental/gate";
import { isLocale } from "@/i18n/config";
import { PageBackdrop } from "@/components/PageBackdrop";
import { VoxelTransitionLink } from "@/components/VoxelTransitionLink";

// Unlisted test page: reachable only by its URL (not in navigation or the sitemap, never indexed).
export const metadata = experimentalMetadata("Voxelový přechod – test", "Testovací stránka přechodu mezi stránkami.");

const DESTINATIONS = [
  { path: "", cs: "Domů", en: "Home" },
  { path: "/kurzy", cs: "Kurzy", en: "Courses" },
  { path: "/obchod", cs: "Obchod", en: "Shop" },
  { path: "/zebricky", cs: "Žebříčky", en: "Leaderboards" },
  { path: "/mapa", cs: "Mapa", en: "Map" },
  { path: "/profil", cs: "Profil", en: "Profile" },
] as const;

export default async function VoxelTransitionTestPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const cs = locale === "cs";

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
      <PageBackdrop variant="blueprint" />
      <header className="mb-8 max-w-3xl">
        <p className="type-caps font-bold text-[var(--muted)]">
          {cs ? "Test · neveřejné" : "Test · unlisted"}
        </p>
        <h1 className="type-h1 mt-1 text-[var(--foreground)]" style={{ fontFamily: "var(--font-display)" }}>
          {cs ? "Voxelový přechod" : "Voxel transition"}
        </h1>
        <p className="type-lead mt-2 text-[var(--muted)]">
          {cs
            ? "Klikni na cíl: stránka se rozpadne na kostičky a ty se poskládají do stránky, kam jdeš."
            : "Pick a destination: this page breaks into cubes that land as the page you are going to."}
        </p>
      </header>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {DESTINATIONS.map((d) => (
          <li key={d.path}>
            <VoxelTransitionLink
              href={`/${locale}${d.path}`}
              className="card flex min-h-[96px] items-center justify-between gap-3 rounded-2xl border-2 border-[var(--edge)] bg-[var(--surface)] px-5 py-4 text-[var(--foreground)] no-underline"
            >
              <span className="type-h3" style={{ fontFamily: "var(--font-display)" }}>{cs ? d.cs : d.en}</span>
              <span aria-hidden="true" className="type-h4">→</span>
            </VoxelTransitionLink>
          </li>
        ))}
      </ul>
    </main>
  );
}
