const fallback = '"Onest", system-ui, sans-serif';
let cached: { lang: string; family: string } | undefined;

/** Canvas cannot use var() in ctx.font. Resolve Next's Onest name and the
 * locale fallbacks once, not on every frame or measureText call. */
export function canvasFontFamily(): string {
  if (typeof document === "undefined" || typeof getComputedStyle !== "function") return fallback;
  const root = document.documentElement;
  if (cached && cached.lang === root.lang) return cached.family;
  const family = getComputedStyle(root).getPropertyValue("--font-copy").trim();
  if (!family) return fallback;
  cached = { lang: root.lang, family };
  return family;
}
