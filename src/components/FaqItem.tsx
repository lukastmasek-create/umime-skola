"use client";

import { useRef, type CSSProperties, type MouseEvent } from "react";
import { prefersReducedMotion } from "@/lib/motion";
import styles from "./FaqItem.module.css";

// Položka FAQ: nativní <details> (funguje i bez JS, čtečky ji znají), jen s plynulou animací výšky.
// Při kliknutí se výška animuje přes Web Animations API, odpověď se zároveň prolne a značka/šipka se otočí.
export function FaqItem({
  q,
  a,
  variant = "default",
  style,
}: {
  q: string;
  a: string;
  variant?: "default" | "home";
  style?: CSSProperties;
}) {
  const el = useRef<HTMLDetailsElement>(null);
  const body = useRef<HTMLParagraphElement>(null);
  const anim = useRef<Animation | null>(null);
  const fade = useRef<Animation | null>(null);

  const closedHeight = (d: HTMLDetailsElement, summary: HTMLElement) => {
    const cs = getComputedStyle(d);
    return (
      summary.offsetHeight +
      parseFloat(cs.paddingTop) +
      parseFloat(cs.paddingBottom) +
      parseFloat(cs.borderTopWidth) +
      parseFloat(cs.borderBottomWidth)
    );
  };

  const clearAnimation = () => {
    const active = anim.current;
    anim.current = null;
    // A canceled animation must not clear the state of its replacement.
    if (active) {
      active.onfinish = null;
      active.cancel();
    }
    fade.current?.cancel();
    fade.current = null;
  };

  const finish = (d: HTMLDetailsElement, open: boolean) => {
    d.open = open;
    d.removeAttribute("data-closing");
    clearAnimation();
    d.style.height = d.style.overflow = "";
  };

  const run = (d: HTMLDetailsElement, from: number, to: number, open: boolean) => {
    d.style.overflow = "hidden";
    d.style.height = `${from}px`;
    // otevření má jemný pružný dojezd, zavření je klidné
    anim.current = d.animate(
      { height: [`${from}px`, `${to}px`] },
      {
        duration: open ? 440 : 300,
        easing: open ? "cubic-bezier(0.22, 1, 0.36, 1)" : "cubic-bezier(0.32, 0, 0.2, 1)",
      },
    );
    fade.current =
      body.current?.animate(
        open
          ? [
              { opacity: 0, transform: "translateY(-6px)" },
              { opacity: 1, transform: "none" },
            ]
          : [
              { opacity: 1, transform: "none" },
              { opacity: 0, transform: "translateY(-6px)" },
            ],
        { duration: open ? 320 : 200, delay: open ? 60 : 0, easing: "ease-out", fill: "both" },
      ) ?? null;
    anim.current.onfinish = () => finish(d, open);
  };

  const onClick = (e: MouseEvent<HTMLElement>) => {
    const d = el.current;
    if (!d) return;
    const open = !d.open || d.hasAttribute("data-closing");
    if (prefersReducedMotion() || typeof d.animate !== "function") {
      // Let the browser toggle normally unless an animation kept the old state open.
      if (anim.current) {
        e.preventDefault();
        finish(d, open);
      }
      return;
    }

    e.preventDefault();
    const summary = e.currentTarget;
    const from = d.offsetHeight;
    clearAnimation();
    if (open) {
      d.removeAttribute("data-closing");
      d.open = true;
      const to = d.scrollHeight + parseFloat(getComputedStyle(d).borderTopWidth) * 2;
      run(d, from, Math.max(to, from), true);
    } else {
      d.setAttribute("data-closing", "");
      run(d, from, closedHeight(d, summary), false);
    }
  };

  const isHome = variant === "home";

  return (
    <details ref={el} className={`${isHome ? "home-faq-item" : "faq-item"} ${styles.disclosure}`} style={style}>
      <summary onClick={onClick}>
        <span>{q}</span>
        {isHome ? (
          <span className="home-faq-mark" aria-hidden />
        ) : (
          <svg className="faq-chev" viewBox="0 0 20 20" width="20" height="20" aria-hidden focusable="false">
            <path d="M5 8l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </summary>
      <p ref={body} className={isHome ? "home-faq-a" : "faq-a"}>
        {a}
      </p>
    </details>
  );
}
