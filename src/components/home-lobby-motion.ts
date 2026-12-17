import { paintLobbyArt } from "./lobby-art";

type Scene = {
  key: string;
  canvas: HTMLCanvasElement;
  ctx?: CanvasRenderingContext2D | null;
  video: HTMLVideoElement | null;
  visible: boolean;
  ready: boolean;
  failed: boolean;
};

/** One clock per grid. Changing tabs leaves the shortcut scenes running. */
export function mountHomeLobbyMotion(element: HTMLUListElement | null) {
  if (!element || typeof IntersectionObserver === "undefined") return;
  const list = element;
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const forcedColors = matchMedia("(forced-colors: active)");
  const hover = matchMedia("(hover: hover) and (pointer: fine)");
  const connection = (navigator as Navigator & { connection?: EventTarget & { saveData?: boolean } }).connection;
  const events = new AbortController();
  const options = { signal: events.signal };
  const scenes = new Map<Element, Scene>();
  const allowed = () => !reduce.matches && !forcedColors.matches
    && root.dataset.motion !== "off" && connection?.saveData !== true;
  const canPlay = () => allowed() && !document.hidden && !root.hasAttribute("data-cookie-notice-open")
    && !list.hasAttribute("data-paused");

  let frame = 0;
  let previous = 0;
  let elapsed = list.classList.contains("home-game-shortcuts") ? 2.7 : 0;
  const interval = 1000 / 24;
  function paint(now: number) {
    frame = requestAnimationFrame(paint);
    if (now - previous < interval) return;
    const steps = Math.floor((now - previous) / interval);
    previous += steps * interval;
    elapsed += Math.min(steps, 2) / 24;
    for (const scene of scenes.values()) {
      if (!scene.visible || !scene.ready) continue;
      if (scene.ctx === undefined) scene.ctx = scene.canvas.getContext("2d");
      const ctx = scene.ctx;
      if (!ctx) continue;
      ctx.save();
      ctx.scale(ctx.canvas.width / 510, ctx.canvas.height / 125);
      ctx.clearRect(0, 0, 510, 125);
      paintLobbyArt(ctx, scene.key, elapsed);
      ctx.restore();
    }
  }

  function syncVideo(scene: Scene, replay = false) {
    const { video } = scene;
    if (!video || scene.failed) return;
    if (!scene.visible || !canPlay()) {
      video.pause();
      if (!scene.visible || !allowed()) video.removeAttribute("data-playing");
      return;
    }
    if (video.ended && !replay) return;
    if (!video.hasAttribute("src")) {
      const source = video.dataset.motionSource;
      if (!source) return;
      // Safari checks the live muted property before allowing autoplay.
      video.defaultMuted = true;
      video.muted = true;
      video.src = source;
    }
    if (video.paused) {
      void video.play().catch(() => {
        if (video.paused) video.removeAttribute("data-playing");
      });
    }
  }

  function update() {
    // A queued intersection notification can outlive a React tab switch.
    if (events.signal.aborted) return;
    const enabled = allowed();
    list.toggleAttribute("data-animated", enabled);
    let visible = false;
    for (const scene of scenes.values()) {
      visible ||= scene.visible && scene.ready;
      syncVideo(scene);
    }
    if (!visible || !canPlay()) {
      cancelAnimationFrame(frame);
      frame = 0;
    } else if (!frame) {
      previous = performance.now() - interval;
      frame = requestAnimationFrame(paint);
    }
  }

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const scene = scenes.get(entry.target);
      if (scene) scene.visible = entry.isIntersecting && entry.intersectionRatio >= .2;
    }
    update();
  }, { threshold: .2 });

  for (const canvas of list.querySelectorAll<HTMLCanvasElement>("canvas[data-scene]")) {
    const card = canvas.closest(".play-scene-card");
    const art = canvas.parentElement;
    if (!card || !art) continue;
    const video = art.querySelector("video");
    const image = art.querySelector("img");
    const ready = Boolean(image?.complete && image.naturalWidth);
    const scene: Scene = { key: canvas.dataset.scene!, canvas, video, ready, visible: false, failed: false };
    if (!ready) image?.addEventListener("load", () => {
      scene.ready = true;
      update();
    }, options);
    scenes.set(art, scene);
    observer.observe(art);
    if (!video) continue;
    video.addEventListener("playing", () => {
      if (scene.visible && canPlay()) video.setAttribute("data-playing", "");
    }, options);
    video.addEventListener("ended", () => video.removeAttribute("data-playing"), options);
    video.addEventListener("error", () => {
      scene.failed = true;
      video.removeAttribute("data-playing");
    }, options);
    card.addEventListener("pointerenter", () => {
      if (hover.matches) syncVideo(scene, true);
    }, options);
    card.addEventListener("focusin", () => {
      if (card.matches(":focus-visible")) syncVideo(scene, true);
    }, options);
  }

  update();
  reduce.addEventListener("change", update, options);
  forcedColors.addEventListener("change", update, options);
  connection?.addEventListener?.("change", update, options);
  document.addEventListener("visibilitychange", update, options);
  const preferences = new MutationObserver(update);
  preferences.observe(root, { attributes: true, attributeFilter: ["data-motion", "data-cookie-notice-open"] });
  preferences.observe(list, { attributes: true, attributeFilter: ["data-paused"] });

  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    preferences.disconnect();
    events.abort();
    for (const { video } of scenes.values()) {
      if (!video) continue;
      video.pause();
      video.removeAttribute("data-playing");
      if (video.hasAttribute("src")) {
        video.removeAttribute("src");
        video.load();
      }
    }
  };
}
