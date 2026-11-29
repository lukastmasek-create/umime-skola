import type { FeatureId, FeatureState } from "./types";

export function makeId(prefix = "item") {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}-${Date.now().toString(36).slice(-4)}`;
}

export function blankGame(title: string, kind: string) {
  const sceneId = makeId("scene");
  return {
    id: makeId("project"), title, kind, activeScene: sceneId, updatedAt: new Date().toISOString(),
    scenes: [{ id: sceneId, title: "První scéna", background: "forest", camera: "follow", sound: "off", tiles: Array.from({ length: 96 }, (_, index) => index > 83 ? 1 : 0) }],
    objects: [
      { id: makeId("obj"), kind: "player", title: "Hráč", x: 18, y: 64, layer: 2, collision: "solid", animation: "idle", dialogue: "Ahoj, objevovateli!" },
      { id: makeId("obj"), kind: "collectible", title: "Hvězdný střep", x: 57, y: 56, layer: 3, collision: "trigger", animation: "glow", dialogue: "Našel/našla jsi stopu." },
      { id: makeId("obj"), kind: "platform", title: "Kamenná plošina", x: 44, y: 78, layer: 1, collision: "solid", animation: "none", dialogue: "" },
    ],
    events: [{ id: makeId("event"), trigger: "dotyk objektu", condition: "hráč má předmět", action: "zobrazit dialog", text: "Skvělé pozorování!" }],
    questions: [], inventory: ["poznámkový list"], dialogue: "Za mlhou se ukrývá stará observatoř.", settings: { gravity: 8, cameraZoom: 1, music: false },
  };
}

export function defaultState(feature: FeatureId): FeatureState {
  switch (feature) {
    case "pribehy": return { campaignId: null, saves: {} };
    case "zapisnik": return { notebooks: [{ id: "notebook-main", title: "Můj první sešit", folder: "Obecné", tags: [], notes: [{ id: "note-first", title: "Nová stránka", body: "", checklist: [], tags: [], createdAt: new Date(0).toISOString(), updatedAt: new Date(0).toISOString(), sketch: "" }] }], folders: ["Obecné"], activeNotebookId: "notebook-main", activeNoteId: "note-first", query: "" };
    case "tvurce-her": return { projects: [
      { ...blankGame("Výprava za hvězdou", "Příběhová hra"), objects: [
        { id: "sample-player", kind: "player", title: "Průzkumník", x: 18, y: 62, layer: 2, collision: "solid", animation: "walk", dialogue: "Hledám signál." },
        { id: "sample-lamp", kind: "light", title: "Lucerna", x: 36, y: 48, layer: 3, collision: "none", animation: "flicker", dialogue: "Světlo ukazuje bezpečnou cestu." },
        { id: "sample-crystal", kind: "collectible", title: "Krystal", x: 72, y: 61, layer: 3, collision: "trigger", animation: "glow", dialogue: "Vzorek je bezpečně uložen." },
      ], events: [{ id: "ev-star", trigger: "dotyk krystalu", condition: "vždy", action: "přidat předmět", text: "Krystal přidán do inventáře" }] },
      { ...blankGame("Most přes mlžnou řeku", "Logická hra"), objects: [
        { id: "sample-player-2", kind: "player", title: "Stavitel", x: 15, y: 64, layer: 2, collision: "solid", animation: "idle", dialogue: "Potřebuji bezpečný most." },
        { id: "sample-bridge", kind: "platform", title: "Mostní díl", x: 48, y: 69, layer: 1, collision: "solid", animation: "none", dialogue: "Délka 4 m" },
        { id: "sample-guide", kind: "npc", title: "Geometr", x: 80, y: 58, layer: 2, collision: "trigger", animation: "talk", dialogue: "Nejdřív změř oba břehy." },
      ], events: [{ id: "ev-bridge", trigger: "stisk tlačítka", condition: "odpověď správná", action: "otevřít cestu", text: "Mostní díl je bezpečně umístěný." }] },
      { ...blankGame("Zahrada pro opylovače", "Dobrodružství"), objects: [
        { id: "sample-player-3", kind: "player", title: "Zahradník", x: 17, y: 62, layer: 2, collision: "solid", animation: "idle", dialogue: "Které rostliny přilákají opylovače?" },
        { id: "sample-flower", kind: "plant", title: "Kvetoucí rostlina", x: 48, y: 60, layer: 3, collision: "trigger", animation: "sway", dialogue: "Květ poskytuje nektar některým opylovačům." },
        { id: "sample-bee", kind: "animal", title: "Včela", x: 73, y: 44, layer: 4, collision: "trigger", animation: "fly", dialogue: "Opylování přenáší pyl mezi květy." },
      ], events: [{ id: "ev-garden", trigger: "najdi květ", condition: "odpověď správná", action: "zobrazit dialog", text: "Zahrada má více potravy i úkrytů." }] },
    ], activeProjectId: null };
    case "soustredeni": return { studyMinutes: 25, breakMinutes: 5, longBreakMinutes: 15, cyclesBeforeLongBreak: 4, objective: "", tasks: [], history: [], environment: "rainy-library", effects: true, volume: 0.15, activeSession: null };
    case "zaznam-uceni": return { selectedEventId: null, speed: 1 };
    case "karty-uspechu": return { templateId: "lantern", format: "square", palette: "amber", includeName: false, visibleStats: ["level", "lessons", "questions"] };
    case "rok-v-kostce": return { sceneIndex: 0, reducedMotion: false };
    case "zalozky": return { items: [], folders: ["Bez složky", "K zopakování"], query: "", filter: "all", sort: "recent" };
    case "kalendar-uceni": return { goalMinutes: 30, planned: {}, remindersEnabled: false, view: "month" };
    case "cteci-rezim": return { fontSize: 19, lineHeight: 1.75, width: 720, theme: "paper", speed: 1, highlights: [] };
    case "tabule": return { pages: [{ id: "page-main", title: "Stránka 1", objects: [] }], activePageId: "page-main", tool: "select", color: "#d8a45b", zoom: 1 };
    case "strom-znalosti": return { selectedSubject: "all", selectedTopic: null };
    default: return {};
  }
}
