"use client";

import { useId } from "react";
import { fillTokens, getCityText } from "@/i18n/city";
import { schoolBusText } from "@/i18n/city-school-bus";
import type { Locale } from "@/i18n/config";
import type { SchoolBusPlan } from "@/lib/idle/city-bus";
import { Ico } from "./eco-icons";
import "./city-school-bus.css";

type CitySchoolBusProps = {
  locale: Locale;
  level: number;
  plan: SchoolBusPlan;
  showRoute: boolean;
  onShowRouteChange: (show: boolean) => void;
};

export function CitySchoolBus({ locale, level, plan, showRoute, onShowRouteChange }: CitySchoolBusProps) {
  const titleId = useId();
  const t = schoolBusText[locale];
  const { cats } = getCityText(locale);
  const status = level < 2 ? "locked" : plan.status;
  const canShowRoute = status !== "locked" && Boolean(
    status === "running" || plan.origin || plan.destination || plan.gap,
  );

  // Only count the distinct stops picked for this line, never unrelated city stops.
  const stops = Number(Boolean(plan.origin)) + Number(Boolean(plan.destination));
  const stopCount = fillTokens(t.stops, { n: stops });
  const steps: Record<typeof status, [string, string]> = {
    locked: [t.unlock, t.intro],
    "no-homes": [cats.housing, t.house],
    "no-school": [cats.service, t.school],
    "need-stops": [stopCount, `${cats.transport} · ${plan.origin ? t.nearSchool : t.nearHouse}`],
    disconnected: [t.disconnected, showRoute && plan.gap ? t.repair : t.reconnect],
    running: [t.running, fillTokens(t.homesServed, { n: plan.homesServed.toLocaleString(locale) })],
  };
  const [stage, hint] = steps[status];

  return (
    <section className="city-school-bus" aria-labelledby={titleId} data-route-status={status}>
      <div className="city-school-bus__copy">
        <h2 className="city-school-bus__title" id={titleId}>
          <Ico e="🚌" size="1.5em" />
          {t.title}
        </h2>
        <p className="city-school-bus__next" role="status" aria-atomic="true">
          <strong>{stage}</strong>{" "}
          {hint}
        </p>
      </div>
      {canShowRoute && (
        <button
          type="button"
          className="city-school-bus__toggle"
          aria-pressed={showRoute}
          onClick={() => onShowRouteChange(!showRoute)}
        >
          <span aria-hidden="true" className="city-school-bus__switch" />
          {t.overlay}
        </button>
      )}
    </section>
  );
}
