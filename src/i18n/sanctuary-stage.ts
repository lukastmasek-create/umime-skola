import type { Locale } from "./config";

// Texty scény postavy ve Svatyni profilu (CharacterStage).
export type StageText = {
  stageLabel: string;
  toolbarLabel: string;
  zoomIn: string;
  zoomOut: string;
  rotateLeft: string;
  rotateRight: string;
  resetView: string;
  hint: string;
  loading: string;
  backdropLabel: string;
  floatingClose: string;
  floatingBack: string;
  floatingLabel: string;
};

const cs: StageText = {
  stageLabel: "Scéna postavy",
  toolbarLabel: "Ovládání pohledu na postavu",
  zoomIn: "Přiblížit",
  zoomOut: "Oddálit",
  rotateLeft: "Otočit doleva",
  rotateRight: "Otočit doprava",
  resetView: "Obnovit pohled",
  hint: "Tažením postavu otočíš, kolečkem nebo tlačítky přiblížíš.",
  loading: "Načítám scénu postavy",
  backdropLabel: "Zarámované pozadí postavy",
  floatingClose: "Skrýt malý náhled postavy",
  floatingBack: "Zpět na scénu postavy",
  floatingLabel: "Malý náhled postavy",
};

const en: StageText = {
  stageLabel: "Character stage",
  toolbarLabel: "Character view controls",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  rotateLeft: "Rotate left",
  rotateRight: "Rotate right",
  resetView: "Reset view",
  hint: "Drag to turn the character, use the wheel or buttons to zoom.",
  loading: "Loading the character stage",
  backdropLabel: "Framed character backdrop",
  floatingClose: "Hide the small character preview",
  floatingBack: "Back to the character stage",
  floatingLabel: "Small character preview",
};

type StageControls = {
  preview: string;
  equipped: string;
  form: string;
  base: string;
  branches: { a: string; b: string; extras: string };
  view: string;
  original: string;
  environment: string;
  skip: string;
  back: string;
  unavailable: string;
};

const controls: Record<Locale, StageControls> = {
  cs: {
    preview: "Náhled", equipped: "Můj avatar", form: "Podoba", base: "Základní",
    branches: { a: "Větev A", b: "Větev B", extras: "Další podoby" },
    view: "Pohled", original: "Původní model", environment: "Miniaturní svět",
    skip: "Přeskočit proměnu", back: "Zpět", unavailable: "3D náhled není k dispozici.",
  },
  en: {
    preview: "Preview", equipped: "My avatar", form: "Form", base: "Original",
    branches: { a: "Evolution A", b: "Evolution B", extras: "Other forms" },
    view: "View", original: "Original model", environment: "Miniature world",
    skip: "Skip transformation", back: "Back", unavailable: "3D preview unavailable.",
  },
  de: {
    preview: "Vorschau", equipped: "Mein Avatar", form: "Gestalt", base: "Grundform",
    branches: { a: "Entwicklung A", b: "Entwicklung B", extras: "Weitere Formen" },
    view: "Ansicht", original: "Originalmodell", environment: "Miniaturwelt",
    skip: "Verwandlung überspringen", back: "Zurück", unavailable: "3D-Vorschau nicht verfügbar.",
  },
  es: {
    preview: "Vista previa", equipped: "Mi avatar", form: "Forma", base: "Original",
    branches: { a: "Evolución A", b: "Evolución B", extras: "Otras formas" },
    view: "Vista", original: "Modelo original", environment: "Mundo en miniatura",
    skip: "Saltar transformación", back: "Volver", unavailable: "Vista 3D no disponible.",
  },
  fr: {
    preview: "Aperçu", equipped: "Mon avatar", form: "Forme", base: "De base",
    branches: { a: "Évolution A", b: "Évolution B", extras: "Autres formes" },
    view: "Vue", original: "Modèle original", environment: "Monde miniature",
    skip: "Passer la transformation", back: "Retour", unavailable: "Aperçu 3D indisponible.",
  },
  ru: {
    preview: "Просмотр", equipped: "Мой аватар", form: "Облик", base: "Основной",
    branches: { a: "Ветвь А", b: "Ветвь Б", extras: "Другие облики" },
    view: "Вид", original: "Исходная модель", environment: "Миниатюрный мир",
    skip: "Пропустить превращение", back: "Назад", unavailable: "Просмотр в 3D недоступен.",
  },
  uk: {
    preview: "Перегляд", equipped: "Мій аватар", form: "Вигляд", base: "Основний",
    branches: { a: "Гілка А", b: "Гілка Б", extras: "Інші форми" },
    view: "Огляд", original: "Початкова модель", environment: "Мініатюрний світ",
    skip: "Пропустити перетворення", back: "Назад", unavailable: "Перегляд у 3D недоступний.",
  },
  ja: {
    preview: "プレビュー", equipped: "マイアバター", form: "姿", base: "基本",
    branches: { a: "進化A", b: "進化B", extras: "その他の姿" },
    view: "表示", original: "元のモデル", environment: "ミニチュアの世界",
    skip: "変身をスキップ", back: "戻る", unavailable: "3Dプレビューは利用できません。",
  },
};

const T: Record<Locale, StageText> = {
  cs, en,
  de: { ...en, zoomIn: "Vergrößern", zoomOut: "Verkleinern", rotateLeft: "Nach links drehen", rotateRight: "Nach rechts drehen", resetView: "Ansicht zurücksetzen", hint: "Zum Drehen ziehen, zum Zoomen das Mausrad oder die Tasten verwenden." },
  es: { ...en, zoomIn: "Acercar", zoomOut: "Alejar", rotateLeft: "Girar a la izquierda", rotateRight: "Girar a la derecha", resetView: "Restablecer vista", hint: "Arrastra para girar y usa la rueda o los botones para ajustar el zoom." },
  fr: { ...en, zoomIn: "Zoom avant", zoomOut: "Zoom arrière", rotateLeft: "Tourner à gauche", rotateRight: "Tourner à droite", resetView: "Réinitialiser la vue", hint: "Fais glisser pour tourner. Utilise la molette ou les boutons pour zoomer." },
  ru: { ...en, zoomIn: "Приблизить", zoomOut: "Отдалить", rotateLeft: "Повернуть влево", rotateRight: "Повернуть вправо", resetView: "Сбросить вид", hint: "Перетаскивай, чтобы повернуть. Меняй масштаб колёсиком или кнопками." },
  uk: { ...en, zoomIn: "Наблизити", zoomOut: "Віддалити", rotateLeft: "Повернути ліворуч", rotateRight: "Повернути праворуч", resetView: "Скинути вигляд", hint: "Перетягуй, щоб обертати. Змінюй масштаб коліщатком або кнопками." },
  ja: { ...en, zoomIn: "拡大", zoomOut: "縮小", rotateLeft: "左に回転", rotateRight: "右に回転", resetView: "表示をリセット", hint: "ドラッグして回転し、ホイールかボタンで拡大・縮小できます。" },
};

export function getStageText(locale: Locale): StageText & StageControls {
  return { ...T[locale], ...controls[locale] };
}
