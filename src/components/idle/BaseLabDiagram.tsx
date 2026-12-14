import { BASE_SIZE, footprint, getModule, type Placed } from "@/lib/idle/base";

const mint = "#78f7d8";
const gold = "#ffc66a";
const ice = "#d9effc";

// Original side sections in a 34 × 24 pixel cell. These are schematics, not
// footprints: the adjacent plan draws the actual tile dimensions and rotation.
function Section({ id }: { id?: string }) {
  switch (id) {
    case "solar":
      return <>
        <path fill={ice} d="M15 5h4v17h5v2H10v-2h5zM0 10h34v3H0z"/>
        {[0, 20].map((x) => <g key={x} transform={`translate(${x} 3)`}>
          <path fill="#749cef" d="M0 0h14v16H0z"/><path fill="#3354ae" d="M1 1h12v14H1z"/>
          <path fill="#689bff" d="M4 1h1v14H4zM9 1h1v14H9zM1 5h12v1H1zM1 10h12v1H1z"/>
          <path fill="#bdedff" d="M1 1h7v1H1zM1 2h3v1H1z"/>
        </g>)}
      </>;
    case "reactor": case "fusion":
      return <>
        <path fill="#7692b4" d="M6 4h4V1h14v3h4v5h3v7h-3v4h-3v2h5v2H4v-2h5v-2H6v-4H3V9h3z"/>
        <path fill="#20375a" d="M9 6h4V4h8v2h4v4h2v5h-2v3h-4v2h-8v-2H9v-3H7v-5h2z"/>
        <path fill={id === "fusion" ? "#ca91ff" : mint} d="M11 8h3V6h6v2h3v3h2v3h-2v3h-4v1h-4v-1h-4v-3H9v-3h2z"/>
        <path fill="#f3fbff" d="M14 10h6v5h-6zM10 2h12v1H10z"/>
        <path fill={gold} d="M2 9h3v7H2zM29 9h3v7h-3z"/>
      </>;
    case "greenhouse": case "biolab":
      return <>
        <path fill="#608da7" d="M0 4h34v2H0zM1 19h32v3H1zM4 22h3v2H4zM27 22h3v2h-3z"/>
        <path fill={ice} d="M3 6h28v1H3z"/>
        {[7,17,27].map((x) => <g key={x} transform={`translate(${x} 0)`}>
          <path fill={id === "greenhouse" ? "#73d683" : "#b683eb"} d="M-1 18v-3h-3v-4h3v2h2V9h4v4H2v3H1v2z"/>
          <path fill="#c6ff8c" d="M1 9h3v1H1zM-4 11h2v1h-2z"/>
          <path fill="#ab673e" d="M-3 17h6v3h-6z"/>
        </g>)}
      </>;
    case "water":
      return <>
        <path fill="#6589aa" d="M0 7h34v3H0zM3 19h29v2H3z"/>
        {[2,13,24].map((x) => <g key={x} transform={`translate(${x} 0)`}>
          <path fill={ice} d="M0 4h2V2h4v2h2v17H6v3H2v-3H0z"/>
          <path fill="#347fca" d="M1 6h6v14H1z"/><path fill="#62e2fe" d="M1 9h6v3H1zM2 13h1v5H2z"/>
        </g>)}
      </>;
    case "quarters": case "corridor":
      return <>
        <path fill="#6783a1" d="M7 2h20v22H7z"/><path fill="#142d4d" d="M9 4h16v20H9z"/>
        {id === "quarters" ? [6,15].map((y) => <g key={y} transform={`translate(7 ${y})`}>
          <path fill="#6ad0dd" d="M2 1h16v4H2z"/><path fill={ice} d="M2 5h16v2H2zM2 0h4v3H2z"/>
        </g>) : <path fill={mint} d="M12 7h10v2H12zM9 21h16v1H9zM15 14h4v2h-4z"/>}
      </>;
    case "lab":
      return <>
        <path fill="#799fc5" d="M1 17h32v3H1zM3 20h3v4H3zM28 20h3v4h-3z"/>
        <path fill="#d2ecff" d="M5 5h6v7h2v2h2v3H1v-3h2v-2h2zM18 3h14v10h-6v3h-3v-3h-5z"/>
        <path fill="#546bc8" d="M19 4h12v8H19z"/><path fill={mint} d="M3 14h10v2H3zM6 11h3v3H6zM21 6h6v1h-6zM21 9h9v1h-9z"/>
      </>;
    case "antenna": case "observatory":
      return <>
        <path fill="#708eb3" d="M12 11h8v11h6v2H6v-2h6zM6 8h17v8H6z"/>
        {id === "antenna" ? <path fill={ice} d="M3 3h3v4h3v3h4v3h5v2h6v2H9v-2H6v-3H3zM12 10l9-9 2 2-9 9z"/>
          : <path fill={ice} d="M5 12V8h4V6h6V4h5V2h5V0h5v7h-4v2h-5v2h-6v2z"/>}
        <path fill={gold} d="M21 0h3v3h-3zM12 19h6v1h-6z"/>
      </>;
    case "shipyard": case "dock": case "hangar":
      return <>
        {id === "shipyard" && <path fill={gold} d="M0 20V1h23v2h-6v6h-2V3H4v17z"/>}
        {id === "dock" && <path fill="#78a9cc" d="M1 2h32v3H1zM3 5h3v16H3zM28 5h3v16h-3z"/>}
        <path fill="#7092b9" d="M2 21h30v3H2zM8 17h15v3H8z"/>
        <path fill={ice} d="M6 12h6v-2h10v2h4v2h4v2h3v2H6z"/>
        <path fill="#5975d7" d="M16 12h6v2h3v1h-9zM7 11h3v5H7z"/>
        <path fill={gold} d="M12 15h4v2h5v2H10v-2h2z"/>
      </>;
    default: // Workshops, trade and mining share a cargo conveyor.
      return <>
        <path fill="#708bad" d="M0 19h34v3H0zM1 22h4v2H1zM29 22h4v2h-4z"/>
        {[2,13,24].map((x,i) => <g key={x} transform={`translate(${x} 0)`}>
          <path fill={i === 1 ? mint : gold} d="M0 11h8v8H0z"/><path fill="#a26239" d="M1 13h6v5H1z"/>
        </g>)}
        {id === "mining" ? <path fill={ice} d="M0 3h33v2h-9v2h-4v2h-5V7h-4V5H0z"/> : id === "workshop" ?
          <path fill="#79abd5" d="M2 10V1h18v2h-4v6h-2V3H5v7z"/> : <path fill={gold} d="M13 3h8v8h-8z"/>}
      </>;
  }
}

