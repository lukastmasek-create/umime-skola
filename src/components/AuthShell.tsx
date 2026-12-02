import type { ReactNode } from "react";
import { HarborBackdrop, type AuthScene } from "@/components/AuthHarbor";
import "@/app/[locale]/home-hero-entry.css";
import "@/app/[locale]/home-unified.css";
import "@/app/[locale]/home-playful-motion.css";

export function AuthShell({ scene, children }: { scene: AuthScene; children: ReactNode }) {
  return (
    <div className="auth-stage relative flex min-h-[calc(100vh-140px)] items-center justify-center overflow-hidden px-4 py-10 sm:px-6 sm:py-16">
      <HarborBackdrop scene={scene}>
        <div className="auth-card-slot relative z-10 w-full max-w-md">
          <div className="auth-card-shadow home-main-frame" aria-hidden="true" />
          <div className="auth-card home-main-frame">{children}</div>
        </div>
      </HarborBackdrop>
    </div>
  );
}
