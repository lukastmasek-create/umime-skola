"use client";

import { useCallback, useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { useAccount } from "@/lib/use-account";
import { tr8, type Locale } from "@/i18n/config";
import type { CategorySlug } from "@/lib/taxonomy";
import { prefersReducedMotion } from "@/lib/motion";
import type { SubjectSummary } from "@/app/api/predmety/route";
import { tiltLeave, tiltMove } from "./cardTilt";

// Výběr předmětu na stránce kategorie kurzů: karty ve stejném stupňovitém stylu jako schody na /kurzy.
// Každá karta je obyčejný odkaz na filtr předmětu (funguje i bez JavaScriptu). Přihlášenému se pod názvem
// ukáže skutečný postup z /api/predmety. Najetí nebo fokus ukáže svět předmětu v pozadí stránky (.sb-bg).

export type SubjectCardItem = { slug: string; label: string; color: string; count: number; href: string; active: boolean; backgroundSrc: string };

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

type Preview = {
  host: HTMLElement;
  selected?: string;
  layers: { id: number; src: string }[];
  visible: boolean;
};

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

const BURST = Array.from({ length: 10 }, (_, i) => {
  const angle = (i / 10) * Math.PI * 2;
  const reach = 46 + (i % 3) * 14;
  return { tx: Math.round(Math.cos(angle) * reach), ty: Math.round(Math.sin(angle) * reach * 0.8), delay: (i % 4) * 20 };
});

export function SubjectCards({ ariaLabel, allHref, allLabel, allActive, selectedSlug, category, grade, locale, items }: Props) {
  const root = useRef<HTMLElement>(null);
  const [account] = useAccount();
  const descriptionId = useId();
  const number = new Intl.NumberFormat(locale);
  const scope = new URLSearchParams({ category });
  if (grade !== undefined) scope.set("trida", String(grade));
  const progressUrl = `/api/predmety?${scope}`;
  const [progress, setProgress] = useState<{ url: string; subjects: Record<string, SubjectSummary> } | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [bursts, setBursts] = useState<{ id: number; slug: string }[]>([]);
  const pendingPreview = useRef<HTMLImageElement | null>(null);
  const nextPreview = useRef(0);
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
    return () => pending.forEach((timer) => window.clearTimeout(timer));
  }, []);

  const cancelPreview = useCallback(() => {
    pendingPreview.current = null;
  }, []);

  useEffect(() => {
    committingSelection.current = false;
    return cancelPreview;
  }, [cancelPreview, selectedSlug]);

  useEffect(() => {
    if (!preview || preview.selected === selectedSlug) return;
    // Keep the preview over the incoming selection until its image can paint.
    const image = selectedSlug && preview.host.querySelector<HTMLImageElement>(".sb-selected");
    let active = true;
    const ready = image ? image.decode() : Promise.resolve();
    void ready.catch(() => {}).then(() => {
      if (active) {
        setPreview((current) => current === preview ? { ...preview, selected: selectedSlug, visible: false } : current);
      }
    });
    return () => { active = false; };
  }, [preview, selectedSlug]);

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
  const startPreview = async (item: SubjectCardItem) => {
    cancelPreview();
    if (committingSelection.current) return;
    if (item.active) {
      stopPreview();
      return;
    }
    const host = root.current?.closest(".sb-page")?.querySelector<HTMLElement>(".sb-bg");
    if (!host) return;
    const image = new Image();
    pendingPreview.current = image;
    image.src = item.backgroundSrc;
    try {
      await image.decode();
    } catch {
      return;
    }
    if (pendingPreview.current === image) {
      const layer = { id: nextPreview.current++, src: item.backgroundSrc };
      setPreview((current) => {
        const layers = current?.host === host ? current.layers : [];
        return {
          host,
          selected: selectedSlug,
          layers: layers.at(-1)?.src === layer.src ? layers : [...layers, layer],
          visible: true,
        };
      });
    }
  };

  const finishFade = (id: number) => {
    setPreview((current) => {
      if (!current) return current;
      const index = current.layers.findIndex((layer) => layer.id === id);
      // This layer is now opaque, so any layers behind it can be removed.
      return index > 0 ? { ...current, layers: current.layers.slice(index) } : current;
    });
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
            <li key={item.slug} className="sc-slot" style={{ "--subject-accent": item.color, "--i": index } as CSSProperties}>
              <Link
                prefetch={false}
                href={item.href}
                className="sc-card"
                aria-current={item.active ? "page" : undefined}
                aria-describedby={progressId}
                onPointerEnter={(event) => { if (event.pointerType === "mouse") void startPreview(item); }}
                onPointerMove={tiltMove}
                onPointerLeave={(event) => { tiltLeave(event); cancelPreview(); }}
                onPointerCancel={(event) => { tiltLeave(event); cancelPreview(); }}
                onClick={() => burst(item.slug)}
                onNavigate={() => {
                  cancelPreview();
                  committingSelection.current = !item.active;
                }}
                onFocus={(event) => { if (event.currentTarget.matches(":focus-visible")) void startPreview(item); }}
              >
                <span className="sc-in">
                  <span className="sc-art">
                    <span className="sc-glow" aria-hidden />
                    <span className="sc-pad" aria-hidden />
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
      {preview && createPortal(
        <div className="sb-preview-stack" data-on={preview.visible ? "" : undefined}>
          {preview.layers.map(({ id, src }) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={id} className="sb-preview" src={src} width={1536} height={1024} alt="" onAnimationEnd={() => finishFade(id)} />
          ))}
        </div>,
        preview.host,
      )}
    </nav>
  );
}
