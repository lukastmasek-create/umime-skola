// Attach only to the final, solved answer. "nearest" leaves visible headings
// alone, including in fullscreen, and never moves focus off the active control.
export function revealWordFinish(node: HTMLElement | null) {
  node?.querySelector<HTMLElement>(".afb-ok .afb-head")?.scrollIntoView({
    block: "nearest",
    inline: "nearest",
    behavior: "instant",
  });
}
