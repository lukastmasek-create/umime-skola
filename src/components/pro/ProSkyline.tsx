// Fixed art coordinates keep the background identical on the server and client.
function ridge(offset: number, height: number) {
  let path = "M0 136";
  for (let x = 0; x < 480; x += 2) {
    const slope = Math.sin((x + offset) / 19) * 9 + Math.cos(x / 8 + offset) * 5;
    const jagged = Math.sin((x + offset) * 2.4) * 2;
    const valley = Math.sin(x * Math.PI / 480) * 40;
    path += `V${Math.round(height + slope + jagged + valley)}h2`;
  }
  return path + "V136Z";
}

export function ProSkyline() {
  return (
    <svg className="ps-skyline" viewBox="0 0 480 136" preserveAspectRatio="none" shapeRendering="crispEdges" aria-hidden="true">
      <path fill="#5571b0" opacity=".42" d={ridge(11, 51)} />
      <path fill="#304886" d={ridge(37, 61)} />
      <path fill="#182957" d={ridge(8, 77)} />
      <path fill="#0b1635" d={ridge(29, 90)} />
      <g fill="#98d4ff">
        {[14, 37, 85, 125, 162, 304, 342, 378, 405, 458].map((x, i) => (
          <path key={x} opacity={i % 2 ? .6 : 1} d={`M${x} ${8 + i * 19 % 37}h1v2h2v1h-2v2h-1v-2h-2v-1h2Z`} />
        ))}
      </g>
      <g fill="#ffda91">
        <path d="M56 18h3v1h-3zm-4 1h4v1h-4zm-4 1h4v1h-4zm-3 1h3v2h-3z" />
        <path d="M439 12h4v1h-4zm-3 1h3v1h-3zm-3 1h3v1h-3zm-3 1h3v2h-3z" />
      </g>
    </svg>
  );
}
