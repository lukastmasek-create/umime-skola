type Scene = {
  video: HTMLVideoElement;
  visible: boolean;
  attempted: boolean;
  finished: boolean;
  failed: boolean;
};

/** The WebP behind every video is also the no-JavaScript and media-error fallback. */
export function mountHomeLobbyMotion(list: HTMLUListElement) {
  if (typeof IntersectionObserver === "undefined") return;
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const forcedColors = matchMedia("(forced-colors: active)");
  const hover = matchMedia("(hover: hover) and (pointer: fine)");
  const connection = (navigator as Navigator & { connection?: EventTarget & { saveData?: boolean } }).connection;
  const events = new AbortController();
  const options = { signal: events.signal };
  const scenes = new Map<Element, Scene>();
  const canPlay = () => !document.hidden && !reduce.matches && !forcedColors.matches
    && root.dataset.motion !== "off" && connection?.saveData !== true;

  function show(video: HTMLVideoElement, visible: boolean) {
    video.toggleAttribute("data-playing", visible);
  }

  function sync(scene: Scene, replay = false) {
    const { video } = scene;
    if (!scene.visible || !canPlay() || scene.failed) {
      video.pause();
      show(video, false);
      return;
    }
    if (replay && scene.finished) {
      scene.finished = false;
      video.currentTime = 0;
    }
    if (scene.finished) return;
    if (!scene.attempted) {
      const source = video.dataset.motionSource;
      if (!source) return;
      // Do not request clips until visible, and do not rely on the JSX muted
      // attribute alone when Safari applies its autoplay policy.
      video.defaultMuted = true;
      video.muted = true;
      video.src = source;
      scene.attempted = true;
    }
    if (video.paused) {
      void video.play().catch(() => {
        // Offscreen pauses may interrupt a pending play request. A later
        // intersection or user interaction can retry it against the same source.
        if (video.paused) show(video, false);
      });
    }
  }

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const scene = scenes.get(entry.target);
      if (!scene) continue;
      scene.visible = entry.isIntersecting && entry.intersectionRatio >= .2;
      sync(scene);
    }
  }, { threshold: .2 });

  for (const video of list.querySelectorAll<HTMLVideoElement>(".play-scene-motion")) {
    const card = video.closest(".play-scene-card");
    if (!card) continue;
    const scene: Scene = { video, visible: false, attempted: false, finished: false, failed: false };
    scenes.set(video, scene);
    video.addEventListener("playing", () => {
      if (scene.visible && canPlay()) show(video, true);
    }, options);
    video.addEventListener("ended", () => {
      scene.finished = true;
      show(video, false);
    }, options);
    video.addEventListener("error", () => {
      scene.failed = true;
      show(video, false);
    }, options);
    card.addEventListener("pointerenter", () => {
      if (hover.matches) sync(scene, true);
    }, options);
    card.addEventListener("focusin", () => {
      if (card.matches(":focus-visible")) sync(scene, true);
    }, options);
    observer.observe(video);
  }

  const update = () => scenes.forEach(scene => sync(scene));
  reduce.addEventListener("change", update, options);
  forcedColors.addEventListener("change", update, options);
  connection?.addEventListener?.("change", update, options);
  document.addEventListener("visibilitychange", update, options);
  const preferences = new MutationObserver(update);
  preferences.observe(root, { attributes: true, attributeFilter: ["data-motion"] });

  return () => {
    observer.disconnect();
    preferences.disconnect();
    events.abort();
    for (const { video } of scenes.values()) {
      video.pause();
      show(video, false);
      if (video.hasAttribute("src")) {
        video.removeAttribute("src");
        video.load();
      }
    }
  };
}
