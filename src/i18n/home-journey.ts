import { tr8, type Locale } from "./config";

const text = {
  eyebrow: tr8("Každý den něco nového", "Something new every day", "Jeden Tag etwas Neues", "Каждый день что-то новое", "Щодня щось нове", "毎日、新しい発見", "Algo nuevo cada día", "Une découverte chaque jour"),
  explore: tr8("Začít objevovat", "Start exploring", "Jetzt entdecken", "Начать открывать", "Почати відкривати", "冒険をはじめる", "Empieza a explorar", "Commencer à explorer"),
  exploreHint: tr8("Vyber si předmět a pusť se do hry", "Choose a subject and jump in", "Fach wählen und loslegen", "Выбери предмет и начинай", "Обери предмет і починай", "教科を選んで楽しもう", "Elige una materia y juega", "Choisis une matière et joue"),
  paths: tr8("Vyber si svou cestu", "Choose your path", "Wähle deinen Weg", "Выбери свой путь", "Обери свій шлях", "自分の道を選ぼう", "Elige tu camino", "Choisis ton chemin"),
  pathsHint: tr8("Od prvního objevu až k velké zkoušce. Vlastním tempem.", "From your first discovery to your next big exam. At your pace.", "Von der ersten Entdeckung bis zur großen Prüfung. In deinem Tempo.", "От первого открытия до большого экзамена. В своём темпе.", "Від першого відкриття до важливого іспиту. У своєму темпі.", "初めての発見から大きな試験まで。自分のペースで。", "Desde el primer descubrimiento hasta el gran examen. A tu ritmo.", "De la première découverte au grand examen. À ton rythme."),
  courseKicker: tr8("Tvůj další krok", "Your next step", "Dein nächster Schritt", "Твой следующий шаг", "Твій наступний крок", "次の一歩", "Tu siguiente paso", "Ta prochaine étape"),
  pause: tr8("Pozastavit animace", "Pause animations", "Animationen pausieren", "Остановить анимацию", "Призупинити анімацію", "アニメーションを一時停止", "Pausar animaciones", "Mettre les animations en pause"),
  resume: tr8("Zapnout animace", "Enable animations", "Animationen aktivieren", "Включить анимацию", "Увімкнути анімацію", "アニメーションを有効にする", "Activar animaciones", "Activer les animations"),
  still: tr8("Klidný režim", "Still mode", "Ruhiger Modus", "Спокойный режим", "Спокійний режим", "静止モード", "Modo tranquilo", "Mode calme"),
  systemMotion: tr8("Animace jsou vypnuté podle nastavení zařízení", "Animations are off to respect your device settings", "Animationen sind gemäß deinen Geräteeinstellungen aus", "Анимация выключена в настройках устройства", "Анімацію вимкнено в налаштуваннях пристрою", "端末の設定によりアニメーションは無効です", "Animaciones desactivadas según los ajustes del dispositivo", "Animations désactivées selon les réglages de l’appareil"),
  wave: tr8("Pozdravit robota Atoma", "Say hello to Atom", "Atom begrüßen", "Поздороваться с Атомом", "Привітатися з Атомом", "アトムにあいさつ", "Saluda a Atom", "Dire bonjour à Atom"),
  greeting: tr8("Ahoj! Co dnes objevíme?", "Hi! What shall we discover?", "Hallo! Was entdecken wir heute?", "Привет! Что сегодня откроем?", "Привіт! Що сьогодні відкриємо?", "こんにちは！何を発見しよう？", "¡Hola! ¿Qué descubrimos hoy?", "Salut ! Que va-t-on découvrir ?"),
  guide: tr8("Atom · tvůj průvodce", "Atom · your guide", "Atom · dein Begleiter", "Атом · твой проводник", "Атом · твій провідник", "アトム · あなたのガイド", "Atom · tu guía", "Atom · ton guide"),
  guestTitle: tr8("Každé dobrodružství se počítá", "Every adventure counts", "Jedes Abenteuer zählt", "Каждое приключение важно", "Кожна пригода має значення", "どの冒険にも意味がある", "Cada aventura cuenta", "Chaque aventure compte"),
  guestHint: tr8("S účtem si uložíš svůj pokrok, posbíráš odznaky a příště navážeš tam, kde skončíš.", "Save your progress, collect badges and pick up where you left off with an account.", "Speichere deinen Fortschritt, sammle Abzeichen und mach später weiter.", "Сохраняй прогресс, собирай значки и продолжай в следующий раз.", "Зберігай прогрес, збирай відзнаки та продовжуй наступного разу.", "アカウントで進歩を保存し、バッジを集め、続きから遊ぼう。", "Guarda tu progreso, reúne insignias y continúa donde lo dejaste con una cuenta.", "Avec un compte, sauvegarde tes progrès, gagne des badges et reprends ta partie."),
  retry: tr8("Zkusit znovu", "Try again", "Erneut versuchen", "Попробовать снова", "Спробувати знову", "もう一度試す", "Intentar de nuevo", "Réessayer"),
  statsError: tr8("Některé statistiky se teď nepodařilo načíst.", "Some statistics could not be loaded right now.", "Einige Statistiken konnten gerade nicht geladen werden.", "Сейчас не удалось загрузить часть статистики.", "Зараз не вдалося завантажити частину статистики.", "一部の統計を読み込めませんでした。", "No se pudieron cargar algunas estadísticas.", "Certaines statistiques ne sont pas disponibles pour le moment."),
  dashError: tr8("Tvůj přehled se teď nepodařilo načíst.", "Your overview could not be loaded right now.", "Deine Übersicht konnte gerade nicht geladen werden.", "Сейчас не удалось загрузить твой обзор.", "Зараз не вдалося завантажити твій огляд.", "概要を読み込めませんでした。", "No se pudo cargar tu resumen.", "Ton aperçu n’a pas pu être chargé."),
};

export function getHomeJourneyText(locale: Locale) {
  return Object.fromEntries(Object.entries(text).map(([key, values]) => [key, values[locale]])) as Record<keyof typeof text, string>;
}
