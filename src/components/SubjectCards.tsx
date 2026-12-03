"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { useAccount } from "@/lib/use-account";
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
  items: SubjectCardItem[];
};

const WORLD_DIR = "/home/subjects";

export function SubjectCards({ ariaLabel, allHref, allLabel, allActive, items }: Props) {
  const root = useRef<HTMLElement>(null);
  const [account] = useAccount();
  const [progress, setProgress] = useState<Record<string, SubjectSummary> | null>(null);
  const [host, setHost] = useState<HTMLElement | null>(null);
  const [shown, setShown] = useState<string | null>(null);
  const [previewing, setPreviewing] = useState(false);

  useEffect(() => {
    const backdrop = root.current?.closest(".sb-page")?.querySelector<HTMLElement>(".sb-bg") ?? null;
    setHost(backdrop);
  }, []);

  useEffect(() => {
    if (!account?.loggedIn) return;
    const controller = new AbortController();
    fetch("/api/predmety", { signal: controller.signal })
      .then((response) => response.json())
      .then((result) => {
        if (result.loggedIn && result.subjects) setProgress(result.subjects);
      })
      .catch(() => {});
    return () => controller.abort();
  }, [account?.loggedIn]);

  const startPreview = (item: SubjectCardItem) => {
    if (!host || item.active) return;
    setShown(item.slug);
    setPreviewing(true);
  };
  const stopPreview = () => setPreviewing(false);

  return (
    <nav ref={root} aria-label={ariaLabel} className="sc-nav">
      <Link prefetch={false} href={allHref} className="sc-all" aria-current={allActive ? "page" : undefined}>
        {allLabel}
      </Link>
      <ul className="sc-grid">
        {items.map((item) => {
          const summary = account?.loggedIn ? progress?.[item.slug] : undefined;
          const pct = summary && summary.total > 0 ? Math.round((summary.done / summary.total) * 100) : null;
          return (
            <li key={item.slug} className="sc-slot" style={{ "--sc": item.color } as CSSProperties}>
              <Link
                prefetch={false}
                href={item.href}
                className="sc-card"
                aria-current={item.active ? "page" : undefined}
                onPointerEnter={(event) => { if (event.pointerType === "mouse") startPreview(item); }}
                onPointerLeave={stopPreview}
                onFocus={(event) => { if (event.currentTarget.matches(":focus-visible")) startPreview(item); }}
                onBlur={stopPreview}
              >
                <span className="sc-in">
                  <span className="sc-art">
                    <span className="sc-glow" aria-hidden />
                    <Icon name={item.slug} size={64} className="sc-icon" />
                    <span className="sc-count">{item.count}</span>
                  </span>
                  <span className="sc-name">{item.label}</span>
                  {pct !== null && (
                    <span className="sc-bar" aria-hidden>
                      <span style={{ width: `${pct}%` }} />
                    </span>
                  )}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      {host && shown && createPortal(
        // eslint-disable-next-line @next/next/no-img-element
        <img className="sb-preview" data-on={previewing ? "" : undefined} src={`${WORLD_DIR}/${shown}-bg-v1.webp`} width={1536} height={1024} alt="" aria-hidden decoding="async" />,
        host,
      )}
    </nav>
  );
}
