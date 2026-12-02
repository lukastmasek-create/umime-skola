// Vlastní akcentní barva: přepíše značkové barvy přímo na <html>.
// Stejnou logiku opakuje THEME_INIT_SCRIPT, aby barva nepoblikla při načtení.
export const ACCENT_PRESETS = ["#1f2347", "#f0413a", "#22a84a", "#2f86f0", "#a855f7"] as const;
export const DEFAULT_ACCENT = "#4146f8";

export function normalizeHex(input: string): string | null {
  const v = input.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{6}$/.test(v)) return `#${v.toLowerCase()}`;
  if (/^[0-9a-fA-F]{3}$/.test(v)) return `#${v.split("").map((c) => c + c).join("").toLowerCase()}`;
  return null;
}

export function applyAccent(hex: string | null) {
  const s = document.documentElement.style;
  if (hex) s.setProperty("--user-accent", hex);
  else s.removeProperty("--user-accent");
}
