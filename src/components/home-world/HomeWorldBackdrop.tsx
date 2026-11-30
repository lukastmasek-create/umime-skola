import "./backdrop.css";
import { WorldMotes } from "./HomeWorldScenery";

// Ilustrované pozadí pod hero: dvě velké scény (mýtina, jezero s hradem) s dlouhým měkkým
// prolnutím přes opar, pod lehkým navy závojem, aby panely zůstaly čitelné. Čistě dekorativní.
const SCENES = ["glade", "lake"] as const;

export function HomeWorldBackdrop() {
  return (
    <div className="uh-backdrop" aria-hidden="true">
      {SCENES.map((key) => (
        <div key={key} className={`uh-backdrop-scene uh-backdrop-${key}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="uh-pixel"
            src={`/home/ucime/bg-${key}-1280.webp`}
            srcSet={`/home/ucime/bg-${key}-1280.webp 1280w, /home/ucime/bg-${key}-1920.webp 1920w, /home/ucime/bg-${key}-2880.webp 2880w`}
            sizes="100vw"
            alt=""
            loading="lazy"
            decoding="async"
            draggable={false}
          />
        </div>
      ))}
      <span className="uh-backdrop-haze" />
      <WorldMotes />
    </div>
  );
}
