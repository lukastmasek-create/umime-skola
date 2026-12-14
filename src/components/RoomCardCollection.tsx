"use client";

import { useState } from "react";
import Link from "next/link";
import { tr8, type Locale } from "@/i18n/config";
import { fill } from "@/i18n/profile";
import { getRoomText } from "@/i18n/room";
import { CARDS, COLLECTION_BONUSES, collectionXpPercent, type Rarity } from "@/lib/collection";
import { SECTION_HASH } from "@/components/sanctuary/types";
import "./room-card-collection.css";

const filters = {
  all: tr8("Vše", "All", "Alle", "Все", "Усі", "すべて", "Todas", "Toutes"),
  owned: tr8("Mám", "Owned", "Im Besitz", "Есть", "Є", "入手済み", "Conseguidas", "Obtenues"),
  missing: tr8("Chybí", "Missing", "Fehlend", "Не хватает", "Бракує", "未入手", "Faltan", "Manquantes"),
};
type Filter = keyof typeof filters;
const shelves = {
  common: tr8("Běžné", "Common", "Gewöhnlich", "Обычные", "Звичайні", "ふつう", "Comunes", "Communes"),
  rare: tr8("Vzácné", "Rare", "Selten", "Редкие", "Рідкісні", "レア", "Raras", "Rares"),
  epic: tr8("Epické", "Epic", "Episch", "Эпические", "Епічні", "エピック", "Épicas", "Épiques"),
};
const duplicates = tr8("Duplikáty", "Duplicates", "Doppelte", "Дубликаты", "Дублікати", "重複", "Repetidas", "Doubles");
const displayHint = tr8(
  "Vyber kartu, kterou chceš vystavit.",
  "Pick a card to put on display.",
  "Wähle eine Karte zum Ausstellen.",
  "Выбери карту для витрины.",
  "Вибери картку для вітрини.",
  "飾りたいカードを選ぼう。",
  "Elige la carta que quieras exhibir.",
  "Choisis une carte à exposer.",
);
const onDisplay = tr8("Vystavená karta", "On display", "Ausgestellt", "На витрине", "На вітрині", "展示中", "En exposición", "Carte exposée");
const nextCard = tr8("Další karta", "Next card", "Nächste Karte", "Следующая карта", "Наступна картка", "次のカード", "Siguiente carta", "Carte suivante");
const complete = tr8("Sbírka je kompletní!", "Collection complete!", "Sammlung komplett!", "Коллекция собрана!", "Колекцію зібрано!", "全種類コンプリート！", "¡Colección completa!", "Collection complète !");
const how = tr8("Jak získat karty?", "How do I get cards?", "Wie bekomme ich Karten?", "Как получить карты?", "Як отримати картки?", "カードの集め方", "¿Cómo consigo cartas?", "Comment obtenir des cartes ?");
const challenges = tr8("Přejít na výzvy", "Go to challenges", "Zu den Aufgaben", "Перейти к заданиям", "Перейти до завдань", "チャレンジへ", "Ir a los retos", "Voir les défis");
const nextReward = tr8(
  "Při {n} různých kartách získáš {points} bodů.",
  "Earn {points} points at {n} different cards.",
  "Mit {n} verschiedenen Karten bekommst du {points} Punkte.",
  "Собери {n} разных карт и получи {points} баллов.",
  "Збери {n} різних карток і отримай {points} балів.",
  "{n}種類集めると{points}ポイント獲得。",
  "Consigue {points} puntos al reunir {n} cartas distintas.",
  "Gagne {points} points en réunissant {n} cartes différentes.",
);

