export const FPS = 30;
export const W = 1080;
export const H = 1920;

// Baloo 2 ExtraBold for headlines, Onest for UI text (Onest is also the site's body font).
// Both ship full Czech coverage (ěščřžýáíéúůďťňó, capitals, „ “ – ×), checked with fontTools on the
// @fontsource woff2 files. Swap the two names here to change the whole series.
export const DISPLAY = "'Baloo 2', Onest, system-ui, sans-serif";
export const UI = "Onest, system-ui, sans-serif";

export const C = {
  navy: "#10163f",
  ink: "#080b2a",
  panel: "#1b2268",
  panelHi: "#2b3490",
  cream: "#fff3d6",
  yellow: "#ffc933",
  coral: "#ff5a3c",
  blue: "#5aa9ff",
  mint: "#4ade9c",
  violet: "#7c5cff",
} as const;

export type Accent = "yellow" | "coral" | "blue" | "mint" | "violet";

// face = bright headline colour, deep = extrusion colour of the lettering and card edges.
export const ACCENT: Record<Accent, { face: string; deep: string }> = {
  yellow: { face: "#ffc933", deep: "#a86a00" },
  coral: { face: "#ff6a4a", deep: "#9b2412" },
  blue: { face: "#6cb4ff", deep: "#1f4f9e" },
  mint: { face: "#4ade9c", deep: "#0f7a52" },
  violet: { face: "#9a82ff", deep: "#3f2a9e" },
};
