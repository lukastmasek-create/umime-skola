"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { BANNERS } from "@/lib/cosmetics";
import { prefersReducedMotion } from "@/lib/motion";

const CANOPY_RISE = "/cosmetics/banners/canopy-rise";
const CANOPY_REVISION = 2;

function bannerAsset(id: string, format: "webp" | "mp4"): string {
  return `${CANOPY_RISE}/${id}.${format}?v=${CANOPY_REVISION}`;
}

export function profileBannerBackground(id: string): string {
  return `url(${bannerAsset(id, "webp")}) center / cover no-repeat, ${BANNERS[id]}`;
}

export function ProfileBanner({ id }: { id: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;

    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = typeof IntersectionObserver === "undefined";

    const clearSource = () => {
      video.pause();
      delete video.dataset.playing;
      if (video.hasAttribute("src")) {
        video.removeAttribute("src");
        video.load();
      }
    };

    const syncPlayback = () => {
      if (prefersReducedMotion(media)) {
        clearSource();
      } else if (!visible || document.hidden) {
        video.pause();
      } else {
        if (!video.hasAttribute("src")) video.src = bannerAsset(id, "mp4");
        void video.play().catch(() => undefined);
      }
    };

    const observer = visible ? null : new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncPlayback();
    });
    observer?.observe(video);
    const setting = new MutationObserver(syncPlayback);
    setting.observe(document.documentElement, { attributes: true, attributeFilter: ["data-motion"] });
    media.addEventListener("change", syncPlayback);
    document.addEventListener("visibilitychange", syncPlayback);
    syncPlayback();

    return () => {
      observer?.disconnect();
      setting.disconnect();
      media.removeEventListener("change", syncPlayback);
      document.removeEventListener("visibilitychange", syncPlayback);
      clearSource();
    };
  }, [id]);

  return (
    <div
      aria-hidden="true"
      className="profile-cover"
      data-banner={id}
      style={{ "--profile-banner": profileBannerBackground(id) } as CSSProperties}
    >
      <video
        ref={ref}
        className="profile-cover-video"
        preload="none"
        width={1200}
        height={400}
        muted
        loop
        playsInline
        disablePictureInPicture
        onPlaying={(event) => { event.currentTarget.dataset.playing = "true"; }}
        onError={(event) => { delete event.currentTarget.dataset.playing; }}
      />
    </div>
  );
}
