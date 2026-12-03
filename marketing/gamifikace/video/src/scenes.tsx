import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT, FPS } from "./theme";
import { Chip } from "./parts";
import { Burst, Glow, Ring, SpeedLines, Wipe } from "./fx";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const STROKE = { WebkitTextStroke: "10px #080b2a", paintOrder: "stroke fill" } as const;

type Props = { from: number };
type Item = { t: number; lines: string[]; color?: string; shake?: boolean };

const useAbs = (from: number) => {
  const frame = useCurrentFrame();
  return { rel: frame, abs: frame + from };
};

const pop = (frame: number, delay = 0, damping = 9, stiffness = 170) =>
  spring({ frame: frame - delay, fps: FPS, config: { damping, stiffness } });

// Scene shell: hard, fast cut-in (short slide) so the edit feels punchy.
const Shell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const y = interpolate(frame, [0, 5], [36, 0], clamp);
  const o = interpolate(frame, [0, 3], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: o, transform: `translateY(${y}px) scale(${interpolate(frame, [0, 9], [1.12, 1], clamp)})` }}>{children}</AbsoluteFill>
      <Wipe />
    </AbsoluteFill>
  );
};

// Spoken phrases as kinetic text. `*word*` = accent colour, `~word~` = struck through.
const Phrases: React.FC<{ from: number; items: Item[]; accent: string; top?: number; max?: number }> = ({ from, items, accent, top = 230, max = 128 }) => {
  const { abs } = useAbs(from);
  const t = abs / FPS;
  let idx = -1;
  items.forEach((it, i) => {
    if (t >= it.t - 0.02) idx = i;
  });
  if (idx < 0) return null;
  const it = items[idx];
  const local = abs - Math.round(it.t * FPS);
  const longest = Math.max(...it.lines.map((l) => l.replace(/[*~]/g, "").length));
  const size = Math.min(max, Math.floor(940 / (longest * 0.54)));
  const punch = interpolate(local, [0, 7], [1.1, 1], clamp);
  const shake = it.shake ? Math.sin(local * 1.9) * 26 * Math.max(0, 1 - local / 14) : 0;
  return (
    <>
    <Burst at={Math.round(it.t * FPS) - from} x={540} y={top + size * 0.8} n={12} power={300} colors={[it.color ?? accent, C.cream, it.color ?? accent]} life={22} />
    <div
      style={{
        position: "absolute", top, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 700,
        fontSize: size, lineHeight: 1.08, ...STROKE, transform: `scale(${punch}) translateX(${shake}px)`,
      }}
    >
      {it.lines.map((line, li) => (
        <div key={li} style={{ display: "flex", justifyContent: "center", gap: size * 0.22 }}>
          {line.split(" ").map((raw, wi) => {
            const hot = raw.startsWith("*");
            const strike = raw.startsWith("~");
            const w = raw.replace(/[*~]/g, "");
            const s = pop(local, li * 4 + wi * 3, 10, 210);
            const wl = local - (li * 4 + wi * 3);
            return (
              <span
                key={wi}
                style={{
                  display: "inline-block", opacity: Math.min(1, s * 2), transform: `translateY(${(1 - s) * 60}px) scale(${1.9 - 0.9 * s}) rotate(${(1 - s) * (wi % 2 ? 9 : -9)}deg)`,
                  filter: wl < 6 ? `blur(${Math.max(0, 8 - wl * 1.6)}px)` : undefined,
                  textShadow: hot || strike ? `0 0 ${34 * Math.max(0, 1 - local / 30) + 6}px ${it.color ?? accent}` : undefined,
                  color: hot || strike ? (it.color ?? accent) : C.cream, position: "relative",
                }}
              >
                {w}
                {strike && (
                  <span style={{ position: "absolute", left: -6, right: -6, top: "54%", height: 14, borderRadius: 7, background: C.coral, boxShadow: "0 0 0 5px #080b2a", transform: `scaleX(${interpolate(local, [10, 18], [0, 1], clamp)})`, transformOrigin: "left" }} />
                )}
              </span>
            );
          })}
        </div>
      ))}
    </div>
    </>
  );
};

