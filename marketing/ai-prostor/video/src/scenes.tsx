import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ACCENTS, C, FONT } from "./theme";
import { Chip, Headline, Notebook, Scene, Stage, useSp } from "./parts";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const s = useSp(4);
  return (
    <Scene>
      <Headline lines={["Zasekl ses", "na úkolu?"]} accent={C.yellow} />
      <Stage>
        <div style={{ transform: `scale(${0.8 + 0.2 * s}) rotate(${Math.sin(frame / 7) * 1.2}deg)`, opacity: s }}>
          <Notebook />
        </div>
      </Stage>
    </Scene>
  );
};

const Corner: React.FC<{ pos: React.CSSProperties; borders: React.CSSProperties; inset: number }> = ({ pos, borders, inset }) => (
  <div style={{ position: "absolute", width: 100, height: 100, borderRadius: 24, borderColor: C.cream, borderStyle: "solid", borderWidth: 0, ...borders, ...pos, margin: inset }} />
);

export const Photo: React.FC = () => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [0, 16], [70, 0], { ...clamp });
  const flash = interpolate(frame, [20, 22, 30], [0, 0.9, 0], { ...clamp });
  const chip = useSp(30);
  const b = 10;
  return (
    <Scene>
      <Headline lines={["Vyfoť ho."]} accent={C.mint} />
      <Stage>
        <div style={{ position: "relative", width: 760, height: 900, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Notebook scale={0.82} rot={-3} />
          <Corner inset={-t} pos={{ top: 0, left: 0 }} borders={{ borderTopWidth: b, borderLeftWidth: b }} />
          <Corner inset={-t} pos={{ top: 0, right: 0 }} borders={{ borderTopWidth: b, borderRightWidth: b }} />
          <Corner inset={-t} pos={{ bottom: 0, left: 0 }} borders={{ borderBottomWidth: b, borderLeftWidth: b }} />
          <Corner inset={-t} pos={{ bottom: 0, right: 0 }} borders={{ borderBottomWidth: b, borderRightWidth: b }} />
        </div>
      </Stage>
      <div style={{ position: "absolute", bottom: 400, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ opacity: chip, transform: `translateY(${(1 - chip) * 30}px)` }}>
          <Chip label="Přiložená fotka" bg={C.mint} size={40} />
        </div>
      </div>
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
    </Scene>
  );
};

export const Explain: React.FC = () => {
  const user = useSp(0);
  const ai = useSp(14);
  const lines = ["8/12 + 9/12", "= 17/12", "= 1 5/12"];
  return (
    <Scene>
      <Headline lines={["AI ti ho vysvětlí.", "Krok po kroku."]} accent={C.blue} />
      <Stage>
        <div style={{ width: 900, display: "flex", flexDirection: "column", gap: 36 }}>
          <div style={{ alignSelf: "flex-end", opacity: user, transform: `translateY(${(1 - user) * 40}px)`, background: "#3b6cff", borderRadius: 40, padding: "28px 36px", maxWidth: 700, display: "flex", gap: 24, alignItems: "center" }}>
            <div style={{ width: 90, height: 110, borderRadius: 14, background: C.cream, flex: "none", transform: "rotate(-4deg)" }} />
            <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 36, color: "#fff", lineHeight: 1.2 }}>Podívej se na fotku a pomoz mi s ní.</div>
          </div>
          <div style={{ opacity: ai, transform: `translateY(${(1 - ai) * 40}px)`, background: C.panel, border: "4px solid #3a47c4", borderRadius: 40, padding: "32px 40px", display: "flex", flexDirection: "column", gap: 20 }}>
            <Chip label="Doučovač" bg={C.yellow} size={30} style={{ alignSelf: "flex-start", boxShadow: "none" }} />
            {lines.map((l, i) => (
              <Step key={l} text={l} delay={28 + i * 16} />
            ))}
          </div>
        </div>
      </Stage>
    </Scene>
  );
};

const Step: React.FC<{ text: string; delay: number }> = ({ text, delay }) => {
  const s = useSp(delay);
  return (
    <div style={{ opacity: s, transform: `translateX(${(1 - s) * -40}px)`, fontFamily: FONT, fontWeight: 600, fontSize: 70, color: C.cream }}>{text}</div>
  );
};

