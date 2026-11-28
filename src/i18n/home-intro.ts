import { tr8, type Locale } from "./config";

export const homeSubtitle = tr8(
  "Kurzy, kvízy s vysvětlením a hry pro žáky základních a středních škol. Procvičuj školní učivo nebo se připrav na přijímačky a maturitu.",
  "Courses, quizzes with explanations and games for primary and secondary school pupils. Practise school subjects or get ready for entrance and school-leaving exams.",
  "Kurse, Quizfragen mit Erklärungen und Lernspiele für die Grundschule und weiterführende Schulen. Wiederhole den Schulstoff oder bereite dich auf Aufnahme- und Abschlussprüfungen vor.",
  "Курсы, тесты с пояснениями и игры для школьников. Повторяй школьную программу или готовься к вступительным и выпускным экзаменам.",
  "Курси, тести з поясненнями та ігри для школярів. Повторюй шкільний матеріал або готуйся до вступних і випускних іспитів.",
  "小学生から高校生まで使える学習サイト。講座、解説付きクイズ、ゲームで学校の勉強を復習したり、入試や卒業試験に備えたりできます。",
  "Cursos, cuestionarios con explicaciones y juegos para estudiantes de primaria y secundaria. Repasa lo que ves en clase o prepárate para las pruebas de acceso y de fin de estudios.",
  "Des cours, des quiz avec corrigés et des jeux du primaire au lycée. Révise le programme scolaire ou prépare les examens d’entrée et de fin d’études.",
);

const subjects = tr8(
  "Vyber si z {n} předmětů. Najdeš tu učivo pro základní a střední školy i přípravu na přijímačky a maturitu.",
  "Choose from {n} subjects, with practice for primary and secondary school, entrance exams and school-leaving exams.",
  "Wähle aus {n} Fächern. Hier findest du Übungen für die Grundschule, für weiterführende Schulen und zur Prüfungsvorbereitung.",
  "Выбирай из {n} предметов. Здесь можно повторить школьную программу и подготовиться к вступительным и выпускным экзаменам.",
  "Обирай з {n} предметів. Тут можна повторити шкільну програму й підготуватися до вступних і випускних іспитів.",
  "全{n}教科から選べます。小学校から高校までの授業の復習や、入試・卒業試験の対策ができます。",
  "Elige entre {n} asignaturas. Hay ejercicios de primaria y secundaria y actividades para preparar las pruebas de acceso y de fin de estudios.",
  "Choisis parmi {n} matières. Tu y trouveras des exercices du primaire au lycée et de quoi préparer les examens d’entrée et de fin d’études.",
);

export function getHomeSubjectsHint(locale: Locale, subjectCount: number) {
  return subjects[locale].replace("{n}", new Intl.NumberFormat(locale).format(subjectCount));
}
