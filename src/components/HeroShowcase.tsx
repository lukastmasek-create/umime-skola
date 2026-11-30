import Link from "next/link";
import { Icon } from "@/components/Icon";
import type { HomeHeroText } from "@/i18n/home-hero";

type Subject = { slug: string; label: string; color: string };
const GAME_CHIPS = [
  { key: "farm", icon: "farm", href: "stale-hry/farma" },
  { key: "town", icon: "city", href: "stale-hry/mesto" },
  { key: "escape", icon: "escape", href: "unikovky" },
  { key: "pets", icon: "pets", href: "stale-hry/mazlicci" },
] as const;

// Real destinations replace the floating demo cards. Account progress lives in HomeProgress.
export function HeroShowcase({ t, subjects, locale }: { t: HomeHeroText; subjects: Subject[]; locale: string }) {
  return (
    <div className="home-explore-panel">
      <div className="home-explore-heading">
        <h2>{t.subjectsTitle}</h2>
        <Icon name="hero-odznak" size={40} />
      </div>
      <div className="home-subject-grid">
        {subjects.slice(0, 9).map((s) => (
          <Link
            key={s.slug}
            href={`/${locale}/kurzy/zakladni?predmet=${s.slug}#vyber-kurzu`}
            className="home-subject-link"
            style={{ ["--subject-color" as string]: s.color }}
          >
            <Icon name={s.slug} size={40} />
            <span>{s.label}</span>
          </Link>
        ))}
      </div>
      <div className="home-explore-games">
        {GAME_CHIPS.map((g) => (
          <Link key={g.key} href={`/${locale}/${g.href}`} className="home-game-link">
            <Icon name={g.icon} size={36} />
            <span>{t.games[g.key]}</span>
          </Link>
        ))}
      </div>
      <p className="home-explore-trust"><span aria-hidden>✓</span> {t.safeTitle} · {t.safeText}</p>
    </div>
  );
}
