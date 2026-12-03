export const FONT = "Fredoka, system-ui, sans-serif";
export const C = {
  navy: "#10163f",
  ink: "#080b2a",
  panel: "#1b2268",
  cream: "#fff3d6",
  yellow: "#ffc933",
  coral: "#ff5a3c",
  blue: "#5aa9ff",
  mint: "#4ade9c",
  violet: "#7c5cff",
};
export const FPS = 30;
// Seconds on the tightened voice track (public/voice.mp3, 36.57 s). Word times come from words.json
// (transcribed from the untouched ElevenLabs file, then remapped through the same silence cuts and 1.08x tempo).
export const SCENE_SEC = [0, 3.58, 5.94, 9.23, 11.97, 17.22, 22.97, 25.05, 28.69, 30.03, 33.69, 37.55] as const;
export const TOTAL = Math.round(SCENE_SEC[SCENE_SEC.length - 1] * FPS);
