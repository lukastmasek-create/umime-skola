import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C, FONT, FPS, SCENE_SEC } from "./theme";
import { Chip } from "./parts";
import { Burst, Glow, Ring, SpeedLines } from "./fx";
import { Phrases, Props, Shell, Stage, STROKE, clamp, pop } from "./kit";
import { AvatarIcon, BannerIcon, BaseIcon, CityIcon, Clock, Door, FrameIcon, Gnome, GiftBody, GiftLid, MedalIcon, PawIcon, Stall, Star, Tree, Village } from "./icons";

// Scene-relative frame of an absolute voice time (seconds) inside scene `i`.
const at = (i: number, sec: number) => Math.round((sec - SCENE_SEC[i]) * FPS);

const Tile: React.FC<{ s: number; label: string; bg: string; shadow: string; icon: React.ReactNode; rot?: number; size?: number }> = ({ s, label, bg, shadow, icon, rot = 0, size = 270 }) => (
  <div style={{ transform: `scale(${s}) rotate(${rot * (2 - s)}deg)`, opacity: Math.min(1, s * 2), textAlign: "center" }}>
    <div style={{ width: size, height: size, borderRadius: size * 0.26, background: bg, boxShadow: `0 16px 0 ${shadow}`, display: "flex", alignItems: "center", justifyContent: "center" }}>{icon}</div>
    <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 60, color: C.cream, marginTop: 30, ...STROKE, WebkitTextStroke: "8px #080b2a" }}>{label}</div>
  </div>
);

const Boost: React.FC<{ s: number; title: string; value: string; bg: string; shadow: string; icon: React.ReactNode; w?: number }> = ({ s, title, value, bg, shadow, icon, w = 440 }) => (
  <div style={{ transform: `scale(${s}) rotate(${(1 - s) * -8}deg)`, opacity: Math.min(1, s * 2), width: w, background: bg, borderRadius: 54, boxShadow: `0 16px 0 ${shadow}`, padding: "26px 20px 30px", textAlign: "center" }}>
    <div style={{ display: "flex", justifyContent: "center" }}>{icon}</div>
    <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 64, color: C.ink, opacity: 0.85, marginTop: 6 }}>{title}</div>
    <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 136, lineHeight: 1.05, color: C.ink }}>{value}</div>
  </div>
);

/* 1 · hook */
export const Hook: React.FC<Props> = ({ from }) => {
  const frame = useCurrentFrame();
  const box = pop(frame, 4, 9, 170);
  const lid = at(0, 3.55);
  const l = Math.max(0, frame - lid);
  const lp = Math.min(1, l / 16);
  const rise = (d: number) => Math.max(0, Math.min(1, (frame - lid - d) / 26));
  const wob = frame < lid ? Math.sin(frame / 2.2) * (2 + Math.max(0, frame - 70) * 0.12) : 0;
  const things = [
    { x: -200, d: 2, el: <Star size={150} /> },
    { x: 0, d: 6, el: <Tree size={150} /> },
    { x: 200, d: 10, el: <Star size={150} color={C.coral} /> },
  ];
  return (
    <Shell>
      <Glow color={C.coral} y={1050} />
      <Burst at={6} y={1050} n={16} power={400} colors={[C.coral, C.yellow, C.cream, C.mint]} />
      <Burst at={lid} y={1000} n={34} power={620} colors={[C.coral, C.yellow, C.cream, C.mint, C.blue]} />
      <Ring at={lid} y={1000} color={C.yellow} size={620} />
      <SpeedLines at={lid} color={C.coral} y={1000} life={18} />
      <Phrases
        from={from}
        accent={C.coral}
        items={[
          { t: 0.0, lines: ["Pozor!"], color: C.yellow, shake: true },
          { t: 1.26, lines: ["S *Vánocemi*", "do hry přichází", "*spousta odměn!*"], color: C.coral },
        ]}
        max={118}
      />
      <Stage dy={90}>
        <div style={{ position: "relative", width: 700, height: 640, transform: `scale(${box}) rotate(${wob}deg)` }}>
          {things.map((t, i) => {
            const r = rise(t.d);
            return (
              <div key={i} style={{ position: "absolute", left: 350 + t.x - 75, top: 330 - r * 330 - Math.sin(r * Math.PI) * 60, opacity: r > 0 ? 1 : 0, transform: `rotate(${r * (i - 1) * 40}deg) scale(${0.6 + r * 0.4})` }}>{t.el}</div>
            );
          })}
          <div style={{ position: "absolute", left: 100, top: 300 }}><GiftBody size={500} /></div>
          <div style={{ position: "absolute", left: 90, top: 190 - lp * 330 - Math.sin(lp * Math.PI) * 40, transform: `rotate(${lp * -38}deg)`, opacity: 1 - Math.max(0, lp - 0.8) * 5 }}><GiftLid size={520} /></div>
        </div>
      </Stage>
    </Shell>
  );
};

