import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, Easing, staticFile } from "remotion";
import { C, heading, useCurrentFrame } from "./theme";
import { Flash, Mask, Pop, Tag, Small, smooth, clamp } from "./fx";
import { DepthBg } from "./depth";
import { Cinema, Shock, Streak } from "./cine";
import { CoinIcon, GiftIcon, BrowserIcon } from "./icons";
import { M4 } from "./timing4";

export const V4_TOTAL = 600;
const W = 1080;
const E = { ...clamp, easing: Easing.inOut(Easing.cubic) };

/** one item in the 2D world with depth-aware scale/blur */
const At: React.FC<{ x: number; y: number; s?: number; blur?: number; op?: number; rot?: number; z?: number; children: React.ReactNode }> = ({ x, y, s = 1, blur = 0, op = 1, rot = 0, z = 10, children }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${s}) rotate(${rot}deg)`, filter: blur ? `blur(${blur}px)` : undefined, opacity: op, zIndex: z, whiteSpace: "nowrap" }}>{children}</div>
);

/** coins orbiting on an ellipse: back ones smaller+blurred+dim, front ones bigger+sharp */
const Orbit: React.FC<{ cx: number; cy: number; rx: number; ry: number; n: number; f: number; size: number; alpha: number }> = ({ cx, cy, rx, ry, n, f, size, alpha }) => (
  <>
    {Array.from({ length: n }).map((_, i) => {
      const a = (i / n) * Math.PI * 2 + f / 26, z = Math.sin(a);
      const s = 0.62 + 0.38 * (z + 1) / 2, flip = Math.max(0.15, Math.abs(Math.cos(f / 9 + i)));
      return <At key={i} x={cx + Math.cos(a) * rx} y={cy + z * ry} s={s} blur={(1 - (z + 1) / 2) * 5} op={alpha * (0.55 + 0.45 * (z + 1) / 2)} z={z > 0 ? 30 : 5}><div style={{ transform: `scaleX(${flip})` }}><CoinIcon size={size} /></div></At>;
    })}
  </>
);

const PriceInner: React.FC = () => {
  const f = useCurrentFrame();
  const camX = interpolate(f, [0, M4.vetsina - 8, M4.vetsina + 18, M4.kdo - 14, M4.kdo + 10, M4.mnohem - 14, M4.mnohem + 10, M4.kazdou - 14, M4.kazdou + 12, V4_TOTAL], [0, 0, 1, 1, 2, 2, 3, 3, 4, 4], E);
  const wx = -camX * W;
  const punch = 1 + 0.035 * Math.sin(camX * Math.PI);
  const sx = (n: number) => n * W + 540;

  const lift = interpolate(f, [M4.vetsina + 16, M4.vetsina + 52], [0, 105], { ...clamp, easing: smooth });
  const bars = interpolate(f, [M4.mnohem - 8, M4.mnohem + 34], [0, 1], { ...clamp, easing: smooth });
  const grow = interpolate(f, [M4.kazdou + 6, M4.kazdou + 70], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const proIn = interpolate(f, [M4.kdo - 4, M4.kdo + 22], [0, 1], { ...clamp, easing: smooth });
  const coinS = interpolate(f, [0, 20], [0, 1], { ...clamp, easing: smooth });
  const flip = Math.max(0.08, Math.abs(Math.cos(f / 8)));

  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 38%, #2f2a8f 0%, ${C.bg} 72%)` }}>
      <Audio src={staticFile("voiceover-price.mp3")} />
      <DepthBg shift={wx} />
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, transparent 45%, rgba(5,4,25,0.55) 100%)" }} />

      <AbsoluteFill style={{ transform: `translateX(${wx}px) scale(${punch})` }}>
        {/* 0: coin */}
        <At x={sx(0)} y={960} s={coinS * 1.5}><div style={{ transform: `scaleX(${flip})` }}><CoinIcon size={380} /></div></At>
        <Orbit cx={sx(0)} cy={960} rx={430} ry={120} n={6} f={f} size={120} alpha={coinS} />

        {/* 1: gift */}
        <At x={sx(1)} y={900} s={0.98}><GiftIcon size={560} lift={lift} /></At>
        {lift > 2 && Array.from({ length: 26 }).map((_, i) => {
          const t = Math.max(0, f - (M4.vetsina + 22 + (i % 5))) / 36, ang = (i / 26) * Math.PI * 2, r = 70 + (i % 5) * 70;
          if (t <= 0 || t > 1.4) return null;
          return <At key={i} x={sx(1) + Math.cos(ang) * r * t * 1.7} y={780 + Math.sin(ang) * r * t * 1.2 - Math.sin(t * Math.PI) * 120 + t * t * 180} s={0.7 + (i % 3) * 0.3} rot={t * 360} op={Math.max(0, 1.3 - t)}><div style={{ width: 20, height: i % 2 ? 20 : 34, borderRadius: i % 2 ? 10 : 4, background: [C.yellow, C.blue, C.coral, C.green, C.violet][i % 5] }} /></At>;
        })}

        {/* 2: PRO */}
        <At x={sx(2)} y={1000} s={proIn * 1.1} rot={Math.sin(f / 24) * 4}>
          <div style={{ width: 420, height: 420, borderRadius: 110, background: "linear-gradient(145deg,#8b6bff,#4a35d6)", boxShadow: "0 26px 0 #2b1d94, 0 40px 60px rgba(0,0,0,0.45), inset 0 8px 0 rgba(255,255,255,0.28)", display: "grid", placeItems: "center", fontFamily: heading, fontWeight: 800, fontSize: 190, color: "#fff", letterSpacing: 4, textShadow: "0 10px 0 rgba(0,0,0,0.2)" }}>PRO</div>
        </At>
        <Orbit cx={sx(2)} cy={1000} rx={440} ry={130} n={7} f={f} size={130} alpha={proIn} />

        {/* 3: bars */}
        <div style={{ position: "absolute", left: sx(3) - 560, top: 1420, width: 1120, height: 12, borderRadius: 6, background: "rgba(255,255,255,0.25)" }} />
        <div style={{ position: "absolute", left: sx(3) - 330, top: 1420 - 700 * bars, width: 250, height: 700 * bars + 6, borderRadius: "40px 40px 0 0", background: "linear-gradient(#a9a8d6,#6b6aa0)", boxShadow: "0 24px 50px rgba(0,0,0,0.4)" }} />
        <div style={{ position: "absolute", left: sx(3) + 80, top: 1420 - 190 * bars, width: 250, height: 190 * bars + 6, borderRadius: "40px 40px 0 0", background: "linear-gradient(#5cf0b0,#17a864)", boxShadow: "0 24px 50px rgba(0,0,0,0.4)" }} />
        <At x={sx(3) + 205} y={1420 - 190 * bars - 80} s={0.55 * bars}><CoinIcon size={300} /></At>
        <At x={sx(3) - 205} y={1530} op={bars}><Tag text="Jiné weby" color="#b3b2d6" size={44} /></At>
        <At x={sx(3) + 205} y={1530} op={bars}><Tag text="Učíme se hrou" color={C.green} size={44} /></At>

        {/* 4: growth line behind the site */}
        <svg style={{ position: "absolute", left: sx(4) - 540, top: 0, overflow: "visible" }} width={W} height={1920}>
          {(() => { const d = "M 110 1560 L 330 1430 L 470 1480 L 660 1250 L 800 1300 L 960 760"; const k = interpolate(f, [M4.kazdou + 40, M4.kazdou + 96], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
            return (<><path d={d} fill="none" stroke="#3ddc97" strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} style={{ filter: "drop-shadow(0 0 18px #3ddc97)" }} />
              {k > 0.97 && <polygon points="960,700 915,790 1005,790" fill="#3ddc97" style={{ filter: "drop-shadow(0 0 18px #3ddc97)" }} />}</>); })()}
        </svg>

        {/* 4: site + flying coins */}
        <At x={sx(4)} y={1040} s={0.78 + 0.3 * grow}><BrowserIcon size={760} grow={grow} /></At>
        {Array.from({ length: 12 }).map((_, i) => {
          const t0 = M4.kazdou + 2 + i * 5, q = interpolate(f, [t0, t0 + 38], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
          if (q <= 0 || q >= 1) return null;
          const side = i % 2 ? 1 : -1, sx0 = sx(4) + side * (420 + (i % 3) * 90), sy0 = 520 + (i % 4) * 70;
          return <At key={i} x={sx0 + (sx(4) - sx0) * q} y={sy0 + (1040 - sy0) * q - Math.sin(q * Math.PI) * 150} s={0.62 * (1 - q * 0.65)} op={1 - q * q * 0.7} rot={q * 220 * side} z={40}><CoinIcon size={260} /></At>;
        })}
      </AbsoluteFill>

      <Shock at={5} y={900} color="#ffd24d" />
      <Streak at={5} y={900} color="#ffd24d" />
      <Shock at={M4.vetsina + 14} y={900} color="#7dffc4" max={1400} />
      <Streak at={M4.kazdou + 70} y={1040} color="#ffe9b0" />
      <Shock at={M4.kazdou + 70} y={1040} color="#ffe9b0" max={1700} />
      <Streak at={M4.objev - 2} y={900} color="#8fd0ff" />
      {/* hook */}
      <Sequence from={0} durationInFrames={M4.vetsina + 6}><Pop dur={M4.vetsina + 6} outF={10} inF={10}>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 240, flexDirection: "column", gap: 8 }}>
          <Mask text="A kolik" size={160} color={C.white} delay={1} stagger={3} />
          <Mask text="to stojí?" size={190} color={C.yellow} delay={6} stagger={3} />
        </AbsoluteFill>
      </Pop></Sequence>

      {/* free */}
      <Sequence from={M4.vetsina - 3} durationInFrames={M4.kdo - M4.vetsina + 2}><Pop dur={M4.kdo - M4.vetsina + 2} inF={12} outF={10}>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 200, flexDirection: "column" }}>
          <Mask text="Většina webu je" size={92} color={C.white} delay={1} stagger={3} />
          <Mask text="ZDARMA" size={250} color={C.green} delay={8} />
        </AbsoluteFill>
      </Pop></Sequence>
      <Flash at={M4.vetsina + 12} color="#7dffc4" />
      {([["Kurzy", M4.kurzy, C.yellow], ["Kvízy", M4.kvizy, C.blue], ["Hry", M4.hry, C.coral], ["Nástroje pro učitele", M4.nastroje, C.violet], ["Bez reklam", M4.reklam, C.green]] as [string, number, string][]).map(([t, at, col], i) => {
        const dur = M4.kdo - at + 2;
        return (
          <Sequence key={t} from={at - 2} durationInFrames={dur}><Pop dur={dur} inF={10} outF={10} style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 140 + (4 - i) * 112 }}>
            <Tag text={t} color={col} size={56} />
          </Pop></Sequence>
        );
      })}

      {/* PRO price */}
      <Sequence from={M4.kdo - 4} durationInFrames={M4.mnohem - M4.kdo + 2}><Pop dur={M4.mnohem - M4.kdo + 2} inF={12} outF={10}>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 190, flexDirection: "column" }}>
          <Mask text="Kdo chce víc:" size={84} color={C.white} delay={1} stagger={3} />
          <Mask text="UčímePRO" size={150} color={C.violet} delay={M4.pro - M4.kdo - 4} stagger={3} />
          <div style={{ marginTop: 10, opacity: interpolate(f, [M4.c200 - 4, M4.c200 + 6], [0, 1], clamp) }}>
            <div style={{ fontFamily: heading, fontWeight: 800, fontSize: 190, color: C.yellow, lineHeight: 1, textAlign: "center", textShadow: `0 0 40px ${C.yellow}88, 0 8px 0 rgba(0,0,0,0.25)` }}>
              {Math.round(interpolate(f, [M4.c200 - 2, M4.c200 + 30], [0, 200], { ...clamp, easing: Easing.out(Easing.cubic) }))} Kč
            </div>
            <Small color={C.white} size={52}>měsíčně</Small>
          </div>
        </AbsoluteFill>
      </Pop></Sequence>
      <Sequence from={M4.d30 - 3} durationInFrames={M4.mnohem - M4.d30 + 1}><Pop dur={M4.mnohem - M4.d30 + 1} inF={10} outF={8} style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 250 }}>
        <Tag text="30 dní zdarma" color={C.green} size={68} />
      </Pop></Sequence>

      {/* compare */}
      <Sequence from={M4.mnohem - 3} durationInFrames={M4.kazdou - M4.mnohem + 1}><Pop dur={M4.kazdou - M4.mnohem + 1} inF={10} outF={8}>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 200, flexDirection: "column" }}>
          <Mask text="Mnohem" size={120} color={C.white} delay={0} stagger={3} />
          <Mask text="levněji než jinde" size={96} color={C.green} delay={4} stagger={3} />
        </AbsoluteFill>
      </Pop></Sequence>

      {/* reinvest */}
      <Sequence from={M4.kazdou - 3} durationInFrames={M4.ucime - M4.kazdou - 2}><Pop dur={M4.ucime - M4.kazdou - 2} inF={10} outF={10}>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 200, flexDirection: "column" }}>
          <Mask text="Každou korunu" size={106} color={C.yellow} delay={0} stagger={3} />
          <Mask text="vrátíme do webu" size={106} color={C.white} delay={4} stagger={3} />
        </AbsoluteFill>
      </Pop></Sequence>
      <Flash at={M4.kazdou + 70} color="#ffd24d" />

      {/* outro */}
      <Sequence from={M4.ucime - 8} durationInFrames={V4_TOTAL - M4.ucime + 8}>
        <Pop dur={V4_TOTAL - M4.ucime + 8} inF={14} outF={1}>
          <AbsoluteFill style={{ background: "rgba(13,11,46,0.72)" }} />
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 54 }}>
            <Img src={staticFile("logo-tmave.svg")} style={{ width: 880, filter: "drop-shadow(0 10px 40px rgba(90,184,255,0.5))" }} />
            <div style={{ textAlign: "center" }}>
              <Mask text="Objev svět," size={124} color={C.yellow} delay={M4.objev - M4.ucime + 6} stagger={4} />
              <div style={{ height: 10 }} />
              <Mask text="kde učení baví" size={124} color={C.green} delay={M4.objev - M4.ucime + 16} stagger={4} />
            </div>
            <Mask text="ucimesehrou.org" size={72} color={C.white} delay={M4.objev - M4.ucime + 40} glow={false} />
          </AbsoluteFill>
        </Pop>
      </Sequence>
    </AbsoluteFill>
  );
};

export const Price: React.FC = () => (
  <Cinema total={V4_TOTAL} impacts={[5, M4.vetsina + 14, M4.kazdou + 70, M4.objev - 2]}><PriceInner /></Cinema>
);
