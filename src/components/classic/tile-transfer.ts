import { motionTokens, prefersReducedMotion } from "@/lib/motion";

const transfers = new WeakMap<HTMLElement, Animation>();

/** Move the real destination tile from the player's last position without
 * delaying scoring or keeping an extra interactive copy on the board. */
export function animateTileTransfer(from: DOMRect | undefined, target: HTMLElement | null | undefined) {
  if (!from || !target || prefersReducedMotion() || !target.animate) return;
  transfers.get(target)?.cancel();
  const to = target.getBoundingClientRect();
  const x = from.left + (from.width - to.width) / 2;
  const y = from.top + (from.height - to.height) / 2;
  const dx = x - to.left;
  const dy = y - to.top;
  if (!to.width || !to.height || Math.hypot(dx, dy) < 2) return;
  const animation = target.animate(
    [
      { translate: `${dx}px ${dy}px`, zIndex: "2" },
      { translate: "0px 0px", zIndex: "2" },
    ],
    { duration: motionTokens.duration.fast * 1000, easing: `cubic-bezier(${motionTokens.easing.smooth.join(",")})` },
  );
  transfers.set(target, animation);
}