const Stage: React.FC<{ children: React.ReactNode; dy?: number }> = ({ children, dy = 0 }) => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingTop: 460, paddingBottom: 380, transform: `translateY(${dy}px)` }}>{children}</AbsoluteFill>
);

const Source: React.FC<{ text: string; delay?: number }> = ({ text, delay = 20 }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [delay, delay + 8], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", bottom: 400, left: 0, right: 0, textAlign: "center", opacity: o * 0.9, fontFamily: FONT, fontWeight: 500, fontSize: 34, color: "#b9c4ff" }}>
      {text}
    </div>
  );
};

/* ---------- icons (plain SVG, no emoji fonts needed) ---------- */

const Controller: React.FC<{ size?: number; color?: string }> = ({ size = 520, color = C.violet }) => (
  <svg width={size} height={size * 0.62} viewBox="40 20 500 320">
    <path d="M120 40h280c60 0 100 50 112 130l8 70c6 50-22 82-62 82-34 0-52-22-72-52H234c-20 30-38 52-72 52-40 0-68-32-62-82l8-70C120 90 60 40 120 40Z" fill={color} stroke="#080b2a" strokeWidth="14" strokeLinejoin="round" />
    <rect x="112" y="116" width="26" height="86" rx="8" fill="#fff3d6" />
    <rect x="82" y="146" width="86" height="26" rx="8" fill="#fff3d6" />
    <circle cx="378" cy="124" r="20" fill={C.yellow} />
    <circle cx="428" cy="162" r="20" fill={C.coral} />
    <circle cx="328" cy="162" r="20" fill={C.mint} />
    <circle cx="378" cy="198" r="20" fill={C.blue} />
  </svg>
);

const BookIcon: React.FC<{ size?: number; dull?: number }> = ({ size = 380, dull = 0 }) => (
  <svg width={size} height={size * 0.8} viewBox="0 0 380 304" style={{ filter: `grayscale(${dull}) brightness(${1 - dull * 0.25})` }}>
    <path d="M190 40C140 10 70 10 20 30v234c50-20 120-20 170 10 50-30 120-30 170-10V30c-50-20-120-20-170 10Z" fill={C.cream} stroke="#080b2a" strokeWidth="12" strokeLinejoin="round" />
    <path d="M190 40v234" stroke="#080b2a" strokeWidth="10" />
    {[80, 120, 160, 200].map((y) => (
      <React.Fragment key={y}>
        <path d={`M48 ${y}c40-10 80-10 120 6`} stroke={C.blue} strokeWidth="9" strokeLinecap="round" fill="none" />
        <path d={`M212 ${y + 6}c40-16 80-16 120-6`} stroke={C.blue} strokeWidth="9" strokeLinecap="round" fill="none" />
      </React.Fragment>
    ))}
  </svg>
);

const Star: React.FC<{ size: number; color?: string }> = ({ size, color = C.yellow }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path d="M50 6l13 29 31 3-23 21 7 31-28-16-28 16 7-31L6 38l31-3Z" fill={color} stroke="#080b2a" strokeWidth="6" strokeLinejoin="round" />
  </svg>
);

const Flame: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path d="M52 6c4 20 26 28 26 54 0 20-14 34-30 34S20 80 20 62c0-12 6-20 12-28 2 10 8 14 12 14 0-16-4-28 8-42Z" fill={C.coral} stroke="#080b2a" strokeWidth="6" strokeLinejoin="round" />
    <path d="M50 54c2 10 14 14 14 26 0 8-6 12-14 12s-14-6-14-14c0-8 6-12 14-24Z" fill={C.yellow} />
  </svg>
);

