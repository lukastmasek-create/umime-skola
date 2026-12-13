"use client";

import { startTransition, useCallback, useEffect, useOptimistic, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { prefersReducedMotion } from "@/lib/motion";

// Výběr třídy jako posuvník: zvýrazněná destička plynule klouže mezi možnostmi. Každá možnost je obyčejný odkaz
// (bez JavaScriptu se zvýrazní sama), s myší lze destičku tahem proudit přes třídy a pustit na vybrané.
// Dotyk nechává na nativním posouvání lišty, klepnutí destičku také plynule přesune.

export type GradeOption = { key: string; label: string; href: string; active: boolean };

type Props = { ariaLabel: string; options: GradeOption[] };

const DRAG_THRESHOLD = 5;

export function GradeSlider({ ariaLabel, options }: Props) {
  const router = useRouter();
  const track = useRef<HTMLDivElement>(null);
  const optionRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const press = useRef<{ x: number; id: number } | null>(null);
  const [thumb, setThumb] = useState<{ x: number; w: number } | null>(null);
  const scrubRef = useRef<number | null>(null);
  const [scrub, setScrubState] = useState<number | null>(null);
  const [ready, setReady] = useState(false);

  const activeIndex = Math.max(0, options.findIndex((option) => option.active));
  // The thumb can lead during navigation, but the committed URL is the source of truth afterward.
  const [optimisticIndex, showOptimisticGrade] = useOptimistic(activeIndex);
  const shown = scrub ?? optimisticIndex;

  const navigate = (index: number) => {
    startTransition(() => {
      showOptimisticGrade(index);
      router.push(options[index].href);
    });
  };

  const setScrub = (value: number | null) => {
    scrubRef.current = value;
    setScrubState(value);
  };

  const measure = useCallback(() => {
    const element = optionRefs.current[shown];
    if (element) setThumb((current) => (current && current.x === element.offsetLeft && current.w === element.offsetWidth ? current : { x: element.offsetLeft, w: element.offsetWidth }));
  }, [shown]);

  useEffect(() => {
    measure();
    const box = track.current;
    if (!box || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    optionRefs.current.forEach((element) => { if (element) observer.observe(element); });
    return () => observer.disconnect();
  }, [measure]);

  // Destička se při prvním zobrazení postaví na místo bez pohybu; klouzat začne až po dvou snímcích.
  useEffect(() => {
    let second = 0;
    const first = requestAnimationFrame(() => { second = requestAnimationFrame(() => setReady(true)); });
    return () => { cancelAnimationFrame(first); cancelAnimationFrame(second); };
  }, []);

  // Na úzkých displejích se lišta posouvá; vybraná třída se drží uprostřed.
  useEffect(() => {
    const box = track.current;
    const element = optionRefs.current[shown];
    if (!box || !element || box.scrollWidth <= box.clientWidth) return;
    box.scrollTo({ left: element.offsetLeft - (box.clientWidth - element.offsetWidth) / 2, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }, [shown]);

  const nearest = (clientX: number) => {
    const box = track.current;
    if (!box) return activeIndex;
    const x = clientX - box.getBoundingClientRect().left + box.scrollLeft;
    let best = 0;
    let distance = Infinity;
    optionRefs.current.forEach((element, index) => {
      if (!element) return;
      const gap = Math.abs(element.offsetLeft + element.offsetWidth / 2 - x);
      if (gap < distance) { distance = gap; best = index; }
    });
    return best;
  };

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch" || event.button !== 0) return;
    press.current = { x: event.clientX, id: event.pointerId };
  };
  const finish = (event: ReactPointerEvent<HTMLDivElement>, commit: boolean) => {
    const start = press.current;
    if (!start || start.id !== event.pointerId) return;
    press.current = null;
    const chosen = scrubRef.current;
    if (chosen === null) return;
    setScrub(null);
    if (!commit || chosen === activeIndex) return;
    // Capture also delivers releases outside the track, where dropping cancels.
    const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect();
    if (event.clientX >= left && event.clientX <= right && event.clientY >= top && event.clientY <= bottom) navigate(chosen);
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const start = press.current;
    if (!start || start.id !== event.pointerId) return;
    if (!(event.buttons & 1)) {
      finish(event, false);
      return;
    }
    if (scrubRef.current === null) {
      if (Math.abs(event.clientX - start.x) < DRAG_THRESHOLD) return;
      // Zachytit ukazatel až při skutečném tažení, ať obyčejné kliknutí na odkaz funguje beze změny.
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    setScrub(nearest(event.clientX));
  };

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    const current = optionRefs.current.findIndex((element) => element === document.activeElement);
    if (current < 0) return;
    const next = Math.min(options.length - 1, Math.max(0, current + (event.key === "ArrowRight" ? 1 : -1)));
    event.preventDefault();
    optionRefs.current[next]?.focus();
  };

  return (
    <nav aria-label={ariaLabel} className="gs-nav">
      <div
        ref={track}
        className="gs-track"
        data-js={thumb ? "" : undefined}
        data-ready={ready ? "" : undefined}
        data-scrubbing={scrub !== null ? "" : undefined}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={(event) => finish(event, true)}
        onPointerCancel={(event) => finish(event, false)}
        onPointerLeave={(event) => {
          if (scrubRef.current === null) finish(event, false);
        }}
        onLostPointerCapture={(event) => finish(event, false)}
        onKeyDown={onKeyDown}
      >
        <span
          aria-hidden
          className="gs-thumb"
          style={thumb ? { width: thumb.w, transform: `translateX(${thumb.x}px)` } : undefined}
        />
        {options.map((option, index) => (
          <Link
            key={option.key}
            ref={(element) => { optionRefs.current[index] = element; }}
            prefetch={false}
            href={option.href}
            className="gs-opt"
            aria-current={option.active ? "page" : undefined}
            data-on={index === shown ? "" : undefined}
            draggable={false}
            onNavigate={(event) => {
              if (option.active) return;
              event.preventDefault();
              navigate(index);
            }}
          >
            {option.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
