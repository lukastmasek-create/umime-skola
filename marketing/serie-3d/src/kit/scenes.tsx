import React from "react";
import { Img, staticFile } from "remotion";
import { ACCENT, type Accent, C, DISPLAY, UI } from "../theme";
import { Burst3D, Card3D, Chip3D, Lift, Ring3D } from "./Card3D";
import { useBeat } from "./ctx";
import { easeInOut, easeOut, sp, useSp } from "./motion";

export type Scene =
  | { type: "notebook"; text: string }
  | { type: "quiz"; counter: string; question: string; answers: string[]; correct: number; picked?: number; revealAt: number; timer?: number; points?: string; verdict?: string }
  | { type: "pips"; total: number; lit: number; label: string; chip?: { at: number; text: string; accent: Accent }; banner?: { at: number; a: string; b: string } }
  | { type: "rows"; rows: { label: string; value: string; accent: Accent; fill?: number }[]; hi?: { index: number; at: number } }
  | { type: "steps"; phase: "first" | "climb" | "all" | "done" }
  | { type: "chat"; mode: string; messages: ({ from: "me"; kind: "photo"; text: string; at: number } | { from: "ai"; lines: string[]; at: number })[] }
  | { type: "chips"; title?: string; chips: { label: string; accent: Accent }[]; cols: number; size: number; hi?: { index: number; at: number } }
  | { type: "badge"; glyph: string; title: string; sub?: string; accent: Accent }
  | { type: "end"; cta?: string };

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (h: string, to: number, f: number) => `rgb(${hex(h).map((c) => Math.round(c + (to - c) * f)).join(",")})`;

// ---------- Quiz ----------
const Quiz: React.FC<Extract<Scene, { type: "quiz" }>> = ({ counter, question, answers, correct, picked, revealAt, timer, points, verdict }) => {
  const { t } = useBeat();
  const rev = t >= revealAt;
  const d = Math.max(0, t - revealAt);
  const wrong = picked !== undefined && picked !== correct;
  const shown = picked ?? correct;
  const remaining = timer ? Math.max(0, timer - t) : 0;
  const a = ACCENT.mint;
  return (
    <>
      <Card3D w={900} h={1080} accent="blue">
        <div style={{ padding: "54px 56px", display: "flex", flexDirection: "column", height: "100%", boxSizing: "border-box", transformStyle: "preserve-3d" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", transformStyle: "preserve-3d" }}>
            <Lift z={30} delay={0.15}><Chip3D label={counter} bg={C.violet} fg="#fff" size={34} /></Lift>
            {timer ? (
              <Lift z={46} delay={0.25}>
                <svg width={120} height={120} viewBox="0 0 120 120">
                  <circle cx={60} cy={60} r={50} fill="#0e1347" stroke="rgba(255,255,255,.14)" strokeWidth={12} />
                  <circle cx={60} cy={60} r={50} fill="none" stroke={remaining < 6 ? C.coral : C.yellow} strokeWidth={12} strokeLinecap="round" strokeDasharray={314} strokeDashoffset={314 * (1 - remaining / timer)} transform="rotate(-90 60 60)" />
                  <text x={60} y={77} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={50} fill={C.cream}>{Math.ceil(remaining)}</text>
                </svg>
              </Lift>
            ) : null}
          </div>
          <Lift z={44} delay={0.3} style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: 270, textAlign: "center" }}>
            <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 104, lineHeight: 1, color: C.cream, textShadow: "0 6px 0 #070a26" }}>{question}</div>
          </Lift>
          <div style={{ display: "flex", flexDirection: "column", gap: 28, marginTop: 26, transformStyle: "preserve-3d" }}>
            {answers.map((ans, i) => {
              const isShown = rev && i === shown;
              const isRightRevealed = rev && i === correct && (!wrong || d > 0.7);
              const pop = sp(d, { damping: 10, stiffness: 170 });
              const baseZ = 26;
              const zz = !rev ? baseZ : isShown ? baseZ + 90 * pop : isRightRevealed ? baseZ + 50 * pop : 0;
              const bg = isShown ? (wrong ? C.coral : C.mint) : isRightRevealed ? C.mint : "#3a45b0";
              const dim = rev && !isShown && !isRightRevealed ? 0.4 : 1;
              const shake = wrong && isShown ? Math.sin(d * 60) * 16 * Math.exp(-d * 7) : 0;
              const letter = "ABCD"[i];
              return (
                <Lift key={i} z={zz} from={-260} delay={0.45 + i * 0.12} style={{ opacity: dim }}>
                  <div style={{ transform: `translateX(${shake}px) scale(${isShown ? 1 + 0.05 * pop : 1})`, display: "flex", alignItems: "center", gap: 26, height: 124, borderRadius: 40, padding: "0 34px", background: bg, boxShadow: `0 14px 0 ${isShown ? (wrong ? "#992312" : "#0f7a52") : "#1a2170"}, inset 0 4px 0 rgba(255,255,255,.3)${isShown ? `, 0 0 70px ${wrong ? C.coral : C.mint}aa` : ""}` }}>
                    <div style={{ width: 66, height: 66, borderRadius: 22, background: "rgba(8,11,42,.28)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: DISPLAY, fontWeight: 800, fontSize: 46, color: "#fff" }}>{letter}</div>
                    <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 70, color: isShown || isRightRevealed ? C.ink : C.cream }}>{ans}</div>
                  </div>
                </Lift>
              );
            })}
          </div>
        </div>
      </Card3D>
      {rev && !wrong && <><Burst3D at={revealAt} color={a.face} style={{ transform: "translate3d(0,230px,160px)" }} /></>}
      {rev && (points || verdict) && (
        <div style={{ position: "absolute", left: -300, width: 600, top: 440, display: "flex", justifyContent: "center", transformStyle: "preserve-3d" }}>
          <Lift z={190} delay={revealAt + 0.3} from={0}>
            <Chip3D label={wrong ? verdict ?? "Špatně" : points ?? "Správně"} bg={wrong ? C.coral : C.yellow} fg={wrong ? "#fff" : C.ink} size={58} under={wrong ? "#992312" : "#a86a00"} />
          </Lift>
        </div>
      )}
    </>
  );
};

