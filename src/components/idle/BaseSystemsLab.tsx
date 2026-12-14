"use client";

import { useMemo, useRef, useState } from "react";
import { getBaseText } from "@/i18n/base";
import { lab } from "@/i18n/base-lab";
import type { Locale } from "@/i18n/config";
import { MODULES, getModule, type BaseState, type Bonus } from "@/lib/idle/base";
import { previewBase } from "@/lib/idle/base-lab";
import { BaseLabDiagram } from "./BaseLabDiagram";
import "./base-systems-lab.css";

type Props = { state: BaseState; locale: Locale; bonus: Bonus; initialId: string; level: number };
const options = MODULES.filter((def) => def.id !== "core");

export function BaseSystemsLab({ state, locale, bonus, initialId, level }: Props) {
  const t = getBaseText(locale);
  const [first, setFirst] = useState(() => options.some((m) => m.id === initialId) ? initialId : "shipyard");
  const [second, setSecond] = useState("");
  const pair = useRef<HTMLSelectElement>(null);
  const { before, after, items, blocked, reconnected } = useMemo(
    () => previewBase(state, bonus, first, second), [state, bonus, first, second],
  );
  // Suggest a second module only if it actually fits and improves this station.
  const suggestion = useMemo(() => {
    if (blocked || second || after.efficiency >= 1) return;
    for (const id of ["solar", "quarters", "water"]) {
      const trial = previewBase(state, bonus, first, id);
      if (trial.after.efficiency > after.efficiency) return getModule(id);
    }
  }, [state, bonus, first, second, blocked, after.efficiency]);

  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  const percent = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1 });
  const pct = (n: number) => percent.format(n);
  const ratio = (a: number, b: number) => `${a} / ${b}`;
  const resources = [
    { name: t.stats.energy, now: ratio(before.energyProduced, before.energyUsed), next: ratio(after.energyProduced, after.energyUsed), factor: after.powerFactor },
    { name: t.stats.crew, now: ratio(before.housing, before.crewNeeded), next: ratio(after.housing, after.crewNeeded), factor: after.crewFactor },
    { name: t.stats.life, now: ratio(before.lifeCapacity, Math.min(before.housing, before.crewNeeded)), next: ratio(after.lifeCapacity, Math.min(after.housing, after.crewNeeded)), factor: after.lifeFactor },
  ];
  const exact = [...resources.map((r) => r.factor), after.efficiency].every(
    (v) => Math.abs(v * 1000 - Math.round(v * 1000)) < 1e-9,
  );
  const output = [
    { name: t.fleet.slots, now: before.slots, next: after.slots },
    ...(after.shipyards ? [{ name: getModule("shipyard")!.names[locale], now: before.shipyards, next: after.shipyards }] : []),
    { name: t.stats.credits + "/" + t.units.hours, now: before.creditsPerHour, next: after.creditsPerHour },
    { name: t.stats.science + "/" + t.units.hours, now: before.sciencePerHour, next: after.sciencePerHour },
  ];
  const choices = options.map((m) => (
    <option value={m.id} key={m.id}>{m.names[locale]}{level < m.level ? ` · ${t.build.needLevel} ${m.level}` : ""}</option>
  ));
  return (
    <div className="sys-lab">
      <div className="sys-lab__bench">
        <h2>{lab.question[locale]}</h2>
        <p>{lab.info[locale]}</p>
        <div className="sys-lab__choices">
          <label>
            <span><b>A</b> {lab.first[locale]}</span>
            <select value={first} onChange={(e) => setFirst(e.target.value)}>{choices}</select>
          </label>
          <label>
            <span><b>B</b> {lab.second[locale]}</span>
            <select ref={pair} value={second} onChange={(e) => setSecond(e.target.value)}>
              <option value="">{lab.none[locale]}</option>
              {choices}
            </select>
          </label>
        </div>
        <BaseLabDiagram items={items} start={state.items.length} connected={after.connected} />
        {suggestion && (
          <button type="button" onClick={() => { setSecond(suggestion.id); pair.current?.focus(); }}>
            {lab.try[locale]} <strong>+ {suggestion.names[locale]}</strong>
          </button>
        )}
      </div>
      <div className="sys-lab__readout">
        <div role="status" aria-atomic="true" className="sys-lab__headline">
          <span>{t.stats.efficiency}</span>
          <strong>{pct(before.efficiency)} → {pct(after.efficiency)}</strong>
          {blocked && <p>{lab.blocked[locale]}: {getModule(blocked)?.names[locale]}</p>}
          {reconnected > 0 && <p>{lab.linked[locale]}: {reconnected}</p>}
        </div>
        <table aria-label={lab.title[locale]}>
          <thead>
            <tr><th scope="col">{lab.ratio[locale]}</th><th scope="col">{lab.now[locale]}</th><th scope="col">{lab.test[locale]}</th></tr>
          </thead>
          <tbody>
            {resources.map(({ name, now, next, factor }) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                <td>{now}</td>
                <td data-low={factor < 1}>{next} <small>{pct(factor)}</small></td>
              </tr>
            ))}
          </tbody>
          <tbody>
            {output.map(({ name, now, next }) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                <td>{number.format(now)}</td>
                <td>{number.format(next)}</td>
              </tr>
            ))}
            {after.antennas > 0 && (
              <tr><th scope="row">{lab.reward[locale]}</th><td>{pct(before.missionBonus)}</td><td>{pct(after.missionBonus)}</td></tr>
            )}
          </tbody>
        </table>
        <div className="sys-lab__formula">
          {resources.map(({ factor }) => pct(factor)).join(" × ")} {exact ? "=" : "≈"} <strong>{pct(after.efficiency)}</strong>
        </div>
        <details>
          <summary>{lab.math[locale]}</summary>
          <p>{lab.rules[locale]}</p>
          <p>{lab.link[locale]}</p>
        </details>
      </div>
    </div>
  );
}
