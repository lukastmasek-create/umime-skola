"use client";

import { useCallback, useEffect, useId, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { useAccount } from "@/lib/use-account";
import { tr8, type Locale } from "@/i18n/config";
import type { CategorySlug } from "@/lib/taxonomy";
import { prefersReducedMotion } from "@/lib/motion";
import type { SubjectSummary } from "@/app/api/predmety/route";

// Výběr předmětu na stránce kategorie kurzů: karty ve stejném stupňovitém stylu jako schody na /kurzy.
// Každá karta je obyčejný odkaz na filtr předmětu (funguje i bez JavaScriptu). Přihlášenému se pod názvem
// ukáže skutečný postup z /api/predmety. Je-li předmět už vybraný, najetí na jinou kartu na chvíli ukáže
// její svět v pozadí stránky (.sb-bg); bez vybraného předmětu se pozadí nemění.

export type SubjectCardItem = { slug: string; label: string; color: string; count: number; href: string; active: boolean };

type Props = {
  ariaLabel: string;
  allHref: string;
  allLabel: string;
  allActive: boolean;
  selectedSlug?: string;
  category: CategorySlug;
  grade?: number;
  locale: Locale;
  items: SubjectCardItem[];
};

const WORLD_DIR = "/home/subjects";
const HOVER_PREVIEW_DELAY_MS = 500;
const COMPLETED = tr8(
  "Dokončeno: {done} z {total}",
  "Courses completed: {done} of {total}",
  "Abgeschlossene Kurse: {done} von {total}",
  "Пройдено курсов: {done} из {total}",
  "Пройдено курсів: {done} з {total}",
  "完了したコース：{total}件中{done}件",
  "Cursos completados: {done} de {total}",
  "Cours terminés : {done} sur {total}",
);

// Pixel motes rising behind the icon (only while the card is hovered, focused or selected) and the burst on click.
const MOTES = [
  { x: "14%", z: 4, d: "2.2s", dl: "0s" },
  { x: "30%", z: 3, d: "2.8s", dl: "-1.1s" },
  { x: "46%", z: 5, d: "2.4s", dl: "-0.5s" },
  { x: "62%", z: 3, d: "3s", dl: "-1.9s" },
  { x: "78%", z: 4, d: "2.3s", dl: "-0.8s" },
  { x: "88%", z: 3, d: "2.7s", dl: "-1.5s" },
];
const BURST = Array.from({ length: 10 }, (_, i) => {
  const angle = (i / 10) * Math.PI * 2;
  const reach = 46 + (i % 3) * 14;
  return { tx: Math.round(Math.cos(angle) * reach), ty: Math.round(Math.sin(angle) * reach * 0.8), delay: (i % 4) * 20 };
});
const TILT_X = 9;
const TILT_Y = 12;

export function SubjectCards({ ariaLabel, allHref, allLabel, allActive, selectedSlug, category, grade, locale, items }: Props) {
  const root = useRef<HTMLElement>(null);
  const [account] = useAccount();
  const descriptionId = useId();
  const number = new Intl.NumberFormat(locale);
  const scope = new URLSearchParams({ category });
  if (grade !== undefined) scope.set("trida", String(grade));
  const progressUrl = `/api/predmety?${scope}`;
  const [progress, setProgress] = useState<{ url: string; subjects: Record<string, SubjectSummary> } | null>(null);
  const [preview, setPreview] = useState<{ host: HTMLElement; selected: string; src: string; visible: boolean } | null>(null);
  const [bursts, setBursts] = useState<{ id: number; slug: string }[]>([]);
  const frame = useRef(0);
  const previewTimer = useRef(0);
  const committingSelection = useRef(false);
  const timers = useRef(new Set<number>());
  const nextBurst = useRef(0);

  useEffect(() => {
    if (!account?.loggedIn) return;
    const controller = new AbortController();
    fetch(progressUrl, { signal: controller.signal })
      .then((response) => response.ok ? response.json() : null)
      .then((result) => {
        if (!controller.signal.aborted && result?.loggedIn && result.subjects) {
          setProgress({ url: progressUrl, subjects: result.subjects });
        }
      })
      .catch(() => {});
    return () => controller.abort();
  }, [account?.loggedIn, progressUrl]);

  useEffect(() => {
    const pending = timers.current;
    return () => {
      cancelAnimationFrame(frame.current);
      pending.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  const cancelPreview = useCallback(() => {
    window.clearTimeout(previewTimer.current);
    previewTimer.current = 0;
  }, []);

  useEffect(() => {
    committingSelection.current = false;
    return cancelPreview;
  }, [cancelPreview, category, grade, selectedSlug]);

  useEffect(() => {
    if (!preview || preview.selected === selectedSlug) return;
    // Keep the preview over the incoming selection until its image can paint.
    const image = selectedSlug && preview.host.querySelector<HTMLImageElement>(".sb-selected");
    let active = true;
    const ready = image ? image.decode() : Promise.resolve();
    void ready.catch(() => {}).then(() => {
      if (active) setPreview((current) => current === preview ? null : current);
    });
    return () => { active = false; };
  }, [preview, selectedSlug]);

  // The card leans toward the pointer and a soft light follows it. The slot (not the tilted card) is measured so the
  // rectangle stays stable while the card rotates. Touch pointers and both motion settings skip all of it.
  const track = (event: ReactPointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse" || prefersReducedMotion()) return;
    const card = event.currentTarget;
    const slot = card.parentElement;
    if (!slot) return;
    const { clientX, clientY } = event;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const box = slot.getBoundingClientRect();
      if (box.width === 0 || box.height === 0) return;
      const px = Math.min(1, Math.max(0, (clientX - box.left) / box.width));
      const py = Math.min(1, Math.max(0, (clientY - box.top) / box.height));
      card.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
      card.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
      card.style.setProperty("--ry", `${((px - 0.5) * TILT_Y).toFixed(2)}deg`);
      card.style.setProperty("--rx", `${((0.5 - py) * TILT_X).toFixed(2)}deg`);
    });
  };
  const settle = (event: ReactPointerEvent<HTMLElement>) => {
    cancelAnimationFrame(frame.current);
    const card = event.currentTarget;
    for (const name of ["--mx", "--my", "--rx", "--ry"]) card.style.removeProperty(name);
  };

  const burst = (slug: string) => {
    if (prefersReducedMotion()) return;
    const id = nextBurst.current++;
    setBursts((current) => [...current, { id, slug }]);
    const timer = window.setTimeout(() => {
      timers.current.delete(timer);
      setBursts((current) => current.filter((entry) => entry.id !== id));
    }, 800);
    timers.current.add(timer);
  };

  const stopPreview = () => {
    cancelPreview();
    if (committingSelection.current) return;
    setPreview((current) => current?.visible && current.selected === selectedSlug ? { ...current, visible: false } : current);
  };
  const startPreview = (item: SubjectCardItem, delay = 0) => {
    cancelPreview();
    if (!selectedSlug || committingSelection.current || (item.active && !preview?.visible)) return;
    const timer = window.setTimeout(async () => {
      if (item.active) {
        stopPreview();
        return;
      }
      // Filter links can replace the server-rendered backdrop without remounting these cards.
      const host = root.current?.closest(".sb-page")?.querySelector<HTMLElement>(".sb-bg");
      if (!host) return;
      const image = new Image();
      image.src = `${WORLD_DIR}/${item.slug}-bg-v1.webp`;
      try {
        await image.decode();
      } catch {
        return;
      }
      if (previewTimer.current === timer) setPreview({ host, selected: selectedSlug, src: image.src, visible: true });
    }, delay);
    previewTimer.current = timer;
  };

  return (
    <nav ref={root} aria-label={ariaLabel} className="sc-nav">
      <Link prefetch={false} href={allHref} className="sc-all" aria-current={allActive ? "page" : undefined}>
        {allLabel}
      </Link>
      <ul
        className="sc-grid"
        onPointerLeave={stopPreview}
        onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) stopPreview(); }}
      >
        {items.map((item, index) => {
          const summary = account?.loggedIn && progress?.url === progressUrl ? progress.subjects[item.slug] : undefined;
          // If the catalogue has changed more recently than the progress cache, don't display mismatched counts.
          const hasProgress = summary && summary.total === item.count && summary.total > 0;
          const progressId = hasProgress ? `${descriptionId}-${item.slug}` : undefined;
          return (
            <li key={item.slug} className="sc-slot" style={{ "--sc": item.color, "--i": index } as CSSProperties}>
              <Link
                prefetch={false}
                href={item.href}
                className="sc-card"
                aria-current={item.active ? "page" : undefined}
                aria-describedby={progressId}
                onPointerEnter={(event) => { if (event.pointerType === "mouse") startPreview(item, HOVER_PREVIEW_DELAY_MS); }}
                onPointerMove={track}
                onPointerLeave={(event) => { settle(event); cancelPreview(); }}
                onClick={() => burst(item.slug)}
                onNavigate={() => {
                  cancelPreview();
                  committingSelection.current = !item.active;
                }}
                onFocus={(event) => { if (event.currentTarget.matches(":focus-visible")) startPreview(item); }}
              >
                <span className="sc-in">
                  <span className="sc-art">
                    <span className="sc-glow" aria-hidden />
                    <span className="sc-pad" aria-hidden />
                    <span className="sc-motes" aria-hidden>
                      {MOTES.map((mote, i) => (
                        <i key={i} style={{ "--x": mote.x, "--z": `${mote.z}px`, "--d": mote.d, "--dl": mote.dl } as CSSProperties} />
                      ))}
                    </span>
                    <Icon name={item.slug} size={64} className="sc-icon" />
                    <span className="sc-count">{item.count}</span>
                    {bursts.filter((entry) => entry.slug === item.slug).map((entry) => (
                      <span key={entry.id} className="sc-burst" aria-hidden>
                        {BURST.map((bit, i) => (
                          <i key={i} style={{ "--tx": `${bit.tx}px`, "--ty": `${bit.ty}px`, animationDelay: `${bit.delay}ms` } as CSSProperties} />
                        ))}
                      </span>
                    ))}
                  </span>
                  <span className="sc-name">{item.label}</span>
                  {hasProgress && (
                    <span className="sc-bar" aria-hidden>
                      <span id={progressId} className="sr-only">
                        {COMPLETED[locale].replace("{done}", number.format(summary.done)).replace("{total}", number.format(summary.total))}
                      </span>
                      <span style={{ width: `${(summary.done / summary.total) * 100}%` }} />
                    </span>
                  )}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      {selectedSlug && preview && createPortal(
        // eslint-disable-next-line @next/next/no-img-element
        <img className="sb-preview" data-on={preview.visible ? "" : undefined} src={preview.src} width={1536} height={1024} alt="" aria-hidden />,
        preview.host,
      )}
    </nav>
  );
}