export const Voice: React.FC = () => {
  const frame = useCurrentFrame();
  const mic = useSp(2);
  const words = "Jak se počítá obsah lichoběžníku?".split(" ");
  const shown = Math.floor(interpolate(frame, [14, 48], [0, words.length], { ...clamp }));
  return (
    <Scene>
      <Headline lines={["Nebo to řekni", "nahlas."]} accent={C.coral} />
      <Stage>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 60 }}>
          <div style={{ position: "relative", width: 300, height: 300, transform: `scale(${mic})` }}>
            {[0, 1, 2].map((i) => {
              const p = ((frame + i * 14) % 42) / 42;
              return <div key={i} style={{ position: "absolute", inset: 0, borderRadius: "50%", border: `6px solid ${C.violet}`, opacity: 1 - p, transform: `scale(${1 + p * 0.9})` }} />;
            })}
            <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: `linear-gradient(160deg, #9b82ff, ${C.violet})`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 12px 0 #4a34c4" }}>
              <svg viewBox="0 0 24 24" width={150} height={150} fill="none" stroke="#fff" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <rect x="9" y="2" width="6" height="12" rx="3" fill="#fff" />
                <path d="M5 11a7 7 0 0 0 14 0" />
                <path d="M12 18v4" />
              </svg>
            </div>
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center", height: 90 }}>
            {Array.from({ length: 19 }).map((_, i) => {
              const env = Math.sin((i / 18) * Math.PI);
              const h = 14 + env * 70 * (0.5 + 0.5 * Math.sin(frame / 3 + i * 0.8));
              return <div key={i} style={{ width: 12, height: h, borderRadius: 6, background: C.cream }} />;
            })}
          </div>
          <div style={{ minHeight: 120, maxWidth: 860, textAlign: "center", fontFamily: FONT, fontWeight: 600, fontSize: 52, color: C.cream, lineHeight: 1.2 }}>
            {words.slice(0, shown).join(" ")}
          </div>
        </div>
      </Stage>
    </Scene>
  );
};

const MODES = ["Doučovač", "Vysvětli jednoduše", "Zkoušej mě", "Oprav můj text", "Výpisky", "Plán učení", "Konverzace", "Nápady"];
// Local frames where the voice says the four named modes (approximate, evenly spread over the spoken list)
const PULSE: Record<number, number> = { 0: 48, 2: 78, 4: 105, 5: 130 };

export const Modes: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Scene>
      <Headline lines={["8 režimů.", "Jeden prostor."]} accent={C.yellow} />
      <Stage>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 28, width: 940 }}>
          {MODES.map((m, i) => (
            <ModeChip key={m} label={m} index={i} frame={frame} />
          ))}
        </div>
      </Stage>
    </Scene>
  );
};

const ModeChip: React.FC<{ label: string; index: number; frame: number }> = ({ label, index, frame }) => {
  const s = useSp(10 + index * 8);
  const acc = ACCENTS[index % 4];
  const pf = PULSE[index];
  const pulse = pf === undefined ? 0 : interpolate(frame, [pf, pf + 6, pf + 22], [0, 1, 0], { ...clamp });
  return (
    <div
      style={{
        opacity: s, transform: `scale(${(0.85 + 0.15 * s) * (1 + pulse * 0.06)})`, background: C.panel,
        border: `5px solid ${pulse > 0.2 ? acc : "#3a47c4"}`, borderRadius: 36, padding: "30px 28px",
        display: "flex", alignItems: "center", gap: 22, boxShadow: `0 8px 0 rgba(0,0,0,.28), 0 0 ${pulse * 40}px ${acc}`,
      }}
    >
      <div style={{ width: 64, height: 64, borderRadius: 20, background: acc, color: C.ink, fontFamily: FONT, fontWeight: 700, fontSize: 38, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>
        {index + 1}
      </div>
      <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 38, color: C.cream, lineHeight: 1.1 }}>{label}</div>
    </div>
  );
};

export const Quiz: React.FC = () => {
  const frame = useCurrentFrame();
  const card = useSp(0);
  const tick = useSp(55, 8, 200);
  const score = frame >= 55 ? 4 : 3;
  const opts = ["Berlín", "Paříž", "Řím"];
  const reveal = interpolate(frame, [40, 46], [0, 1], { ...clamp });
  return (
    <Scene>
      <Headline lines={["Zkoušej mě."]} accent={C.mint} />
      <Stage>
        <div style={{ width: 900, opacity: card, transform: `translateY(${(1 - card) * 50}px)`, background: C.panel, border: "4px solid #3a47c4", borderRadius: 44, padding: "44px 48px", display: "flex", flexDirection: "column", gap: 28 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 34, color: "#aab4ff" }}>Otázka 4 z 5</div>
            <div style={{ transform: `scale(${1 + (frame >= 55 ? (1 - tick) * 0.5 : 0)})` }}>
              <Chip label={`Skóre ${score}/5`} bg={C.mint} size={34} style={{ boxShadow: "none" }} />
            </div>
          </div>
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 64, color: C.cream, lineHeight: 1.1 }}>Hlavní město Francie?</div>
          {opts.map((o, i) => {
            const s = useSp(12 + i * 6);
            const correct = i === 1;
            return (
              <div key={o} style={{ opacity: s, transform: `translateX(${(1 - s) * 60}px)`, borderRadius: 28, padding: "24px 32px", fontFamily: FONT, fontWeight: 600, fontSize: 50, display: "flex", justifyContent: "space-between", alignItems: "center",
                background: correct && reveal > 0.5 ? C.mint : "#262f86", color: correct && reveal > 0.5 ? C.ink : C.cream }}>
                <span>{o}</span>
                {correct && reveal > 0.5 ? <span>✓</span> : null}
              </div>
            );
          })}
        </div>
      </Stage>
    </Scene>
  );
};

