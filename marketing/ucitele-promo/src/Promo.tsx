import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, staticFile, interpolate } from "remotion";
import { C, heading, body, ScaleCtx, useCurrentFrame, rawFrame } from "./theme";
import { useVideoConfig } from "remotion";

import { Bg3D } from "./Bg3D";
import { Scene, Kinetic, Letters, Card, Chip, Toast, Bar, Label, useSp } from "./ui";

// Scene design length in "units" (internal animation timeline)
const D = { hook: 130, pitch: 170, klass: 190, assign: 190, results: 200, kids: 220, live: 190, safe: 150, outro: 170, end1: 170 };
export type Key = keyof typeof D;
// Voiceover length per scene (s, after 1.12x speed-up). Scenes are timed to the voice.
const VO_SEG: Partial<Record<Key, number>> = { hook: 1.07, pitch: 5.45, klass: 4.87, assign: 6.74, results: 5.0, kids: 5.58, live: 5.54, safe: 3.48, outro: 6.13 };
const OV_F = 14;
export const LEAD = (k: Key) => (k === "hook" ? 0.3 : 0.45);
const winFrames = (k: Key) => (k === "hook" ? 96 : k === "end1" ? 150 : Math.round(30 * (LEAD(k) + (VO_SEG[k] ?? 0) + 0.7)));
export const makePlan = (keys: Key[]) => {
  let t = 0;
  const items = keys.map((k) => { const W = winFrames(k); const it = { k, from: t, W, scale: W / D[k] }; t += W - OV_F; return it; });
  return { items, total: t + OV_F };
};
export const PART1: Key[] = ["hook", "pitch", "klass", "assign", "results", "end1"];
export const PART2: Key[] = ["kids", "live", "safe", "outro"];
export const TOTAL1 = makePlan(PART1).total;
export const TOTAL2 = makePlan(PART2).total;

const Center: React.FC<{ children: React.ReactNode; gap?: number; top?: number }> = ({ children, gap = 50, top = 0 }) => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap, paddingTop: top, paddingInline: 40 }}>{children}</AbsoluteFill>
);

const Hook = () => (
  <Center gap={30}>
    <Kinetic text="Učitelé," size={190} color={C.yellow} delay={6} />
    <Kinetic text="poslyšte!" size={210} color={C.coral} delay={22} />
  </Center>
);

const Pitch = () => {
  const f = useCurrentFrame();
  return (
    <Center gap={36}>
      <Kinetic text="Máme pro vás" size={96} color={C.white} delay={4} glow={false} />
      <Kinetic text="webovku," size={190} color={C.blue} delay={14} />
      <Kinetic text="která vám usnadní přípravy" size={84} color={C.white} delay={44} glow={false} />
      <Kinetic text="na výuku." size={150} color={C.green} delay={70} />
      <div style={{ opacity: interpolate(f, [100, 125], [0, 1], { extrapolateRight: "clamp" }) }}>
        <Kinetic text="A dětem na testy." size={80} color={C.violet} delay={105} />
      </div>
    </Center>
  );
};

