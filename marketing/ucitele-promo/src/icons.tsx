import React from "react";
import { heading } from "./theme";

type I = { f: number; size?: number };
const S: React.FC<{ size: number; vb?: string; children: React.ReactNode }> = ({ size, vb = "0 0 240 240", children }) => (
  <svg width={size} height={size} viewBox={vb} style={{ overflow: "visible", filter: "drop-shadow(0 26px 22px rgba(0,0,0,0.42))" }}>{children}</svg>
);
const T: React.FC<{ x: number; y: number; s: number; fill: string; children: React.ReactNode }> = ({ x, y, s, fill, children }) => (
  <text x={x} y={y} textAnchor="middle" fontSize={s} fontWeight={800} fill={fill} fontFamily={heading}>{children}</text>
);

export const MathIcon: React.FC<I> = ({ f, size = 520 }) => {
  const cells: [string, string, string, number, number][] = [["+", "#ff5a3c", "#c23a22", 8, 8], ["−", "#3a8dff", "#2461c4", 128, 8], ["×", "#17a864", "#0d7a47", 8, 128], ["÷", "#ffc933", "#d29d00", 128, 128]];
  return <S size={size}>{cells.map(([s, c, d, x, y], i) => (
    <g key={i} transform={`translate(0 ${Math.sin(f / 16 + i * 1.7) * 6})`}>
      <rect x={x} y={y + 9} width={104} height={104} rx={28} fill={d} /><rect x={x} y={y} width={104} height={104} rx={28} fill={c} />
      <rect x={x + 10} y={y + 9} width={84} height={26} rx={13} fill="#fff" opacity={0.2} />
      <T x={x + 52} y={y + 78} s={84} fill="#fff">{s}</T>
    </g>))}</S>;
};

export const BookIcon: React.FC<I> = ({ f, size = 520 }) => (
  <S size={size}><g transform={`translate(0 ${Math.sin(f / 20) * 6}) rotate(-8 120 120)`}>
    <rect x={34} y={34} width={140} height={180} rx={16} fill="#b02a34" /><rect x={34} y={26} width={140} height={180} rx={16} fill="#e8404a" />
    <rect x={48} y={38} width={118} height={154} rx={8} fill="#fffaf0" />
    {[120, 142, 164].map((y) => <rect key={y} x={64} y={y} width={86} height={5} rx={2.5} fill="#cfd8ee" />)}
    <T x={107} y={104} s={62} fill="#ff5a3c">Aa</T>
    {[50, 80, 110, 140, 170].map((y) => <circle key={y} cx={34} cy={y} r={7} fill="#fff" stroke="#b02a34" strokeWidth={3} />)}
    <g transform={`rotate(32 190 120) translate(0 ${Math.sin(f / 14) * 4})`}>
      <rect x={176} y={20} width={30} height={150} rx={4} fill="#ffc933" /><rect x={176} y={20} width={11} height={150} fill="#ffe27a" />
      <polygon points="176,170 206,170 191,202" fill="#f1c9a0" /><polygon points="185,188 197,188 191,202" fill="#333" />
      <rect x={176} y={6} width={30} height={20} rx={6} fill="#ff8fb0" />
    </g>
  </g></S>
);

export const AtomIcon: React.FC<I> = ({ f, size = 520 }) => (
  <S size={size}><g transform="translate(120 120)">
    {[0, 60, 120].map((r, k) => { const a = f / 13 + k * 2.1; return (
      <g key={k} transform={`rotate(${r + f / 2.5})`}>
        <ellipse rx={108} ry={38} fill="none" stroke="#d6e4ff" strokeWidth={6} opacity={0.9} />
        <circle cx={108 * Math.cos(a)} cy={38 * Math.sin(a)} r={13} fill="#ffd24d" />
      </g>); })}
    <circle cx={-10} cy={-6} r={26} fill="#ff5a3c" /><circle cx={14} cy={10} r={24} fill="#4aa3ff" /><circle cx={-6} cy={18} r={20} fill="#ff8a6b" />
    <circle cx={-18} cy={-14} r={8} fill="#fff" opacity={0.5} />
  </g></S>
);