// ---------- Notebook ----------
const Notebook: React.FC<Extract<Scene, { type: "notebook" }>> = ({ text }) => {
  const { t } = useBeat();
  const jitter = Math.sin(t * 19) * 0.9 * easeOut((t - 0.5) / 0.4);
  return (
    <Card3D w={780} h={940} accent="yellow" radius={44} thickness={26} face="linear-gradient(170deg, #fff8e4, #fff0cc)" edge="linear-gradient(180deg, #d9c58f, #a89061)" border="rgba(0,0,0,.08)" tilt={[0, 0, -3 + jitter]}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 44, backgroundImage: "repeating-linear-gradient(transparent 0 92px, #c9d5f5 92px 96px)", backgroundPosition: "0 170px", transformStyle: "preserve-3d" }}>
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 120, borderRadius: "44px 44px 0 0", background: "#ecdcb0" }} />
        {[0, 1, 2, 3, 4].map((i) => <div key={i} style={{ position: "absolute", top: 40, left: 90 + i * 150, width: 38, height: 38, borderRadius: 19, background: C.navy }} />)}
        <div style={{ position: "absolute", left: 96, top: 120, bottom: 0, width: 6, background: C.coral, opacity: 0.7 }} />
        <Lift z={56} delay={0.2} style={{ position: "absolute", left: 134, top: 330 }}>
          <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 112, color: C.panel, whiteSpace: "nowrap", textShadow: "0 8px 0 rgba(27,34,104,.18)" }}>{text.replace("?", "")}<span style={{ color: C.coral }}>?</span></div>
        </Lift>
      </div>
    </Card3D>
  );
};

