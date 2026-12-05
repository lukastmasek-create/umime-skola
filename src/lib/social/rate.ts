import { clientIp, withinRateLimit } from "@/lib/rate-limit";
import { SOCIAL_LIMITS, limitKey, type SocialLimit } from "@/lib/social/rate-config";

// Sdílený DB limiter (tabulka RateLimit) platí napříč Workers instancemi. Při chybě DB v produkci odmítá.
export function userAllowed(kind: SocialLimit, userId: string): Promise<boolean> {
  const { limit, windowSec } = SOCIAL_LIMITS[kind];
  return withinRateLimit(limitKey(kind, `u:${userId}`), limit, windowSec);
}

export function ipAllowed(kind: SocialLimit, request: Request): Promise<boolean> {
  const { limit, windowSec } = SOCIAL_LIMITS[kind];
  return withinRateLimit(limitKey(kind, `ip:${clientIp(request)}`), limit, windowSec);
}
