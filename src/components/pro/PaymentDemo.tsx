"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import type { BuilderText } from "@/i18n/pro-builder";
import { checkoutPrice, type CheckoutPlan } from "@/lib/pro-checkout";
import { useExitPresence } from "@/lib/use-exit-presence";
import { PRO_ITEMS } from "@/lib/pro-prices";
import { ProPixelIcon } from "@/components/pro/ProPixelIcon";
import Image from "next/image";

type Initial = { plan: CheckoutPlan; yearly: boolean; selected: string[] };
const TIERS = ["individual", "family", "school"] as const;

function PlanIcon({ tier }: { tier: typeof TIERS[number] }) {
  return <Image className="ps-icon" src={`/home/pro-${tier}-badge.webp`} width={40} height={24} alt="" unoptimized />;
}

export function PaymentDemo({ t, cs, initial }: { t: BuilderText; cs: boolean; initial: Initial }) {
  const [selected, setSelected] = useState(initial.selected);
  const [yearly, setYearly] = useState(initial.yearly);
  const [plan, setPlan] = useState(initial.plan);
  const [checkout, setCheckout] = useState<number | null>(null);
  const checkoutSequence = useRef(0);
  const { value: retainedCheckout } = useExitPresence(checkout);
  const [finished, setFinished] = useState(false);
  const checkoutTitle = useRef<HTMLHeadingElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const dialogTitle = useId();
  const titleId = useId();
  const comparisonId = useId();
  const comparisonScroll = useRef<HTMLDivElement>(null);
  const comparisonTable = useRef<HTMLTableElement>(null);
  const [comparisonClipped, setComparisonClipped] = useState(false);

  useEffect(() => {
    const scroller = comparisonScroll.current;
    const table = comparisonTable.current;
    if (!scroller || !table) return;
    const measure = () => setComparisonClipped(scroller.scrollWidth > scroller.clientWidth + 1);
    const observer = new ResizeObserver(measure);
    observer.observe(scroller);
    observer.observe(table);
    return () => observer.disconnect();
  }, []);

  function jumpToPlan(index: number) {
    const scroller = comparisonScroll.current;
    const headers = comparisonTable.current?.tHead?.rows[0]?.cells;
    const featureColumn = headers?.[0];
    const planColumn = headers?.[index + 1];
    if (!scroller || !featureColumn || !planColumn) return;
    setPlan(TIERS[index]);
    scroller.scrollLeft = index === 0 ? 0 :
      scroller.scrollLeft + planColumn.getBoundingClientRect().left -
      featureColumn.getBoundingClientRect().right;
  }
  const annual = plan === "school" || yearly;
  const price = checkoutPrice(plan, selected, annual);
  const customPrice = checkoutPrice("custom", selected, yearly);
  const canContinue = plan !== "custom" || selected.length > 0;
  const money = (n: number) => `${new Intl.NumberFormat(cs ? "cs-CZ" : "en-GB").format(n)} Kč`;
  const names = cs ? { individual: "Jednotlivec", family: "Rodina", school: "Škola", custom: "Vlastní výbava" } : { individual: "Individual", family: "Family", school: "School", custom: "Custom toolkit" };
  const subtitles = cs ? ["Pro jeden účet", "Až pro 5 členů rodiny", "Pro žáky vybrané školy"] : ["For one account", "For up to 5 family members", "For pupils of your school"];
  const perks = cs ? [
    ["AI doučování krok za krokem", "Plán až na 15 minut denně", "Testy nanečisto a sešit chyb"],
    ["Vše z tarifu Jednotlivec", "Rodinné souboje", "Plán na prázdniny"],
    ["PRO pro žáky školy", "Mapa mezer celé třídy", "Různé verze testů pro žáky"],
  ] : [
    ["Step-by-step AI tutoring", "Up to 15 minutes a day", "Mock exams and mistake review"],
    ["All Individual tools", "Family challenges", "Holiday study plan"],
    ["PRO for school pupils", "Class learning gap map", "Multiple versions of a test"],
  ];
  const billingPeriod = (tier: typeof TIERS[number]) => tier === "school" || yearly ? t.yearly : t.monthly;
  const comparison = [
    { label: cs ? "Pro koho" : "Who it’s for", values: subtitles },
    { label: cs ? "Období" : "Billing period", values: TIERS.map(billingPeriod) },
    { label: cs ? "Orientační cena" : "Indicative price", values: TIERS.map(tier => money(checkoutPrice(tier, [], tier === "school" || yearly))) },
    { label: cs ? "Hlavní výhody" : "Highlights", values: perks },
  ];

  const openCheckout = (nextPlan: CheckoutPlan) => {
    setPlan(nextPlan);
    setFinished(false);
    setCheckout(++checkoutSequence.current);
    dialog.current?.showModal();
  };
  const toggleFeature = (id: string) => {
    setPlan("custom");
    setSelected(previous => previous.includes(id) ? previous.filter(item => item !== id) : [...previous, id]);
  };
  return <div className="ps-content">
    <header className="ps-intro">
      <h1 id={titleId}>
        <svg aria-hidden="true" viewBox="0 0 24 20" fill="currentColor" shapeRendering="crispEdges">
          <path d="M1 4h3v2h2v2h2V5h2V2h1V0h2v2h1v3h2v3h2V6h2V4h3v5h-1v4h-1v2H3v-2H2V9H1zM3 16h18v3H3z" />
          <path fill="#fff5bf" d="M1 4h3v3H1zM11 0h2v3h-2zM20 4h3v3h-3zM3 16h18v1H3z" />
          <path fill="#ec703c" d="M11 8h2v1h1v3h-1v1h-2v-1h-1V9h1zM3 18h18v1H3z" />
        </svg>
        <span>Učíme<strong>PRO</strong></span>
      </h1>
      <p className="ps-subtitle">{cs ? "Od první nápovědy po zkoušku nanečisto. Vyber si tarif pro sebe, rodinu nebo školu." : "From the first hint to a mock exam. Pick a plan for yourself, your family or your school."}</p>
      <p className="ps-notice">{cs ? "Ukázka tarifů · Prodej zatím není spuštěný" : "Plan preview · Purchases are not available yet"}</p>
    </header>

    <div className="ps-period" role="group" aria-label={cs ? "Období tarifu" : "Plan period"}>
      {[false, true].map(value => (
        <button key={String(value)} type="button" aria-pressed={yearly === value} onClick={() => setYearly(value)}>
          {value ? t.yearly : t.monthly}
          {value && <span>{cs ? "2 měsíce zdarma" : "2 months free"}</span>}
        </button>
      ))}
    </div>

    <div className="ps-cards" role="group" aria-labelledby={titleId}>
      {TIERS.map((tier, index) => {
        const active = tier === plan;
        const showAnnual = tier === "school" || yearly;
        const action = active ? (cs ? "Zkusit demo" : "Try demo") : (cs ? "Vybrat tarif" : "Choose plan");
        const amount = money(checkoutPrice(tier, [], showAnnual));
        const period = showAnnual ? (cs ? "rok" : "year") : (cs ? "měsíc" : "month");
        return (
          <article className={`ps-frame ps-tier ps-tier-${tier} ${active ? "is-selected" : ""}`} key={tier}>
            <div className="ps-tier-inner">
              <div className="ps-world" aria-hidden="true">
                <Image src={`/home/pro-${tier}.webp`} alt="" fill unoptimized />
                <svg className="ps-clouds" viewBox="0 0 180 92" preserveAspectRatio="none" shapeRendering="crispEdges">
                  <path fill="#fff7df" d="M0 29h7v-4h5v-3h10v3h6v4h7v2H0zm140 14h6v-4h8v-4h8v3h4v3h8v4h-34z" />
                  <path fill="#e1d7ff" d="M4 31h25v2H4zm141 14h22v2h-22z" />
                </svg>
              </div>
              {active && <span className="ps-selected">✓ {cs ? "Vybráno" : "Selected"}</span>}
              <h2><PlanIcon tier={tier} />{names[tier]}</h2>
              <p className="ps-tier-subtitle">{subtitles[index]}</p>
              <div className="ps-tier-price">
                <p><strong>{amount}</strong><span> / {period}</span></p>
                <small>{tier === "school" ? (cs ? "Pouze roční tarif" : "Annual plan only") : showAnnual
                  ? `${cs ? "Ušetříš" : "Save"} ${money(checkoutPrice(tier, [], false) * 2)} / ${period}`
                  : `${money(checkoutPrice(tier, [], true))} / ${cs ? "rok" : "year"}`}</small>
              </div>
              <ul className="ps-perks">{perks[index].map(perk => <li key={perk}>{perk}</li>)}</ul>
              <span className="ps-tier-action" aria-hidden="true">{action} →</span>
            </div>
            <button type="button" className="ps-tier-hit" aria-pressed={active}
              aria-label={`${action} · ${names[tier]} · ${amount} / ${period}`}
              aria-haspopup={active ? "dialog" : undefined}
              onClick={() => active ? openCheckout(tier) : setPlan(tier)} />
          </article>
        );
      })}
    </div>

    <aside className="ps-frame ps-summary" aria-label={cs ? "Tvůj výběr" : "Your selection"}>
      <div className="ps-summary-inner">
        <div>
          <span className="ps-demo">{cs ? "Platební demo" : "Payment demo"}</span>
          <p>{cs ? "Ceny jsou orientační. Zatím nelze nic koupit." : "Indicative prices. Purchases are not available yet."}</p>
        </div>
        <div className="ps-total" aria-live="polite" aria-atomic="true">
          <p>{names[plan]} · {annual ? t.yearly : t.monthly}{plan === "custom" && ` (${selected.length})`}</p>
          <strong>{canContinue ? money(price) : t.pick}</strong>
        </div>
        <button type="button" disabled={!canContinue} className="ps-button ps-button-gold" onClick={() => openCheckout(plan)}>
          {cs ? "Vyzkoušet platbu" : "Try a demo payment"} →
        </button>
      </div>
    </aside>

    <details className="ps-comparison ps-frame">
      <summary>{cs ? "Porovnat tarify" : "Compare plans"} <span aria-hidden>+</span></summary>
      {comparisonClipped && <div className="ps-comparison-nav">
        <p id={`${comparisonId}-hint`}>{cs ? "Posuň tabulku do strany nebo vyber tarif." : "Scroll the table sideways or select a plan."}</p>
        <div role="group" aria-label={cs ? "Přejít na tarif" : "Jump to a plan"}>
          {TIERS.map((tier, index) => <button key={tier} type="button" aria-controls={comparisonId} aria-pressed={tier === plan} onClick={() => jumpToPlan(index)}>{names[tier]}</button>)}
        </div>
      </div>}
      <div ref={comparisonScroll} id={comparisonId} className="ps-comparison-scroll" role="region" aria-label={cs ? "Porovnání tarifů" : "Plan comparison"} aria-describedby={comparisonClipped ? `${comparisonId}-hint` : undefined} tabIndex={0}>
        <table ref={comparisonTable}>
          <thead><tr><td />{TIERS.map(tier => <th key={tier} scope="col" data-selected={tier === plan}>
            <button type="button" aria-pressed={tier === plan} onClick={() => setPlan(tier)}><PlanIcon tier={tier} />{names[tier]}</button>
            {tier === plan && <span className="ps-comparison-selected">{cs ? "Vybráno" : "Selected"}</span>}
          </th>)}</tr></thead>
          <tbody>{comparison.map(row => <tr key={row.label}>
            <th scope="row">{row.label}</th>
            {row.values.map((value, index) => <td key={TIERS[index]} data-selected={TIERS[index] === plan}>{Array.isArray(value) ? <ul>{value.map(perk => <li key={perk}>{perk}</li>)}</ul> : value}</td>)}
          </tr>)}</tbody>
        </table>
      </div>
    </details>

    <section className="ps-builder" aria-labelledby={`${titleId}-builder`}>
      <header><h2 id={`${titleId}-builder`}>{cs ? "Poskládej si vlastní PRO" : "Build your own PRO"}</h2><p>{cs ? "Vyber jen funkce, které využiješ." : "Choose only the features you need."}</p></header>
      <div className="ps-features">{PRO_ITEMS.map(item => <label className={`ps-feature ${selected.includes(item.id) ? "is-on" : ""}`} key={item.id}>
        <input type="checkbox" checked={selected.includes(item.id)} onChange={() => toggleFeature(item.id)} />
        <span><ProPixelIcon name={item.icon} /><span className="ps-feature-title">{t.items[item.id].title}</span><span className="ps-feature-hint">{t.items[item.id].text}</span><span className="ps-feature-price">{money(item.price * (yearly ? 10 : 1))}<small> / {yearly ? (cs ? "rok" : "year") : (cs ? "měsíc" : "month")}</small></span></span>
      </label>)}</div>
      <div className="ps-builder-total"><p aria-live="polite" aria-atomic="true">{cs ? "Tvůj výběr:" : "Your toolkit:"} <strong>{money(customPrice)}</strong><span> / {yearly ? (cs ? "rok" : "year") : (cs ? "měsíc" : "month")}</span></p><small>{cs ? "Celé PRO nejvýše 200 Kč měsíčně. Ročně za cenu 10 měsíců." : "Full PRO capped at 200 Kč monthly. Annual price equals 10 months."}</small>
        <button type="button" className="ps-button ps-button-outline" disabled={!selected.length} onClick={() => openCheckout("custom")}>{cs ? "Vyzkoušet platbu" : "Try a demo payment"}<span aria-hidden="true"> →</span></button></div>
    </section>
    <p className="ps-free">{cs ? "Kurzy, body, kolo štěstí a rodičovský panel zůstávají zdarma." : "Courses, points, the wheel of fortune and the parent panel stay free."}</p>

    <dialog
      ref={dialog}
      className="ps-dialog"
      aria-labelledby={dialogTitle}
      onClose={(event) => { if (!event.currentTarget.open) setCheckout(null); }}
      onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}
    >
      <div className="ps-dialog-inner">
        <header className="ps-checkout-header">
          <span className="ps-demo">{cs ? "PLATEBNÍ DEMO" : "PAYMENT DEMO"}</span>
          <button className="ps-dialog-close" type="button" aria-label={cs ? "Zavřít" : "Close"} onClick={() => dialog.current?.close()}>×</button>
        </header>
        <h2 id={dialogTitle} ref={checkoutTitle} tabIndex={-1}>
          {finished ? (cs ? "Zkušební platba proběhla" : "Demo payment complete") : (cs ? "Zkušební platba kartou" : "Demo card payment")}
        </h2>
        <div className="ps-checkout-layout">
          <div className="ps-checkout-summary">
            <p className="ps-checkout-caption">{cs ? "Souhrn tarifu" : "Plan summary"}</p>
            <p className="ps-dialog-plan">{names[plan]}</p>
            {plan === "custom" && <ul>{PRO_ITEMS.filter(item => selected.includes(item.id)).map(item => <li key={item.id}>{t.items[item.id].title}</li>)}</ul>}
            <p className="ps-dialog-price">{money(price)}</p>
            <p className="ps-checkout-caption">{annual ? t.perYear : t.perMonth} · {cs ? "orientační cena" : "indicative price"}</p>
          </div>
          {finished ? (
            <div className="ps-checkout-result">
              <span className="ps-checkout-check" aria-hidden="true">✓</span>
              <p>{cs ? "Simulace byla úspěšná. Nic se nestrhlo a předplatné se neaktivovalo." : "The simulation succeeded. No charge was made and no subscription was activated."}</p>
              <button type="button" className="ps-button ps-button-gold" onClick={() => dialog.current?.close()}>{cs ? "Zpět k tarifům" : "Back to plans"}</button>
            </div>
          ) : retainedCheckout !== null && (
            <DemoCardForm key={retainedCheckout} cs={cs} onSuccess={() => {
              setFinished(true);
              requestAnimationFrame(() => checkoutTitle.current?.focus());
            }} />
          )}
        </div>
      </div>
    </dialog>
  </div>;
}