// ---------- Pips ----------
const Pips: React.FC<Extract<Scene, { type: "pips" }>> = ({ total, lit, label, chip, banner }) => {
  const { t } = useBeat();
  const m = ACCENT.mint;
  const litNow = Array.from({ length: lit }).filter((_, k) => t >= 0.45 + k * 0.2).length;
  const done = litNow === lit;
  const doneAt = 0.45 + (lit - 1) * 0.2;
  return (
    <>
      <Card3D w={900} h={1000} accent="mint">
        <div style={{ padding: "60px 60px", height: "100%", boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", transformStyle: "preserve-3d" }}>
          <Lift z={36} delay={0.1}><div style={{ fontFamily: UI, fontWeight: 800, fontSize: 40, letterSpacing: 9, color: m.face }}>{label.toUpperCase()}</div></Lift>
          <Lift z={80} delay={0.2}><div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 330, lineHeight: 1, color: C.cream, textShadow: `0 14px 0 ${m.deep}` }}>{litNow}</div></Lift>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 30, width: 700, marginTop: 30, transformStyle: "preserve-3d" }}>
            {Array.from({ length: total }).map((_, k) => {
              const on = k < lit && t >= 0.45 + k * 0.2;
              const s = on ? sp(t - (0.45 + k * 0.2), { damping: 9, stiffness: 190 }) : 0;
              return (
                <div key={k} style={{ position: "relative" }}>
                  {on && <div style={{ position: "absolute", left: -52, top: -52, width: 208, height: 208, borderRadius: "50%", background: `radial-gradient(circle, ${m.face}${s > 0.5 ? "66" : "33"} 0%, ${m.face}00 68%)` }} />}
                  <div style={{ position: "relative", width: 104, height: 104, borderRadius: "50%", background: on ? `radial-gradient(circle at 35% 30%, #d9ffec, ${m.face} 45%, ${m.deep})` : "radial-gradient(circle at 35% 30%, #3c47b8, #1a2170)", boxShadow: on ? "0 12px 0 #0b5a3b" : "0 12px 0 #0e1347, inset 0 4px 0 rgba(255,255,255,.1)", transform: `scale(${on ? 1 + 0.12 * (1 - s) : 1})` }} />
                </div>
              );
            })}
          </div>
        </div>
      </Card3D>
      {done && <Ring3D at={doneAt} color={m.face} size={700} />}
      {chip && (
        <div style={{ position: "absolute", left: -450, width: 900, top: 330, display: "flex", justifyContent: "center", transformStyle: "preserve-3d" }}>
          <Lift z={170} delay={chip.at} from={0}><Chip3D label={chip.text} bg={ACCENT[chip.accent].face} size={52} under={ACCENT[chip.accent].deep} /></Lift>
        </div>
      )}
      {banner && (
        <>
          <Burst3D at={banner.at} color={C.yellow} n={20} spread={420} style={{ transform: "translate3d(0,-30px,200px)" }} />
          <div style={{ position: "absolute", left: -450, width: 900, top: 400, display: "flex", justifyContent: "center", gap: 28, transformStyle: "preserve-3d" }}>
            <Lift z={200} delay={banner.at} from={0}><Chip3D label={banner.a} bg={C.yellow} size={66} under="#a86a00" /></Lift>
            <Lift z={230} delay={banner.at + 0.12} from={0}><Chip3D label={banner.b} bg={C.blue} size={66} under="#1f4f9e" /></Lift>
          </div>
        </>
      )}
    </>
  );
};

// ---------- Rows ----------
const Rows: React.FC<Extract<Scene, { type: "rows" }>> = ({ rows, hi }) => {
  const { t } = useBeat();
  const H = 196;
  const gap = 34;
  const total = rows.length * H + (rows.length - 1) * gap;
  return (
    <>
      {rows.map((r, i) => {
        const a = ACCENT[r.accent];
        const isHi = hi?.index === i && t >= hi.at;
        const hp = isHi ? sp(t - hi!.at, { damping: 10, stiffness: 160 }) : 0;
        const fill = r.fill === undefined ? 0 : easeOut((t - 0.5 - i * 0.14) / 0.9) * r.fill;
        return (
          <div key={i} style={{ position: "absolute", left: 0, top: -total / 2 + i * (H + gap) + H / 2, transformStyle: "preserve-3d" }}>
            <Lift z={30 + hp * 90} from={-340} delay={0.1 + i * 0.13}>
              <Card3D w={900} h={H} accent={r.accent} thickness={26} radius={44} tilt={[0, -6 + i * 3, 0]}>
                <div style={{ padding: "0 48px", height: "100%", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "center", gap: 14, transformStyle: "preserve-3d" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                    <div style={{ fontFamily: UI, fontWeight: 800, fontSize: 52, color: C.cream }}>{r.label}</div>
                    <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 64, color: a.face, textShadow: "0 4px 0 #070a26" }}>{r.value}</div>
                  </div>
                  {r.fill !== undefined && (
                    <div style={{ height: 26, borderRadius: 13, background: "rgba(255,255,255,.12)", boxShadow: "inset 0 3px 0 rgba(0,0,0,.25)" }}>
                      <div style={{ width: `${fill * 100}%`, height: "100%", borderRadius: 13, background: `linear-gradient(180deg, #fff6, ${a.face} 40%)`, boxShadow: `0 0 24px ${a.face}99` }} />
                    </div>
                  )}
                </div>
              </Card3D>
            </Lift>
          </div>
        );
      })}
    </>
  );
};

