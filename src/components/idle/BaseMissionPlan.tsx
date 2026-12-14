"use client";

import Link from "next/link";
import { formatDuration, getBaseText } from "@/i18n/base";
import { missionText as m } from "@/i18n/base-milestones";
import type { Locale } from "@/i18n/config";
import { DESTINATIONS, missionDurationMs } from "@/lib/idle/base";
import { planMission, type MissionInputs, type MissionPlan } from "@/lib/idle/base-milestones";
import { xpForLevel } from "@/lib/progression";
import "./base-mission-plan.css";

type Tab = "build" | "fleet" | "map" | "codex";
type Options = { moduleId?: string; destId?: string };
type Props = MissionInputs & {
  locale: Locale;
  onNavigate: (tab: Tab, options: Options) => void;
};

type Guidance = { text: string; tab: Tab | "courses" | null; options?: Options };

// Tlačítko pouze přepíná pohled. Výběr, cenu i potvrzení vždy řeší původní ovladače.
function guidance(plan: MissionPlan, locale: Locale, now: number): Guidance {
  const t = getBaseText(locale);
  const fmt = (n: number) => n.toLocaleString(locale);
  if (plan.done) return { text: m.complete[locale], tab: "codex" };
  const { task, dest } = plan;
  const map = { tab: "map", options: { destId: dest.id } } as const;
  const credits = (n: number) => `${t.stats.credits}: ${fmt(n)}`;
  const science = (n: number) => `${t.stats.science}: ${fmt(n)}`;
  switch (task.kind) {
    case "level": {
      const gate = `${t.build.needLevel} ${task.level} (${fmt(xpForLevel(task.level))} ${m.totalXp[locale]})`;
      const later = task.launchLevel > task.level
        ? ` · ${m.launch[locale]}: ${t.build.needLevel.toLocaleLowerCase(locale)} ${task.launchLevel} (${fmt(xpForLevel(task.launchLevel))} ${m.totalXp[locale]})`
        : "";
      return { text: `${m.learn[locale]} ${gate}${later}`, tab: "courses" };
    }
    case "points":
      return { text: `${m.missing[locale]} · ${t.stats.points}: ${fmt(task.gap)}`, tab: "courses" };
    case "reconnect":
      return { text: `${task.module.names[locale]} · ${m.reconnect[locale]}`, tab: "build" };
    case "place": {
      const total = task.starterCost ? ` · ${m.starter[locale]}: ${fmt(task.starterCost)}` : "";
      return { text: `${m.attach[locale]} ${credits(task.module.cost)}${total}`, tab: "build", options: { moduleId: task.module.id } };
    }
    case "credits": {
      const short = `${m.missing[locale]} · ${credits(task.gap)}`;
      if (task.via) return { text: `${short} · ${m.repeat[locale]}: ${task.via.names[locale]}`, tab: "map", options: { destId: task.via.id } };
      return { text: short, tab: task.module ? "build" : "fleet", options: task.module ? { moduleId: task.module.id } : undefined };
    }
    case "construct": {
      const points = task.ship.pointsCost ? ` · ${t.stats.points}: ${fmt(task.ship.pointsCost)}` : "";
      return { text: `${t.fleet.buildShip} · ${credits(task.ship.cost)}${points} · ${task.ship.buildMinutes} ${t.units.minutes}`, tab: "fleet" };
    }
    case "building":
      return { text: `${t.fleet.building} · ${formatDuration(task.until - now, t.units)}`, tab: "fleet" };
    case "science":
      return { text: `${m.repeat[locale]}: ${task.via.names[locale]}`, tab: "map", options: { destId: task.via.id } };
    case "research":
      return { text: `${t.map.research} · ${science(dest.researchCost)}`, ...map };
    case "launch":
      return { text: `${t.fleet.send} · ${task.ship.names[locale]} · ${formatDuration(missionDurationMs(dest, task.ship), t.units)}`, ...map };
    case "travel":
      return { text: `${t.fleet.returnsIn} ${formatDuration(task.until - now, t.units)}`, ...map };
    case "collect":
      return { text: `${t.fleet.collect} (${task.count}) · ${credits(task.credits)} · ${science(task.science)}`, tab: "fleet" };
    case "debrief":
      return { text: `${m.correct[locale]} · ${science(task.science)}`, tab: null };
  }
}

export function BaseMissionPlan({ locale, onNavigate, ...inputs }: Props) {
  const t = getBaseText(locale);
  const plan = planMission(inputs);
  const { tab, options, text } = guidance(plan, locale, inputs.now);
  const labels = {
    berth: t.fleet.slots, yard: t.fleet.needShipyard, ship: t.fleet.buildShip,
    research: m.research[locale], launch: m.launch[locale], travel: t.map.travel,
    collect: m.claim[locale], debrief: m.question[locale],
  };
  const current = plan.done ? -1 : plan.steps.findIndex((s) => !s.done);
  return (
    <section className="base-flight-plan" aria-label={m.plan[locale]}>
      <div className="base-flight-plan__content">
        <h2>
          <span>{m.plan[locale]}</span>
          {!plan.done && <strong>{plan.dest.names[locale]}</strong>}
          <span>{t.codex.worlds} {plan.visited}/{DESTINATIONS.length}</span>
        </h2>
        {!plan.done && (
          <ol role="list">
            {plan.steps.map(({ phase, done, names }, index) => (
              <li key={phase} aria-current={index === current ? "step" : undefined} data-done={done}>
                <span aria-hidden="true">{done ? "✓" : index + 1}</span>
                {names?.[locale] ?? labels[phase]}
                {done && <span className="sr-only"> · {m.done[locale]}</span>}
              </li>
            ))}
          </ol>
        )}
        <p>{text}{!plan.done && plan.scienceGap > 0 && <strong> · {t.map.needScience}: {plan.scienceGap.toLocaleString(locale)}</strong>}</p>
      </div>
      {tab === null ? null : tab === "courses" ? (
        <Link className="base-flight-plan__go" href={`/${locale}/kurzy`}>{m.courses[locale]} <span aria-hidden="true">→</span></Link>
      ) : (
        <button className="base-flight-plan__go" type="button" onClick={() => onNavigate(tab, options ?? {})}>
          {t.tabs[tab]} <span aria-hidden="true">→</span>
        </button>
      )}
    </section>
  );
}
