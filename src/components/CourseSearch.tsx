"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

const DEBOUNCE_MS = 250;
const LIST_HASH = "vyber-kurzu";

// Hledání se spouští samo při psaní: po krátké pauze se dotaz zapíše do URL (?q=)
// a server vrátí přefiltrovaný seznam. Ostatní filtry v URL (předmět, třída) zůstávají.
export function CourseSearch({
  initialQuery, label, primarySchool = false, subjectSlug, grade,
}: {
  initialQuery: string;
  label: string;
  primarySchool?: boolean;
  subjectSlug?: string;
  grade?: number;
}) {
  const router = useRouter();
  const [value, setValue] = useState(initialQuery);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastApplied = useRef(initialQuery);

  const apply = (next: string) => {
    const url = new URL(window.location.href);
    const trimmed = next.trim();
    if (trimmed) url.searchParams.set("q", trimmed);
    else url.searchParams.delete("q");
    url.hash = LIST_HASH;
    if (trimmed === lastApplied.current) return;
    lastApplied.current = trimmed;
    router.replace(`${url.pathname}${url.search}${url.hash}`, { scroll: false });
  };

  // Server navigation can change q without remounting this field.
  useEffect(() => {
    if (initialQuery === lastApplied.current) return;
    if (timer.current) clearTimeout(timer.current);
    lastApplied.current = initialQuery;
    setValue(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    const restoreFromHistory = () => {
      if (timer.current) clearTimeout(timer.current);
      const queries = new URLSearchParams(window.location.search).getAll("q");
      const query = queries.length === 1 ? queries[0].trim().slice(0, 100) : "";
      lastApplied.current = query;
      setValue(query);
    };
    window.addEventListener("popstate", restoreFromHistory);
    return () => {
      window.removeEventListener("popstate", restoreFromHistory);
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const onChange = (next: string) => {
    setValue(next);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => apply(next), DEBOUNCE_MS);
  };

  // Enter (a formulář bez JS) použije hledání hned, bez čekání na pauzu.
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (timer.current) clearTimeout(timer.current);
    apply(value);
  };

  const input = (
    <input
      type="search"
      name="q"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label={label}
      placeholder={label}
      maxLength={100}
      autoComplete="off"
      className="w-full rounded-lg border-2 border-[var(--edge)] bg-[var(--surface)] px-3 py-2 text-sm"
    />
  );

  return (
    <form role="search" action={`#${LIST_HASH}`} method="get" onSubmit={onSubmit} className={primarySchool ? "catalog-search mb-6" : "mb-6"}>
      {subjectSlug && <input type="hidden" name="predmet" value={subjectSlug} />}
      {grade !== undefined && <input type="hidden" name="trida" value={grade} />}
      {primarySchool ? (
        <label className="catalog-search-label">
          <span>{label}</span>
          <span className="catalog-search-field">{input}</span>
        </label>
      ) : input}
    </form>
  );
}
