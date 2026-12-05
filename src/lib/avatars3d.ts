// 3D postavy z Blenderu (umime-art/scripts/avatars.py a avatar_chars.py), soubory .glb v public/avatars-3d.
// Každý model má animace "klid" (smyčka) a "radost" (jednou). Avatary bez modelu se kreslí jako SVG.
//
// Statické rendery téhož modelu: portrét do kulaté profilovky (256 × 256 px) a celá postava
// oříznutá podle obrysu (výška 256 px, šířka podle postavy) pro podium.
// Soubor modelu je /avatars-3d/<soubor>.glb, rendery <soubor>-portret.webp a <soubor>-postava.webp.
const MODELS: Record<string, { file: string; figureWidth: number }> = {
  cat: { file: "cat", figureWidth: 154 },
  robot: { file: "robot", figureWidth: 142 },
  astronaut: { file: "astronaut", figureWidth: 142 },
  pirate: { file: "pirate", figureWidth: 154 },
  wizard: { file: "wizard", figureWidth: 146 },
  pumpkin: { file: "pumpkin", figureWidth: 151 },
  alien: { file: "alien", figureWidth: 147 },
  owl: { file: "owl", figureWidth: 153 },
  panda: { file: "panda", figureWidth: 159 },
  dragon: { file: "dragon", figureWidth: 187 },
  winter: { file: "winter", figureWidth: 140 },
  ghost: { file: "ghost", figureWidth: 173 },
  fox: { file: "fox", figureWidth: 162 },
  ninja: { file: "ninja", figureWidth: 152 },
  king: { file: "king", figureWidth: 134 },
  founder: { file: "founder", figureWidth: 136 },
  chemik: { file: "chemik", figureWidth: 146 },
  frog: { file: "frog", figureWidth: 164 },
  penguin: { file: "penguin", figureWidth: 153 },
  unicorn: { file: "unicorn", figureWidth: 134 },
  koala: { file: "koala", figureWidth: 189 },
  llama: { file: "llama", figureWidth: 136 },
  octopus: { file: "octopus", figureWidth: 143 },
  capybara: { file: "capybara", figureWidth: 137 },
  yeti: { file: "yeti", figureWidth: 146 },
  doctor: { file: "doctor", figureWidth: 151 },
  chef: { file: "chef", figureWidth: 128 },
  firefighter: { file: "firefighter", figureWidth: 173 },
  detective: { file: "detective", figureWidth: 151 },
  pilot: { file: "pilot", figureWidth: 150 },
  inventor: { file: "inventor", figureWidth: 154 },
  archaeologist: { file: "archaeologist", figureWidth: 172 },
  sailor: { file: "sailor", figureWidth: 146 },
  explorer: { file: "explorer", figureWidth: 170 },
  ranger: { file: "ranger", figureWidth: 151 },
  knight: { file: "knight", figureWidth: 145 },
  fairy: { file: "fairy", figureWidth: 155 },
  elf: { file: "elf", figureWidth: 151 },
  dwarf: { file: "dwarf", figureWidth: 183 },
  vampire: { file: "vampire", figureWidth: 151 },
  mummy: { file: "mummy", figureWidth: 155 },
  mermaid: { file: "mermaid", figureWidth: 151 },
  "robot-dino": { file: "robot-dino", figureWidth: 153 },
  phoenix: { file: "phoenix", figureWidth: 148 },
  cosmic: { file: "cosmic", figureWidth: 165 },
  // z generátoru umime-art/blender/avatary3d.py
  captain: { file: "captain", figureWidth: 134 },
  "sea-wolf": { file: "sea-wolf", figureWidth: 126 },
  princess: { file: "princess", figureWidth: 130 },
  diver: { file: "diver", figureWidth: 165 },
  piratka: { file: "piratka", figureWidth: 136 },
  kosmonautka: { file: "kosmonautka", figureWidth: 153 },
  robopes: { file: "robopes", figureWidth: 122 },
  skritek: { file: "skritek", figureWidth: 99 },
  veverka: { file: "veverka", figureWidth: 121 },
  princ: { file: "princ", figureWidth: 127 },
  carodejnice: { file: "carodejnice", figureWidth: 137 },
  zralok: { file: "zralok", figureWidth: 127 },
  // z craftování (umime-art/blender/avatary3d.py)
  "star-wanderer": { file: "star-wanderer", figureWidth: 153 },
  "coral-guardian": { file: "coral-guardian", figureWidth: 130 },
  "forest-spirit": { file: "forest-spirit", figureWidth: 113 },
  "blacksmith": { file: "blacksmith", figureWidth: 134 },
  "moon-witch": { file: "moon-witch", figureWidth: 137 },
  "comet-rider": { file: "comet-rider", figureWidth: 153 },
  "pearl-diver": { file: "pearl-diver", figureWidth: 136 },
  "amber-druid": { file: "amber-druid", figureWidth: 113 },
  "royal-guard": { file: "royal-guard", figureWidth: 127 },
  "dragon-mage": { file: "dragon-mage", figureWidth: 137 },
};

const ART_REVISION = "20261205-112";

function avatarAsset(file: string) {
  return `/avatars-3d/${file}?v=${ART_REVISION}`;
}

export function getAvatarModel(id: string | null | undefined): string | null {
  const model = id ? MODELS[id] : undefined;
  return model ? avatarAsset(`${model.file}.glb`) : null;
}

export function getAvatarStills(id: string | null | undefined) {
  const model = id ? MODELS[id] : undefined;
  if (!model) return null;
  return {
    portrait: avatarAsset(`${model.file}-portret.webp`),
    figure: { src: avatarAsset(`${model.file}-postava.webp`), width: model.figureWidth, height: 256 },
  };
}

export function getAvatarAccessoryModel(id: string) {
  return avatarAsset(`accessories/${id}.glb`);
}

// Dekodér komprese Draco pro modely (zkopírovaný z three/examples/jsm/libs/draco/gltf).
export const DRACO_DECODER_PATH = "/draco/";
