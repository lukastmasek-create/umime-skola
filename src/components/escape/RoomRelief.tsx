import { memo, type CSSProperties } from "react";
import type { Room } from "@/lib/escape/types";
import "./room-relief.css";

// Local workshop coordinates: the relief rests on the ledge at y=56.
// A short extrusion keeps the original artwork's stepped voxel silhouettes.
function Block({ x, y, w, h, color, depth = 3 }: {
  x: number; y: number; w: number; h: number; color: string; depth?: number;
}) {
  return (
    <g transform={`translate(${x} ${y})`} fill={color}>
      <path d={`M0 0l${depth} -${depth}h${w}v${h}l-${depth} ${depth}H0Z`} />
      <path d={`M0 0l${depth} -${depth}h${w}l-${depth} ${depth}Z`} fill="#fff" opacity=".38" />
      <path d={`M${w} 0l${depth} -${depth}v${h}l-${depth} ${depth}Z`} fill="#110d25" opacity=".4" />
    </g>
  );
}

type ModelProps = { progress: number; inner: boolean };
const light = "var(--relief-light)";
const brass = "var(--relief-metal)";
const ink = "var(--relief-dark)";

// Telescoping pistons share a return pipe. The inner lab adds a second bank.
function Lab({ progress, inner }: ModelProps) {
  return <>
    <path d="M7 56V24h8V12h98v12h8v32" fill="none" stroke={ink} strokeWidth="7" />
    <path d="M7 52V24h8V12h98v12h8v28" fill="none" stroke={brass} strokeWidth="3" />
    {(inner ? [20, 44, 68, 92] : [24, 55, 86]).map((x, i) => {
      const level = Math.round(progress * (19 + (i % 2) * 8));
      return <g key={x}>
        <Block x={x} y={16} w={17} h={39} color={ink} />
        <path d={`M${x + 2} 20h13v30h-13Z`} fill="#466a81" />
        <rect x={x + 2} y={46 - level} width={13} height={4 + level} fill={i % 2 ? "#68dedf" : light} />
        <path d={`M${x + 4} 21v26`} stroke="#fff" strokeWidth="2" opacity=".6" />
        <Block x={x - 2} y={10} w={21} h={7} color={brass} />
        <Block x={x - 2} y={51} w={21} h={5} color={brass} />
        <g className="escape-relief__lift" style={{ transform: `translateY(${-level}px)` }}>
          <rect x={x} y={43} width={17} height={3} fill="#eafffb" />
        </g>
      </g>;
    })}
  </>;
}

// Hinged enamel scarab with a sun disk.
function Museum({ progress, inner }: ModelProps) {
  return <>
    <Block x={56} y={18} w={16} h={38} color={brass} />
    <path d="M54 9h5V5h11v4h5v11h-5v4H59v-4h-5Z" fill="#ffc360" />
    <path d="M58 10h10v4H58Z" fill="#fff2a1" />
    {[false, true].map((mirror) => <g key={String(mirror)} transform={mirror ? "translate(128 0) scale(-1 1)" : ""}>
      <g className="escape-relief__hinge" style={{ transformOrigin: "57px 31px", transform: `rotate(${-17 + progress * 28}deg)` }}>
        <path d="M58 31 11 15v16h8v6h8v6h11v5h19Z" fill={ink} />
        <path d="M57 27 9 10v16h8v6h8v6h11v6h19Z" fill={brass} />
        <path d="M14 16l39 14v4L14 22Zm9 11 29 10v3L23 31Z" fill={inner ? "#8f3151" : "#1d919b"} />
        <path d="M16 19l30 11" stroke={light} strokeWidth="2" />
      </g>
    </g>)}
    <Block x={52} y={26} w={23} h={21} color="#16807a" />
    <path d="M63 27v18m-10-12h21M45 52h38v4H45Z" stroke={brass} strokeWidth="3" />
  </>;
}

