import type { CSSProperties } from "react";

const cubes = Array.from({ length: 14 }, (_, index) => {
  const angle = index * 2.399963;
  const distance = 19 + (index * 17 % 31);
  return {
    "--cube-x": `${Math.round(Math.cos(angle) * distance)}px`,
    "--cube-y": `${-Math.round(20 + Math.sin(angle) * distance * .56)}px`,
    "--cube-size": `${4 + (index * 13 % 5)}px`,
    "--cube-delay": `${(index % 4) * 28}ms`,
    "--cube-turn": `${(index % 2 ? -1 : 1) * (65 + index * 23)}deg`,
  } as CSSProperties;
});

export function VoxelBurst({ kind, className = "", onComplete }: {
  kind: "harvest" | "coin";
  className?: string;
  onComplete?: () => void;
}) {
  return (
    <span
      aria-hidden="true"
      className={`idle-voxel-burst idle-voxel-burst--${kind} ${className}`}
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) onComplete?.();
      }}
    >
      {cubes.map((style, index) => <i key={index} style={style} />)}
    </span>
  );
}
