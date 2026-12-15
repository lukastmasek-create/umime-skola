"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { getEconomyTickerText, TICKER_VERSION } from "@/i18n/economy-ticker";
import { useExitPresence } from "@/lib/use-exit-presence";
import type { Locale } from "@/i18n/config";

const DISMISS_KEY = "umime:ticker-dismissed";

function read() {
  try {
    return localStorage.getItem(DISMISS_KEY);
  } catch {
    return null;
  }
}

function write(value: string) {
  try {
    localStorage.setItem(DISMISS_KEY, value);
  } catch {
    // bez úložiště se lišta jen znovu objeví po načtení stránky
  }
}

// Lišta s tržními zprávami ze hry Ekonomika (zobrazuje se jen na stránce hry). Zprávy se posouvají (pauza najetím myši),
// při vypnutých animacích zůstanou statické a dají se odscrollovat. Zavřená lišta se nepamatuje jen
// do změny TICKER_VERSION. Bez localStorage se lišta prostě ukáže znovu po každém načtení.
const noSubscribe = () => () => {};

export function EconomyTicker({ locale, inGame = false }: { locale: Locale; inGame?: boolean }) {
  const t = getEconomyTickerText(locale);
  // Na serveru i při hydrataci se lišta skryje; po načtení v prohlížeči se ukáže, pokud ji hráč nezavřel.
  const dismissedBefore = useSyncExternalStore(
    noSubscribe,
    () => read() === TICKER_VERSION,
    () => true,
  );
  const [closed, setClosed] = useState(false);
  const presence = useExitPresence(!dismissedBefore && !closed ? true : null);

  if (!presence.value) return null;

  // Zprávy jsou dvakrát za sebou, aby posun o polovinu šířky navazoval bez skoku.
  const duration = Math.max(40, t.items.length * 12);

  return (
    <div
      {...presence.exitProps}
      role="region"
      aria-label={t.label}
      className={`econ-ticker-wrap border-b-2 border-[var(--edge)]${inGame ? "" : " accent-fill"}`}
    >
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-1.5 text-sm font-semibold sm:px-6">
        <span className="econ-ticker-label shrink-0 rounded-md border-2 border-[var(--edge)] bg-[#16132b] px-2 py-0.5 text-xs font-bold uppercase tracking-wide text-[var(--warning-text)]">
          {t.label}
        </span>
        <div className="econ-ticker min-w-0 flex-1" tabIndex={0} role="group" aria-label={t.label}>
          <div className="econ-ticker-track" style={{ animationDuration: `${duration}s` }}>
            <div className="econ-ticker-group">
              {t.items.map((item) => (
                <span key={item} className="econ-ticker-item">
                  {item}
                </span>
              ))}
            </div>
            <div className="econ-ticker-group" aria-hidden>
              {t.items.map((item) => (
                <span key={item} className="econ-ticker-item">
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>
        <span className="hidden shrink-0 text-xs font-medium opacity-80 md:inline">({t.disclaimer})</span>
        {!inGame && (
          <Link href={`/${locale}/stale-hry/ekonomika`} className="shrink-0 underline">
            {t.open}
          </Link>
        )}
        <button
          type="button"
          aria-label={t.dismiss}
          onClick={(event) => {
            write(TICKER_VERSION);
            const button = event.currentTarget;
            if (document.activeElement === button) {
              button.closest(".fs-frame")?.querySelector<HTMLElement>(".game-page-toolbar button, .fs-bar button")
                ?.focus({ preventScroll: true });
            }
            setClosed(true);
          }}
          className="-my-1.5 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md leading-none hover:bg-black/10"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