// A cable carriage moves one step along the pass for each solved location.
function Expedition({ progress, inner }: ModelProps) {
  return <>
    <path d="M3 56V46h8V35h7V25h7V13h13v9h7v10h6v10h12v14Zm62 0V41h11V31h9V19h9V9h11v8h7v14h7v10h7v15Z" fill={ink} />
    <path d="M7 54V45h8V34h7v-9h9v12h-7v9h-5v8Zm65 0V43h8V32h9V21h9v12h-6v10h-6v11Z" fill={brass} />
    <path d="M19 26v-5h7V11h11v9h7v6H34v-4h-5v4Zm67-3v-6h7V7h12v8h7v8h-10v-4h-5v4Z" fill="#fff8d5" />
    <path d="M17 38v-30h3v7h89V5h4v33" stroke={ink} strokeWidth="2.5" fill="none" />
    <path d="M19 14h92" stroke={light} strokeWidth="1.5" />
    <g className="escape-relief__lift" style={{ transform: `translateX(${Math.round(progress * 59)}px)` }}>
      <path d="M32 14v11" stroke={ink} strokeWidth="4" />
      <Block x={21} y={25} w={22} h={18} color={inner ? "#155285" : "#c94737"} />
      <path d="M24 28h7v7h-7Zm9 0h7v7h-7Z" fill="#cefcf4" />
      <path d="M24 40h16" stroke={light} strokeWidth="2" />
    </g>
  </>;
}

function Jungle({ progress, inner }: ModelProps) {
  return <>
    <path d="M20 54V42h17V28h18V15h10v22h22V23h17v18h10v13Z" fill="#214232" />
    <path d="M5 41V29h12v6h14v11H19v-5Zm29-15V13h15V7h13v14H48v5Zm36 5V17h14V7h12v17H83v7Zm22 12V32h13v-6h17v12h-12v5Z" fill="#5aab46" />
    <path d="M8 32h10m20-16h10m27 3h7m27 10h10" stroke="#bce66c" strokeWidth="4" />
    <Block x={10} y={48} w={106} h={9} color={brass} />
    {[21, 43, 65, 87, 109].map((x, i) => {
      const bloom = i < Math.round(progress * 5);
      const y = 33 - (i % 3) * 8;
      return <g key={x}>
        <path d={`M${x} 48V${y}`} stroke="#38632d" strokeWidth="4" />
        <g transform={`translate(${x} ${y})`}>
          <g className="escape-relief__flower" style={{ transform: bloom ? "scale(1)" : "scale(.44)" }}>
            <path d="M-5-10H5v5h5V5H5v5H-5V5h-5V-5h5Z" fill={bloom ? (inner ? "#fb8869" : "#f4af45") : "#aecf67"} />
            <rect x="-4" y="-4" width="8" height="8" fill={bloom ? light : "#346f44"} />
          </g>
        </g>
      </g>;
    })}
  </>;
}

function Pirate({ progress, inner }: ModelProps) {
  return <>
    <path d="M8 37h111v7h-10v6H98v6H29v-5H19v-6H8Z" fill={ink} />
    <path d="M13 38h101v4H13Zm14 9h74v3H27Z" fill={brass} />
    <path d="M20 36h85M41 38V12m35 25V5" stroke={ink} strokeWidth="4" />
    <path d="M77 3h21l-5 5 5 4H77Z" fill="#e25247" />
    {[34, 49, 64, 79, 94].map((x) => <rect key={x} x={x} y={43} width={6} height={4} fill={light} />)}
    <g className="escape-relief__lift" style={{ transform: `translateY(${Math.round(9 * (1 - progress))}px)` }}>
      <path d="M20 28h8v-6h6v-8h5v14Zm24 0V12h6v5h6v5h6v6ZM68 13v15H57Zm10 0h7v5h9v5h9v5H78Z" fill="#fff5c3" />
      <path d="M46 15h4v5h6v4h-10Zm34 0h6v3h7v4H80Z" fill={inner ? "#a93639" : "#3681a9"} />
    </g>
    <path d="M13 55h14v-3h11v3h31v-3h12v3h18v-3h12" stroke="#78e4ee" strokeWidth="3" fill="none" />
  </>;
}

