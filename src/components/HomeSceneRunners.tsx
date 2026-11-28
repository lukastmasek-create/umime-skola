// Native pixel-art geometry gives each limb a real bounding box and pivot.
// Coordinates are local to the character's ground contact point.
export function RobotRunner() {
  return (
    <g className="hp-sprite hp-sprite-robot" shapeRendering="crispEdges">
      <g transform="translate(-9 -15)">
        <g className="hp-run-leg hp-run-leg-a">
          <path d="M-4 0h8v10h7v5H-6v-6h2z" fill="#07192d" />
          <path d="M-2 1h5v9h6v3H-4v-3h2z" fill="#4d91c9" />
          <path d="M-2 1h2v9h-2z" fill="#9bdfff" />
        </g>
      </g>
      <g transform="translate(9 -15)">
        <g className="hp-run-leg hp-run-leg-b">
          <path d="M-4 0h8v10h7v5H-6v-6h2z" fill="#07192d" />
          <path d="M-2 1h5v9h6v3H-4v-3h2z" fill="#4d91c9" />
          <path d="M-2 1h2v9h-2z" fill="#9bdfff" />
        </g>
      </g>
      <g className="hp-run-torso">
        <g transform="translate(-22 -31)">
          <g className="hp-run-arm hp-run-arm-a">
            <path d="M-3 0h7v15h-8V8h1z" fill="#07192d" />
            <path d="M-1 2h3v10h-4V8h1z" fill="#71b3d9" />
          </g>
        </g>
        <g transform="translate(22 -31)">
          <g className="hp-run-arm hp-run-arm-b">
            <path d="M-3 0h7v15h-8V8h1z" fill="#07192d" />
            <path d="M-1 2h3v10h-4V8h1z" fill="#71b3d9" />
          </g>
        </g>
        <path d="M-14-25h28v14h-28z" fill="#07192d" />
        <path d="M-11-24h22v10h-22z" fill="#4b86af" />
        <path d="M-8-22h16v5H-8z" fill="#8fd4e9" />
        <path d="M-18-49h36v3h4v21h-4v3h-36v-3h-4v-21h4z" fill="#07192d" />
        <path d="M-17-46h34v19h-34z" fill="#8bcde3" />
        <path d="M-17-46h34v3h-34z" fill="#c4eeef" />
        <path d="M-14-42h28v12h-28z" fill="#143348" />
        <g className="hp-run-eyes">
          <path d="M-10-39h5v7h-5zm15 0h5v7H5z" fill="#53e6ff" />
          <path d="M-10-39h2v3h-2zm15 0h2v3H5z" fill="#d7ffff" />
        </g>
        <path d="M-1-55h3v6h-3z" fill="#9cbecb" />
        <path d="M-3-59h7v6h-7z" fill="#c85639" />
        <path className="hp-run-signal" d="M-2-59h5v3h-5z" fill="#ffe789" />
        <path d="M-19-42h2v3h-2zm36 0h2v3h-2z" fill="#effcff" />
      </g>
    </g>
  );
}

export function CatRunner() {
  return (
    <g className="hp-sprite hp-sprite-cat" shapeRendering="crispEdges">
      <g transform="translate(-22 -17)">
        <g className="hp-run-tail">
          <path d="M-1 0h-7v-5h-5v-7h-4v-12h3v-5h6v5h-3v9h4v6h6z" fill="#513222" />
          <path d="M-2-2h-4v-5h-5v-7h-4v-9h4v9h4v6h5z" fill="#f6b451" />
          <path d="M-15-24h4v5h-4zm4 12h4v4h-4z" fill="#a86432" />
        </g>
      </g>
      <g transform="translate(-17 -14)">
        <g className="hp-run-leg hp-run-leg-a">
          <path d="M-4 0h8v8h7v5H-7V9h3z" fill="#59351f" />
          <path d="M-2 0h5v9h6v3H-5V9h3z" fill="#eea64b" />
          <path d="M0 9h9v3H0z" fill="#ffe2a1" />
        </g>
      </g>
      <g transform="translate(14 -14)">
        <g className="hp-run-leg hp-run-leg-b">
          <path d="M-4 0h8v8h7v5H-7V9h3z" fill="#59351f" />
          <path d="M-2 0h5v9h6v3H-5V9h3z" fill="#eea64b" />
          <path d="M0 9h9v3H0z" fill="#ffe2a1" />
        </g>
      </g>
      <g className="hp-run-torso">
        <path d="M-25-28h45v3h4v13h-4v3h-45v-3h-4v-13h4z" fill="#59351f" />
        <path d="M-24-25h44v12h-44z" fill="#e9a044" />
        <path d="M-22-25h39v3h-39z" fill="#ffc46a" />
        <path d="M-20-24h4v9h-4zm11 0h4v7h-4zm11 0h4v9H2z" fill="#ad6830" />
        <path d="M-17-14h32v3h-32z" fill="#ffdd92" />
        <path d="M15-43h8v6h7v-6h7v26h-4v4H15v-4h-4v-17h4z" fill="#59351f" />
        <path d="M16-40h5v7h11v-7h3v21h-4v3H16z" fill="#ffc163" />
        <path d="M17-38h3v5h-3zm16 0h2v5h-2z" fill="#df8e77" />
        <path d="M23-32h4v6h-4z" fill="#ad6830" />
        <g className="hp-run-eyes">
          <path d="M17-29h4v5h-4zm13 0h4v5h-4z" fill="#1c2730" />
          <path d="M17-29h1v2h-1zm13 0h1v2h-1z" fill="#fff4d6" />
        </g>
        <path d="M23-23h5v3h-5z" fill="#e78469" />
        <path d="M20-20h11v3H20z" fill="#fff1c9" />
        <path d="M24-20h3v2h-3z" fill="#513222" />
      </g>
    </g>
  );
}
