// One shared WebP preserves the approved artwork. CSS clips the sky and ground;
// labels and controls remain real translated HTML in HomeTrans.
const ART = "/home/cinematic-level-banner.webp";

export function HomeTransLandscape({ foreground = false }: { foreground?: boolean }) {
  return (
    <div className={foreground ? "hp-trans-reference-ground" : "hp-trans-landscape"} aria-hidden="true">
      {/* This shared asset is already sized and compressed; both bands reuse its cache. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="hp-trans-reference-art" src={ART} alt="" width={2172} height={724} loading="lazy" decoding="async" draggable={false} />
      {!foreground && <>
        <span className="hp-trans-firefly hp-trans-firefly-a" />
        <span className="hp-trans-firefly hp-trans-firefly-b" />
        <span className="hp-trans-firefly hp-trans-firefly-c" />
        <span className="hp-trans-sky-lantern" />
      </>}
    </div>
  );
}
