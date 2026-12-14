import { isLocale, tr8 } from "./config";

const strings = {
  title: tr8("Matematický běh", "Math Run", "Mathe-Lauf", "Математический забег", "Математичний забіг", "算数ラン", "Carrera matemática", "Course de maths"),
  intro: tr8(
    "Vyber bránu se správnou odpovědí a rozšiř svou partu. Chybná odpověď partu zmenší. Nakonec poraz bosse třemi správnými odpověďmi.",
    "Pick the right gate to grow your crew. A miss costs crew. Then get three answers right to beat the boss.",
    "Wähle das richtige Tor, damit dein Team wächst. Bei Fehlern schrumpft es. Drei richtige Antworten besiegen den Boss.",
    "Верные ворота увеличивают отряд, ошибки его уменьшают. В конце ответь верно три раза, чтобы победить босса.",
    "Правильні ворота збільшують загін, помилки його зменшують. Наприкінці дай три правильні відповіді, щоб перемогти боса.",
    "正解のゲートで仲間が増え、間違えると減ります。最後に3問正解してボスを倒そう。",
    "Elige la puerta correcta para sumar aliados. Si fallas, perderás algunos. Al final acierta tres veces para vencer al jefe.",
    "Choisis la bonne porte pour agrandir ton équipe. Une erreur la réduit. À la fin, trois bonnes réponses suffisent pour battre le boss.",
  ),
  controls: tr8(
    "Klepni na odpověď, přejeď prstem nebo klepni na okraj dráhy. Klávesnice: ← → nebo 1–3.",
    "Tap an answer, swipe or tap the edge of the track. Keyboard: ← → or 1–3.",
    "Tippe auf eine Antwort, wische oder tippe an den Streckenrand. Tastatur: ← → oder 1–3.",
    "Нажми на ответ, проведи по экрану или коснись края трассы. Клавиши: ← → или 1–3.",
    "Натисни на відповідь, проведи пальцем або торкнися краю траси. Клавіші: ← → або 1–3.",
    "答えをタップするか、スワイプまたはコースの端をタップ。キー：← → または 1～3。",
    "Toca una respuesta, desliza el dedo o toca el borde de la pista. Teclado: ← → o 1–3.",
    "Touche une réponse, glisse le doigt ou touche le bord de la piste. Clavier : ← → ou 1–3.",
  ),
  guide: tr8("Čas na rozmyšlenou", "Time to think", "Zeit zum Nachdenken", "Время подумать", "Час на роздуми", "じっくり考える", "Tiempo para pensar", "Temps de réflexion"),
  guideHint: tr8(
    "Před každou bránou se zastavíš. Potvrď volbu a pak si v klidu projdi vysvětlení.",
    "Stop before each gate. Confirm your lane, then read the explanation at your own pace.",
    "Halte vor jedem Tor an. Bestätige deine Spur und lies die Erklärung in Ruhe.",
    "Остановись перед каждыми воротами. Подтверди выбор и не спеша прочитай объяснение.",
    "Зупиняйся перед кожними воротами. Підтвердь вибір і спокійно прочитай пояснення.",
    "各ゲートの前で止まります。コースを決めたら、解説をゆっくり読めます。",
    "Párate ante cada puerta. Confirma el carril y lee la explicación sin prisas.",
    "Arrête-toi avant chaque porte. Confirme ta voie, puis lis l’explication à ton rythme.",
  ),
  through: tr8("Projít bránou", "Go through gate", "Durch Tor", "Пройти через ворота", "Пройти крізь ворота", "ゲートを通る", "Pasar por la puerta", "Passer la porte"),
  approaching: tr8("Blížíš se k bráně", "Approaching the gate", "Tor voraus", "Ворота впереди", "Попереду ворота", "ゲートに接近中", "Te acercas a la puerta", "Porte en vue"),
  chosen: tr8("Tvoje brána", "Your gate", "Dein Tor", "Твои ворота", "Твої ворота", "選んだゲート", "Tu puerta", "Ta porte"),
  back: tr8("Zpět na kurz", "Back to course", "Zurück zum Kurs", "К курсу", "До курсу", "コースに戻る", "Volver al curso", "Retour au cours"),
  crew: tr8("Parta", "Crew", "Team", "Отряд", "Загін", "仲間", "Equipo", "Équipe"),
  coins: tr8("Mince", "Coins", "Münzen", "Монеты", "Монети", "コイン", "Monedas", "Pièces"),
  gates: tr8("Brány", "Gates", "Tore", "Ворота", "Ворота", "ゲート", "Puertas", "Portes"),
  boss: tr8("Boss", "Boss", "Boss", "Босс", "Бос", "ボス", "Jefe", "Boss"),
  start: tr8("Spustit", "Start", "Starten", "Начать", "Почати", "スタート", "Empezar", "Démarrer"),
  bossHint: tr8("Vyber odpověď. Za chybu přijdeš o část party.", "Choose an answer. A miss costs crew.", "Wähle eine Antwort. Fehler kosten Teammitglieder.", "Выбери ответ. При ошибке отряд уменьшится.", "Обери відповідь. Помилка зменшить загін.", "答えを選ぼう。間違えると仲間が減るよ。", "Elige una respuesta. Un fallo reduce tu equipo.", "Choisis une réponse. Une erreur réduit ton équipe."),
  next: tr8("Pokračovat", "Continue", "Weiter", "Дальше", "Далі", "次へ", "Continuar", "Continuer"),
  wrongWas: tr8("Správná odpověď:", "Correct answer:", "Richtige Antwort:", "Верный ответ:", "Правильна відповідь:", "正解：", "Respuesta correcta:", "Bonne réponse :"),
  gained: tr8("+{n} do party", "+{n} crew", "Team +{n}", "Отряд +{n}", "Загін +{n}", "仲間 +{n}", "Equipo +{n}", "Équipe +{n}"),
  lostN: tr8("−{n} z party", "−{n} crew", "Team −{n}", "Отряд −{n}", "Загін −{n}", "仲間 −{n}", "Equipo −{n}", "Équipe −{n}"),
  bossWrongN: tr8("Boss tě zasáhl: −{n}", "The boss hit you: −{n}", "Treffer vom Boss: −{n}", "Удар босса: −{n}", "Удар боса: −{n}", "ボスの攻撃：−{n}", "Golpe del jefe: −{n}", "Coup du boss : −{n}"),
  won: tr8("Boss padl! Vyhráváš.", "Boss defeated! You win.", "Boss besiegt! Du gewinnst.", "Босс побеждён! Победа!", "Боса переможено! Перемога!", "ボスを倒した！勝利！", "¡Has vencido al jefe!", "Boss vaincu ! Victoire !"),
  lost: tr8("Parta je pryč. Zkus to znovu.", "Your crew is gone. Try again.", "Dein Team ist weg. Versuch es noch mal.", "Отряд закончился. Попробуй снова.", "Загін розбігся. Спробуй ще раз.", "仲間がいなくなった。もう一度挑戦しよう。", "Te has quedado sin equipo. Inténtalo otra vez.", "Tu n’as plus d’équipe. Réessaie."),
  again: tr8("Hrát znovu", "Play again", "Noch mal spielen", "Сыграть снова", "Грати знову", "もう一度", "Volver a jugar", "Rejouer"),
  best: tr8("Nejlepší", "Best", "Rekord", "Рекорд", "Рекорд", "ベスト", "Récord", "Record"),
  correctN: tr8("Správné odpovědi", "Correct answers", "Richtige Antworten", "Верные ответы", "Правильні відповіді", "正解数", "Aciertos", "Bonnes réponses"),
  crewEnd: tr8("Parta na konci", "Crew at the end", "Team am Ziel", "Отряд на финише", "Загін на фініші", "最後の仲間の数", "Equipo final", "Équipe à l’arrivée"),
  bossFight: tr8("Souboj s bossem", "Boss fight", "Bosskampf", "Бой с боссом", "Бій із босом", "ボス戦", "Duelo con el jefe", "Combat de boss"),
  noData: tr8("Kurz zatím nemá dost otázek pro tuto hru.", "This course needs more questions for this game.", "Zu wenige Fragen für dieses Spiel.", "Для игры пока мало вопросов.", "Для гри поки замало запитань.", "このゲームには問題が足りません。", "Faltan preguntas para jugar.", "Il manque des questions pour jouer."),
};

export function getRunnerText(locale: string) {
  const language = isLocale(locale) ? locale : "en";
  return Object.fromEntries(Object.entries(strings).map(([key, text]) => [key, text[language]])) as Record<keyof typeof strings, string>;
}
