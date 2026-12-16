import { tr8, type Locale } from "./config";

const title = tr8(
  "Spusť pro třídu kvíz za minutu. Zdarma, bez účtů pro žáky.",
  "Start a class quiz in a minute. Free, with no pupil accounts needed.",
  "Starte in einer Minute ein Quiz für deine Klasse. Kostenlos, ohne Schülerkonten.",
  "Запустите викторину для класса за минуту. Бесплатно, ученикам не нужна регистрация.",
  "Запустіть вікторину для класу за хвилину. Безкоштовно й без реєстрації для учнів.",
  "クラスで使えるクイズを1分で開始。無料で、生徒のアカウントは不要です。",
  "Pon en marcha un quiz para tu clase en un minuto. Gratis y sin cuentas para el alumnado.",
  "Lance un quiz pour ta classe en une minute. C’est gratuit, et les élèves n’ont pas besoin de compte.",
);

const subtitle = tr8(
  "Do živého kvízu se žáci zapojí kódem a přezdívkou. Pro zadávání úkolů a sledování výsledků si v sekci Týmy založ třídu. V ní už se žáci přihlašují.",
  "Pupils join a live quiz with a game code and a nickname. To set assignments and track results, create a class in Teams. Pupils sign in to join that class.",
  "Beim Live-Quiz machen alle mit Spielcode und Spitznamen mit. Für Aufgaben und eine Ergebnisübersicht legst du unter „Teams“ eine Klasse an. Dafür müssen sich die Lernenden anmelden.",
  "Для участия в викторине в реальном времени ученикам нужны только код игры и псевдоним. Чтобы выдавать задания и отслеживать результаты, создайте класс в разделе «Команды». Для вступления в такой класс ученикам нужно войти в аккаунт.",
  "Щоб долучитися до вікторини наживо, учням потрібні лише код гри й нікнейм. Щоб давати завдання й бачити результати, створіть клас у розділі «Команди». Для вступу до такого класу учні мають увійти у свій обліковий запис.",
  "ライブクイズには、ゲームコードとニックネームだけで参加できます。課題を出したり結果を確認したりするには、「チーム」でクラスを作成してください。クラスに参加するには、生徒のログインが必要です。",
  "Para unirse a un quiz en directo, al alumnado le basta con un código y un alias. Si quieres asignar tareas y seguir los resultados, crea una clase en Equipos. Para unirse a esa clase sí tendrán que iniciar sesión.",
  "Pour participer à un quiz en direct, un code et un pseudo suffisent. Pour donner des devoirs et suivre les résultats, crée une classe dans Équipes. Pour rejoindre cette classe, les élèves devront se connecter.",
);

const costsTitle = tr8(
  "Co je zdarma a co je placené", "What’s free and what’s paid", "Was kostenlos ist und was etwas kostet", "Что бесплатно, а за что нужно платить", "Що безкоштовно, а за що треба платити", "無料で使える機能と有料の機能", "Qué es gratis y qué es de pago", "Ce qui est gratuit et ce qui est payant",
);

const free = tr8(
  "Živé kvízy, založení třídy, zadávání úkolů a přehled výsledků jsou zdarma a bez reklam.",
  "Live quizzes, class setup, assignments and results tracking are free and ad-free.",
  "Live-Quiz, Klassen, Aufgaben und Ergebnisübersichten sind kostenlos und werbefrei.",
  "Викторины в реальном времени, создание классов, задания и просмотр результатов бесплатны и не содержат рекламы.",
  "Вікторини наживо, створення класів, завдання й перегляд результатів безкоштовні й без реклами.",
  "ライブクイズ、クラスの作成、課題の配信、結果の確認はすべて無料で、広告もありません。",
  "Los quizzes en directo, la creación de clases, las tareas y el seguimiento de resultados son gratis y sin anuncios.",
  "Les quiz en direct, la création de classes, les devoirs et le suivi des résultats sont gratuits et sans publicité.",
);