const Arrow: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path d="M50 8 90 52H64v40H36V52H10Z" fill={color} stroke="#080b2a" strokeWidth="6" strokeLinejoin="round" />
  </svg>
);

/* ---------- scenes ---------- */

export const Hook: React.FC<Props> = ({ from }) => {
  const frame = useCurrentFrame();
  const pad = pop(frame, 4);
  const book = pop(frame, 78);
  const sad = interpolate(frame, [78, 100], [0, 1], clamp);
  return (
    <Shell>
      <Glow color={C.violet} y={1050} />
      <Burst at={8} y={1000} n={18} power={420} />
      <Ring at={8} y={1000} color={C.violet} />
      <Phrases
        from={from}
        accent={C.yellow}
        items={[
          { t: 0.0, lines: ["Počkej."], color: C.yellow },
          { t: 0.64, lines: ["Proč tě *hra*", "drží u obrazovky", "*hodiny*…"] },
          { t: 2.62, lines: ["a *učení*", "ne?"], color: C.coral },
        ]}
      />
      <Stage>
        <div style={{ position: "relative", width: 900, height: 700 }}>
          <div style={{ position: "absolute", left: 90, top: 60, transform: `scale(${pad}) rotate(${Math.sin(frame / 3) * 3}deg) translateY(${Math.sin(frame / 4) * 10}px)`, filter: "drop-shadow(0 0 40px rgba(124,92,255,.7))" }}>
            <Controller />
          </div>
          <div style={{ position: "absolute", left: 280, top: 400, transform: `scale(${book}) rotate(${-6 * sad}deg) translateY(${sad * 40}px)`, opacity: book }}>
            <BookIcon size={340} dull={sad} />
          </div>
        </div>
      </Stage>
    </Shell>
  );
};

export const Lazy: React.FC<Props> = ({ from }) => {
  const frame = useCurrentFrame();
  const x = pop(frame, 48, 8, 220);
  const flash = interpolate(frame, [Math.round(1.59 * FPS), Math.round(1.59 * FPS) + 3, Math.round(1.59 * FPS) + 12], [0, 0.35, 0], clamp);
  return (
    <Shell>
      <Glow color={C.mint} y={1050} />
      <SpeedLines at={48} color={C.mint} y={1050} />
      <Ring at={48} y={1050} color={C.mint} />
      <Burst at={48} y={1050} n={20} power={480} colors={[C.mint, C.cream, C.yellow]} />
      <Phrases
        from={from}
        accent={C.coral}
        items={[
          { t: 3.65, lines: ["Není to tím,", "že jsi ~líný~."] },
          { t: 5.17, lines: ["Vůbec", "ne!"], color: C.mint, shake: true },
        ]}
        max={150}
      />
      <Stage>
        <div style={{ position: "relative", width: 520, height: 520, transform: `scale(${x})` }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: 140, background: C.mint, boxShadow: "0 20px 0 #1fa56b, 0 0 80px rgba(74,222,156,.5)", transform: "rotate(-6deg)" }} />
          <svg viewBox="0 0 100 100" style={{ position: "absolute", inset: 70 }}>
            <path d="M18 54l22 22 42-50" fill="none" stroke="#080b2a" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </Stage>
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
    </Shell>
  );
};

