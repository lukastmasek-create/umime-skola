import type { CSSProperties, ElementType, ReactNode } from "react";

export type HudTone = "gold" | "violet" | "mint" | "coral" | "sky";

// Základní panel HUD: schodovité rohy, svítící obrys, průhledné vnitřek. Obsah patří do .sx-frame-body.
export function HudFrame({
  as: Tag = "section",
  tone = "violet",
  className = "",
  style,
  delay = 0,
  children,
  ...rest
}: {
  as?: ElementType;
  tone?: HudTone;
  className?: string;
  style?: CSSProperties;
  /** Zpoždění vstupní animace v ms (schodovitý nástup karet). */
  delay?: number;
  children: ReactNode;
} & Record<string, unknown>) {
  return (
    <Tag className={`sx-frame ${className}`} data-tone={tone} style={{ ...style, ["--sx-delay" as string]: `${delay}ms` }} {...rest}>
      <span className="sx-frame-sweep" aria-hidden="true" />
      <div className="sx-frame-body">{children}</div>
    </Tag>
  );
}
