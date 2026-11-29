// Sdílené třídy vzhledu (Tailwind + proměnné z globals.css).
export const card = "rounded-2xl border-2 border-[var(--edge)] bg-[var(--surface)] p-4 sm:p-5";
export const btn =
  "inline-flex min-h-11 items-center justify-center rounded-xl border-2 border-[var(--edge)] bg-[var(--surface-muted)] px-4 py-2 text-sm font-bold hover:bg-[var(--brand-50)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-500)] disabled:cursor-not-allowed disabled:opacity-50";
export const btnPrimary = `${btn} !bg-[var(--brand-500)] !text-white hover:!bg-[var(--brand-600)]`;
export const btnSmall =
  "inline-flex min-h-9 items-center justify-center rounded-lg border-2 border-[var(--edge)] bg-[var(--surface-muted)] px-3 py-1 text-xs font-bold hover:bg-[var(--brand-50)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-500)]";
export const select =
  "min-h-9 w-full rounded-lg border-2 border-[var(--field-border)] bg-[var(--surface)] px-2 text-xs focus-visible:outline-2 focus-visible:outline-[var(--brand-500)]";
export const tag = "inline-block rounded-md bg-[var(--surface-muted)] px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-[var(--faint)]";
