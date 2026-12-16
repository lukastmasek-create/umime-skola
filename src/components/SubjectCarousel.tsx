"use client";

import AutoScroll from "embla-carousel-auto-scroll";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useEffect, useId, useState, type FocusEvent, type KeyboardEvent, type ReactNode } from "react";
import { useMotionPreference } from "./useMotionPreference";
import "./subject-carousel.css";

type Props = { title: string; prev: string; next: string; pause: string; play: string; labels: string[]; children: ReactNode };

export function SubjectCarousel({ title, prev, next, pause, play, labels, children }: Props) {
  const reduced = useMotionPreference();
  const [autoScroll] = useState(() => AutoScroll({ speed: .65, playOnInit: false }));
  const [viewport, api] = useEmblaCarousel({ loop: true, duration: reduced ? 0 : 25 }, [autoScroll]);
  const [paused, setPaused] = useState(false);
  const [focused, setFocused] = useState(false);
  const moving = !reduced && !paused && !focused;
  const [active, setActive] = useState(0);
  const id = useId();

  useEffect(() => {
    if (!api || !moving) return;
    let visible = false;
    const sync = (delay = 0) => {
      if (visible && !document.hidden) autoScroll.play(delay);
      else autoScroll.stop();
    };
    const resume = () => sync();
    const afterDrag = () => sync(800);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(api.rootNode());
    document.addEventListener("visibilitychange", resume);
    api.on("reInit", resume).on("pointerUp", afterDrag);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", resume);
      api.off("reInit", resume).off("pointerUp", afterDrag);
      autoScroll.stop();
    };
  }, [api, autoScroll, moving]);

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
    autoScroll.stop();
    setFocused(true);
    const index = api.slideNodes().findIndex(slide => slide.contains(event.target));
    if (index < 0) return;
    api.rootNode().scrollLeft = 0;
    if (index !== api.selectedScrollSnap()) api.scrollTo(index, true);
  }

  function step(direction: "scrollPrev" | "scrollNext") {
    if (!api) return;
    // Let Embla finish the manual step before returning to continuous motion.
    autoScroll.stop();
    api[direction](reduced);
    if (moving) autoScroll.play(800);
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
          <span className="subject-count" aria-live={moving ? "off" : "polite"} aria-atomic="true">
            <span className="sr-only">{labels[active]} </span>{active + 1} / {labels.length}
          </span>
          {!reduced && (
            <button type="button" aria-label={paused ? play : pause} aria-controls={id} onClick={() => setPaused(!paused)}>
              {paused ? <Play aria-hidden="true" size={18} /> : <Pause aria-hidden="true" size={18} />}
            </button>
          )}
          <button type="button" aria-label={prev} aria-controls={id} onClick={() => step("scrollPrev")}>
            <ChevronLeft aria-hidden="true" />
          </button>
          <button type="button" aria-label={next} aria-controls={id} onClick={() => step("scrollNext")}>
            <ChevronRight aria-hidden="true" />
          </button>
        </>}
      </div>
      <div className="subject-window" id={id} ref={viewport} onFocus={followFocus} onBlur={() => setFocused(false)} onKeyDown={navigate}>
        <div className="subject-track">{children}</div>
      </div>
    </nav>
  );
}
