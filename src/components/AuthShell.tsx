"use client";

import { useEffect, useState, type ReactNode } from "react";
import { getHeroLook, heroSpriteUrl } from "@/lib/hero";
import { HarborBackdrop, type HarborScene } from "@/components/AuthHarbor";

// Rámec přihlášení a registrace: vlevo maskot (hrdina z městečka, stejné 3D sprity z Blenderu) na pozadí přístavu
// (přechod mezi stránkami viz AuthHarbor), formulář vpravo naběhne políčko po políčku. Maskot se raduje po úspěchu a kroutí hlavou
// při chybě; na telefonu zůstane jen malý maskot nad formulářem.

export type AuthMood = "idle" | "joy" | "oops";

export function AuthShell({ mood, greeting, aside, scene, goTo, children }: { mood: AuthMood; greeting: string; aside?: ReactNode; scene: HarborScene; goTo?: string | null; children: ReactNode }) {
  const [look, setLook] = useState(0);
  useEffect(() => {
    const id = window.setTimeout(() => setLook(getHeroLook()), 0);
    return () => window.clearTimeout(id);
  }, []);
  const sprite = heroSpriteUrl(mood === "joy" ? "radost" : "stoji", look);
  return (
    <div className="gradient-hero auth-stage harbor-stage relative flex min-h-[calc(100vh-140px)] items-center justify-center overflow-hidden px-4 py-10 sm:px-6 sm:py-16">
    <HarborBackdrop scene={scene} goTo={goTo}>
      <div className="relative z-10 flex w-full max-w-3xl flex-col items-center gap-4 md:flex-row md:items-end md:gap-8">
        <div className="flex shrink-0 flex-col items-center md:w-64">
          <p className="auth-bubble relative mb-2 max-w-[16rem] rounded-2xl border-2 border-[var(--edge)] bg-[var(--surface)] px-4 py-2 text-center text-sm font-bold shadow-[0_4px_0_var(--shadow-ink)]">{greeting}</p>
          <div className={`auth-mascot ${mood === "oops" ? "auth-oops" : ""}`}>
            <span
              key={sprite}
              className="town-sprite block h-40 w-40 md:h-60 md:w-60"
              style={{ ["--n" as string]: 24, backgroundImage: `url(${sprite})`, animationDuration: mood === "joy" ? "1.1s" : "3s" }}
            />
            <span aria-hidden className="auth-shadow" />
          </div>
          {aside}
        </div>
        <div className="w-full max-w-sm">{children}</div>
      </div>
    </HarborBackdrop>
    </div>
  );
}