/* 2 · advent calendar */
export const Advent: React.FC<Props> = ({ from }) => {
  const frame = useCurrentFrame();
  const cols = [C.coral, C.blue, C.mint, C.violet, C.yellow];
  const opener = at(1, 8.66);
  const o = pop(frame, opener, 14, 120);
  return (
    <Shell>
      <Glow color={C.coral} y={1050} />
      <Burst at={opener} x={310} y={880} n={18} power={420} colors={[C.yellow, C.cream, C.coral]} />
      <Ring at={opener} x={310} y={880} color={C.yellow} size={420} />
      <Phrases
        from={from}
        accent={C.coral}
        items={[
          { t: 4.8, lines: ["*Adventní*", "kalendář"], color: C.yellow },
          { t: 6.36, lines: ["*24* okének,"], color: C.mint },
          { t: 8.08, lines: ["každý den", "*jedno.*"], color: C.coral },
        ]}
        max={132}
      />
      <Stage dy={50}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 140px)", gap: 16 }}>
          {Array.from({ length: 24 }).map((_, i) => {
            const s = pop(frame, Math.round(6 + i * 2.2), 10, 220);
            return (
              <div key={i} style={{ transform: `scale(${s}) rotate(${(1 - s) * (i % 2 ? 14 : -14)}deg)`, opacity: Math.min(1, s * 2) }}>
                <Door size={140} num={i + 1} color={cols[i % 5]} open={i === 0 ? o : 0}>
                  {i === 0 && <Star size={90} />}
                </Door>
              </div>
            );
          })}
        </div>
      </Stage>
    </Shell>
  );
};

/* 3 · what is inside */
export const Prizes: React.FC<Props> = ({ from }) => {
  const frame = useCurrentFrame();
  const t = [10.18, 10.82, 11.6, 12.48, 13.1].map((x) => at(2, x));
  const s = t.map((d) => pop(frame, d, 8, 230));
  return (
    <Shell>
      <Glow color={C.blue} y={1000} />
      <Burst at={t[0]} x={234} y={900} n={12} power={300} colors={[C.yellow, C.cream]} />
      <Burst at={t[1]} x={540} y={900} n={12} power={300} colors={[C.blue, C.cream]} />
      <Burst at={t[2]} x={846} y={900} n={12} power={300} colors={[C.coral, C.yellow]} />
      <Burst at={t[3]} x={390} y={1250} n={12} power={300} colors={[C.mint, C.cream]} />
      <Burst at={t[4]} x={690} y={1250} n={12} power={300} colors={[C.violet, C.cream]} />
      <Phrases
        from={from}
        accent={C.blue}
        items={[
          { t: 9.54, lines: ["Uvnitř jsou…"], color: C.blue },
          { t: 10.18, lines: ["*Body*"], color: C.yellow },
          { t: 10.82, lines: ["*Avatary*"], color: C.blue },
          { t: 11.6, lines: ["*Rámečky*"], color: C.coral },
          { t: 12.48, lines: ["*Tituly*"], color: C.mint },
          { t: 13.1, lines: ["i *pozadí*", "profilu"], color: C.violet },
        ]}
        max={150}
      />
      <Stage dy={50}>
        <div style={{ display: "flex", flexDirection: "column", gap: 40, alignItems: "center" }}>
          <div style={{ display: "flex", gap: 36 }}>
            <Tile s={s[0]} label="Body" bg={C.yellow} shadow="#c99410" icon={<Star size={170} />} rot={-8} size={250} />
            <Tile s={s[1]} label="Avatary" bg={C.blue} shadow="#2f6fc4" icon={<AvatarIcon size={170} />} rot={6} size={250} />
            <Tile s={s[2]} label="Rámečky" bg={C.coral} shadow="#b3321a" icon={<FrameIcon size={170} />} rot={-5} size={250} />
          </div>
          <div style={{ display: "flex", gap: 36 }}>
            <Tile s={s[3]} label="Tituly" bg={C.mint} shadow="#1fa56b" icon={<MedalIcon size={170} />} rot={7} size={250} />
            <Tile s={s[4]} label="Pozadí" bg={C.violet} shadow="#4a34c4" icon={<BannerIcon size={170} />} rot={-6} size={250} />
          </div>
        </div>
      </Stage>
    </Shell>
  );
};