function Kitchen({ progress, inner }: ModelProps) {
  return <>
    <Block x={20} y={49} w={86} h={8} color={ink} />
    <path d="M14 28h19v9H14ZM95 28h18v9H95Z" stroke={ink} strokeWidth="5" fill="none" />
    <Block x={28} y={25} w={70} h={23} color={inner ? "#268c82" : "#ba5a36"} depth={4} />
    <path d="M34 28h7v16h-7Zm11 0h5v16h-5Z" fill="#fff" opacity=".33" />
    <path d="M24 23h79" stroke={ink} strokeWidth="5" />
    <g className="escape-relief__lift" style={{ transform: `translateY(${-Math.round(progress * 10)}px)` }}>
      <Block x={25} y={18} w={76} h={4} color={brass} />
      <Block x={54} y={13} w={18} h={6} color={ink} />
    </g>
    {progress > 0 && <path className="escape-relief__steam" d="M19 23v-6h-5V9h5M110 22v-6h4V8h-4" stroke="#fff5d5" strokeWidth="4" fill="none" />}
    <rect x="28" y="52" width={Math.round(70 * progress)} height="3" fill={light} />
  </>;
}

function Library({ progress, inner }: ModelProps) {
  return <>
    <Block x={12} y={51} w={102} h={6} color={brass} />
    <path d="M12 16l52 10 51-10v31l-51 8-52-8Z" fill={ink} />
    <path d="M16 12l47 10v28l-47-9Zm96 0L65 22v28l47-9Z" fill="#e4bd83" />
    <path d="M16 9l47 9v27l-47-9Zm96 0-47 9v27l47-9Z" fill="#fff2c7" />
    <path d="M24 20l28 6M24 27l28 6M76 25l27-5M76 32l27-5" stroke={brass} strokeWidth="3" />
    <g className="escape-relief__hinge" style={{ transformOrigin: "64px 44px", transform: `rotate(${Math.round(-26 + progress * 52)}deg)` }}>
      <path d="M64 44V12l10-9v28Z" fill="#fffbea" stroke="#d7ae75" strokeWidth="1.5" />
    </g>
    <path d="M85 28h7v23l-4-4-3 4Z" fill={inner ? "#398897" : "#c33849"} />
  </>;
}

function Observatory({ progress, inner }: ModelProps) {
  return <>
    <Block x={44} y={51} w={39} h={5} color={brass} />
    <path d="M64 54V29" stroke={ink} strokeWidth="6" />
    <g className="escape-relief__hinge" style={{ transformOrigin: "64px 27px", transform: `rotate(${-12 + progress * 26}deg)` }}>
      <ellipse cx="64" cy="27" rx="54" ry="13" fill="none" stroke={brass} strokeWidth="3" />
      <ellipse cx="64" cy="27" rx="31" ry="20" fill="none" stroke={light} strokeWidth="2.5" />
      <Block x={17} y={15} w={11} h={11} color="#9d9cfb" />
      <Block x={91} y={22} w={13} h={13} color={inner ? "#60e8ef" : "#f0835e"} />
      <Block x={39} y={37} w={9} h={9} color="#9cf9de" />
    </g>
    <path d="M56 12h16v6h6v17h-6v6H56v-6h-6V18h6Z" fill="#ffb745" />
    <path d="M56 17h15v5h-9v8h-6Z" fill="#fff8aa" />
  </>;
}

