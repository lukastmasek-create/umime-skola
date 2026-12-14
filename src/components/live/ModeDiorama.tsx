import { needsChest, remaining, sample, type Practice } from "./mode-practice";

// Paint on a 240 × 112 grid. The art is purely decorative: all quantities
// also appear in the accessible text readout beside the controls.
function Landscape() {
  return (
    <>
      <path fill="#fff6c1" d="M183 9h12v2h4v4h3v11h-2v5h-5v2h-12v-2h-4v-4h-3V15h3v-4h4z" />
      <path fill="#ffe5ab" opacity=".8" d="M0 26h12v-3h7v-4h18v2h9v3h15v3H0zM44 30h25v2H44zM150 31h12v-3h15v-4h9v3h16v3h19v3h-71zM207 14h13V9h12v3h8v4h-33z" />
      {[[31,10],[66,18],[86,8],[143,13],[219,40],[154,23],[7,33],[203,7]].map(([x,y]) =>
        <path key={x} transform={`translate(${x} ${y})`} fill="#fff7d1" d="M0 -2h1v2h2v1H1v2H0V1h-2V0h2z" />)}
      <path fill="#554c83" opacity=".76" d="M0 72V39h10v-4h8v7h7v5h8v7h15v-9h9v-6h5v-6h10v5h7v8h8v6h18v-6h26v-6h17v6h18v6h12v-7h9v-5h6v-4h8v6h6v8h7v-6h7v-6h8v-6h11v48z" />
      <path fill="#353865" d="M0 74V51h10v-9h5v10h6v8h20V50h8v-5h3v5h9v7h13v-5h7v-8h4v-6h3v6h4v11h13v6h29v-7h10v-5h10v-7h4v7h8v12h17v-6h16v-7h7v10h16v-8h7v-5h11v35z" />
      <path fill="#ffd687" d="M43 54h2v2h-2zM50 54h2v2h-2zM84 49h3v5h-3zM153 53h4v3h-4zM231 54h3v5h-3zM202 53h2v2h-2z" />
      <path fill="#21294c" d="M0 47h20v7h11v4h12v6h36v-4h10v5h63v-6h31v4h20v-6h22v-6h15v61H0z" />
      <path fill="#435481" d="M0 71h240v41H0z" />
      {[0,1,2,3,4,5].map(i => <path key={i} transform={`translate(${i * 43 - 7} ${78 + i % 2 * 7})`} fill="#88b4cc" d="M0 0h25v1H0zM10 4h23v2H10zM3 16h12v1H3zM18 21h19v1H18z" />)}
    </>
  );
}

function Rock({ x, y, w }: { x: number; y: number; w: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path fill="#171c3a" d={`M0 0h${w}v13h-6v8h-7v9h-${w - 28}v-8H6v-8H0z`} />
      <rect width={w} height="11" fill="#684d6b" />
      <rect width={w} height="5" fill="var(--tone)" />
      <rect width={w} height="2" fill="#fff3c9" />
      {Array.from({ length: Math.floor(w / 13) }, (_, i) =>
        <path key={i} transform={`translate(${i * 13 + 2} 7)`} fill={i % 2 ? "#946383" : "#423762"} d="M0 0h9v4H6v4H0z" />)}
    </g>
  );
}