/* 4 · missed door */
export const Late: React.FC<Props> = ({ from }) => {
  const frame = useCurrentFrame();
  const d = pop(frame, 4, 9, 190);
  const openAt = at(3, 16.14);
  const open = pop(frame, openAt, 13, 110);
  const pulse = frame < openAt ? 1 + Math.sin(frame / 3.2) * 0.025 : 1;
  const clock = pop(frame, 14, 8, 200);
  return (
    <Shell>
      <Glow color={C.yellow} y={1050} />
      <Burst at={openAt} y={1050} n={26} power={560} colors={[C.yellow, C.cream, C.mint]} />
      <Ring at={openAt} y={1050} color={C.yellow} size={640} />
      <Phrases
        from={from}
        accent={C.yellow}
        items={[
          { t: 14.64, lines: ["Zmeškané", "*okénko?*"], color: C.coral },
          { t: 16.14, lines: ["Otevřeš ho", "*později.*"], color: C.mint },
        ]}
        max={132}
      />
      <Stage dy={30}>
        <div style={{ position: "relative", transform: `scale(${d * pulse}) rotate(${(1 - d) * -12}deg)` }}>
          <Door size={430} num={9} color={C.violet} open={open}>
            <div style={{ textAlign: "center", fontFamily: FONT, fontWeight: 700, color: C.ink }}>
              <div style={{ fontSize: 150, lineHeight: 1 }}>+10</div>
              <div style={{ fontSize: 56 }}>bodů</div>
            </div>
          </Door>
          <div style={{ position: "absolute", right: -50, top: -50, transform: `scale(${clock * (frame < openAt ? 1 : Math.max(0, 1 - (frame - openAt) / 6))})` }}><Clock size={150} /></div>
          {frame < openAt && (
            <div style={{ position: "absolute", left: 40, top: 30, transform: `scale(${0.7 + 0.3 * Math.abs(Math.sin(frame / 6))})`, opacity: 0.9 }}><Star size={70} /></div>
          )}
        </div>
      </Stage>
    </Shell>
  );
};

