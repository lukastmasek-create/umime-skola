"use client";

// Řádek nastavení jako karta (stejný vzhled jako karty na úvodní stránce): nadpis + popisek vlevo, ovládací prvek vpravo.
export function SettingRow({ title, hint, control, children }: { title: string; hint?: string; control?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="card refresh-settings-row p-5 sm:p-6">
      <div className="settings-row-head">
        <h2 className="type-h4 font-bold">{title}</h2>
        {control}
        {hint && <p className="text-sm text-[var(--faint)]">{hint}</p>}
      </div>
      {children && <div className="mt-5">{children}</div>}
    </div>
  );
}

export function Switch({ checked, onChange, label, disabled, describedBy }: { checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean; describedBy?: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      aria-disabled={disabled || undefined}
      aria-describedby={describedBy}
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
    <label className="settings-preview relative flex min-w-0 cursor-pointer flex-col">
      <input type="radio" name={name} value={value} checked={active} onChange={onChange} className="sr-only" />
      {children}
      <span className="flex min-w-0 flex-1 items-center gap-2 text-sm font-bold">
        <span className="settings-tick grid h-5 w-5 shrink-0 place-items-center border-2">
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

// Jeden pixelový výhled, pro automatický motiv půl dne a půl noci.
export function ThemeMini({ mode }: { mode: "light" | "dark" | "split" }) {
  const view = (night: boolean) => (
    <svg viewBox="0 0 100 44" preserveAspectRatio="xMidYMid slice" shapeRendering="crispEdges">
      <path fill={night ? "#20295e" : "#71c7ed"} d="M0 0H100V44H0Z" />
      <path fill={night ? "#534e91" : "#ffe799"} d="M0 16H100V38H0Z" />
      <path fill={night ? "#9574b5" : "#ffbc6c"} d="M0 22H100V38H0Z" />
      {night ? (
        <path fill="#fff1bc" d="M64 4h3v7h7v3h-2v2h-8v-2h-2V6h2Z M29 5h2v2h-2Z M41 10h2v2h-2Z M55 4h2v2h-2Z M84 9h2v2h-2Z" />
      ) : (
        <path fill="#fff9cd" d="M30 4h8v2h2v8h-2v2h-8v-2h-2V6h2Z M55 8h5V6h8v2h5v3H55Z" />
      )}
      <path fill={night ? "#393975" : "#4783ad"} d="M0 14H11v3h6v4h5v4h13v-3h5v-4h5v-4h6v4h5v5h5v5h10v-4h6v-5h7v-4h8v-4h8V44H0Z" />
      <path fill={night ? "#1c2250" : "#215779"} d="M0 20h8v3h9v4h9v4h16v3h18v-3h10v-4h12v-3h9v-3h9V44H0Z" />
      <path fill={night ? "#101932" : "#163f4b"} d="M0 25h10v5h9v4h9v-4h2v-5h2v5h2v4h2v3h12v2h16v-3h5v-4h2v-5h2v5h2v3h5v-5h10v-6h10V44H0Z" />
    </svg>
  );
  return (
    <span className="settings-scene" aria-hidden="true">
      {mode !== "dark" && view(false)}
      {mode !== "light" && view(true)}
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
          className="settings-choice relative inline-flex cursor-pointer items-center"
        >
          <input type="radio" name={name} value={o.id} checked={value === o.id} onChange={() => onChange(o.id)} className="sr-only" />
          <span className="min-w-0 wrap-anywhere">{o.label}</span>
        </label>
      ))}
    </div>
  );
}
