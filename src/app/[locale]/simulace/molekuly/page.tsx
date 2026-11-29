import { experimentalMetadata, requireExperimentalAccess } from "@/features/experimental/gate";
import { MoleculesLoader } from "@/features/sim-molecules/MoleculesLoader";

export const metadata = experimentalMetadata("Stavebnice molekul", "Experimentální 3D simulace: skládání molekul z atomů, vazebnost a tvar podle VSEPR.");

export default async function MoleculesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  await requireExperimentalAccess(locale);
  return (
    <div className="space-page">
      <MoleculesLoader />
    </div>
  );
}