/* 5 · Christmas Eve */
export const Eve: React.FC<Props> = ({ from }) => {
  const frame = useCurrentFrame();
  const door = pop(frame, 4, 9, 180);
  const openAt = at(4, 19.0);
  const open = pop(frame, openAt, 13, 110);
  const v = pop(frame, at(4, 19.94), 8, 230);
  const g = pop(frame, at(4, 21.28), 8, 230);
  return (
    <Shell>
      <Glow color={C.yellow} y={1000} size={1100} />
      <Burst at={openAt} y={850} n={30} power={600} colors={[C.yellow, C.cream, C.coral]} />
      <Ring at={openAt} y={850} color={C.yellow} size={600} />
      <Burst at={at(4, 19.94)} x={330} y={1260} n={14} power={320} colors={[C.coral, C.cream, C.yellow]} />
      <Burst at={at(4, 21.28)} x={750} y={1260} n={14} power={320} colors={[C.mint, C.cream, C.coral]} />
      <Phrases
        from={from}
        accent={C.yellow}
        items={[
          { t: 17.68, lines: ["A na", "*Štědrý den?*"], color: C.yellow },
          { t: 19.0, lines: ["*100* bodů,"], color: C.yellow, shake: true },
          { t: 19.94, lines: ["vánoční *vesnička*"], color: C.coral },
          { t: 21.28, lines: ["a *skřítek!*"], color: C.mint },
        ]}
        max={124}
      />
      <Stage dy={20}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 70 }}>
          <div style={{ transform: `scale(${door})` }}>
            <Door size={290} num={24} color={C.yellow} gold open={open}>
              <div style={{ textAlign: "center", fontFamily: FONT, fontWeight: 700, color: C.ink }}>
                <div style={{ fontSize: 112, lineHeight: 1 }}>+100</div>
              </div>
            </Door>
          </div>
          <div style={{ display: "flex", gap: 50 }}>
            <Tile s={v} label="Vesnička" bg={C.coral} shadow="#b3321a" icon={<Village size={230} />} rot={-6} size={300} />
            <Tile s={g} label="Skřítek" bg={C.mint} shadow="#1fa56b" icon={<Gnome size={190} />} rot={6} size={300} />
          </div>
        </div>
      </Stage>
    </Shell>
  );
};

/* 6 · Christmas markets */
export const Markets: React.FC<Props> = ({ from }) => {
  const frame = useCurrentFrame();
  const st = pop(frame, 4, 10, 170);
  const lightsAt = at(5, 23.94);
  const lit = interpolate(frame, [lightsAt, lightsAt + 8], [0.25, 1], clamp);
  const a = pop(frame, at(5, 25.36), 9, 210);
  const b = pop(frame, at(5, 28.02), 9, 210);
  return (
    <Shell>
      <Glow color={C.yellow} y={900} />
      <Burst at={lightsAt} y={820} n={20} power={460} colors={[C.yellow, C.coral, C.cream]} />
      <Ring at={at(5, 25.36)} x={310} y={1250} color={C.blue} size={460} />
      <Burst at={at(5, 25.36)} x={310} y={1250} n={14} power={340} colors={[C.blue, C.cream, C.yellow]} />
      <Ring at={at(5, 28.02)} x={770} y={1250} color={C.coral} size={460} />
      <Burst at={at(5, 28.02)} x={770} y={1250} n={14} power={340} colors={[C.coral, C.cream, C.yellow]} />
      <Phrases
        from={from}
        accent={C.yellow}
        items={[
          { t: 22.4, lines: ["Celý *prosinec*"], color: C.coral },
          { t: 23.94, lines: ["*Vánoční trhy*"], color: C.yellow },
          { t: 25.36, lines: ["*Město* +*25 %*", "víc"], color: C.blue },
          { t: 28.02, lines: ["*Mazlíčci* +*10 %*"], color: C.coral },
        ]}
        max={124}
      />
      <Stage dy={40}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 36 }}>
          <div style={{ transform: `scale(${st}) rotate(${(1 - st) * -8}deg)` }}><Stall size={540} lit={lit} /></div>
          <div style={{ display: "flex", gap: 36 }}>
            <Boost s={a} title="Město" value="+25 %" bg={C.blue} shadow="#2f6fc4" icon={<CityIcon size={110} />} w={430} />
            <Boost s={b} title="Mazlíčci" value="+10 %" bg={C.coral} shadow="#b3321a" icon={<PawIcon size={110} />} w={430} />
          </div>
        </div>
      </Stage>
    </Shell>
  );
};

const Meteor: React.FC<{ start: number; k: number }> = ({ start, k }) => {
  const frame = useCurrentFrame();
  const rel = frame - start - k * 5;
  if (rel < 0) return null;
  const p = (rel % 34) / 34;
  const x = 1250 - p * 1500 - ((k * 173) % 400) + 200;
  const y = -120 + p * 980 + ((k * 211) % 900);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 330 + (k % 3) * 70, height: 9, borderRadius: 6, transformOrigin: "0 50%", transform: "rotate(-32.7deg)", background: `linear-gradient(90deg, ${C.cream}, ${C.yellow}88 40%, transparent)`, opacity: 0.9 * Math.sin(p * Math.PI) }} />
  );
};

