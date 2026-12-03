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
export const ACCENTS = [C.yellow, C.coral, C.blue, C.mint];
export const FPS = 30;
// Scene start frames, cut on the silences of public/voice.mp3 (24.35 s). Last entry = total length.
export const BOUNDS = [0, 51, 99, 183, 240, 393, 471, 555, 654, 750] as const;
export const TOTAL = BOUNDS[BOUNDS.length - 1];