function Bay({ x, id, color, a }: { x: number; id?: string; color: string; a?: boolean }) {
  return <g transform={`translate(${x} 29)`}>
    <path fill="#405e81" d="M0 5h4V1h7v-3h29v3h7v4h5v31h-6v4H5v-4H0z"/>
    <path fill="#a7bbc6" d="M1 5h4V2h41v3h4v3H1zM4 33h44v3H4z"/>
    <path fill="#0b182e" d="M5 8h42v25H5z"/>
    <path fill={color} d="M11 3h30v2H11zM10 36h27v1H10zM1 13h2v11H1zM49 13h2v11h-2z"/>
    <path fill="#adc4de" d="M5 0v-7h4v7zM43 0v-4h2v4zM6 40h8v4H6zM38 40h8v4h-8z"/>
    <path fill={color} d="M4-9h6v3H4zM18-14h16v12H18z"/>
    <path fill="#081a2e" fillRule="evenodd" d={a ?
      "M23-4v-7h1v-1h4v1h1v7h-2v-2h-2v2zM25-10h2v2h-2z" :
      "M23-12h5v1h1v2h-1v1h1v3h-1v1h-5zM25-10v1h2v-1zM25-7v1h2v-1z"}/>
    {id ? <g key={id} className="sys-lab__seat" transform="translate(9 9)"><Section id={id}/></g>
      : <path stroke="#527096" strokeDasharray="2 2" fill="none" d="M12 12h28v17H12z"/>}
  </g>;
}

export function BaseLabDiagram({ items, start, connected }: {
  items: Placed[]; start: number; connected: boolean[];
}) {
  const scale = 64 / BASE_SIZE;
  const grid = Array.from({ length: BASE_SIZE + 1 }, (_, i) =>
    `M0 ${i * scale}h64M${i * scale} 0v64`).join("");
  return <svg viewBox="0 0 210 88" aria-hidden="true" focusable="false" shapeRendering="crispEdges">
    <path fill="#071729" d="M0 0h210v88H0z"/>
    <path fill="#93b9dd" d="M12 6h1v1h-1zM69 27h1v1h-1zM81 8h1v1h-1zM51 14h1v1h-1zM120 32h1v1h-1zM85 69h1v1h-1zM25 14h1v1h-1zM127 20h1v1h-1z"/>
    <path fill="#abd8ff" d="M99 2h1v5h-1zM97 4h5v1h-5zM9 17h1v5H9zM7 19h5v1H7z"/>
    <path fill="#2a669d" d="M0 77h13v-3h18v-2h21v-1h26v1h18v2h13v3h10v4h10v7H0z"/>
    <path fill="#174372" d="M0 81h13v-3h18v-2h21v-1h26v1h18v2h13v3h10v4h10v3H0z"/>
    <path fill="#508cc1" d="M2 83h19v-2h14v2h-6v2H3zM59 81h24v2H59zM92 79h10v2H92z"/>
    <path fill="#627f9f" d="M0 43h129v11H0zM59 40h9v17h-9z"/>
    <path fill="#bce3f7" d="M0 44h129v2H0zM59 42h9v3h-9z"/>
    <path fill="#284566" d="M0 51h129v2H0zM130 4h1v80h-1z"/>
    <Bay x={8} id={items[start]?.[0]} color={mint} a/>
    <Bay x={68} id={items[start+1]?.[0]} color={gold}/>
    <g transform="translate(138 12)">
      <path d={grid} stroke="#1c3550" strokeWidth=".55"/>
      <path fill="none" stroke="#698eb0" d="M0 5V0h5M59 0h5v5M64 59v5h-5M5 64H0v-5"/>
      {items.map(([id,x,y,rot],i) => {
        const def = getModule(id);
        if (!def) return null;
        const [w,h] = footprint(def,rot);
        const fill = i === start ? mint : i > start ? gold : id === "core" ? "#f8f6ea" : connected[i] ? "#8daacf" : "#48617b";
        return <rect key={`${x}-${y}`} x={x*scale} y={y*scale} width={w*scale-1} height={h*scale-1} fill={fill}/>;
      })}
    </g>
  </svg>;
}
