import { memo } from "react";
import type { CropId } from "@/lib/idle/farm";

// The farm's 256px soil tile sits underneath this 64-unit pixel grid.
// Tall crops grow from the rear furrow; low crops fill the front two rows.
export type CropStage = 1 | 2 | 3;

function Sprout({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path fill="#683e23" d="M-4 0h8v2h-8z" />
      <path fill="#307144" d="M-6-8h4v2h3v-3h5v4H4v2H1v4h-2v-4h-3v-2h-2z" />
      <path fill="#b4e654" d="M-6-9h4v2h2v2h-4v-2h-2zM2-10h4v2H4v2H1v-2h1z" />
    </g>
  );
}

function Orchard({ peach, ripe }: { peach: boolean; ripe: boolean }) {
  return (
    <g>
      <path fill="#683e23" d="M23 39h18v3H23z" />
      <path fill="#66351b" d="M28 41V30h-5v-6h5v3h7v-4h5v6h-5v12z" />
      <path fill="#d28742" d="M29 29h3v11h-3z" />
      <path fill="#1a653d" d="M11 20h4v-7h6V8h7V5h10v3h6v5h5v5h4v10h-4v5h-8v2H27v-2H16v-4h-5z" />
      <path fill={peach ? "#6aa33b" : "#32904b"} d="M11 20h4v-7h6V8h7V5h10v3h6v5h5v5h3v7h-5v4h-7v2h-9v-3h-6v2h-8v-4h-6z" />
      <path fill={peach ? "#add645" : "#69c64b"} d="M15 17v-4h6V8h7V5h10v3h5v4h-9v3h-7v4h-8v4h-6v-6zM36 21h7v-4h4v6H36z" />
      <path fill="#c1eb67" d="M22 10h7V7h6v3h-5v2h-8zM15 17h5v3h-5z" />
      {[[19, 23], [28, 16], [36, 27], [42, 14], [48, 23]].map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          {!ripe ? (
            <path fill={peach ? "#ffafcb" : "#fff3de"} d="M-1-3h2v2h2v2H1v2h-2V1h-2v-2h2z" />
          ) : peach ? (
            <>
              <path fill="#f36440" d="M-3-3h6v2h1v4H2v2h-4V3h-2v-4h1z" />
              <path fill="#ffbf52" d="M-3-3h5v2H0v4h-3z" />
              <path fill="#ffe89a" d="M-3-2h2v2h-2z" />
            </>
          ) : (
            <>
              <path fill="#66452a" d="M-2-2h2v-2h2v3h2v3H2V0h-4z" />
              <path fill="#ac1b41" d="M-5 0h5v5h-5zM1 1h5v5H1z" />
              <path fill="#f94148" d="M-5 0h4v3h-4zM1 1h4v3H1z" />
              <path fill="#ffb28e" d="M-5 0h2v1h-2zM1 1h2v1H1z" />
            </>
          )}
        </g>
      ))}
    </g>
  );
}

function Garden({ melon, ripe }: { melon: boolean; ripe: boolean }) {
  return (
    <>
      {[[21, 28], [41, 28], [31, 39]].map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <path fill="#216542" d="M-10-2h6v-6h7v5h7v8H6v3H-6V6h-4z" />
          <path fill="#69ad36" d="M-11-3h6v3h2v4h-5V1h-3zM4 0h3v-3h5v5H9v2H4z" />
          {melon && !ripe ? (
            <path fill="#ffcf48" d="M-2-8h4v2h2v4H2v2h-4v-2h-2v-4h2z" />
          ) : (
            <g transform={ripe ? undefined : "scale(.65)"}>
              <path fill={melon ? "#135d48" : "#3e964c"} d="M-8-4h3v-3H5v3h3v9H5v2H-5V5h-3z" />
              {melon ? (
                <>
                  <path fill="#71c649" d="M-6-4h2V5h-2zM-2-7h3V6h-3zM4-4h2v8H4z" />
                  <path fill="#b4eb62" d="M-6-4h2v3h-2zM-2-6h3v4h-3z" />
                </>
              ) : (
                <>
                  <path fill="#97d64d" d="M-8-4h3v-3H5v3h3v4H4v3H2v2h-5V2h-3V0h-2z" />
                  <path fill="#ecf99c" d="M-5-5h7v2h-4v3h-3zM4-3h3v2H4zM-1 0h3v2h-3z" />
                </>
              )}
            </g>
          )}
        </g>
      ))}
    </>
  );
}

function Flowers({ rose, ripe }: { rose: boolean; ripe: boolean }) {
  return (
    <>
      {[[-3, 26], [3, 18], [-2, 14], [3, 20], [2, 25]].map(([tilt, top], i) => {
        const y = top + (ripe ? 0 : 7);
        return (
          <g key={i} transform={`translate(${16 + i * 8} 0)`}>
            <path fill="#287840" d={`M-1 43V${y}h2V43zM-6 28h3v3h3v5h-3v-3h-3z`} />
            <path fill="#90db56" d="M1 39v-7h3v-3h3v5H5v2H3v3zM-5 36h3v2h2v3h-3v-2h-2z" />
            <g transform={`translate(${tilt} ${y})`}>
              {rose ? (
                <g transform={ripe ? undefined : "scale(.6)"}>
                  <path fill="#9d174c" d="M-6-4h3v-2h7v3h2v6H3v3h-6V4h-3z" />
                  <path fill="#ff4265" d="M-6-4h3v-2h7v3h1v4H2v2h-4V1h-4z" />
                  <path fill="#ffac94" d="M-4-4h5v2h-3v2h-2zM2-1h2v2H2z" />
                </g>
              ) : (
                <>
                  <path fill={ripe ? "#754bce" : "#5c9669"} d="M-2-8h4v4h2v5H2v5h-4V3h-2v-6h2z" />
                  <path fill={ripe ? "#ceacff" : "#afd55e"} d="M-2-8h3v3h-3zM-4-3h3v3h-3zM1 0h3v2H1z" />
                </>
              )}
            </g>
          </g>
        );
      })}
    </>
  );
}

// These six crops have no growth render in /farm/crops. Keep their foliage
// still; the existing farm-voxel-grow wrapper owns optional stage animation.
export const FarmCropArt = memo(function FarmCropArt({ id, stage, className }: {
  id: CropId; stage: CropStage; className: string;
}) {
  const tree = id === "cherry" || id === "peach";
  return (
    <svg aria-hidden="true" focusable="false" className={className} viewBox="0 0 64 64" shapeRendering="crispEdges">
      {stage === 1 ? (
        tree ? <Sprout x={32} y={38} /> : <><Sprout x={21} y={30} /><Sprout x={41} y={30} /><Sprout x={31} y={42} /></>
      ) : tree ? (
        <Orchard peach={id === "peach"} ripe={stage === 3} />
      ) : id === "rose" || id === "lavender" ? (
        <Flowers rose={id === "rose"} ripe={stage === 3} />
      ) : (
        <Garden melon={id === "watermelon"} ripe={stage === 3} />
      )}
    </svg>
  );
});
