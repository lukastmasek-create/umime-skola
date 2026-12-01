// One pixel-art picture behind the whole homepage. Fixed to the viewport so it always fills the window.
export function HomeForestBackdrop() {
  return (
    <div className="hp-home-forest" aria-hidden="true">
      <span className="hp-home-cover" />
      <span className="hp-home-forest-shade" />
    </div>
  );
}
