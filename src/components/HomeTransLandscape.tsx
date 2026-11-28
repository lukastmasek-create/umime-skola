// Shared, deterministic pixel geometry. No bitmap, canvas, filters or animation loop.
function pine(x: number, y: number, height: number) {
  const step = Math.max(2, Math.round((height - 5) / 9));
  return [1, 2, 3, 2, 5, 4, 7, 6, 9].map((width, i) => {
    const w = Math.max(1, Math.round(width * height / 42));
    return `M${x-w} ${y-5-(9-i)*step}h${w*2}v${step}h-${w*2}Z`;
  }).join("") + `M${x-1} ${y-5}h2v5h-2Z`;
}

export function HomeTransLandscape({ foreground = false }: { foreground?: boolean }) {
  if (foreground) return (
    <svg className="hp-trans-woodland" viewBox="0 0 960 96" preserveAspectRatio="xMidYMax slice" shapeRendering="crispEdges" aria-hidden="true">
      <path fill="#0b263b" d={Array.from({length: 42}, (_, i) => pine(i*24, 76, 26+(i*17)%30)).join('')} />
      <path fill="#173d46" d="M0 78H80V75H132V80H230V76H342V79H520V74H604V79H742V75H860V78H960V96H0Z" />
      <path fill="#78aa50" d="M0 81H960V85H0Z" />
      <path fill="#3e7145" d="M0 85H960V89H0Z" />
      <path fill="#18333a" d="M0 89H960V96H0Z" />
      <path fill="#b5cd70" d="M20 79h4v2h-4zm74 0h8v2h-8zm106 0h4v2h-4zm168 0h6v2h-6zm154 0h8v2h-8zm204 0h6v2h-6zm170 0h8v2h-8z" />
      <path fill="#658084" d="M94 81v-6h4v-5h12v4h6v7zm602 0v-5h5v-7h14v4h7v8z" />
      <path fill="#b0b3a0" d="M98 74v-4h12v4zm603 2v-7h14v4h-9v3z" />
    </svg>
  );
  return (
    <div className="hp-trans-landscape" aria-hidden="true">
      <svg viewBox="0 0 960 112" preserveAspectRatio="xMidYMax slice" shapeRendering="crispEdges">
        <path fill="#e7d7a1" d="M757 13h14v3h5v5h3v14h-3v5h-5v3h-14v-3h-5v-5h-3V21h3v-5h5Z" />
        <path fill="#b4b498" d="M757 16h5v5h-5zm12 16h6v5h-6zm-14-2h4v4h-4z" />
        <path fill="#849cb2" d="M34 12h2v2h-2zm82 18h2v2h-2zm118-20h2v2h-2zm153 14h2v2h-2zm150-12h2v2h-2zm106 27h2v2h-2zm198-25h2v2h-2zm70 16h2v2h-2z" />
        <g className="hp-trans-clouds" fill="#253957">
          <path d="M64 28h24v-4h22v4h16v4H64zm290-12h20v-4h18v4h26v4h-64zm460 32h18v-4h26v4h20v4h-64z" />
        </g>
        <path fill="#184354" d="M0 88V68h26v-6h22v-6h22v-8h16v-6h16v-8h12v8h18v8h24v10h40v8h36v-8h30v-8h22v-8h16v-8h18v-8h16v-8h14v8h14v8h22v8h20v8h26v8h34v8h40v-6h30v-8h28v-8h18v-8h16v8h22v8h30v8h40v8h60v-6h30v-8h20v-8h18v8h24v8h34v8h32v32Z" />
        <path fill="#286172" d="M52 56h18v-8h16v-6h16v-8h12v8h18v8h24v4h-30v-7h-16v-5h-8v7H84v7zm240-12h14v-8h18v-8h16v-8h14v8h14v8h22v8h-25v-5h-17v-9h-6v7h-18v7z" />
        <path fill="#103447" d="M0 97V82h32v-8h40v8h60v-6h46v10h68v-8h40v-8h50v8h54v8h68v-6h72v-8h50v10h70v-6h64v-8h38v8h56v10h64v-8h42v8h52v26H0Z" />
        <path fill="#09283b" d={Array.from({length: 48}, (_, i) => pine(i*21, 112, 26+(i*13)%30)).join('')} />
        <path fill="#173f47" d="M800 100v-6h30v-5h40v-5h42v28H800Z" />
        <path fill="#6f4b35" d="M849 88V76h25v12Z" />
        <path fill="#263b49" d="M843 76v-4h6v-4h6v-4h13v4h6v4h6v4Z" />
        <path className="hp-trans-window" fill="#ffdc7c" d="M853 78h5v6h-5zm11 0h5v6h-5z" />
        <path fill="#071e30" d={pine(24,112,66)+pine(936,112,76)+pine(915,112,48)} />
      </svg>
      <span className="hp-trans-firefly hp-trans-firefly-a" />
      <span className="hp-trans-firefly hp-trans-firefly-b" />
      <span className="hp-trans-firefly hp-trans-firefly-c" />
    </div>
  );
}
