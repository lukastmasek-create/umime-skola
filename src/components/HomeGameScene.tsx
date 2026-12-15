import { useId } from "react";
import "./home-game-scene.css";

// Each sprite occupies a 48 × 40 tile. The same artwork fits a square
// shortcut without the landscape; only the full-size tile has moving parts.
function Farm() {
  return (
    <>
      <path fill="#241438" d="M3 24h3v-4h5v-4h19v3h5v4h4v15H3z" />
      <path fill="#a03654" d="M5 25h28v12H5z" />
      <path fill="#f27851" d="M6 24h15v12H6z" />
      <path fill="#752c50" d="M1 22h3v-3h3v-3h3v-3h3v-2h15v3h3v3h3v3h3v3h2v3H20v-2H1z" />
      <path fill="#ec4d53" d="M3 22h3v-3h3v-3h3v-3h15v3h3v3h3v3h3v1H20v-2H3z" />
      <path fill="#ffb562" d="M2 22h3v-3h3v-3h3v-3h3v-2h13v2H14v2h-3v3H8v3H5v3H2zM18 16h6v1h-6zM23 20h8v1h-8z" />
      <path fill="#ffe4a3" d="M8 37V26h11v11h-2v-9h-7v9zM22 28h6v5h-6z" />
      <path fill="#4a2748" d="M10 28h7v9h-7zM24 28h1v5h-1zM22 30h6v1h-6z" />
      <path fill="#241438" d="M28 37V22h2V11h4V8h4v3h4v11h2v15z" />
      <path fill="#b27979" d="M30 37V22h2V12h8v10h2v15z" />
      <path fill="#ffdfa1" d="M30 37V22h2V12h5v12h1v13z" />
      <path fill="#49234f" d="M33 37v-7h4v7zM34 22h2v4h-2z" />
      <g transform="translate(36 13)">
        <g className="hgs-wheel">
          {[0, 90, 180, 270].map(deg => (
            <g key={deg} transform={"rotate(" + deg + ")"}>
              <path fill="#4d2746" d="M-1 0v-13h6v9H1v4z" />
              <path fill="#ffe49e" d="M0 -12h4v7H0z" />
              <path fill="#fffada" d="M0 -12h1v7H0zM1 -10h3v1H1zM1 -7h3v1H1z" />
            </g>
          ))}
          <path fill="#ff9d43" d="M-2 -2h4v4h-4z" />
        </g>
      </g>
    </>
  );
}

function City() {
  return (
    <>
      {[[3, 21, "#b881ff"], [34, 15, "#ffa2b8"], [11, 12, "#ffd277"], [25, 7, "#7ffbff"], [17, 18, "#ff9f74"]].map(([x, y, color]) => (
        <g key={x} transform={"translate(" + x + " " + y + ")"}>
          <path fill="#20173f" d={"M0 0h3v-3h2v-4h1v4h3v3h3V" + (37 - Number(y)) + "H0z"} />
          <path fill="#6756a5" d={"M1 1h6V" + (36 - Number(y)) + "H1z"} />
          <path fill="#423365" d={"M7 1h4V" + (36 - Number(y)) + "H7z"} />
          <path fill={String(color)} d="M0 0h12v1H0zM5 -7h1v2H5zM2 3h2v2H2zM5 3h1v2H5zM2 7h1v2H2zM4 7h2v2H4zM8 11h2v2H8zM2 14h4v2H2z" />
          <path className="hgs-lights" fill="#fff6a6" d="M8 3h2v2H8zM8 7h1v2H8zM2 11h4v2H2z" />
          {Number(y) <= 15 && <path fill="#97dfff" d="M2 18h2v2H2zM5 18h1v2H5zM8 16h2v2H8z" />}
          {Number(y) <= 12 && <path fill="#ffd47a" d="M2 21h2v2H2zM5 21h1v2H5zM8 21h2v2H8z" />}
        </g>
      ))}
    </>
  );
}

