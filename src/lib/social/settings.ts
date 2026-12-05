// Nastavení veřejného profilu: výchozí stav je soukromý, vše vypnuto. Avatar se ukazuje vždy, když je profil zapnutý.

export type PublicSettings = {
  enabled: boolean;
  allowFriendRequests: boolean;
  allowReactions: boolean;
  show: { name: boolean; level: boolean; rank: boolean; achievements: boolean };
};

export const DEFAULT_SETTINGS: PublicSettings = {
  enabled: false,
  allowFriendRequests: false,
  allowReactions: false,
  show: { name: false, level: false, rank: false, achievements: false },
};

/** Řádek tabulky PublicProfile (jen pole, která tu čteme). */
export type SettingsRow = {
  enabled: boolean;
  showName: boolean;
  showLevel: boolean;
  showRank: boolean;
  showAchievements: boolean;
  allowFriendRequests: boolean;
  allowReactions: boolean;
};

export function settingsFromRow(row: SettingsRow | null | undefined): PublicSettings {
  if (!row) return { ...DEFAULT_SETTINGS, show: { ...DEFAULT_SETTINGS.show } };
  return {
    enabled: row.enabled === true,
    allowFriendRequests: row.allowFriendRequests === true,
    allowReactions: row.allowReactions === true,
    show: {
      name: row.showName === true,
      level: row.showLevel === true,
      rank: row.showRank === true,
      achievements: row.showAchievements === true,
    },
  };
}

export type SettingsPatch = Partial<Omit<SettingsRow, never>>;

const TOP_KEYS = ["action", "enabled", "allowFriendRequests", "allowReactions", "show"];
const SHOW_KEYS = ["name", "level", "rank", "achievements"];

/**
 * Přísná validace těla uložení: jen známé klíče a jen booleany. Cokoliv jiného je chyba (null),
 * nic se neukládá napůl. Vrací částečnou změnu sloupců tabulky.
 */
export function parseSettingsPatch(body: unknown): SettingsPatch | null {
  if (!body || typeof body !== "object" || Array.isArray(body)) return null;
  const b = body as Record<string, unknown>;
  if (Object.keys(b).some((k) => !TOP_KEYS.includes(k))) return null;
  const patch: SettingsPatch = {};
  for (const key of ["enabled", "allowFriendRequests", "allowReactions"] as const) {
    if (b[key] === undefined) continue;
    if (typeof b[key] !== "boolean") return null;
    patch[key] = b[key] as boolean;
  }
  if (b.show !== undefined) {
    if (!b.show || typeof b.show !== "object" || Array.isArray(b.show)) return null;
    const s = b.show as Record<string, unknown>;
    if (Object.keys(s).some((k) => !SHOW_KEYS.includes(k))) return null;
    const map = { name: "showName", level: "showLevel", rank: "showRank", achievements: "showAchievements" } as const;
    for (const key of SHOW_KEYS as (keyof typeof map)[]) {
      if (s[key] === undefined) continue;
      if (typeof s[key] !== "boolean") return null;
      patch[map[key]] = s[key] as boolean;
    }
  }
  return patch;
}
