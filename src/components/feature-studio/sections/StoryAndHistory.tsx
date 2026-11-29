"use client";

import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen, Check, Footprints, Info, Map, RotateCcw, Sparkles } from "lucide-react";
import { STORY_CAMPAIGNS } from "@/lib/feature-studio/campaigns";
import { ERA_COMPARISON, HISTORY_ERAS } from "@/lib/feature-studio/knowledge";
import type { FeatureState, StoryChapter, StoryChoice } from "@/lib/feature-studio/types";
import { PixelStage, ProgressMeter, StudioButton, StudioCallout, StudioEmpty, StudioPanel, StudioTag } from "../StudioUI";
import styles from "../FeatureStudio.module.css";

type SavedCampaign = {
  chapterIndex: number;
  unlockedChapter: number;
  visited: string[];
  solved: Record<string, boolean>;
  flags: Record<string, string | number | boolean>;
  inventory: string[];
  discovered: string[];
  pending: { choiceText: string; nextChapter: number } | null;
  ending: string | null;
};
const blankSave = (): SavedCampaign => ({ chapterIndex: 0, unlockedChapter: 0, visited: [], solved: {}, flags: {}, inventory: [], discovered: [], pending: null, ending: null });
function sceneName(scene: string) {
  if (["planet", "ridge", "observatory"].includes(scene)) return "night";
  if (["greenhouse", "village", "river"].includes(scene)) return "forest";
  if (["archive", "cave"].includes(scene)) return "archive";
  if (["workshop", "reactor"].includes(scene)) return "workshop";
  return "museum";
}
function canChoose(choice: StoryChoice, save: SavedCampaign) {
  return !choice.requiresFlag || save.flags[choice.requiresFlag.key] === choice.requiresFlag.value;
}
function campaignSave(state: FeatureState, id: string): SavedCampaign {
  const saves = (state.saves && typeof state.saves === "object" ? state.saves : {}) as Record<string, SavedCampaign>;
  return saves[id] ?? blankSave();
}

