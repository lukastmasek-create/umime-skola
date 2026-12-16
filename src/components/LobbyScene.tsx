import type { ReactNode } from "react";

// The horizon spans the entire link. The near plane keeps a square pixel grid
// and moves above the copy when there isn't space beside it.
const palettes: Record<string, [string, string, string, string]> = {
  farm: ["#398ccc", "#ffda8c", "#43816e", "#8ba844"],
  city: ["#2f3786", "#fc9984", "#55529d", "#25395f"],
  economy: ["#82456c", "#ffb478", "#a45754", "#70444e"],
  pets: ["#8656b9", "#ffabbb", "#6b518e", "#7d67a9"],
  daily: ["#bd424b", "#ffcb79", "#93434e", "#813457"],
  escape: ["#102551", "#4baac5", "#28597c", "#18385a"],
  review: ["#086881", "#6de3cd", "#287981", "#205453"],
  boards: ["#644177", "#ffb76a", "#9d5454", "#753e49"],
  together: ["#5b378f", "#ff87a2", "#73478b", "#412668"],
  shop: ["#463b96", "#be95fc", "#694995", "#453061"],
};

const places = {
  farm: <>
    <path fill="#76394a" d="M12 27h36v22H12zM42 13h5v14h-5z"/>
    <path fill="#d8583c" d="M14 28h30v19H14zM18 22h21v6H18z"/>
    <path fill="#ffb452" d="M8 28h5v-6h5v-5h6v-4h11v4h6v5h5v6h5v4h-8v-6h-5v-5h-5v-4h-7v4h-5v5h-5v6H8z"/>
    <path fill="#ffe5a0" d="M20 33h18v15H20zM26 23h6v6h-6z"/>
    <path fill="#65303c" d="M22 35h6v13h-6zm8 0h6v13h-6z"/>
    <path fill="#f3c171" d="M2 41h3v11H2zm9 0h3v11h-3zM0 44h17v2H0zm43-2h10v8H43zm7-4h8v4h-8z"/>
  </>,
  city: <>
    <path fill="#2b2e68" d="M1 27h14v22H1zm37-11h13v34H38zM43 8h2v8h-2z"/>
    <path fill="#427eac" d="M6 22h10v5H6zm9-11h15v39H15zm4-5h7v5h-7z"/>
    <path fill="#152653" d="M18 14h10v35H18zm10 12h14v24H28zm16 4h12v20H44z"/>
    <path fill="#ffcc72" d="M4 31h8v2H4zm0 6h8v2H4zm15-21h7v2h-7zm0 5h7v2h-7zm0 10h7v2h-7zm12 0h8v3h-8zm0 7h8v3h-8zm16-4h6v2h-6zm0 5h6v2h-6z"/>
    <path fill="#84efff" d="M14 11h17v2H14zm14 15h15v2H28zm13-6h7v3h-7zM0 49h58v2H0z"/>
  </>,
  economy: <>
    <path fill="#8f4945" d="M5 46h48v6H5zM10 24h38v22H10z"/>
    <path fill="#ffbf6b" d="M5 21h7v-4h7v-4h7V9h7v4h7v4h7v4h6v4H5zM8 44h42v3H8z"/>
    <path fill="#fff1ba" d="M6 24h46v3H6zm6 4h5v15h-5zm10 0h5v15h-5zm10 0h5v15h-5zm10 0h5v15h-5zM5 47h48v2H5z"/>
    <path fill="#a65642" d="M26 16h7v5h-7z"/>
  </>,
  pets: <>
    <path fill="#592e56" d="M12 14h6v4h5v5h13v-5h5v-4h6v28h-5v5H17v-5h-5zM46 41h6V31h4v14H46z"/>
    <path fill="#ef9859" d="M15 18h3v4h4v4h16v-4h4v-4h2v20h-3v5H18v-5h-3z"/>
    <path fill="#ffe5af" d="M24 33h11v5h5v6H19v-6h5zm-7 11h9v4h-9zm16 0h9v4h-9z"/>
    <path fill="#302044" d="M19 29h4v5h-4zm17 0h4v5h-4zm-9 6h5v3h-5z"/>
    <path fill="#ff6c91" d="M5 9h4v3h3V9h4v6h-3v3H8v-3H5z"/>
  </>,
  daily: <>
    <path fill="#78274d" d="M9 15h40v34H9z"/>
    <path fill="#ff7862" d="M11 13h36v32H11z"/>
    <path fill="#fff0bd" d="M11 21h36v24H11zM16 9h4v9h-4zm21 0h4v9h-4z"/>
    <path fill="#a54152" d="M23 25h13v3h3v6h-5v3h-7v-5h6v-4h-7v3h-5v-4h2zm4 14h6v4h-6z"/>
  </>,
  escape: <>
    <path fill="#182047" d="M5 13h6v5h4v-5h6v12h17V13h6v5h4v-5h6v37H5z"/>
    <path fill="#416395" d="M6 22h14v4H6zm33 0h14v4H39zM7 30h6v3H7zm38 5h8v3h-8zM15 43h5v3h-5z"/>
    <path fill="#54e2ff" d="M21 34h4v-4h9v4h4v16H21zM10 25h3v5h-3zm35 0h3v5h-3z"/>
    <path fill="#175784" d="M24 37h3v-4h5v4h3v13H24z"/>
    <path fill="#fff3a2" d="M28 38h4v4h-1v4h-2v-4h-1zM23 51h14v2H23zm-4 3h22v2H19z"/>
  </>,
  review: <>
    <path fill="#183c57" d="M5 22h49v24H35v3H25v-3H5z"/>
    <path fill="#efab62" d="M6 19h47v24H34v3h-9v-3H6z"/>
    <path fill="#fff0be" d="M9 15h13v3h5v3h2v22h-3v-4H9zm41 0H37v3h-5v3h-2v22h3v-4h17z"/>
    <path fill="#ba805b" d="M12 22h10v2H12zm0 5h12v2H12zm0 5h9v2h-9zm23-10h11v2H35zm0 5h9v2h-9zm0 5h12v2H35z"/>
  </>,
  boards: <>
    <path fill="#613458" d="M16 45h27v6H16zM12 13h35v9H12z"/>
    <path fill="#eda02f" d="M6 15h46v12h-5v5h-9v4h-6v8h7v3H19v-3h7v-8h-6v-4h-9v-5H6z"/>
    <path fill="#9d5454" d="M10 19h6v9h-3v-4h-3zm38 0h-6v9h3v-4h3z"/>
    <path fill="#ffe678" d="M14 11h30v5H14zm4 5h22v12h-4v4H22v-4h-4zM25 35h8v3h-8zM18 43h22v3H18z"/>
    <path fill="#fffbcf" d="M19 17h4v8h-4zm6 11h5v2h-5z"/>
  </>,
  together: <>
    <path fill="#382357" d="M3 47V30h4v-8h14v4h5v-8h5v-5h15v6h4v12h5v16H38v-4H21v4z"/>
    <path fill="#63def0" d="M5 45V33h4v-5h13v5h4v12zm4-25h12v10H9z"/>
    <path fill="#ff946f" d="M29 42V27h5v-4h12v4h5v15zm4-29h13v11H33z"/>
    <path fill="#fff4c2" d="M12 23h9v5h-9zm20-6h10v5H32zm-8 22h10v4H24z"/>
    <path fill="#332850" d="M17 23h2v3h-2zm17-6h2v3h-2z"/>
  </>,
  shop: <>
    <path fill="#452750" d="M10 19h38v30H10z"/>
    <path fill="#ffbd6d" d="M13 25h19v14H13zm23 0h9v23h-9zM8 47h42v3H8z"/>
    <path fill="#e24f77" d="M6 16h5v-5h36v5h5v10H6z"/>
    <path fill="#ffe8bf" d="M12 12h5v14h-7v-8h2zm10 0h5v14h-6v-8h1zm10 0h5v14h-5zm10 0h4v6h2v8h-6z"/>
    <path fill="#805082" d="M21 26h2v13h-2zm17 3h5v8h-5z"/>
  </>,
};

