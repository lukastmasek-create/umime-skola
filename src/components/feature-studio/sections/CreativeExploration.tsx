"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, BadgeCheck, BookOpen, ExternalLink, Leaf, MapPin, Search, ShieldCheck, Volume2 } from "lucide-react";
import Link from "next/link";
import { CAREERS, DIAGRAMS, MUSEUM_EXHIBITS, type Diagram } from "@/lib/feature-studio/knowledge";
import type { FeatureState } from "@/lib/feature-studio/types";
import { PixelStage, ProgressMeter, StudioButton, StudioCallout, StudioEmpty, StudioPanel, StudioTag } from "../StudioUI";
import styles from "../FeatureStudio.module.css";

type RaidQuestionView = { id: string; difficulty: "easy" | "normal" | "hard"; prompt: string; options: string[]; damage: number; attempted: boolean };
type RaidView = {
  loggedIn: boolean; role?: string; admin?: boolean; error?: string;
  event?: { id: string; title: string; bossId: string; bossTitle: string; epithet: string; environment: string; mark: string; status: string; maxHealth: number; health: number; reward: string };
  phase?: number; phaseTitle?: string; global?: { damage: number; answers: number; correct: number };
  personal?: { damage: number; answers: number; correct: number; earnedCosmetic: string | null };
  questions?: RaidQuestionView[]; history?: Array<{ title: string; bossId: string; status: string; createdAt: string }>;
};
const BOSS_GALLERY = [
  { id: "stone-guardian", title: "Kamenný strážce", epithet: "Hlídač zapomenuté knihovny", environment: "Zatopená síň pod starým městem", mark: "◈" },
  { id: "knowledge-crystal", title: "Prasklý krystal poznání", epithet: "Strážce souvislostí", environment: "Observatoř pod polární září", mark: "✦" },
  { id: "mechanical-dragon", title: "Mechanický drak", epithet: "Rozpálený hlídač dílny", environment: "Továrna nad oblačnou hranicí", mark: "⚙" },
  { id: "forest-spirit", title: "Zapomenutý lesní duch", epithet: "Hlídač pramenů", environment: "Mlžný les nad pramenem", mark: "❋" },
  { id: "cosmic-anomaly", title: "Kosmická anomálie", epithet: "Neznámý signál za hranicí mapy", environment: "Pozorovací stanice na měsíci", mark: "✧" },
  { id: "strata-keeper", title: "Strážce vrstev", epithet: "Hlídač času uloženého v hornině", environment: "Skalní archiv nad dávným mořem", mark: "▧" },
  { id: "sea-cartographer", title: "Kartograf oceánů", epithet: "Strážce proudů a map", environment: "Plovoucí atlas nad modrou hlubinou", mark: "⌖" },
];
const DIFFICULTY_LABEL: Record<string, string> = { easy: "Klidná", normal: "Badatelská", hard: "Výzva" };

