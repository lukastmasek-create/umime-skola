"use client";

import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/motion";

// Vrátí ref a příznak, který se zapne jednou, když element vjede do záběru.
//
// Obsah je ze serveru vždy viditelný. Skrýt se smí jen to, co je po načtení pod okrajem okna:
// takový prvek dostane data-reveal="pending" (CSS ho drží v klidové poloze vjezdu, dokud nepřijde
// třída is-in). Když JS selže, atribut nikdy nevznikne a obsah zůstane vidět. Prvky už viditelné
// při načtení ani omezené animace se neschovávají; příznak se zapne hned.
export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const showNow = () => {
      el.removeAttribute("data-reveal");
      setShown(true);
    };
    if (typeof IntersectionObserver === "undefined" || prefersReducedMotion()) {
      const t = setTimeout(showNow, 0);
      return () => clearTimeout(t);
    }
    const top = el.getBoundingClientRect().top;
    if (top < window.innerHeight) {
      // Already on screen at hydration: never hide it again.
      const t = setTimeout(showNow, 0);
      return () => clearTimeout(t);
    }
    el.setAttribute("data-reveal", "pending");
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShown(true);
          io.disconnect();
        }
      },
      // Start slightly before the item is fully in view so the entrance finishes as it is read.
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return { ref, shown };
}
