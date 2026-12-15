import Link from "next/link";
import { SectionWave } from "@/components/SectionWave";
import { Nebula } from "@/components/SpaceDecor";
import { ReturnNudgeSlot } from "@/components/ReturnNudge";

import "./space-shell-scene.css";

export type SpaceShellScene = "search-archive" | "learning-trail" | "clockwork-workshop" | "scholars-studio";
const desktopScene = "(min-width: 48rem)";
const mobileScene = "not all and (min-width: 48rem)";

function ShellScene({ scene }: { scene: SpaceShellScene }) {
  const desktop = `/backdrops/${scene}-desktop.webp`;
  const mobile = `/backdrops/${scene}-mobile.webp`;
  return (
    <>
      {/* Mirror picture's breakpoint so a document fetches only the visible crop. */}
      <link rel="preload" as="image" href={desktop} media={desktopScene} fetchPriority="high" />
      <link rel="preload" as="image" href={mobile} media={mobileScene} fetchPriority="high" />
      <div className="shell-scene-art" aria-hidden="true">
        <picture>
          <source media={desktopScene} srcSet={desktop} />
          {/* eslint-disable-next-line @next/next/no-img-element -- Pre-sized static art with separate authored crops. */}
          <img alt="" src={mobile} fetchPriority="high" />
        </picture>
      </div>
    </>
  );
}

// Shared interior shell. Only pages with commissioned scenery opt in;
// existing plaza and intentional space games keep their own visual layers.
export function SpaceShell({
  title,
  subtitle,
  eyebrow,
  note,
  back,
  wide = false,
  full = false,
  pixel = false,
  className = "",
  scene,
  children,
}: {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  note?: string;
  back?: { href: string; label: string };
  wide?: boolean;
  // Panel přes celou šířku obrazovky (s 16px okraji); hlavička a patička zůstávají na svém místě.
  full?: boolean;
  // Pixelový „arkádový“ vzhled (Materiály, Moje sady).
  pixel?: boolean;
  className?: string;
  scene?: SpaceShellScene;
  children: React.ReactNode;
}) {
  const width = wide ? "min(calc(100% - 2rem), 76rem)" : "min(calc(100% - 2rem), 56rem)";
  // Na úvodní stránce mají sekce vlastní okraje (`.space-page .zone > .lobby-panel` je zužuje na 72rem),
  // proto režim `full` přepíše jen padding a šířku nechá na 100 %, bez zúžení.
  const panelStyle = full ? { padding: "clamp(40px, 6vw, 72px) clamp(16px, 3vw, 40px)" } : { width };
  return (
    <div className={`space-page${pixel ? " px-skin" : ""} ${className}`}>
      <section className="zone zone-space" data-shell-scene={scene}>
        {scene ? <ShellScene scene={scene} /> : (
          <>
            <span className="px-stars" aria-hidden />
            <Nebula className="absolute inset-0 -z-10" />
          </>
        )}
        <ReturnNudgeSlot />
        <div className="lobby-panel relative z-10" style={panelStyle}>
          {back && (
            <Link
              href={back.href}
              className="space-back-link mb-2 inline-flex min-h-11 min-w-11 max-w-full items-center gap-2 rounded-md px-2 py-2 text-sm font-bold text-[var(--success-text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current print:hidden"
            >
              <span className="shrink-0" aria-hidden="true">←</span>
              <span className="min-w-0 break-words underline underline-offset-4">{back.label}</span>
            </Link>
          )}
          {eyebrow && <p className="hero-in mb-2 text-xs font-bold uppercase tracking-widest text-[var(--success-text)]">{eyebrow}</p>}
          <h1 className="hero-in neon-h1 mb-3 text-3xl leading-[1.3] sm:text-4xl" style={{ ["--d" as string]: "0.1s" }}>
            {title}
          </h1>
          {subtitle && (
            <p className="hero-in mb-2 max-w-2xl text-lg leading-relaxed text-[var(--muted)] print:hidden" style={{ ["--d" as string]: "0.22s" }}>
              {subtitle}
            </p>
          )}
          {note && <p className="mb-2 text-sm font-semibold text-[var(--warning-text)]">{note}</p>}
          <div className="mt-8">{children}</div>
        </div>
        <SectionWave fill="#0c0a24" glow="#8ea2ff" />
      </section>
    </div>
  );
}
