// Realistic animals strolling along the footer ground. Pure CSS, server-rendered.
const ANIMALS = [
  { name: "cat", h: 29, dur: 58, delay: -14, bob: "walk" },
  { name: "dog", h: 31, dur: 74, delay: -48, bob: "walk" },
  { name: "fox", h: 30, dur: 90, delay: -30, bob: "walk" },
  { name: "rabbit", h: 30, dur: 46, delay: -6, bob: "hop" },
  { name: "sparrow", h: 23, dur: 38, delay: -22, bob: "hop" },
  { name: "hedgehog", h: 25, dur: 120, delay: -70, bob: "walk" },
] as const;

export function FooterAnimals() {
  return (
    <div className="sf-animals" aria-hidden="true">
      {ANIMALS.map((a) => (
        <span key={a.name} className="sf-animal" style={{ animationDuration: `${a.dur}s`, animationDelay: `${a.delay}s` }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/home/animals/${a.name}.png`} alt="" height={a.h * 2} loading="lazy" decoding="async" className={`sf-animal-img sf-${a.bob}`} style={{ height: a.h * 2 }} />
        </span>
      ))}
    </div>
  );
}
