import { experimentalMetadata, requireExperimentalAccess } from "@/features/experimental/gate";
import Encyclopedia3D from "@/features/encyclopedia3d/Encyclopedia3D";
import { UI } from "@/features/encyclopedia3d/text";
import { PageBackdrop } from "@/components/PageBackdrop";

export const metadata = experimentalMetadata(UI.pageTitle, UI.metaDescription);

// Experimentální stránka, jen česky a jen pro oprávněné (viz src/features/experimental/README.md).
export default async function Encyclopedia3DPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  await requireExperimentalAccess(locale);

  return (
    <main className="mx-auto max-w-6xl space-y-4 px-4 py-8 sm:px-6">
      <PageBackdrop variant="blueprint" />
      <header>
        <span className="inline-block rounded-md border-2 border-[var(--edge)] px-2 py-0.5 text-xs font-bold uppercase tracking-widest">{UI.experimentalBadge}</span>
        <h1 className="mt-2 text-3xl font-bold">{UI.pageTitle}</h1>
        <p className="max-w-2xl text-[var(--muted)]">{UI.pageLead}</p>
      </header>
      <Encyclopedia3D />
    </main>
  );
}
