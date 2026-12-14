"use client";

import { useId, useState } from "react";
import type { Locale } from "@/i18n/config";
import type { EconomyText } from "@/i18n/economy";
import { enterprisePlan as copy } from "@/i18n/enterprise-plan";
import { COMPANIES, NO_STOCK_OUTPUT, isLocked, type CompanyId, type EconomyState } from "@/lib/idle/economy";
import { branchLimit, BRANCH_CHOICES, planBranches } from "@/lib/idle/enterprise-plan";
import { Ico } from "./eco-icons";
import "./enterprise-planner.css";

type Sign = { emoji: string; color: string };

// A small street assembles as branches are added. The sign and stock crates
// reflect the plan, not the player's actual holdings.
function Street({ sign, count, stock }: { sign: Sign; count: number; stock: boolean }) {
  return (
    <svg className="ep-street" aria-hidden="true" viewBox="0 0 180 72" shapeRendering="crispEdges">
      <path fill="#ffe090" d="M142 6h9v2h3v3h2v8h-2v3h-3v2h-9v-2h-3v-3h-2v-8h2V8h3z" />
      <path fill="#ffd7c3" d="M3 15h8v-2h6v-2h9v2h5v2h9v1H3zM129 16h16v-2h11v1h6v2h-33zM70 6h6V4h9v1h6v2H70z" />
      <path fill="#695980" d="M0 50V26h6v-4h5v4h5v11h7V25h12v8h7V20h6v-3h3v3h4v11h11v-6h10v13h19V27h13v6h11V19h8v-3h2v3h5v10h15v6h11V21h9v6h11v24z" />
      <path fill="#34375b" d="M0 58V33h19v10h15V31h10v7h18V24h8v-2h2v2h3v10h31V23h8v6h4v9h19v-8h11v12h17v-8h15v24z" />
      {[3, 10, 36, 40, 64, 69, 108, 112, 140, 144, 168, 175].map((x) => (
        <path key={x} transform={`translate(${x} 37)`} fill="#ffc48b" d="M0 0h2v3H0zM0 5h2v2H0z" />
      ))}
      <path fill="#737897" d="M0 54h180v18H0z" />
      <path fill="#263454" d="M0 62h180v10H0z" />
      <path stroke="#d7bb94" strokeDasharray="9 8" d="M0 67h180" />
      {[6, 166].map((x) => (
        <g key={x} transform={`translate(${x} 33)`}>
          <path fill="#162233" d="M3 6h2v19H3zM1 24h6v2H1zM0 2h8v7H0zM2 0h4v2H2z" />
          <path fill="#ffec94" d="M2 4h4v3H2z" />
        </g>
      ))}
      {Array.from({ length: count }, (_, i) => (
        <g key={i} transform={`translate(${66 + (i - (count - 1) / 2) * 50} 7)`}>
          <g className="ep-shop">
            <path fill="#121833" d="M0 49h47v3H0zM3 16h41v34H3z" />
            <path fill="#ac6049" d="M35 17l9 4v27h-9z" />
            <path fill="#ebae71" d="M4 20h33v28H4z" />
            <path fill="#223759" d="M6 29h18v16H6zM26 29h9v20h-9z" />
            <path fill="#a3e6ee" d="M7 30h7v10H7zM16 30h7v10h-7zM27 30h7v11h-7z" />
            <path fill="#5893b3" d="M7 30h7v2h-4v4H7zM16 30h7v2h-4v5h-3zM27 30h7v2h-4v5h-3z" />
            <path fill="#fff3ba" d="M5 45h20v2H5zM32 42h2v2h-2zM38 31h4v9h-4z" />
            <path fill="#151f39" d="M1 12h38l7 5v6H1zM0 23h39v6H0z" />
            <path fill={sign.color} d="M2 13h36v8H2zM0 23h39v4H0zM39 14l6 4v3h-6z" />
            <path fill="#fff1ce" d="M2 13h36v1H2zM4 23h5v5H4zM14 23h5v5h-5zM24 23h5v5h-5zM34 23h5v5h-5z" />
            <path fill="#15213d" d="M11 1h18v2h2v15H9V3h2z" />
            <Ico e={sign.emoji} size={16} x={12} y={2} />
            {stock && (
              <g className="ep-crates">
                <path fill="#462945" d="M1 38h9v5h9v8H0v-8h1z" />
                <path fill="#dc8045" d="M2 39h7v4H2zM1 44h7v6H1zM10 44h8v6h-8z" />
                <path fill="#ffdc8a" d="M2 39h7v1H2zM5 39h1v3H5zM1 44h7v1H1zM4 44h1v3H4zM10 44h8v1h-8zM13 44h2v3h-2z" />
              </g>
            )}
          </g>
        </g>
      ))}
    </svg>
  );
}