export const FlaskIcon: React.FC<I> = ({ f, size = 520 }) => {
  const glass = "M92 30 H148 V86 L206 176 Q222 206 192 212 H48 Q18 206 34 176 L92 86 Z";
  return <S size={size}><g transform={`rotate(${Math.sin(f / 30) * 4} 120 120)`}>
    <defs><clipPath id="fl"><path d={glass} /></clipPath></defs>
    <path d={glass} fill="rgba(207,233,255,0.22)" />
    <g clipPath="url(#fl)">
      <path d={`M10 ${150 + Math.sin(f / 9) * 5} Q65 ${134 + Math.sin(f / 9) * 5} 120 ${150} T230 ${150 - Math.sin(f / 9) * 5} V230 H10 Z`} fill="#3ddc97" />
      {[0, 1, 2, 3, 4].map((k) => { const u = (f / 46 + k * 0.21) % 1; return <circle key={k} cx={80 + k * 20 + Math.sin(f / 8 + k) * 5} cy={200 - u * 130} r={6 + (1 - u) * 6} fill="#b6ffe0" opacity={0.85 * (1 - u * 0.5)} />; })}
    </g>
    <path d={glass} fill="none" stroke="#cfe9ff" strokeWidth={8} strokeLinejoin="round" />
    <rect x={82} y={18} width={76} height={16} rx={8} fill="#cfe9ff" />
    <path d="M104 44 V84" stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.5} />
  </g></S>;
};

export const HourglassIcon: React.FC<I> = ({ f, size = 520 }) => {
  const k = (f / 90) % 1;
  const glass = "M66 34 H174 C174 92 132 102 120 122 C132 142 174 152 174 208 H66 C66 152 108 142 120 122 C108 102 66 92 66 34 Z";
  return <S size={size}><g transform={`rotate(${Math.sin(f / 26) * 5} 120 120)`}>
    <defs><clipPath id="hg"><path d={glass} /></clipPath></defs>
    <path d={glass} fill="rgba(232,244,255,0.25)" />
    <g clipPath="url(#hg)"><rect x={60} y={34 + k * 80} width={120} height={90 - k * 80} fill="#ffc933" /><rect x={60} y={208 - k * 84 - 4} width={120} height={k * 84 + 8} fill="#ffc933" /><rect x={118} y={104} width={4} height={90} fill="#ffd24d" /></g>
    <path d={glass} fill="none" stroke="#e8f4ff" strokeWidth={6} strokeLinejoin="round" />
    <rect x={46} y={14} width={148} height={22} rx={11} fill="#b9783a" /><rect x={46} y={208} width={148} height={22} rx={11} fill="#b9783a" />
    <rect x={46} y={14} width={148} height={8} rx={4} fill="#d9a066" /><rect x={46} y={208} width={148} height={8} rx={4} fill="#d9a066" />
  </g></S>;
};

export const GlobeIcon: React.FC<I> = ({ f, size = 520 }) => {
  const x = -((f * 1.3) % 300);
  const land = <g fill="#4fc36a"><path d="M20 70 q30 -30 70 -10 q20 20 -10 40 q-20 20 -50 0z" /><path d="M120 110 q40 -20 60 10 q10 40 -20 60 q-30 10 -30 -30z" /><path d="M200 60 q40 -20 70 10 q10 30 -30 40 q-30 -10 -40 -50z" /><path d="M60 170 q30 -10 50 20 q-20 20 -50 10z" /></g>;
  return <S size={size}><g>
    <defs><clipPath id="gl"><circle cx={120} cy={112} r={92} /></clipPath></defs>
    <circle cx={120} cy={112} r={92} fill="#2f7de1" />
    <g clipPath="url(#gl)"><g transform={`translate(${x} 0)`}>{land}<g transform="translate(300 0)">{land}</g></g>
      <ellipse cx={120} cy={112} rx={92} ry={30} fill="none" stroke="#fff" strokeOpacity={0.25} strokeWidth={3} />
      <circle cx={92} cy={76} r={92} fill="none" stroke="#fff" strokeOpacity={0.12} strokeWidth={26} /></g>
    <path d="M26 150 A100 100 0 0 0 214 150" fill="none" stroke="#ffc933" strokeWidth={9} strokeLinecap="round" />
    <rect x={92} y={206} width={56} height={12} rx={6} fill="#ffc933" /><rect x={112} y={196} width={16} height={14} fill="#e0a800" />
  </g></S>;
};