const paid = tr8(
  "UčímePRO je volitelné placené rozšíření s nástroji navíc, například s AI doučováním. Pro práci se třídou ho nepotřebuješ.",
  "UčímePRO is an optional paid upgrade with extras such as AI tutoring. You don’t need it to use the class tools.",
  "UčímePRO bietet gegen Bezahlung Extras wie KI-Nachhilfe. Für die Arbeit mit deiner Klasse brauchst du es nicht.",
  "UčímePRO — платное дополнение, например с ИИ-репетитором. Для работы с классом оно не нужно.",
  "UčímePRO — платне доповнення, наприклад із ШІ-репетитором. Для роботи з класом воно не потрібне.",
  "UčímePROは、AIによる個別指導などを追加できる有料オプションです。クラスの機能は加入しなくても使えます。",
  "UčímePRO es una opción de pago con funciones extra, como el apoyo de un tutor con IA. No hace falta para trabajar con tu clase.",
  "UčímePRO est une option payante qui ajoute des outils comme le tutorat par IA. Tu n’en as pas besoin pour travailler avec ta classe.",
);

const operatorTitle = tr8(
  "Kdo za webem stojí", "Who runs the site", "Wer hinter der Website steht", "Кто ведёт сайт", "Хто веде сайт", "運営チームについて", "Quién está detrás de la web", "Qui est derrière le site ?",
);

const operator = tr8(
  "Web provozuje tým Učíme se hrou. Vývoj vede Lukáš Tomášek.",
  "The Učíme se hrou team runs the site. Lukáš Tomášek leads development.",
  "Das Team von Učíme se hrou betreibt die Website. Lukáš Tomášek leitet die Entwicklung.",
  "Сайт ведёт команда Učíme se hrou. Разработкой руководит Лукаш Томашек (Lukáš Tomášek).",
  "Сайт веде команда Učíme se hrou. Розробкою керує Лукаш Томашек (Lukáš Tomášek).",
  "このサイトは Učíme se hrou チームが運営し、Lukáš Tomášek が開発を率いています。",
  "La web la gestiona el equipo de Učíme se hrou. Lukáš Tomášek dirige el desarrollo.",
  "L’équipe d’Učíme se hrou gère le site. Lukáš Tomášek pilote le développement.",
);

