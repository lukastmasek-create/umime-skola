import { GamePageScenery } from "@/components/arena/GamePageScenery";
import { experimentalMetadata, requireExperimentalAccess } from "@/features/experimental/gate";
import { CircuitLoader } from "@/features/sim-circuits/CircuitLoader";
import { T } from "@/features/sim-circuits/text";

export const metadata = experimentalMetadata(T.pageTitle, T.pageDescription);

export default async function CircuitsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  await requireExperimentalAccess(locale);
  return (
    <GamePageScenery variant="circuits">
      <div className="mx-auto w-full max-w-7xl px-3 py-6 sm:px-6 sm:py-10">
        <h1 className="text-3xl font-bold sm:text-4xl">{T.heading}</h1>
        <p className="mt-2 max-w-3xl text-[var(--muted)]">{T.intro}</p>
        <div className="mt-6">
          <CircuitLoader />
        </div>
      </div>
    </GamePageScenery>
  );
}