// ---------- Steps (Leitner boxes as real 3D blocks) ----------
const DAYS = [1, 2, 4, 8, 16];
const LABELS = ["1 den", "2 dny", "4 dny", "8 dní", "16 dní"];
const BLOCK_ACCENT: Accent[] = ["blue", "violet", "mint", "yellow", "coral"];
const BW = 140;
const BD = 130;
const GAP = 34;
const HEIGHTS = [140, 230, 320, 410, 500];
const BASE = 340;

const Block: React.FC<{ i: number; grow: number; label: boolean }> = ({ i, grow, label }) => {
  const a = ACCENT[BLOCK_ACCENT[i]].face;
  const h = Math.max(2, HEIGHTS[i] * grow);
  const x = i * (BW + GAP) - (5 * BW + 4 * GAP) / 2;
  const face = (extra: React.CSSProperties) => ({ position: "absolute" as const, ...extra });
  return (
    <div style={{ position: "absolute", left: x, top: BASE - h, width: BW, height: h, transformStyle: "preserve-3d" }}>
      <div style={face({ left: 0, top: 0, width: BW, height: h, background: `linear-gradient(180deg, ${mix(a, 255, 0.1)}, ${mix(a, 0, 0.18)})`, transform: `translateZ(${BD / 2}px)`, borderRadius: 10, display: "flex", alignItems: "flex-end", justifyContent: "center", paddingBottom: 14, boxSizing: "border-box" })}>
        {label && grow > 0.6 && <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 38, color: C.ink, opacity: 0.85 }}>{LABELS[i]}</div>}
      </div>
      <div style={face({ left: 0, top: (h - BD) / 2, width: BW, height: BD, background: mix(a, 255, 0.45), transform: `rotateX(90deg) translateZ(${h / 2}px)`, borderRadius: 10 })} />
      <div style={face({ left: (BW - BD) / 2, top: 0, width: BD, height: h, background: mix(a, 0, 0.42), transform: `rotateY(90deg) translateZ(${BW / 2}px)`, borderRadius: 10 })} />
    </div>
  );
};

