// Omezení pohybu: systémové „omezit pohyb“ nebo přepínač Animace v Nastavení (atribut data-motion="off" na <html>,
// nastavuje ho theme-init-script z localStorage).
export function prefersReducedMotion(systemMotion?: MediaQueryList): boolean {
  if (typeof window === "undefined") return false;
  return document.documentElement.dataset.motion === "off" || (systemMotion ?? window.matchMedia("(prefers-reduced-motion: reduce)")).matches;
}

// Shared timings for interactive UI; decorative/game animations keep their own rhythm.
export const motionTokens = {
  duration: { fast: 0.18, normal: 0.28, slow: 0.46 },
  easing: { smooth: [0.22, 1, 0.36, 1] as const },
  distance: { sm: 10 },
  scale: { subtle: 0.985 },
};

export function popupMotion(reduced: boolean) {
  return {
    initial: { opacity: 0, y: reduced ? 0 : -motionTokens.distance.sm, scale: reduced ? 1 : motionTokens.scale.subtle },
    animate: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, y: reduced ? 0 : -motionTokens.distance.sm / 2, scale: reduced ? 1 : motionTokens.scale.subtle,
      transition: { duration: reduced ? 0 : motionTokens.duration.fast } },
    transition: { duration: reduced ? 0 : motionTokens.duration.normal, ease: motionTokens.easing.smooth },
  };
}