const Klass = () => {
  const codeP = useSp(46, 9, 140);
  const names = ["Ema", "Tomáš", "Anežka", "Matyáš"];
  return (
    <Center gap={34}>
      <Label text="Krok 1 · Týmy" color={C.green} delay={2} />
      <Kinetic text="Založ třídu za minutu" size={96} color={C.green} delay={6} />
      <Card delay={22} w={880} accent={C.green}>
        <div style={{ fontSize: 32, color: C.muted, marginBottom: 8 }}>Kód třídy</div>
        <div style={{ display: "flex", gap: 16, marginBottom: 30 }}>
          {"7B-4K2".split("").map((ch, i) => (
            <div key={i} style={{ width: 100, height: 130, borderRadius: 26, background: ch === "-" ? "transparent" : "rgba(255,255,255,0.1)", border: ch === "-" ? "none" : `2px solid ${C.green}`, display: "grid", placeItems: "center", fontFamily: heading, fontSize: 90, fontWeight: 800, color: C.yellow, transform: `scale(${Math.max(0, codeP - i * 0.05)}) rotateY(${(1 - codeP) * 180}deg)` }}>{ch}</div>
          ))}
        </div>
        {names.map((n, i) => <JoinRow key={n} n={n} i={i} />)}
      </Card>
      <Toast delay={120} title="Přijetí schvaluješ ty." sub="Nikdo cizí se nedostane dovnitř" />
    </Center>
  );
};
const JoinRow: React.FC<{ n: string; i: number }> = ({ n, i }) => {
  const p = useSp(70 + i * 12, 12, 130);
  const ok = useSp(110 + i * 8, 10, 160);
  const cols = [C.coral, C.blue, C.yellow, C.violet];
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 24, padding: "14px 0", opacity: p, transform: `translateX(${(1 - p) * 120}px)` }}>
      <div style={{ width: 70, height: 70, borderRadius: 35, background: cols[i], display: "grid", placeItems: "center", fontFamily: heading, fontSize: 40, color: "#1b1740", fontWeight: 800 }}>{n[0]}</div>
      <div style={{ flex: 1, fontSize: 42, fontWeight: 700 }}>{n}</div>
      <div style={{ padding: "10px 28px", borderRadius: 999, background: ok > 0.5 ? C.green : "rgba(255,255,255,0.15)", color: ok > 0.5 ? "#06331f" : C.white, fontSize: 30, fontWeight: 800, transform: `scale(${0.9 + ok * 0.1})` }}>{ok > 0.5 ? "✓ Přijat" : "Čeká"}</div>
    </div>
  );
};

const Assign = () => {
  const dl = useSp(110, 10, 140);
  return (
    <Center gap={34}>
      <Label text="Krok 2 · Úkoly" color={C.yellow} delay={2} />
      <Kinetic text="Zadej úkol s termínem" size={92} color={C.yellow} delay={6} />
      <Card delay={22} w={880} accent={C.yellow} tilt={-14}>
        <div style={{ fontSize: 32, color: C.muted, marginBottom: 14 }}>Vyber kurz nebo test</div>
        <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginBottom: 34 }}>
          <Chip text="Matematika" color={C.yellow} delay={40} /><Chip text="Čeština" color={C.coral} delay={46} /><Chip text="Fyzika" color={C.blue} delay={52} /><Chip text="Dějepis" color={C.green} delay={58} />
        </div>
        <div style={{ fontSize: 32, color: C.muted, marginBottom: 14 }}>Pro koho</div>
        <div style={{ display: "flex", gap: 14, marginBottom: 34 }}>
          <Chip text="Celá třída" color={C.green} delay={74} /><Chip text="Skupina" color={C.violet} delay={80} /><Chip text="Jednotlivec" color={C.blue} delay={86} />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 24, padding: "22px 30px", borderRadius: 28, background: "rgba(255,255,255,0.1)", transform: `scale(${0.8 + dl * 0.2})`, opacity: dl }}>
          <div style={{ fontSize: 56 }}>📅</div>
          <div><div style={{ fontSize: 28, color: C.muted }}>Termín</div><div style={{ fontFamily: heading, fontSize: 50, fontWeight: 800, color: C.yellow }}>pátek 14. 6.</div></div>
        </div>
      </Card>
      <Toast delay={140} title="Úkol zadán." sub="Celá třída · 5 minut práce" />
    </Center>
  );
};

const Results = () => (
  <Center gap={34}>
    <Label text="Krok 3 · Přehled" color={C.blue} delay={2} />
    <Kinetic text="Sleduj výsledky" size={116} color={C.blue} delay={6} />
    <Card delay={22} w={880} accent={C.blue}>
      <div style={{ fontSize: 32, color: C.muted, marginBottom: 22 }}>Kdo úkol splnil</div>
      <Bar label="Ema" right="100 %" pct={100} color={C.green} delay={40} />
      <Bar label="Tomáš" right="86 %" pct={86} color={C.blue} delay={52} />
      <Bar label="Anežka" right="64 %" pct={64} color={C.yellow} delay={64} />
      <Bar label="Matyáš" right="38 %" pct={38} color={C.coral} delay={76} />
      <div style={{ marginTop: 20, padding: "22px 28px", borderRadius: 26, background: "rgba(255,122,92,0.16)", border: `2px solid ${C.coral}`, fontSize: 32, fontWeight: 700 }}>⚠️ Třída se zasekává u otázky č. 4</div>
    </Card>
    <Toast delay={120} title="Víš, co zopakovat." sub="Ještě dnes, ne až po testu" color={C.blue} />
  </Center>
);