const Steps: React.FC<Extract<Scene, { type: "steps" }>> = ({ phase }) => {
  const { t } = useBeat();
  const xs = DAYS.map((_, i) => i * (BW + GAP) - (5 * BW + 4 * GAP) / 2 + BW / 2);
  const topY = (i: number) => BASE - HEIGHTS[i];
  const solid = (i: number) => (phase === "first" ? i === 0 : phase === "climb" ? i <= 1 : true);
  const grow = (i: number) => {
    if (!solid(i)) return 1;
    if (phase === "first") return sp(t - 0.2, { damping: 14, stiffness: 120 });
    if (phase === "climb") return i === 0 ? 1 : sp(t - 0.9, { damping: 14, stiffness: 120 });
    if (phase === "all") return sp(t - (0.15 + i * 0.4), { damping: 14, stiffness: 120 });
    return 1;
  };
  // token position (x, top-of-block y) and hop height
  let tx = xs[0];
  let ty = topY(0);
  let hop = 0;
  const hopTo = (from: number, to: number, start: number, len: number) => {
    const p = easeInOut((t - start) / len);
    tx = xs[from] + (xs[to] - xs[from]) * p;
    ty = topY(from) + (topY(to) - topY(from)) * p;
    hop = Math.sin(Math.PI * Math.min(1, Math.max(0, (t - start) / len))) * 150;
  };
  if (phase === "climb") hopTo(0, 1, 1.0, 0.5);
  if (phase === "all") {
    const k = Math.min(3, Math.max(0, Math.floor((t - 0.6) / 0.42)));
    if (t >= 0.6) hopTo(k, k + 1, 0.6 + k * 0.42, 0.38);
  }
  if (phase === "done") {
    tx = xs[4];
    ty = topY(4);
  }
  const tokenIn = sp(t - (phase === "first" ? 0.7 : 0.05), { damping: 11, stiffness: 150 });
  const launch = phase === "done" ? easeOut((t - 0.9) / 0.7) : 0;
  const isDone = phase === "done" && t > 1.2;
  const a = ACCENT.mint;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 0, height: 0, transformStyle: "preserve-3d", transform: "rotateX(14deg) rotateY(-22deg)" }}>
      <div style={{ position: "absolute", left: -560, top: BASE - 6, width: 1120, height: BD + 40, borderRadius: 40, background: "rgba(255,255,255,.05)", transform: `rotateX(90deg) translateZ(-4px)`, boxShadow: "inset 0 0 0 3px rgba(255,255,255,.1)" }} />
      {DAYS.map((_, i) => {
        if (!solid(i)) {
          return <div key={i} style={{ position: "absolute", left: xs[i] - BW / 2, top: BASE - BD / 2, width: BW, height: BD, borderRadius: 14, border: "3px dashed rgba(255,255,255,.22)", transform: "rotateX(90deg)" }} />;
        }
        return <Block key={i} i={i} grow={grow(i)} label />;
      })}
      <div style={{ position: "absolute", left: tx - 60, top: ty - 170 - hop - launch * 230, width: 120, height: 150, transformStyle: "preserve-3d", transform: `translateZ(${60 + hop * 0.5 + launch * 140}px) rotateY(${12 + Math.sin(t * 2) * 6}deg) scale(${tokenIn * (1 + launch * 0.4)})`, opacity: isDone ? 0 : 1 }}>
        <div style={{ width: 120, height: 150, borderRadius: 26, background: C.cream, boxShadow: "0 12px 0 #cdb97e, 0 24px 40px rgba(0,0,0,.4)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: DISPLAY, fontWeight: 800, fontSize: 96, color: phase === "first" ? C.coral : C.panel }}>{phase === "first" ? "?" : "✓"}</div>
      </div>
      {phase === "done" && t > 1.15 && (
        <>
          <Ring3D at={1.15} color={a.face} size={640} />
          <Burst3D at={1.15} color={a.face} n={22} spread={440} style={{ transform: `translate3d(${xs[4]}px,${topY(4) - 300}px,200px)` }} />
          <div style={{ position: "absolute", left: xs[4] - 120, top: topY(4) - 330, width: 240, transformStyle: "preserve-3d", display: "flex", justifyContent: "center" }}>
            <Lift z={160} delay={1.2} from={0}><Chip3D label="zvládnuto" bg={a.face} size={48} under={a.deep} /></Lift>
          </div>
        </>
      )}
    </div>
  );
};