const contact = tr8("Kontaktovat tým", "Contact the team", "Team kontaktieren", "Связаться с командой", "Написати команді", "運営チームへのお問い合わせ", "Contactar con el equipo", "Contacter l’équipe");
const quiz = tr8("Založit živý kvíz", "Start a live quiz", "Live-Quiz starten", "Запустить викторину", "Запустити вікторину", "ライブクイズを作成する", "Crear un quiz en directo", "Créer un quiz en direct");
const guideTitle = tr8("Jak spustit kvíz ve třídě", "How to run a class quiz", "So startest du ein Quiz in der Klasse", "Как провести викторину в классе", "Як провести вікторину в класі", "クラスでクイズを始めるには", "Cómo dirigir un quiz en clase", "Comment animer un quiz en classe");
const chooseTitle = tr8("Založ kvíz", "Create a quiz", "Quiz erstellen", "Создайте викторину", "Створіть вікторину", "クイズを作る", "Crea un quiz", "Crée un quiz");
const chooseText = tr8(
  "Otevři „Založit živý kvíz“, vyber kurz a vytvoř hru. Otevře se čekárna.",
  "Open “Start a live quiz”, choose a course and create the game to open the lobby.",
  "Öffne „Live-Quiz starten“, wähle einen Kurs und erstelle das Spiel. So gelangst du in den Warteraum.",
  "Нажмите «Запустить викторину», выберите курс и создайте игру. Откроется зал ожидания.",
  "Натисніть «Запустити вікторину», виберіть курс і створіть гру. Відкриється кімната очікування.",
  "「ライブクイズを作成する」を開き、コースを選んでゲームを作ると、待機画面が表示されます。",
  "Abre «Crear un quiz en directo», elige un curso y crea la partida para abrir la sala de espera.",
  "Ouvre « Créer un quiz en direct », choisis un cours et crée la partie pour ouvrir la salle d’attente.",
);
const shareTitle = tr8("Pozvi žáky", "Invite pupils", "Lernende einladen", "Пригласите учеников", "Запросіть учнів", "生徒を招待する", "Invita al alumnado", "Invite les élèves");
const shareText = tr8(
  "V čekárně ukaž QR kód nebo šestimístný kód hry. Po načtení QR kódu či zadání kódu hry žáci vyplní přezdívku. Účet nepotřebují.",
  "Show the QR code or six-digit game code from the lobby. Pupils scan the QR code or enter the game code, then type a nickname. They don’t need an account.",
  "Zeige den QR-Code oder den sechsstelligen Spielcode aus dem Warteraum. Lernende scannen den QR-Code oder geben den Spielcode ein und wählen dann einen Spitznamen. Ein Konto brauchen sie nicht.",
  "Покажите QR-код или шестизначный код игры из зала ожидания. Ученики сканируют QR-код или вводят код игры, а затем вводят псевдоним. Аккаунт им не нужен.",
  "Покажіть QR-код або шестизначний код гри з кімнати очікування. Учні сканують QR-код або вводять код гри, а потім зазначають нікнейм. Обліковий запис не потрібен.",
  "待機画面のQRコードか6桁のゲームコードを見せます。生徒はQRコードを読み取るかゲームコードを入力し、次にニックネームを入力します。アカウントは不要です。",
  "Muestra el código QR o el código de seis cifras de la sala de espera. El alumnado escanea el QR o introduce el código de la partida y después escribe un alias. No necesita cuenta.",
  "Montre le QR code ou le code à six chiffres de la salle d’attente. Les élèves scannent le QR code ou saisissent le code de la partie, puis entrent un pseudo. Aucun compte n’est nécessaire.",
);
const startTitle = tr8("Spusť hru, až jsou všichni připravení", "Start when everyone is ready", "Wenn alle bereit sind, starte das Spiel", "Начните игру, когда все будут готовы", "Почніть гру, коли всі будуть готові", "全員そろったらゲームを始める", "Empieza cuando todo el grupo esté listo", "Lance la partie quand tout le monde est prêt");
const startText = tr8(
  "Počkej, až v seznamu hráčů uvidíš přezdívky všech, kdo mají hrát. Pak spusť hru.",
  "Wait until the player list shows the nicknames of everyone who should play. Then start the game.",
  "Warte, bis die Spitznamen aller Mitspielenden in der Liste stehen. Starte dann das Spiel.",
  "Дождитесь, пока в списке игроков появятся псевдонимы всех участников. Затем начните игру.",
  "Дочекайтеся, поки в списку гравців з’являться нікнейми всіх учасників. Потім почніть гру.",
  "参加する全員のニックネームがプレイヤー一覧に表示されたら、ゲームを始めます。",
  "Espera a que aparezcan en la lista los alias de todas las personas que van a jugar. Después, inicia la partida.",
  "Attends que les pseudos de toutes les personnes qui vont jouer figurent dans la liste. Puis lance la partie.",
);
const pupilLink = tr8("Otevřít stránku pro zadání kódu", "Open the page to enter a game code", "Seite zur Code-Eingabe öffnen", "Открыть страницу ввода кода", "Відкрити сторінку для введення коду", "ゲームコードの入力ページを開く", "Abrir la página para introducir el código", "Ouvrir la page de saisie du code");
const setup = tr8("Výběr otázek při založení hry", "Choosing questions for a new game", "Fragen für ein neues Spiel auswählen", "Выбор вопросов для новой игры", "Вибір запитань для нової гри", "新しいゲームの問題を選ぶ画面", "Selección de preguntas al crear una partida", "Choisir les questions d’une nouvelle partie");
const join = tr8("Připojení zadáním kódu hry", "Joining with a game code", "Mit einem Spielcode teilnehmen", "Вход в игру по коду", "Приєднання до гри за кодом", "ゲームコードで参加する画面", "Acceso a una partida mediante un código", "Rejoindre une partie avec un code");

export function getTeacherIntro(locale: Locale) {
  return {
    title: title[locale], subtitle: subtitle[locale], quiz: quiz[locale],
    costsTitle: costsTitle[locale], free: free[locale], paid: paid[locale],
    operatorTitle: operatorTitle[locale], operator: operator[locale], contact: contact[locale],
    guideTitle: guideTitle[locale], pupilLink: pupilLink[locale],
    guideSteps: [
      { title: chooseTitle[locale], text: chooseText[locale] },
      { title: shareTitle[locale], text: shareText[locale] },
      { title: startTitle[locale], text: startText[locale] },
    ],
    setup: setup[locale], join: join[locale],
  };
}
