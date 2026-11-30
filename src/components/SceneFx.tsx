import type { CSSProperties } from "react";
import type { Box, HomeScene } from "@/lib/home-scenes";

type Vars = CSSProperties & Record<`--${string}`, string | number>;

const boxVars = ([x, y, w, h]: Box): Vars => ({ "--x": x, "--y": y, "--w": w, "--h": h });
const SLICES = 16;

// Motion painted inside one picture. All boxes are % of the picture, see SceneFx in home-scenes.ts.
// Water = thin strips of the picture swaying in a travelling wave (no seams between strips); canopy = a copy rocking
// around the trunk; clouds/rain/falls = overlays. Everything is transform/opacity driven.
export function SceneFx({ scene }: { scene: HomeScene }) {
  const fx = scene.fx ?? { ar: 16 / 9, sky: [0, 0, 100, 30] as Box };
  const tone = fx.rain ? "storm" : scene.times.includes("day") ? "day" : scene.times.includes("dusk") ? "dusk" : "night";
  const img = { backgroundImage: `url(${scene.src})` };
  const known = !!scene.fx;

  return (
    <span className="fx-stage" style={{ "--ar": fx.ar } as Vars}>
      {known && fx.water && (
        <span className="fx-water" style={boxVars(fx.water)}>
          {Array.from({ length: SLICES }, (_, i) => {
            const [x, y, w, h] = fx.water!;
            const sh = h / SLICES;
            return (
              <span
                key={i}
                className="fx-layer fx-slice"
                style={{
                  ...boxVars([x, y + i * sh, w, sh]),
                  ...img,
                  // same speed, phase steps a little per strip: neighbours differ by < 1px, so no visible seams
                  animationDelay: `${(-i * 0.4).toFixed(1)}s`,
                } as Vars}
              />
            );
          })}
        </span>
      )}

      {known && fx.canopy && (
        <span
          className="fx-layer fx-canopy"
          style={{
            ...boxVars(fx.canopy.box),
            ...img,
            "--ox": `${((fx.canopy.origin[0] - fx.canopy.box[0]) / fx.canopy.box[2]) * 100}%`,
            "--oy": `${((fx.canopy.origin[1] - fx.canopy.box[1]) / fx.canopy.box[3]) * 100}%`,
          } as Vars}
        />
      )}

      {known &&
        fx.falls?.map((b, i) => (
          <span key={i} className="fx-falls" style={{ ...boxVars(b), animationDelay: `${-i * 0.37}s` }} />
        ))}

      {fx.sky && (
        <span className="fx-clouds" data-tone={tone} style={boxVars(fx.sky)}>
          <span className="fx-cloud fx-cloud-a" />
          <span className="fx-cloud fx-cloud-b" />
        </span>
      )}

      {fx.flash && fx.sky && <span className="fx-flash" style={boxVars(fx.sky)} />}
      {fx.rain && <span className="fx-rain" />}
    </span>
  );
}
