import { requireExperimentalAccess, experimentalMetadata } from "@/features/experimental/gate";
import { BridgeGameLazy } from "@/features/sim-bridges/BridgeGameLazy";
import { T } from "@/features/sim-bridges/text";

export const metadata = experimentalMetadata(T.pageTitle, T.pageDescription);

export default async function BridgesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  await requireExperimentalAccess(locale);

  return (
    <div className="space-page min-h-screen">
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <header className="mb-5">
          <span className="inline-flex items-center rounded-md border-2 border-[var(--edge)] bg-[var(--surface)] px-2.5 py-1 text-xs font-bold uppercase tracking-widest">
            {T.experimentalBadge}
          </span>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl" style={{ fontFamily: "var(--font-heading)" }}>
            {T.pageTitle}
          </h1>
          <p className="mt-2 max-w-2xl text-[var(--muted)]">{T.intro}</p>
        </header>
        <BridgeGameLazy />
      </main>
    </div>
  );
}