export function CooperativeRaids({ signInUrl }: { signInUrl: string }) {
  const [data, setData] = useState<RaidView | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [selectedDifficulty, setSelectedDifficulty] = useState<RaidQuestionView["difficulty"]>("normal");
  const [choice, setChoice] = useState<number | null>(null);
  const [answerResult, setAnswerResult] = useState<{ correct: boolean; explanation: string; damage: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [adminTitle, setAdminTitle] = useState("Výprava do staré knihovny");
  const [adminBoss, setAdminBoss] = useState("stone-guardian");
  const [adminHealth, setAdminHealth] = useState(900);
  const [adminStatus, setAdminStatus] = useState("active");
  const [adminMessage, setAdminMessage] = useState("");

  async function load() {
    try {
      const response = await fetch("/api/learning-studio/raids", { cache: "no-store" });
      const payload = await response.json() as RaidView;
      if (!response.ok) throw new Error(payload.error ?? "load-failed");
      setLoadError(false);
      setData(payload);
      if (payload.event) {
        setAdminTitle(payload.event.title);
        setAdminBoss(payload.event.bossId);
        setAdminHealth(payload.event.maxHealth);
        setAdminStatus(payload.event.status);
      }
    } catch { setLoadError(true); }
  }
  useEffect(() => { const timer=window.setTimeout(()=>{void load();},0);return()=>window.clearTimeout(timer); }, []);
  const questions = data?.questions ?? [];
  const selectedQuestion = questions.find((item) => item.difficulty === selectedDifficulty && !item.attempted) ?? questions.find((item) => !item.attempted) ?? null;

  async function answer() {
    if (!selectedQuestion || choice === null || busy) return;
    setBusy(true); setAnswerResult(null);
    try {
      const response = await fetch("/api/learning-studio/raids", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "contribute", questionId: selectedQuestion.id, choice }) });
      const result = await response.json() as { ok?: boolean; error?: string; correct?: boolean; explanation?: string; damage?: number };
      if (!response.ok || !result.ok) throw new Error(result.error ?? "answer-failed");
      setAnswerResult({ correct: !!result.correct, explanation: result.explanation ?? "", damage: result.damage ?? 0 });
      setChoice(null);
      await load();
    } catch (error) {
      const reason = error instanceof Error ? error.message : "unavailable";
      setAnswerResult({ correct: false, explanation: reason === "already-attempted" ? "Tuto otázku už nelze znovu odeslat. Zkus jinou úroveň nebo počkej na další fázi." : "Odpověď se nepodařilo ověřit. Zkontroluj připojení a obnov stav události.", damage: 0 });
      await load();
    } finally { setBusy(false); }
  }
  async function configure() {
    setBusy(true); setAdminMessage("");
    try {
      const response = await fetch("/api/learning-studio/raids", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "configure", title: adminTitle, bossId: adminBoss, maxHealth: adminHealth, status: adminStatus }) });
      const result = await response.json() as { ok?: boolean; error?: string };
      if (!response.ok || !result.ok) throw new Error(result.error ?? "save-failed");
      setAdminMessage("Událost byla uložena. Předchozí konfigurace zůstala v historii.");
      await load();
    } catch { setAdminMessage("Nastavení se nepodařilo uložit."); }
    finally { setBusy(false); }
  }

  if (loadError) return <StudioPanel><StudioEmpty title="Výpravu se nepodařilo načíst">Stav události se čte ze serveru. Nezobrazujeme odhadované zdraví bosse ani příspěvky.</StudioEmpty><StudioButton onClick={() => void load()} variant="primary">Zkusit znovu</StudioButton></StudioPanel>;
  if (!data) return <StudioPanel aria-live="polite">Načítám společný cíl…</StudioPanel>;
  if (!data.loggedIn) return <StudioPanel><StudioCallout tone="info"><span className="login-prompt-text">Příspěvky se ověřují proti přihlášenému účtu, aby nešlo měnit zdraví bosse z prohlížeče.</span></StudioCallout><Link className="login-prompt-action" href={signInUrl}>Přihlásit se a pokračovat <ArrowRight size={15} aria-hidden /></Link></StudioPanel>;
  if (data.error || !data.event) return <StudioPanel><StudioEmpty title="Výprava teď není dostupná">Databáze nevrátila ověřitelný stav události.</StudioEmpty></StudioPanel>;

  const event = data.event;
  return <div className={styles.pageGrid}>
    <div className={styles.raidLayout}>
      <StudioPanel className={styles.raidBossPanel}>
        <div className={styles.raidStage}>
          <PixelStage scene={event.bossId === "forest-spirit" ? "forest" : event.bossId === "knowledge-crystal" || event.bossId === "cosmic-anomaly" ? "night" : event.bossId === "mechanical-dragon" ? "workshop" : "museum"} label={event.environment}>
            <div className={styles.bossArt} aria-hidden><span>{event.mark}</span></div>
            <div className={styles.bossCaption}><StudioTag tone={event.status === "active" ? "green" : "muted"}>{event.status === "active" ? "Výprava otevřena" : event.status === "paused" ? "Pozastaveno správcem" : "Událost ukončena"}</StudioTag><strong>{event.bossTitle}</strong><span>{event.epithet}</span></div>
          </PixelStage>
        </div>
        <div className={styles.bossStats}><div><span>Společné zdraví</span><strong>{event.health.toLocaleString("cs-CZ")} / {event.maxHealth.toLocaleString("cs-CZ")}</strong></div><div><span>Fáze</span><strong>{data.phaseTitle ?? "—"}</strong></div><div><span>Tvoje příspěvky</span><strong>{data.personal?.correct ?? 0} správných · {data.personal?.damage ?? 0} síly</strong></div></div>
        <ProgressMeter value={event.maxHealth - event.health} max={event.maxHealth} label="Ověřené společné poškození" tone="green" />
        <div className={styles.raidGallery}>{BOSS_GALLERY.map((item) => <div key={item.id} className={`${styles.bossMini} ${item.id === event.bossId ? styles.bossMiniActive : ""}`} title={item.epithet}><span>{item.mark}</span><b>{item.title}</b></div>)}</div>
        <StudioCallout tone="info">Každou odpověď ověřuje server. Jedna otázka = jeden pokus, i když je odpověď chybná. Výprava neuděluje body ani výhodu za nákup; účast není povinná a bez denních sérií.</StudioCallout>
      </StudioPanel>

      <StudioPanel>
        <div className={styles.panelHeader}><div><h2>Výzva fáze {data.phase ?? "—"}</h2><p>{data.phaseTitle} · Vyber úroveň otázky. Obtížnost nemění odměny v profilu, jen sílu ověřeného zásahu.</p></div><StudioTag tone="amber">{data.global?.correct ?? 0} správných odpovědí společně</StudioTag></div>
        {event.status !== "active" ? <StudioEmpty title="Výzva je pozastavená">Když je událost uzavřená, otázky nelze odesílat.</StudioEmpty> : questions.length === 0 ? <StudioEmpty title="Fáze je dokončená">Společný cíl byl splněn. Správce může připravit další samostatnou výpravu.</StudioEmpty> : <>
          <div className={styles.pillGroup} aria-label="Obtížnost otázky">{(["easy", "normal", "hard"] as const).map((difficulty) => {
            const q = questions.find((item) => item.difficulty === difficulty);
            return <button key={difficulty} className={`${styles.pillButton} ${selectedDifficulty === difficulty ? styles.pillActive : ""}`} onClick={() => { setSelectedDifficulty(difficulty); setChoice(null); setAnswerResult(null); }} disabled={!q || q.attempted}>{DIFFICULTY_LABEL[difficulty]} {q?.attempted ? "· použito" : q ? `· +${q.damage}` : "· nedostupné"}</button>;
          })}</div>
          {selectedQuestion ? <div className={styles.raidQuestion}>
            <StudioTag tone="blue">{DIFFICULTY_LABEL[selectedQuestion.difficulty]} · příspěvek až {selectedQuestion.damage}</StudioTag>
            <h3>{selectedQuestion.prompt}</h3>
            <div className={styles.optionList}>{selectedQuestion.options.map((option, index) => <button key={option} onClick={() => setChoice(index)} className={`${styles.optionButton} ${choice === index ? styles.optionSelected : ""}`} aria-pressed={choice === index}><span className={styles.optionLetter}>{String.fromCharCode(65 + index)}</span>{option}</button>)}</div>
            <div className={styles.controlRow}><StudioButton variant="primary" onClick={() => void answer()} disabled={choice === null || busy || data.phase === 0}>Ověřit odpověď</StudioButton><span className={styles.smallText}>Odpověď nelze změnit po odeslání.</span></div>
            {answerResult && <div className={`${styles.answerReceipt} ${answerResult.correct ? styles.answerReceiptGood : styles.answerReceiptTry}`} role="status"><strong>{answerResult.correct ? `Správně · server přidal ${answerResult.damage} poškození` : "Tentokrát bez poškození"}</strong><span>{answerResult.explanation}</span></div>}
          </div> : <StudioEmpty title="V této fázi už nemáš dostupný pokus">Každá obtížnost je samostatná otázka. Po správném příspěvku se může společně otevřít další fáze.</StudioEmpty>}
        </>}
        {data.personal?.earnedCosmetic && <div className={styles.rewardCard}><BadgeCheck size={21} aria-hidden /><div><strong>{data.personal.earnedCosmetic}</strong><span>Neobchodovatelná kosmetická značka za ověřenou účast. Nemění body ani profilové statistiky.</span></div></div>}
      </StudioPanel>
    </div>

    <div className={styles.twoCol}>
      <StudioPanel><div className={styles.panelHeader}><div><h3>Události v historii</h3><p>Jen dříve uložené konfigurace, žádní simulovaní hráči.</p></div></div>{data.history?.length ? <ul className={styles.dataList}>{data.history.map((item, index) => <li key={`${item.createdAt}-${index}`}><span>{item.title} · {item.status}</span><strong>{new Date(item.createdAt).toLocaleDateString("cs-CZ")}</strong></li>)}</ul> : <StudioEmpty title="Zatím žádná historie">Nové události se objeví po konfiguraci správcem.</StudioEmpty>}</StudioPanel>
      {data.admin && <StudioPanel><div className={styles.panelHeader}><div><h3>Nastavení události</h3><p>Pouze správce. Nová konfigurace archivuje předchozí nastavení.</p></div><ShieldCheck size={18} aria-hidden /></div>
        <div className={styles.stack}><label className={styles.field}>Název<input className={styles.input} value={adminTitle} maxLength={80} onChange={(event) => setAdminTitle(event.target.value)} /></label><label className={styles.field}>Boss<select className={styles.select} value={adminBoss} onChange={(event) => setAdminBoss(event.target.value)}>{BOSS_GALLERY.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}</select></label><label className={styles.field}>Společné zdraví<input className={styles.input} type="number" min={300} max={20000} step={50} value={adminHealth} onChange={(event) => setAdminHealth(Number(event.target.value))} /></label><label className={styles.field}>Stav<select className={styles.select} value={adminStatus} onChange={(event) => setAdminStatus(event.target.value)}><option value="active">Otevřená</option><option value="paused">Pozastavená</option><option value="ended">Ukončená</option></select></label><StudioButton variant="primary" onClick={() => void configure()} disabled={busy}>Uložit konfiguraci</StudioButton>{adminMessage && <p role="status" className={styles.smallText}>{adminMessage}</p>}</div>
      </StudioPanel>}
    </div>
  </div>;
}

