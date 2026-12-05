import type { Locale } from "./config";

// Texty šuplíku šatníku a sekce Sbírka ve Svatyni. Starší texty (názvy slotů, vzorů, filtrů…)
// se berou z profile.ts, avatar-custom.ts, profile-tabs.ts a profile-hero.ts, tady je jen nové.
export type WardrobeText = {
  title: string;
  tabsLabel: string;
  tabColors: string;
  tabTransform: string;
  save: string;
  saving: string;
  saved: string;
  resetToSaved: string;
  close: string;
  unsavedBadge: string;
  failedGeneric: string;
  failedNetwork: string;
  failedValidation: string;
  failedPartial: string;
  conflictTitle: string;
  conflictBody: string;
  overwrite: string;
  loadCurrent: string;
  equip: string;
  equipped: string;
  locked: string;
  lockedNotEquippable: string;
  noneFrame: string;
  noneBanner: string;
  transformHint: string;
  partsLoading: string;
  confirmTitle: string;
  confirmBody: string;
  confirmSave: string;
  confirmDiscard: string;
  confirmContinue: string;
  favorite: string;
  worn: string;
  wornLimit: string;
  patternColorOriginal: string;
  // ColorEditor
  pad: string;
  hue: string;
  hex: string;
  hexInvalid: string;
  resetColor: string;
  nativePicker: string;
  contrastOn: string;
  contrastGood: string;
  contrastLow: string;
  currentColor: string;
  originalColor: string;
  // Sbírka
  collectionNow: string;
  openWardrobe: string;
  filterEmpty: { all: string; unlocked: string; locked: string; fav: string };
  filterLabel: string;
  owned: string;
  statOpen: string;
};

const cs: WardrobeText = {
  title: "Šatník",
  tabsLabel: "Části šatníku",
  tabColors: "Barvy a vzory",
  tabTransform: "Proměna",
  save: "Uložit změny",
  saving: "Ukládám…",
  saved: "Uloženo",
  resetToSaved: "Vrátit uložené",
  close: "Zavřít šatník",
  unsavedBadge: "Neuložené změny",
  failedGeneric: "Uložení se nepodařilo.",
  failedNetwork: "Spojení selhalo, zkus to znovu.",
  failedValidation: "Server některou změnu nepřijal.",
  failedPartial: "Část změn se uložila, zbytek ne. Zkus Uložit znovu.",
  conflictTitle: "Vzhled se mezitím změnil jinde",
  conflictBody: "Na jiném zařízení nebo v jiné kartě se uložil jiný vzhled. Můžeš ho přepsat svými změnami, nebo načíst aktuální.",
  overwrite: "Přepsat",
  loadCurrent: "Načíst aktuální",
  equip: "Nasadit",
  equipped: "Nasazeno",
  locked: "Zamčeno",
  lockedNotEquippable: "Zamčené, zatím nejde nasadit",
  noneFrame: "Bez rámečku",
  noneBanner: "Bez pozadí",
  transformHint: "Jak se postava promění po kliknutí na scénu.",
  partsLoading: "Načítám model…",
  confirmTitle: "Neuložené změny",
  confirmBody: "Máš rozpracovaný vzhled, který ještě není uložený.",
  confirmSave: "Uložit změny",
  confirmDiscard: "Zahodit změny",
  confirmContinue: "Pokračovat v úpravách",
  favorite: "Oblíbené",
  worn: "Nasazené doplňky",
  wornLimit: "Najednou nejvýše",
  patternColorOriginal: "Bílá (výchozí)",
  pad: "Sytost a jas",
  hue: "Odstín",
  hex: "Kód barvy",
  hexInvalid: "Zadej 3 nebo 6 hexadecimálních číslic.",
  resetColor: "Původní barva",
  nativePicker: "Systémový výběr",
  contrastOn: "Čitelnost",
  contrastGood: "dobrá",
  contrastLow: "slabá",
  currentColor: "Vybraná barva",
  originalColor: "Původní",
  collectionNow: "Co mám teď na sobě",
  openWardrobe: "Otevřít šatník",
  filterEmpty: {
    all: "Zatím tu nic není.",
    unlocked: "Zatím nemáš nic odemčeného.",
    locked: "Máš odemčeno vše.",
    fav: "Zatím žádné oblíbené, označ si je hvězdičkou.",
  },
  filterLabel: "Filtr sbírky",
  owned: "Mám",
  statOpen: "Otevřít v šatníku",
};

const en: WardrobeText = {
  title: "Wardrobe",
  tabsLabel: "Wardrobe sections",
  tabColors: "Colours and patterns",
  tabTransform: "Transform",
  save: "Save changes",
  saving: "Saving…",
  saved: "Saved",
  resetToSaved: "Revert to saved",
  close: "Close wardrobe",
  unsavedBadge: "Unsaved changes",
  failedGeneric: "Saving failed.",
  failedNetwork: "Connection failed, please try again.",
  failedValidation: "The server rejected one of the changes.",
  failedPartial: "Some changes were saved, the rest were not. Try Save again.",
  conflictTitle: "Your look changed elsewhere",
  conflictBody: "A different look was saved on another device or tab. You can overwrite it with your changes or load the current one.",
  overwrite: "Overwrite",
  loadCurrent: "Load current",
  equip: "Equip",
  equipped: "Equipped",
  locked: "Locked",
  lockedNotEquippable: "Locked, can't be equipped yet",
  noneFrame: "No frame",
  noneBanner: "No background",
  transformHint: "How the character transforms when you click the stage.",
  partsLoading: "Loading model…",
  confirmTitle: "Unsaved changes",
  confirmBody: "You have a look in progress that has not been saved yet.",
  confirmSave: "Save changes",
  confirmDiscard: "Discard changes",
  confirmContinue: "Continue editing",
  favorite: "Favourite",
  worn: "Worn accessories",
  wornLimit: "At most",
  patternColorOriginal: "White (default)",
  pad: "Saturation and brightness",
  hue: "Hue",
  hex: "Colour code",
  hexInvalid: "Enter 3 or 6 hexadecimal digits.",
  resetColor: "Original colour",
  nativePicker: "System picker",
  contrastOn: "Readability",
  contrastGood: "good",
  contrastLow: "low",
  currentColor: "Selected colour",
  originalColor: "Original",
  collectionNow: "What I'm wearing now",
  openWardrobe: "Open wardrobe",
  filterEmpty: {
    all: "Nothing here yet.",
    unlocked: "You haven't unlocked anything yet.",
    locked: "You have unlocked everything.",
    fav: "No favourites yet, mark some with the star.",
  },
  filterLabel: "Collection filter",
  owned: "Owned",
  statOpen: "Open in wardrobe",
};

const T: Record<Locale, WardrobeText> = { cs, en, de: en, ru: en, uk: en, ja: en, es: en, fr: en };

export function getWardrobeText(locale: Locale): WardrobeText {
  return T[locale] ?? en;
}
