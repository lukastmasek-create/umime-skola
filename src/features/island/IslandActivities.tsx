"use client";

import { useState } from "react";
import { GROWTH_TARGET, MAX_GUARDIAN_HP, MAX_PLAYER_HP, MAX_RESOURCE, RECIPES, getGuardianIntent } from "./engine";
import { getIslandQuestion, getQuestionLevel, getRecommendedSubject, SUBJECTS } from "./questions";
import { IslandIcon, type IslandIconName } from "./IslandIcon";
import { IslandPuzzles } from "./IslandPuzzles";
import type { Difficulty, IslandAction, IslandQuestion, IslandState, LocationId, Resource } from "./types";
import { UI } from "./ui-text";

export type IslandAct = (action: IslandAction) => Promise<boolean>;
type ActivityProps = { state: IslandState; busy: boolean; act: IslandAct; onTravel: (id: LocationId) => void; onClose: () => void };

export const LOCATION_ICONS: Record<LocationId, IslandIconName> = { camp: "camp", archive: "book", garden: "seeds", quarry: "crystal", workshop: "forge", guardian: "shield", observatory: "puzzle", beacon: "beacon" };
export const RESOURCE_ICONS: Record<Resource, IslandIconName> = { sparks: "spark", wood: "wood", crystal: "crystal", herbs: "herbs", seeds: "seeds" };

export function ResourceAmount({ resource, value, missing = false }: { resource: Resource; value: number; missing?: boolean }) {
  return <span className={`island-resource-amount${missing ? " is-missing" : ""}`} title={UI.resourceNames[resource]}><IslandIcon name={RESOURCE_ICONS[resource]} size={17} /><span>{value}</span><span className="island-sr-only"> {UI.resourceNames[resource]}</span></span>;
}

function LearnShortcut({ onTravel }: Pick<ActivityProps, "onTravel">) {
  return <button type="button" className="island-text-button" onClick={() => onTravel("archive")}><IslandIcon name="book" size={18} />{UI.learn}<IslandIcon name="arrow" size={16} /></button>;
}

function Knowledge({ state, busy, act }: ActivityProps) {
  const [feedback, setFeedback] = useState<{ question: IslandQuestion; chosen: number; level: Difficulty } | null>(null);
  const question = feedback?.question ?? getIslandQuestion(state);
  const recommended = getRecommendedSubject(state);
  const subject = SUBJECTS.find((entry) => entry.id === question.subject);

  async function answer(option: number) {
    if (busy || feedback) return;
    if (await act({ type: "answer", questionId: question.id, option })) setFeedback({ question, chosen: option, level: getQuestionLevel(state) });
  }

  return <div className="island-knowledge">
    <p className="island-intro">{UI.questionReward}</p>
    <fieldset className="island-fieldset"><legend>{UI.subject}</legend><div className="island-subjects">{SUBJECTS.map((entry) => <button key={entry.id} type="button" aria-pressed={state.subject === entry.id} disabled={busy} onClick={async () => { if (await act({ type: "subject", subject: entry.id })) setFeedback(null); }}>{entry.title}</button>)}</div></fieldset>
    <div className="island-learning-options">
      <label>{UI.difficulty}<select value={state.difficulty} disabled={busy} onChange={async (event) => { if (await act({ type: "difficulty", difficulty: Number(event.target.value) as Difficulty })) setFeedback(null); }}>{UI.levels.map((title, i) => <option key={title} value={i + 1}>{title}</option>)}</select></label>
      <p>Procvičit příště: <button type="button" className="island-inline-link" disabled={busy} onClick={async () => { if (await act({ type: "subject", subject: recommended })) setFeedback(null); }}>{SUBJECTS.find((entry) => entry.id === recommended)?.title}</button></p>
    </div>
    <section className="island-question" aria-label="Otázka k objevování">
      <div className="island-question-top"><span>{subject?.title} · {question.concept}</span><span>Úroveň {feedback?.level ?? getQuestionLevel(state)}</span></div>
      <h3>{question.prompt}</h3>
      <div className="island-answers">{question.options.map((option, i) => {
        const isCorrect = !!feedback && i === question.correctIndex;
        const isWrong = !!feedback && i === feedback.chosen && i !== question.correctIndex;
        return <button type="button" key={`${question.id}:${i}`} className={`${isCorrect ? "is-correct" : ""} ${isWrong ? "is-wrong" : ""}`} disabled={busy || !!feedback} onClick={() => void answer(i)}><span className="island-answer-letter">{["A", "B", "C", "D"][i]}</span><span>{option}</span>{isCorrect && <IslandIcon name="check" size={20} />}</button>;
      })}</div>
      {feedback && <div className={`island-answer-feedback ${feedback.chosen === question.correctIndex ? "is-correct" : "is-wrong"}`} role="status"><strong>{feedback.chosen === question.correctIndex ? UI.questionGood : UI.questionWrong}</strong><p>{question.explanation}</p><button type="button" className="island-button" onClick={() => setFeedback(null)}>{UI.questionNext}<IslandIcon name="arrow" size={18} /></button></div>}
    </section>
    <p className="island-smallprint">Otázky se přizpůsobují úspěšnosti v daném předmětu. Chyba nebere zásoby; pomůže vybrat další procvičování.</p>
  </div>;
}