export const Meta: React.FC<Props> = ({ from }) => {
  const frame = useCurrentFrame();
  const card = pop(frame, 6, 12, 150);
  const stamp = pop(frame, 56, 7, 260);
  return (
    <Shell>
      <Glow color={C.yellow} y={1050} />
      <Burst at={8} y={1050} n={14} power={400} />
      <Ring at={56} x={760} y={1260} color={C.coral} />
      <Burst at={56} x={760} y={1260} n={16} power={300} colors={[C.coral, C.yellow, C.cream]} />
      <Phrases
        from={from}
        accent={C.blue}
        items={[
          { t: 5.99, lines: ["Vědci to", "*změřili.*"] },
          { t: 7.25, lines: ["*Metaanalýza*", "z roku 2020"], color: C.yellow },
        ]}
      />
      <Stage>
        <div style={{ position: "relative", transform: `scale(${card}) rotate(${-4 + (1 - card) * 20}deg)` }}>
          <div style={{ width: 640, height: 780, borderRadius: 40, background: C.cream, boxShadow: "0 40px 80px rgba(0,0,0,.45), 0 10px 0 #d9c9a0", padding: "60px 56px", boxSizing: "border-box" }}>
            <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 46, color: C.panel }}>Bai, Hew &amp; Huang</div>
            <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 34, color: "#5a6199", marginTop: 6 }}>Educational Research Review</div>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} style={{ height: 18, borderRadius: 9, background: "#cfd8f5", marginTop: i === 0 ? 70 : 34, width: i % 3 === 2 ? "62%" : "100%" }} />
            ))}
          </div>
          <div style={{ position: "absolute", right: -50, bottom: -40, transform: `scale(${stamp}) rotate(-12deg)`, background: C.coral, borderRadius: 30, padding: "8px 40px", fontFamily: FONT, fontWeight: 700, fontSize: 110, color: "#fff", boxShadow: "0 10px 0 #b3321a" }}>2020</div>
        </div>
      </Stage>
    </Shell>
  );
};

const Count: React.FC<{ to: number; start: number; frames: number; fmt?: (n: number) => string }> = ({ to, start, frames, fmt }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [start, start + frames], [0, 1], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) });
  const n = Math.round(to * p);
  return <>{fmt ? fmt(n) : n}</>;
};

const spaced = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");

export const Numbers: React.FC<Props> = ({ from }) => {
  const frame = useCurrentFrame();
  const a = pop(frame, 2, 9, 200);
  const b = pop(frame, 26, 9, 200);
  const tile = (bg: string, shadow: string, scale: number, big: React.ReactNode, label: string) => (
    <div style={{ transform: `scale(${scale}) rotate(${(1 - scale) * -10}deg)`, opacity: Math.min(1, scale * 2), background: bg, borderRadius: 50, boxShadow: `0 16px 0 ${shadow}`, padding: "28px 70px 34px", textAlign: "center", minWidth: 600 }}>
      <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 190, lineHeight: 1, color: C.ink }}>{big}</div>
      <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 70, color: C.ink, opacity: 0.8 }}>{label}</div>
    </div>
  );
  return (
    <Shell>
      <Glow color={C.blue} y={1000} />
      <Ring at={2} y={880} color={C.blue} />
      <Burst at={2} y={880} n={16} power={420} colors={[C.blue, C.cream, C.yellow]} />
      <Ring at={26} y={1200} color={C.mint} />
      <Burst at={26} y={1200} n={20} power={460} colors={[C.mint, C.cream, C.yellow]} />
      <Phrases
        from={from}
        accent={C.yellow}
        items={[
          { t: 9.29, lines: ["*30* zásahů"], color: C.blue },
          { t: 10.1, lines: ["přes *3 000*", "studentů"], color: C.mint },
        ]}
      />
      <Stage dy={40}>
        <div style={{ display: "flex", flexDirection: "column", gap: 56, alignItems: "center" }}>
          {tile(C.blue, "#2f6fc4", a, <Count to={30} start={2} frames={16} />, "zásahů")}
          {tile(C.mint, "#1fa56b", b, <Count to={3202} start={26} frames={26} fmt={spaced} />, "studentů")}
        </div>
      </Stage>
      <Source text="Bai, Hew & Huang (2020)" delay={30} />
    </Shell>
  );
};