// ---------- Chat ----------
const Chat: React.FC<Extract<Scene, { type: "chat" }>> = ({ mode, messages }) => {
  const { t } = useBeat();
  return (
    <Card3D w={900} h={1020} accent="violet">
      <div style={{ padding: "52px 52px", height: "100%", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: 34, transformStyle: "preserve-3d" }}>
        <Lift z={34} delay={0.1} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 60, color: C.cream }}>AI prostor</div>
          <Chip3D label={mode} bg={C.mint} size={34} under="#0f7a52" />
        </Lift>
        {messages.map((m, i) =>
          m.from === "me" ? (
            <Lift key={i} z={64} delay={m.at} from={-300} style={{ alignSelf: "flex-end" }}>
              <div style={{ width: 600, borderRadius: "44px 44px 10px 44px", background: C.blue, padding: 22, boxShadow: "0 12px 0 #1f4f9e, inset 0 4px 0 rgba(255,255,255,.3)", position: "relative" }}>
                <div style={{ height: 230, borderRadius: 28, background: "linear-gradient(170deg,#fff8e4,#fff0cc)", backgroundImage: "repeating-linear-gradient(transparent 0 56px, #c9d5f5 56px 59px)", display: "flex", alignItems: "center", paddingLeft: 36, fontFamily: DISPLAY, fontWeight: 800, fontSize: 74, color: C.panel }}>{m.text}</div>
                {t > m.at && t < m.at + 0.3 && <div style={{ position: "absolute", inset: 0, borderRadius: 44, background: "#fff", opacity: 0.6 * (1 - (t - m.at) / 0.3) }} />}
              </div>
            </Lift>
          ) : (
            <Lift key={i} z={52} delay={m.at} from={-300} style={{ alignSelf: "flex-start" }}>
              <div style={{ width: 700, borderRadius: "44px 44px 44px 10px", background: "#2f3aa6", padding: "28px 36px", boxShadow: "0 12px 0 #1a2170, inset 0 4px 0 rgba(255,255,255,.2)", display: "flex", flexDirection: "column", gap: 12 }}>
                {m.lines.map((l, k) => {
                  const s = sp(t - (m.at + 0.25 + k * 0.55), { damping: 14, stiffness: 150 });
                  return <div key={k} style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 66, color: k === m.lines.length - 1 ? C.yellow : C.cream, opacity: s, transform: `translateX(${(1 - s) * -40}px)` }}>{l}</div>;
                })}
              </div>
            </Lift>
          ),
        )}
      </div>
    </Card3D>
  );
};

// ---------- Chips ----------
const Chips: React.FC<Extract<Scene, { type: "chips" }>> = ({ title, chips, cols, size, hi }) => {
  const { t } = useBeat();
  const rows = Math.ceil(chips.length / cols);
  const rowH = cols === 1 ? size * 2.3 : size * 2.2;
  const h = (title ? 190 : 80) + rows * rowH + 90;
  return (
    <Card3D w={900} h={Math.max(560, h)} accent="blue">
      <div style={{ padding: "50px 56px", boxSizing: "border-box", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: 30, transformStyle: "preserve-3d" }}>
        {title && <Lift z={50} delay={0.1}><div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 78, color: C.cream, textShadow: "0 6px 0 #070a26" }}>{title}</div></Lift>}
        <div style={{ display: "flex", flexDirection: cols === 1 ? "column" : "row", alignSelf: "stretch", flexWrap: "wrap", justifyContent: "center", gap: `${size * 0.5}px ${size * 0.4}px`, transformStyle: "preserve-3d" }}>
          {chips.map((c, i) => {
            const on = hi?.index === i && t >= hi.at;
            const hp = on ? sp(t - hi!.at, { damping: 9, stiffness: 170 }) : 0;
            const bob = Math.sin(t * 2 + i) * 5;
            const dim = hi && t >= hi.at && !on ? 0.45 : 1;
            return (
              <Lift key={i} z={24 + (i % 3) * 14 + hp * 110 + bob} delay={0.3 + i * 0.1} from={-300} style={{ opacity: dim }}>
                <Chip3D label={c.label} bg={ACCENT[c.accent].face} size={size} under={ACCENT[c.accent].deep} style={{ transform: `scale(${1 + 0.1 * hp})`, textAlign: "center" }} />
              </Lift>
            );
          })}
        </div>
      </div>
    </Card3D>
  );
};

// ---------- Badge ----------
const Mic: React.FC = () => (
  <svg width={170} height={210} viewBox="0 0 170 210" fill="none" stroke={C.ink} strokeWidth={18} strokeLinecap="round">
    <rect x={52} y={10} width={66} height={110} rx={33} fill={C.ink} />
    <path d="M22 96c0 38 28 62 63 62s63-24 63-62M85 158v38M55 196h60" />
  </svg>
);

