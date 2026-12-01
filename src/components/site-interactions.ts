const ACTION = "a[href], button, summary, input:is([type=button], [type=submit], [type=reset], [type=image]), [role=button], [role=tab], [role=menuitem]";
const EXCLUDED = ":disabled, [aria-disabled=true], [inert], [data-no-motion-feedback], [contenteditable=true]";
const MAX_BURSTS = 4;
const SPRING_EASE = "cubic-bezier(.22, 1, .36, 1)";

function actionAt(target: EventTarget | null) {
  if (!(target instanceof Element)) return null;
  const action = target.closest(ACTION);
  return action instanceof HTMLElement && !action.closest(EXCLUDED) ? action : null;
}

function hasControlSurface(action: HTMLElement, style: CSSStyleDeclaration) {
  return !action.matches("a") || action.hasAttribute("role") || !["inline", "contents"].includes(style.display);
}

export function startSiteInteractions() {
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const animations = new Map<HTMLElement, Animation>();
  const bursts = new Map<HTMLElement, number>();

  function animate(action: HTMLElement, keyframes: Keyframe[], duration: number) {
    if (typeof action.animate !== "function") return;
    animations.get(action)?.cancel();
    // Add to the control's own transforms (including Framer Motion and drag handles).
    const animation = action.animate(keyframes, { duration, composite: "add" });
    animations.set(action, animation);
    const clear = () => {
      if (animations.get(action) === animation) animations.delete(action);
    };
    animation.addEventListener("finish", clear, { once: true });
    animation.addEventListener("cancel", clear, { once: true });
  }

  function onHover(event: PointerEvent) {
    if (event.pointerType !== "mouse" || !finePointer.matches || event.buttons) return;
    const action = actionAt(event.target);
    if (!action || (event.relatedTarget instanceof Node && action.contains(event.relatedTarget))) return;
    if (!hasControlSurface(action, getComputedStyle(action))) return;
    animate(action, [
      { transform: "scale(1)", easing: SPRING_EASE },
      { transform: "scale(1.035)", offset: .42, easing: SPRING_EASE },
      { transform: "scale(1)" },
    ], 340);
  }

  function removeBurst(burst: HTMLElement) {
    window.clearTimeout(bursts.get(burst));
    bursts.delete(burst);
    burst.remove();
  }

  function onClick(event: MouseEvent) {
    if (!event.isTrusted || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const action = actionAt(event.target);
    if (!action) return;
    const style = getComputedStyle(action);
    const hasSurface = hasControlSurface(action, style);
    // Keyboard and assistive activation have no pointer coordinates.
    const rect = event.detail === 0 ? action.getBoundingClientRect() : null;
    const x = rect ? rect.left + rect.width / 2 : event.clientX;
    const y = rect ? rect.top + rect.height / 2 : event.clientY;
    if (hasSurface && style.display !== "contents") {
      animate(action, [
        { transform: "scale(.955, .92) translateY(2px)", easing: SPRING_EASE },
        { transform: "scale(1.024, 1.032)", offset: .44, easing: SPRING_EASE },
        { transform: "scale(.994, .99)", offset: .73, easing: SPRING_EASE },
        { transform: "scale(1)" },
      ], 330);
    }
    // A native modal sits in the browser's top layer. Its controls still get the rebound.
    if (action.closest("dialog:modal") || x < 0 || x > window.innerWidth || y < 0 || y > window.innerHeight) return;

    const oldest = bursts.keys().next().value;
    if (bursts.size >= MAX_BURSTS && oldest) removeBurst(oldest);

    const burst = document.createElement("span");
    burst.className = "site-click-burst";
    burst.setAttribute("aria-hidden", "true");
    burst.style.left = `${x}px`;
    burst.style.top = `${y}px`;
    const color = style.getPropertyValue("--motion-accent").trim();
    if (color) burst.style.setProperty("--motion-accent", color);
    if (hasSurface) {
      for (let i = 0; i < 6; i++) burst.appendChild(document.createElement("i"));
    }
    document.body.appendChild(burst);
    bursts.set(burst, window.setTimeout(() => removeBurst(burst), 550));
  }

  // Capture lets controls keep their own event handlers and propagation rules.
  window.addEventListener("pointerover", onHover, { capture: true, passive: true });
  window.addEventListener("click", onClick, { capture: true, passive: true });
  return () => {
    window.removeEventListener("pointerover", onHover, true);
    window.removeEventListener("click", onClick, true);
    for (const animation of animations.values()) animation.cancel();
    animations.clear();
    for (const burst of bursts.keys()) removeBurst(burst);
  };
}