export const Result: React.FC<Props> = ({ from }) => {
  const frame = useCurrentFrame();
  const q = pop(frame, 2, 8, 220);
  const bars = interpolate(frame, [26, 52], [0, 1], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) });
  const g = pop(frame, Math.round((15.29 - 11.97) * FPS), 7, 200);
  return (
    <Shell>
      <Glow color={C.mint} y={1000} />
      <SpeedLines at={2} color={C.coral} />
      <Burst at={99} x={800} y={820} n={22} power={520} colors={[C.yellow, C.cream, C.coral]} />
      <Ring at={99} x={800} y={820} color={C.yellow} />
      <Phrases
        from={from}
        accent={C.yellow}
        items={[
          { t: 12.0, lines: ["A výsledek?"], color: C.coral },
          { t: 12.87, lines: ["Studenti s hrou", "se učili *líp.*"], color: C.mint },
          { t: 15.29, lines: ["*Střední efekt*"], color: C.yellow },
        ]}
        max={118}
      />
      <Stage dy={30}>
        {frame < 26 ? (
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 420, color: C.coral, ...STROKE, transform: `scale(${q}) rotate(${(1 - q) * 25}deg)` }}>?</div>
        ) : (
          <div style={{ position: "relative", display: "flex", alignItems: "flex-end", gap: 70, height: 520 }}>
            <div style={{ width: 230, height: 230 * bars, borderRadius: 30, background: "#6b74c9", boxShadow: "0 10px 0 #3a4399" }} />
            <div style={{ width: 230, height: 380 * bars, borderRadius: 30, background: C.mint, boxShadow: "0 10px 0 #1fa56b" }} />
            <div style={{ position: "absolute", right: -110, top: -70, transform: `scale(${g}) rotate(8deg)`, background: C.yellow, borderRadius: 40, boxShadow: "0 12px 0 #c99410", padding: "6px 44px 12px", fontFamily: FONT, fontWeight: 700, fontSize: 130, color: C.ink, opacity: Math.min(1, g * 2) }}>
              g = 0,5
            </div>
          </div>
        )}
      </Stage>
      <Source text="Hedgesovo g · Bai, Hew & Huang (2020)" delay={Math.round((15.29 - 11.97) * FPS)} />
    </Shell>
  );
};

export const Pillars: React.FC<Props> = ({ from }) => {
  const frame = useCurrentFrame();
  const t0 = Math.round((19.67 - 17.22) * FPS);
  const t1 = Math.round((20.47 - 17.22) * FPS);
  const t2 = Math.round((21.27 - 17.22) * FPS);
  const tAll = Math.round((21.97 - 17.22) * FPS);
  const all = pop(frame, tAll, 8, 200);
  const glow = interpolate(frame, [tAll, tAll + 6, tAll + 20], [0, 1, 0.3], clamp);
  const row = (label: string, bg: string, shadow: string, d: number, icon: React.ReactNode) => {
    const s = pop(frame, d, 9, 210);
    return (
      <div style={{ transform: `translateX(${(1 - s) * (d % 2 ? 500 : -500)}px) scale(${1 + (all > 0.01 ? 0.04 * Math.sin(Math.min(1, all) * Math.PI) : 0)})`, opacity: Math.min(1, s * 2), display: "flex", alignItems: "center", gap: 36, background: bg, borderRadius: 60, boxShadow: `0 14px 0 ${shadow}`, padding: "22px 60px 22px 36px", width: 760 }}>
        <div style={{ width: 120, height: 120, borderRadius: 60, background: "rgba(8,11,42,.18)", display: "flex", alignItems: "center", justifyContent: "center" }}>{icon}</div>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 100, color: C.ink }}>{label}</div>
      </div>
    );
  };
  return (
    <Shell>
      <Glow color={C.violet} y={1050} />
      <Burst at={74} x={540} y={820} n={12} power={300} colors={[C.blue, C.cream]} />
      <Burst at={98} x={540} y={1010} n={12} power={300} colors={[C.yellow, C.cream]} />
      <Burst at={122} x={540} y={1200} n={12} power={300} colors={[C.mint, C.cream]} />
      <SpeedLines at={143} color={C.yellow} y={1010} />
      <Ring at={143} y={1010} color={C.yellow} size={700} />
      <Burst at={143} y={1010} n={28} power={640} />
      <Phrases
        from={from}
        accent={C.violet}
        items={[
          { t: 17.29, lines: ["A další", "*analýza?*"], color: C.blue },
          { t: 18.53, lines: ["Hrou vylepšíš…"], color: C.yellow },
          { t: 21.97, lines: ["*Všechno*", "najednou!"], color: C.yellow },
        ]}
        max={124}
      />
      <Stage dy={60}>
        <div style={{ display: "flex", flexDirection: "column", gap: 44, alignItems: "center", filter: `drop-shadow(0 0 ${glow * 50}px rgba(255,201,51,.8))` }}>
          {row("Učení", C.blue, "#2f6fc4", t0, <BookIcon size={90} />)}
          {row("Motivace", C.yellow, "#c99410", t1, <Flame size={80} />)}
          {row("Chování", C.mint, "#1fa56b", t2, <Arrow size={72} color={C.cream} />)}
        </div>
      </Stage>
      <Source text="Sailer & Homner (2020)" delay={t0} />
    </Shell>
  );
};