function Plant({ stage }: { stage: number }) {
  return <svg className="island-plant" viewBox="0 0 96 84" aria-hidden="true" shapeRendering="crispEdges"><path d="M14 60h68v10H14zM22 70h52v7H22z" fill="#503d39" /><path d="M14 58h68v7H14zM20 53h55v6H20z" fill="#856146" />{stage > 0 && <><path d={`M45 ${stage >= 3 ? 17 : 33}h6v25h-6z`} fill="#70c281" /><path d="M45 42H30v-6H23V25h13v6h9z" fill="#49a476" /><path d="M51 40h14v-7h9V20H62v7H51z" fill="#95d28b" /></>}{stage >= 2 && <><path d="M46 26H34v-6H29V12h11v5h6z" fill="#64b982" /><path d="M51 24h9v-6h8V8H58v6h-7z" fill="#a2dc89" /></>}{stage >= 3 && <><path d="M41 8h15v6H41zM36 13h25v12H36zM41 25h15v5H41z" fill="#d5b6fb" /><path d="M43 14h10v10H43z" fill="#ffe09a" /></>}{stage === 0 && <path d="M44 47h8v6h-8z" fill="#e2c78c" />}</svg>;
}

function Garden({ state, busy, act, onTravel }: ActivityProps) {
  return <div><p className="island-intro">{UI.gardenIntro}</p><div className="island-plots">{state.plots.map((plot, i) => {
    const grown = plot.planted && plot.growth >= GROWTH_TARGET;
    return <article className={`island-plot${grown ? " is-grown" : ""}`} key={i}><div className="island-plot-number">Záhonek {i + 1}</div><Plant stage={plot.planted ? Math.min(3, 1 + Math.floor(plot.growth / GROWTH_TARGET * 2)) : 0} /><strong>{grown ? "Čas na sklizeň" : !plot.planted ? "Připraveno k sázení" : !plot.watered ? "Rostlinka má žízeň" : "Roste s tvým učením"}</strong><div className="island-growth" aria-label={`Růst ${plot.growth} z ${GROWTH_TARGET}`}><span style={{ width: `${plot.planted ? Math.min(100, plot.growth / GROWTH_TARGET * 100) : 0}%` }} /></div><p>{plot.planted && plot.watered && !grown ? `${plot.growth}/${GROWTH_TARGET} správných odpovědí` : grown ? "+2 bylinky · semínko zpět" : !plot.planted ? "Cena: 1 semínko" : "Cena: 1 jiskra"}</p>{!plot.planted ? <button className="island-button island-button-small" type="button" disabled={busy || state.resources.seeds < 1} onClick={() => void act({ type: "plant", plot: i })}><IslandIcon name="seeds" size={17} />Zasadit</button> : !plot.watered ? <button className="island-button island-button-small island-button-blue" type="button" disabled={busy || state.resources.sparks < 1} onClick={() => void act({ type: "water", plot: i })}><IslandIcon name="drop" size={17} />Zalít</button> : grown ? <button className="island-button island-button-small island-button-mint" type="button" disabled={busy} onClick={() => void act({ type: "harvest", plot: i })}><IslandIcon name="herbs" size={17} />Sklidit</button> : <span className="island-plot-wait"><IslandIcon name="spark" size={16} />Pomoz jí učením</span>}</article>;
  })}</div><LearnShortcut onTravel={onTravel} /></div>;
}

