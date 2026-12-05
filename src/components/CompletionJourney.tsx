import { Icon } from "@/components/Icon";
import { tr8, type Locale } from "@/i18n/config";

const earned = tr8("Získané zkušenosti", "Experience earned", "Gesammelte Erfahrung", "Полученный опыт", "Отриманий досвід", "獲得経験値", "Experiencia ganada", "Expérience gagnée");
const perfect = tr8("Bez chyby!", "Perfect result!", "Fehlerfrei!", "Без ошибок!", "Без помилок!", "全問正解！", "¡Sin errores!", "Sans faute !");

export function CompletionJourney({ locale, xp, levelComplete = false }: { locale: Locale; xp: number; levelComplete?: boolean }) {
  if (xp <= 0 && !levelComplete) return null;

  return (
    <div className="completion-journey" role="status">
      <Icon name={levelComplete ? "hero-odznak" : "star-crystal"} size={48} />
      <p className="completion-journey-title">{(levelComplete ? perfect : earned)[locale]}</p>
      {xp > 0 && <strong className="completion-journey-xp">+{xp.toLocaleString(locale)} XP</strong>}
    </div>
  );
}
