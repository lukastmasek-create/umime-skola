import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { isLocale } from "@/i18n/config";
import VoxelArena from "@/features/voxel-arena/VoxelArena";
import { MODES } from "@/features/voxel-arena/game";

export const metadata: Metadata = {
  title: MODES.archery.title,
  description: MODES.archery.description,
  robots: { index: false, follow: false },
};

export default async function ArcheryPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  if (locale !== "cs") redirect("/cs/lukostrelba");
  return <VoxelArena mode="archery" />;
}
