import Link from "next/link";
import { Icon } from "@/components/Icon";
import { tr8, type Locale } from "@/i18n/config";
import { getReviewText } from "@/i18n/review";
import styles from "./CourseMap.module.css";

const mapLabel = tr8("Mapa", "Map", "Karte", "Карта", "Мапа", "マップ", "Mapa", "Carte");

// These are two addressable pages, so keep native link and history behavior.
export function LearningTabs({ locale, current }: { locale: Locale; current: "mapa" | "opakovani" }) {
  const { reviewNav } = getReviewText(locale);
  return (
    <nav className={styles.tabs} aria-label={`${mapLabel[locale]} / ${reviewNav}`}>
      <Link href={`/${locale}/mapa`} aria-current={current === "mapa" ? "page" : undefined}>
        <Icon name="zemepis" size={26} />
        <span>{mapLabel[locale]}</span>
      </Link>
      <Link href={`/${locale}/opakovani`} aria-current={current === "opakovani" ? "page" : undefined}>
        <Icon name="review" size={26} />
        <span>{reviewNav}</span>
      </Link>
    </nav>
  );
}
