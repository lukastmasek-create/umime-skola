"use client";

import { useEffect, useRef } from "react";
import type { CSSProperties } from "react";
import { useMotionPreference } from "@/components/useMotionPreference";

// Small overlays share the painting's actual cover coordinates. No per-frame React work.
export function HomeWorldEffects() {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useMotionPreference();
  useEffect(() => {
    if (reduced) return;
    const sections = ref.current?.closest(".uh-home")?.querySelectorAll(".uh-stack > section");
    if (!sections) return;
    const reveal = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("journey-arrive");
        reveal.unobserve(entry.target);
      });
    }, { threshold: .08 });
    sections.forEach((section) => reveal.observe(section));
    return () => { reveal.disconnect(); sections.forEach((section) => section.classList.remove("journey-arrive")); };
  }, [reduced]);
  useEffect(() => {
    const root = ref.current;
    const image = root?.parentElement?.querySelector<HTMLImageElement>(".uh-backdrop-img");
    const parent = root?.parentElement;
    if (!root || !parent || !image) return;
    const map = () => {
      if (!image.naturalWidth) return;
      const { width, height } = parent.getBoundingClientRect();
      const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
      root.style.setProperty("--art-w", `${image.naturalWidth * scale}px`);
      root.style.setProperty("--art-h", `${image.naturalHeight * scale}px`);
      root.dataset.mobile = window.matchMedia("(max-width: 1023px)").matches ? "true" : "false";
    };
    map();
    image.addEventListener("load", map);
    const ro = new ResizeObserver(map);
    ro.observe(parent);
    const syncVisibility = () => { root.dataset.hidden = document.hidden ? "true" : "false"; };
    syncVisibility();
    document.addEventListener("visibilitychange", syncVisibility);
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    root.dataset.simple = connection?.saveData || navigator.hardwareConcurrency <= 4 ? "true" : "false";
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { (entry.target as HTMLElement).dataset.active = entry.isIntersecting ? "true" : "false"; });
    }, { rootMargin: "120px" });
    root.querySelectorAll(".journey-fx-zone").forEach((el) => io.observe(el));
    return () => { ro.disconnect(); io.disconnect(); image.removeEventListener("load", map); document.removeEventListener("visibilitychange", syncVisibility); };
  }, []);
  return (
    <div ref={ref} className="journey-effects" data-reduced={reduced ? "true" : "false"}>
      <div className="journey-art-map">
        <div className="journey-fx-zone journey-sky">
          <span className="journey-star journey-star-a" /><span className="journey-star journey-star-b" />
          <span className="journey-cloud journey-cloud-a" /><span className="journey-cloud journey-cloud-b" />
          <span className="journey-castle-light" />
        </div>
        <div className="journey-fx-zone journey-falls"><span className="journey-waterfall" /><span className="journey-fall-mist" /></div>
        <div className="journey-fx-zone journey-forest">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="journey-canopy uh-pixel" src="/home/journey/canopy.webp" width={560} height={520} alt="" loading="lazy" decoding="async" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="journey-hanging-lantern uh-pixel" src="/home/journey/lantern.webp" width={180} height={332} alt="" loading="lazy" decoding="async" />
          <span className="journey-mist" /><span className="journey-lantern-light" />
          {Array.from({ length: 14 }, (_, i) => <i key={i} className="journey-firefly" style={{ "--x": `${12 + ((i * 43) % 79)}%`, "--y": `${8 + ((i * 31) % 83)}%`, "--delay": `${-i * 1.7}s`, "--duration": `${7 + (i % 5)}s` } as CSSProperties} />)}
        </div>
        <div className="journey-fx-zone journey-lake">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="journey-shoreline uh-pixel" src="/home/journey/shoreline.webp" width={560} height={398} alt="" loading="lazy" decoding="async" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="journey-rocks uh-pixel" src="/home/journey/rocks.webp" width={420} height={286} alt="" loading="lazy" decoding="async" />
          <span className="journey-reflections" />
          <span className="journey-ripple journey-ripple-a" /><span className="journey-ripple journey-ripple-b" />
          <span className="journey-lake-glow" />
        </div>
      </div>
    </div>
  );
}
