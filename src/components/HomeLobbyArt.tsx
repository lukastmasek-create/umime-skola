import { Sprite } from "@/components/HomePixelScene";

// Small, native pixel sprites: no image requests or canvas animation loop.
const sprites: Record<string, string[]> = {
  farm: ["................", ".......rr.......", "......rrrr......", ".....rrrrrr.....", "....rrrrrrrr....", "...rrrrrrrrrr...", "..rrrrrrrrrrrr..", "...wwwwwwwwww...", "...wyywwyywwd...", "...wyywwyywwd...", "...wwwwwwwwwd...", "...wwwwkkwwwd...", "...wwwwkkwwwd...", "...wwwwkkwwwd...", "...dddddddddd...", "................"],
  city: ["......yyyy......", "......dddd......", "......bbbb......", "..ddddbbbb......", "..bbyybyyb......", "..bbyybyybdddd..", "..bbbbbbbbwwww..", "..bbyybyybwyyw..", "..bbyybyybwyyw..", "..bbbbbbbbwddw..", "..bbyybyybwyyw..", "..bbyybyybwyyw..", "..bbbbbbbbwddw..", "..bbbkkbbbwkkw..", "..dddkkddddkkd..", "................"],
  economy: [".......yy.......", "......yyyy......", "....yyyyyyyy....", "..yyyyyyyyyyyy..", ".dddddddddddddd.", "..wddwwddwwddw..", "..wddwwddwwddw..", "..wddwwddwwddw..", "..wddwwddwwddw..", "..wddwwddwwddw..", "..wddwwddwwddw..", "..wddwwddwwddw..", ".wwwwwwwwwwwwww.", ".dddddddddddddd.", "yyyyyyyyyyyyyyyy", "................"],
  pets: ["...rr......rr...", "...rwr....rwr...", "...rwwrrrrwwr...", "...rwwwwwwwwr...", "..rwwwwwwwwwwr..", "..rwwkkwwkkwwr..", "..rwwkkwwkkwwr..", "..rwwwwrrwwwwr..", "...rwwwwwwwwr...", "....rrrrrrrr....", ".....rwwwwr.....", ".....rwwwwrrrrr..", "....rrwwwwr..rr..", "....rwwwwwwrrr...", "....rrrrrrrr....", "................"],
  daily: [".....yyyyyy.....", "....yywwwwyy....", "...yywwwwwwyy...", "..yywwwwwwwwyy..", "..ywwwwwwwwwwy..", "..ywwwkkkkwwwy..", "..ywwwwwwkwwwy..", "..ywwwwwkkwwwy..", "..yywwwkkwwwyy..", "...yywwwwwwyy...", "....yywkkwyy....", ".....yyyyyy.....", ".....dddddd.....", ".....yyyyyy.....", "......dddd......", "................"],
  escape: ["....dddddddd....", "...ddbbbbbbdd...", "...dbbbbbbbbd...", "...dbbkkkkbbd...", "...dbbkyykbbd...", "...dbbkyykbbd...", "...dbbkkkkbbd...", "...dbbbbbbbbd...", "...dbbbbbbybd...", "...dbbbbbbybd...", "...dbbbbbbbbd...", "...dbbbbbbbbd...", "...dbbbbbbbbd...", "...dbbbbbbbbd...", "..dddddddddddd..", "................"],
  review: ["................", ".......dd.......", "..wwwwwddwwwww..", ".wwwwwwddwwwwww.", ".wbbbbwddwbbbbw.", ".wwwwwwddwwwwww.", ".wbbbbwddwbbbbw.", ".wwwwwwddwwwwww.", ".wbbbbwddwbbbbw.", ".wwwwwwddwwwwww.", ".wbbbbwddwbbbbw.", ".wwwwwwddwwwwww.", ".wwwwwwddwwwwww.", ".dddddddddddddd.", ".......dd.......", "................"],
  boards: ["................", "...yyyyyyyyyy...", ".yyywwyyyywwyyy.", ".y.ywwyyyywwy.y.", ".y.yyyyyyyyyy.y.", ".yy.yyyyyyyy.yy.", "..yy.yyyyyy.yy..", "......yyyy......", ".......yy.......", ".......yy.......", "......yyyy......", ".....yyyyyy.....", "....dddddddd....", "....yyyyyyyy....", "....dddddddd....", "................"],
  together: ["................", "..bbbb....rrrr..", ".bbwwbb..rrwwrr.", ".bwwwwb..rwwwwr.", ".bwkkwb..rwkkwr.", "..wwww....wwww..", "...dd......dd...", "..bbbb....rrrr..", ".bbbbbb..rrrrrr.", ".bbddbb..rrddrr.", ".bbddbb..rrddrr.", "..dddd....dddd..", "..d..d....d..d..", "..d..d....d..d..", "..k..k....k..k..", "................"],
  shop: ["................", ".....dddddd.....", "....dd....dd....", "....d......d....", "....d......d....", "..rrrrrrrrrrrr..", "..rwwrrrrrrwwr..", "..rwwrrrrrrwwr..", "..rrrrryyrrrrr..", "..rrrryyyyrrrr..", "..rrrryyyyrrrr..", "..rrrrryyrrrrr..", "..rrrrrrrrrrrr..", "..rrrrrrrrrrrr..", "..dddddddddddd..", "................"],
};