const Kids = () => (
  <Center gap={22}>
    <Label text="A pro děti" color={C.coral} delay={2} />
    <Kinetic text="Testy, které baví" size={118} color={C.coral} delay={6} />
    <div style={{ display: "flex", flexDirection: "column", gap: 20, alignItems: "center" }}>
      <Card delay={24} w={820} accent={C.coral} tilt={12} style={{ padding: 26 }}>
        <div style={{ textAlign: "center", fontFamily: heading, fontWeight: 800, fontSize: 80, marginBottom: 14 }}>7 × 8 = ?</div>
        <div style={{ display: "flex", gap: 18, justifyContent: "center" }}>
          {["54", "56", "64"].map((a, i) => <Answer key={a} a={a} i={i} />)}
        </div>
      </Card>
      <Card delay={50} w={820} accent={C.green} tilt={-12} style={{ padding: "26px 30px 6px" }}>
        <Bar label="Úplné základy" right="1.–3. třída" pct={92} color={C.green} delay={70} />
        <Bar label="Základní učivo" right="4.–6. třída" pct={70} color={C.blue} delay={82} />
        <Bar label="Příprava na přijímačky" right="9. třída" pct={34} color={C.coral} delay={94} />
      </Card>
    </div>
    <div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center", maxWidth: 900 }}>
      {["Matematika", "Čeština", "Fyzika", "Dějepis", "Angličtina", "Chemie"].map((s, i) => <Chip key={s} text={s} color={[C.yellow, C.coral, C.blue, C.green, C.violet, C.yellow][i]} delay={110 + i * 5} size={24} />)}
    </div>
  </Center>
);
const Answer: React.FC<{ a: string; i: number }> = ({ a, i }) => {
  const f = useCurrentFrame();
  const right = a === "56";
  const hit = interpolate(f, [108, 118], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const bg = right ? `rgba(61,220,151,${0.15 + hit * 0.85})` : "rgba(255,255,255,0.12)";
  const sc = right ? 1 + Math.sin(hit * Math.PI) * 0.18 : 1 - hit * 0.08;
  return <div style={{ width: 220, height: 130, borderRadius: 28, background: bg, display: "grid", placeItems: "center", fontFamily: heading, fontWeight: 800, fontSize: 76, transform: `scale(${sc})`, opacity: right ? 1 : 1 - hit * 0.5, color: right && hit > 0.5 ? "#06331f" : C.white, boxShadow: right && hit > 0.5 ? `0 0 50px ${C.green}` : "none" }}>{a}</div>;
};

const Live = () => {
  const rows = [["Ema", 940, C.yellow], ["Tomáš", 820, C.blue], ["Anežka", 700, C.coral], ["Matyáš", 560, C.violet]] as const;
  return (
    <Center gap={34}>
      <Label text="Hrát spolu" color={C.violet} delay={2} />
      <Kinetic text="Kvíz pro celou třídu" size={110} color={C.violet} delay={6} />
      <Card delay={22} w={880} accent={C.violet}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28 }}>
          <div style={{ fontSize: 34, color: C.muted }}>Kód hry</div>
          <div style={{ fontFamily: heading, fontWeight: 800, fontSize: 84, color: C.yellow, letterSpacing: 10 }}>4821</div>
        </div>
        <div style={{ fontSize: 32, color: C.muted, marginBottom: 18 }}>Žebříček · naživo</div>
        {rows.map(([n, pts, col], i) => <Bar key={n} label={`${i + 1}. ${n}`} right={`${pts} XP`} pct={(pts / 940) * 100} color={col} delay={50 + i * 12} />)}
      </Card>
      <Kinetic text="Bez účtů pro žáky. Zdarma." size={58} color={C.white} delay={110} glow={false} />
    </Center>
  );
};

