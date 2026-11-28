"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { motion, useReducedMotion } from "motion/react";
import { prefersReducedMotion } from "@/lib/motion";

// Rychlá navigace úvodní stránky: pixelová „tlačítka levelů“ přilepená pod hlavičkou
// s klouzavým ukazatelem aktivní sekce a jemným proužkem postupu čtení.
export function HomeSectionNav({ label, items }: { label: string; items: { id: string; label: string }[] }) {
  const navRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState<string | null>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const nav = navRef.current;
    const header = document.querySelector<HTMLElement>(".site-header");
    if (!nav || !header) return;
    const sync = () => nav.style.setProperty("--hn-top", `${header.offsetHeight}px`);
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(header);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const nav = navRef.current;
    if (!nav || !items.length) return;

    const pick = () => {
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const prog = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      nav.style.setProperty("--hp-prog", prog.toFixed(4));

      if (window.innerHeight + window.scrollY >= doc.scrollHeight - 16) {
        setActive(items[items.length - 1].id);
        return;
      }
      const triggerY = (nav.getBoundingClientRect().bottom || 120) + 72;
      let current: string | null = null;
      for (const it of items) {
        const el = document.getElementById(it.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= triggerY) current = it.id;
      }
      setActive(current);
    };

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        pick();
      });
    };

    pick();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [items]);

  // Aktivní tlačítko se na úzkém displeji posune do viditelné části vodorovného pásu.
  useEffect(() => {
    if (!active) return;
    const link = navRef.current?.querySelector<HTMLElement>(`a[href="#${active}"]`);
    const list = link?.parentElement?.parentElement;
    if (!link || !list || list.scrollWidth <= list.clientWidth) return;
    const left = link.offsetLeft - (list.clientWidth - link.offsetWidth) / 2;
    list.scrollTo({ left, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }, [active]);

  const onJump = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    setActive(id);
    target.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
    window.history.replaceState(null, "", `#${id}`);
  };

  return (
    <nav ref={navRef} className="home-nav" aria-label={label}>
      <ul className="home-nav-list">
        {items.map((it) => {
          const isActive = active === it.id;
          return (
            <li key={it.id}>
              <a
                href={`#${it.id}`}
                onClick={(e) => onJump(e, it.id)}
                className="home-nav-link"
                aria-current={isActive ? "location" : undefined}
              >
                {isActive && (
                  <motion.span
                    layoutId={reduced ? undefined : "home-nav-pill"}
                    className="home-nav-pill"
                    aria-hidden
                    transition={{ type: "spring", stiffness: 420, damping: 34, mass: 0.7 }}
                  />
                )}
                <span className="home-nav-label">{it.label}</span>
              </a>
            </li>
          );
        })}
      </ul>
      <span className="home-nav-progress" aria-hidden />
    </nav>
  );
}