function Coin() {
  return (
    <>
      <path fill="#692c54" d="M-4 -9h8v2h3v3h2v8H7v3H4v2h-8V7h-3V4h-2v-8h2v-3h3z" />
      <path fill="#ffb935" d="M-4 -8h8v2h2v2h2v7H6v3H4v1h-8V6h-2V3h-2v-7h2v-2h2z" />
      <path fill="#fff8a4" d="M-4 -8h8v2h-8v2h-2v7h-2v-7h2v-2h2z" />
      <path fill="#d7602c" d="M-3 -5h6v2h2v6H3v2h-6V3h-2v-6h2z" />
      <path fill="#fff18a" d="M-1 -4h2v2h2v3H1v2h-2V1h-2v-3h2z" />
    </>
  );
}

function Economy() {
  return (
    <>
      {[3, 5, 2].map((count, i) => (
        <g key={i} transform={"translate(" + (i * 13 + 3) + " 37)"}>
          {Array.from({ length: count }, (_, n) => (
            <g key={n} transform={"translate(0 " + (-4 * n) + ")"}>
              <path fill="#6c2b49" d="M0 0v-5h2v-1h12v1h2v5H0z" />
              <path fill="#fa8a28" d="M1 -4h14v3H1z" />
              <path fill="#ffdf4a" d="M1 -4h7v3H1zM11 -4h2v3h-2z" />
              <path fill="#fff4b1" d="M2 -5h12v1H2zM3 -4h2v3H3z" />
            </g>
          ))}
        </g>
      ))}
      <g transform="translate(24 9)"><g className="hgs-turn"><Coin /></g></g>
    </>
  );
}

function Pets() {
  return (
    <>
      <g className="hgs-tail">
        <path fill="#3c1942" d="M29 36V23h4v-5h4v-4h8v3h2v11h-3v5h-4v3z" />
        <path fill="#f07636" d="M31 34V24h4v-5h4v-3h5v2h1v9h-3v4h-3v3z" />
        <path fill="#fff2c3" d="M35 21v-2h4v-3h5v2h1v7h-3v-2h-3v1h-2v-3z" />
      </g>
      <path fill="#30142f" d="M5 2h5v2h4v3h3v2h9V7h3V4h4V2h5v18h2v5h-3v3h-5v9H10v-9H6v-3H3v-5h2z" />
      <path fill="#ff943e" d="M7 4h2v2h4v3h3v2h11V9h3V6h4V4h2v17h2v3h-3v2h-5v9H12v-9H8v-2H5v-3h2z" />
      <path fill="#b54247" d="M9 8h2v2h2v2h-2v2H9zM34 8h-2v2h-2v2h2v2h2zM12 28h18v5H12z" />
      <path fill="#ffedbd" d="M5 21h7v2h5v-2h2v-2h5v2h2v2h5v-2h7v3h-3v2h-5v1H12v-1H8v-2H5zM12 33h6v2h-6zM24 33h6v2h-6z" />
      <g className="hgs-blink">
        <path fill="#291535" d="M12 16h4v5h-4zM27 16h4v5h-4z" />
        <path fill="white" d="M12 16h2v2h-2zM27 16h2v2h-2z" />
      </g>
      <path fill="#37152f" d="M19 21h5v2h-1v1h-3v-1h-1z" />
      <path fill="#6bfff1" d="M13 28h16v2H13zM20 30h3v2h-3z" />
    </>
  );
}