const Badge: React.FC<Extract<Scene, { type: "badge" }>> = ({ glyph, title, sub, accent }) => {
  const { t } = useBeat();
  const a = ACCENT[accent];
  return (
    <Card3D w={860} h={900} accent={accent}>
      <div style={{ height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 28, transformStyle: "preserve-3d" }}>
        <Lift z={120} delay={0.15}>
          <div style={{ position: "relative", transformStyle: "preserve-3d", transform: `rotateY(${Math.sin(t * 1.6) * 16}deg)` }}>
            <div style={{ position: "absolute", left: -250, top: -250, width: 800, height: 800, borderRadius: "50%", background: `radial-gradient(circle, ${a.face}55 0%, ${a.face}00 62%)` }} />
            <div style={{ position: "relative", width: 300, height: 300, borderRadius: "50%", background: `radial-gradient(circle at 35% 28%, #fff6d8, ${a.face} 48%, ${a.deep})`, boxShadow: `0 20px 0 ${a.deep}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: DISPLAY, fontWeight: 800, fontSize: 230, color: C.ink }}>{glyph === "mic" ? <Mic /> : glyph}</div>
          </div>
        </Lift>
        <Lift z={60} delay={0.3}><div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 82, color: C.cream, textAlign: "center", lineHeight: 1.02, padding: "0 50px", textShadow: "0 6px 0 #070a26" }}>{title}</div></Lift>
        {sub && <Lift z={40} delay={0.45}><div style={{ fontFamily: UI, fontWeight: 700, fontSize: 40, color: "#c9d0ff", textAlign: "center", padding: "0 80px" }}>{sub}</div></Lift>}
      </div>
    </Card3D>
  );
};

// ---------- End card ----------
const Extruded: React.FC<{ text: string; color: string; deep: string; size: number }> = ({ text, color, deep, size }) => {
  const sh = Array.from({ length: 12 }, (_, i) => `${(1.2 * (i + 1)).toFixed(1)}px ${(1.8 * (i + 1)).toFixed(1)}px 0 ${deep}`).join(",");
  return (
    <div style={{ position: "relative", fontFamily: DISPLAY, fontWeight: 800, fontSize: size, lineHeight: 1.02, whiteSpace: "nowrap" }}>
      <span aria-hidden style={{ position: "absolute", left: 0, top: 0, color: deep, textShadow: `${sh}, 0 34px 40px rgba(0,0,0,.45)` }}>{text}</span>
      <span style={{ position: "relative", background: `linear-gradient(180deg, #fff6d8 0%, ${color} 50%)`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>{text}</span>
    </div>
  );
};

const End: React.FC<Extract<Scene, { type: "end" }>> = ({ cta }) => {
  const { t } = useBeat();
  const sway = Math.sin(t * 1.3) * 7;
  return (
    <div style={{ position: "absolute", left: -540, width: 1080, top: -330, display: "flex", flexDirection: "column", alignItems: "center", gap: 36, transformStyle: "preserve-3d", transform: `rotateY(${sway}deg)` }}>
      <Lift z={90} delay={0.05} from={-500}><Img src={staticFile("logo.svg")} style={{ width: 940, filter: "drop-shadow(0 26px 30px rgba(0,0,0,.5))" }} /></Lift>
      <Lift z={150} delay={0.35} from={-500}><Extruded text="Objev svět," color={C.yellow} deep="#a86a00" size={132} /></Lift>
      <Lift z={120} delay={0.5} from={-500}><Extruded text="kde učení baví" color={C.mint} deep="#0f7a52" size={118} /></Lift>
      <Lift z={70} delay={0.8} from={-300}>
        <div style={{ marginTop: 26, fontFamily: UI, fontWeight: 800, fontSize: 58, color: C.yellow, border: `5px solid ${C.yellow}`, borderRadius: 999, padding: "16px 56px", background: "rgba(16,22,63,.7)", boxShadow: `0 0 50px ${C.yellow}55, 0 12px 0 #a86a00` }}>ucimesehrou.org</div>
      </Lift>
      {cta && <Lift z={40} delay={1.0} from={-200}><div style={{ fontFamily: UI, fontWeight: 700, fontSize: 40, color: "#c9d0ff" }}>{cta}</div></Lift>}
    </div>
  );
};

export const SceneView: React.FC<{ scene: Scene }> = ({ scene }) => {
  switch (scene.type) {
    case "notebook": return <Notebook {...scene} />;
    case "quiz": return <Quiz {...scene} />;
    case "pips": return <Pips {...scene} />;
    case "rows": return <Rows {...scene} />;
    case "steps": return <Steps {...scene} />;
    case "chat": return <Chat {...scene} />;
    case "chips": return <Chips {...scene} />;
    case "badge": return <Badge {...scene} />;
    case "end": return <End {...scene} />;
  }
};

export { useSp };
