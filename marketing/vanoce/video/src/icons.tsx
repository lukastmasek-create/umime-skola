import React from "react";
import { C, FONT } from "./theme";

const INK = "#080b2a";
const sw = { stroke: INK, strokeWidth: 6, strokeLinejoin: "round" } as const;

export const Star: React.FC<{ size: number; color?: string }> = ({ size, color = C.yellow }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path d="M50 6l13 29 31 3-23 21 7 31-28-16-28 16 7-31L6 38l31-3Z" fill={color} {...sw} />
  </svg>
);

export const Tree: React.FC<{ size: number; lights?: number }> = ({ size, lights = 1 }) => (
  <svg width={size} height={size * 1.2} viewBox="0 0 100 120">
    <rect x="43" y="98" width="14" height="16" rx="3" fill="#a8693a" {...sw} />
    <path d="M50 36 78 70H22Z" fill="#2fb36d" {...sw} />
    <path d="M50 14 84 56H16Z" fill="#37c479" {...sw} />
    <path d="M50 52 92 100H8Z" fill="#2fb36d" {...sw} />
    <path d="M50 -2l5 11 12 1-9 8 3 12-11-7-11 7 3-12-9-8 12-1Z" fill={C.yellow} {...sw} strokeWidth={4} transform="translate(0 4)" />
    {[[40, 40, C.coral], [60, 60, C.yellow], [34, 78, C.blue], [66, 84, C.coral], [48, 72, C.cream]].map(([x, y, c], i) => (
      <circle key={i} cx={x as number} cy={y as number} r="5" fill={c as string} opacity={0.55 + 0.45 * lights} stroke={INK} strokeWidth="3" />
    ))}
  </svg>
);

export const Stall: React.FC<{ size: number; lit?: number }> = ({ size, lit = 1 }) => {
  const stripes = Array.from({ length: 8 });
  return (
    <svg width={size} height={size * 0.86} viewBox="0 0 240 206">
      <rect x="30" y="64" width="10" height="126" fill="#a8693a" {...sw} strokeWidth={4} />
      <rect x="200" y="64" width="10" height="126" fill="#a8693a" {...sw} strokeWidth={4} />
      <rect x="30" y="138" width="180" height="56" rx="6" fill="#c4854c" {...sw} strokeWidth={5} />
      <rect x="44" y="104" width="30" height="34" rx="6" fill={C.coral} {...sw} strokeWidth={4} />
      <rect x="44" y="118" width="30" height="7" fill={C.yellow} />
      <path d="M100 138v-28h28v28Z" fill={C.cream} {...sw} strokeWidth={4} />
      <path d="M128 118h12a8 8 0 0 1 0 18h-12" fill="none" stroke={INK} strokeWidth="4" />
      <path d="M150 138l10-26 10 26Z" fill="#2fb36d" {...sw} strokeWidth={4} />
      <path d="M176 138l8-20 8 20Z" fill="#37c479" {...sw} strokeWidth={4} />
      {stripes.map((_, i) => (
        <path key={i} d={`M${12 + i * 27.2} 64 L${34 + i * 21.5} 20 L${55.5 + i * 21.5} 20 L${39.2 + i * 27.2} 64Z`} fill={i % 2 ? C.cream : C.coral} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      ))}
      <path d="M12 64h216" stroke={INK} strokeWidth="5" />
      {Array.from({ length: 8 }).map((_, i) => (
        <circle key={i} cx={25.6 + i * 27.2} cy="64" r="13.6" fill={i % 2 ? C.cream : C.coral} stroke={INK} strokeWidth="3.5" />
      ))}
      <path d="M32 24c20-22 156-22 176 0Z" fill={C.snow} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      {[70, 120, 170].map((x, i) => (
        <g key={x}>
          <line x1={x} y1="82" x2={x} y2="94" stroke={INK} strokeWidth="3" />
          <circle cx={x} cy="104" r="22" fill={C.yellow} opacity={0.28 * lit} />
          <ellipse cx={x} cy="102" rx="9" ry="11" fill={C.yellow} opacity={0.4 + 0.6 * lit} stroke={INK} strokeWidth="3" />
        </g>
      ))}
    </svg>
  );
};

