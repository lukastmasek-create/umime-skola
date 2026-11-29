/** Přečte nastavení "omezit pohyb". Volá se jen v prohlížeči (stránka se renderuje bez SSR). */
export function prefersReducedMotion(): boolean {
  try {
    return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}
