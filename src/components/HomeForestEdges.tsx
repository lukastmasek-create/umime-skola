// Two hand-drawn foreground planes, independent of the existing panorama crop.
// Render inline so the scenery has no additional image request or client work.
export function HomeForestEdges() {
  return (
    <div className="home-forest-edges" aria-hidden="true">
      <svg className="home-forest-bank home-forest-bank--west" viewBox="0 0 128 72" focusable="false" shapeRendering="crispEdges">
        <path fill="#102b37" d="M0 19H6V14H10V19H15V25H21V35H28V40H34V47H44V52H53V57H71V61H85V65H105V68H119V72H0Z" />
        <path fill="#1c4246" d="M0 36H11V39H21V43H26V49H38V51H45V55H55V58H70V61H53V60H46V57H31V53H18V48H8V45H0Z" />
        <path fill="#081927" d="M0 0H10V7H16V15H20V27H15V36H19V44H24V49H19V57H30V61H46V64H66V67H90V70H114V72H0Z" />
        <path fill="#234241" d="M0 56H8V51H11V58H18V61H12V65H31V62H36V67H45V69H63V71H0Z" />
        <path fill="#4a6253" d="M22 60H27V61H22ZM34 64H36V65H34ZM47 68H51V69H47Z" />
        <path fill="#142a30" d="M36 58V33H39V30H48V32H40V59ZM44 33H49V35H51V43H49V45H44V43H42V35H44Z" />
        <path fill="#cb8350" d="M44 36H49V42H44Z" />
        <path fill="#ffe1a0" className="home-forest-lamp" d="M45 37H48V41H45Z" />
      </svg>
      <svg className="home-forest-bank home-forest-bank--east" viewBox="0 0 138 78" focusable="false" shapeRendering="crispEdges">
        <path fill="#102b37" d="M138 14H132V10H126V20H120V29H113V36H107V40H101V49H92V54H79V59H70V63H54V67H41V71H24V74H11V78H138Z" />
        <path fill="#1d4147" d="M138 35H133V38H124V43H115V46H109V50H102V55H98V58H82V62H72V65H60V68H74V66H87V63H101V59H113V52H121V49H131V45H138Z" />
        <path fill="#091a27" d="M138 0H129V8H124V16H120V26H115V36H118V44H113V52H106V57H99V61H91V65H79V68H66V70H50V74H17V78H138Z" />
        <path fill="#24423f" d="M138 58H131V53H128V62H120V66H111V62H108V69H101V71H91V68H88V74H66V76H43V78H138Z" />
        <path fill="#486858" d="M121 64H126V65H121ZM108 67H111V68H108ZM92 73H97V74H92ZM71 75H75V76H71Z" />
        <path fill="#172c32" d="M100 65V38H97V35H88V37H96V66ZM87 38H92V40H94V48H92V50H87V48H85V40H87Z" />
        <path fill="#d08b53" d="M87 41H92V47H87Z" />
        <path fill="#ffe4a6" className="home-forest-lamp" d="M88 42H91V46H88Z" />
      </svg>
    </div>
  );
}
