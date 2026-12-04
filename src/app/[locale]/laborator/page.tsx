import { experimentalMetadata, requireExperimentalAccess } from "@/features/experimental/gate";
import { LabLoader } from "@/features/lab/ui/LabLoader";
import { T } from "@/features/lab/text";
import { PageBackdrop } from "@/components/PageBackdrop";

export const metadata = experimentalMetadata(T.page.title, T.page.description);

export default async function LaboratorPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  await requireExperimentalAccess(locale);

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <PageBackdrop variant="blueprint" />
      <header className="mb-6 max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-widest text-[var(--muted)]">{T.page.eyebrow}</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-[var(--foreground)] sm:text-4xl" style={{ fontFamily: "var(--font-heading)" }}>
          {T.page.heading}
        </h1>
        <p className="mt-2 text-base leading-relaxed text-[var(--muted)]">{T.page.lead}</p>
      </header>
      <LabLoader />
    </main>
  );
}