function Castle({ progress, inner }: ModelProps) {
  return <>
    <Block x={35} y={21} w={55} h={36} color={ink} />
    <g className="escape-relief__lift" style={{ transform: `translateY(${Math.round(-22 * progress)}px)` }}>
      <path d="M49 29v23m7-23v23m8-23v23m8-23v23m7-23v23M47 36h35m-35 9h35" stroke={brass} strokeWidth="3" />
    </g>
    <Block x={37} y={6} w={52} h={22} color={inner ? "#69478e" : "#9b393e"} />
    <path d="M56 9h5v5h6V9h5v12H56Z" fill={light} />
    {[14, 89].map((x) => <g key={x}>
      <Block x={x} y={16} w={23} h={40} color={brass} />
      <path d={`M${x - 3} 21V10h7v5h5v-5h8v5h5v-5h7v11Z`} fill="#ffdd97" />
      <path d={`M${x + 10} 27v11`} stroke={ink} strokeWidth="5" />
      <path d={`M${x} 45h23v5h-23Z`} fill={ink} opacity=".35" />
    </g>)}
  </>;
}

const workshops = {
  lab:         [Lab,         "#183849", "#60b8cc", "#8dffe1"],
  museum:      [Museum,      "#432932", "#c18a48", "#ffe4a0"],
  expedition:  [Expedition,  "#283b39", "#789680", "#ffdc8a"],
  jungle:      [Jungle,      "#17372e", "#8a6431", "#ebff8e"],
  pirate:      [Pirate,      "#362432", "#c68844", "#ffdf89"],
  kitchen:     [Kitchen,     "#562e40", "#d49767", "#fff4aa"],
  library:     [Library,     "#3b2338", "#a86e4d", "#ffe193"],
  observatory: [Observatory, "#1a1b48", "#c09458", "#92eeff"],
  castle:      [Castle,      "#322735", "#b28c65", "#ffdf82"],
} as const;