const Safe = () => (
  <Center gap={44}>
    <Label text="Bezpečné pro děti" color={C.green} delay={2} />
    <Kinetic text="Bez reklam." size={150} color={C.green} delay={6} />
    <Kinetic text="Rodičovský zámek." size={110} color={C.yellow} delay={30} />
    <Kinetic text="Vše pro učitele zdarma." size={96} color={C.white} delay={56} />
  </Center>
);

const Outro = () => {
  const f = useCurrentFrame();
  const p = useSp(10, 12, 90);
  const url = useSp(110, 12, 120);
  return (
    <Center gap={44}>
      <Img src={staticFile("logo-tmave.svg")} style={{ width: 920, transform: `scale(${0.6 + p * 0.4}) rotateY(${(1 - p) * 90}deg)`, opacity: p, filter: "drop-shadow(0 10px 40px rgba(90,184,255,0.5))" }} />
      <div style={{ textAlign: "center", fontFamily: heading, fontWeight: 800, color: C.white, lineHeight: 1.05 }}>
        <Kinetic text="Objev svět," size={130} color={C.yellow} delay={36} />
        <Kinetic text="kde učení baví" size={130} color={C.green} delay={60} style={{ marginTop: 10 }} />
      </div>
      <div style={{ fontFamily: heading, fontWeight: 800, fontSize: 78, color: C.yellow, opacity: url, transform: `translateY(${(1 - url) * 50}px) scale(${0.9 + url * 0.1})`, textShadow: `0 0 30px ${C.yellow}88`, padding: "10px 44px", borderRadius: 999, border: `3px solid ${C.yellow}` }}>ucimesehrou.org</div>
      <div style={{ opacity: interpolate(f, [130, 150], [0, 1], { extrapolateRight: "clamp" }), fontFamily: body, fontWeight: 700, fontSize: 38, color: C.muted }}>Založ třídu zdarma →</div>
    </Center>
  );
};

const End1 = () => (
  <Center gap={40}>
    <Label text="Díl 1 · Pro učitele" color={C.green} delay={2} />
    <Kinetic text="A co děti?" size={170} color={C.coral} delay={8} />
    <Kinetic text="Pokračování →" size={90} color={C.white} delay={34} glow={false} />
  </Center>
);

const scenes: Record<Key, React.FC> = { hook: Hook, pitch: Pitch, klass: Klass, assign: Assign, results: Results, kids: Kids, live: Live, safe: Safe, outro: Outro, end1: Outro };

const Promo: React.FC<{ keys: Key[]; vo: string | null }> = ({ keys, vo }) => {
  const frame = rawFrame();
  const { durationInFrames } = useVideoConfig();
  const plan = makePlan(keys);
  const vol = interpolate(frame, [0, 20, durationInFrames - 40, durationInFrames], [0, 0.8, 0.8, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 40%, #2a2680 0%, ${C.bg} 70%)` }}>
      <Audio src={staticFile("music.mp3")} volume={vol * (vo ? 0.3 : 1)} loop />
      {vo && <Audio src={staticFile(vo)} />}
      <Bg3D />
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, transparent 40%, rgba(5,4,25,0.55) 100%)" }} />
      <AbsoluteFill style={{ background: "rgba(13,11,46,0.28)" }} />
      {plan.items.map(({ k, from, W, scale }) => {
        const S = scenes[k];
        return (
          <Sequence key={k} from={from} durationInFrames={W}>
            <ScaleCtx.Provider value={scale}><Scene dur={D[k]}><S /></Scene></ScaleCtx.Provider>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
export const Part1: React.FC = () => <Promo keys={PART1} vo="voiceover-part1.mp3" />;
export const Part2: React.FC = () => <Promo keys={PART2} vo="voiceover-part2.mp3" />;
