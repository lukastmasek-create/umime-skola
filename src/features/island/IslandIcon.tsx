export type IslandIconName = "spark" | "wood" | "crystal" | "herbs" | "seeds" | "compass" | "book" | "garden" | "forge" | "shield" | "puzzle" | "beacon" | "camp" | "check" | "arrow" | "close" | "heart" | "drop" | "reset" | "sound" | "muted" | "bag";

const paths: Record<IslandIconName, string> = {
  spark: "M13 2 4 14h7l-1 8 10-13h-7z",
  wood: "m5 17 10-10 5 5-10 10zM15 7V3h4v5M5 17l-2-2 2-3 3 2M8 18l8-8",
  crystal: "M8 3h8l5 7-9 12L3 10zM3 10h18M8 3l4 19 4-19",
  herbs: "M20 3C10 2 3 6 4 13c1 6 10 7 13 1 2-3 2-7 3-11ZM4 21l10-12M10 15H5",
  seeds: "M12 22V10M12 15C3 15 3 9 3 7c7 0 9 3 9 8ZM12 10c0-6 4-8 9-8 0 6-3 9-9 8Z",
  compass: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM15 9l-2 4-4 2 2-4z",
  book: "M12 5C8 2 4 3 2 4v15c3-1 6-1 10 1 4-2 7-2 10-1V4c-3-1-6-2-10 1ZM12 5v15M5 7h3M5 10h3M16 7h3M16 10h3",
  garden: "M3 21h18M5 18V9h5v9M14 18V6h5v12M5 5l3-3 3 3M14 3h5",
  forge: "m13 3 8 8-4 4-3-3-8 9-3-3 9-8-3-3z",
  shield: "M12 2 3 6v7c0 4 5 7 9 9 4-2 9-5 9-9V6zM8 12l3 3 5-6",
  puzzle: "M3 3h6v3a3 3 0 0 0 6 0V3h6v6h-3a3 3 0 0 0 0 6h3v6h-6v-3a3 3 0 0 0-6 0v3H3z",
  beacon: "M9 10h6l3 12H6zM8 6h8v4H8zM8 6l4-4 4 4M2 5l3 2M19 7l3-2M3 11h2M19 11h3M9 16h6",
  camp: "M2 21 12 4l10 17zM12 4l5-3M12 4l-3-3M8 21l4-8 4 8",
  check: "m5 12 4 4L19 6",
  arrow: "M4 12h16m-6-6 6 6-6 6",
  close: "m6 6 12 12M6 18 18 6",
  heart: "M12 21 3 12c-5-7 5-14 9-6 4-8 14-1 9 6z",
  drop: "M12 2S4 11 4 15a8 8 0 0 0 16 0c0-4-8-13-8-13ZM8 15a4 4 0 0 0 4 4",
  reset: "M3 11a9 9 0 1 1 2 7M3 4v7h7",
  sound: "M3 9h4l5-5v16l-5-5H3zM16 8a6 6 0 0 1 0 8M19 4a11 11 0 0 1 0 16",
  muted: "M3 9h4l5-5v16l-5-5H3zM16 9l6 6M16 15l6-6",
  bag: "M5 7h14l2 15H3zM8 7V5a4 4 0 0 1 8 0v2M8 12h8",
};

export function IslandIcon({ name, size = 22 }: { name: IslandIconName; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>;
}