/* 7 · meteor shower */
export const Meteors: React.FC<Props> = ({ from }) => {
  const frame = useCurrentFrame();
  const card = pop(frame, 4, 11, 160);
  const n12 = pop(frame, at(6, 30.02), 8, 230);
  const n15 = pop(frame, at(6, 30.74), 8, 230);
  const rain = at(6, 32.3);
  const base = pop(frame, at(6, 33.9), 9, 210);
  return (
    <Shell>
      <Glow color={C.violet} y={1000} size={1100} />
      <Ring at={at(6, 33.9)} y={1380} color={C.mint} size={560} />
      <Burst at={at(6, 33.9)} y={1380} n={16} power={380} colors={[C.mint, C.cream, C.yellow]} />
      <Burst at={rain} y={1000} n={20} power={520} colors={[C.cream, C.yellow, C.violet]} />
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        {Array.from({ length: 9 }).map((_, k) => <Meteor key={k} start={rain} k={k} />)}
      </AbsoluteFill>
      <Phrases
        from={from}
        accent={C.violet}
        items={[
          { t: 29.12, lines: ["A od…"], color: C.violet },
          { t: 30.02, lines: ["od *12.*"], color: C.yellow },
          { t: 30.74, lines: ["do *15.* prosince"], color: C.yellow },
          { t: 32.3, lines: ["padají", "*meteory!*"], color: C.violet, shake: true },
          { t: 33.9, lines: ["*Základna*", "vydělává víc"], color: C.mint },
          { t: 35.3, lines: ["*+25 %*"], color: C.mint },
        ]}
        max={132}
      />
      <Stage dy={20}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 40 }}>
          <div style={{ transform: `scale(${card}) rotate(${(1 - card) * 12 - 3}deg)`, width: 560, borderRadius: 44, overflow: "hidden", background: C.cream, boxShadow: "0 16px 0 #d9c9a0, 0 40px 70px rgba(0,0,0,.4)" }}>
            <div style={{ background: C.coral, padding: "10px 0 14px", textAlign: "center", fontFamily: FONT, fontWeight: 700, fontSize: 70, color: "#fff", letterSpacing: 4 }}>PROSINEC</div>
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 20, padding: "6px 0 18px", fontFamily: FONT, fontWeight: 700, fontSize: 190, color: C.panel, lineHeight: 1.1 }}>
              <span style={{ transform: `scale(${n12})`, display: "inline-block" }}>12</span>
              <span style={{ fontSize: 120, color: C.coral, opacity: n15 }}>–</span>
              <span style={{ transform: `scale(${n15})`, display: "inline-block" }}>15</span>
            </div>
          </div>
          <Boost s={base} title="Základna" value="+25 %" bg={C.mint} shadow="#1fa56b" icon={<BaseIcon size={110} />} w={680} />
        </div>
      </Stage>
    </Shell>
  );
};

