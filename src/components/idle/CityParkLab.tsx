import { useId } from "react";
import { useExitPresence } from "@/lib/use-exit-presence";
import type { Locale } from "@/i18n/config";
import { fillTokens, getCityText } from "@/i18n/city";
import { parkText as text } from "@/i18n/city-park";
import { CITY_SIZE } from "@/lib/idle/city";
import { park, type ParkTrial } from "@/lib/idle/city-park";
import "./city-park-lab.css";

const directions = [
  ["ArrowUp", 225, -1, 0],
  ["ArrowRight", 315, 0, -1],
  ["ArrowLeft", 135, 0, 1],
  ["ArrowDown", 45, 1, 0],
] as const;

export function CityParkLab({ locale, trial: activeTrial, population, toggle, nudge }: {
  locale: Locale;
  trial: ParkTrial | null;
  population: number;
  toggle: () => void;
  nudge: (dx: number, dy: number) => void;
}) {
  const panel = useId();
  const presence = useExitPresence(activeTrial);
  const trial = presence.value;
  const t = getCityText(locale);
  const [w, h] = park.size;
  const offline = trial?.gains.filter((g) => !g.connected).length;
  return (
    <section className="city-park-lab" aria-label={text.title[locale]} onKeyDown={(e) => {
      if (!activeTrial || e.altKey || e.ctrlKey || e.metaKey) return;
      const arrow = directions.find(([key]) => key === e.key);
      if (arrow) {
        e.preventDefault();
        nudge(arrow[2], arrow[3]);
      }
    }}>
      <div className="city-park-lab__head">
        <button type="button" className="city-park-lab__toggle" aria-expanded={!!activeTrial} aria-controls={panel} onClick={toggle}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M3 19 11 15l10 4-9 4z" fill="#418568" />
            <path d="M12 12v7" stroke="#382647" strokeWidth="3" />
            <path d="M5 10 5 7 9 5V3l3-2 5 3v3l3 2v5l-7 3-9-4v-3Z" fill="#195745"/>
            <path d="m6 8 6-4 5 3-5 3-3-1-3 3z" fill="#a2ee8c"/>
          </svg>
          {text.title[locale]}
          <span aria-hidden="true">{activeTrial ? "×" : "+"}</span>
        </button>
        <span>{activeTrial ? text.move[locale] : text.prompt[locale]}</span>
      </div>
      <div id={panel} hidden={!trial} {...presence.exitProps}>
        {trial && (
          <>
            <div className="city-park-lab__test">
              <div className="city-park-lab__keys" role="group" aria-label={text.move[locale]}>
                {directions.map(([key, arrow, dx, dy]) => (
                  <button type="button" key={key} aria-keyshortcuts={key}
                    aria-label={t.move + ": X " + (trial.x + dx + 1) + ", Y " + (trial.y + dy + 1)}
                    disabled={trial.x + dx < 0 || trial.y + dy < 0 || trial.x + dx + w > CITY_SIZE || trial.y + dy + h > CITY_SIZE}
                    onClick={() => nudge(dx, dy)}>
                    <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24">
                      <path d="M3 12h17m-7-7 7 7-7 7" transform={"rotate(" + arrow + " 12 12)"}
                        stroke="currentColor" fill="none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                ))}
              </div>
              <div className="city-park-lab__results" role="status" aria-atomic="true">
                <small>X {trial.x + 1} · Y {trial.y + 1} · {w} × {h}</small>
                {trial.valid ? (
                  <>
                    <span><i aria-hidden="true">+</i>{text.gain[locale]}: <b>{trial.gains.length}</b></span>
                    {!!offline && <span><i aria-hidden="true" className="is-offline">!</i>{text.offline[locale]}: <b>{offline}</b></span>}
                    <span>{t.population}: <b>{population} → {trial.population}</b></span>
                  </>
                ) : <b>{text.blocked[locale]}</b>}
              </div>
            </div>
            <p><i aria-hidden="true" />{fillTokens(text.rule[locale], { n: park.radius! + 1 })}</p>
            <p><i aria-hidden="true" />{text.road[locale]}</p>
          </>
        )}
      </div>
    </section>
  );
}
