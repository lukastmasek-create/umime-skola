// Interaktivní světy na webu: stálé hry (src/app/[locale]/stale-hry/*) a únikové místnosti (ROOMS).
// Počet místností drží test src/lib/home-worlds.test.ts ve shodě se skutečným seznamem.
export const IDLE_WORLDS = ["farma", "mesto", "zakladna", "ekonomika", "mazlicci"] as const;
export const ESCAPE_ROOM_COUNT = 9;
export const INTERACTIVE_WORLD_COUNT = IDLE_WORLDS.length + ESCAPE_ROOM_COUNT;
