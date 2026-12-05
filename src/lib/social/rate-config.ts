// Limity sociálních akcí (čistá konfigurace). Okno nesmí přesáhnout den (withinRateLimit to hlídá,
// úklid maže řádky po 7 dnech).
export const SOCIAL_LIMITS = {
  settings: { limit: 60, windowSec: 600 },
  friendRequest: { limit: 30, windowSec: 3600 },
  friendRespond: { limit: 120, windowSec: 3600 },
  friendList: { limit: 120, windowSec: 600 },
  reaction: { limit: 60, windowSec: 3600 },
  publicRead: { limit: 120, windowSec: 600 },
} as const;
export type SocialLimit = keyof typeof SOCIAL_LIMITS;

/** Klíč limitu; nese jen druh a identitu (id uživatele nebo IP), nikdy slug ani jiný obsah. */
export function limitKey(kind: SocialLimit, who: string): string {
  return `social:${kind}:${who}`;
}
