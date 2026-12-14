"use client";

import { useId, type ComponentProps } from "react";
import { getPetText } from "@/i18n/pets";
import { outlookText as copy } from "@/i18n/pet-outlook";
import type { Locale } from "@/i18n/config";
import { petOutlook } from "@/lib/idle/pet-outlook";
import type { PetGameState, PetStats, SpeciesId } from "@/lib/idle/pets";
import { PetView } from "./PetView";
import "./pet-habitat.css";

type Biome = "grove" | "lagoon" | "aurora";
const habitat: Record<SpeciesId, Biome> = {
  cat: "grove", dog: "grove", bunny: "grove", fox: "grove", hamster: "grove", panda: "grove",
  frog: "lagoon", penguin: "lagoon", dragon: "aurora", unicorn: "aurora", robot: "aurora",
};

// Samostatné kulisy za jedním stávajícím PetView. Změna času nevytváří další WebGL scénu.
function Backdrop({ biome }: { biome: Biome }) {
  const id = useId();
  return (
    <svg viewBox="0 0 480 300" preserveAspectRatio="none" className="pet-habitat__vista" aria-hidden="true">
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor="var(--ph-sky)" />
          <stop offset=".7" stopColor="var(--ph-haze)" />
        </linearGradient>
        <g id={id + "-fir"}>
          <path d="M-3 -7h6v18h-6z" fill="#263e50" />
          <path d="M0 -88 -15 -56 -9 -58 -22 -32 -12 -36 -30 -5Q0 5 30 -5L12 -36 22 -32 9 -58 15 -56Z" fill="currentColor" />
          <path d="M0 -87 -15 -56 -9 -58 -22 -32 -12 -36 -30 -5 -1 0 -7 -22 2 -19 -4 -43 1 -42Z" fill="#0c2450" opacity=".22" />
        </g>
      </defs>
      <rect width="480" height="300" fill={`url(#${id})`} />
      <g fill="#fff7d9">
        <circle cx="378" cy="61" r="44" opacity=".14" />
        <circle cx="378" cy="61" r="31" opacity=".26" />
        <circle cx="378" cy="61" r="23" />
        <path opacity=".6" d="M-8 83h114q-4-10-25-10Q68 45 45 68Q30 60 17 75Q-2 74-8 83M329 90h104q-2-9-28-9Q391 66 367 82Q344 79 329 90" />
      </g>
      <path d="M0 164 94 79 157 143 239 97 305 161 411 100 480 145V260H0Z" fill="var(--ph-far)" />
      <path d="M55 114 94 79 133 119 105 107 97 114 84 101Z M382 117 411 100 449 125 416 115 404 119 399 114Z" fill="#fffae9" opacity=".63" />
      <path d="M0 116Q74 117 138 161T272 177Q435 115 480 128V264H0Z" fill="var(--ph-hill)" />
      <g color="var(--ph-mid)">
        {[18, 45, 70, 96, 123, 350, 377, 403, 436, 461].map((x, i) => <use key={x} href={`#${id}-fir`} transform={`translate(${x} ${165 + i % 4 * 5}) scale(${0.35 + (i * 3 % 5) * 0.1})`} />)}
      </g>
      <path d="M0 177Q95 162 231 181T480 163V300H0Z" fill="var(--ph-bay)" />
      <path d="M35 198h76m-43 8h52m227-15h66m-22 8h35m-44 12h70M21 221h67" stroke="#fdf9dd" strokeWidth="3" strokeLinecap="round" opacity=".45" />
      <g color="var(--ph-near)">
        <use href={`#${id}-fir`} transform="translate(9 221) scale(1.87)" />
        <use href={`#${id}-fir`} transform="translate(59 215) scale(1.07)" />
        <use href={`#${id}-fir`} transform="translate(461 222) scale(1.6)" />
        <use href={`#${id}-fir`} transform="translate(421 226) scale(.8)" />
      </g>
      <path d="M0 198Q116 231 225 220T480 203V300H0Z" fill="var(--ph-ground)" />
      <path d="M0 238 Q228 205 480 259V300H0Z" fill="var(--ph-bank)" />
      <ellipse cx="240" cy="248" rx="157" ry="23" fill="#123046" opacity=".21" />
      <ellipse cx="240" cy="240" rx="151" ry="23" fill="var(--ph-mid)" />
      <ellipse cx="240" cy="235" rx="151" ry="20" fill="var(--ph-pad)" />
      <ellipse cx="240" cy="238" rx="86" ry="13" fill="#20354b" opacity=".16" />
      {[0, 1].map((side) => (
        <g key={side} transform={side ? "translate(480 6) scale(-1 1)" : undefined}>
          <path d="M0 215Q19 188 42 233Q70 219 76 252Q107 235 123 280Q160 270 183 300H0Z" fill="var(--ph-mid)" />
          <path d="M0 246Q40 218 55 268Q88 253 100 296L160 300H0Z" fill="var(--ph-near)" />
          {biome === "aurora" ? (
            <path d="M28 247 22 196 33 175 47 202 40 242 64 216 72 220 65 250Z" fill="#b9a2ff" stroke="#e9ddff" strokeWidth="3" />
          ) : biome === "lagoon" ? (
            <path d="M7 242 36 208 73 224 94 250 47 260Z M70 276 101 245 126 280Z" fill="#defff5" stroke="#8ebfdc" strokeWidth="4" />
          ) : (
            <g stroke="#fff4b0" strokeLinecap="round" strokeWidth="5">
              <path d="M29 237v13m-7-7h14m51 24v10m-5-5h10M56 262v7m-4-4h8" />
              <circle cx="29" cy="243" r="3" fill="#ff9927" stroke="none" />
            </g>
          )}
        </g>
      ))}
      <g className="pet-habitat__fireflies" fill="#fff6ad">
        <path d="M79 131l3 7 6 3-6 2-3 7-2-7-7-2 7-3ZM398 142l3 7 6 3-6 2-3 7-2-7-7-2 7-3Z" />
        <circle cx="43" cy="173" r="3" /><circle cx="440" cy="119" r="2" /><circle cx="316" cy="48" r="3" />
      </g>
    </svg>
  );
}