export const Points: React.FC<Props> = ({ from }) => {
  const frame = useCurrentFrame();
  const a = pop(frame, 0, 8, 230);
  const b = pop(frame, Math.round((23.62 - 22.97) * FPS), 8, 230);
  const c = pop(frame, Math.round((24.39 - 22.97) * FPS), 8, 230);
  const cell = (s: number, label: string, bg: string, shadow: string, icon: React.ReactNode, rot: number) => (
    <div style={{ transform: `scale(${s}) rotate(${rot * (2 - s)}deg)`, opacity: Math.min(1, s * 2), textAlign: "center" }}>
      <div style={{ width: 270, height: 270, borderRadius: 70, background: bg, boxShadow: `0 16px 0 ${shadow}`, display: "flex", alignItems: "center", justifyContent: "center" }}>{icon}</div>
      <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 64, color: C.cream, marginTop: 30, ...STROKE, WebkitTextStroke: "8px #080b2a" }}>{label}</div>
    </div>
  );
  return (
    <Shell>
      <Glow color={C.yellow} y={1000} />
      <Burst at={1} x={234} y={980} n={12} power={300} colors={[C.yellow, C.cream]} />
      <Burst at={21} x={540} y={980} n={12} power={300} colors={[C.blue, C.cream]} />
      <Burst at={43} x={846} y={980} n={12} power={300} colors={[C.coral, C.yellow]} />
      <Phrases
        from={from}
        accent={C.yellow}
        items={[
          { t: 23.04, lines: ["*Body.*"], color: C.yellow },
          { t: 23.62, lines: ["Body. *Úrovně.*"], color: C.blue },
          { t: 24.39, lines: ["Body. Úrovně. *Série.*"], color: C.coral },
        ]}
        max={118}
      />
      <Stage dy={40}>
        <div style={{ display: "flex", gap: 36, alignItems: "flex-start" }}>
          {cell(a, "Body", C.yellow, "#c99410", <Star size={170} />, -8)}
          {cell(b, "Úrovně", C.blue, "#2f6fc4", <Arrow size={150} color={C.cream} />, 6)}
          {cell(c, "Série", C.coral, "#b3321a", <Flame size={170} />, -5)}
        </div>
      </Stage>
    </Shell>
  );
};

