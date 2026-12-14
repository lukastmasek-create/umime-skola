import { useId, useState } from "react";
import Link from "next/link";
import { authEntryHref } from "@/lib/auth-next";
import { getFarmText } from "@/i18n/farm";
import type { Locale } from "@/i18n/config";

type GateProps = {
  locale: Locale;
  slug: "zakladna" | "mazlicci" | "mesto" | "ekonomika";
  text: { title: string; loading: string; unavailable: string; login: string };
  intro: string;
  prompt: string;
  load: "loading" | "login" | "unavailable" | "ready";
  retry: () => void;
};

export function IdleGate({ locale, slug, text, intro, prompt, load, retry }: GateProps) {
  const art = { zakladna: "oc-orbit", mazlicci: "oc-habitat", mesto: "oc-city", ekonomika: "oc-economy" }[slug];
  return (
    <div className="oc-game">
      <section className="oc-card oc-gate">
        <div className="oc-stack">
          <h1>{text.title}</h1>
          <p>{intro}</p>
          {load === "loading" ? <p role="status">{text.loading}</p> : load === "login" ? (
            <>
              <p className="oc-muted">{prompt}</p>
              <Link className="oc-btn oc-main" href={authEntryHref(locale, "prihlaseni", { next: `/${locale}/stale-hry/${slug}` })}>
                {text.login}
              </Link>
            </>
          ) : (
            <>
              <p role="alert">{text.unavailable}</p>
              <button className="oc-btn oc-main" type="button" onClick={retry}>{getFarmText(locale).retry}</button>
            </>
          )}
        </div>
        <div className={art} aria-hidden />
      </section>
    </div>
  );
}

// Leave form drafts and challenges mounted when the player opens a different tab.
export function useIdleDeck<T extends string>(initial: T, onChange?: (key: T) => void) {
  const id = useId();
  const [active, setActive] = useState(initial);

  function choose(key: T) {
    onChange?.(key);
    setActive(key);
  }

  function jump(key: T) {
    choose(key);
    document.getElementById(`${id}-tab-${key}`)?.focus();
  }

  function navigation(title: string, entries: { key: T; label: string; ready?: number }[]) {
    return (
      <div role="tablist" aria-label={title} className="oc-tabs">
        {entries.map(({ key, label, ready }, index) => (
          <button
            key={key}
            type="button"
            role="tab"
            id={`${id}-tab-${key}`}
            aria-controls={`${id}-panel-${key}`}
            aria-selected={key === active}
            tabIndex={key === active ? 0 : -1}
            className="oc-btn"
            onClick={() => choose(key)}
            onKeyDown={(event) => {
              const last = entries.length - 1;
              const next = event.key === "ArrowRight" ? (index + 1) % entries.length
                : event.key === "ArrowLeft" ? (index + last) % entries.length
                  : event.key === "Home" ? 0 : event.key === "End" ? last : null;
              if (next === null) return;
              event.preventDefault();
              jump(entries[next].key);
            }}
          >
            {label}
            {!!ready && <span className="oc-ready"><span className="sr-only"> ({ready})</span></span>}
          </button>
        ))}
      </div>
    );
  }

  function panel(key: T) {
    return {
      role: "tabpanel",
      id: `${id}-panel-${key}`,
      "aria-labelledby": `${id}-tab-${key}`,
      tabIndex: 0,
      hidden: active !== key,
    };
  }

  return { active, navigation, panel, jump };
}
