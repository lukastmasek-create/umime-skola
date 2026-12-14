import { tr8 } from "./config";

export const journalCopy = {
  title: tr8("Deník stop", "Case journal", "Spurentagebuch", "Журнал улик", "Щоденник зачіпок", "調査ノート", "Diario de pistas", "Carnet d’enquête"),
  seen: tr8("Prozkoumáno", "Inspected", "Untersucht", "Осмотрено", "Оглянуто", "調査済み", "Explorados", "Lieux examinés"),
  fresh: tr8("Nové", "New", "Neu", "Новое", "Нове", "未調査", "Nuevo", "À explorer"),
  blocked: tr8("Předtím zamčeno", "Last seen locked", "Zuletzt gesperrt", "Было заперто", "Було замкнено", "前回は施錠", "Estaba cerrado", "Trouvé verrouillé"),
  entered: tr8("Rozpracováno", "In progress", "Begonnen", "Начато", "Розпочато", "調査中", "En curso", "En cours"),
  done: tr8("Hotovo", "Done", "Erledigt", "Готово", "Готово", "完了", "Hecho", "Terminé"),
  pin: tr8("Připnout k hádance", "Pin to puzzle", "An Rätsel heften", "К головоломке", "До головоломки", "問題に固定", "Fijar en el acertijo", "Épingler à l’énigme"),
  unpin: tr8("Odepnout", "Unpin", "Lösen", "Открепить", "Відкріпити", "固定を解除", "Desfijar", "Détacher"),
  guess: tr8("Můj tip", "My guess", "Meine Vermutung", "Моя версия", "Моя версія", "自分の予想", "Mi hipótesis", "Mon hypothèse"),
  desk: tr8("Místa můžeš prozkoumat i tady. Nalezenou stopu si můžeš připnout k hádance.", "Explore the same places here. Pin a clue to see it alongside a puzzle.", "Erkunde die Orte auch hier. Hefte eine Spur an ein Rätsel.", "Здесь доступны те же места. Улику можно прикрепить к головоломке.", "Тут можна оглянути ті самі місця й прикріпити зачіпку до головоломки.", "ここからも各場所を調べられます。手がかりを問題に固定できます。", "Explora los mismos lugares aquí y fija una pista junto al acertijo.", "Explore les mêmes lieux ici. Épingle un indice près d’une énigme."),
  draft: tr8("Ke každé poznámce si zkus odvodit číslici. Tipy uvidíš u dveří, ověří je až zámek.", "Deduce one digit per note. You can read your guesses at the door. Only the lock checks the code.", "Leite pro Notiz eine Ziffer ab. An der Tür siehst du deine Tipps. Nur das Schloss prüft den Code.", "Запиши по цифре к каждой записке. Версии видны у двери. Код проверит только замок.", "Запиши по цифрі до кожної нотатки. Версії видно біля дверей. Код перевірить лише замок.", "メモごとに数字を1つ予想しよう。ドアで見返せます。正解の確認は鍵で行います。", "Deduce una cifra por nota. Verás tus ideas en la puerta. Solo la cerradura comprueba el código.", "Déduis un chiffre par note. Tes hypothèses restent visibles à la porte. Seule la serrure vérifie le code."),
};

export const reflect = {
  code: tr8("Co přesně máš zadat a proč?", "What exactly must you enter, and why?", "Was sollst du eingeben und warum?", "Что именно нужно ввести и почему?", "Що саме треба ввести й чому?", "何を入力する？その理由は？", "¿Qué debes introducir y por qué?", "Que dois-tu saisir et pourquoi ?"),
  choice: tr8("Která možnost odporuje zadání?", "Which option contradicts the question?", "Welche Option widerspricht der Aufgabe?", "Какой вариант противоречит условию?", "Який варіант суперечить умові?", "条件に合わない選択肢は？", "¿Qué opción contradice el enunciado?", "Quel choix contredit l’énoncé ?"),
  match: tr8("Co spojuje každou dvojici?", "What connects each pair?", "Was verbindet jedes Paar?", "Что объединяет каждую пару?", "Що об’єднує кожну пару?", "それぞれの組の共通点は？", "¿Qué une a cada pareja?", "Que relie chaque paire ?"),
  order: tr8("Podle čeho poznáš, co je dřív?", "How can you tell what comes first?", "Woran erkennst du, was zuerst kommt?", "Как определить, что идёт первым?", "Як визначити, що має бути першим?", "最初のものはどう見分ける？", "¿Cómo sabes qué va primero?", "Comment savoir ce qui vient en premier ?"),
  route: tr8("Kolik kroků zbývá k dalšímu bodu?", "How many steps to the next stop?", "Wie viele Schritte bis zum nächsten Punkt?", "Сколько шагов до следующей точки?", "Скільки кроків до наступної точки?", "次の地点まで何歩？", "¿Cuántos pasos faltan hasta el siguiente punto?", "Combien de pas jusqu’au prochain point ?"),
  balance: tr8("Kolik ještě chybí do cílového součtu?", "How much more makes the target sum?", "Wie viel fehlt noch zur Zielsumme?", "Сколько не хватает до нужной суммы?", "Скільки бракує до потрібної суми?", "目標の合計まであといくつ？", "¿Cuánto falta para la suma objetivo?", "Combien manque-t-il pour obtenir le total ?"),
  circuit: tr8("Kde se spojení přeruší?", "Where does the connection break?", "Wo ist die Verbindung unterbrochen?", "Где прерывается соединение?", "Де переривається з’єднання?", "接続が切れる場所はどこ？", "¿Dónde se corta la conexión?", "Où la connexion est-elle coupée ?"),
  mosaic: tr8("Které dílky už odpovídají předloze?", "Which tiles match the reference already?", "Welche Teile stimmen schon mit der Vorlage überein?", "Какие плитки уже совпадают с образцом?", "Які плитки вже збігаються зі зразком?", "見本と同じ位置にあるタイルは？", "¿Qué piezas ya coinciden con el modelo?", "Quelles pièces correspondent déjà au modèle ?"),
  switches: tr8("Která světla se změní jedním stiskem?", "Which lights change with one press?", "Welche Lichter ändern sich bei einem Druck?", "Какие лампы изменятся за одно нажатие?", "Які лампи зміняться від одного натискання?", "1回押すとどの明かりが変わる？", "¿Qué luces cambian al pulsar una vez?", "Quelles lampes changent en un appui ?"),
};
