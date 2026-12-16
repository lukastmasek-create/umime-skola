"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { CodeExercises, useExerciseWorkspace } from "@/components/CodeExercises";
import { SketchIcon } from "@/components/SketchIcons";
import { CodePlayground, usePlaygroundWorkspace } from "@/components/CodePlayground";
import { CodeSandbox } from "@/components/CodeSandbox";

const tabs = [
  { key: "cviceni", label: "Cvičení", icon: "pencil" },
  { key: "volny", label: "Volný editor", icon: "code" },
  { key: "list", label: "Čistý list", icon: "scroll" },
] as const;
type Mode = (typeof tabs)[number]["key"];

export function CodeWorkspace() {
  const [mode, setMode] = useState<Mode>("cviceni");
  const [focusMode, setFocusMode] = useState<Mode>("cviceni");
  const id = useId();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  // Keep data here, but mount only the current editor and its effects/preview.
  const exercises = useExerciseWorkspace();
  const playground = usePlaygroundWorkspace();

  function focusTab(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    let next: number;
    switch (event.key) {
      case "ArrowLeft": next = (index + tabs.length - 1) % tabs.length; break;
      case "ArrowRight": next = (index + 1) % tabs.length; break;
      case "Home": next = 0; break;
      case "End": next = tabs.length - 1; break;
      default: return;
    }
    event.preventDefault();
    tabRefs.current[next]?.focus();
  }

  return (
    <div>
      <p className="code-workspace-note">
        Při přepínání zůstanou rozepsaná cvičení i úpravy ve Volném editoru, dokud máš tuto stránku otevřenou.
      </p>
      <div
        role="tablist"
        aria-label="Režim"
        className="code-workspace-tabs mb-5 flex flex-wrap gap-2"
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setFocusMode(mode);
        }}
      >
        {tabs.map((tab, index) => {
          const active = mode === tab.key;
          return (
            <button
              key={tab.key}
              ref={(node) => { tabRefs.current[index] = node; }}
              id={`${id}-tab-${tab.key}`}
              type="button"
              role="tab"
              aria-selected={active}
              aria-controls={`${id}-panel-${tab.key}`}
              tabIndex={focusMode === tab.key ? 0 : -1}
              onFocus={() => setFocusMode(tab.key)}
              onClick={() => { setMode(tab.key); setFocusMode(tab.key); }}
              onKeyDown={(event) => focusTab(event, index)}
              className={`sk-tab inline-flex items-center gap-2 rounded-lg border-2 px-4 py-2 text-sm font-bold ${
                active
                  ? "border-[#ffc933] accent-fill [--control-accent:#ffc933] shadow-[3px_3px_0_#16132b]"
                  : "border-[#35305f] bg-[#221e44] text-[#cfc8e4] hover:border-[#8d99ff]"
              }`}
            >
              <SketchIcon kind={tab.icon} size={18} />
              {tab.label}
            </button>
          );
        })}
      </div>
      {tabs.map(({ key }) => (
        <div
          key={key}
          id={`${id}-panel-${key}`}
          role="tabpanel"
          aria-labelledby={`${id}-tab-${key}`}
          hidden={mode !== key}
          tabIndex={mode === key ? 0 : undefined}
          className="code-workspace-panel"
        >
          {mode === key && (
            key === "cviceni" ? <CodeExercises workspace={exercises} />
              : key === "volny" ? <CodePlayground workspace={playground} />
              : <CodeSandbox />
          )}
        </div>
      ))}
    </div>
  );
}
