import { experimentalMetadata, requireExperimentalAccess } from "@/features/experimental/gate";
import Constellation from "@/features/constellation/Constellation";
import { buildConstellationData } from "@/features/constellation/concepts";
import { T } from "@/features/constellation/text";
import { PageBackdrop } from "@/components/PageBackdrop";

export const metadata = experimentalMetadata(T.pageTitle, T.metaDescription);

// Experimentální stránka, jen česky a jen pro oprávněné (viz src/features/experimental/README.md).
// Uzly jsou témata výukových materiálů, hrany ručně vybrané předpoklady; pokrok si klient načte z /api/exp/konstelace.
export default async function ConstellationPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  await requireExperimentalAccess(locale);
  const data = buildConstellationData();

  return (
    <main className="mx-auto max-w-6xl space-y-4 px-4 py-8 sm:px-6">
      <PageBackdrop variant="starfield" />
      <header>
        <span className="inline-block rounded-md border-2 border-[var(--edge)] px-2 py-0.5 text-xs font-bold uppercase tracking-widest">{T.experimentalBadge}</span>
        <h1 className="mt-2 text-3xl font-bold">{T.pageTitle}</h1>
        <p className="max-w-2xl text-[var(--muted)]">{T.pageLead}</p>
      </header>
      <Constellation data={data} />
    </main>
  );
}
