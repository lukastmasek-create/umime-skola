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
  pine: "#1f7a4d",
  snow: "#eaf3ff",
};
export const FPS = 30;
// Scene start times in seconds on the untouched ElevenLabs track (public/voice.mp3, 44.2 s).
// Word times in words.json were transcribed from that file; each scene starts just before its first word.
export const SCENE_SEC = [0, 4.6, 9.4, 14.5, 17.55, 22.25, 29.0, 37.0, 40.2, 45.0] as const;
export const TOTAL = Math.round(SCENE_SEC[SCENE_SEC.length - 1] * FPS);
