import { GamePageScenery } from "@/components/arena/GamePageScenery";
import { experimentalMetadata, requireExperimentalAccess } from "@/features/experimental/gate";
import { MachinesLoader } from "@/features/sim-machines/MachinesLoader";

export const metadata = experimentalMetadata("Stavebnice strojů", "Experimentální 3D simulace: motor, převodovka, hodiny a převody kola, sestavování a hledání závad.");

export default async function MachinesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  await requireExperimentalAccess(locale);
  return (
    <GamePageScenery variant="blocks" className="space-page">
      <MachinesLoader />
    </GamePageScenery>
  );
}