export function LobbyScene({ name, children }: { name: string; children?: ReactNode }) {
  const [sky, horizon, hills, ground] = palettes[name];
  return (
    <span className="play-scene-art" aria-hidden="true" style={{ background: `linear-gradient(${sky}, ${horizon} 72%)` }}>
      <svg viewBox="0 0 160 60" preserveAspectRatio="none" shapeRendering="crispEdges">
        <path fill="#fff4cd" opacity=".65" d="M80 12h8V9h10v3h5v3H80zm61 5h6v-3h8v4h5v2h-19zM112 6h2v2h-2zM65 19h2v2h-2z"/>
        <path fill={hills} d="M0 28h32v4h24v4h14v-5h12v-5h7v-6h8v5h7v5h7v6h18v-6h14v-4h8v-5h9v39H0z"/>
        <path fill={ground} d="M0 38h54v4h22v-3h19v4h17v-3h29v-3h19v23H0z"/>
        <path fill="#192649" opacity=".55" d="M0 51h56v-4h32v3h24v3h31v-4h17v11H0z"/>
        <path fill="#ffed95" d="M88 46h3v1h-3zm12 8h5v1h-5zm49-2h5v1h-5zm-27 4h5v1h-5z"/>
      </svg>
      {children ?? (
        <svg viewBox="0 0 60 60" preserveAspectRatio="xMaxYMid meet" shapeRendering="crispEdges">
          <path fill="#101832" opacity=".5" d="M3 47h52v5H3z"/>
          {places[name as keyof typeof places]}
        </svg>
      )}
    </span>
  );
}
