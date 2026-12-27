export const EVOLUTION_CHARACTER_IDS = [
  'star-guardian', 'moon-spirit', 'comet-knight', 'forest-guardian', 'crystal-fox', 'mushroom-mage',
  'clockwork-explorer', 'arcane-automaton', 'neon-drone', 'coral-knight', 'abyssal-spirit', 'pearl-guardian',
  'phoenix-warrior', 'dragon-sage', 'dream-creature',
] as const;
export type EvolutionCharacterId = typeof EVOLUTION_CHARACTER_IDS[number];