export const Gnome: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size * 1.15} viewBox="0 0 100 115">
    <rect x="22" y="84" width="56" height="26" rx="12" fill={C.blue} {...sw} />
    <path d="M24 56c0 40 14 48 26 48s26-8 26-48Z" fill={C.cream} {...sw} />
    <path d="M18 58h64" stroke={INK} strokeWidth="6" strokeLinecap="round" />
    <path d="M24 56 50 2l26 54Z" fill={C.coral} {...sw} />
    <path d="M20 58h60" stroke={C.cream} strokeWidth="9" strokeLinecap="round" />
    <circle cx="50" cy="3" r="7" fill={C.cream} stroke={INK} strokeWidth="4" />
    <circle cx="50" cy="66" r="9" fill="#ff9a8a" stroke={INK} strokeWidth="4" />
    <circle cx="38" cy="62" r="3" fill={INK} />
    <circle cx="62" cy="62" r="3" fill={INK} />
  </svg>
);

export const Village: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size * 0.7} viewBox="0 0 200 140">
    <rect x="6" y="116" width="188" height="18" rx="9" fill={C.snow} {...sw} strokeWidth={4} />
    <rect x="18" y="64" width="64" height="54" fill="#c4854c" {...sw} strokeWidth={4} />
    <path d="M10 68 50 26l40 42Z" fill={C.coral} {...sw} strokeWidth={4} />
    <path d="M10 68 50 26l40 42c-14-8-66-8-80 0Z" fill={C.snow} opacity="0.9" />
    <rect x="30" y="80" width="16" height="16" rx="3" fill={C.yellow} stroke={INK} strokeWidth="3" />
    <rect x="54" y="92" width="14" height="26" rx="3" fill="#6b3d1a" stroke={INK} strokeWidth="3" />
    <rect x="104" y="78" width="56" height="42" fill={C.cream} {...sw} strokeWidth={4} />
    <path d="M98 82 132 48l34 34Z" fill={C.blue} {...sw} strokeWidth={4} />
    <path d="M98 82 132 48l34 34c-12-6-56-6-68 0Z" fill={C.snow} opacity="0.9" />
    <rect x="114" y="92" width="14" height="14" rx="3" fill={C.yellow} stroke={INK} strokeWidth="3" />
    <rect x="138" y="96" width="12" height="24" rx="3" fill="#6b3d1a" stroke={INK} strokeWidth="3" />
    <path d="M176 118V86l12 32Z M170 118l14-40 14 40Z" fill="#2fb36d" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
  </svg>
);

export const AvatarIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <circle cx="50" cy="58" r="30" fill="#ffd7b0" {...sw} />
    <circle cx="40" cy="58" r="3.6" fill={INK} />
    <circle cx="60" cy="58" r="3.6" fill={INK} />
    <path d="M40 70q10 8 20 0" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
    <path d="M18 46C22 18 46 6 80 14 74 34 70 40 82 46Z" fill={C.coral} {...sw} />
    <rect x="16" y="40" width="68" height="14" rx="7" fill={C.cream} {...sw} strokeWidth={5} />
    <circle cx="82" cy="14" r="8" fill={C.cream} stroke={INK} strokeWidth="4" />
  </svg>
);

export const FrameIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <rect x="14" y="14" width="72" height="72" rx="14" fill={C.panel} />
    <rect x="14" y="14" width="72" height="72" rx="14" fill="none" stroke={C.coral} strokeWidth="14" />
    <rect x="14" y="14" width="72" height="72" rx="14" fill="none" stroke={C.cream} strokeWidth="14" strokeDasharray="14 14" />
    <rect x="7" y="7" width="86" height="86" rx="20" fill="none" stroke={INK} strokeWidth="4" />
    <rect x="21" y="21" width="58" height="58" rx="8" fill="none" stroke={INK} strokeWidth="4" />
    <path d="M50 34l5 11 12 1-9 8 3 12-11-7-11 7 3-12-9-8 12-1Z" fill={C.yellow} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
  </svg>
);

export const MedalIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path d="M30 8h18l8 34H38Z" fill={C.blue} {...sw} strokeWidth={5} />
    <path d="M70 8H52l-8 34h18Z" fill={C.coral} {...sw} strokeWidth={5} />
    <circle cx="50" cy="64" r="28" fill={C.yellow} {...sw} />
    <circle cx="50" cy="64" r="19" fill="none" stroke="#c99410" strokeWidth="4" />
    <path d="M50 50l4 9 10 1-7.5 6.5 2.5 10-9-5.5-9 5.5 2.5-10L36 60l10-1Z" fill={C.cream} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
  </svg>
);

export const BannerIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <defs>
      <linearGradient id="bn" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#0c1432" />
        <stop offset="0.6" stopColor="#2a3a8a" />
        <stop offset="0.6" stopColor="#f4f8ff" />
        <stop offset="1" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect x="8" y="22" width="84" height="58" rx="10" fill="url(#bn)" {...sw} />
    <circle cx="72" cy="40" r="8" fill={C.cream} />
    <path d="M8 76 32 52l16 18 14-12 30 22Z" fill="#dfeaff" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
    <circle cx="28" cy="36" r="2" fill="#fff" />
    <circle cx="46" cy="32" r="2" fill="#fff" />
  </svg>
);