function Escape() {
  return (
    <>
      <path fill="#161438" d="M3 38V14h3V9h5V5h6V2h14v3h6v4h5v5h3v24z" />
      <path fill="#52457c" d="M5 37V15h3v-5h5V7h5V4h12v3h5v3h5v5h3v22z" />
      <path fill="#8e80c4" d="M5 15h3v-5h5V7h5V4h12v3h5v3h5v5h3v2h-5v-5h-5V9h-5V7h-8v2h-5v3h-5v5H5zM5 23h6v2H5zM37 23h6v2h-6zM5 31h6v2H5zM37 31h6v2h-6z" />
      <path fill="#3ec7c9" d="M11 37V18h3v-4h5v-3h10v3h5v4h3v19z" />
      <path fill="#10355a" d="M13 37V19h3v-4h4v-2h8v2h4v4h3v18z" />
      <path fill="#9cffff" className="hgs-lights" d="M11 25v-7h3v-4h5v-3h10v2h-9v2h-4v4h-3v6zM35 32h2v5H11v-2h24z" />
      <g className="hgs-float">
        <path fill="#f3a032" d="M20 17h8v2h2v6h-2v2h-3v2h3v2h-3v1h3v2h-6v-7h-2v-2h-2v-6h2zM22 20v4h4v-4z" fillRule="evenodd" />
        <path fill="#fff49e" d="M20 17h8v2h-8v6h-2v-6h2zM22 27h1v7h-1zM25 29h3v1h-3z" />
      </g>
    </>
  );
}

function Daily() {
  return (
    <g className="hgs-float">
      <path fill="#351445" d="M8 5h32v3h2v27h-2v2H8v-2H6V8h2z" />
      <path fill="#dfa0af" d="M8 10h32v24h-2v1H10v-1H8z" />
      <path fill="#fff3c9" d="M8 11h32v20h-2v2H10v-2H8z" />
      <path fill="#d63f65" d="M8 7h32v7H8z" />
      <path fill="#ff9288" d="M8 7h32v2H8z" />
      <path fill="#4a2156" d="M13 3h5v8h-5zM30 3h5v8h-5zM20 16h8v2h3v5h-2v2h-3v2h-4v-4h3v-1h2v-3h-6v2h-4v-3h3zM22 29h4v3h-4z" />
      <path fill="#86faff" d="M14 4h2v5h-2zM31 4h2v5h-2z" />
      <path fill="#feac41" d="M11 22h2v-2h1v2h2v1h-2v2h-1v-2h-2zM32 25h2v-2h1v2h2v1h-2v2h-1v-2h-2z" />
    </g>
  );
}

function Review() {
  return (
    <>
      {[false, true].map(mirror => (
        <g key={String(mirror)} transform={mirror ? "translate(48) scale(-1 1)" : undefined}>
          <path fill="#321746" d="M1 14h6V9h9v2h5v2h3v24h-5v-2h-6v-2H1z" />
          <path fill="#b63f65" d="M3 16h5v-4h8v1h5v2h3v20h-4v-2h-6v-2H3z" />
          <path fill="#ed955a" d="M5 13h8v2h8v1h3v17h-3v-2h-6v-2H5z" />
          <path fill="#ffe490" d="M7 11h8v2h5v2h3v16h-2v-2h-6v-2H7z" />
          <path fill="#fffbcf" d="M7 11h8v2h5v2h3v5h-3v-2h-5v-2H7z" />
          <path fill="#ac655c" d="M10 18h6v1h-6zM10 21h7v1h-7zM10 24h5v1h-5zM17 25h3v1h-3z" />
        </g>
      ))}
      <g className="hgs-float">
        <path fill="#35d8fa" d="M23 1h2v3h2v2h2v3h-2v2h-2v3h-2v-3h-2V9h-2V6h2V4h2z" />
        <path fill="#eaffff" d="M23 4h2v2h1v3h-1v1h-2V9h-1V6h1z" />
      </g>
    </>
  );
}

function Boards() {
  return (
    <>
      <path fill="#371e4e" d="M1 39V30h14v-5h18v7h14v7z" />
      <path fill="#827bab" d="M2 32h13v6H2zM33 34h13v4H33zM16 27h16v11H16z" />
      <path fill="#cabde8" d="M2 31h13v3H2zM33 33h13v2H33zM16 26h16v3H16z" />
      <path fill="#9e593c" d="M11 2h26v3h7v8h-2v3h-4v2h-6v2h-5v4h3v2H18v-2h3v-4h-5v-2h-6v-2H6v-3H4V5h7zM8 8v5h3v2h3v-2h-2V8zM36 8v5h-2v2h3v-2h3V8z" fillRule="evenodd" />
      <path fill="#ffbe30" d="M13 3h22v9h-2v4h-3v2h-4v6h3v1H19v-1h3v-6h-4v-2h-3v-4h-2zM5 6h7v2H7v5H5zM36 6h7v7h-2V8h-5z" />
      <path className="hgs-shine" fill="#ffffbf" d="M12 2h24v2H12zM15 5h3v7h-3zM17 12h2v3h-2zM23 19h1v4h-1z" />
      <path fill="#d85a24" d="M23 5h2v3h4v2h-2v4h-2v-1h-2v1h-2v-4h-2V8h4z" />
      <path fill="#fff4a2" d="M23 30h2v5h2v1h-6v-1h2v-3h-2v-1h2z" />
    </>
  );
}