export const Xp: React.FC<Props> = ({ from }) => {
  const frame = useCurrentFrame();
  const fill = interpolate(frame, [4, 100], [0.08, 1], { ...clamp, easing: (x) => x * x * (3 - 2 * x) });
  const hits = [0.3, 0.9, 1.5, 2.1, 2.7].map((s) => Math.round(s * FPS));
  const star = (d: number, x: number, y: number, size: number) => {
    const p = interpolate(frame, [d, d + 14], [0, 1], clamp);
    return (
      <div key={d} style={{ position: "absolute", left: x, top: y - p * 130, opacity: p < 1 && p > 0 ? 1 - p * 0.6 : 0, transform: `scale(${0.5 + p}) rotate(${p * 40}deg)` }}>
        <Star size={size} />
      </div>
    );
  };
  return (
    <Shell>
      <Glow color={C.mint} y={1000} />
      <Phrases
        from={from}
        accent={C.mint}
        items={[
          { t: 25.12, lines: ["*Mozek*", "miluje"], color: C.mint },
          { t: 26.07, lines: ["malé *výhry.*"], color: C.yellow },
        ]}
        max={140}
      />
      <Stage dy={40}>
        <div style={{ position: "relative", width: 860 }}>
          <div style={{ height: 120, borderRadius: 60, background: C.ink, border: "8px solid #3a47c4", overflow: "hidden", boxShadow: "0 14px 0 rgba(0,0,0,.35)" }}>
            <div style={{ height: "100%", width: `${fill * 100}%`, borderRadius: 50, background: `linear-gradient(90deg, ${C.mint}, ${C.yellow})` }} />
          </div>
          {star(hits[0], 120, 20, 90)}
          {star(hits[1], 300, 10, 110)}
          {star(hits[2], 480, 20, 90)}
          {star(hits[3], 640, 0, 120)}
          {star(hits[4], 760, 20, 90)}
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 80, color: C.cream, marginTop: 50, textAlign: "center", ...STROKE, WebkitTextStroke: "8px #080b2a" }}>
            +1 <span style={{ color: C.mint }}>správně</span>
          </div>
        </div>
      </Stage>
    </Shell>
  );
};

export const Win: React.FC<Props> = ({ from }) => {
  const frame = useCurrentFrame();
  const s = pop(frame, 4, 7, 220);
  const ring = (d: number) => {
    const p = interpolate(frame, [d, d + 22], [0, 1], clamp);
    return <div key={d} style={{ position: "absolute", inset: 0, borderRadius: "50%", border: `14px solid ${C.mint}`, opacity: p > 0 && p < 1 ? 1 - p : 0, transform: `scale(${1 + p * 1.3})` }} />;
  };
  return (
    <Shell>
      <Glow color={C.mint} y={1000} size={1100} />
      <SpeedLines at={4} color={C.mint} y={1000} life={20} />
      <Ring at={4} y={1000} color={C.mint} size={700} />
      <Burst at={4} y={1000} n={34} power={700} />
      <Burst at={13} y={1000} n={22} power={520} colors={[C.yellow, C.cream, C.mint]} />
      <Phrases
        from={from}
        accent={C.mint}
        items={[
          { t: 28.81, lines: ["*Jo!*"], color: C.mint, shake: true },
          { t: 29.31, lines: ["Jdeš na to!"], color: C.yellow },
        ]}
        max={170}
      />
      <Stage>
        <div style={{ position: "relative", width: 440, height: 440, transform: `scale(${s})` }}>
          {ring(4)}
          {ring(12)}
          <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: C.mint, boxShadow: "0 18px 0 #1fa56b" }} />
          <svg viewBox="0 0 100 100" style={{ position: "absolute", inset: 80 }}>
            <path d="M18 54l22 22 42-50" fill="none" stroke="#080b2a" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </Stage>
    </Shell>
  );
};

