"use client";

import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useId, useState, type FocusEvent, type KeyboardEvent, type ReactNode } from "react";
import { useMotionPreference } from "./useMotionPreference";
import "./subject-carousel.css";

type Props = { title: string; prev: string; next: string; labels: string[]; children: ReactNode };

export function SubjectCarousel({ title, prev, next, labels, children }: Props) {
  const reduced = useMotionPreference();
  const [viewport, api] = useEmblaCarousel({ loop: true, duration: reduced ? 0 : 25 });
  const [active, setActive] = useState(0);
  const id = useId();

  useEffect(() => {
    if (!api) return;
    const sync = () => setActive(api.selectedScrollSnap());
    // Embla owns slide translation. Scale only the inner links, including
    // slides that wrap around the seam, without rendering React per frame.
    const slides = api.slideNodes();
    const paint = () => {
      const current = api.scrollProgress() * slides.length;
      slides.forEach((slide, i) => {
        const distance = Math.abs(i - current);
        const weight = reduced ? 0 : Math.max(0, 1 - Math.min(distance, slides.length - distance));
        const lift = weight.toFixed(3);
        if (slide.style.getPropertyValue("--lift") !== lift) slide.style.setProperty("--lift", lift);
      });
    };
    sync();
    paint();
    api.on("select", sync).on("reInit", sync).on("reInit", paint).on("scroll", paint);
    return () => {
      api.off("select", sync).off("reInit", sync).off("reInit", paint).off("scroll", paint);
    };
  }, [api, reduced]);

  function followFocus(event: FocusEvent<HTMLDivElement>) {
    if (!api || !event.target.matches(":focus-visible")) return;
    const index = api.slideNodes().findIndex(slide => slide.contains(event.target));
    if (index < 0) return;
    api.rootNode().scrollLeft = 0;
    if (index !== api.selectedScrollSnap()) api.scrollTo(index, true);
  }

  function navigate(event: KeyboardEvent<HTMLDivElement>) {
    if (!api || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const index = api.slideNodes().findIndex(slide => slide.contains(event.target as Node));
    if (index < 0) return;
    let target: number;
    switch (event.key) {
      case "ArrowRight": target = (index + 1) % labels.length; break;
      case "ArrowLeft": target = (index + labels.length - 1) % labels.length; break;
      case "Home": target = 0; break;
      case "End": target = labels.length - 1; break;
      default: return;
    }
    event.preventDefault();
    api.scrollTo(target, reduced);
    api.slideNodes()[target].querySelector("a")?.focus({ preventScroll: true });
  }

  return (
    <nav className="home-subject-strip" aria-label={title} data-ready={api ? "" : undefined}>
      <div className="subject-heading">
        <h2>{title}</h2>
        {api && <>
          <span className="subject-count" aria-live="polite" aria-atomic="true">
            <span className="sr-only">{labels[active]} </span>{active + 1} / {labels.length}
          </span>
          <button type="button" aria-label={prev} aria-controls={id} onClick={() => api.scrollPrev(reduced)}>
            <ChevronLeft aria-hidden="true" />
          </button>
          <button type="button" aria-label={next} aria-controls={id} onClick={() => api.scrollNext(reduced)}>
            <ChevronRight aria-hidden="true" />
          </button>
        </>}
      </div>
      <div className="subject-window" id={id} ref={viewport} onFocus={followFocus} onKeyDown={navigate}>
        <div className="subject-track">{children}</div>
      </div>
    </nav>
  );
}
