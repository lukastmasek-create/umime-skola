import { tr8 } from "./config";

// Short, action-oriented hints. Keep the guide independent of the full
// dictionaries for the destination pages — it can open on any route.
export const guide = {
  resume: tr8("Pokračovat v kurzu", "Resume your course", "Kurs fortsetzen", "Продолжить курс", "Продовжити курс", "コースを続ける", "Continuar el curso", "Reprendre le cours"),
  courses: [
    tr8("Vybrat kurz", "Pick a course", "Kurs auswählen", "Выбрать курс", "Обрати курс", "コースを選ぶ", "Elegir un curso", "Choisir un cours"),
    tr8("Vyber si předmět a procvičuj ho hrou.", "Choose a subject and practise it by playing.", "Wähle ein Fach und übe spielerisch.", "Выбери предмет и тренируйся в игре.", "Обери предмет і вправляйся в грі.", "教科を選んで、ゲームで練習しよう。", "Elige una asignatura y practica jugando.", "Choisis une matière et entraîne-toi en jouant."),
  ],
  zakladni: [
    tr8("Základní škola", "Primary school", "Grundschule", "Начальная школа", "Початкова школа", "小学校", "Primaria", "Primaire"),
    tr8("Učivo od 1. do 9. třídy", "Years 1–9", "Klassen 1 bis 9", "С 1-го по 9-й класс", "З 1-го до 9-го класу", "1〜9年生の学習内容", "De 1.º a 9.º curso", "De la 1re à la 9e année"),
  ],
  stredni: [
    tr8("Střední škola", "High school", "Mittelschule", "Средняя школа", "Середня школа", "中学・高校", "Secundaria", "Secondaire"),
    tr8("Procvičování pro 1. až 4. ročník", "Practise years 1–4", "Übungen für die Jahre 1 bis 4", "Задания для 1–4-го курсов", "Завдання для 1–4-го курсів", "1〜4年生向けの練習", "Actividades de 1.º a 4.º", "Exercices de la 1re à la 4e année"),
  ],
  prijimacky: [
    tr8("Přijímačky", "Entrance exams", "Aufnahmeprüfungen", "Вступительные экзамены", "Вступні іспити", "入試", "Pruebas de acceso", "Concours d'entrée"),
    tr8("Připrav se na střední školu", "Get ready for secondary school", "Bereite dich auf den Schulwechsel vor", "Подготовься к поступлению в старшую школу", "Підготуйся до вступу в старшу школу", "高校入試に備えよう", "Prepárate para entrar en secundaria", "Prépare ton entrée au lycée"),
  ],
  maturita: [
    tr8("Maturita", "Final exams", "Abitur", "Выпускные экзамены", "Випускні іспити", "卒業試験", "Exámenes finales", "Examens finaux"),
    tr8("Zopakuj si maturitní témata", "Revise secondary school topics", "Wiederhole den Prüfungsstoff", "Повтори темы выпускных экзаменов", "Повтори теми випускних іспитів", "高校の内容を復習しよう", "Repasa los temas del examen final", "Révise les thèmes du bac"),
  ],
  results: [
    tr8("Na výběr kurzů", "See courses", "Kurse ansehen", "К списку курсов", "До списку курсів", "コース一覧へ", "Ver cursos", "Voir les cours"),
    tr8("Přejdi rovnou na výsledky výběru", "Jump to matching courses", "Direkt zu den passenden Kursen", "Перейди к подходящим курсам", "Перейди до відповідних курсів", "条件に合うコースを表示", "Salta a los cursos que coinciden", "Va directement aux résultats"),
  ],
  games: [
    tr8("Procvičovat hrou", "Practise with games", "Spielerisch üben", "Учиться играя", "Навчатися граючи", "ゲームで練習", "Practicar jugando", "S’entraîner en jouant"),
    tr8("Vyber si obtížnost a pak hru", "Choose a difficulty, then a game", "Wähle erst die Stufe, dann das Spiel", "Выбери сложность, затем игру", "Обери складність, а потім гру", "難易度を決めてゲームを選ぼう", "Elige la dificultad y luego el juego", "Choisis le niveau puis le jeu"),
  ],
  tests: [
    tr8("Vyzkoušet test", "Try a test", "Test ausprobieren", "Пройти тест", "Пройти тест", "テストに挑戦", "Hacer un test", "Faire un test"),
    tr8("Ověř si znalosti bez hry", "Check your knowledge without a game", "Prüfe dein Wissen ohne Spiel", "Проверь знания без игры", "Перевір знання без гри", "ゲームなしで理解度を確認", "Comprueba lo que sabes sin jugar", "Vérifie tes connaissances sans jouer"),
  ],
  overview: [
    tr8("Přehled kurzu", "Course overview", "Kursübersicht", "Обзор курса", "Огляд курсу", "コース概要", "Resumen del curso", "Aperçu du cours"),
    tr8("Změň obtížnost nebo způsob procvičování", "Change the difficulty or how you practise", "Ändere die Stufe oder die Übungsart", "Смени сложность или вид задания", "Зміни складність або тип вправ", "難易度や練習方法を変えよう", "Cambia de nivel o de actividad", "Change de niveau ou d’activité"),
  ],
  another: [
    tr8("Změnit hru", "Switch games", "Spiel wechseln", "Сменить игру", "Змінити гру", "ゲームを切り替える", "Cambiar de juego", "Changer de jeu"),
    tr8("Procvičuj stejné učivo jinak", "Play another game on the same topic", "Übe das gleiche Thema anders", "Повтори ту же тему в другой игре", "Повтори ту саму тему в іншій грі", "同じ内容を別のゲームで練習", "Practica el mismo tema de otra forma", "Travaille le même sujet autrement"),
  ],
  materials: [
    tr8("Učební materiály", "Study materials", "Lernmaterialien", "Учебные материалы", "Навчальні матеріали", "学習教材", "Materiales de estudio", "Ressources pédagogiques"),
    tr8("Najdi vysvětlení a příklady", "Find explanations and examples", "Finde Erklärungen und Beispiele", "Найди объяснения и примеры", "Знайди пояснення та приклади", "解説や例題を探そう", "Busca explicaciones y ejemplos", "Trouve des explications et des exemples"),
  ],
  contents: [
    tr8("Obsah tématu", "Topic contents", "Themenübersicht", "Содержание темы", "Зміст теми", "この単元の目次", "Índice del tema", "Sommaire du chapitre"),
    tr8("Přejdi na vybranou část", "Jump to a section", "Springe zu einem Abschnitt", "Перейди к нужной части", "Перейди до потрібного розділу", "読みたい項目に移動しよう", "Ve a una sección", "Va directement à une section"),
  ],
  practice: [
    tr8("Procvičit předmět", "Practise this subject", "Dieses Fach üben", "Задания по предмету", "Завдання з предмета", "この教科を練習", "Practicar esta materia", "Travailler cette matière"),
    tr8("Najdi kurz na základní škole", "Find a primary school course", "Finde einen Grundschulkurs", "Найди курс основной школы", "Знайди курс основної школи", "小中学校のコースを探そう", "Busca un curso de primaria", "Trouve un cours de primaire"),
  ],
  map: [
    tr8("Moje mapa", "My map", "Meine Karte", "Моя карта", "Моя мапа", "マイマップ", "Mi mapa", "Ma carte"),
    tr8("Prozkoumej učivo základní školy", "Explore primary school topics", "Erkunde den Grundschulstoff", "Изучи темы основной школы", "Переглянь теми основної школи", "小中学校の学習内容を見てみよう", "Explora los temas de primaria", "Explore les thèmes du primaire"),
  ],
  search: [
    tr8("Hledat na webu", "Search the site", "Website durchsuchen", "Поиск по сайту", "Пошук на сайті", "サイト内検索", "Buscar en el sitio", "Rechercher sur le site"),
    tr8("Zadej téma, kurz nebo hru", "Enter a topic, course or game", "Gib ein Thema, einen Kurs oder ein Spiel ein", "Введи тему, курс или игру", "Введи тему, курс або гру", "単元、コース、ゲームを入力", "Escribe un tema, un curso o un juego", "Saisis un thème, un cours ou un jeu"),
  ],
  join: [
    tr8("Připojit se ke hře", "Join a game", "Spiel beitreten", "Войти в игру", "Приєднатися до гри", "ゲームに参加", "Unirse a una partida", "Rejoindre une partie"),
    tr8("Zadej šestimístný kód", "Enter the six-digit code", "Gib den sechsstelligen Code ein", "Введи шестизначный код", "Введи шестизначний код", "6桁のコードを入力しよう", "Escribe el código de seis cifras", "Saisis le code à six chiffres"),
  ],
  host: [
    tr8("Založit hru", "Host a game", "Spiel erstellen", "Создать игру", "Створити гру", "ゲームを作成", "Crear una partida", "Créer une partie"),
    tr8("Vyber otázky a pozvi ostatní", "Pick questions and invite others", "Wähle Fragen und lade andere ein", "Выбери вопросы и пригласи друзей", "Обери запитання та запроси друзів", "問題を選んで仲間を招待", "Elige preguntas e invita al resto", "Choisis des questions et invite tes amis"),
  ],
  modes: [
    tr8("Vyzkoušet režimy", "Try the modes", "Modi ausprobieren", "Попробовать режимы", "Спробувати режими", "モードを試す", "Probar los modos", "Essayer les modes"),
    tr8("Zjisti, jak se jednotlivé hry hrají", "See how each game works", "Lerne die Spielregeln kennen", "Узнай правила каждой игры", "Дізнайся правила кожної гри", "遊び方を見てみよう", "Descubre cómo se juega", "Découvre les règles des jeux"),
  ],
  sets: [
    tr8("Moje sady otázek", "My question sets", "Meine Fragensets", "Мои наборы вопросов", "Мої набори питань", "マイ問題セット", "Mis conjuntos de preguntas", "Mes ensembles de questions"),
    tr8("Připrav si vlastní otázky", "Write your own questions", "Schreibe eigene Fragen", "Составь свои вопросы", "Склади власні запитання", "自分で問題を作ろう", "Escribe tus propias preguntas", "Rédige tes propres questions"),
  ],
  worlds: [
    tr8("Stálé hry", "Endless games", "Endlosspiele", "Вечные игры", "Постійні ігри", "いつでも遊べるゲーム", "Juegos sin fin", "Jeux sans fin"),
    tr8("Vyber si jeden z pěti světů", "Choose one of five worlds", "Wähle eine von fünf Welten", "Выбери один из пяти миров", "Обери один із п’яти світів", "5つの世界から選ぼう", "Elige uno de los cinco mundos", "Choisis l’un des cinq mondes"),
  ],
  quests: [
    tr8("Herní úkoly", "Game quests", "Spielaufgaben", "Игровые задания", "Ігрові завдання", "ゲームのクエスト", "Misiones de juego", "Missions du jeu"),
    tr8("Podívej se na denní a týdenní cíle", "Check daily and weekly goals", "Sieh dir Tages- und Wochenziele an", "Проверь цели на день и неделю", "Переглянь цілі на день і тиждень", "毎日・毎週の目標を確認", "Consulta los objetivos diarios y semanales", "Consulte les objectifs du jour et de la semaine"),
  ],
  firstRoom: [
    tr8("Začít ve hvězdárně", "Start at the observatory", "In der Sternwarte starten", "Начать в обсерватории", "Почати в обсерваторії", "天文台から始める", "Empezar en el observatorio", "Commencer à l’observatoire"),
    tr8("Nejlehčí únikovka pro první pokus", "The easiest room for a first try", "Der einfachste Raum zum Einstieg", "Самая простая комната для начала", "Найпростіша кімната для початку", "初めてでも遊びやすい部屋", "La sala más fácil para empezar", "La salle la plus facile pour débuter"),
  ],
  login: [
    tr8("Přihlásit se", "Sign in", "Anmelden", "Войти", "Увійти", "ログイン", "Iniciar sesión", "Se connecter"),
    tr8("Pokračuj se svým účtem", "Continue with your account", "Mit deinem Konto fortfahren", "Продолжи в своём аккаунте", "Продовж зі своїм акаунтом", "自分のアカウントで続ける", "Continúa con tu cuenta", "Continue avec ton compte"),
  ],
  register: [
    tr8("Vytvořit účet", "Create an account", "Konto erstellen", "Создать аккаунт", "Створити акаунт", "アカウントを作成", "Crear una cuenta", "Créer un compte"),
    tr8("Ukládej si pokrok ve hrách a kurzech", "Save your game and course progress", "Speichere deinen Spiel- und Lernfortschritt", "Сохраняй прогресс в играх и курсах", "Зберігай прогрес в іграх і курсах", "ゲームと学習の進み具合を保存", "Guarda tu progreso en juegos y cursos", "Enregistre tes progrès dans les jeux et les cours"),
  ],
  dashboard: [
    tr8("Můj přehled", "My dashboard", "Meine Übersicht", "Моя сводка", "Мій огляд", "マイページ", "Mi panel", "Mon tableau de bord"),
    tr8("Podívej se, jak ti jde učení", "See how your learning is going", "Verfolge deinen Lernfortschritt", "Посмотри, как идёт учёба", "Поглянь, як іде навчання", "学習の進み具合を確認", "Consulta tus avances", "Regarde tes progrès"),
  ],
  profile: [
    tr8("Můj profil", "My profile", "Mein Profil", "Мой профиль", "Мій профіль", "プロフィール", "Mi perfil", "Mon profil"),
    tr8("Uprav si vzhled postavy", "Change your character’s look", "Passe deine Figur an", "Измени внешность персонажа", "Зміни вигляд персонажа", "キャラクターの見た目を変えよう", "Cambia el aspecto de tu personaje", "Personnalise ton personnage"),
  ],
  settings: [
    tr8("Nastavení", "Settings", "Einstellungen", "Настройки", "Налаштування", "設定", "Ajustes", "Paramètres"),
    tr8("Změň písmo, barvy nebo animace", "Adjust text, colours or motion", "Passe Schrift, Farben oder Animationen an", "Настрой текст, цвета или анимацию", "Налаштуй текст, кольори чи анімацію", "文字や色、動きを調整", "Ajusta el texto, los colores o la animación", "Règle le texte, les couleurs ou les animations"),
  ],
  teams: [
    tr8("Týmy a třídy", "Teams and classes", "Teams und Klassen", "Команды и классы", "Команди та класи", "チームとクラス", "Equipos y clases", "Équipes et classes"),
    tr8("Přejdi ke své třídě a úkolům", "Find your class and assignments", "Finde deine Klasse und Aufgaben", "Перейди к классу и заданиям", "Перейди до класу й завдань", "クラスと課題を確認", "Busca tu clase y tus tareas", "Retrouve ta classe et tes devoirs"),
  ],
  marketplace: [
    tr8("Trh hráčů", "Player market", "Spielermarkt", "Рынок игроков", "Ринок гравців", "プレイヤーマーケット", "Mercado de jugadores", "Marché des joueurs"),
    tr8("Prohlédni si nabídky hráčů", "Browse other players’ offers", "Sieh dir die Angebote anderer an", "Посмотри предложения игроков", "Переглянь пропозиції гравців", "ほかのプレイヤーの出品を見る", "Consulta las ofertas de otros jugadores", "Consulte les offres des autres joueurs"),
  ],
  about: [
    tr8("O nás", "About us", "Über uns", "О нас", "Про нас", "このサイトについて", "Quiénes somos", "À propos"),
    tr8("Zjisti, jak se učí hrou", "See how learning through play works", "Erfahre, wie spielerisches Lernen funktioniert", "Узнай, как учиться играя", "Дізнайся, як навчатися граючи", "遊びながら学ぶ方法を知ろう", "Descubre cómo aprender jugando", "Découvre comment apprendre en jouant"),
  ],
  contact: [
    tr8("Kontakt", "Contact", "Kontakt", "Контакты", "Контакти", "お問い合わせ", "Contacto", "Contact"),
    tr8("Zjisti, kam napsat o pomoc", "Find out where to ask for help", "Hier findest du Hilfe", "Узнай, куда обратиться за помощью", "Дізнайся, куди звернутися по допомогу", "困ったときの連絡先を確認", "Averigua dónde pedir ayuda", "Trouve à qui demander de l’aide"),
  ],
  privacy: [
    tr8("Ochrana soukromí", "Privacy", "Datenschutz", "Конфиденциальность", "Конфіденційність", "プライバシー", "Privacidad", "Confidentialité"),
    tr8("Jak zacházíme s údaji", "How we handle your data", "Wie wir mit Daten umgehen", "Как мы обрабатываем данные", "Як ми обробляємо дані", "データの取り扱いについて", "Cómo tratamos tus datos", "Comment nous traitons tes données"),
  ],
  terms: [
    tr8("Podmínky používání", "Terms of use", "Nutzungsbedingungen", "Условия использования", "Умови використання", "利用規約", "Condiciones de uso", "Conditions d’utilisation"),
    tr8("Přečti si pravidla webu", "Read the site rules", "Lies die Regeln der Website", "Прочитай правила сайта", "Прочитай правила сайту", "サイトのルールを確認", "Lee las normas del sitio", "Consulte les règles du site"),
  ],
  cookies: [
    tr8("Zásady cookies", "Cookie policy", "Cookie-Richtlinie", "Политика cookie", "Політика файлів cookie", "Cookie ポリシー", "Política de cookies", "Politique de cookies"),
    tr8("K čemu slouží cookies", "What cookies are used for", "Wofür Cookies da sind", "Для чего нужны файлы cookie", "Для чого потрібні файли cookie", "Cookie の使い道", "Para qué se usan las cookies", "À quoi servent les cookies"),
  ],
  pro: [
    tr8("UčímePRO", "UčímePRO", "UčímePRO", "UčímePRO", "UčímePRO", "UčímePRO", "UčímePRO", "UčímePRO"),
    tr8("Prohlédni si možnosti a nástroje", "Explore plans and tools", "Sieh dir Tarife und Werkzeuge an", "Посмотри тарифы и инструменты", "Переглянь тарифи та інструменти", "プランとツールを確認", "Explora los planes y las herramientas", "Découvre les formules et les outils"),
  ],
  family: [
    tr8("Pro rodiny", "For families", "Für Familien", "Для семей", "Для родин", "ご家族向け", "Para familias", "Pour les familles"),
    tr8("Zjisti, jak propojit účty", "See how to link accounts", "So verknüpfst du Konten", "Узнай, как связать аккаунты", "Дізнайся, як пов’язати акаунти", "アカウントの連携方法を見る", "Descubre cómo vincular cuentas", "Découvre comment relier des comptes"),
  ],
  school: [
    tr8("Pro školy", "For schools", "Für Schulen", "Для школ", "Для шкіл", "学校向け", "Para centros", "Pour les écoles"),
    tr8("Objev nástroje do výuky", "Explore classroom tools", "Entdecke Werkzeuge für den Unterricht", "Посмотри инструменты для уроков", "Переглянь інструменти для уроків", "授業で使えるツールを見る", "Descubre herramientas para el aula", "Découvre les outils pour la classe"),
  ],
} as const;
