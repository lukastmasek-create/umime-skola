import "./teams.css";
import Link from "next/link";
import type { ReactNode } from "react";
import type { Locale } from "@/i18n/config";
import { getTeamsEdx } from "@/i18n/teams-edx";
import { HeroSky } from "@/components/HeroSky";

/** Sdílený rám týmů, třídy i zadání. */
export function EdxShell({ locale, title, subtitle, children }: { locale: Locale; title: string; subtitle?: string; children: ReactNode }) {
  const t = getTeamsEdx(locale);
  const links = [["kurzy", t.navCourses], ["tymy", t.navTeams], ["zebricky", t.navRating], ["ucitele", t.navTeachers]] as const;
  return (
    // Pozadí stejné jako hero na úvodní stránce (mlhovina, hvězdy, kometa, loď); panel je nad lodí, ať přes obsah neletí.
    <div className="edx-sky zone zone-space px-3 py-6 sm:px-8 sm:py-12">
      <HeroSky />
      <div className="edx edx-workspace relative z-30 mx-auto max-w-6xl">
        <header className="flex flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-8">
          <div className="min-w-0 grow basis-60">
            <h1 className="text-2xl font-extrabold text-[var(--brand-500)]" style={{ fontFamily: "var(--font-heading)" }}>{title}</h1>
            {subtitle && <p className="mt-2 max-w-2xl text-sm text-[var(--muted)]">{subtitle}</p>}
          </div>
          <nav className="flex min-w-0 max-w-full flex-wrap gap-2" aria-label={title}>
            {links.map(([path, label]) => (
              <Link key={path} href={`/${locale}/${path}`} aria-current={path === "tymy" ? "page" : undefined} className={`flex min-h-11 max-w-full grow items-center justify-center rounded-xl px-3 py-2 text-center text-sm font-bold wrap-anywhere ${path === "tymy" ? "bg-[var(--brand-fill)] text-white" : "text-[var(--muted)] hover:text-[var(--foreground)]"}`}>{label}</Link>
            ))}
          </nav>
        </header>
        <div className="edx-main wrap-anywhere">{children}</div>
      </div>
    </div>
  );
}