export function CareerExplorer() {
  const [category, setCategory] = useState("Všechny obory");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState(CAREERS[0].id);
  const [scenarioAnswer, setScenarioAnswer] = useState("");
  const categories = ["Všechny obory", ...new Set(CAREERS.map((career) => career.category))];
  const visible = CAREERS.filter((career) => (category === "Všechny obory" || career.category === category) && `${career.name} ${career.category} ${career.subjects.join(" ")}`.toLowerCase().includes(search.toLowerCase()));
  const selected = CAREERS.find((career) => career.id === selectedId) ?? visible[0] ?? CAREERS[0];
  const relatedCareers = CAREERS.filter((career) => career.id !== selected.id && (career.subjects.some((subject) => selected.subjects.includes(subject)) || career.skills.some((skill) => selected.skills.includes(skill)))).slice(0, 5);

  return <div className={styles.pageGrid}>
    <StudioPanel><div className={styles.panelHeader}><div><h2>Propojení předmětů a povolání</h2><p>Výběr profese zvýrazní společné školní předměty, dovednosti i související směry.</p></div><StudioTag tone="green">Český kontext</StudioTag></div>
      <div className={styles.careerControls}><label className={styles.searchBar}><Search size={17} aria-hidden /><input className={styles.input} placeholder="Hledat profesi, předmět nebo obor" value={search} onChange={(event) => setSearch(event.target.value)} /></label><select className={styles.select} aria-label="Filtrovat obor" value={category} onChange={(event) => setCategory(event.target.value)}>{categories.map((item) => <option key={item}>{item}</option>)}</select></div>
      <div className={styles.careerGraph} aria-label="Vztah mezi profesí, předměty a dovednostmi">
        <div className={styles.graphColumn}><small>PROFESE</small>{visible.map((career) => <button key={career.id} onClick={() => { setSelectedId(career.id); setScenarioAnswer(""); }} className={`${styles.graphNode} ${career.id === selected.id ? styles.graphNodeActive : ""}`}>{career.name}</button>)}</div>
        <div className={styles.graphLinks} aria-hidden><span>···</span><span>···</span><span>···</span><span>···</span></div>
        <div className={styles.graphColumn}><small>PŘEDMĚTY A DOVEDNOSTI</small>{selected.subjects.map((item) => <span key={`s-${item}`} className={styles.subjectNode}>{item}</span>)}{selected.skills.map((item) => <span key={`k-${item}`} className={styles.skillNode}>{item}</span>)}</div>
        <div className={styles.graphLinks} aria-hidden><span>···</span><span>···</span><span>···</span></div>
        <div className={styles.graphColumn}><small>PŘÍBUZNÉ SMĚRY</small>{selected.related.map((item) => <span key={item} className={styles.relatedNode}>{item}</span>)}{relatedCareers.map((career) => <button key={career.id} className={styles.relatedLink} onClick={() => { setSelectedId(career.id); setScenarioAnswer(""); }}>{career.name}</button>)}</div>
      </div>
    </StudioPanel>
    <div className={styles.twoCol}>
      <StudioPanel><div className={styles.panelHeader}><div><StudioTag tone="amber">{selected.category}</StudioTag><h2 className={styles.careerTitle}>{selected.name}</h2></div><MapPin size={18} aria-hidden /></div><h3>Typické činnosti</h3><ul className={styles.bulletList}>{selected.duties.map((item) => <li key={item}>{item}</li>)}</ul><hr className={styles.divider} /><h3>Možná vzdělávací cesta</h3><p>{selected.pathway}</p><h3>Ukázkový projekt</h3><p>{selected.project}</p></StudioPanel>
      <StudioPanel><div className={styles.panelHeader}><div><h3>Vyzkoušej si situaci</h3><p>{selected.scenario}</p></div><Leaf size={18} aria-hidden /></div><label className={styles.field}>Jak bys postupoval/a?<textarea className={styles.textarea} value={scenarioAnswer} onChange={(event) => setScenarioAnswer(event.target.value.slice(0, 500))} placeholder="Zapiš si vlastní postup — odpověď se neodesílá." /></label><p className={styles.smallText}>Tvoje poznámka zůstává pouze v tomto panelu a nikam se neukládá.</p><h3>Související zdroje</h3><ul className={styles.sourceList}>{selected.sources.map((source) => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.label}<ExternalLink size={13} aria-hidden /></a></li>)}</ul></StudioPanel>
    </div>
  </div>;
}

