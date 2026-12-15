import { prisma } from "@/lib/prisma";
import { sitemapResponse } from "@/lib/sitemap-response";

// Read the published catalog in the running Worker, not during the build.
export const dynamic = "force-dynamic";

export function GET() {
  return sitemapResponse(() => prisma.course.findMany({
    where: { published: true },
    orderBy: { slug: "asc" },
    select: { slug: true, category: true, updatedAt: true },
  }));
}