function Quarry({ state, busy, act, onTravel }: ActivityProps) {
  return <div><p className="island-intro">{UI.quarryIntro}</p><div className="island-gathering"><article><div className="island-resource-art is-wood"><IslandIcon name="wood" size={72} /></div><h3>Spadlé větve</h3><p>Les se dělí o dřevo na drobné vynálezy.</p><div className="island-exchange"><ResourceAmount resource="sparks" value={2} /><IslandIcon name="arrow" size={18} /><ResourceAmount resource="wood" value={2} /></div><button className="island-button" type="button" disabled={busy || state.resources.sparks < 2 || state.resources.wood > MAX_RESOURCE - 2} onClick={() => void act({ type: "gather", resource: "wood" })}>Nasbírat dřevo</button></article><article><div className="island-resource-art is-crystal"><IslandIcon name="crystal" size={72} /></div><h3>Světelné krystaly</h3><p>V jejich středu se třpytí kousek starého světla.</p><div className="island-exchange"><ResourceAmount resource="sparks" value={3} /><IslandIcon name="arrow" size={18} /><ResourceAmount resource="crystal" value={1} /></div><button className="island-button island-button-blue" type="button" disabled={busy || state.resources.sparks < 3 || state.resources.crystal >= MAX_RESOURCE} onClick={() => void act({ type: "gather", resource: "crystal" })}>Najít krystal</button></article></div><LearnShortcut onTravel={onTravel} /></div>;
}

function Workshop({ state, busy, act, onTravel }: ActivityProps) {
  return <div><p className="island-intro">{UI.workshopIntro}</p><div className="island-recipes">{RECIPES.map((recipe) => {
    const has = recipe.id === "focus" ? state.inventory.focus : recipe.id === "lens" ? state.inventory.lens : false;
    const affordable = (Object.entries(recipe.cost) as [Resource, number][]).every(([resource, amount]) => state.resources[resource] >= amount);
    return <article key={recipe.id}><div className={`island-recipe-icon is-${recipe.id}`}><IslandIcon name={recipe.id === "tonic" ? "heart" : recipe.id === "focus" ? "spark" : "beacon"} size={29} /></div><div className="island-recipe-info"><h3>{recipe.title}</h3><p>{recipe.description}</p><div className="island-recipe-cost">{(Object.entries(recipe.cost) as [Resource, number][]).map(([resource, amount]) => <ResourceAmount key={resource} resource={resource} value={amount} missing={state.resources[resource] < amount} />)}</div></div><button className="island-button island-button-small" type="button" disabled={busy || has || !affordable || (recipe.id === "tonic" && state.inventory.tonic >= 99)} onClick={() => void act({ type: "craft", recipe: recipe.id })}>{has ? "Vyrobeno" : "Vyrobit"}{has && <IslandIcon name="check" size={16} />}</button></article>;
  })}</div><div className="island-bag"><IslandIcon name="bag" /><span>Lektvary: <strong>{state.inventory.tonic}</strong></span><span>Amulet: <strong>{state.inventory.focus ? "ano" : "ještě ne"}</strong></span><span>Čočka: <strong>{state.inventory.lens ? "ano" : "ještě ne"}</strong></span></div><div className="island-activity-links"><button className="island-text-button" type="button" onClick={() => onTravel("garden")}><IslandIcon name="seeds" size={17} />Do zahrady</button><button className="island-text-button" type="button" onClick={() => onTravel("quarry")}><IslandIcon name="crystal" size={17} />Pro suroviny</button></div></div>;
}

