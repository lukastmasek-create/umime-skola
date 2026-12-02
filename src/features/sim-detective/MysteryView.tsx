"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { AccuseTab } from "./AccuseTab";
import { BoardTab } from "./BoardTab";
import { PlacesTab } from "./PlacesTab";
import { TimelineTab } from "./TimelineTab";
import { WitnessesTab } from "./WitnessesTab";
import { fmtTime } from "./logic";
import { placeName } from "./progress";
import type { Progress } from "./store";
import { T } from "./text";
import type { Mystery } from "./types";
import { btn, card } from "./ui";

export interface TabProps {
  m: Mystery;
  progress: Progress;
  update: (fn: (p: Progress) => Progress) => void;
  notify: (msg: string) => void;
}

const TABS = ["places", "witnesses", "timeline", "board", "accuse"] as const;
type TabId = (typeof TABS)[number];

export function MysteryView(props: {
  mystery: Mystery;
  progress: Progress;
  update: (fn: (p: Progress) => Progress) => void;
  onBack: () => void;
  onReset: () => void;
}) {
  const { mystery: m, progress, update } = props;
  const [tab, setTab] = useState<TabId>("places");
  const [message, setMessage] = useState("");
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const i = TABS.indexOf(tab);
    let next = i;
    if (e.key === "ArrowRight") next = (i + 1) % TABS.length;
    else if (e.key === "ArrowLeft") next = (i + TABS.length - 1) % TABS.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = TABS.length - 1;
    else return;
    e.preventDefault();
    setTab(TABS[next]);
    tabRefs.current[TABS[next]]?.focus();
  };

  const tabProps: TabProps = { m, progress, update, notify: setMessage };

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button type="button" className={btn} onClick={props.onBack}>
          {T.back}
        </button>
        <button type="button" className={`${btn} !min-h-9 !text-xs`} onClick={props.onReset}>
          {T.resetProgress}
        </button>
      </div>

      <section className={card}>
        <h2 className="text-2xl font-bold" style={{ fontFamily: "var(--font-heading)" }}>
          {m.title}
        </h2>
        <p className="mt-3 max-w-3xl leading-relaxed text-[var(--muted)]">{m.intro}</p>
        <p className="mt-3 text-sm">
          <strong>Co se stalo:</strong> {m.crime.what}, v místě „{placeName(m, m.crime.placeId)}“, někdy mezi {fmtTime(m.crime.from)} a {fmtTime(m.crime.to)}.
        </p>
        <p className="mt-1 text-xs text-[var(--faint)]">{T.summaryFound(progress.evidence.length, progress.statements.length)}</p>
      </section>

      <div role="tablist" aria-label={T.tabsLabel} className="flex gap-2 overflow-x-auto pb-1">
        {TABS.map((id) => (
          <button
            key={id}
            ref={(el) => {
              tabRefs.current[id] = el;
            }}
            type="button"
            role="tab"
            id={`tab-${id}`}
            aria-selected={tab === id}
            aria-controls={`panel-${id}`}
            tabIndex={tab === id ? 0 : -1}
            onKeyDown={onKey}
            onClick={() => setTab(id)}
            className={`${btn} shrink-0 ${tab === id ? "!bg-[var(--brand-fill)] !text-white" : ""}`}
          >
            {T.tabs[id]}
          </button>
        ))}
      </div>

      <p role="status" aria-live="polite" className={`min-h-5 text-sm font-semibold text-[var(--success-text)] ${message ? "" : "invisible"}`}>
        {message || "."}
      </p>

      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} tabIndex={0} className="min-w-0 focus-visible:outline-none">
        {tab === "places" && <PlacesTab {...tabProps} />}
        {tab === "witnesses" && <WitnessesTab {...tabProps} />}
        {tab === "timeline" && <TimelineTab {...tabProps} />}
        {tab === "board" && <BoardTab {...tabProps} />}
        {tab === "accuse" && <AccuseTab {...tabProps} />}
      </div>
    </div>
  );
}
