import { Fragment } from "react";

// Number the words across both lines so their entrances stagger without changing the text.
function words(text: string, from: number) {
  return text.split(/\s+/).filter(Boolean).map((w, i) => (
    <Fragment key={i}>
      {i > 0 && " "}
      <span className="hero-w" style={{ ["--i" as string]: from + i }}>{w}</span>
    </Fragment>
  ));
}

export function HeroTitle({ line1, line2 }: { line1: string; line2: string }) {
  const n1 = line1.split(/\s+/).filter(Boolean).length;
  return (
    <>
      {words(line1, 0)} <span className="home-hero-title-accent">{words(line2, n1)}</span>
    </>
  );
}