type Props = Omit<ComponentProps<typeof PetView>, "mood"> & {
  state: PetGameState;
  current: PetStats;
  locale: Locale;
  hours: number;
  onHours: (n: number) => void;
};

export function PetHabitat({ state, current, locale, hours, onHours, ...view }: Props) {
  const t = getPetText(locale);
  const look = petOutlook(state, current, hours);
  const when = (h: number) => h === 0 ? copy.now[locale] : `+${h} ${copy.hour[locale]}`;
  const format = (n: number) => n.toLocaleString(locale, { maximumFractionDigits: 2 });
  const title = useId();
  const badge = look.hours ? `${copy.preview[locale]} · ${when(look.hours)}` : copy.now[locale];
  const lesson = copy.rate[locale].replace("{food}", format(look.foodRate)).replace("{mood}", format(look.moodRate));
  return (
    <div className="pet-habitat" data-biome={habitat[view.species]} data-phase={look.hours >= 6 ? "night" : look.hours >= 3 ? "sunset" : "day"}>
      <div className="pet-habitat__scene">
        <Backdrop biome={habitat[view.species]} />
        <span className="pet-habitat__badge">{badge}</span>
        <PetView {...view} label={`${view.label} · ${badge}`} turnHint={copy.turn[locale]} mood={look.mood} />
      </div>
      <p className="pet-habitat__name">{view.label}</p>
      <p id={title} className="pet-habitat__title">{copy.label[locale]}</p>
      <div className="pet-habitat__times" role="group" aria-labelledby={title}>
        {[0, 1, 3, look.cap].map((h) => (
          <button key={h} type="button" aria-pressed={look.hours === h} onClick={() => onHours(h)}>{when(h)}</button>
        ))}
      </div>
      <div aria-live="polite" aria-atomic="true">
        {look.hours === 0 ? <p className="pet-habitat__status">{t.mood[look.mood]}</p> : (
          <>
            <p className="pet-habitat__status">{copy.prediction[locale]}</p>
            <dl className="pet-habitat__values">
              <div><dt>{t.hunger}</dt><dd>{Math.round(current.hunger)}% → {Math.round(look.hunger)}%</dd></div>
              <div><dt>{t.happy}</dt><dd>{Math.round(current.happy)}% → {Math.round(look.happy)}%</dd></div>
            </dl>
            <p className="pet-habitat__lesson">{lesson} {look.hours === look.cap ? copy.cap[locale] : copy.bowl[locale]}</p>
          </>
        )}
      </div>
    </div>
  );
}
