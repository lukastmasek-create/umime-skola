import { HAPPY_DECAY_PER_HOUR, hungerDecayPerHour, moodOf, offlineCapHours, type PetGameState, type PetStats } from "./pets";

// Náhled jen pro aktivního mazlíčka. Stejné lineární úbytky a strop jako v settle,
// ale bez výdělku, přepisování času nebo změny skutečných herních údajů.
export function petOutlook(state: PetGameState, current: PetStats, requestedHours: number) {
  const cap = offlineCapHours(state);
  const hours = Number.isFinite(requestedHours) ? Math.min(cap, Math.max(0, requestedHours)) : 0;
  const foodRate = hungerDecayPerHour(state);
  const moodRate = HAPPY_DECAY_PER_HOUR;
  const hunger = Math.max(0, current.hunger - foodRate * hours);
  const happy = Math.max(0, current.happy - moodRate * hours);
  const mood = moodOf({ ...current, hunger, happy });
  return { hours, cap, hunger, happy, foodRate, moodRate, mood };
}