export const FlowerIcon: React.FC<I> = ({ f, size = 520 }) => (
  <S size={size}><g transform={`rotate(${Math.sin(f / 24) * 3} 120 220)`}>
    <path d="M120 100 Q110 170 120 232" stroke="#17a864" strokeWidth={12} fill="none" strokeLinecap="round" />
    <ellipse cx={156} cy={186} rx={38} ry={16} fill="#2fd07a" transform="rotate(-28 156 186)" /><ellipse cx={86} cy={202} rx={32} ry={13} fill="#17a864" transform="rotate(24 86 202)" />
    <g transform={`translate(120 88) rotate(${f / 3})`}>
      {Array.from({ length: 8 }).map((_, i) => <ellipse key={i} cx={0} cy={-52} rx={27} ry={46} fill={i % 2 ? "#ff6b9d" : "#ff8fb8"} transform={`rotate(${i * 45})`} />)}
      <circle r={36} fill="#ffc933" /><circle cx={-10} cy={-10} r={11} fill="#ffe27a" />
    </g>
  </g></S>
);

export const NotesIcon: React.FC<I> = ({ f, size = 520 }) => (
  <S size={size}><g transform={`rotate(${Math.sin(f / 22) * 6} 120 120)`}>
    <polygon points="80,52 196,28 196,68 80,92" fill="#7b5cff" />
    <rect x={72} y={52} width={14} height={134} rx={7} fill="#7b5cff" /><rect x={188} y={28} width={14} height={134} rx={7} fill="#7b5cff" />
    <ellipse cx={56} cy={190} rx={34} ry={25} fill="#7b5cff" transform="rotate(-20 56 190)" /><ellipse cx={172} cy={166} rx={34} ry={25} fill="#7b5cff" transform="rotate(-20 172 166)" />
    <ellipse cx={46} cy={182} rx={9} ry={5} fill="#fff" opacity={0.35} transform="rotate(-20 46 182)" />
    {[0, 1, 2].map((k) => <circle key={k} cx={30 + k * 90} cy={30 + Math.sin(f / 10 + k * 2) * 14} r={6} fill="#ffd24d" />)}
  </g></S>
);

export const ScalesIcon: React.FC<I> = ({ f, size = 520 }) => {
  const sw = Math.sin(f / 18) * 9;
  const pan = (x: number) => (
    <g transform={`translate(${x} 0) rotate(${-sw})`}>
      <path d="M0 0 L-34 66 M0 0 L34 66" stroke="#e8e0ff" strokeWidth={4} /><path d="M-48 66 H48 Q40 96 0 96 Q-40 96 -48 66Z" fill="#ffc933" /><path d="M-48 66 H48" stroke="#ffe27a" strokeWidth={6} strokeLinecap="round" />
    </g>);
  return <S size={size}>
    <rect x={112} y={52} width={16} height={150} rx={8} fill="#e0a800" /><ellipse cx={120} cy={208} rx={58} ry={14} fill="#b97f00" /><ellipse cx={120} cy={204} rx={58} ry={14} fill="#ffc933" />
    <g transform={`translate(120 56) rotate(${sw})`}><rect x={-92} y={-7} width={184} height={14} rx={7} fill="#ffc933" />{pan(-92)}{pan(92)}</g>
    <circle cx={120} cy={56} r={14} fill="#ff5a3c" /><circle cx={116} cy={52} r={4} fill="#fff" opacity={0.5} />
  </S>;
};

