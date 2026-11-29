/** Společné třídy tlačítek a polí obou simulátorů (existující CSS proměnné + Tailwind). */
export const btn =
  "inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border-2 border-[var(--edge)] bg-[var(--surface)] px-3 py-1.5 text-sm font-bold text-[var(--foreground)] transition hover:bg-[var(--surface-muted)] focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-500)] disabled:cursor-not-allowed disabled:opacity-45";
export const btnPrimary =
  "inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border-2 border-[var(--edge)] bg-[var(--accent-yellow)] px-3 py-1.5 text-sm font-bold text-[#16132b] transition hover:brightness-105 focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-500)] disabled:cursor-not-allowed disabled:opacity-45";
export const field =
  "min-h-[40px] rounded-lg border-2 border-[var(--field-border)] bg-[var(--surface)] px-2 py-1 text-sm text-[var(--foreground)] focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-[var(--brand-500)]";
export const card = "rounded-2xl border-2 border-[var(--edge)] bg-[var(--surface)] p-4";