function Together() {
  return (
    <>
      {["#76fafa", "#ff9bcf"].map((color, i) => (
        <g key={color} transform={i ? "translate(48) scale(-1 1)" : undefined}>
          <g className={i ? "hgs-hop hgs-later" : "hgs-hop"}>
            <path fill="#23153c" d="M4 13h5v-3h2V7h4v4h-3v2h6v2h2v11h-2v2h4v4h-5v5h-5v-3h-2v3H5v-6H2v-4h3v-1H2V15h2z" />
            <path fill="#8b78bc" d="M4 15h14v10H4zM7 27h9v6H7zM4 28h3v3H4zM16 28h4v3h-4z" />
            <path fill={color} d="M4 15h14v2H4zM5 17h2v7H5zM11 7h4v3h-4zM7 27h9v2H7zM17 28h4v2h-4z" />
            <path fill="#1e1b45" d="M8 18h11v6H8z" />
            <path fill={color} d="M10 19h2v3h-2zM15 19h2v3h-2z" />
          </g>
        </g>
      ))}
      <path fill="#ff5d83" className="hgs-float" d="M19 4h4v2h2V4h4v2h1v3h-2v2h-2v2h-4v-2h-2V9h-2V6h1z" />
    </>
  );
}

function Shop() {
  return (
    <>
      <path fill="#321435" d="M4 6h40v28h2v4H2v-4h2z" />
      <path fill="#934952" d="M6 17h36v19H6z" />
      <path fill="#3a1841" d="M9 17h30v11H9z" />
      <path fill="#ffb452" d="M5 27h38v3H5zM9 32h3v3H9zM36 32h3v3h-3z" />
      <path fill="#ffe7a3" d="M5 27h38v1H5zM10 18h1v8h-1zM38 18h1v8h-1z" />
      <path fill="#5cf2fa" className="hgs-shine" d="M21 19h6v2h2v2h-2v2h-2v2h-2v-2h-2v-2h-2v-2h2z" />
      <path fill="#ff866b" d="M13 20h3v3h1v4h-5v-4h1zM32 20h3v3h1v4h-5v-4h1z" />
      <path fill="#5a2253" d="M5 5h38v4h2v3h2v5H1v-5h2V9h2z" />
      {[0, 1, 2, 3, 4, 5, 6].map(i => (
        <g key={i} transform={"translate(" + (3 + 6 * i) + " 0)"}>
          <path fill={i % 2 ? "#ffedbb" : "#fc527c"} d="M0 10h6v6H5v2H1v-2H0zM1 6h5v4H1z" />
          <path fill={i % 2 ? "#efb76b" : "#b6366a"} d="M0 14h6v2H5v2H1v-2H0z" />
        </g>
      ))}
      <path fill="#ffd47a" d="M6 4h36v2H6z" />
    </>
  );
}

