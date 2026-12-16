"use client";

import Link from "next/link";
import { useId, useRef, useState, useSyncExternalStore } from "react";
import { tr8, type Locale } from "@/i18n/config";
import { materialGradeTopicHref, type MaterialLevel } from "@/lib/material-grade-context";
import "./material-topic-finder.css";

const searchText = tr8("Najdi téma v předmětu", "Find a topic in this subject", "Thema in diesem Fach finden", "Найди тему по этому предмету", "Знайди тему з цього предмета", "この科目のテーマを探す", "Busca un tema de esta asignatura", "Trouve un sujet dans cette matière");
const clearText = tr8("Vymazat hledání", "Clear search", "Suche leeren", "Очистить поиск", "Очистити пошук", "検索をクリア", "Borrar búsqueda", "Effacer la recherche");
const countText = tr8("Nalezená témata: {n}", "Matching topics: {n}", "Passende Themen: {n}", "Найдено тем: {n}", "Знайдено тем: {n}", "見つかったテーマ：{n}", "Temas encontrados: {n}", "Sujets trouvés : {n}");
const noneText = tr8("Žádné téma neodpovídá. Zkus jiné slovo nebo hledání vymaž.", "No topics match. Try a different word or clear your search.", "Keine passenden Themen. Versuche ein anderes Wort oder leere die Suche.", "Нет подходящих тем. Попробуй другое слово или очисти поиск.", "Немає відповідних тем. Спробуй інше слово або очисть пошук.", "一致するテーマはありません。別の言葉で探すか、検索をクリアしてください。", "No hay temas que coincidan. Prueba otra palabra o borra la búsqueda.", "Aucun sujet ne correspond. Essaie un autre mot ou efface la recherche.");

const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;
const normalize = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

type TopicItem = { slug: string; level: number; title: string; intro: string };
type TopicLevel = { level: number; title: string; hint: string };

export function MaterialTopicFinder({ locale, subject, topics, levels, contentsLabel, gradeReturn }: {
  locale: Locale;
  subject: string;
  topics: TopicItem[];
  levels: TopicLevel[];
  contentsLabel: string;
  gradeReturn?: { level: MaterialLevel; href: string; label: string };
}) {
  const enhanced = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const resultsId = useId();
  const words = normalize(query.trim()).split(/\s+/u).filter(Boolean);
  const matching = words.length
    ? topics.filter((topic) => {
        const title = normalize(topic.title);
        return words.every((word) => title.includes(word));
      })
    : topics;
  const groups = levels
    .map((level) => ({ ...level, items: matching.filter((topic) => topic.level === level.level) }))
    .filter((level) => level.items.length > 0);

  return (
    <>
      <form className="material-topic-search" hidden={!enhanced} role="search" aria-label={searchText[locale]} onSubmit={(event) => event.preventDefault()}>
        <label htmlFor={inputId}>{searchText[locale]}</label>
        <div className="material-topic-search-controls">
          <input
            ref={inputRef}
            id={inputId}
            type="search"
            maxLength={100}
            value={query}
            aria-controls={resultsId}
            autoComplete="off"
            onChange={(event) => setQuery(event.target.value)}
          />
          {query && (
            <button type="button" className="materials-back" onClick={() => {
              inputRef.current?.focus();
              setQuery("");
            }}>
              {clearText[locale]}
            </button>
          )}
        </div>
        <p className="material-topic-search-status" role="status" aria-atomic="true">
          {matching.length
            ? countText[locale].replace("{n}", new Intl.NumberFormat(locale).format(matching.length))
            : noneText[locale]}
        </p>
      </form>

      {(words.length ? groups.length > 1 : groups.length > 0) && (
        <nav aria-label={contentsLabel} className="materials-levels">
          {groups.map(({ level, title, hint }) => (
            <a key={level} href={`#uroven-${level}`}>
              <strong>{title}</strong>
              <span>{hint}</span>
            </a>
          ))}
        </nav>
      )}

      <div id={resultsId} className="flex flex-col gap-12">
        {groups.map(({ level, title, hint, items }) => (
          <section key={level}>
            <h2
              id={`uroven-${level}`}
              tabIndex={-1}
              className="mb-1 scroll-mt-28 rounded-sm text-2xl font-bold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              {title}
            </h2>
            <p className="mb-5 text-sm font-semibold uppercase tracking-wide text-[var(--brand-600)]">{hint}</p>
            {gradeReturn?.level === level && (
              <a href={gradeReturn.href} className="materials-back materials-band-back">
                <span aria-hidden="true">←</span> <span>{gradeReturn.label}</span>
              </a>
            )}
            <div className="materials-topic-grid">
              {items.map((topic) => (
                <Link
                  key={topic.slug}
                  prefetch={false}
                  href={materialGradeTopicHref(locale, subject, topic.slug, gradeReturn?.level)}
                  className="materials-topic-link"
                  data-motion-reveal=""
                >
                  <h3 className="text-lg font-semibold">{topic.title}</h3>
                  <p className="text-sm text-[var(--muted)]">{topic.intro}</p>
                  <span className="materials-arrow" aria-hidden="true">→</span>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