function DiagramDrawing({ diagram, onSelect, selectedPart, zoom }: { diagram: Diagram; onSelect: (id: string) => void; selectedPart: string | null; zoom: number }) {
  const partIndex = (id: string) => diagram.parts.findIndex((part) => part.id === id) + 1;
  return <div className={styles.diagramViewport} style={{ overflow: "auto" }}>
    <svg className={styles.svgDiagram} viewBox="0 0 1000 600" style={{ width: `${zoom * 100}%`, maxWidth: "none" }} role="group" aria-label={diagram.title}>
      {diagram.view === "computer" && <g>
        <rect x="160" y="90" width="680" height="420" rx="22" fill="#243b3f" stroke="#a4b4a2" strokeWidth="8" /><rect x="235" y="135" width="530" height="325" rx="12" fill="#345846" stroke="#d8a45b" strokeWidth="5" />
        <rect x="390" y="190" width="150" height="115" rx="9" fill="#687e75" stroke="#e0c88d" strokeWidth="5" /><rect x="595" y="185" width="125" height="65" rx="7" fill="#394f74" stroke="#90c4d1" strokeWidth="4" />
        <rect x="285" y="355" width="180" height="55" rx="7" fill="#8a6b45" stroke="#e0c88d" strokeWidth="4" /><path d="M300 305h380M545 225v140M450 320v35M595 250h120" stroke="#d5c48d" strokeWidth="8" strokeDasharray="14 9" />
      </g>}
      {diagram.view === "plant" && <g>
        <ellipse cx="500" cy="300" rx="350" ry="230" fill="#2c584b" stroke="#a9c581" strokeWidth="20" /><ellipse cx="500" cy="300" rx="320" ry="200" fill="#28413d" stroke="#6d9f78" strokeWidth="9" />
        <circle cx="485" cy="300" r="82" fill="#6d5e8e" stroke="#c5a7da" strokeWidth="8" /><ellipse cx="685" cy="210" rx="72" ry="42" fill="#527d50" stroke="#a8cb80" strokeWidth="7" transform="rotate(-27 685 210)" /><ellipse cx="650" cy="390" rx="92" ry="48" fill="#41764a" stroke="#afd178" strokeWidth="7" transform="rotate(24 650 390)" />
        <circle cx="300" cy="230" r="35" fill="#516d9b" stroke="#a9c6da" strokeWidth="6" /><circle cx="710" cy="315" r="22" fill="#ccb174" />
      </g>}
      {diagram.view === "circuit" && <g>
        <path d="M220 300H780V160H220V300" fill="none" stroke="#d5c895" strokeWidth="11" />
        <path d="M220 242v116M250 267v67" stroke="#d8a45b" strokeWidth="10" /><path d="M470 160v140M470 300l45-28 45 28-45 28z" fill="#536f75" stroke="#a9d0d3" strokeWidth="7" />
        <path d="M720 140v40M690 160h60" stroke="#8fd0c1" strokeWidth="8" />
      </g>}
      {diagram.view === "lever" && <g>
        <path d="M220 380L805 220" stroke="#d8a45b" strokeWidth="30" strokeLinecap="round" /><path d="M470 430l70-122 70 122z" fill="#6d8391" stroke="#c8d4d1" strokeWidth="8" /><rect x="175" y="260" width="90" height="100" rx="8" fill="#9b7450" stroke="#e1c78a" strokeWidth="6" /><path d="M820 195v145M780 270h80" stroke="#9bc3c7" strokeWidth="9" />
      </g>}
      {diagram.parts.map((part) => {
        const x = part.x * 10, y = part.y * 6;
        return <g key={part.id} className={`${styles.hotspot} ${styles.diagramHotspot}`} onClick={() => onSelect(part.id)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onSelect(part.id); } }} role="button" tabIndex={0} aria-label={`Část ${partIndex(part.id)}: ${part.label}`} aria-pressed={selectedPart === part.id}>
          <circle cx={x} cy={y} r="19" style={selectedPart === part.id ? { fill: "#a7d39a", stroke: "#f0dfc0" } : undefined} /><text x={x} y={y + 6} textAnchor="middle" fontSize="16" fontWeight="800" fill="#17252b">{partIndex(part.id)}</text>
        </g>;
      })}
    </svg>
  </div>;
}