export function RoomCardCollection({ locale, cards }: { locale: Locale; cards: Record<string, number> }) {
  const t = getRoomText(locale);
  const [filter, setFilter] = useState<Filter>("all");
  const [spotlight, setSpotlight] = useState<string | null>(null);
  const album = CARDS.map((card, index) => ({ ...card, number: index + 1, copies: cards[card.id] ?? 0 }));
  const owned = album.filter((card) => card.copies > 0).reverse();
  const extras = owned.reduce((sum, card) => sum + card.copies - 1, 0);
  const counts = { all: album.length, owned: owned.length, missing: album.length - owned.length };
  const current = counts[filter] ? filter : "all";
  const next = COLLECTION_BONUSES.find((bonus) => bonus.uniqueAt > owned.length);
  const progress = fill(t.cardsProgress, `${owned.length}/${album.length}`);
  const xp = collectionXpPercent(cards);
  // The display follows the chosen ID, not the current shelf or filter.
  const index = Math.max(0, owned.findIndex((card) => card.id === spotlight));
  const featured = owned[index];

  return (
    <section className="room-album" aria-label={t.cardsTab}>
      <div className="room-album-overview">
        <div className="room-album-progress">
          <h2>{counts.missing === 0 ? complete[locale] : progress}</h2>
          <div className="room-album-track" aria-hidden="true">
            {album.map(({ id, number }) => (
              <i
                key={id}
                data-earned={number <= owned.length || undefined}
                data-milestone={COLLECTION_BONUSES.some((bonus) => bonus.uniqueAt === number) || undefined}
              />
            ))}
          </div>
          <div className="room-album-stats">
            <strong><span aria-hidden="true">+{xp}% XP</span><span className="sr-only">{fill(t.cardsXpBonus, xp)}</span></strong>
            <span>{duplicates[locale]}: {extras}</span>
          </div>
          {next && <p>{fill(nextReward[locale], next.uniqueAt).replace("{points}", String(next.points))}</p>}
          <Link className="room-album-link" href={`/${locale}/profil#${SECTION_HASH.tasks}`}>{challenges[locale]} <span aria-hidden="true">→</span></Link>
          <details>
            <summary>{how[locale]}</summary>
            <p>{t.cardsHint}</p>
          </details>
        </div>
        {featured && (
          <div className="room-album-display" data-rarity={featured.rarity}>
            <div className="room-album-showpiece" aria-live="polite" aria-atomic="true">
              <span className="room-album-icon" aria-hidden="true" key={featured.id}>{featured.icon}</span>
              <strong><span className="sr-only">{onDisplay[locale]}: </span>{featured.names[locale]}</strong>
              <span>{t.rarity[featured.rarity]} · ×{featured.copies}</span>
            </div>
            {owned.length > 1 && <button type="button" onClick={() => setSpotlight(owned[(index + 1) % owned.length].id)}>{nextCard[locale]}</button>}
          </div>
        )}
      </div>
      <div className="room-album-filters" role="group" aria-label={t.cardsTab}>
        {(Object.keys(filters) as Filter[]).map((key) => (
          <button type="button" key={key} aria-pressed={key === current} disabled={!counts[key]} onClick={() => setFilter(key)}>
            {filters[key][locale]} <span>{counts[key]}</span>
          </button>
        ))}
        {owned.length > 1 && current !== "missing" && <p>{displayHint[locale]}</p>}
      </div>
      {(Object.keys(shelves) as Rarity[]).map((rarity) => {
        const set = album.filter((card) => card.rarity === rarity);
        const shown = set.filter((card) => current === "all" || (current === "owned" ? card.copies > 0 : !card.copies));
        if (!shown.length) return null;
        return (
          <section className="room-album-shelf" key={rarity} data-rarity={rarity}>
            <h3>{shelves[rarity][locale]} <span>{set.filter((card) => card.copies > 0).length} / {set.length}</span></h3>
            <ul>
              {shown.map((card) => (
                <li key={card.id} data-owned={card.copies > 0 || undefined}>
                  {card.copies > 0 ? (
                    <button type="button" className="room-album-tile"
                      aria-pressed={featured?.id === card.id} onClick={() => setSpotlight(card.id)}>
                      <span className="room-album-index">
                        #{String(card.number).padStart(2, "0")}
                        {card.copies > 1 && <span className="room-album-copies">×{card.copies}</span>}
                      </span>
                      <span className="room-album-icon" aria-hidden="true">{card.icon}</span>
                      <strong>{card.names[locale]}</strong>
                    </button>
                  ) : (
                    <>
                      <span className="room-album-index">#{String(card.number).padStart(2, "0")}</span>
                      <span className="room-album-icon" aria-hidden="true">?</span>
                      <strong>{filters.missing[locale]}</strong>
                    </>
                  )}
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </section>
  );
}