export const BubbleIcon: React.FC<I & { text: string; color: string; dark: string }> = ({ f, size = 560, text, color, dark }) => (
  <svg width={size} height={size * 0.62} viewBox="0 0 360 224" style={{ overflow: "visible", filter: "drop-shadow(0 26px 22px rgba(0,0,0,0.42))" }}>
    <g transform={`translate(0 ${Math.sin(f / 17) * 5})`}>
      <path d="M70 168 L40 218 L110 178 Z" fill={dark} />
      <rect x={10} y={22} width={340} height={158} rx={64} fill={dark} /><rect x={10} y={10} width={340} height={158} rx={64} fill={color} />
      <rect x={34} y={26} width={180} height={22} rx={11} fill="#fff" opacity={0.22} />
      <path d="M62 150 L36 204 L104 158 Z" fill={color} />
      <text x={180} y={text.length > 6 ? 112 : 118} textAnchor="middle" fontSize={text.length > 6 ? 80 : 100} fontWeight={800} fill="#fff" fontFamily={heading}>{text}</text>
    </g>
  </svg>
);

/* ---------- money ---------- */
export const CoinIcon: React.FC<{ size?: number }> = ({ size = 300 }) => (
  <svg width={size} height={size} viewBox="0 0 240 240" style={{ overflow: "visible", filter: "drop-shadow(0 20px 18px rgba(0,0,0,0.4))" }}>
    <circle cx={120} cy={126} r={112} fill="#b9830a" /><circle cx={120} cy={120} r={112} fill="#ffc933" />
    <circle cx={120} cy={120} r={92} fill="none" stroke="#ffe28a" strokeWidth={8} /><circle cx={120} cy={120} r={80} fill="#ffd34d" />
    <path d="M40 70 A100 100 0 0 1 150 24" stroke="#fff" strokeOpacity={0.45} strokeWidth={10} fill="none" strokeLinecap="round" />
    <T x={120} y={150} s={92} fill="#a8710a">Kč</T>
  </svg>
);

export const GiftIcon: React.FC<{ size?: number; lift: number }> = ({ size = 520, lift }) => (
  <svg width={size} height={size} viewBox="0 0 300 300" style={{ overflow: "visible", filter: "drop-shadow(0 28px 24px rgba(0,0,0,0.42))" }}>
    <rect x={44} y={134} width={212} height={154} rx={16} fill="#c23a22" /><rect x={44} y={124} width={212} height={154} rx={16} fill="#ff5a3c" />
    <rect x={130} y={124} width={40} height={154} fill="#ffd24d" />
    <g transform={`translate(0 ${-lift}) rotate(${lift * 0.05} 150 100)`}>
      <rect x={30} y={86} width={240} height={50} rx={14} fill="#e0603f" /><rect x={30} y={78} width={240} height={50} rx={14} fill="#ff7a5c" /><rect x={130} y={78} width={40} height={50} fill="#ffd24d" />
      <ellipse cx={112} cy={58} rx={34} ry={22} fill="#ffd24d" transform="rotate(-24 112 58)" /><ellipse cx={188} cy={58} rx={34} ry={22} fill="#ffd24d" transform="rotate(24 188 58)" /><circle cx={150} cy={70} r={14} fill="#e0a800" />
    </g>
  </svg>
);

