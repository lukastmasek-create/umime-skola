import type { ReactNode } from "react";
import type { AuthEntryQuery } from "@/lib/auth-next";
import { HarborBackdrop, type AuthScene } from "@/components/AuthHarbor";
import { ReturnNudgeSlot } from "@/components/ReturnNudge";
import "@/app/[locale]/home-hero-entry.css";
import "@/app/[locale]/home-unified.css";
import "@/app/[locale]/home-playful-motion.css";
import "./auth-layout.css";

export function AuthShell({ scene, entry, children }: { scene: AuthScene; entry: AuthEntryQuery; children: ReactNode }) {
  return (
    <div className="auth-stage relative flex min-h-[calc(100vh-140px)] flex-col items-center justify-center overflow-hidden px-4 py-10 sm:px-6 sm:py-16" data-scene={scene}>
      <HarborBackdrop scene={scene} entry={entry}>
        <ReturnNudgeSlot />
        <div className="auth-card-slot relative z-10 w-full max-w-md">
          <div className="home-frame-shadow home-main-frame" aria-hidden="true" />
          <div className="auth-card home-main-frame">{children}</div>
        </div>
      </HarborBackdrop>
    </div>
  );
}