type Props = {
  locale: Locale;
  t: EconomyText;
  state: EconomyState;
  now: number;
  learning: number;
  m: (value: number) => string;
  signs: Record<CompanyId, Sign>;
};

export function EnterprisePlanner({ locale, t, state, now, learning, m, signs }: Props) {
  const titleId = useId();
  const [chosen, setChosen] = useState<CompanyId>("bakery");
  const [quantity, setQuantity] = useState(1);
  const [stock, setStock] = useState(true);
  const available = COMPANIES.filter(({ id }) => !isLocked(state, "company", id) && branchLimit(state, id) > 0);
  const id = available.find((c) => c.id === chosen)?.id ?? available[0]?.id;
  if (!id) return null;
  const limit = branchLimit(state, id);
  const count = Math.min(quantity, limit);
  const plan = planBranches(state, now, learning, id, count, stock);
  if (!plan) return null;
  const signed = (n: number) => (Math.round(n) > 0 ? "+" : "") + m(n);
  const row = (label: string, value: string) => <div><dt>{label}</dt><dd>{value}</dd></div>;

  return (
    <details className="eco-plan" open>
      <summary>
        <span id={titleId}>{copy.title[locale]}</span>
        <span>{copy.preview[locale]}</span>
      </summary>
      <div className="ep-body">
        <div className="ep-inputs">
          <Street key={id} sign={signs[id]} count={count} stock={stock} />
          <label>
            {copy.industry[locale]}
            <select value={id} onChange={(e) => {
              setChosen(e.target.value as CompanyId);
              setQuantity(1);
            }}>
              {available.map((c) => <option key={c.id} value={c.id}>{t.companies[c.id]}</option>)}
            </select>
          </label>
          <fieldset>
            <legend>{copy.branches[locale]}</legend>
            {BRANCH_CHOICES.map((n) => (
              <button key={n} type="button" aria-pressed={count === n} disabled={n > limit} onClick={() => setQuantity(n)}>
                +{n}
              </button>
            ))}
          </fieldset>
          <label className="ep-stock">
            <input type="checkbox" checked={stock} onChange={(e) => setStock(e.target.checked)} />
            {copy.stock[locale]}
          </label>
        </div>
        <div className="ep-report" role="status" aria-labelledby={titleId} aria-atomic="true">
          <dl>
            {row(copy.branches[locale], m(plan.branches))}
            {row(t.detail.stockTitle, m(plan.supplies))}
            {row(copy.upfront[locale], m(plan.upfront))}
          </dl>
          <p>{copy.delta[locale]}</p>
          <dl>
            {row(copy.revenue[locale], signed(plan.revenue))}
            {row(copy.cost[locale], signed(plan.costs))}
            {row(t.detail.net, signed(plan.profit))}
          </dl>
          {plan.empty && <p className="ep-warning">{t.detail.stockEmpty.replace("{p}", String(NO_STOCK_OUTPUT * 100))}</p>}
          <p className="ep-result">
            {plan.years === null ? copy.loss[locale] : (
              <>{copy.payback[locale]} <strong>≈ {plan.years.toLocaleString(t.numberLocale, { maximumFractionDigits: 2 })}</strong></>
            )}
          </p>
          <p className="ep-lesson">{copy.lesson[locale]}</p>
        </div>
      </div>
    </details>
  );
}
