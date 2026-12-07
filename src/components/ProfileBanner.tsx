import type { CSSProperties } from "react";
import { bannerCss, bannerLiveAttrs } from "@/lib/cosmetics";

// Banners are the original Blender renders: a static image in /cosmetics/banners and an animated
// WebP in /cosmetics/banners/anim that `.banner-live` (globals.css) swaps in when motion is allowed.
export function profileBannerBackground(id: string): string {
  return bannerCss(id);
}

export function ProfileBanner({ id }: { id: string }) {
  const { className, ...attrs } = bannerLiveAttrs(id);
  return (
    <div
      aria-hidden="true"
      className={`profile-cover ${className}`}
      {...attrs}
      style={{ "--profile-banner": profileBannerBackground(id) } as CSSProperties}
    />
  );
}