export function StoryCampaigns({ state, update }: { state: FeatureState; update: (next: FeatureState | ((current: FeatureState) => FeatureState)) => void }) {
  const [answerFeedback, setAnswerFeedback] = useState<{ chapterId: string; correct: boolean; text: string } | null>(null);
  const [hotspotFeedback, setHotspotFeedback] = useState<string | null>(null);
  const selectedId = typeof state.campaignId === "string" ? state.campaignId : null;
  const campaign = STORY_CAMPAIGNS.find((item) => item.id === selectedId);
  const save = useMemo(() => campaign ? campaignSave(state, campaign.id) : null, [state, campaign]);
  const chapter = campaign && save ? campaign.chapters[save.chapterIndex] : null;

  function patchSave(id: string, change: (previous: SavedCampaign) => SavedCampaign) {
    update((current) => {
      const saves = current.saves && typeof current.saves === "object" ? current.saves as Record<string, SavedCampaign> : {};
      const previous = saves[id] ?? blankSave();
      return { ...current, saves: { ...saves, [id]: change(previous) } };
    });
  }
  function start(id: string) { update((current) => ({ ...current, campaignId: id })); setAnswerFeedback(null); setHotspotFeedback(null); }
  function restart(id: string) { patchSave(id, () => blankSave()); setAnswerFeedback(null); setHotspotFeedback(null); }
  function solvePuzzle(chapter: StoryChapter, option: number) {
    if (!campaign || !save) return;
    const correct = option === chapter.puzzle.correct;
    setAnswerFeedback({ chapterId: chapter.id, correct, text: correct ? chapter.puzzle.success : "Zatím to nesedí. Můžeš využít nápovědu, vrátit se k měření a zkusit jiný postup." });
    if (correct && !save.solved[chapter.id]) {
      patchSave(campaign.id, (previous) => ({ ...previous, solved: { ...previous.solved, [chapter.id]: true }, flags: { ...previous.flags, [`vyreseno:${chapter.id}`]: true } }));
    }
  }
  function collectHotspot(chapter: StoryChapter, hotspotId: string) {
    if (!campaign || !save) return;
    const item = chapter.hotspots.find((entry) => entry.id === hotspotId);
    if (!item) return;
    const already = save.discovered.includes(`${chapter.id}:${hotspotId}`);
    setHotspotFeedback(already ? item.detail : `${item.detail}${item.item ? ` Přidáno do inventáře: ${item.item}.` : ""}`);
    if (!already) patchSave(campaign.id, (previous) => ({
      ...previous,
      discovered: [...previous.discovered, `${chapter.id}:${hotspotId}`],
      inventory: item.item ? [...new Set([...previous.inventory, item.item])] : previous.inventory,
    }));
  }
  function choose(choice: StoryChoice) {
    if (!campaign || !save || !chapter || !save.solved[chapter.id] || !canChoose(choice, save)) return;
    patchSave(campaign.id, (previous) => {
      const flags = { ...previous.flags, ...(choice.effect?.flags ?? {}) };
      const inventory = [...new Set([...previous.inventory, ...(choice.effect?.items ?? [])])];
      const visited = [...new Set([...previous.visited, chapter.id])];
      if (choice.ending) return { ...previous, flags, inventory, visited, ending: choice.ending, pending: null, unlockedChapter: campaign.chapters.length - 1 };
      const nextChapter = Math.min(campaign.chapters.length - 1, previous.chapterIndex + 1);
      return { ...previous, flags, inventory, visited, pending: { choiceText: choice.text, nextChapter }, unlockedChapter: Math.max(previous.unlockedChapter, nextChapter) };
    });
  }
  function continueStory() {
    if (!campaign || !save?.pending) return;
    patchSave(campaign.id, (previous) => ({ ...previous, chapterIndex: previous.pending?.nextChapter ?? previous.chapterIndex, pending: null }));
    setAnswerFeedback(null); setHotspotFeedback(null);
  }
  function selectChapter(index: number) {
    if (!campaign || index > (save?.unlockedChapter ?? 0)) return;
    patchSave(campaign.id, (previous) => ({ ...previous, chapterIndex: index, pending: null }));
    setAnswerFeedback(null); setHotspotFeedback(null);
  }

  if (!campaign || !save || !chapter) {
    return <div className={styles.pageGrid}>
      <StudioPanel>
        <div className={styles.panelHeader}><div><h2>Vyber výpravu</h2><p>Každý příběh má tři kapitoly, rozhodnutí, sběratelné stopy a vlastní závěr. Pokrok se ukládá v tomto prohlížeči.</p></div><StudioTag tone="green"><BookOpen size={14} aria-hidden /> 6 kampaní</StudioTag></div>
        <div className={styles.cardGrid}>{STORY_CAMPAIGNS.map((item) => {
          const progress = campaignSave(state, item.id);
          const progressCount = progress.visited.length;
          return <button key={item.id} className={styles.selectCard} onClick={() => start(item.id)}>
            <span className={styles.campaignColor} style={{ background: item.color }} aria-hidden />
            <span className={styles.listItemTitle}>{item.title}</span>
            <span className={styles.smallText}>{item.subtitle}</span>
            <span className={styles.controlRow}><StudioTag tone="amber">{item.subject}</StudioTag><StudioTag tone="muted">{progress.ending ? "Dokončeno" : `${progressCount}/${item.chapters.length} kap.`}</StudioTag></span>
          </button>;
        })}</div>
      </StudioPanel>
      <StudioCallout tone="info">Příběhové úlohy jsou součástí prostředí: výpočet nebo interpretace stopy mění, jak postavy jednají. Chybný pokus nemá herní trest; nápovědu lze použít kdykoliv.</StudioCallout>
    </div>;
  }

  const ending = save.ending ? campaign.endings[save.ending] : null;
  const solvedCount = Object.values(save.solved).filter(Boolean).length;
  const progress = Math.round((save.visited.length / campaign.chapters.length) * 100);
  const feedback = answerFeedback?.chapterId === chapter.id ? answerFeedback : null;

  if (ending) {
    return <div className={styles.pageGrid}>
      <StudioPanel>
        <div className={styles.panelHeader}><div><StudioTag tone="green">Konec výpravy</StudioTag><h2 className={styles.endingTitle}>{ending.title}</h2></div><StudioButton variant="secondary" onClick={() => start(campaign.id)}><ArrowLeft size={15} aria-hidden /> Kapitoly</StudioButton></div>
        <PixelStage scene={sceneName(chapter.scene)} label={chapter.place}><div className={styles.endingCard}><Sparkles size={18} aria-hidden /><p>{ending.text}</p></div></PixelStage>
        <div className={styles.controlRow}><StudioButton variant="primary" onClick={() => restart(campaign.id)}><RotateCcw size={15} aria-hidden /> Hrát znovu od začátku</StudioButton><StudioButton variant="quiet" onClick={() => update((current) => ({ ...current, campaignId: null }))}>Výběr kampaní</StudioButton></div>
      </StudioPanel>
      <div className={styles.twoCol}>
        <StudioPanel><h3>Rozhodnutí, která zůstala</h3><ul className={styles.dataList}>{Object.entries(save.flags).filter(([key]) => !key.startsWith("vyreseno:")).map(([key, value]) => <li key={key}><span>{key.replaceAll("_", " ")}</span><strong>{String(value)}</strong></li>)}</ul></StudioPanel>
        <StudioPanel><h3>Inventář</h3>{save.inventory.length ? <div className={styles.inventoryGrid}>{save.inventory.map((item) => <StudioTag key={item} tone="amber">◇ {item}</StudioTag>)}</div> : <p className={styles.smallText}>V tomto průchodu jsi zatím nic nesebral/a.</p>}</StudioPanel>
      </div>
    </div>;
  }

  return <div className={styles.pageGrid}>
    <StudioPanel>
      <div className={styles.panelHeader}>
        <div><div className={styles.controlRow}><StudioTag tone="amber">{campaign.tone}</StudioTag><StudioTag tone="muted">{campaign.subject}</StudioTag></div><h2 className={styles.storyTitle}>{campaign.title}</h2><p>{campaign.subtitle}</p></div>
        <StudioButton variant="quiet" onClick={() => update((current) => ({ ...current, campaignId: null }))}><ArrowLeft size={15} aria-hidden /> Kampaně</StudioButton>
      </div>
      <div className={styles.chapterBar} aria-label="Výběr kapitoly">
        {campaign.chapters.map((part, index) => <button key={part.id} onClick={() => selectChapter(index)} disabled={index > save.unlockedChapter} className={`${styles.chapterTab} ${save.chapterIndex === index ? styles.chapterTabActive : ""} ${save.visited.includes(part.id) ? styles.chapterTabDone : ""}`}><span>{index + 1}</span>{part.title}</button>)}
      </div>
      <ProgressMeter value={progress} label={`Postup kampaní · ${save.visited.length} ze ${campaign.chapters.length} kapitol`} tone="green" />
    </StudioPanel>

    <div className={styles.storyLayout}>
      <div className={styles.storyMain}>
        <StudioPanel className={styles.storyPanel}>
          <PixelStage scene={sceneName(chapter.scene)} label={chapter.place}>
            <div className={styles.pixelTraveler} aria-hidden><span /><i /><b /></div>
            {chapter.hotspots.length > 0 && <div className={styles.storyHotspots} aria-label="Prozkoumat okolí">{chapter.hotspots.map((hotspot, index) => <button key={hotspot.id} onClick={() => collectHotspot(chapter, hotspot.id)} className={`${styles.hotspotButton} ${save.discovered.includes(`${chapter.id}:${hotspot.id}`) ? styles.hotspotFound : ""}`} style={{ left: `${25 + index * 25}%`, top: `${38 + (index % 2) * 14}%` }} aria-label={`Prozkoumat: ${hotspot.label}`} title={hotspot.label}>✦</button>)}</div>}
            <div className={styles.dialogueBox}><div className={styles.dialogueName}>{chapter.speaker}</div>{chapter.dialogue.map((line, index) => <p key={index}>{line}</p>)}</div>
          </PixelStage>
          <div className={styles.chapterHeading}><div><StudioTag tone="blue">Kapitola {save.chapterIndex + 1}</StudioTag><h3>{chapter.title}</h3><p>{chapter.place}</p></div><div className={styles.inventoryCompact}><span>Inventář</span>{save.inventory.length ? save.inventory.map((item) => <small key={item}>{item}</small>) : <em>zatím prázdný</em>}</div></div>
          {hotspotFeedback && <StudioCallout tone="success"><strong>Stopa:</strong> {hotspotFeedback}</StudioCallout>}
          <div className={styles.puzzleBox}>
            <div className={styles.puzzleHeader}><span className={styles.puzzleIcon}><Footprints size={16} aria-hidden /></span><div><StudioTag tone="amber">Úkol ve scéně</StudioTag><h3>{chapter.puzzle.prompt}</h3></div></div>
            <div className={styles.optionList}>{chapter.puzzle.options.map((option, index) => {
              const correctSelected = feedback?.correct && index === chapter.puzzle.correct;
              const wrongSelected = feedback && !feedback.correct && index === chapter.puzzle.correct;
              return <button key={option} className={`${styles.optionButton} ${correctSelected ? styles.optionCorrect : ""} ${wrongSelected ? styles.optionIncorrect : ""}`} onClick={() => solvePuzzle(chapter, index)} aria-pressed={!!save.solved[chapter.id] && index === chapter.puzzle.correct}>
                <span className={styles.optionLetter}>{String.fromCharCode(65 + index)}</span><span>{option}</span>
              </button>;
            })}</div>
            <div className={styles.puzzleFooter}>
              <button className={styles.hintButton} onClick={() => setAnswerFeedback({ chapterId: chapter.id, correct: false, text: `Nápověda: ${chapter.puzzle.hint}` })}><Info size={14} aria-hidden /> Nápověda</button>
              {save.solved[chapter.id] && <StudioTag tone="green"><Check size={13} aria-hidden /> Vyřešeno</StudioTag>}
              {feedback && <p className={`${styles.storyFeedback} ${feedback.correct ? styles.feedbackGood : styles.feedbackTry}`} role="status">{feedback.text}{feedback.correct && <span className={styles.explanation}>{chapter.puzzle.explanation}</span>}</p>}
            </div>
          </div>
          {save.pending ? <div className={styles.outcomeBox}><span className={styles.outcomeLabel}>Důsledek rozhodnutí</span><p>{save.pending.choiceText}</p><StudioButton variant="primary" onClick={continueStory}>Pokračovat <ArrowRight size={15} aria-hidden /></StudioButton></div> : !save.ending && <div className={styles.choiceBlock}>
            <div className={styles.panelHeader}><div><h3>Co uděláš dál?</h3><p>Volba přidá stopu nebo nastaví podmínku pro pozdější dialog.</p></div>{!save.solved[chapter.id] && <StudioTag tone="muted">Nejprve vyřeš úkol</StudioTag>}</div>
            <div className={styles.cardGrid}>{chapter.choices.map((choice) => {
              const available = canChoose(choice, save);
              return <button key={choice.id} className={`${styles.choiceCard} ${!available || !save.solved[chapter.id] ? styles.choiceDisabled : ""}`} onClick={() => choose(choice)} disabled={!available || !save.solved[chapter.id]}>
                <strong>{choice.title}</strong><span>{choice.text}</span>{!available && <small>Odemkne se po získání potřebné stopy.</small>}
              </button>;
            })}</div>
          </div>}
        </StudioPanel>
      </div>
      <aside className={styles.storyAside}>
        <StudioPanel><div className={styles.panelHeader}><div><h3>Stopy v batohu</h3><p>Okolí prozkoumej kliknutím na jiskřivá místa.</p></div><Map size={18} aria-hidden /></div>{save.inventory.length ? <ul className={styles.inventoryList}>{save.inventory.map((item) => <li key={item}>✦ {item}</li>)}</ul> : <StudioEmpty title="Zatím prázdno">Některé stopy lze najít jen při prozkoumávání scény.</StudioEmpty>}<hr className={styles.divider} /><StudioButton variant="quiet" onClick={() => restart(campaign.id)}><RotateCcw size={14} aria-hidden /> Restartovat tuto kampaň</StudioButton></StudioPanel>
        <StudioPanel><div className={styles.panelHeader}><div><h3>Postup výpravy</h3><p>Úspěšné řešení mění dostupné volby, ne skóre.</p></div><StudioTag tone="green">{solvedCount} úloh</StudioTag></div><div className={styles.progressRow}>{campaign.chapters.map((item, index) => <span key={item.id} title={item.title} className={`${styles.stepDot} ${save.visited.includes(item.id) ? styles.stepDone : save.chapterIndex === index ? styles.stepActive : ""}`}>{save.visited.includes(item.id) ? "✓" : index + 1}</span>)}</div><p className={styles.smallText}>Přístupné kapitoly: {save.unlockedChapter + 1} z {campaign.chapters.length}. Rozhodnutí zůstávají součástí tohoto uložení.</p></StudioPanel>
        <StudioCallout tone="info">Tento příběh je původní fikce. Odborné poznámky v úkolech jsou od příběhu oddělené a slouží jako stručné vysvětlení.</StudioCallout>
      </aside>
    </div>
  </div>;
}