function GuardianArt({ active, won }: { active: boolean; won: boolean }) {
  return <svg className="island-guardian-art" viewBox="0 0 480 156" aria-hidden="true" shapeRendering="crispEdges"><path d="M0 128h480v28H0z" fill="#152b33" /><path d="M0 128h480v5H0z" fill="#284638" />{[20, 72, 131, 197, 264, 434].map((x) => <g key={x}><path d={`M${x} 23h12v105h-12z`} fill="#253c39" /><path d={`M${x - 19} 25h49v38h-49zM${x - 8} 8h28v60h-28z`} fill="#254b45" /></g>)}<ellipse cx="128" cy="129" rx="33" ry="7" fill="#071b26" /><g className={active ? "island-hero-ready" : ""}><path d="M108 68h36v32h-36z" fill="#dbc8a3" /><path d="M104 60h44v13h-44zM109 51h34v9h-34z" fill="#e3ae68" /><path d="M114 80h6v7h-6zM133 80h6v7h-6z" fill="#183146" /><path d="M109 98h35v23h-35z" fill="#8996e3" /><path d="M111 121h12v10h-12zM133 121h11v10h-11z" fill="#314963" /><path d="M144 99h10v12h-10zM154 89h6v20h-6z" fill="#ffe09a" /></g><ellipse cx="352" cy="128" rx="47" ry="9" fill="#071b26" /><g className={active ? "island-guardian-ready" : ""}><path d="M328 75h49v48h-49zM317 85h12v30h-12zM377 85h12v30h-12z" fill="#5b8071" /><path d="M325 47h54v48h-54zM336 30h32v61h-32zM313 59h77v25h-77z" fill={won ? "#75bca1" : "#517d78"} /><path d="M337 64h7v8h-7zM361 64h7v8h-7z" fill={won ? "#fff0ab" : "#a4e7d0"} /><path d="M345 80h15v5h-15z" fill="#294c48" /><path d="M335 121h12v11h-12zM360 121h13v11h-13z" fill="#45655d" /><path d="M324 43h8v11h-8zM371 36h7v15h-7zM345 22h7v12h-7z" fill="#bdcb84" /></g>{won && <><path d="M398 38h4v13h-4zM393 43h14v4h-14z" fill="#ffe09a" /><path d="M302 31h4v13h-4zM297 36h14v4h-14z" fill="#ffe09a" /></>}</svg>;
}

function Guardian({ state, busy, act, onTravel }: ActivityProps) {
  const battle = state.battle;
  const intent = getGuardianIntent(state);
  return <div><p className="island-intro">{UI.guardianIntro}</p><GuardianArt active={battle.active} won={battle.wins > 0 && !battle.active} /><div className="island-battle-bars"><div><span>Ty<strong>{battle.playerHp}/{MAX_PLAYER_HP}</strong></span><meter min="0" max={MAX_PLAYER_HP} value={battle.playerHp} /></div><div><span>Lesní strážce<strong>{battle.guardianHp}/{MAX_GUARDIAN_HP}</strong></span><meter min="0" max={MAX_GUARDIAN_HP} value={battle.guardianHp} /></div></div>{battle.active ? <><div className="island-intent"><IslandIcon name="shield" /><div><small>DALŠÍ TAH STRÁŽCE</small><strong>{intent.label}</strong></div><span>Kolo {battle.round}</span></div><div className="island-battle-actions"><button type="button" disabled={busy || state.resources.sparks < 3} onClick={() => void act({ type: "battle-move", move: "strike" })}><IslandIcon name="spark" /><strong>Výboj</strong><small>{state.inventory.focus ? 10 : 8} síly · 3 jiskry</small></button><button type="button" disabled={busy || state.resources.sparks < 2} onClick={() => void act({ type: "battle-move", move: "shield" })}><IslandIcon name="shield" /><strong>Ochrana</strong><small>Pohltí až 12 v tomto tahu · 2 jiskry</small></button><button type="button" disabled={busy || state.resources.sparks < 3 || battle.playerHp >= MAX_PLAYER_HP} onClick={() => void act({ type: "battle-move", move: "mend" })}><IslandIcon name="heart" /><strong>Obnova</strong><small>+8 zdraví · 3 jiskry</small></button></div><div className="island-activity-links"><button className="island-text-button" type="button" disabled={busy || state.inventory.tonic < 1 || battle.playerHp >= MAX_PLAYER_HP} onClick={() => void act({ type: "tonic" })}><IslandIcon name="herbs" size={18} />Použít lektvar ({state.inventory.tonic})</button><button className="island-text-button island-muted" type="button" disabled={busy} onClick={() => void act({ type: "battle-retreat" })}>Ustoupit do bezpečí</button></div></> : <div className="island-guardian-start"><p>{battle.wins > 0 ? `Strážce ti důvěřuje. Dokončené souboje: ${battle.wins}. Můžeš si s ním znovu procvičit taktiku.` : "Na každý tah potřebuješ jiskry. Při ústupu si odpočineš a můžeš se vrátit připravený."}</p><button className="island-button" type="button" disabled={busy} onClick={() => void act({ type: "battle-start" })}><IslandIcon name="shield" size={19} />{battle.wins > 0 ? "Přátelský souboj" : "Oslovit strážce"}</button></div>}{battle.log && <p className="island-feedback-note" role="status">{battle.log}</p>}<LearnShortcut onTravel={onTravel} /></div>;
}

