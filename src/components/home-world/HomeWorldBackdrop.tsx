import "./backdrop.css";
import { WorldMotes } from "./HomeWorldScenery";

// Ilustrované pozadí pod hero: tři scény nad sebou (mýtina, louka, jezero s hradem), ztlumené
// a prolnuté do tmavě modré, aby panely zůstaly čitelné. Čistě dekorativní, bez textu.
const SCENES = [
  { key: "glade", w: 2000 },
  { key: "meadow", w: 2000 },
  { key: "lake", w: 1672 },
] as const;

export function HomeWorldBackdrop() {
  return (
    <div className="uh-backdrop" aria-hidden="true">
      {SCENES.map((s) => (
        <div key={s.key} className={`uh-backdrop-scene uh-backdrop-${s.key}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="uh-pixel"
            src={`/home/ucime/bg-${s.key}-960.webp`}
            srcSet={`/home/ucime/bg-${s.key}-960.webp 960w, /home/ucime/bg-${s.key}-full.webp ${s.w}w`}
            sizes="100vw"
            alt=""
            loading="lazy"
            decoding="async"
            draggable={false}
          />
        </div>
      ))}
      <WorldMotes />
    </div>
  );
}
