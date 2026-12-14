// The eight Word Search colors, plus two for longer crosswords and prize ladders.
// Use the displayed number, not the order in which the answers are found.
const QUESTION_COLORS = [
  "#ffc933", "#c9b8ff", "#ff9ec7", "#7ee0b0", "#8fd0ff",
  "#ffb07a", "#9be37f", "#7fe3e3", "#ff968c", "#acbbff",
];

export function questionColor(number: number) {
  return QUESTION_COLORS[(number - 1) % QUESTION_COLORS.length];
}