export function TimeMachine() {
  const [selected, setSelected] = useState(0);
  const [compare, setCompare] = useState(false);
  const [mapZoom, setMapZoom] = useState(1);
  const era = HISTORY_ERAS[selected];
  const isCzech = era.id === "czech";
  const prev = () => setSelected((value) => Math.max(0, value - 1));
  const next = () => setSelected((value) => Math.min(HISTORY_ERAS.length - 1, value + 1));
  return <div className={styles.pageGrid}>
    <StudioPanel>
      <div className={styles.panelHeader}><div><h2>Časová osa</h2><p>Vyber období, posuň jezdec nebo použij šipky. Mapa je orientační, nikoli přesná rekonstrukce všech hranic.</p></div><StudioButton variant={compare ? "primary" : "secondary"} onClick={() => setCompare((value) => !value)}><Map size={15} aria-hidden /> {compare ? "Zobrazit období" : "Porovnání epoch"}</StudioButton></div>
      <div className={styles.eraTimeline} role="tablist" aria-label="Historická období">{HISTORY_ERAS.map((item, index) => <button key={item.id} role="tab" aria-selected={index === selected} onClick={() => { setSelected(index); setCompare(false); }} className={`${styles.eraTab} ${index === selected ? styles.eraTabActive : ""}`}><span>{item.year}</span><strong>{item.title}</strong></button>)}</div>
      <div className={styles.timelineControl}><button className={styles.smallIconButton} onClick={prev} disabled={selected === 0} aria-label="Předchozí období"><ArrowLeft size={16} /></button><input aria-label="Posunout časovou osu" type="range" min={0} max={HISTORY_ERAS.length - 1} step={1} value={selected} onChange={(event) => { setSelected(Number(event.target.value)); setCompare(false); }} /><button className={styles.smallIconButton} onClick={next} disabled={selected === HISTORY_ERAS.length - 1} aria-label="Další období"><ArrowRight size={16} /></button><StudioTag tone="amber">{era.range}</StudioTag></div>
    </StudioPanel>

    {compare ? <StudioPanel>
      <div className={styles.panelHeader}><div><h2>Každodenní život v proměně</h2><p>Příklady jsou orientační; zkušenost se lišila podle místa, majetku a postavení lidí.</p></div><StudioTag tone="blue">Porovnávací režim</StudioTag></div>
      <div className={styles.tableScroll}><table className={styles.table}><thead><tr><th>Období</th><th>Doprava</th><th>Dorozumívání</th><th>Světlo</th><th>Práce</th></tr></thead><tbody>{ERA_COMPARISON.map((row) => <tr key={row.era}><th scope="row">{row.era}</th><td>{row.transport}</td><td>{row.communication}</td><td>{row.light}</td><td>{row.work}</td></tr>)}</tbody></table></div>
      <StudioCallout>Tabulka uvádí příklady technologií, nikoli univerzální popis každého člověka v dané době.</StudioCallout>
    </StudioPanel> : <div className={styles.historyGrid}>
      <StudioPanel>
        <PixelStage scene={isCzech ? "archive" : selected < 2 ? "museum" : selected === 4 ? "workshop" : "archive"} label={`Ilustrační scéna · ${era.title}`}>
          <div className={styles.historySceneLabel}><span className={styles.historyYear}>{era.year}</span><strong>{era.title}</strong><span>{era.summary}</span></div>
        </PixelStage>
        <div className={styles.historyFactGrid}><div className={styles.factCard}><StudioTag tone="green">Ověřený fakt</StudioTag><p>{era.fact}</p></div><div className={styles.factCard}><StudioTag tone="amber">Ilustrativní rekonstrukce</StudioTag><p>{era.reconstruction}</p></div></div>
      </StudioPanel>
      <StudioPanel>
        <div className={styles.panelHeader}><div><h3><Map size={17} aria-hidden /> Schematická mapa</h3><p>Nezobrazuje přesné státní hranice.</p></div><StudioTag tone="muted">Zvětšení {mapZoom.toFixed(1)}×</StudioTag></div>
        <div className={styles.mapSchematic} style={{ transform: `scale(${mapZoom})` }} aria-label={era.mapNote}>
          <div className={styles.mapWater} /><div className={styles.mapLand}><span className={styles.mapRidge} /><span className={styles.mapRoute} /><span className={styles.mapMarker} style={{ left: `${isCzech ? 61 : 36 + selected * 4}%`, top: `${isCzech ? 48 : 52 - selected * 2}%` }}>●</span><span className={styles.mapRegion}>{isCzech ? "České země" : selected < 2 ? "Středomoří" : "Evropa"}</span></div>
        </div>
        <div className={styles.controlRow}><StudioButton variant="quiet" onClick={() => setMapZoom((value) => Math.max(.8, value - .1))} aria-label="Zmenšit mapu">−</StudioButton><StudioButton variant="quiet" onClick={() => setMapZoom((value) => Math.min(1.4, value + .1))} aria-label="Zvětšit mapu">+</StudioButton><span className={styles.smallText}>{era.mapNote}</span></div>
        <hr className={styles.divider} />
        <div className={styles.historyFacts}><div><b>Vynález / vývoj</b><span>{era.invention}</span></div><div><b>Osobnost</b><span>{era.figure}</span></div><div><b>Architektura</b><span>{era.architecture}</span></div><div><b>Doprava</b><span>{era.transport}</span></div><div><b>Dorozumívání</b><span>{era.communication}</span></div><div><b>Každodennost</b><span>{era.dailyLife}</span></div></div>
      </StudioPanel>
      <StudioPanel className={styles.historySources}><div className={styles.panelHeader}><div><h3>Prameny a další čtení</h3><p>Ověřená data jsou oddělena od obrazové rekonstrukce.</p></div><BookOpen size={18} aria-hidden /></div><ul className={styles.sourceList}>{era.sources.map((source) => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.label}<ArrowRight size={14} aria-hidden /></a></li>)}</ul></StudioPanel>
    </div>}
  </div>;
}
