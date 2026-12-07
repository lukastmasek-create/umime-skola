"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { getContactText } from "@/i18n/contact";
import { getCommunityText } from "@/i18n/community";
import { getDictionary } from "@/i18n/dictionaries";
import { notifyAccountChanged } from "@/lib/account-events";
import type { Locale } from "@/i18n/config";

type School = { id: string; name: string; city: string };

export function SchoolPicker({ locale }: { locale: Locale }) {
  const t = getCommunityText(locale).school;
  const [loading, setLoading] = useState(true);
  const [loggedIn, setLoggedIn] = useState(false);
  const [current, setCurrent] = useState<School | null>(null);
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [lookupQuery, setLookupQuery] = useState("");
  const [suggestions, setSuggestions] = useState<{ query: string; schools: School[] } | null>(null);
  const cityInput = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch("/api/skola");
        const data = await res.json();
        if (cancelled) return;
        setLoggedIn(!!data.loggedIn);
        setCurrent(data.school ?? null);
      } catch {
        // offline or database unavailable: the picker just stays empty
      }
      if (!cancelled) setLoading(false);
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const query = lookupQuery;
    if (query.length < 2) return;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch(`/api/skola?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        if (!cancelled) setSuggestions({ query, schools: data.schools ?? [] });
      } catch {
        if (!cancelled) setSuggestions(null);
      }
    }, 250);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [lookupQuery]);

  const shown = suggestions?.query === lookupQuery ? suggestions.schools : [];

  async function save() {
    setStatus("saving");
    try {
      const res = await fetch("/api/skola", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, city }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setCurrent(data.school);
      setName("");
      setCity("");
      setLookupQuery("");
      setStatus("saved");
      notifyAccountChanged();
    } catch {
      setStatus("error");
    }
  }

  async function leave() {
    setStatus("saving");
    try {
      const res = await fetch("/api/skola", { method: "DELETE" });
      if (!res.ok) throw new Error();
      setCurrent(null);
      setStatus("idle");
      notifyAccountChanged();
    } catch {
      setStatus("error");
    }
  }

  const input =
    "w-full rounded-lg border-2 border-[var(--border-soft)] px-3 py-2 text-sm outline-none focus:border-[var(--brand-500)]";

  return (
    <section className="card p-6">
      <h2 className="mb-1 text-lg font-bold" style={{ fontFamily: "var(--font-heading)" }}>
        {t.title}
      </h2>
      <p className="mb-4 text-sm text-[var(--muted)]">
        {t.hint}{" "}
        <Link href={`/${locale}/kontakt?tema=add-school`} className="font-semibold text-[var(--brand-600)] hover:underline">
          {getContactText(locale).missingSchool}
        </Link>
      </p>

      {loading ? null : !loggedIn ? (
        <p className="login-prompt-text">
          {t.loginRequired}{" "}
          <Link href={`/${locale}/prihlaseni`}>
            {getDictionary(locale).nav.login}
          </Link>
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[var(--surface-muted)] px-4 py-3 text-sm">
            <span>
              <span className="text-[var(--muted)]">{t.current}: </span>
              <span className="font-bold">
                {current ? `${current.name}${current.city ? `, ${current.city}` : ""}` : t.none}
              </span>
            </span>
            {current && (
              <button
                onClick={leave}
                className="text-xs font-semibold text-[var(--danger)] hover:underline"
              >
                {t.leave}
              </button>
            )}
          </div>

          <label className="flex flex-col gap-1 text-sm font-medium">
            {t.nameLabel}
            <input
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setLookupQuery(e.target.value.trim());
                setStatus("idle");
              }}
              maxLength={80}
              autoComplete="off"
              className={input}
            />
          </label>

          {shown.length > 0 && (
            <div className="flex flex-col gap-1.5">
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--faint)]">
                {t.suggestions}
              </p>
              <div className="flex flex-wrap gap-2">
                {shown.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={(event) => {
                      setName(s.name);
                      setCity(s.city);
                      setLookupQuery("");
                      setSuggestions(null);
                      if (event.detail === 0) cityInput.current?.focus();
                    }}
                    className="rounded-lg border-2 border-[var(--border-soft)] px-3 py-1.5 text-left text-xs font-semibold hover:border-[var(--edge)]"
                  >
                    {s.name}
                    {s.city ? `, ${s.city}` : ""}
                  </button>
                ))}
              </div>
            </div>
          )}

          <label className="flex flex-col gap-1 text-sm font-medium">
            {t.cityLabel}
            <input
              ref={cityInput}
              value={city}
              onChange={(e) => {
                setCity(e.target.value);
                setStatus("idle");
              }}
              maxLength={60}
              autoComplete="off"
              className={input}
            />
          </label>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={save}
              disabled={name.trim().length < 3 || status === "saving"}
              className="btn-bouncy bg-[var(--brand-fill)] px-5 py-2 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              {status === "saving" ? t.saving : t.save}
            </button>
            <span
              role="status"
              aria-atomic="true"
              className={`text-sm ${status === "error" ? "text-[var(--danger)]" : "font-semibold text-[var(--success-text)]"}`}
            >
              {status === "saved" ? t.saved : status === "error" ? t.error : ""}
            </span>
          </div>
        </div>
      )}
    </section>
  );
}