const scenes = {
  farm: { Sprite: Farm, horizon: "#ff9765", floor: "#51995f", openAir: true },
  city: { Sprite: City, horizon: "#eb75bd", floor: "#5b519d", openAir: true },
  pets: { Sprite: Pets, horizon: "#67dfcf", floor: "#41a78d", openAir: true },
  daily: { Sprite: Daily, horizon: "#ff8e83", floor: "#9063ad", openAir: true },
  economy: { Sprite: Economy, horizon: "#db864c", floor: "#86425e", openAir: false },
  escape: { Sprite: Escape, horizon: "#00879d", floor: "#396389", openAir: false },
  review: { Sprite: Review, horizon: "#5257ce", floor: "#6254b5", openAir: false },
  boards: { Sprite: Boards, horizon: "#c7549a", floor: "#744b93", openAir: false },
  together: { Sprite: Together, horizon: "#9e77f5", floor: "#7069c3", openAir: true },
  shop: { Sprite: Shop, horizon: "#db64bb", floor: "#994964", openAir: true },
};

function Valley({ urban }: { urban: boolean }) {
  return (
    <>
      <path fill="#fff3ba" opacity=".18" d="M12 5h11v2h2v3h2v7h-2v3h-2v2H12v-2H9v-3H7v-7h2V7h3z" />
      <path fill="#ffefba" d="M14 7h7v2h2v2h1v5h-1v2h-2v2h-7v-2h-2v-2h-1v-5h1V9h2z" />
      <path fill="#ffcf96" d="M14 16h6v-2h2v-2h2v4h-1v2h-2v2h-7v-2h-2v-3h2z" />
      <path className="hgs-cloud" fill="#ffcfdd" opacity=".45" d="M3 16h4v-2h8v2h4v1H3zM20 17h8v1h-8zM68 13h8v-2h7v2h3v1H68zM77 16h15v1H77z" />
      <path fill="#682c7b" opacity=".65" d="M0 24h6v3h4v3h5v-2h4v-3h5v-3h4v3h4v4h6v3h17v-6h10v3h5v-4h5v-3h4v-3h4v3h3v3h5v2h5v17H0z" />
      <path fill="#392754" d="M0 30h6v3h4v2h6v3h8v-3h7v2h8v3h29v-3h6v-2h8v-3h6v-3h8v17H0z" />
      <path fill="#524181" d="M0 41h96v10H0z" />
      <path fill="#d98fee" opacity=".65" d="M10 42h24v1H10zM15 44h12v1H15zM12 46h10v1H12zM62 43h19v1H62zM69 45h14v1H69z" />
      {[false, true].map(mirror => (
        <g key={String(mirror)} transform={mirror ? "translate(96) scale(-1 1)" : undefined}>
          {urban ? (
            <>
              <path fill="#2c1f50" d="M0 22h7v11h3V22h2v-4h1v4h3v14h3v-6h5v10h6v8H0z" />
              <path fill="#ffd675" d="M2 25h2v2H2zM2 30h2v1H2zM12 26h2v1h-2zM12 29h2v1h-2zM20 32h1v3h-1zM22 37h1v2h-1z" />
            </>
          ) : (
            <path fill="#201e48" d="M0 16h1v5h2v4h2v3H3v3h4v4H5v3h3v-4h2v-4h2v-4h1v4h1v4h2v4h-2v2h3v3h3v-4h2v-4h1v4h2v5h3v5H0z" />
          )}
        </g>
      ))}
    </>
  );
}

function Hall({ books }: { books: boolean }) {
  return (
    <>
      {[false, true].map(mirror => (
        <g key={String(mirror)} transform={mirror ? "translate(96) scale(-1 1)" : undefined}>
          <path fill="#201535" d="M0 0h38v3h-7v3h-5v4h-4v5h-3v33H0z" />
          <path fill="#443067" d="M0 3h28v2h-5v4h-4v5h-5v34H0z" />
          {books && [9, 20, 31].map(y => (
            <g key={y} transform={"translate(0 " + y + ")"}>
              <path fill="#ff755f" d="M1 0h2v9H1zM7 3h1v6H7z" />
              <path fill="#56b5ce" d="M4 1h2v8H4zM10 0h3v9h-3z" />
              <path fill="#f3b568" d="M1 2h2v1H1zM10 2h3v1h-3zM0 9h14v1H0z" />
            </g>
          ))}
          <path fill="#77619a" d="M14 15h8v3h-8zM16 19h2v23h-2zM14 43h8v5h-8z" />
          <path fill="#422754" d="M22 18h1v11h-1zM20 29h5v9h-5z" />
          <path fill="#f29244" d="M21 29h3v1h1v5h-5v-5h1z" />
          <path className="hgs-lights" fill="#fff3a7" d="M21 30h3v4h-3z" />
        </g>
      ))}
    </>
  );
}

