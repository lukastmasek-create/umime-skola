"use client";

import { useEffect, useRef } from "react";
import { runCanvasLoop } from "@/lib/fx-canvas";
import { prefersReducedMotion } from "@/lib/motion";
import { createPainter, type Scene } from "./descent-art";

type Realm = Exclude<Scene, "rail">;

function progress(value: number) {
  const x = Math.max(0, Math.min(1, value));
  return x * x * (3 - 2 * x);
}

// Measure only on reflow. Account panels and seasonal content can arrive late.
function followPage(sky: HTMLElement) {
  const home = sky.closest(".home-landscape");
  const earth = home?.querySelector(".descent-earth");
  const depths = home?.querySelector(".descent-depths");
  const header = document.querySelector<HTMLElement>(".site-header");
  if (!home || !earth || !depths || !header) return;
  const root = document.documentElement;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let skyHeight = 1, valleyEnd = 1, fireEnd = 1, span = 1, frame = 0;
  let previousEarth = "", previousDepths = "", previousShift = "";
  const paint = () => {
    frame = 0;
    const y = window.scrollY;
    const still = prefersReducedMotion(motion) || root.hasAttribute("data-cookie-notice-open");
    const blend = (boundary: number) => {
      const t = 1 + (y - boundary) / span;
      return still ? Number(t >= .5) : progress(t);
    };
    const green = blend(valleyEnd);
    const fire = blend(fireEnd);
    const realm = fire >= .5 ? "depths" : green >= .5 ? "earth" : "heaven";
    if (header.dataset.realm !== realm) header.dataset.realm = realm;
    if (green.toFixed(3) !== previousEarth) {
      previousEarth = green.toFixed(3);
      header.style.setProperty("--earth-progress", previousEarth);
    }
    if (fire.toFixed(3) !== previousDepths) {
      previousDepths = fire.toFixed(3);
      header.style.setProperty("--depths-progress", previousDepths);
    }
    const shift = still ? 0 : progress(y / skyHeight) * 56;
    if (shift.toFixed(1) !== previousShift) {
      previousShift = shift.toFixed(1);
      sky.style.setProperty("--island-drift", previousShift + "px");
      sky.style.setProperty("--dial-turn", previousShift + "deg");
    }
  };
  const measure = () => {
    const middle = earth.getBoundingClientRect().top + window.scrollY;
    const end = depths.getBoundingClientRect().top + window.scrollY;
    skyHeight = Math.max(1, sky.getBoundingClientRect().height);
    const viewport = Math.min(window.innerHeight, skyHeight);
    // Compress the two fades on screens tall enough to reach the footer early.
    const bottom = Math.max(1, root.scrollHeight - window.innerHeight);
    fireEnd = Math.min(end - viewport * .2, bottom);
    valleyEnd = Math.min(middle - viewport * .2, fireEnd * .55);
    span = Math.max(1, Math.min(viewport * .48, valleyEnd * .7, (fireEnd - valleyEnd) * .8));
    cancelAnimationFrame(frame);
    paint();
  };
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(paint);
  };
  const observer = new ResizeObserver(measure);
  for (const element of [document.body, home, header, sky, earth, depths]) observer.observe(element);
  const preference = new MutationObserver(schedule);
  preference.observe(root, { attributes: true, attributeFilter: ["data-motion", "data-cookie-notice-open"] });
  motion.addEventListener("change", schedule);
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", measure);
  window.addEventListener("pageshow", measure);
  measure();
  return () => {
    observer.disconnect();
    preference.disconnect();
    motion.removeEventListener("change", schedule);
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", measure);
    window.removeEventListener("pageshow", measure);
    cancelAnimationFrame(frame);
    header.style.removeProperty("--earth-progress");
    header.style.removeProperty("--depths-progress");
    delete header.dataset.realm;
  };
}

function Layer({ scene }: { scene: Scene }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const portrait = matchMedia("(width < 60rem)");
    let paint: (time: number) => void;
    let time = 0;
    const recompose = () => {
      paint = createPainter(ctx, scene, portrait.matches);
    };
    const onChange = () => {
      recompose();
      paint(time);
    };
    portrait.addEventListener("change", onChange);
    const stop = runCanvasLoop({
      canvas,
      pixelScale: .65,
      rootMargin: "32px 0px",
      resize: recompose,
      draw(dt, t, still) {
        if (dt && t - time < 1 / 24) return;
        time = still ? 0 : t;
        paint(time);
      },
    });
    return () => {
      portrait.removeEventListener("change", onChange);
      stop();
    };
  }, [scene]);

  const canvas = <canvas ref={ref} />;
  return (
    <div className="descent-layer">
      {scene === "heaven" ? <div className="descent-near">{canvas}</div> : canvas}
    </div>
  );
}

export function DescentEffects({ realm }: { realm: Realm }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (realm === "heaven" && ref.current) return followPage(ref.current);
  }, [realm]);
  return (
    <div ref={ref} aria-hidden="true" className={realm === "heaven" ? "descent-scene descent-sky" : "descent-scene"}>
      {realm === "depths" && <Layer scene="rail" />}
      <Layer scene={realm} />
    </div>
  );
}
