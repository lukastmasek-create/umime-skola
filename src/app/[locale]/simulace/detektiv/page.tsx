import { GamePageScenery } from "@/components/arena/GamePageScenery";
import { experimentalMetadata, requireExperimentalAccess } from "@/features/experimental/gate";
import { DetectiveLoader } from "@/features/sim-detective/DetectiveLoader";
import { T } from "@/features/sim-detective/text";

export const metadata = experimentalMetadata(T.metaTitle, T.metaDescription);

export default async function DetectivePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  await requireExperimentalAccess(locale);

  return (
    <GamePageScenery variant="puzzle">
      <div className="mx-auto w-full max-w-6xl px-3 py-6 sm:px-6 sm:py-10">
        <header className="mb-6 max-w-3xl">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl" style={{ fontFamily: "var(--font-heading)" }}>
            {T.title}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[var(--muted)]">{T.lead}</p>
        </header>
        <DetectiveLoader />
      </div>
    </GamePageScenery>
  );
}