export function VisualDictionary() {
  const [category, setCategory] = useState("Vše");
  const [query, setQuery] = useState("");
  const [selectedDiagramId, setSelectedDiagramId] = useState(DIAGRAMS[0].id);
  const [selectedPartId, setSelectedPartId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [exerciseTarget, setExerciseTarget] = useState(DIAGRAMS[0].parts[0].id);
  const [chosenLabel, setChosenLabel] = useState<string | null>(null);
  const [exerciseFeedback, setExerciseFeedback] = useState("");
  const categories = ["Vše", ...new Set(DIAGRAMS.map((diagram) => diagram.category))];
  const available = DIAGRAMS.filter((diagram) => (category === "Vše" || diagram.category === category) && `${diagram.title} ${diagram.category} ${diagram.parts.map((part) => part.label).join(" ")}`.toLowerCase().includes(query.toLowerCase()));
  const diagram = DIAGRAMS.find((item) => item.id === selectedDiagramId) ?? available[0] ?? DIAGRAMS[0];
  const part = diagram.parts.find((item) => item.id === selectedPartId);
  const exercisePart = diagram.parts.find((item) => item.id === exerciseTarget) ?? diagram.parts[0];

  function chooseDiagram(id: string) {
    const found = DIAGRAMS.find((item) => item.id === id) ?? DIAGRAMS[0];
    setSelectedDiagramId(id); setSelectedPartId(null); setChosenLabel(null); setExerciseTarget(found.parts[0].id); setExerciseFeedback("");
  }
  function checkLabel() {
    if (!chosenLabel) { setExerciseFeedback("Nejprve vyber štítek."); return; }
    if (chosenLabel === exerciseTarget) setExerciseFeedback(`Správně: ${exercisePart.label}. ${exercisePart.detail}`);
    else setExerciseFeedback("Tento štítek patří k jiné části. Zkus znovu — chybný pokus nic nemaže.");
  }
  function nextExercise() {
    const index = diagram.parts.findIndex((item) => item.id === exerciseTarget);
    const next = diagram.parts[(index + 1) % diagram.parts.length];
    setExerciseTarget(next.id); setChosenLabel(null); setExerciseFeedback("");
  }
  function pronounce(text: string) {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text); utterance.lang = "cs-CZ"; utterance.rate = 0.92; window.speechSynthesis.speak(utterance);
  }

  return <div className={styles.pageGrid}>
    <StudioPanel><div className={styles.panelHeader}><div><h2>Schéma a pojmy</h2><p>Vyber kategorii, vyhledej součást, přibliž schéma nebo si vyzkoušej označování.</p></div><StudioTag tone="blue">Původní diagramy</StudioTag></div>
      <div className={styles.dictionaryControls}><label className={styles.searchBar}><Search size={16} aria-hidden /><input className={styles.input} placeholder="Hledat pojem nebo součást" value={query} onChange={(event) => setQuery(event.target.value)} /></label><select className={styles.select} aria-label="Kategorie schématu" value={category} onChange={(event) => setCategory(event.target.value)}>{categories.map((item) => <option key={item}>{item}</option>)}</select></div>
      <div className={styles.pillGroup}>{available.map((item) => <button key={item.id} onClick={() => chooseDiagram(item.id)} className={`${styles.pillButton} ${item.id === diagram.id ? styles.pillActive : ""}`}>{item.category}</button>)}</div>
    </StudioPanel>
    {!available.length ? <StudioEmpty title="Nic jsme nenašli">Zkus jiné slovo nebo kategorii.</StudioEmpty> : <div className={styles.dictionaryGrid}>
      <StudioPanel><div className={styles.panelHeader}><div><h2>{diagram.title}</h2><p>{diagram.summary}</p></div><div className={styles.controlRow}><label className={styles.zoomControl}>Přiblížení <input aria-label="Přiblížení schématu" type="range" min="0.8" max="1.35" step="0.05" value={zoom} onChange={(event) => setZoom(Number(event.target.value))} /></label><StudioButton variant="quiet" onClick={() => setZoom(1)}>1×</StudioButton></div></div>
        <DiagramDrawing diagram={diagram} onSelect={setSelectedPartId} selectedPart={selectedPartId} zoom={zoom} />
        <div className={styles.diagramParts}>{diagram.parts.map((item, index) => <button className={`${styles.diagramPart} ${selectedPartId === item.id ? styles.diagramPartActive : ""}`} key={item.id} onClick={() => setSelectedPartId(item.id)}><span>{index + 1}</span><strong>{item.label}</strong></button>)}</div>
        <h3 className={styles.partsHeading}>Označovat součást</h3>
        <div className={styles.labelBank} aria-label="Štítky k přetažení nebo výběru">{diagram.parts.map((item) => <button key={item.id} draggable onDragStart={(event) => { event.dataTransfer.setData("text/plain", item.id); setChosenLabel(item.id); }} className={`${styles.labelChip} ${chosenLabel === item.id ? styles.labelChipActive : ""}`} onClick={() => setChosenLabel(item.id)}>{item.label}</button>)}</div>
        <div className={styles.controlRow}><StudioButton variant="primary" onClick={checkLabel}>Zkontrolovat štítek</StudioButton><StudioButton variant="secondary" onClick={nextExercise}>Další pojem <ArrowRight size={14} aria-hidden /></StudioButton>{exercisePart && <StudioTag tone="muted">Cíl: označ {exercisePart.label.split(" ")[0]}…</StudioTag>}</div>
        {exerciseFeedback && <p className={styles.exerciseFeedback} role="status">{exerciseFeedback}</p>}
      </StudioPanel>
      <aside className={styles.pageGrid}>
        <StudioPanel><div className={styles.panelHeader}><div><h3>Vybraná část</h3><p>Aktivuj bod kliknutím nebo klávesou Enter.</p></div></div>{part ? <><StudioTag tone="amber">{diagram.category}</StudioTag><h2 className={styles.partTitle}>{part.label}</h2><p>{part.detail}</p><StudioButton variant="quiet" onClick={() => pronounce(part.label)}><Volume2 size={15} aria-hidden /> Vyslovit pojem</StudioButton></> : <StudioEmpty title="Vyber označený bod">Na schématu můžeš otevřít popis každé části.</StudioEmpty>}</StudioPanel>
        <StudioPanel><h3>Další pojmy v tomto schématu</h3><ul className={styles.dataList}>{diagram.parts.map((item) => <li key={item.id}><button onClick={() => setSelectedPartId(item.id)}>{item.label}</button><span>{item.detail.slice(0, 70)}…</span></li>)}</ul><p className={styles.smallText}>Schéma je zjednodušené a není v měřítku. Podrobnější informace najdeš v ověřeném zdroji.</p><ul className={styles.sourceList}>{diagram.sources.map((source) => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.label}<ExternalLink size={13} aria-hidden /></a></li>)}</ul></StudioPanel>
      </aside>
    </div>}
  </div>;
}

