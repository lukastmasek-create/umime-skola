import { tr8, type Locale } from "./config";

const messages = {
  overview: tr8("Přehled zkratek", "Shortcut reference", "Tastenkürzel-Übersicht", "Список сочетаний клавиш", "Список сполучень клавіш", "ショートカット一覧", "Guía de atajos", "Guide des raccourcis"),
  shortcuts: tr8("Zkratky", "Shortcuts", "Tastenkürzel", "Сочетания клавиш", "Сполучення клавіш", "ショートカット", "Atajos", "Raccourcis"),
  menuGroup: tr8("Skupina v nabídce", "Menu group", "Menügruppe", "Группа в меню", "Група в меню", "メニューのグループ", "Grupo del menú", "Groupe du menu"),
  sections: tr8("Sekce na této stránce", "Sections on this page", "Abschnitte auf dieser Seite", "Разделы на этой странице", "Розділи на цій сторінці", "このページのセクション", "Secciones de esta página", "Sections de cette page"),
  noSections: tr8("Na této stránce nejsou žádné sekce.", "There are no sections on this page.", "Diese Seite hat keine Abschnitte.", "На этой странице нет разделов.", "На цій сторінці немає розділів.", "このページにセクションはありません。", "No hay secciones en esta página.", "Cette page ne comporte aucune section."),
  menuKeys: tr8("1–9 skupina · Esc zavře", "1–9 choose a group · Esc closes", "1–9 Gruppe wählen · Esc schließt", "1–9 выбрать группу · Esc закрыть", "1–9 вибрати групу · Esc закрити", "1–9：グループを選択 · Esc：閉じる", "1–9 elegir grupo · Esc cerrar", "1–9 choisir un groupe · Échap fermer"),
  detailKeys: tr8("1–9 vybrat · Esc zpět", "1–9 select · Esc goes back", "1–9 auswählen · Esc zurück", "1–9 выбрать · Esc назад", "1–9 вибрати · Esc назад", "1–9：選択 · Esc：戻る", "1–9 seleccionar · Esc volver", "1–9 sélectionner · Échap retour"),
  arrowKeys: tr8("šipky pohyb", "arrow keys move focus", "Pfeiltasten bewegen den Fokus", "стрелки перемещают фокус", "стрілки переміщують фокус", "矢印キー：フォーカスを移動", "flechas para mover el foco", "flèches pour déplacer le focus"),
};

export function getShortcutOverlayText(locale: Locale) {
  return {
    overview: messages.overview[locale],
    shortcuts: messages.shortcuts[locale],
    menuGroup: messages.menuGroup[locale],
    sections: messages.sections[locale],
    noSections: messages.noSections[locale],
    menuKeys: messages.menuKeys[locale],
    detailKeys: messages.detailKeys[locale],
    arrowKeys: messages.arrowKeys[locale],
  };
}