const GRADES = ["1. třída", "2. třída", "3. třída", "4. třída", "5. třída", "6. třída", "7. třída", "8. třída", "9. třída", "Střední škola"];
const SUBJECTS = ["Matematika", "Čeština", "Angličtina", "Fyzika"];

export const Grade: React.FC = () => {
  const frame = useCurrentFrame();
  const active = frame < 18 ? -1 : frame < 40 ? 2 : 5;
  const subj = frame < 66 ? -1 : 0;
  return (
    <Scene>
      <Headline lines={["Pro tvůj ročník."]} accent={C.blue} />
      <Stage>
        <div style={{ display: "flex", flexDirection: "column", gap: 56, alignItems: "center", width: 940 }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 22, justifyContent: "center" }}>
            {GRADES.map((g, i) => (
              <GradeChip key={g} label={g} index={i} on={i === active} />
            ))}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 22, justifyContent: "center" }}>
            {SUBJECTS.map((s, i) => (
              <SubjectChip key={s} label={s} index={i} on={i === subj} />
            ))}
          </div>
        </div>
      </Stage>
    </Scene>
  );
};

const GradeChip: React.FC<{ label: string; index: number; on: boolean }> = ({ label, index, on }) => {
  const s = useSp(index * 3);
  return <Chip label={label} bg={on ? C.yellow : C.panel} fg={on ? C.ink : C.cream} size={42} style={{ opacity: s, transform: `scale(${(0.85 + 0.15 * s) * (on ? 1.1 : 1)})`, border: on ? "none" : "4px solid #3a47c4", boxShadow: on ? "0 8px 0 rgba(0,0,0,.3)" : "none" }} />;
};

const SubjectChip: React.FC<{ label: string; index: number; on: boolean }> = ({ label, index, on }) => {
  const s = useSp(46 + index * 4);
  return <Chip label={label} bg={on ? C.mint : "#262f86"} fg={on ? C.ink : C.cream} size={36} style={{ opacity: s, transform: `translateY(${(1 - s) * 30}px) scale(${on ? 1.1 : 1})`, boxShadow: "none" }} />;
};

export const Careful: React.FC = () => {
  const frame = useCurrentFrame();
  const s = useSp(2);
  const note = useSp(18);
  return (
    <Scene>
      <Headline lines={["AI se může splést.", "Ověř si to."]} accent={C.yellow} />
      <Stage>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 70 }}>
          <svg viewBox="0 0 24 24" width={380} height={380} style={{ transform: `scale(${s * (1 + Math.sin(frame / 12) * 0.02)})`, filter: "drop-shadow(0 14px 0 rgba(0,0,0,.3))" }}>
            <path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5l-8-3z" fill={C.yellow} />
            <rect x="11" y="7" width="2" height="7" rx="1" fill={C.navy} />
            <circle cx="12" cy="17" r="1.25" fill={C.navy} />
          </svg>
          <div style={{ opacity: note, transform: `translateY(${(1 - note) * 30}px)`, maxWidth: 820, textAlign: "center", fontFamily: FONT, fontWeight: 500, fontSize: 48, lineHeight: 1.25, color: C.cream }}>
            Důležité věci si ověř v učebnici nebo u učitele.
          </div>
        </div>
      </Stage>
    </Scene>
  );
};

export const End: React.FC = () => {
  const icon = useSp(0);
  const title = useSp(4);
  const pro = useSp(46, 12, 120);
  const url = useSp(62);
  return (
    <Scene last>
      <Stage>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 48, marginTop: -200 }}>
          <Img src={staticFile("ikona.svg")} style={{ width: 230, height: 230, transform: `scale(${icon})` }} />
          <div style={{ opacity: title, transform: `translateY(${(1 - title) * 40}px)`, fontFamily: FONT, fontWeight: 700, fontSize: 150, color: C.yellow, WebkitTextStroke: "12px #080b2a", paintOrder: "stroke fill", lineHeight: 1 }}>AI prostor</div>
          <div style={{ transform: `scale(${pro})`, opacity: pro, display: "flex", alignItems: "center", gap: 26 }}>
            <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 92, color: C.cream, WebkitTextStroke: "10px #080b2a", paintOrder: "stroke fill" }}>Učíme</div>
            <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 92, color: "#fff", background: `linear-gradient(160deg, #9b82ff, ${C.violet})`, borderRadius: 30, padding: "4px 36px", boxShadow: "0 10px 0 #4a34c4" }}>PRO</div>
          </div>
          <div style={{ opacity: url, fontFamily: FONT, fontWeight: 600, fontSize: 56, color: C.cream, marginTop: 20 }}>ucimesehrou.org</div>
        </div>
      </Stage>
    </Scene>
  );
};
