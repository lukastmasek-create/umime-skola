"use client";

import { headingStyle } from "./ui";

// Řádek nastavení jako karta (stejný vzhled jako karty na úvodní stránce): nadpis + popisek vlevo, ovládací prvek vpravo.
export function SettingRow({ title, hint, control, children }: { title: string; hint?: string; control?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="card refresh-settings-row p-5 sm:p-6">
      <div className="settings-row-head">
        <div className="min-w-0">
          <h3 className="text-base font-bold" style={headingStyle}>{title}</h3>
          {hint && <p className="mt-0.5 text-sm text-[var(--faint)]">{hint}</p>}
        </div>
        {control && <div className="min-w-0 max-w-full">{control}</div>}
      </div>
      {children && <div className="mt-5">{children}</div>}
    </div>
  );
}

export function Switch({ checked, onChange, label, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      aria-disabled={disabled || undefined}
      onClick={() => !disabled && onChange(!checked)}
      className="settings-switch"
    >
      <span aria-hidden="true" />
    </button>
  );
}

// Karta s náhledem a „radio“ kolečkem pod ním.
export function PreviewCard({ active, name, value, onChange, label, children }: { active: boolean; name: string; value: string; onChange: () => void; label: string; children: React.ReactNode }) {
  return (
    <label
      className={`settings-preview relative flex cursor-pointer min-w-0 flex-col overflow-hidden rounded-2xl border-2 text-left ${active ? "border-[var(--brand-500)]" : "border-[var(--border-soft)] hover:border-[var(--edge)]"}`}
    >
      <input type="radio" name={name} value={value} checked={active} onChange={onChange} className="sr-only" />
      <span className="p-3">{children}</span>
      <span className={`flex w-full flex-1 items-center gap-2 px-3 py-2.5 text-sm font-medium ${active ? "bg-[var(--brand-50)] text-[var(--brand-600)]" : "text-[var(--foreground)]"}`}>
        <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 ${active ? "border-[var(--brand-500)] bg-[var(--brand-fill)] text-white" : "border-[var(--field-border)]"}`}>
          {active && (
            <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <path d="M2.5 6.5l2.2 2.2L9.5 3.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </span>
        <span className="min-w-0 wrap-anywhere">{label}</span>
      </span>
    </label>
  );
}

// Miniatura okna aplikace pro náhled motivu.
export function ThemeMini({ mode }: { mode: "light" | "dark" | "split" }) {
  const pane = (dark: boolean) => (
    <span className={`flex h-full flex-1 gap-1.5 p-1.5 ${dark ? "bg-[#2b3340]" : "bg-[#f6f6fb]"}`}>
      <span className={`w-1/5 rounded-sm ${dark ? "bg-[#3a4352]" : "bg-[#e7e8f2]"}`} />
      <span className="flex flex-1 flex-col gap-1.5">
        <span className={`h-2 w-1/2 rounded-sm ${dark ? "bg-[#3a4352]" : "bg-[#e7e8f2]"}`} />
        <span className="grid flex-1 grid-cols-2 gap-1.5">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className={`rounded-sm ${dark ? "bg-[#3a4352]" : "bg-[#e7e8f2]"}`} />
          ))}
        </span>
      </span>
    </span>
  );
  return (
    <span className="flex h-24 overflow-hidden rounded-lg border border-black/10" aria-hidden>
      {mode === "light" && pane(false)}
      {mode === "dark" && pane(true)}
      {mode === "split" && (
        <>
          {pane(false)}
          {pane(true)}
        </>
      )}
    </span>
  );
}

// Skupina vzájemně se vylučujících voleb.
export function SegmentedPills<T extends string>({ name, label, value, options, onChange }: { name: string; label: string; value: T; options: { id: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => (
        <label
          key={o.id}
          className={`settings-choice relative inline-flex cursor-pointer items-center px-4 py-2 text-sm font-medium ${value === o.id ? "bg-[var(--brand-fill)] text-white" : "bg-[var(--surface-muted)] text-[var(--muted)] hover:bg-[var(--brand-50)]"}`}
        >
          <input type="radio" name={name} value={o.id} checked={value === o.id} onChange={() => onChange(o.id)} className="sr-only" />
          <span className="min-w-0 wrap-anywhere">{o.label}</span>
        </label>
      ))}
    </div>
  );
}
