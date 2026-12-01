// Homepage background pool. Scenes are picked by the visitor's local time of day and season.
export type TimeOfDay = "day" | "dusk" | "night";
export type Season = "spring" | "summer" | "autumn" | "winter";

export type HomeScene = { src: string; times: TimeOfDay[]; seasons: Season[] };

const ALL: Season[] = ["spring", "summer", "autumn", "winter"];

export const HOME_SCENES: HomeScene[] = [
  { src: "/home/world/world-1.webp", times: ["dusk"], seasons: ["spring", "summer", "autumn"] }, // dusk valley
  { src: "/home/world/world-2.webp", times: ["dusk", "night"], seasons: ["spring", "summer"] }, // lantern lake
  { src: "/home/world/world-3.webp", times: ["day"], seasons: ["spring", "summer"] }, // sunny coast
  { src: "/home/world/world-4.webp", times: ["night"], seasons: ALL }, // night bridge
  { src: "/home/world/world-5.webp", times: ["night"], seasons: ["autumn", "winter"] }, // storm ruins
  { src: "/home/world/world-6.webp", times: ["day"], seasons: ["spring", "summer", "autumn"] }, // sunny valley
  { src: "/home/world/world-7.webp", times: ["dusk", "night"], seasons: ["autumn", "winter"] }, // storm coast
  { src: "/home/world/world-8.webp", times: ["night"], seasons: ["spring", "autumn"] }, // purple village
  { src: "/home/world/world-9.webp", times: ["night"], seasons: ALL }, // starry forest
];

export function timeOfDay(date: Date): TimeOfDay {
  const h = date.getHours();
  if (h >= 8 && h < 17) return "day";
  if ((h >= 17 && h < 21) || (h >= 5 && h < 8)) return "dusk";
  return "night";
}

export function seasonOf(date: Date): Season {
  const m = date.getMonth(); // 0 = January
  if (m >= 2 && m <= 4) return "spring";
  if (m >= 5 && m <= 7) return "summer";
  if (m >= 8 && m <= 10) return "autumn";
  return "winter";
}

/** Best four scenes for this moment, best match first. Ties rotate daily so it stays fresh. */
export function pickScenes(date: Date, count = 4): string[] {
  const t = timeOfDay(date);
  const s = seasonOf(date);
  const dayOfYear = Math.floor((date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 86400000);
  return HOME_SCENES.map((sc, i) => ({
    sc,
    score: (sc.times.includes(t) ? 2 : 0) + (sc.seasons.includes(s) ? 1 : 0),
    tie: (i + dayOfYear) % HOME_SCENES.length,
  }))
    .sort((a, b) => b.score - a.score || a.tie - b.tie)
    .slice(0, count)
    .map((x) => x.sc.src);
}