function Beacon({ state, busy, act, onTravel, onClose }: ActivityProps) {
  const requirements = [
    { done: state.stats.correct >= 6, label: `Objevy v knihovně (${Math.min(6, state.stats.correct)}/6)`, location: "archive" as const, icon: "book" as const },
    { done: state.stats.harvested >= 2, label: `Sklizené záhonky (${Math.min(2, state.stats.harvested)}/2)`, location: "garden" as const, icon: "seeds" as const },
    { done: state.inventory.lens, label: "Vyrobená světelná čočka", location: "workshop" as const, icon: "beacon" as const },
    { done: state.solved.length === 3, label: `Obnovené mechanismy (${state.solved.length}/3)`, location: "observatory" as const, icon: "puzzle" as const },
    { done: state.battle.wins >= 1, label: "Důvěra lesního strážce", location: "guardian" as const, icon: "shield" as const },
  ];
  return <div className={`island-beacon${state.beaconLit ? " is-lit" : ""}`}><div className="island-beacon-emblem"><IslandIcon name="beacon" size={88} /><i /><i /><i /></div><h3>{state.beaconLit ? "A světlo se vrátilo." : "Poslední krok k rozsvícení"}</h3><p className="island-intro">{state.beaconLit ? "Z malých objevů vyrostlo něco velkého. Lodě se zase vrátí domů a tvůj příběh zůstane na ostrově." : UI.beaconIntro}</p><div className="island-beacon-requirements">{requirements.map((item) => <button key={item.location} type="button" onClick={() => onTravel(item.location)} className={item.done ? "is-done" : ""}><IslandIcon name={item.done ? "check" : item.icon} /><span>{item.label}</span><IslandIcon name="arrow" size={17} /></button>)}</div>{state.beaconLit ? <><div className="island-completion-stats"><span><strong>{state.stats.correct}</strong>správných odpovědí</span><span><strong>{state.stats.harvested}</strong>sklizní</span><span><strong>{state.visited.length}/8</strong>objevených míst</span></div><button type="button" className="island-button" onClick={onClose}>Zpátky na rozsvícený ostrov<IslandIcon name="arrow" size={18} /></button></> : <button type="button" className="island-button" disabled={busy || !requirements.every((item) => item.done)} onClick={() => void act({ type: "beacon" })}><IslandIcon name="spark" size={19} />Rozsvítit Lucernu</button>}</div>;
}

function Camp({ state, busy, act, onTravel }: ActivityProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  return <div><div className="island-camp-welcome"><IslandIcon name="camp" size={48} /><div><h3>Vítej na Lucerně, cestovateli.</h3><p>{UI.campIntro}</p></div></div><ol className="island-guide">{UI.campSteps.map(([title, detail], i) => <li key={title}><span>{i + 1}</span><div><strong>{title}</strong><p>{detail}</p></div></li>)}</ol><button className="island-button" type="button" onClick={() => onTravel("archive")}>Začít prvním objevem<IslandIcon name="arrow" size={19} /></button><div className="island-camp-progress"><span><strong>{state.stats.correct}</strong> správných odpovědí</span><span><strong>{state.stats.crafted}</strong> výrobků</span><span><strong>{state.beaconLit ? "Svítí" : "Čeká"}</strong> starý maják</span></div><details className="island-reset"><summary>Nová výprava</summary><p>Začneš s novým batohem a prázdným zápisníkem. Dosavadní postup na Lucerně se smaže.</p>{!confirmReset ? <button type="button" className="island-text-button" onClick={() => setConfirmReset(true)}><IslandIcon name="reset" size={16} />Chci začít znovu</button> : <div className="island-activity-links"><button type="button" className="island-button island-button-small" disabled={busy} onClick={async () => { if (await act({ type: "reset" })) setConfirmReset(false); }}>Smazat výpravu a začít znovu</button><button type="button" className="island-text-button" onClick={() => setConfirmReset(false)}>Nechat můj postup</button></div>}</details></div>;
}

export function IslandActivity({ location, ...props }: ActivityProps & { location: LocationId }) {
  switch (location) {
    case "camp": return <Camp {...props} />;
    case "archive": return <Knowledge {...props} />;
    case "garden": return <Garden {...props} />;
    case "quarry": return <Quarry {...props} />;
    case "workshop": return <Workshop {...props} />;
    case "guardian": return <Guardian {...props} />;
    case "observatory": return <IslandPuzzles {...props} />;
    case "beacon": return <Beacon {...props} />;
  }
}