const palette = { r: "#ed937c", w: "#fff0cd", y: "#ffd86b", b: "#88bce3", d: "#395570", k: "#11273c" };

export function HomeLobbyArt({ kind }: { kind: string }) {
  const farm = kind === "farm";
  const city = kind === "city" || kind === "economy";
  return (
    <span className={`lobby-pixel-scene lobby-scene-${kind}`} aria-hidden="true">
      <svg viewBox="0 0 240 88" preserveAspectRatio="xMidYMax slice" shapeRendering="crispEdges" focusable="false">
        <path d="M0 62H20V54H40V58H64V46H88V54H114V42H138V50H164V40H190V52H218V46H240V88H0Z" fill="var(--scene-far)" />
        <path d="M0 76H28V68H62V72H96V64H124V72H152V62H182V66H210V62H240V88H0Z" fill="var(--scene-near)" />
        <g className="lobby-scene-cloud" fill="#d5edee" opacity=".18">
          <path d="M20 22h8v-4h18v4h10v6H20zM172 14h8v-4h12v4h16v6h-36z" />
        </g>
        <g className="lobby-scene-spark" fill="#ffe8a6">
          <path d="M68 13h3v3h-3zM154 27h3v3h-3zM218 34h2v2h-2zM14 44h2v2h-2z" />
          <path d="M191 34h3v-3h3v3h3v3h-3v3h-3v-3h-3z" />
        </g>
        <path d="M0 82H240V88H0Z" fill="var(--scene-ground)" />
        <path d="M0 82H240" stroke="var(--card-accent)" strokeWidth="2" opacity=".4" />
        {city ? (
          <g fill="var(--scene-near)" stroke="var(--card-accent)" strokeOpacity=".3" strokeWidth="1">
            <path d="M14 82V43H34V82M38 82V55H54V82M178 82V48H198V82M204 82V36H226V82" />
            <path d="M20 51h6m-6 8h6m-6 8h6m190-22h8m-8 10h8m-8 10h8m-32-9h6m-6 10h6" stroke="#ffd86b" strokeOpacity=".8" strokeWidth="3" />
          </g>
        ) : (
          <g fill="var(--scene-tree)">
            <path d="M18 72h4V53h-4zM8 58h24L20 36zM4 66h32L20 44zM211 75h4V51h-4zM201 58h24l-12-22zM197 66h32l-16-22z" />
            <path d="M44 78h3V64h-3zM36 69h20L46 51zM185 78h3V64h-3zM177 69h20l-10-18z" opacity=".65" />
          </g>
        )}
        {farm && (
          <g stroke="#94d88c" strokeWidth="2" fill="none">
            <path d="M56 80V68m0 6-5-5m5 7 5-5M70 80V64m0 7-5-5m5 9 5-5M170 80V68m0 6-5-5m5 7 5-5M184 80V64m0 7-5-5m5 9 5-5" />
          </g>
        )}
        <g transform="translate(96 31) scale(3)">
          <g className="lobby-scene-sprite">
            <Sprite rows={sprites[kind] ?? sprites.daily} pal={palette} x={0} y={0} />
          </g>
        </g>
        <g className="lobby-scene-coin" transform="translate(164 49)" fill="#ffd86b">
          <path d="M2 0h6v2h2v8H8v2H2v-2H0V2h2z" />
          <path d="M4 3h2v6H4z" fill="#b77b38" />
        </g>
        <path d="M26 85h8m48 0h12m46 0h8m46 0h12" stroke="#f5d7a0" opacity=".22" strokeWidth="2" />
      </svg>
    </span>
  );
}
