import type { CSSProperties } from "react";
import { glyphStyle, subjectWorld } from "@/lib/subject-world";
import "./subject-world.css";

// Kódované animované pozadí předmětu: sticky vrstva o výšce okna, tak jako .sb-bg v katalogu,
// takže neroste se stránkou a transformovaný <main> ji nerozbije. Čistě dekorativní.
export function SubjectWorld({ slug }: { slug: string | undefined }) {
  const spec = subjectWorld(slug);
  return (
    <div className="sw-bg" data-fx={spec.fx} aria-hidden="true">
      <span className="sw-pat" />
      <span className="sw-orb" />
      <span className="sw-orb sw-orb-b" />
      <span className="sw-glyphs">
        {spec.glyphs.map((g, i) => {
          const p = glyphStyle(i);
          return (
            <i key={i} style={{ "--x": p.x, "--y": p.y, "--t": `${p.t}s`, "--d": `${p.d}s`, "--s": `${p.s}rem` } as CSSProperties}>
              {g}
            </i>
          );
        })}
      </span>
    </div>
  );
}
