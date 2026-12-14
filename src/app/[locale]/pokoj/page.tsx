import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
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
  const initialTab = tab === "cards" ? "cards" : "room";

  return (
    <div className="room-page">
      <PageBackdrop variant="night-forest" tone="dark" />
      <RoomView key={initialTab} locale={locale} initialTab={initialTab} />
    </div>
  );
}