export const Context: React.FC<Props> = ({ from }) => {
  const frame = useCurrentFrame();
  const card = pop(frame, 6, 12, 150);
  const needle = interpolate(frame, [8, 30, 44, 60, 70], [-60, 55, -25, 25, 0], { ...clamp, easing: (x) => x });
  const second = Math.round((31.85 - 30.03) * FPS);
  return (
    <Shell>
      <Glow color={C.blue} y={1000} />
      <Burst at={8} y={1000} n={14} power={420} colors={[C.blue, C.cream, C.mint]} />
      <Phrases
        from={from}
        accent={C.yellow}
        items={[
          { t: 30.1, lines: ["A ano…", "nejde to *samo*", "od sebe."], color: C.coral },
          { t: 31.85, lines: ["Záleží na tom,", "*jak to uděláš.*"], color: C.yellow },
        ]}
        max={118}
      />
      <Stage dy={30}>
        <div style={{ transform: `scale(${card})`, background: C.panel, border: "6px solid #3a47c4", borderRadius: 56, padding: "50px 56px 44px", width: 780, textAlign: "center", boxShadow: "0 16px 0 rgba(0,0,0,.3)" }}>
          <svg viewBox="0 0 300 170" width={520} height={295}>
            <path d="M30 150a120 120 0 0 1 240 0" fill="none" stroke="#3a47c4" strokeWidth="26" strokeLinecap="round" />
            <path d="M30 150a120 120 0 0 1 60-104" fill="none" stroke={C.coral} strokeWidth="26" strokeLinecap="round" />
            <path d="M210 46a120 120 0 0 1 60 104" fill="none" stroke={C.mint} strokeWidth="26" strokeLinecap="round" />
            <g transform={`rotate(${frame < second ? needle : 0} 150 150)`}>
              <path d="M150 150L150 58" stroke={C.cream} strokeWidth="12" strokeLinecap="round" />
            </g>
            <circle cx="150" cy="150" r="18" fill={C.yellow} stroke="#080b2a" strokeWidth="6" />
          </svg>
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 52, color: C.cream, marginTop: 6 }}>Hamari, Koivisto &amp; Sarsa</div>
          <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 40, color: "#b9c4ff" }}>2014 · 24 studií · záleží na kontextu</div>
        </div>
      </Stage>
    </Shell>
  );
};

export const End: React.FC<Props> = ({ from }) => {
  const frame = useCurrentFrame();
  const icon = pop(frame, Math.round((35.95 - 33.69) * FPS), 8, 180);
  const pro = pop(frame, Math.round((35.95 - 33.69) * FPS) + 8, 10, 150);
  const url = pop(frame, Math.round((35.95 - 33.69) * FPS) + 16, 12, 140);
  return (
    <Shell>
      <Glow color={C.violet} y={1100} size={1100} />
      <Ring at={68} y={1000} color={C.yellow} size={600} />
      <Burst at={68} y={1000} n={30} power={640} />
      <Ring at={92} y={1000} color={C.violet} size={600} />
      <Phrases
        from={from}
        accent={C.yellow}
        items={[
          { t: 33.76, lines: ["Proto u nás", "procvičuješ", "*jako ve hře.*"], color: C.yellow },
          { t: 35.95, lines: ["*Zkus to!*"], color: C.yellow },
        ]}
        max={128}
      />
      <Stage dy={90}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 44 }}>
          <Img src={staticFile("ikona.svg")} style={{ width: 240, height: 240, transform: `scale(${icon})` }} />
          <div style={{ transform: `scale(${pro})`, opacity: Math.min(1, pro * 2), display: "flex", alignItems: "center", gap: 26 }}>
            <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 92, color: C.cream, ...STROKE }}>Učíme</div>
            <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 92, color: "#fff", background: `linear-gradient(160deg, #9b82ff, ${C.violet})`, borderRadius: 30, padding: "4px 36px", boxShadow: "0 10px 0 #4a34c4" }}>PRO</div>
          </div>
          <div style={{ opacity: Math.min(1, url * 2), transform: `translateY(${(1 - url) * 30}px)` }}>
            <Chip label="ucimesehrou.org" bg={C.yellow} size={52} />
          </div>
        </div>
      </Stage>
    </Shell>
  );
};
