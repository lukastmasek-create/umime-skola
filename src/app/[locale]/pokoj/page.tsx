import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getRoomText } from "@/i18n/room";
import { RoomView } from "@/components/RoomView";
import { staticPageMetadata } from "@/lib/seo";
import { PageBackdrop } from "@/components/PageBackdrop";
import "./room.css";

export const generateMetadata = staticPageMetadata("/pokoj");

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const { locale } = await params;
  const { tab } = await searchParams;
  if (!isLocale(locale)) notFound();
  const t = getRoomText(locale as Locale);

  return (
    <div className="room-page mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-10">
      <PageBackdrop variant="night-forest" tone="dark" />
      <header className="card mb-6 grid gap-2 p-5 sm:p-6">
        <h1 className="text-3xl font-bold" style={{ fontFamily: "var(--font-heading)" }}>
          {t.title}
        </h1>
        <p className="max-w-2xl text-[var(--muted)]">{t.subtitle}</p>
      </header>
      <RoomView locale={locale as Locale} initialTab={tab === "cards" ? "cards" : "room"} />
    </div>
  );
}