function Backdrop({ destination, sky }: { destination: keyof typeof scenes; sky: string }) {
  const { horizon, floor, openAir } = scenes[destination];
  return (
    <>
      <defs>
        <linearGradient id={sky} x2="0%" y2="100%">
          <stop stopColor="#17103c" />
          <stop offset=".34" stopColor="#523692" />
          <stop offset=".65" stopColor={horizon} />
          <stop offset="1" stopColor="#201436" />
        </linearGradient>
      </defs>
      <path fill={"url(#" + sky + ")"} d="M0 0h96v64H0z" />
      <path fill="#fff5c3" d="M6 8h1v1H6zM28 10h1v1h-1zM39 4h1v1h-1zM51 7h1v1h-1zM58 2h1v1h-1zM77 7h1v1h-1zM89 16h1v1h-1zM70 18h1v1h-1z" />
      {openAir ? <Valley urban={destination === "city" || destination === "shop"} /> : <Hall books={destination === "review"} />}
      <path fill="#211935" d="M0 46h13v2h10v-2h8v-1h36v1h8v2h10v-3h11v19H0z" />
      <path fill={floor} d="M0 47h13v2h11v-2h8v-1h34v1h8v2h11v-3h11v8h-7v2H70v1H56v1H42v-1H29v-1H10v-2H0z" />
      <path fill="#17112f" opacity=".5" d="M31 49h34v1h5v2H27v-2h4zM0 51h11v1H0zM76 53h11v1H76zM16 54h4v1h-4zM37 55h4v1h-4z" />
      <path fill="#ffe5ae" opacity=".65" d="M5 48h8v1H5zM16 51h7v1h-7zM32 53h5v1h-5zM69 51h5v1h-5zM87 47h6v1h-6zM55 55h7v1h-7z" />
      <path fill="#110e28" d="M0 52h4v3h5v2h7v3h8v2h51v-2h6v-3h6v-2h4v-3h5v12H0z" />
      {destination === "farm" && [6, 12, 19, 75, 82, 88].map(x => (
        <path key={x} transform={"translate(" + x + " " + (39 + x % 4) + ")"} fill="#ffce55" d="M0 1h1v3h1V0h1v4h1V2h1v4H3v4H2V6H0z" />
      ))}
      <path fill="#fffca6" className="hgs-shine" d="M33 8h1v2h2v1h-2v2h-1v-2h-2v-1h2zM77 28h1v2h2v1h-2v2h-1v-2h-2v-1h2zM26 32h1v1h-1zM72 4h1v1h-1z" />
      <path fill="#c6fffb" className="hgs-shine hgs-later" d="M25 25h1v2h2v1h-2v2h-1v-2h-2v-1h2zM66 8h1v2h2v1h-2v2h-1v-2h-2v-1h2zM18 45h1v1h-1zM76 40h1v1h-1z" />
    </>
  );
}

export function HomeGameScene({ destination, compact = false }: { destination: string; compact?: boolean }) {
  const sky = useId();
  const key = Object.prototype.hasOwnProperty.call(scenes, destination)
    ? destination as keyof typeof scenes
    : "daily";
  const { Sprite } = scenes[key];
  return (
    <svg
      className="home-game-scene"
      aria-hidden="true"
      focusable="false"
      shapeRendering="crispEdges"
      viewBox={compact ? "0 -4 48 48" : "0 0 96 64"}
      width={compact ? 48 : 384}
      height={compact ? 48 : 256}
      data-compact={compact || undefined}
    >
      {!compact && <Backdrop destination={key} sky={sky} />}
      <g transform={compact ? undefined : "translate(24 12)"}><Sprite /></g>
    </svg>
  );
}