export const CityIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <rect x="10" y="44" width="30" height="46" fill={C.cream} {...sw} strokeWidth={5} />
    <rect x="42" y="22" width="26" height="68" fill={C.blue} {...sw} strokeWidth={5} />
    <rect x="70" y="52" width="22" height="38" fill={C.cream} {...sw} strokeWidth={5} />
    {[[18, 54], [18, 70], [48, 32], [48, 48], [48, 64], [76, 62]].map(([x, y], i) => (
      <rect key={i} x={x} y={y} width="8" height="9" rx="2" fill={C.yellow} />
    ))}
    <path d="M6 90h88" stroke={INK} strokeWidth="6" strokeLinecap="round" />
  </svg>
);

export const PawIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <ellipse cx="50" cy="66" rx="24" ry="20" fill={C.cream} {...sw} strokeWidth={5} />
    {[[22, 40], [40, 24], [60, 24], [78, 40]].map(([x, y], i) => (
      <ellipse key={i} cx={x} cy={y} rx="9" ry="12" fill={C.cream} stroke={INK} strokeWidth="5" transform={`rotate(${(i - 1.5) * 22} ${x} ${y})`} />
    ))}
  </svg>
);

export const BaseIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path d="M14 90V40h14v10h12V40h20v10h12V40h14v50Z" fill={C.cream} {...sw} strokeWidth={5} />
    <path d="M40 90V66a10 10 0 0 1 20 0v24Z" fill="#6b3d1a" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
    <path d="M50 40V14" stroke={INK} strokeWidth="5" strokeLinecap="round" />
    <path d="M50 14h26l-8 8 8 8H50Z" fill={C.coral} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
  </svg>
);

export const Clock: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <circle cx="50" cy="50" r="40" fill={C.cream} {...sw} />
    <path d="M50 26v26l18 10" fill="none" stroke={INK} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const GiftBody: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size * 0.62} viewBox="0 140 300 150">
    <rect x="40" y="150" width="220" height="130" rx="16" fill={C.coral} {...sw} strokeWidth={8} />
    <rect x="135" y="150" width="30" height="130" fill={C.yellow} stroke={INK} strokeWidth="6" />
  </svg>
);

export const GiftLid: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size * 0.6} viewBox="0 20 300 180">
    <path d="M110 92C70 40 50 70 80 92Z" fill={C.yellow} {...sw} strokeWidth={7} />
    <path d="M190 92c40-52 60-22 30 0Z" fill={C.yellow} {...sw} strokeWidth={7} />
    <rect x="28" y="92" width="244" height="56" rx="16" fill="#e0442a" {...sw} strokeWidth={8} />
    <rect x="135" y="92" width="30" height="56" fill={C.yellow} stroke={INK} strokeWidth="6" />
    <circle cx="150" cy="88" r="17" fill={C.yellow} {...sw} strokeWidth={7} />
  </svg>
);

const SHADE: Record<string, string> = { [C.coral]: "#b3321a", [C.blue]: "#2f6fc4", [C.mint]: "#1fa56b", [C.violet]: "#4a34c4", [C.yellow]: "#c99410" };

export const Door: React.FC<{ size: number; num: number; color: string; open?: number; gold?: boolean; children?: React.ReactNode }> = ({ size, num, color, open = 0, gold, children }) => {
  const base = gold ? C.yellow : color;
  return (
    <div style={{ width: size, height: size, position: "relative", perspective: size * 4 }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: size * 0.14, background: "radial-gradient(circle at 50% 55%, #ffe9b0, #f3a93c)", boxShadow: `inset 0 ${size * 0.05}px ${size * 0.1}px rgba(0,0,0,.35)`, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>{children}</div>
      <div style={{ position: "absolute", inset: 0, borderRadius: size * 0.14, background: base, boxShadow: `0 ${size * 0.07}px 0 ${SHADE[base] ?? "#8a5a10"}`, transformOrigin: "left center", transform: `rotateY(${-open * 115}deg)`, backfaceVisibility: "hidden", display: "flex", alignItems: "center", justifyContent: "center", border: `${Math.max(3, size * 0.03)}px solid rgba(8,11,42,.35)`, boxSizing: "border-box" }}>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: size * 0.46, color: INK, lineHeight: 1 }}>{num}</div>
        <div style={{ position: "absolute", right: size * 0.1, top: "50%", width: size * 0.09, height: size * 0.09, borderRadius: "50%", background: INK, opacity: 0.55 }} />
      </div>
    </div>
  );
};