export function VirtualMuseum({ state, update }: { state: FeatureState; update: (next: FeatureState | ((current: FeatureState) => FeatureState)) => void }) {
  const [hall, setHall] = useState("Všechny sály");
  const [selectedId, setSelectedId] = useState(typeof state.exhibitId === "string" ? state.exhibitId : MUSEUM_EXHIBITS[0].id);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [feedback, setFeedback] = useState("");
  const [guideMode, setGuideMode] = useState(false);
  const halls = ["Všechny sály", ...new Set(MUSEUM_EXHIBITS.map((item) => item.hall))];
  const exhibits = MUSEUM_EXHIBITS.filter((item) => hall === "Všechny sály" || item.hall === hall);
  const exhibit = MUSEUM_EXHIBITS.find((item) => item.id === selectedId) ?? exhibits[0] ?? MUSEUM_EXHIBITS[0];
  const found = Array.isArray(state.foundExhibits) ? state.foundExhibits as string[] : [];
  const scene = exhibit.hall === "Astronomie" ? "night" : exhibit.hall === "Technologie" ? "workshop" : exhibit.hall === "Umění" ? "museum" : exhibit.hall.includes("České") || exhibit.hall === "Dějiny" ? "archive" : "forest";

  function selectExhibit(id: string) { setSelectedId(id); setSelectedOption(null); setFeedback(""); update((current) => ({ ...current, exhibitId: id })); }
  function checkExhibit() {
    if (selectedOption === null) { setFeedback("Vyber odpověď a potom ji ověř."); return; }
    const correct = selectedOption === exhibit.correct;
    setFeedback(correct ? `Správně. ${exhibit.fact}` : "Zkus se vrátit k popisku exponátu a ověř, co je skutečně doloženo.");
    if (correct && !found.includes(exhibit.id)) update((current) => ({ ...current, foundExhibits: [...found, exhibit.id] }));
  }
  function nextExhibit() {
    const index = MUSEUM_EXHIBITS.findIndex((item) => item.id === selectedId);
    selectExhibit(MUSEUM_EXHIBITS[(index + 1) % MUSEUM_EXHIBITS.length].id);
  }
  function previousExhibit() {
    const index = MUSEUM_EXHIBITS.findIndex((item) => item.id === selectedId);
    selectExhibit(MUSEUM_EXHIBITS[(index - 1 + MUSEUM_EXHIBITS.length) % MUSEUM_EXHIBITS.length].id);
  }

  return <div className={styles.pageGrid}>
    <StudioPanel><div className={styles.panelHeader}><div><h2>Mapa muzea</h2><p>Vyber sál nebo bod na mapě. Prohlídku můžeš vést krok za krokem, nebo si exponáty prohlížet volně.</p></div><StudioTag tone="green">{found.length} / {MUSEUM_EXHIBITS.length} objevů</StudioTag></div><div className={styles.museumMap}><div className={styles.museumHallways} aria-hidden /><div className={styles.museumMapRooms}>{MUSEUM_EXHIBITS.map((item, index) => <button key={item.id} onClick={() => { setHall(item.hall); selectExhibit(item.id); }} className={`${styles.museumRoom} ${item.id === exhibit.id ? styles.museumRoomActive : ""} ${found.includes(item.id) ? styles.museumRoomFound : ""}`}><span>{String(index + 1).padStart(2,"0")}</span><strong>{item.hall}</strong><small>{item.title}</small></button>)}</div></div><div className={styles.controlRow}><label className={styles.field}>Sál<select className={styles.select} value={hall} onChange={(event) => setHall(event.target.value)}>{halls.map((item) => <option key={item}>{item}</option>)}</select></label><StudioButton variant={guideMode ? "primary" : "secondary"} onClick={() => setGuideMode((value) => !value)}><BookOpen size={15} aria-hidden /> {guideMode ? "Ukončit prohlídku" : "Spustit krátkou prohlídku"}</StudioButton></div></StudioPanel>
    <div className={styles.museumGrid}>
      <StudioPanel><div className={styles.museumScene}><PixelStage scene={scene} label={`${exhibit.hall} · ${exhibit.label}`}><div className={styles.exhibitPlinth}><span className={styles.exhibitMark} aria-hidden>{exhibit.id === "stars" ? "✦" : exhibit.id === "cell" ? "◉" : exhibit.id === "printing" ? "▤" : exhibit.id === "pendulum" ? "◌" : exhibit.id === "czech" ? "✣" : "◇"}</span><strong>{exhibit.label}</strong><span>{exhibit.title}</span><button className={styles.exhibitHotspot} onClick={() => update((current) => ({ ...current, discoveredObjects: [...new Set([...(Array.isArray(current.discoveredObjects) ? current.discoveredObjects as string[] : []), exhibit.id])] }))} aria-label="Prozkoumat exponát">Prozkoumat</button></div></PixelStage></div><div className={styles.controlRow}><StudioButton variant="quiet" onClick={previousExhibit}><ArrowLeft size={14} aria-hidden /> Předchozí</StudioButton><StudioButton variant="secondary" onClick={nextExhibit}>Další exponát <ArrowRight size={14} aria-hidden /></StudioButton></div></StudioPanel>
      <aside className={styles.pageGrid}>
        <StudioPanel><div className={styles.panelHeader}><div><StudioTag tone="amber">{exhibit.hall}</StudioTag><h2 className={styles.exhibitTitle}>{exhibit.title}</h2></div><MapPin size={18} aria-hidden /></div><p className={styles.exhibitFact}>{exhibit.fact}</p><StudioCallout tone="warning"><strong>Ilustrativní rekonstrukce:</strong> {exhibit.reconstruction}</StudioCallout><div className={styles.sourceItem}><a href={exhibit.source.url} target="_blank" rel="noreferrer">{exhibit.source.label}<ExternalLink size={14} aria-hidden /></a></div></StudioPanel>
        <StudioPanel><div className={styles.panelHeader}><div><h3>Výzva u exponátu</h3><p>Krátká otázka vychází z uvedeného popisku.</p></div><StudioTag tone={found.includes(exhibit.id) ? "green" : "muted"}>{found.includes(exhibit.id) ? "Nalezeno" : "Sbírka"}</StudioTag></div><p className={styles.museumPrompt}>{exhibit.challenge}</p><div className={styles.optionList}>{exhibit.options.map((option, index) => <button key={option} onClick={() => setSelectedOption(index)} className={`${styles.optionButton} ${selectedOption === index ? styles.optionSelected : ""}`} aria-pressed={selectedOption === index}><span className={styles.optionLetter}>{String.fromCharCode(65 + index)}</span>{option}</button>)}</div><div className={styles.controlRow}><StudioButton variant="primary" onClick={checkExhibit}>Ověřit výzvu</StudioButton>{guideMode && <StudioTag tone="blue">Průvodce: {MUSEUM_EXHIBITS.findIndex((item) => item.id === exhibit.id) + 1} / {MUSEUM_EXHIBITS.length}</StudioTag>}</div>{feedback && <p className={styles.exerciseFeedback} role="status">{feedback}</p>}</StudioPanel>
      </aside>
    </div>
    <StudioPanel><div className={styles.panelHeader}><div><h3>Sbírka návštěvníka</h3><p>Objevy se ukládají pouze v prohlížeči; nejsou to školní výsledky.</p></div></div><ProgressMeter value={found.length} max={MUSEUM_EXHIBITS.length} label="Prozkoumané exponáty" tone="amber" /><div className={styles.collectionStrip}>{found.map((id) => { const item = MUSEUM_EXHIBITS.find((entry) => entry.id === id); return item ? <StudioTag key={id} tone="green">✓ {item.title}</StudioTag> : null; })}</div></StudioPanel>
  </div>;
}
