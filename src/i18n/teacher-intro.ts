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
const screenshots = tr8("Jak vypadá živý kvíz", "What a live quiz looks like", "So sieht ein Live-Quiz aus", "Как выглядит викторина", "Як виглядає вікторина", "ライブクイズの画面", "Así es un quiz en directo", "À quoi ressemble un quiz en direct ?");
const setup = tr8("Výběr otázek při založení hry", "Choosing questions for a new game", "Fragen für ein neues Spiel auswählen", "Выбор вопросов для новой игры", "Вибір запитань для нової гри", "新しいゲームの問題を選ぶ画面", "Selección de preguntas al crear una partida", "Choisir les questions d’une nouvelle partie");
const join = tr8("Připojení zadáním kódu hry", "Joining with a game code", "Mit einem Spielcode teilnehmen", "Вход в игру по коду", "Приєднання до гри за кодом", "ゲームコードで参加する画面", "Acceso a una partida mediante un código", "Rejoindre une partie avec un code");

export function getTeacherIntro(locale: Locale) {
  return {
    title: title[locale], subtitle: subtitle[locale], quiz: quiz[locale],
    costsTitle: costsTitle[locale], free: free[locale], paid: paid[locale],
    operatorTitle: operatorTitle[locale], operator: operator[locale], contact: contact[locale],
    screenshots: screenshots[locale], setup: setup[locale], join: join[locale],
  };
}
