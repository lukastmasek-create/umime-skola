import Link from "next/link";
import type { CSSProperties } from "react";
import type { Locale } from "@/i18n/config";
import { getSubjectText } from "@/i18n/subjects";
import { getHomeWorldActivitiesText, type HomeWorldCoreSubjectKey } from "@/i18n/home-world-activities";
import type { SubjectValue } from "@/lib/taxonomy";
import { PixelGlyph, type GlyphName } from "./PixelGlyph";
import "./subjects.css";

type Card = {
  slug: string;
  value: SubjectValue;
  glyph: GlyphName;
  core?: HomeWorldCoreSubjectKey;
  c1: string;
  c2: string;
  edge: string;
};

const CARDS: Card[] = [
  { slug: "matematika", value: "MATEMATIKA", glyph: "math", core: "math", c1: "#4f8dff", c2: "#2550c9", edge: "#132c7a" },
  { slug: "cestina", value: "CESTINA", glyph: "quill", core: "czech", c1: "#e04a5f", c2: "#9c1d3a", edge: "#560c20" },
  { slug: "anglictina", value: "ANGLICTINA", glyph: "ukflag", core: "english", c1: "#6c63ff", c2: "#3b2fc4", edge: "#1f1873" },
  { slug: "prirodopis", value: "PRIRODOPIS", glyph: "leaf", core: "nature", c1: "#4fc860", c2: "#1f8a3a", edge: "#0d4a1e" },
  { slug: "dejepis", value: "DEJEPIS", glyph: "crown", core: "history", c1: "#e08a3a", c2: "#9a4d17", edge: "#55280a" },
  { slug: "fyzika", value: "FYZIKA", glyph: "gear", core: "tech", c1: "#a46bff", c2: "#6a35d6", edge: "#36188a" },
  { slug: "zemepis", value: "ZEMEPIS", glyph: "globe", c1: "#2cc2b4", c2: "#11807a", edge: "#06423f" },
  { slug: "chemie", value: "CHEMIE", glyph: "flask", c1: "#e052c8", c2: "#9b228c", edge: "#560f4e" },
  { slug: "literatura", value: "LITERATURA", glyph: "book", c1: "#ff6f96", c2: "#c93565", edge: "#6e1434" },
  { slug: "nemcina", value: "NEMCINA", glyph: "deflag", c1: "#f5b23a", c2: "#c4740f", edge: "#6b3c05" },
  { slug: "hudebka", value: "HUDEBKA", glyph: "note", c1: "#e9c94a", c2: "#8a4fd6", edge: "#3f1f7a" },
];

export function HomeWorldSubjects({ locale }: { locale: Locale }) {
  const t = getHomeWorldActivitiesText(locale).subjects;
  const labels = getSubjectText(locale).labels;

  return (
    <section id="predmety" className="uhs uh-wrap" aria-labelledby="uhs-title">
      <div className="uh-frame">
        <div className="uh-frame-in">
          <div className="uhs-head">
            <h2 id="uhs-title" className="uh-h2">{t.regionLabel}</h2>
            <Link href={`/${locale}/kurzy`} className="uhs-all">
              {t.showAll} <span aria-hidden="true">→</span>
            </Link>
          </div>
          <div className="uhs-grid">
            {CARDS.map(({ slug, value, glyph, core, c1, c2, edge }) => {
              const real = labels[value];
              const name = core ? t.names[core] : real;
              return (
                <Link
                  key={slug}
                  href={`/${locale}/kurzy/zakladni?predmet=${slug}#vyber-kurzu`}
                  className="uhs-subject uh-tile"
                  style={{ "--card-light": c1, "--card-color": c2, "--card-shade": edge } as CSSProperties}
                >
                  <PixelGlyph name={glyph} size={44} className="uhs-glyph" />
                  <span>{name}{name !== real && <span className="uh-sr"> – {t.realSubject(real)}</span>}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
