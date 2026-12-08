import Link from "next/link";
import { tr8, type Locale } from "@/i18n/config";
import styles from "./HomeExpedition.module.css";

const title = tr8("Výprava za ztraceným klíčem", "The lost key expedition", "Expedition zum verlorenen Schlüssel", "Поиски потерянного ключа", "Пошуки загубленого ключа", "失われた鍵を探して", "En busca de la llave perdida", "À la recherche de la clé perdue");
const chapters = [
  { scene: "daily", route: "denni-kviz", name: tr8("Najdi první stopu", "Find the first clue", "Finde den ersten Hinweis", "Найди первую подсказку"),
    story: tr8("U rozcestí leží záhadný vzkaz. Zkus dnešní kvíz a vydej se po první stopě.", "A mysterious note lies at the crossroads. Try today’s quiz and follow the first clue.", "Am Weg liegt eine Nachricht. Spiele das Tagesquiz und folge der ersten Spur.", "На развилке лежит записка. Пройди викторину дня и найди первую подсказку."),
    action: tr8("Spustit denní kvíz", "Play the daily quiz", "Tagesquiz starten", "Начать викторину") },
  { scene: "escape", route: "unikovky", name: tr8("Odemkni tajnou síň", "Unlock the hidden hall", "Öffne den Geheimsaal", "Открой тайный зал"),
    story: tr8("Stopa vede k zamčeným dveřím. Vyber si únikovku a rozlušti hádanky za prahem.", "The trail ends at a locked door. Choose an escape room and solve the puzzles beyond it.", "Die Spur endet an einer Tür. Wähle einen Escape Room und löse seine Rätsel.", "След ведёт к двери. Выбери квест и разгадай загадки за порогом."),
    action: tr8("Vybrat únikovku", "Choose an escape room", "Escape Room wählen", "Выбрать квест") },
  { scene: "together", route: "hrat-spolecne", name: tr8("Svolej svou družinu", "Gather your party", "Ruf dein Team zusammen", "Собери команду"),
    story: tr8("Za síní čeká další výzva. Pozvi spoluhráče a pusťte se do ní společně.", "Another challenge waits beyond the hall. Invite your friends to play together.", "Hinter dem Saal wartet eine neue Aufgabe. Lade dein Team zum Spielen ein.", "За залом ждёт испытание. Позови друзей сыграть вместе."),
    action: tr8("Hrát společně", "Play together", "Zusammen spielen", "Играть вместе") },
];

export function HomeExpedition({ locale }: { locale: Locale }) {
  return <section className={styles.expedition} aria-labelledby="expedition-title">
    <h2 id="expedition-title">{title[locale]}</h2>
    <ol>{chapters.map((chapter, i) => <li key={chapter.scene}>
      <details name="home-expedition" open={i === 0}>
        <summary>
          <span className={styles.scene} style={{ backgroundImage: `url(/home/lobby/${chapter.scene}-scene-v1.webp)` }} />
          <span className={styles.caption}><b aria-hidden="true">0{i + 1}</b>{chapter.name[locale]}<i aria-hidden="true" /></span>
        </summary>
        <div className={styles.preview}><p>{chapter.story[locale]}</p><Link href={`/${locale}/${chapter.route}`}>{chapter.action[locale]} →</Link></div>
      </details>
    </li>)}</ol>
  </section>;
}
