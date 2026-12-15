"use strict";

const { polishExactQuestion } = require("./overrides.cjs");
const { polishCzech } = require("./czech.cjs");
const { polishStem } = require("./stem.cjs");
const { polishOther } = require("./other.cjs");

// Only inflect prompts whose grammatical number is clear. A clue can also be
// a date, a plural phrase or a fragment, not just a singular dictionary entry.
function askAbout(clue) {
  // Keep the "give the Czech name" variant distinct from the existing question
  // whose answer is the adjective "homogenní".
  if (clue === "směs s jedinou fází a stejným složením v celém objemu")
    return "Jak se česky nazývá směs s jedinou fází a stejným složením v celém objemu?";
  if (clue === "člověk, který píše básně") return "Jak říkáme člověku, který píše básně?";
  if (clue.startsWith("hlavní město ")) return `Jak se nazývá ${clue}?`;
  if (/^(?:[\p{L}]+ý )?název /u.test(clue)) return `Jaký je ${clue}?`;
  if (/^(?:[\p{L}]+é )?(?:označení|pojmenování) /u.test(clue)) return `Jaké je ${clue}?`;
  if (/^(?:úloha|role|funkce) /u.test(clue)) return `Jaká je ${clue}?`;
  if (/^(?:město|řeka|stát|pohoří|planeta|nejvyšší hora|nejvyšší vrchol|ostrov|oceán|poušť|jezero|ostrovní stát|městská část)[, ]/u.test(clue))
    return `Jak se jmenuje ${clue}?`;
  if (/^(?:část|skupina|orgán|druh|typ|veličina|změna|třída|děj|soubor|útvar|způsob|jev|souhrn|energie|forma|pohyb|kmen|vlastnost|celek|strom|látka|zdroj|proces|rostlina|řád|směs|právo|hornina|přeměna|spojení|nota|materiál|literární druh|člověk|pravidlo|reakce|vrstva|těleso|porucha|oblast|žába|bylina|vývojové stadium|soustava|báseň)[, ]/u.test(clue))
    return `Jak se nazývá ${clue}?`;
  return `O co jde? Nápověda: ${clue}.`;
}

// These reverse cards mix people, dates, places, numbers and vocabulary.
// Keep the two source forms distinct when the same topic occurs twice.
function explain(name, variant) {
  if (/^(?:Gregor Johann Mendel|Charles Darwin|Tomáš Garrigue Masaryk)$/u.test(name))
    return variant ? `Čím se proslavil ${name}?` : `Kdo byl ${name}?`;
  if (/^(?:150|155|158|112)$/u.test(name))
    return variant ? `Co v Česku označuje telefonní číslo ${name}?` : `K čemu v Česku slouží číslo ${name}?`;
  if (name === "28. října 1918")
    return variant ? "Která událost se pojí s datem 28. října 1918?" : "Co se stalo 28. října 1918?";
  if (name === "1914 až 1918")
    return variant ? "Se kterou událostí se pojí roky 1914 až 1918?" : "Co se odehrávalo v letech 1914 až 1918?";
  return variant ? `Které vysvětlení patří k výrazu „${name}“?` : `Co si představíš, když se řekne „${name}“?`;
}

function sharedPrompt(prompt) {
  const ordered = prompt.match(/^Přiřaď v pořadí nejpřesnější pojmy\. (1\. .+; 2\. .+)$/u);
  if (ordered) {
    const group = ordered[1].includes("; 3. ") ? "trojici" : "dvojici";
    return `Vyber ${group} ve stejném pořadí jako nápovědy: ${ordered[1]}`;
  }
  const clue = prompt.match(/^(?:Který z pojmů nejpřesněji|Který pojem|Který název) odpovídá popisu „([^„“]+)“\?$/u);
  if (clue) return askAbout(clue[1]);

  // A pair of clues for ONE answer isn't the same task as TWO ordered answers.
  return prompt
    .replace(/^Který pojem nejpřesněji vystihují obě nápovědy\? (1\. .+; 2\. .+)$/u,
      "Která odpověď se hodí k oběma nápovědám? $1")
    .replace(/^Které popisy v tomto pořadí nejpřesněji vystihují pojmy „([^„“]+)“ a „([^„“]+)“\?$/u,
      "Vyber dvě vysvětlení ve správném pořadí: „$1“, pak „$2“.")
    .replace(/^Která charakteristika nejlépe vystihuje pojem „([^„“]+)“\?$/u, (_, name) => explain(name, false))
    .replace(/^Který popis nejpřesněji vystihuje pojem „([^„“]+)“\?$/u, (_, name) => explain(name, true))
    .replace(/^Který popis nejpřesněji vystihuje přírodovědný pojem „([^„“]+)“\?$/u, "Co v přírodovědě znamená „$1“?")
    .replace(/^Který popis nejpřesněji vystihuje chemický pojem „([^„“]+)“\?$/u, "Co v chemii znamená „$1“?")
    .replace(/^Který popis nejpřesněji vystihuje fyzikální pojem „([^„“]+)“\?$/u, "Co ve fyzice znamená „$1“?")
    .replace(/^Co nejlépe vystihuje pojem „([^„“]+)“\?$/u, "Podle čeho se pozná „$1“?");
}

// This exercise checks a proposed pairing. If it is wrong the pupil also
// chooses the correction. Keep both halves of that task and every answer slot.
function checkPair(row) {
  const pair = row.prompt.match(/^Patří pojem „([^„“]+)“ k popisu „([^„“]+)“\?$/u);
  if (!pair || row.options?.length !== 4 || !row.options.includes("Ano, patří.")) return row;
  const options = row.options.map(option => option === "Ano, patří." ? "Ano, patří."
    : option.replace(/^Ne, patří k popisu „([^„“]+)“\.$/u, "Ne, správně je „$1“."));
  if (options.filter(option => option.startsWith("Ne, správně je „")).length !== 3) return row;
  return { ...row, prompt: `Patří k sobě „${pair[1]}“ a „${pair[2]}“? Pokud ne, vyber opravu.`, options };
}

// For the first-party course bank only. Never edit custom sets, responses or
// submitted text. Keep this function pure so the offline audit can replay it.
function polishQuestion(row) {
  if (!row || typeof row.id !== "string" || typeof row.prompt !== "string") return row;
  const match = row.id.match(/^q_((?:aj|cj|cjp|chem|lit|nj|rj|mat|dej|zem|prir|obc|hudba|fr|es|fyz|hud)-[a-z0-9-]+)_(?:0|[1-9]\d*)$/u);
  if (!match || (row.courseId !== undefined && row.courseId !== `c_${match[1]}`)) return row;
  if (row.options !== undefined && (!Array.isArray(row.options) || !row.options.every(o => typeof o === "string"))) return row;
  if (row.explanation != null && typeof row.explanation !== "string") return row;

  const slug = match[1];
  const exact = polishExactQuestion(row);
  if (exact !== row) return exact;
  if (row.prompt.startsWith("Patří pojem ")) return checkPair(row);

  const subject = polishOther(polishStem(polishCzech(row, slug), slug), slug);
  const prompt = sharedPrompt(subject.prompt);
  return subject.prompt === prompt ? subject : { ...subject, prompt };
}

module.exports = { polishQuestion };
