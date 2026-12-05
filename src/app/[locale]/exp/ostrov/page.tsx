import { experimentalMetadata, requireExperimentalAccess } from "@/features/experimental/gate";
import { IslandLoader } from "@/features/island/IslandLoader";

export const metadata = experimentalMetadata(
  "Lucerna — Ostrov poznání",
  "Soukromá výprava za světlem: objevování ostrova, pěstování, tvoření a učení v jednom světě.",
);

export default async function IslandPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const { userId } = await requireExperimentalAccess(locale);
  return <IslandLoader userKey={userId ?? "local"} serverPersistence={!!userId} />;
}