// All views use the original 800×450 hotspot coordinates. Only the unused
// wall above the cabinet/chest gets a relief; the native patches stay intact.
export const RoomRelief = memo(function RoomRelief({ room, solved, used, completed, playing }: {
  room: Room;
  solved: readonly string[];
  used: readonly string[];
  completed: boolean;
  playing: boolean;
}) {
  const inner = room.id.endsWith("-2");
  const theme = inner ? room.id.slice(0, -2) : room.id;
  if (!Object.hasOwn(workshops, theme)) return null;
  const [Model, dark, metal, glow] = workshops[theme as keyof typeof workshops];
  const door = room.hotspots.find((h) => h.id === "door");
  const lit = room.hotspots.filter((h) => h.id !== "door" && h.kind !== "examine")
    .map((h) => h.kind === "puzzle" ? solved.includes(h.puzzleId) : used.includes(h.id));
  const count = lit.filter(Boolean).length;
  const progress = count / Math.max(1, lit.length);
  const ready = door?.kind === "puzzle" && !!door.requiresSolved && solved.includes(door.requiresSolved);
  const opened = completed || (door?.kind === "puzzle" && solved.includes(door.puzzleId));
  // In the first ship cabin the porthole occupies the usual shelf. Attach
  // the boat to the wall between the upper ledge and the parrot instead.
  const cabin = theme === "pirate" && !inner;
  const center = inner ? 351 : cabin ? 522 : 371;
  const unit = inner ? 1.48 : theme === "lab" ? .79 : 1.12;
  const top = inner ? 46 : cabin ? 132 : 27;
  const rail = cabin ? 105 : 0;
  const y = top + 60 * unit;
  const color = { "--relief-dark": dark, "--relief-metal": metal, "--relief-light": glow } as CSSProperties;

  return (
    <svg className="escape-relief" aria-hidden="true" focusable="false" viewBox="0 0 800 450"
      style={color} data-workshop={theme} data-inner={inner} data-progress={count}
      data-animated={playing && !completed} data-open={opened}>
      {/* Structural rails and stepped supports are outside the puzzle plane. */}
      <path d="M0 0h800v18H0ZM0 18h18v377H0Zm783 0h17v395h-17Z" fill={dark}/>
      <path d="M0 4h800v6H0ZM4 18h5v376H4Zm783 0h5v394h-5Z" fill={metal}/>
      <path d="M0 12h800M0 391h28m744 0h28" stroke={glow} strokeWidth="2" opacity=".6" />
      <path d="M36 8h731" fill="none" stroke={dark} strokeDasharray="3 39" strokeWidth="5" />
      {[0, 1].map((side) => <g key={side} transform={side ? "translate(800 0) scale(-1 1)" : ""}>
        <path d="M0 0h57v22H40v10H30v10H20v12H0Zm0 358h25v18h6v19H0Z" fill={dark} />
        <path d="M5 5h46v10H35v10H24v11H5Zm-2 359h16v16h6v8H3Z" fill={metal} />
        <path d="M8 9h6v6H8Zm30 0h6v5h-6ZM8 25h6v6H8Z" fill={glow} />
      </g>)}
      {/* The brass rods connect the model physically to a solid rail. */}
      {cabin && <Block x={445} y={114} w={150} h={8} color={dark} />}
      <path d="M70 18h17l-29 40H38Zm21 0h8L75 53h-8Z" opacity=".14" fill={glow} />
      <path d="M0 387h31v13H0Zm773 0h27v13h-27Z" fill={dark} />
      {[-1, 1].map((sign) => <g key={sign} transform={`translate(${center + sign * 61 * unit} ${rail})`}>
        <rect x="-4" y="12" width="8" height={y - rail - 12} fill={dark} />
        <rect x="-3" y="15" width="3" height={y - rail - 15} fill={metal} />
        <Block x={-8} y={7} w={14} h={13} color={metal} />
        {inner && <Block x={-6} y={69} w={10} h={15} color={metal} />}
      </g>)}
      <g transform={`translate(${center - 64 * unit} ${top}) scale(${unit})`}>
        <path d="M-5 60h142v13H-5Z" fill={dark} opacity=".42" />
        <path d="M-1 48h11v6h8v4H-1Zm115 4h6v-5h7v11h-13Z" fill={metal} />
        <Model progress={progress} inner={inner} />
        <Block x={-4} y={57} w={136} h={11} color={dark} />
        <path d="M-3 57h133v3H-3Z" fill={metal} />
        {lit.map((on, i) => <g key={i} data-powered={on} transform={`translate(${64 + (i - (lit.length - 1) / 2) * 21} 0)`}>
          <rect x="-8" y="61" width="16" height="5" fill={on ? glow : metal} opacity={on ? 1 : .45} />
          {on && <path d="M-6 62H6" stroke="#fff" strokeWidth="1.5" />}
        </g>)}
      </g>
      {door && <>
        <g transform={`translate(${door.x - 3} 0)`}>
          <path d="M7 16v57m104-57v57" stroke={dark} strokeWidth="6"/>
          <path d="M6 17v56m104-56v56" stroke={metal} strokeWidth="2.5"/>
          <Block x={-8} y={69} w={140} h={19} color={dark} />
          <path d="M-3 73h129v4H-3ZM1 82h119v3H1Z" fill={metal}/>
          <rect className="escape-relief__charge" x="1" y="73" width={121 * progress} height="4" fill={glow} />
          <Block x={49} y={66} w={26} h={23} color={metal} />
          <path d="M53 71h18v13H53Z" fill={dark} />
          {ready || opened
            ? <path d="M55 76h7v-4h3v3h3v5h-3v3h-3v-4h-7Z" fill={glow} />
            : <path d="M56 77h2v-5h8v5h2v5H56Zm4-3v3h4v-3Z" fill={metal} fillRule="evenodd" />}
          {(ready || opened) && <path className="escape-relief__beam" d="M8 88h107l18 37H-9Z" fill={glow} opacity=".23" />}
        </g>
        {opened && <g className="escape-relief__spill">
          <path d="M648 392h111l41 58H518Z" fill="#ffdd81" opacity=".34" />
          <path d="M716 387h36l27 63H637Z" fill="#fff7c0" opacity=".58" />
        </g>}
      </>}
      <path d="M0 444h800v6H0Z" fill={dark} opacity=".84" />
      <path d="M0 444h92v-5h38v5h82m588 0h-92v-5h-38v5h-82" fill="none" stroke={metal} strokeWidth="3" />
    </svg>
  );
});
