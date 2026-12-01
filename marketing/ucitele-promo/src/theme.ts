import { createContext, useContext } from "react";
import { staticFile, continueRender, delayRender, useCurrentFrame as rawFrame } from "remotion";
/** Per-scene time scale: >1 slower, <1 faster */
export const ScaleCtx = createContext(1);
export const useCurrentFrame = () => rawFrame() / useContext(ScaleCtx);
export { rawFrame };
const faces: [string, string, string][] = [
  ["Baloo 2", "700", "f1.ttf"], ["Baloo 2", "800", "f2.ttf"], ["Onest", "500", "f3.ttf"], ["Onest", "700", "f4.ttf"],
];
const h = delayRender("fonts");
Promise.all(faces.map(([fam, w, file]) => new FontFace(fam, `url(${staticFile(file)})`, { weight: w }).load().then((f) => (document.fonts as unknown as { add(f: FontFace): void }).add(f))))
  .then(() => continueRender(h)).catch((e) => { console.error(e); continueRender(h); });
export const heading = "'Baloo 2', sans-serif";
export const body = "'Onest', sans-serif";
export const C = {
  bg: "#0d0b2e", card: "rgba(40,38,110,0.72)", border: "rgba(255,255,255,0.14)",
  yellow: "#ffd24d", coral: "#ff7a5c", blue: "#5ab8ff", green: "#3ddc97", violet: "#c4b5fd", indigo: "#3248f0", white: "#ffffff", muted: "#cfc8e4",
};
export const FPS = 30;
