// Homepage background pool. Scenes are picked by the visitor's local time of day and season.
export type TimeOfDay = "day" | "dusk" | "night";
export type Season = "spring" | "summer" | "autumn" | "winter";

/** Box in percent of the picture: [x, y, width, height]. */
export type Box = [number, number, number, number];

/**
 * Where things move inside a picture, in percent of the picture itself (not the screen).
 * `ar` = real width / height of the file, needed so the boxes line up after cropping.
 * Everything is optional. Scene without `fx` still gets drifting clouds in its top third.
 */
export type SceneFx = {
  ar: number;
  sky?: Box; // clouds pass here
  water?: Box; // surface ripples
  canopy?: { box: Box; origin: [number, number] }; // tree top sways around origin (x%, y% of picture)
  falls?: Box[]; // waterfalls
  rain?: boolean;
  flash?: boolean; // lightning
};

export type HomeScene = { src: string; times: TimeOfDay[]; seasons: Season[]; fx?: SceneFx };

const ALL: Season[] = ["spring", "summer", "autumn", "winter"];

export const HOME_SCENES: HomeScene[] = [
  { src: "/home/world/world-1.webp", times: ["dusk"], seasons: ["spring", "summer", "autumn"],
    fx: { ar: 2, sky: [0, 0, 100, 30], water: [60, 72, 34, 14], canopy: { box: [0, 0, 46, 32], origin: [8, 36] }, falls: [[33, 38, 5, 22]] } }, // dusk valley
  { src: "/home/world/world-2.webp", times: ["dusk", "night"], seasons: ["spring", "summer"],
    fx: { ar: 2, sky: [0, 0, 100, 28], water: [25, 56, 70, 38], canopy: { box: [0, 0, 52, 32], origin: [10, 38] }, falls: [[83, 42, 10, 20]] } }, // lantern lake
  { src: "/home/world/world-3.webp", times: ["day"], seasons: ["spring", "summer"],
    fx: { ar: 5016 / 2823, sky: [0, 0, 100, 26], water: [22, 50, 62, 28], canopy: { box: [0, 0, 52, 27], origin: [8, 40] }, falls: [[75, 31, 7, 25]] } }, // sunny coast
  { src: "/home/world/world-4.webp", times: ["night"], seasons: ALL,
    fx: { ar: 3, sky: [0, 0, 100, 35], water: [32, 64, 68, 30], canopy: { box: [0, 0, 47, 32], origin: [6, 40] }, falls: [[74, 45, 6, 35]] } }, // night bridge
  { src: "/home/world/world-5.webp", times: ["night"], seasons: ["autumn", "winter"],
    fx: { ar: 5016 / 2823, sky: [0, 0, 100, 36], water: [36, 72, 64, 28], canopy: { box: [0, 0, 42, 27], origin: [12, 35] }, falls: [[77, 46, 6, 32]], rain: true } }, // storm ruins
  { src: "/home/world/world-6.webp", times: ["day"], seasons: ["spring", "summer", "autumn"],
    fx: { ar: 5016 / 2823, sky: [0, 0, 100, 34], water: [68, 68, 32, 30], canopy: { box: [0, 0, 52, 28], origin: [8, 40] }, falls: [[85, 39, 9, 28]] } }, // sunny valley
  { src: "/home/world/world-7.webp", times: ["dusk", "night"], seasons: ["autumn", "winter"],
    fx: { ar: 2, sky: [0, 0, 100, 40], water: [57, 49, 43, 51], canopy: { box: [0, 0, 30, 30], origin: [5, 38] }, falls: [[26.5, 42, 5.5, 26]], rain: true, flash: true } }, // storm coast
  { src: "/home/world/world-8.webp", times: ["night"], seasons: ["spring", "autumn"],
    fx: { ar: 2, sky: [0, 0, 100, 34], water: [62, 70, 38, 28], canopy: { box: [0, 0, 50, 22], origin: [10, 20] }, falls: [[85, 26, 6, 30]] } }, // purple village
  { src: "/home/world/world-9.webp", times: ["night"], seasons: ALL,
    fx: { ar: 5016 / 2823, sky: [0, 0, 100, 34], water: [40, 76, 55, 18], canopy: { box: [0, 0, 50, 34], origin: [10, 40] }, falls: [[84, 48, 6, 16]] } }, // starry forest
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
  return pickHomeScenes(date, count).map((x) => x.src);
}

export function pickHomeScenes(date: Date, count = 4): HomeScene[] {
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
    .map((x) => x.sc);
}
