import type { Locale } from "./config";

// Přátelská reakce na odpověď ve hrách: povzbuzení, správná odpověď a „proč“.
// Obsah otázek zůstává na úrovni kurzu (až po maturitu), mění se jen tón kolem něj.
export type AnswerFeedbackText = {
  cheers: string[];
  almost: string[];
  missed: string[];
  timeUp: string;
  rightAnswer: string;
  why: string;
  comfort: string;
  points: string;
};

const cs: AnswerFeedbackText = {
  cheers: ["Paráda! 🎉", "Přesně tak! ⭐", "Jsi borec! 🚀", "Trefa! 🎯", "Výborně! 🌟", "Super, sedí to! ✨"],
  almost: ["Skoro! 🙂", "Těsně vedle!", "To nevadí! 💪", "Tentokrát ne – ale dobrý pokus!"],
  missed: ["Utekla ti! 🙂", "Ta byla rychlá!"],
  timeUp: "Čas vypršel – nevadí! ⏰",
  rightAnswer: "Správná odpověď",
  why: "Proč to tak je",
  comfort: "Chyba je v pohodě – teď už to víš a příště to dáš! 💪",
  points: "+{n} bodů",
};

const en: AnswerFeedbackText = {
  cheers: ["Awesome! 🎉", "Exactly right! ⭐", "You rock! 🚀", "Bullseye! 🎯", "Brilliant! 🌟", "Spot on! ✨"],
  almost: ["So close! 🙂", "Nearly there!", "No worries! 💪", "Not this time – nice try!"],
  missed: ["That one got away! 🙂", "That one was quick!"],
  timeUp: "Time's up – no worries! ⏰",
  rightAnswer: "Right answer",
  why: "Why it works",
  comfort: "Mistakes are how we learn – now you know it for next time! 💪",
  points: "+{n} points",
};

const de: AnswerFeedbackText = {
  cheers: ["Klasse! 🎉", "Genau richtig! ⭐", "Du bist spitze! 🚀", "Volltreffer! 🎯", "Super! 🌟", "Passt perfekt! ✨"],
  almost: ["Knapp daneben! 🙂", "Fast!", "Kein Problem! 💪", "Diesmal nicht – guter Versuch!"],
  missed: ["Die ist entwischt! 🙂", "Die war schnell!"],
  timeUp: "Zeit um – kein Problem! ⏰",
  rightAnswer: "Richtige Antwort",
  why: "Warum das so ist",
  comfort: "Fehler gehören dazu – jetzt weißt du es fürs nächste Mal! 💪",
  points: "+{n} Punkte",
};

const ru: AnswerFeedbackText = {
  cheers: ["Отлично! 🎉", "Точно! ⭐", "Ты молодец! 🚀", "В яблочко! 🎯", "Здорово! 🌟", "Верно! ✨"],
  almost: ["Почти! 🙂", "Совсем рядом!", "Ничего страшного! 💪", "Не в этот раз – хорошая попытка!"],
  missed: ["Ответ ускользнул! 🙂", "Это было быстро!"],
  timeUp: "Время вышло – ничего страшного! ⏰",
  rightAnswer: "Правильный ответ",
  why: "Почему так",
  comfort: "Ошибаться нормально – теперь ты это знаешь! 💪",
  points: "+{n} очков",
};

const uk: AnswerFeedbackText = {
  cheers: ["Чудово! 🎉", "Саме так! ⭐", "Ти молодець! 🚀", "Влучно! 🎯", "Супер! 🌟", "Правильно! ✨"],
  almost: ["Майже! 🙂", "Зовсім поруч!", "Нічого страшного! 💪", "Не цього разу – гарна спроба!"],
  missed: ["Відповідь утекла! 🙂", "Це було швидко!"],
  timeUp: "Час вийшов – нічого страшного! ⏰",
  rightAnswer: "Правильна відповідь",
  why: "Чому так",
  comfort: "Помилятися нормально – тепер ти це знаєш! 💪",
  points: "+{n} балів",
};

const ja: AnswerFeedbackText = {
  cheers: ["すごい！🎉", "正解！⭐", "やったね！🚀", "大当たり！🎯", "すばらしい！🌟", "ばっちり！✨"],
  almost: ["おしい！🙂", "あと少し！", "だいじょうぶ！💪", "今回はざんねん – ナイスチャレンジ！"],
  missed: ["にげられちゃった！🙂", "はやかったね！"],
  timeUp: "時間切れ – だいじょうぶ！⏰",
  rightAnswer: "正しい答え",
  why: "どうしてそうなるの",
  comfort: "まちがえても大丈夫。これで覚えたね！💪",
  points: "+{n} ポイント",
};

const es: AnswerFeedbackText = {
  cheers: ["¡Genial! 🎉", "¡Exacto! ⭐", "¡Eres un crack! 🚀", "¡En el blanco! 🎯", "¡Excelente! 🌟", "¡Perfecto! ✨"],
  almost: ["¡Casi! 🙂", "¡Por poco!", "¡No pasa nada! 💪", "Esta vez no – ¡buen intento!"],
  missed: ["¡Se te escapó! 🙂", "¡Esa fue rápida!"],
  timeUp: "Se acabó el tiempo – ¡no pasa nada! ⏰",
  rightAnswer: "Respuesta correcta",
  why: "Por qué es así",
  comfort: "Equivocarse es parte de aprender: ¡ahora ya lo sabes! 💪",
  points: "+{n} puntos",
};

const fr: AnswerFeedbackText = {
  cheers: ["Bravo ! 🎉", "Exactement ! ⭐", "Tu assures ! 🚀", "En plein dans le mille ! 🎯", "Excellent ! 🌟", "Parfait ! ✨"],
  almost: ["Presque ! 🙂", "Pas loin !", "Pas grave ! 💪", "Pas cette fois – bel essai !"],
  missed: ["Elle t'a échappé ! 🙂", "Celle-là était rapide !"],
  timeUp: "Temps écoulé – pas grave ! ⏰",
  rightAnswer: "Bonne réponse",
  why: "Pourquoi c'est ainsi",
  comfort: "Se tromper, c'est apprendre – maintenant tu le sais ! 💪",
  points: "+{n} points",
};

const TEXT: Record<Locale, AnswerFeedbackText> = { cs, en, de, ru, uk, ja, es, fr };

export function getAnswerFeedbackText(locale: string | undefined): AnswerFeedbackText {
  return TEXT[(locale ?? "cs") as Locale] ?? cs;
}

// Stejná otázka dostane vždy stejnou hlášku (žádné blikání při překreslení), různé otázky se střídají.
export function pickPhrase(list: string[], seed: string): string {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return list[(h >>> 0) % list.length];
}
