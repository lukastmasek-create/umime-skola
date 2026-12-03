import { GamePageScenery } from "@/components/arena/GamePageScenery";
import { experimentalMetadata, requireExperimentalAccess } from "@/features/experimental/gate";
import { MoleculesLoader } from "@/features/sim-molecules/MoleculesLoader";

export const metadata = experimentalMetadata("Stavebnice molekul", "Experimentální 3D simulace: skládání molekul z atomů, vazebnost a tvar podle VSEPR.");

export default async function MoleculesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  await requireExperimentalAccess(locale);
  return (
    <GamePageScenery variant="molecules" className="space-page">
      <MoleculesLoader />
    </GamePageScenery>
  );
}
