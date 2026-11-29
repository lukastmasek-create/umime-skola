import { experimentalMetadata, requireExperimentalAccess } from "@/features/experimental/gate";
import { NetworkLoader } from "@/features/sim-network/NetworkLoader";
import { NT } from "@/features/sim-network/text";

export const metadata = experimentalMetadata(NT.pageTitle, NT.pageDescription);

export default async function NetworkPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  await requireExperimentalAccess(locale);
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-bold sm:text-4xl">{NT.heading}</h1>
      <p className="mt-2 max-w-3xl text-[var(--muted)]">{NT.intro}</p>
      <div className="mt-6">
        <NetworkLoader />
      </div>
    </div>
  );
}
