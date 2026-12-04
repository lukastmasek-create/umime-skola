// 3D postavy z Blenderu (umime-art/scripts/avatars.py a avatar_chars.py), soubory .glb v public/avatars-3d.
// Každý model má animace "klid" (smyčka) a "radost" (jednou). Avatary bez modelu se kreslí jako SVG.
//
// Statické rendery téhož modelu: portrét do kulaté profilovky (256 × 256 px) a celá postava
// oříznutá podle obrysu (výška 256 px, šířka podle postavy) pro podium.
// Soubor modelu je /avatars-3d/<soubor>.glb, rendery <soubor>-portret.webp a <soubor>-postava.webp.
const MODELS: Record<string, { file: string; figureWidth: number }> = {
  cat: { file: "cat", figureWidth: 155 },
  robot: { file: "robot", figureWidth: 143 },
  astronaut: { file: "astronaut", figureWidth: 143 },
  pirate: { file: "pirate", figureWidth: 154 },
  wizard: { file: "wizard", figureWidth: 147 },
  pumpkin: { file: "pumpkin", figureWidth: 152 },
  alien: { file: "alien", figureWidth: 149 },
  owl: { file: "owl", figureWidth: 156 },
  panda: { file: "panda", figureWidth: 161 },
  dragon: { file: "dragon", figureWidth: 186 },
  winter: { file: "winter", figureWidth: 140 },
  ghost: { file: "ghost", figureWidth: 176 },
  fox: { file: "fox", figureWidth: 166 },
  ninja: { file: "ninja", figureWidth: 154 },
  king: { file: "king", figureWidth: 135 },
  founder: { file: "founder", figureWidth: 139 },
  chemik: { file: "chemik", figureWidth: 148 },
  frog: { file: "frog", figureWidth: 166 },
  penguin: { file: "penguin", figureWidth: 154 },
  unicorn: { file: "unicorn", figureWidth: 136 },
  koala: { file: "koala", figureWidth: 189 },
  llama: { file: "llama", figureWidth: 137 },
  octopus: { file: "octopus", figureWidth: 146 },
  capybara: { file: "capybara", figureWidth: 139 },
  yeti: { file: "yeti", figureWidth: 148 },
  doctor: { file: "doctor", figureWidth: 152 },
  chef: { file: "chef", figureWidth: 131 },
  firefighter: { file: "firefighter", figureWidth: 173 },
  detective: { file: "detective", figureWidth: 151 },
  pilot: { file: "pilot", figureWidth: 150 },
  inventor: { file: "inventor", figureWidth: 156 },
  archaeologist: { file: "archaeologist", figureWidth: 173 },
  sailor: { file: "sailor", figureWidth: 148 },
  explorer: { file: "explorer", figureWidth: 173 },
  ranger: { file: "ranger", figureWidth: 153 },
  knight: { file: "knight", figureWidth: 146 },
  fairy: { file: "fairy", figureWidth: 156 },
  elf: { file: "elf", figureWidth: 151 },
  dwarf: { file: "dwarf", figureWidth: 185 },
  vampire: { file: "vampire", figureWidth: 152 },
  mummy: { file: "mummy", figureWidth: 157 },
  mermaid: { file: "mermaid", figureWidth: 152 },
  "robot-dino": { file: "robot-dino", figureWidth: 155 },
  phoenix: { file: "phoenix", figureWidth: 149 },
  cosmic: { file: "cosmic", figureWidth: 167 },
  // z generátoru umime-art/blender/avatary3d.py
  captain: { file: "captain", figureWidth: 134 },
  "sea-wolf": { file: "sea-wolf", figureWidth: 128 },
  princess: { file: "princess", figureWidth: 131 },
  diver: { file: "diver", figureWidth: 165 },
  piratka: { file: "piratka", figureWidth: 137 },
  kosmonautka: { file: "kosmonautka", figureWidth: 154 },
  robopes: { file: "robopes", figureWidth: 122 },
  skritek: { file: "skritek", figureWidth: 100 },
  veverka: { file: "veverka", figureWidth: 122 },
  princ: { file: "princ", figureWidth: 129 },
  carodejnice: { file: "carodejnice", figureWidth: 138 },
  zralok: { file: "zralok", figureWidth: 129 },
  // z craftování (umime-art/blender/avatary3d.py)
  "star-wanderer": { file: "star-wanderer", figureWidth: 154 },
  "coral-guardian": { file: "coral-guardian", figureWidth: 131 },
  "forest-spirit": { file: "forest-spirit", figureWidth: 115 },
  "blacksmith": { file: "blacksmith", figureWidth: 134 },
  "moon-witch": { file: "moon-witch", figureWidth: 138 },
  "comet-rider": { file: "comet-rider", figureWidth: 154 },
  "pearl-diver": { file: "pearl-diver", figureWidth: 137 },
  "amber-druid": { file: "amber-druid", figureWidth: 115 },
  "royal-guard": { file: "royal-guard", figureWidth: 129 },
  "dragon-mage": { file: "dragon-mage", figureWidth: 139 },
};

export function getAvatarModel(id: string | null | undefined): string | null {
  const model = id ? MODELS[id] : undefined;
  return model ? `/avatars-3d/${model.file}.glb` : null;
}

export function getAvatarStills(id: string | null | undefined) {
  const model = id ? MODELS[id] : undefined;
  if (!model) return null;
  const base = `/avatars-3d/${model.file}`;
  return {
    portrait: `${base}-portret.webp`,
    figure: { src: `${base}-postava.webp`, width: model.figureWidth, height: 256 },
  };
}

// Dekodér komprese Draco pro modely (zkopírovaný z three/examples/jsm/libs/draco/gltf).
export const DRACO_DECODER_PATH = "/draco/";
