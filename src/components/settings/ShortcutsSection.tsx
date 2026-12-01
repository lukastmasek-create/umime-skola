"use client";

import { useId, useSyncExternalStore } from "react";
import type { Locale } from "@/i18n/config";
import { getSettingsLookText } from "@/i18n/settings-look";
import { SettingRow } from "./ui-kit";
import { enableGShortcuts, shortcutsBrowserOnly } from "@/i18n/shortcut-preference";
import { getShortcutsEnabled, setShortcutsEnabled, subscribeToShortcutsChange } from "@/lib/shortcut-preference";

const getServerSnapshot = () => true;

// Přehled zkratek z GlobalShortcuts (G + písmeno).
export function ShortcutsSection({ locale }: { locale: Locale }) {
  const t = getSettingsLookText(locale);
  const hintId = useId();
  const enabled = useSyncExternalStore(subscribeToShortcutsChange, getShortcutsEnabled, getServerSnapshot);
  const rows: [string, string][] = [
    ["H", t.scHome], ["K", t.scCourses], ["D", t.scQuiz], ["Z", t.scBoards], ["O", t.scShop], ["N", t.scSettings],
  ];
  return (
    <SettingRow title={t.shortcuts} hint={t.shortcutsHint}>
      <label className="mb-4 flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-xl border-2 border-[var(--border-soft)] bg-[var(--surface-muted)] px-4 py-2">
        <span className="font-bold">
          {enableGShortcuts[locale]}
          <span id={hintId} className="block text-sm font-normal text-[var(--muted)]">{shortcutsBrowserOnly[locale]}</span>
        </span>
        <input
          type="checkbox"
          role="switch"
          aria-label={enableGShortcuts[locale]}
          aria-describedby={hintId}
          checked={enabled}
          onChange={(event) => setShortcutsEnabled(event.currentTarget.checked)}
          className="h-5 w-5 shrink-0 accent-[var(--brand-500)]"
        />
      </label>
      {enabled && <>
        <p className="mb-3 text-sm text-[var(--muted)]">{t.shortcutsHow}</p>
        <ul className="grid gap-2 sm:grid-cols-2">
          {rows.map(([k, label]) => (
            <li key={k} className="flex items-center justify-between gap-2 rounded-xl bg-[var(--surface-muted)] px-4 py-2.5 text-sm font-medium">
              {label}
              <span className="flex shrink-0 items-center gap-1.5">
                <kbd className="rounded-md border border-[var(--field-border)] bg-[var(--surface)] px-2 py-0.5 text-xs font-bold">G</kbd>
                <kbd className="rounded-md border border-[var(--field-border)] bg-[var(--surface)] px-2 py-0.5 text-xs font-bold">{k}</kbd>
              </span>
            </li>
          ))}
        </ul>
      </>}
    </SettingRow>
  );
}