export const BrowserIcon: React.FC<{ size?: number; grow: number }> = ({ size = 760, grow }) => {
  const cols = ["#ffd24d", "#5ab8ff", "#3ddc97", "#ff6b9d", "#c4b5fd", "#ff8a6b"];
  return (
    <svg width={size} height={size * 0.72} viewBox="0 0 520 374" style={{ overflow: "visible", filter: "drop-shadow(0 30px 26px rgba(0,0,0,0.45))" }}>
      <rect x={6} y={14} width={508} height={352} rx={34} fill="#1b1a55" /><rect x={6} y={6} width={508} height={352} rx={34} fill="#2f2e8c" />
      <path d="M6 40 A34 34 0 0 1 40 6 H480 A34 34 0 0 1 514 40 V62 H6Z" fill="#4a48c9" />
      {["#ff5a3c", "#ffc933", "#17a864"].map((c, i) => <circle key={i} cx={38 + i * 28} cy={34} r={9} fill={c} />)}
      <rect x={150} y={22} width={300} height={24} rx={12} fill="#2f2e8c" opacity={0.7} />
      {cols.map((c, i) => { const g = Math.min(1, Math.max(0, grow * 6.5 - i)); const e = g < 1 ? 1 + Math.sin(g * Math.PI) * 0.18 : 1; const cx = 24 + (i % 3) * 164 + 70, cy = 84 + Math.floor(i / 3) * 132 + 56;
        return <g key={i} transform={`translate(${cx} ${cy}) scale(${g * e})`}><rect x={-72} y={-56} width={144} height={112} rx={22} fill={c} /><rect x={-56} y={-38} width={70} height={10} rx={5} fill="#fff" opacity={0.55} /><rect x={-56} y={-18} width={100} height={8} rx={4} fill="#fff" opacity={0.3} /></g>; })}
    </svg>
  );
};

/* ---------- little hero with backpack (flat 2D) ---------- */
export const HeroIcon: React.FC<{ phase: number; cheer: number; size?: number }> = ({ phase, cheer, size = 240 }) => {
  const sw = Math.sin(phase) * 26 * (1 - cheer);
  const arm = (side: number) => (cheer > 0.5 ? (side > 0 ? -150 : 150) : -sw * side * 1.1);
  return (
    <svg width={size * 0.6} height={size} viewBox="0 0 120 200" style={{ overflow: "visible", filter: "drop-shadow(0 16px 14px rgba(0,0,0,0.45))" }}>
      <rect x={16} y={62} width={34} height={64} rx={14} fill="#2461c4" />
      <g transform={`rotate(${sw} 50 128)`}><rect x={42} y={124} width={18} height={62} rx={9} fill="#2b2a78" /><rect x={38} y={178} width={30} height={14} rx={7} fill="#fff" /></g>
      <g transform={`rotate(${-sw} 70 128)`}><rect x={62} y={124} width={18} height={62} rx={9} fill="#3a3aa8" /><rect x={58} y={178} width={30} height={14} rx={7} fill="#fff" /></g>
      <rect x={34} y={64} width={54} height={70} rx={22} fill="#ff7a5c" /><rect x={34} y={64} width={54} height={22} rx={11} fill="#ff9c7a" />
      <g transform={`rotate(${arm(1)} 82 78)`}><rect x={78} y={72} width={14} height={50} rx={7} fill="#ff7a5c" /><circle cx={85} cy={124} r={8} fill="#ffd0a6" /></g>
      <g transform={`rotate(${arm(-1)} 40 78)`}><rect x={30} y={72} width={14} height={50} rx={7} fill="#ff6a48" /><circle cx={37} cy={124} r={8} fill="#ffd0a6" /></g>
      <circle cx={62} cy={40} r={27} fill="#ffd0a6" />
      <path d="M34 38 Q36 8 64 10 Q92 12 90 40 Q76 24 60 28 Q44 26 34 38Z" fill="#3b2a24" />
      <circle cx={72} cy={44} r={3.6} fill="#2b1d1d" /><circle cx={54} cy={44} r={3.6} fill="#2b1d1d" />
      <path d={cheer > 0.5 ? "M54 54 Q63 64 72 54" : "M56 55 Q63 59 70 55"} stroke="#b0523b" strokeWidth={3.5} fill="none" strokeLinecap="round" />
    </svg>
  );
};
