// Atom's head, shoulders and boots sit on separate local pivots so the
// arrival and greeting can move the joints without moving the hit area.
export function HomeWorldRobot() {
  return (
    <g className="journey-robot">
      <g transform="translate(-12 -20)">
        <g className="atom-boot atom-boot-left">
          <path fill="#071729" d="M-6 0H7v11h3v7h4v5H-11v-7h4V9h1z" />
          <path fill="#467483" d="M-4 3H5v10h3v6h4v2h-21v-4h5z" />
          <path fill="#a5c8c0" d="M-4 3H1v8h-5zM-8 17H6v3H-8z" />
          <path fill="#243f52" d="M-8 21h20v2H-8z" />
        </g>
      </g>
      <g transform="translate(11 -20)">
        <g className="atom-boot atom-boot-right">
          <path fill="#071729" d="M-6 0H7v11h3v7h4v5H-9v-7h3z" />
          <path fill="#5b8892" d="M-4 3H5v10h3v5h4v3H-7v-4h3z" />
          <path fill="#cee0cb" d="M-4 3H1v8h-5zM-7 17H7v3H-7z" />
          <path fill="#243f52" d="M-7 21h19v2H-7z" />
        </g>
      </g>
      <g className="atom-body">
        <g transform="translate(-23 -39)">
          <g className="atom-arm atom-arm-left">
            <path fill="#071729" d="M-5-3H5V0h4v8H5v9h3v10H-6v-4h-3V13h3z" />
            <path fill="#4a7685" d="M-4 1H5v6H2v11h4v7H-5v-4h-2v-6h3z" />
            <path fill="#aecbc3" d="M-4 2h3v6h-3zm-2 14h5v5h-5z" />
            <path fill="#daa75e" d="M-3 10H2v4h-5z" />
          </g>
        </g>
        <g transform="translate(23 -39)">
          <g className="atom-arm atom-arm-right">
            <path fill="#071729" d="M-6-4H6v3h4v10H6v9h4v9H-4v-3h-3V13h3V8h-4V0h2z" />
            <path fill="#698f93" d="M-5-1H6v3h2v5H3v12h5v6H-3v-4h-2v-6h4V7h-5z" />
            <path fill="#cfdecb" d="M-5 0H4v3h-9zm1 16h4v6h-4z" />
            <path fill="#f3c575" d="M-1 9H4v5h-5z" />
            <path fill="#354e60" d="M3 21h5v4H3z" />
          </g>
        </g>
        <path fill="#071729" d="M-18-43h36v4h5v18h-4v6h-37v-3h-5v-21h5z" />
        <path fill="#547d89" d="M-17-40h34v3h4v15h-5v4h-33v-3h-4v-16h4z" />
        <path fill="#bed2c1" d="M-17-40h30v4h-30v4h-4v-5h4z" />
        <path fill="#28495c" d="M13-39h4v2h4v15h-5v4H-3v-4h16z" />
        <path fill="#15293f" d="M-12-34H9v11h-21z" />
        <path fill="#9cc5bd" d="M-12-33h2v2h-2zm17 7h2v2H5z" />
        <path className="atom-meter" fill="#77ebd2" d="M-8-28h3v3h-3zm5-2h3v5h-3zm5-2h3v7H2z" />
        <path fill="#d7a562" d="M-16-29h2v7h-2zm32-5h2v8h-2z" />
        <path fill="#15293f" d="M-6-49H7v9H-6z" />
        <path fill="#a5bba8" d="M-4-48H5v5h-9z" />

        <g transform="translate(0 -46)">
          <g className="atom-head">
            <path fill="#071729" d="M-21-28h36v3h8v4h5V-5h-4v5h-7v4h-38V1h-5v-7h-4v-15h4v-4h5z" />
            <path fill="#61888d" d="M-21-25h35v3h8v4h4v11h-5v6h-6v2h-35v-3h-5v-6h-3v-11h4v-4h3z" />
            <path fill="#bad1c5" d="M-21-25h34v3h-32v3h-6v-4h4z" />
            <path fill="#29485c" d="M16-21h6v3h4v11h-5v6h-6v2h-34v-4h34z" />
            <path fill="#d1af70" d="M18-17h5v10h-5zM-27-15h3v6h-3z" />
            <path fill="#071d2c" d="M-19-19h32v3h3v11h-4v3h-30v-3h-4v-11h3z" />
            <path fill="#184458" d="M-17-17h28v2h3v4h-3v-3h-28z" />
            <g className="hp-run-eyes">
              <path fill="#6ef5db" d="M-16-13h6v7h-6zm16 0h6v7H0z" />
              <path fill="#d6fff1" d="M-16-13h2v3h-2zm16 0h2v3H0z" />
            </g>
            <path fill="#599e9d" d="M-9-5h8v1h-8z" />
            <path fill="#071729" d="M5-36h6v10H5zm-2-5h10v7H3z" />
            <path fill="#91aca9" d="M7-36h2v10H7z" />
            <path fill="#df9558" d="M5-40h6v5H5z" />
            <path className="atom-beacon" fill="#fff2aa" d="M6-39h4v3H6z" />
          </g>
        </g>
      </g>
    </g>
  );
}