const DEMO_CARDS = { success: "4242 4242 4242 4242", decline: "4000 0000 0000 0002" };
type CardScenario = keyof typeof DEMO_CARDS;

function DemoCardForm({ cs, onSuccess }: { cs: boolean; onSuccess: () => void }) {
  const [scenario, setScenario] = useState<CardScenario | null>(null);
  const [declined, setDeclined] = useState(false);
  const hintId = useId();

  function fillCard(next: CardScenario) {
    setScenario(next);
    setDeclined(false);
  }

  function simulatePayment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (scenario === "success") onSuccess();
    if (scenario === "decline") setDeclined(true);
  }

  return (
    <form className="ps-checkout-form" method="dialog" autoComplete="off" onSubmit={simulatePayment}>
      <p className="ps-checkout-hint" id={hintId}>{cs ? "Vyber jednu z testovacích karet pro simulaci." : "Choose one of the preset test cards to simulate payment."}</p>
      <div className="ps-checkout-samples">
        <button type="button" aria-pressed={scenario === "success"} onClick={() => fillCard("success")}>{cs ? "Vyplnit testovací kartu" : "Fill test card"}</button>
        <button type="button" aria-pressed={scenario === "decline"} onClick={() => fillCard("decline")}>{cs ? "Použít kartu pro zamítnutí" : "Use a decline test card"}</button>
      </div>
      <label>
        {cs ? "Jméno na kartě" : "Name on card"}
        <input readOnly value={scenario ? "Demo Student" : ""} placeholder="Demo Student" />
      </label>
      <label>
        {cs ? "Číslo karty" : "Card number"}
        <input readOnly value={scenario ? DEMO_CARDS[scenario] : ""} placeholder={DEMO_CARDS.success} aria-describedby={hintId} />
      </label>
      <div className="ps-checkout-fields">
        <label>
          {cs ? "Platnost (MM/RR)" : "Expiry (MM/YY)"}
          <input readOnly value={scenario ? "12/39" : ""} placeholder="12/39" />
        </label>
        <label>
          CVC
          <input readOnly value={scenario ? "123" : ""} placeholder="123" />
        </label>
      </div>
      {declined && <p className="ps-checkout-error" role="alert">
        {cs ? "Zkušební platba byla zamítnuta. Pro úspěšný pokus vyplň běžnou testovací kartu." : "The demo payment was declined. Fill the standard test card to try a successful payment."}
      </p>}
      <button type="submit" disabled={!scenario} className="ps-button ps-button-gold">{cs ? "Simulovat platbu" : "Simulate payment"}</button>
    </form>
  );
}
