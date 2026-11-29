/** Formátování čísel podle české typografie (desetinná čárka). */
export function fmt(v: number, digits = 2): string {
  if (!Number.isFinite(v)) return v > 0 ? "∞" : v < 0 ? "−∞" : "–";
  const s = new Intl.NumberFormat("cs-CZ", { minimumFractionDigits: digits, maximumFractionDigits: digits, useGrouping: false }).format(v);
  return s.replace("-", "−");
}

/** Zvolí počet desetinných míst podle velikosti čísla. */
export function autoDigits(v: number): number {
  const a = Math.abs(v);
  if (a === 0) return 0;
  if (a >= 1000) return 0;
  if (a >= 100) return 1;
  if (a >= 10) return 2;
  if (a >= 1) return 2;
  if (a >= 0.1) return 3;
  return 4;
}
export const fmtAuto = (v: number) => fmt(v, autoDigits(v));