function Pine({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path fill="#332044" d="M-3 -18h6V0h-6z" />
    <path fill="#13243e" d="M-2 -40h4v5h3v6h3v5H5v3h6v6H8v3h6v6h-28v-6h6v-3h-3v-6h6v-3h-3v-5h3v-6h3z" />
    <path fill="#29706f" d="M-2 -40h3v10h3v3h-9v-6h3zM-5 -24h7v3h4v3H-8v-3h3zM-7 -15h8v4h6v2h-18v-3h4z" />
    <path fill="#7bd3a0" d="M-2 -40h3v4h-3zM-5 -24h5v2h-5zM-8 -15h6v2h-6z" />
  </g>;
}

export function Treasure({ open }: { open: boolean }) {
  return <g>
    <g className="mw-lid" style={{ transform: open ? "translateY(-7px)" : undefined }}>
      <path fill="#331b35" d="M-18 2v-12h4v-4h28v4h4V2z" />
      <path fill="#ffb63e" d="M-16 0v-9h4v-3h24v3h4v9z" />
      <path fill="#a44c34" d="M-11 -7h22v6h-22zM-8 -10H8v2H-8z" />
      <path fill="#fff4a8" d="M-14 -7h2v6h-2zM10 -12h3v3h-3zM-8 -11H8v1H-8z" />
    </g>
    {open && <path className="mw-pop" fill="#ffe263" d="M-15 -6h7v-4h9v2h10v3h5V1h-31zM-4 -21h6v6h-6zM10 -18h5v4h-5z"/>}
    <path fill="#341936" d="M-18 -1h36v16h-36z" />
    <path fill="#f3a437" d="M-16 1h32v11h-32z" />
    <path fill="#9d4933" d="M-12 3h24v8h-24z" />
    <path fill="#ffef93" d="M-4 -2h8v8h-8zM-16 1h12v2h-12zM4 1h12v2H4z" />
    <path fill="#421f36" d="M-1 0h2v4h-2z" />
  </g>;
}

function Clock({ hits }: { hits: number }) {
  return <>
    <Rock x={53} y={84} w={134} />
    <path fill="#27315a" d="M67 84V57h23V28h8v-9h10v-7h8V4h8v8h8v7h10v9h8v29h23v27z" />
    <path fill="#7b73a2" d="M71 83V61h98v22zM94 28h52v53H94z" />
    <path fill="#51456e" d="M96 60h47v23H96zM134 29h10v31h-10zM71 74h98v8H71z" />
    <path fill="#73c9ed" d="M90 24h9v-6h10v-6h9V6h4v6h9v6h10v6h9v4H90zM66 54h26v6H66zM148 54h26v6h-26z" />
    <path fill="#f6b750" d="M105 26h30v6h5v23h-5v6h-30v-6h-5V32h5z" />
    <path fill="#fff3cf" d="M108 29h24v6h5v17h-5v6h-24v-6h-5V35h5z" />
    <path fill="#342846" d="M118 30h4v4h-4zM118 53h4v4h-4zM104 42h4v3h-4zM132 42h4v3h-4zM118 36h4v9h-4z" />
    <path className="mw-hand" style={{ transform: `rotate(${hits * 90}deg)` }} fill="#b84a3f" d="M118 42h4v12h-4z" />
    {[79,115,151].map((x,i) => <path key={x} transform={`translate(${x} 66)`} fill={hits > i ? "#ffdf63" : "#252a56"} d="M0 3h3V0h5v3h3v11H0z" />)}
  </>;
}

function Track({ hits }: { hits: number }) {
  return <>
    <path fill="#31315a" d="M0 61h240v37H0z" />
    <path fill="#706480" d="M0 64h240v29H0z" />
    <path stroke="#f8dca9" strokeWidth="2" strokeDasharray="9 7" d="M0 83H240" />
    <path stroke="#ff8866" strokeWidth="4" strokeDasharray="8 8" d="M0 65H240M0 92H240" />
    <path fill="#201b38" d="M197 27h3v39h-3zM200 27h24v16h-24z" />
    {[0,1,2].map(i => <path key={i} transform={`translate(${200 + i * 8} 27)`} fill="#fff8d7" d="M0 0h4v4H0zM4 4h4v4H4zM0 8h4v4H0zM4 12h4v4H4z" />)}
    <g className="mw-move" style={{ transform: `translate(${30 + 56 * hits}px,77px)` }}>
      <path fill="#202040" d="M-26 5v-15h9v-7h20v4h6v4h10v4h5V5z" />
      <path fill="#f26244" d="M-24 2v-9h12v-6H3v4h5v3h10v4h4v4zM-28 -13h8v5h-8z" />
      <path fill="#ffe29d" d="M-22 -6h40v2h-40zM17 -2h5v3h-5z" />
      <path fill="#81d7f0" d="M-10 -14h10v3h4v3h-14z" />
      {[-14,12].map(x => <g key={x} transform={`translate(${x} 2)`}><path fill="#141634" d="M-5 -5H5V5H-5z"/><path fill="#c5cee1" d="M-2 -2h4v4h-4z"/></g>)}
    </g>
  </>;
}

function Heart({ active }: { active: boolean }) {
  return <>
    <path fill="#331938" d="M-18 -8h5v-5h9v4h8v-4h9v5h5V4h-6v5H6v5H2v4h-4v-4h-4V9h-6V4h-6z" />
    <path fill={active ? "#e8466e" : "#615979"} d="M-15 -6h5v-4h5v4H5v-4h5v4h5v8h-5v4H4v5h-8V6h-6V2h-5z" />
    {active && <path fill="#ffaeb2" d="M-13 -6h5v6h-5zM-8 -9h3v3h-3zM7 1h5v2H7z" />}
  </>;
}

function Tower({ blue, hits }: { blue: boolean; hits: number }) {
  return <g transform={`translate(${blue ? 163 : 77} 82)`}>
    <path fill="#2c2348" d="M-22 0v-31h-5v-19h10v6h8v-6H9v6h8v-6h10v19h-5V0zM-2 -48v-29h3v29z" />
    <path fill="#9283aa" d="M-19 0v-29h38V0zM-24 -35v-12h4v6h14v-6H6v6h14v-6h4v12z" />
    <path fill="#534d75" d="M9 0v-29h10V0zM-19 -15h6v3h-6zM-8 -19h3v2h-3zM-16 -6h6v2h-6z" />
    <path fill="#ffc572" d="M-12 -24h4v6h-4zM10 -24h4v6h-4z" />
    <g className="mw-move" style={{ transform: `translateY(${blue ? 12 : 12 - hits * 4}px)` }}>
      <path fill={blue ? "#359dff" : "#ff654b"} d="M1 -76h25v4h-4v4h4v5H1z" />
      {blue ? <circle fill="#fff6d8" cx="11" cy="-69" r="4" /> : <path fill="#fff6d8" d="M6 -66l5 -7 5 7z" />}
    </g>
    <path fill="#1e1f40" d="M-7 0v-14h3v-4h8v4h3V0z" />
  </g>;
}

export function Diorama({ state: s }: { state: Practice }) {
  const hit = s.picked === sample(s).answer;
  const survival = s.mode === "SURVIVAL";
  return (
    <svg viewBox="0 0 240 112" className="mw-diorama" data-scene={s.mode} shapeRendering="crispEdges" aria-hidden="true">
      <Landscape />
      <Pine x={17} y={77} scale={1.35} /><Pine x={225} y={76} scale={1.2} />
      <Rock x={-15} y={76} w={55} /><Rock x={204} y={75} w={58} />
      {s.mode === "QUIZ" && <Clock hits={s.hits} />}
      {s.mode === "RACE" && <Track hits={s.hits} />}
      {s.mode === "TEAMS" && <>
        <path fill="#443153" d="M70 69h100v8H70z" /><path fill="#d89663" d="M70 69h100v4H70z" />
        <Rock x={42} y={82} w={68} /><Rock x={130} y={82} w={68} />
        <Tower blue={false} hits={s.hits} /><Tower blue hits={0} />
      </>}
      {(survival || s.mode === "GOLD" || s.mode === "STREAK") && [63,120,177].map((x,i) => (
        <g key={i} transform={`translate(${x} ${i === 1 ? 66 : 77})`}>
          <Rock x={-24} y={0} w={48} />
          <g transform="translate(0 -25)">
            {survival && <Heart active={remaining(s) > i} />}
            {s.mode === "GOLD" && <Treasure open={s.opened === i} />}
            {s.mode === "STREAK" && <>
              <path fill="#251932" d="M-4 25V7h-5V2H9v5H4v18z" />
              <path fill="#f7ad5b" d="M-2 23V7h3v16zM-7 5V2H7v3z" />
              <g className={s.streak > i ? "mw-pop" : ""}>
                <path fill={s.streak > i ? "#ff6140" : "#555276"} d="M-10 2v-8h3v-8h4v-7h5v7h4v4h4V2z" />
                <path fill={s.streak > i ? "#ffe659" : "#927996"} d="M-4 2v-7h3v-5h3v5h3v7z" />
              </g>
            </>}
          </g>
        </g>
      ))}
      {s.picked !== null && <g key={s.turn} className="mw-pop">
        <path fill="#10152e" d="M105 89h30v21h-30z" />
        <path fill="none" stroke={hit ? "#7ee0b0" : "#ff8a6b"} strokeWidth="3" d={hit ? "M111 99l6 6 11 -12" : "M114 94l12 12M126 94l-12 12"} />
      </g>}
      {needsChest(s) && <path fill="#fff5a0" d="M56 23h14l-7 7zM113 12h14l-7 7zM170 23h14l-7 7z" />}
    </svg>
  );
}
