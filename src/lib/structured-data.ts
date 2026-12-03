import type { Locale } from "@/i18n/config";
import { SITE_NAME, SITE_URL } from "@/lib/seo";

export type Crumb = { name: string; url: string };
type Node = Record<string, unknown>;

export const publisher = { "@type": "Organization", name: SITE_NAME, url: SITE_URL } as const;

export function graph(...nodes: Node[]) {
  return { "@context": "https://schema.org", "@graph": nodes };
}

export function breadcrumbList(crumbs: Crumb[]): Node {
  return {
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: c.url })),
  };
}

export function siteHome(locale: Locale): Crumb {
  return { name: SITE_NAME, url: `${SITE_URL}/${locale}` };
}

// Přehledová stránka (kategorie kurzů, seznam materiálů). Položky jsou volitelné a musí odpovídat tomu,
// co stránka bez filtrů opravdu ukazuje.
export function collectionPage(opts: {
  locale: Locale;
  name: string;
  description: string;
  url: string;
  items?: Crumb[];
}): Node {
  return {
    "@type": "CollectionPage",
    name: opts.name,
    description: opts.description,
    url: opts.url,
    inLanguage: opts.locale,
    isPartOf: { "@type": "WebSite", name: SITE_NAME, url: SITE_URL },
    ...(opts.items?.length
      ? {
          mainEntity: {
            "@type": "ItemList",
            numberOfItems: opts.items.length,
            itemListElement: opts.items.map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x.name, url: x.url })),
          },
        }
      : {}),
  };
}

// Obsah jde do <script>, proto se „<“ escapuje (stejně jako na úvodní stránce).
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
