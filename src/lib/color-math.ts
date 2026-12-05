// Čisté funkce pro výběr barvy ve šatníku: převody HEX ↔ HSV, přijetí zkráceného zápisu a kontrast.
// Nic tu nesahá na DOM, takže se dá ověřit samostatným testem.

export type Hsv = { h: number; s: number; v: number }; // h 0–360, s a v 0–1

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

// Přijme "abc", "#abc", "aabbcc", "#AABBCC" a vrátí "#aabbcc"; cokoli jiného je null.
export function normalizeHexInput(raw: string): string | null {
  const s = raw.trim().replace(/^#/, "").toLowerCase();
  if (/^[0-9a-f]{3}$/.test(s)) return `#${s[0]}${s[0]}${s[1]}${s[1]}${s[2]}${s[2]}`;
  if (/^[0-9a-f]{6}$/.test(s)) return `#${s}`;
  return null;
}

function channels(hex: string): [number, number, number] | null {
  const n = normalizeHexInput(hex);
  if (!n) return null;
  return [parseInt(n.slice(1, 3), 16), parseInt(n.slice(3, 5), 16), parseInt(n.slice(5, 7), 16)];
}

export function hexToHsv(hex: string): Hsv | null {
  const c = channels(hex);
  if (!c) return null;
  const [r, g, b] = c.map((x) => x / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return { h, s: max === 0 ? 0 : d / max, v: max };
}

export function hsvToHex({ h, s, v }: Hsv): string {
  const hh = ((h % 360) + 360) % 360;
  const ss = clamp(s, 0, 1);
  const vv = clamp(v, 0, 1);
  const k = (n: number) => (n + hh / 60) % 6;
  const f = (n: number) => vv - vv * ss * Math.max(0, Math.min(k(n), 4 - k(n), 1));
  const to = (x: number) => Math.round(clamp(x, 0, 1) * 255).toString(16).padStart(2, "0");
  return `#${to(f(5))}${to(f(3))}${to(f(1))}`;
}

function luminance(hex: string): number {
  const c = channels(hex);
  if (!c) return 0;
  const [r, g, b] = c.map((x) => {
    const v = x / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// Poměr kontrastu podle WCAG (1–21).
export function contrastRatio(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

// Tmavý nebo světlý text, který je na dané barvě čitelnější.
export function readableOn(hex: string): "#0b0818" | "#ffffff" {
  return contrastRatio(hex, "#0b0818") >= contrastRatio(hex, "#ffffff") ? "#0b0818" : "#ffffff";
}