/* 8 · build in the city */
export const City: React.FC<Props> = ({ from }) => {
  const frame = useCurrentFrame();
  const plate = pop(frame, 4, 12, 150);
  const tr = pop(frame, at(7, 38.4), 7, 220);
  const mk = pop(frame, at(7, 39.64), 7, 220);
  const dash = { border: "6px dashed rgba(8,11,42,.28)", borderRadius: 30 } as const;
  return (
    <Shell>
      <Glow color={C.mint} y={1050} />
      <Burst at={at(7, 38.4)} x={330} y={1030} n={18} power={420} colors={[C.mint, C.yellow, C.coral, C.cream]} />
      <Burst at={at(7, 39.64)} x={760} y={1030} n={18} power={420} colors={[C.coral, C.yellow, C.cream]} />
      <Phrases
        from={from}
        accent={C.mint}
        items={[
          { t: 37.14, lines: ["Do *města*", "si postavíš…"], color: C.mint },
          { t: 38.4, lines: ["*vánoční strom*"], color: C.mint },
          { t: 39.64, lines: ["i *trh!*"], color: C.coral },
        ]}
        max={128}
      />
      <Stage dy={50}>
        <div style={{ position: "relative", width: 900, height: 560, transform: `scale(${plate})` }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: 70, background: "linear-gradient(180deg, #f4f8ff, #cfe0ff)", boxShadow: "0 22px 0 #8aa4d6, 0 40px 80px rgba(0,0,0,.4)" }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 410, height: 70, background: "#5b6490", opacity: 0.75 }} />
          {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} style={{ position: "absolute", left: 40 + i * 150, top: 440, width: 80, height: 10, borderRadius: 5, background: C.cream }} />)}
          <div style={{ position: "absolute", left: 70, top: 60, width: 320, height: 320, ...dash }} />
          <div style={{ position: "absolute", left: 480, top: 90, width: 350, height: 290, ...dash }} />
          <div style={{ position: "absolute", left: 100, top: 20, transform: `scale(${tr}) translateY(${(1 - tr) * -80}px)`, transformOrigin: "50% 100%" }}><Tree size={260} /></div>
          <div style={{ position: "absolute", left: 480, top: 90, transform: `scale(${mk}) translateY(${(1 - mk) * -80}px)`, transformOrigin: "50% 100%" }}><Stall size={350} /></div>
        </div>
      </Stage>
    </Shell>
  );
};

/* 9 · call to action */
export const End: React.FC<Props> = ({ from }) => {
  const frame = useCurrentFrame();
  const door = pop(frame, 4, 9, 180);
  const openAt = at(8, 42.3);
  const open = pop(frame, openAt, 13, 110);
  const swap = at(8, 43.26);
  const doorOut = interpolate(frame, [swap - 2, swap + 6], [1, 0], clamp);
  const brand = pop(frame, swap + 2, 9, 170);
  const pro = pop(frame, swap + 9, 10, 150);
  const url = pop(frame, swap + 16, 12, 140);
  return (
    <Shell>
      <Glow color={C.coral} y={1050} size={1100} />
      <Burst at={openAt} y={1000} n={28} power={560} colors={[C.yellow, C.cream, C.coral, C.mint]} />
      <Ring at={openAt} y={1000} color={C.yellow} size={620} />
      <Burst at={swap + 2} y={1000} n={32} power={680} colors={[C.coral, C.yellow, C.cream, C.mint, C.blue]} />
      <Ring at={swap + 2} y={1000} color={C.violet} size={620} />
      <Phrases
        from={from}
        accent={C.yellow}
        items={[
          { t: 40.3, lines: ["*Přihlas se*"], color: C.coral },
          { t: 41.28, lines: ["a otevři", "*první okénko.*"], color: C.yellow },
          { t: 43.26, lines: ["*Učíme PRO!*"], color: C.yellow },
        ]}
        max={132}
      />
      <Stage dy={40}>
        <div style={{ position: "relative", width: 900, height: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ position: "absolute", opacity: doorOut, transform: `scale(${door * (0.6 + 0.4 * doorOut)})` }}>
            <Door size={400} num={1} color={C.coral} open={open}><Star size={230} /></Door>
          </div>
          <div style={{ position: "absolute", display: "flex", flexDirection: "column", alignItems: "center", gap: 44 }}>
            <div style={{ transform: `scale(${brand})`, display: "flex", alignItems: "center", gap: 26 }}>
              <Tree size={150} />
              <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 100, color: C.cream, ...STROKE }}>Učíme</div>
              <div style={{ transform: `scale(${pro})`, fontFamily: FONT, fontWeight: 700, fontSize: 100, color: "#fff", background: `linear-gradient(160deg, #9b82ff, ${C.violet})`, borderRadius: 30, padding: "4px 36px", boxShadow: "0 10px 0 #4a34c4" }}>PRO</div>
            </div>
            <div style={{ opacity: Math.min(1, url * 2), transform: `translateY(${(1 - url) * 30}px)` }}><Chip label="ucimesehrou.org" bg={C.yellow} size={56} /></div>
          </div>
        </div>
      </Stage>
    </Shell>
  );
};
