import { defaultLocale, locales } from "@/i18n/config";
import { EVERGREEN_ESCAPE_ROOM_IDS, EVERGREEN_IDLE_GAME_SLUGS } from "@/lib/game-seo";
import { getMaterialSubjects, getTopics } from "@/lib/materials";
import { CZECH_GRADE_FIVE_MATH_PATH } from "@/lib/math-grade-hub";
import { SITE_URL } from "@/lib/seo";
import { CATEGORIES } from "@/lib/taxonomy";

type CourseRow = { slug: string; category: string; updatedAt: Date };

// Only public destinations. Sitemap inclusion is independent of page metadata;
// signing in, account tools, room codes and gameplay sessions are not search destinations.
const localizedPublicPaths = [
  "", "/kurzy", "/materialy", "/hrat-spolecne", "/stale-hry", "/unikovky",
  "/denni-kviz", "/zebricky", "/mapa", "/scratch", "/ucitele", "/zaci",
  "/pro", "/rodina", "/skola", "/o-nas", "/kontakt", "/ochrana-soukromi",
  "/podminky", "/zasady-cookies",
  ...EVERGREEN_IDLE_GAME_SLUGS.map((slug) => `/stale-hry/${slug}`),
  ...EVERGREEN_ESCAPE_ROOM_IDS.map((id) => `/unikovky/${id}`),
];

const xmlEntities: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" };

function escapeXml(text: string) {
  return text.replace(/[&<>"']/g, (c) => xmlEntities[c]);
}

function urlEntry(path: string, lastModified?: Date, alternateLinks = "") {
  const change = lastModified ? `<lastmod>${lastModified.toISOString()}</lastmod>` : "";
  return `<url><loc>${escapeXml(SITE_URL + path)}</loc>${change}${alternateLinks}</url>`;
}

function localizedEntries(path: string) {
  const links = [...locales, "x-default"].map((locale) => {
    const target = locale === "x-default" ? defaultLocale : locale;
    return `<xhtml:link rel="alternate" hreflang="${locale}" href="${escapeXml(`${SITE_URL}/${target}${path}`)}" />`;
  }).join("");
  return locales.map((locale) => urlEntry(`/${locale}${path}`, undefined, links));
}

function buildSitemap(courses: CourseRow[]) {
  const categoryByValue = new Map<string, string>(CATEGORIES.map((category) => [category.value, category.slug]));
  const courseEntries: string[] = [];
  const activeCategorySlugs = new Set<string>();
  for (const { category, slug, updatedAt } of courses) {
    const categorySlug = categoryByValue.get(category);
    if (!categorySlug) continue;
    activeCategorySlugs.add(categorySlug);
    courseEntries.push(urlEntry(`/cs/kurzy/${categorySlug}/${encodeURIComponent(slug)}`, updatedAt));
  }

  // This site has a published catalog. An empty result can mean a misconfigured
  // database; don't replace the submitted inventory with a misleading success.
  if (!courseEntries.length) throw new Error("Published course inventory is empty");

  const entries = [
    ...localizedPublicPaths.flatMap(localizedEntries),
    ...[...activeCategorySlugs].flatMap((slug) => localizedEntries(`/kurzy/${slug}`)),
    urlEntry(CZECH_GRADE_FIVE_MATH_PATH),
    urlEntry("/cs/code"),
  ];
  for (const subject of getMaterialSubjects()) {
    const path = `/materialy/${encodeURIComponent(subject.slug)}`;
    entries.push(...localizedEntries(path));
    // The article body is Czech even when the controls and surrounding menus are translated.
    for (const topic of getTopics(subject.slug)) {
      entries.push(urlEntry(`/cs${path}/${encodeURIComponent(topic.slug)}`));
    }
  }

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...entries,
    ...courseEntries,
    "</urlset>",
  ].join("\n");
}

export async function sitemapResponse(loadCourses: () => Promise<CourseRow[]>) {
  try {
    const courses = await loadCourses();
    return new Response(buildSitemap(courses), {
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        // Shared caches can keep serving a previously good sitemap during short outages.
        "Cache-Control": "public, max-age=300, s-maxage=3600, stale-if-error=86400",
      },
    });
  } catch (error) {
    console.error("[sitemap] Could not serve the published inventory:", error);
    return new Response("Sitemap temporarily unavailable.\n", {
      status: 503,
      headers: { "Content-Type": "text/plain; charset=utf-8", "Retry-After": "300", "Cache-Control": "no-store" },
    });
  }
}
