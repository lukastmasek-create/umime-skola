"use client";

import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { getSubjectText } from "@/i18n/subjects";
import { getHomeWorldCarouselsText } from "@/i18n/home-world-carousels";
import type { SubjectValue } from "@/lib/taxonomy";
import { PixelGlyph } from "./PixelGlyph";
import "./subjects.css";

const SUBJECTS: { slug: string; value: SubjectValue; art: string; color: string }[] = [
  { slug: "matematika", value: "MATEMATIKA", art: "math", color: "#87a4ff" },
  { slug: "cestina", value: "CESTINA", art: "czech", color: "#ef969f" },
  { slug: "anglictina", value: "ANGLICTINA", art: "english", color: "#c2a0f4" },
  { slug: "prirodopis", value: "PRIRODOPIS", art: "nature", color: "#7dd7a9" },
  { slug: "dejepis", value: "DEJEPIS", art: "history", color: "#ffc86a" },
  { slug: "zemepis", value: "ZEMEPIS", art: "geography", color: "#6cded3" },
];

export function HomeWorldSubjects({ locale }: { locale: Locale }) {
  const t = getHomeWorldCarouselsText(locale).subjects;
  const labels = getSubjectText(locale).labels;
  return (
    <section id="predmety" className="uhs uh-wrap" aria-labelledby="reference-subject-title">
      <div className="uhs-head">
        <h2 id="reference-subject-title" className="uh-h2 uhs-title">
          <PixelGlyph name="gamepad" size={40} swap={{ s: "P" }} /><span>{t.title}</span>
        </h2>
        <Link href={`/${locale}/kurzy`} className="uhs-all">{t.showAll} <span aria-hidden="true">→</span></Link>
      </div>
      <div className="reference-subject-grid">
        {SUBJECTS.map((subject) => (
          <Link key={subject.slug} href={`/${locale}/kurzy/zakladni?predmet=${subject.slug}#vyber-kurzu`}
            className="reference-subject" style={{ ["--card-edge" as string]: subject.color }}>
            <span className="reference-subject-face">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/home/reference/${subject.art}.webp`} width={384} height={341} alt="" loading="lazy" decoding="async" />
              <span className="reference-subject-label">{labels[subject.value]}</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

// Plynulý posun jen tehdy, když uživatel nevypnul animace (systémově ani přepínačem webu).
export function motionAllowed(): boolean {
  if (typeof window === "undefined") return false;
  if (document.documentElement.dataset.motion === "off") return false;
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function scrollBehavior(): ScrollBehavior {
  return motionAllowed() ? "smooth" : "auto";
}

// Pixelová šipka (sdílená i bannerem).
export function Chevron({ dir }: { dir: "left" | "right" }) {
  const d = dir === "left" ? "M9 2h2v2H9zM7 4h2v2H7zM5 6h2v2H5zM7 8h2v2H7zM9 10h2v2H9z" : "M5 2h2v2H5zM7 4h2v2H7zM9 6h2v2H9zM7 8h2v2H7zM5 10h2v2H5z";
  return (
    <svg width="18" height="18" viewBox="0 0 16 14" shapeRendering="crispEdges" aria-hidden="true" focusable="false">
      <path d={d} fill="currentColor" />
    </svg>
  );
}
