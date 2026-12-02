"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";

// Hlavička stránky Kurzy: vycentrovaný nápis s hloubkou, který se naklání za kurzorem,
// písmena poskakují pod myší a řádek „Mířím na:“ střídá sekce (nebo ukáže tu, nad kterou je kurzor).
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

function motionAllowed() {
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    && document.documentElement.getAttribute("data-motion") !== "off";
}

export function KurzyHero({ eyebrow, title, subtitle, target, labels, accents, templatesHref, templatesText }: Props) {
  const root = useRef<HTMLElement>(null);
  const [idx, setIdx] = useState(0);
  const hold = useRef(false);

  // střídání sekcí
  useEffect(() => {
    const id = window.setInterval(() => {
      if (hold.current || !motionAllowed()) return;
      setIdx((i) => (i + 1) % labels.length);
    }, 2600);
    return () => window.clearInterval(id);
  }, [labels.length]);

  // sledování kurzoru a karet
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const page = el.closest(".kc-page") ?? document;
    let raf = 0;
    const onMove = (e: Event) => {
      const pe = e as PointerEvent;
      if (pe.pointerType === "touch" || !motionAllowed()) return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const nx = Math.max(-1, Math.min(1, (pe.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2)));
        const ny = Math.max(-1, Math.min(1, (pe.clientY - (r.top + r.height / 2)) / (window.innerHeight / 2)));
        el.style.setProperty("--ex", `${(-nx * 1.6).toFixed(2)}px`);
        el.style.setProperty("--ey", `${(1.6 - ny * 0.9).toFixed(2)}px`);
        el.style.setProperty("--tx", `${(nx * 6).toFixed(1)}px`);
        el.style.setProperty("--ty", `${(ny * 3).toFixed(1)}px`);
        // světlo za kurzorem je vrstva přes celé okno (sticky pozadí), ne jen přes hlavičku
        const pg = el.closest<HTMLElement>(".kc-page");
        pg?.style.setProperty("--px", `${pe.clientX}px`);
        pg?.style.setProperty("--py", `${pe.clientY}px`);
      });
    };
    const slotIndex = (t: EventTarget | null) => {
      const s = (t as HTMLElement | null)?.closest?.(".kc-slot[data-i]") as HTMLElement | null;
      return s ? Number(s.dataset.i) : -1;
    };
    const onOver = (e: Event) => {
      const i = slotIndex(e.target);
      if (i >= 0 && i < labels.length) { hold.current = true; setIdx(i); }
    };
    const onOut = (e: Event) => {
      const to = (e as PointerEvent | FocusEvent).relatedTarget;
      if (slotIndex(to) < 0) hold.current = false;
    };
    page.addEventListener("pointermove", onMove);
    page.addEventListener("pointerover", onOver);
    page.addEventListener("focusin", onOver);
    page.addEventListener("pointerout", onOut);
    page.addEventListener("focusout", onOut);
    return () => {
      cancelAnimationFrame(raf);
      page.removeEventListener("pointermove", onMove);
      page.removeEventListener("pointerover", onOver);
      page.removeEventListener("focusin", onOver);
      page.removeEventListener("pointerout", onOut);
      page.removeEventListener("focusout", onOut);
    };
  }, [labels.length]);

  const letters = Array.from(title);
  const accent = accents[idx % accents.length];

  return (
    <header ref={root} className="kc-head">
      <p className="kc-eyebrow"><i aria-hidden /><span>{eyebrow}</span><i aria-hidden /></p>
      <h1 className="kc-ttl" aria-label={title}>
        <span className="kc-ttl-in" aria-hidden>
          {letters.map((ch, i) => (
            <span key={i} className="kc-ch" style={{ "--i": i, "--ca": accents[i % accents.length] } as CSSProperties}>
              {ch === " " ? " " : ch}
            </span>
          ))}
        </span>
        <span className="kc-spark kc-s1" aria-hidden /><span className="kc-spark kc-s2" aria-hidden />
        <span className="kc-spark kc-s3" aria-hidden /><span className="kc-spark kc-s4" aria-hidden />
      </h1>
      <p className="kc-sub">{subtitle}</p>
      <p className="kc-target">
        <span>{target}</span>
        <span className="kc-rot" style={{ "--ra": accent } as CSSProperties}>
          <b key={idx}>{labels[idx]}</b>
        </span>
      </p>
      <Link href={templatesHref} className="kc-templates">{templatesText} <span aria-hidden>→</span></Link>
    </header>
  );
}
