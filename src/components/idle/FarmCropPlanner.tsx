import { memo, useState, type ReactNode } from "react";
import { useExitPresence } from "@/lib/use-exit-presence";
import type { Locale } from "@/i18n/config";
import { getFarmText } from "@/i18n/farm";
import { farmPlanner as text } from "@/i18n/farm-planner";
import { CROPS, cropDef, growMs, levelFromXp, type CropId, type FarmState } from "@/lib/idle/farm";
import { planHarvests } from "@/lib/idle/farm-planner";
import type { CropStage } from "./FarmCropArt";
import "./farm-planner.css";

type Props = {
  state: FarmState;
  seed: CropId;
  bonus: number;
  locale: Locale;
  onSelect: (id: CropId) => void;
  renderCrop: (id: CropId, stage: CropStage) => ReactNode;
  formatTime: (ms: number, labels: ReturnType<typeof getFarmText>) => string;
};

export const FarmCropPlanner = memo(function FarmCropPlanner(props: Props) {
  const [open, setOpen] = useState(false);
  const presence = useExitPresence(open ? props : null);
  return (
    <details className="farm-plan" onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary>{text.title[props.locale]}</summary>
      {presence.value && <div inert={presence.closing || undefined} aria-hidden={presence.closing || undefined}>
        <Comparison {...presence.value} />
      </div>}
    </details>
  );
});

// When the disclosure closes, keep the last rendered comparison until the
// native details content has faded, without recomputing from live farm state.
const Comparison = memo(function Comparison({ state, seed, bonus, locale, onSelect, renderCrop, formatTime }: Props) {
  const t = getFarmText(locale);
  const [picks, setPicks] = useState<[CropId, CropId]>([seed, seed === "wheat" ? "carrot" : "wheat"]);
  const [repeat, setRepeat] = useState(false);
  const level = levelFromXp(state.xp);
  const available = CROPS.filter((crop) => crop.level <= level);
  // A refresh may roll back a level and lock a previously previewed crop.
  const a = available.find((crop) => crop.id === picks[0]) ?? available.find((crop) => crop.id === seed) ?? cropDef("wheat");
  const b = available.find((crop) => crop.id === picks[1] && crop.id !== a.id)
    ?? cropDef(a.id === "wheat" ? "carrot" : "wheat");
  const slower = a.minutes > b.minutes ? a : b;
  const period = formatTime(growMs(slower.id, bonus), t);
  const plans = [a, b].map((crop) => planHarvests(state, crop.id, bonus, repeat ? slower.id : crop.id));
  const largest = Math.max(1, ...plans.map((plan) => plan.profit));
  const number = (value: number) => value.toLocaleString(locale);

  return (
    <div className="farm-plan-body">
      <p>{text.hint[locale]}</p>
      <div className="farm-plan-modes" role="group" aria-label={text.title[locale]}>
        <button className="btn-bouncy" type="button" aria-pressed={!repeat} onClick={() => setRepeat(false)}>{text.one[locale]}</button>
        <button className="btn-bouncy" type="button" aria-pressed={repeat} onClick={() => setRepeat(true)}>{text.same[locale]} · {period}</button>
      </div>
      {repeat && <p>{text.repeat[locale]}</p>}
      <strong className="farm-plan-rule">{text.rule[locale]} ({t.coins.toLocaleLowerCase(locale)})</strong>
      <div className="farm-plan-pair">
        {[a, b].map((crop, index) => {
          const plan = plans[index];
          const chosen = seed === crop.id;
          const affordable = state.coins >= plan.firstSeed;
          const other = index ? a : b;
          return (
            <div className="farm-plan-card" key={index}>
              <select
                aria-label={`${text.crop[locale]} ${index ? "B" : "A"}`}
                value={crop.id}
                onChange={(event) => {
                  const picked = available.find((entry) => entry.id === event.target.value);
                  if (picked) setPicks(index ? [a.id, picked.id] : [picked.id, b.id]);
                }}
              >
                {available.map((entry) => (
                  <option value={entry.id} disabled={entry.id === other.id} key={entry.id}>{entry.names[locale]}</option>
                ))}
              </select>
              <div className="farm-plan-stages" aria-hidden="true">
                {([1, 2, 3] as const).map((stage) => <span key={`${crop.id}-${stage}`}>{renderCrop(crop.id, stage)}</span>)}
              </div>
              <div className="farm-plan-numbers" aria-live="polite" aria-atomic="true">
                <span className="sr-only">{crop.names[locale]}: </span>
                <span>{t.growing.replace("{t}", formatTime(plan.duration, t))} · {text.cycles[locale]}: <b>{number(plan.count)}</b></span>
                <strong>{number(plan.sales)} − {number(plan.cost)} = <b>{number(plan.profit)}</b></strong>
                <span className="farm-plan-bar" aria-hidden="true"><span style={{ width: `${100 * plan.profit / largest}%` }} /></span>
                {plan.firstSeed === 0 && <span>{text.free[locale]}</span>}
                {!affordable && (
                  <span className="farm-plan-shortfall">{text.shortfall[locale]}: {number(plan.firstSeed - state.coins)}</span>
                )}
              </div>
              <button
                className="btn-bouncy" type="button" aria-pressed={chosen} disabled={!affordable && !chosen}
                aria-label={`${chosen ? text.selected[locale] : text.use[locale]} · ${crop.names[locale]}`}
                onClick={() => onSelect(crop.id)}
              >
                {chosen ? `✓ ${text.selected[locale]}` : text.use[locale]}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
});
