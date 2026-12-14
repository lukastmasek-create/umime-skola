import { cropDef, growMs, itemPrice, seedPrice, type CropId, type FarmState } from "./farm";

// A what-if calculation for one empty bed. Only count completed harvests;
// the player sells each one before buying the next seed. No saves or rewards.
export function planHarvests(state: FarmState, crop: CropId, bonus: number, windowCrop: CropId = crop) {
  const definition = cropDef(crop);
  // Both crops share the same constant speed bonus. Divide base minutes
  // before scaling time so floating-point rounding can't lose a full cycle.
  const count = Math.floor(cropDef(windowCrop).minutes / definition.minutes);
  const firstSeed = seedPrice(state, crop);
  const cost = count ? firstSeed + (count - 1) * definition.seed : 0;
  const sales = count * itemPrice(crop);
  return { count, cost, sales, profit: sales - cost, duration: growMs(crop, bonus), firstSeed };
}
