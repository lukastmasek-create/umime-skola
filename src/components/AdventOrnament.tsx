// One 6 × 4 sprite sheet shared by the tree and the gift preview.
export function AdventOrnament({ day }: { day: number }) {
  const index = day - 1;
  return (
    <span
      className="advent-ornament-art"
      aria-hidden="true"
      style={{ backgroundPosition: `${(index % 6) * 20}% ${Math.floor(index / 6) * 100 / 3}%` }}
    />
  );
}
