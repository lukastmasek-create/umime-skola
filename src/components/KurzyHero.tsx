"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";

type Props = {
  eyebrow: string;
  title: string;
  subtitle: string;
  target: string;
  labels: string[];
  accents: string[];
  templatesHref: string;
  templatesText: string;
};

export function KurzyHero({ eyebrow, title, subtitle, target, labels, accents, templatesHref, templatesText }: Props) {
  const root = useRef<HTMLElement>(null);
  const [selected, setSelected] = useState(0);

  useEffect(() => {
    const page = root.current?.closest(".kc-page");
    if (!page) return;

    const previewCard = (event: Event) => {
      if (event instanceof PointerEvent && event.pointerType !== "mouse") return;
      if (!(event.target instanceof Element)) return;
      const card = event.target.closest(".kc-card");
      const slot = card?.closest<HTMLElement>(".kc-slot");
      if (!card || !slot) return;

      const related = event instanceof MouseEvent || event instanceof FocusEvent ? event.relatedTarget : null;
      if (related instanceof Node && card.contains(related)) return;

      const index = Number(slot.dataset.i);
      if (Number.isInteger(index) && index >= 0 && index < labels.length) setSelected(index);
    };

    page.addEventListener("pointerover", previewCard);
    page.addEventListener("focusin", previewCard);
    return () => {
      page.removeEventListener("pointerover", previewCard);
      page.removeEventListener("focusin", previewCard);
    };
  }, [labels.length]);

  return (
    <header ref={root} className="kc-head">
      <p className="kc-eyebrow"><i aria-hidden /><span>{eyebrow}</span><i aria-hidden /></p>
      <h1 className="kc-ttl">{title}</h1>
      <p className="kc-sub">{subtitle}</p>
      <p className="kc-target">
        <span>{target}</span>
        <span className="kc-rot" style={{ "--ra": accents[selected] } as CSSProperties}>
          {labels.map((label, index) => (
            <b key={index} data-active={index === selected || undefined} aria-hidden={index !== selected}>{label}</b>
          ))}
        </span>
      </p>
      <Link href={templatesHref} className="kc-templates">{templatesText} <span aria-hidden>→</span></Link>
    </header>
  );
}
