"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import type { Dictionary } from "@/i18n/dictionaries";
import { locales, localeNames, localeFlags, type Locale } from "@/i18n/config";
import { setLocaleCookie } from "@/lib/locale-cookie";
import { SchoolPicker } from "@/components/SchoolPicker";
import { getSettingsExtraText } from "@/i18n/settings-extra";
import { MotionSetting } from "@/components/settings/MotionSetting";
import { AccountSection } from "@/components/settings/AccountSection";
import { AccessibilitySection } from "@/components/settings/AccessibilitySection";
import { ShortcutsSection } from "@/components/settings/ShortcutsSection";
import { NotificationsSection } from "@/components/settings/NotificationsSection";
import { PlanSection } from "@/components/settings/PlanSection";
import { PrivacySection } from "@/components/settings/PrivacySection";
import { ParentalSection } from "@/components/settings/ParentalSection";
import { PreviewCard, SegmentedPills, SettingRow, ThemeMini } from "@/components/settings/ui-kit";
import { getSettingsLookText } from "@/i18n/settings-look";
import "./account-surfaces.css";

type Theme = "light" | "dark" | "system";
type FontStyle = "playful" | "classic";
type FontSize = "small" | "medium" | "large";
type Section = "graphics" | "a11y" | "shortcuts" | "notify" | "plan" | "privacy" | "school" | "account" | "parental";
const SECTIONS: Section[] = ["graphics", "a11y", "shortcuts", "notify", "plan", "privacy", "school", "account", "parental"];

function OptionButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`settings-choice btn-bouncy px-4 py-2 text-sm font-medium ${
        active
          ? "bg-[var(--brand-fill)] text-white"
          : "bg-[var(--surface-muted)] text-[var(--muted)] hover:bg-[var(--brand-50)]"
      }`}
    >
      {children}
    </button>
  );
}

export function SettingsForm({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const router = useRouter();
  const pathname = usePathname();

  const [theme, setTheme] = useState<Theme>("system");
  const [font, setFont] = useState<FontStyle>("playful");
  const [fontSize, setFontSize] = useState<FontSize>("medium");
  const [saved, setSaved] = useState(false);
  const savedTimer = useRef<number | null>(null);
  const [section, setSection] = useState<Section>("graphics");
  const look = getSettingsLookText(locale);
  const sectionLabels = { ...getSettingsExtraText(locale).sections, a11y: look.a11y, shortcuts: look.shortcuts, notify: look.notify, plan: look.plan, privacy: look.privacy };

  useEffect(() => {
    // Hydrating from localStorage after mount — server has no access to it,
    // so this can only happen once the client takes over.
    /* eslint-disable react-hooks/set-state-in-effect */
    try {
      const storedTheme = localStorage.getItem("theme");
      if (storedTheme === "light" || storedTheme === "dark") setTheme(storedTheme);
      const storedFont = localStorage.getItem("font");
      if (storedFont === "classic") setFont("classic");
      const storedSize = localStorage.getItem("fontSize");
      if (storedSize === "small" || storedSize === "large") setFontSize(storedSize);
    } catch {
      // localStorage may be unavailable (private mode) — defaults stay.
    }
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  useEffect(() => () => {
    if (savedTimer.current !== null) window.clearTimeout(savedTimer.current);
  }, []);

  function flashSaved() {
    if (savedTimer.current !== null) window.clearTimeout(savedTimer.current);
    setSaved(true);
    savedTimer.current = window.setTimeout(() => {
      savedTimer.current = null;
      setSaved(false);
    }, 1500);
  }

  function applyTheme(next: Theme) {
    setTheme(next);
    try {
      if (next === "system") {
        localStorage.removeItem("theme");
        document.documentElement.removeAttribute("data-theme");
      } else {
        localStorage.setItem("theme", next);
        document.documentElement.setAttribute("data-theme", next);
      }
    } catch {
      // ignore
    }
    flashSaved();
  }

  function applyFont(next: FontStyle) {
    setFont(next);
    try {
      if (next === "playful") {
        localStorage.removeItem("font");
        document.documentElement.removeAttribute("data-font");
      } else {
        localStorage.setItem("font", next);
        document.documentElement.setAttribute("data-font", next);
      }
    } catch {
      // ignore
    }
    flashSaved();
  }

  function applyFontSize(next: FontSize) {
    setFontSize(next);
    try {
      if (next === "medium") {
        localStorage.removeItem("fontSize");
        document.documentElement.removeAttribute("data-font-size");
      } else {
        localStorage.setItem("fontSize", next);
        document.documentElement.setAttribute("data-font-size", next);
      }
    } catch {
      // ignore
    }
    flashSaved();
  }

  function switchLanguage(next: Locale) {
    setLocaleCookie(next);
    const rest = pathname?.replace(/^\/(cs|en|de|ru|uk|ja|es|fr)/, "") || "";
    router.push(`/${next}${rest}`);
  }

  return (
    <div className="settings-grid">
      <p className="sr-only" role="status">{saved ? dict.settings.saved : ""}</p>
      <nav className="settings-nav" aria-label={dict.settings.title}>
        {SECTIONS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setSection(s)}
            aria-current={section === s ? "page" : undefined}
            className="settings-nav-button"
          >
            {sectionLabels[s]}
          </button>
        ))}
      </nav>

      <div key={section} className="settings-content flex min-w-0 flex-col gap-4">
      {section === "graphics" && (
        <div className="flex flex-col gap-4">
          <SettingRow title={look.themes} hint={look.themesHint}>
            <div role="radiogroup" aria-label={look.themes} className="settings-theme-grid">
              <PreviewCard active={theme === "light"} name="settings-theme" value="light" onChange={() => applyTheme("light")} label={dict.settings.themeLight}>
                <ThemeMini mode="light" />
              </PreviewCard>
              <PreviewCard active={theme === "dark"} name="settings-theme" value="dark" onChange={() => applyTheme("dark")} label={dict.settings.themeDark}>
                <ThemeMini mode="dark" />
              </PreviewCard>
              <PreviewCard active={theme === "system"} name="settings-theme" value="system" onChange={() => applyTheme("system")} label={dict.settings.themeSystem}>
                <ThemeMini mode="split" />
              </PreviewCard>
            </div>
          </SettingRow>

          <MotionSetting locale={locale} />

          <SettingRow title={dict.settings.fontStyle} hint={look.fontStyleHint}>
            <SegmentedPills
              name="settings-font-style"
              label={dict.settings.fontStyle}
              value={font}
              onChange={applyFont}
              options={[
                { id: "playful", label: dict.settings.fontPlayful },
                { id: "classic", label: dict.settings.fontClassic },
              ]}
            />
          </SettingRow>

          <SettingRow title={dict.settings.fontSize} hint={look.fontSizeHint}>
            <SegmentedPills
              name="settings-font-size"
              label={dict.settings.fontSize}
              value={fontSize}
              onChange={applyFontSize}
              options={[
                { id: "small", label: dict.settings.fontSizeSmall },
                { id: "medium", label: dict.settings.fontSizeMedium },
                { id: "large", label: dict.settings.fontSizeLarge },
              ]}
            />
          </SettingRow>
        </div>
      )}

      {section === "a11y" && <AccessibilitySection locale={locale} onChange={flashSaved} />}

      {section === "shortcuts" && <ShortcutsSection locale={locale} />}

      {section === "notify" && <NotificationsSection locale={locale} onSaved={flashSaved} />}

      {section === "plan" && <PlanSection locale={locale} />}

      {section === "privacy" && <PrivacySection locale={locale} />}

      {section === "school" && <SchoolPicker locale={locale} />}

      {section === "account" && (
        <>
          <AccountSection locale={locale} />

          <section className="card p-5 sm:p-6">
            <h2 className="mb-4 text-lg font-bold" style={{ fontFamily: "var(--font-heading)" }}>
              {dict.settings.language}
            </h2>
            <div className="flex flex-wrap gap-2">
              {locales.map((l) => (
                <OptionButton key={l} active={l === locale} onClick={() => switchLanguage(l)}>
                  {localeFlags[l]} {localeNames[l]}
                </OptionButton>
              ))}
            </div>
          </section>
        </>
      )}

      {section === "parental" && <ParentalSection locale={locale} />}

      <p
        aria-hidden="true"
        className={`text-sm font-medium text-[var(--brand-600)] transition-opacity ${
          saved ? "opacity-100" : "opacity-0"
        }`}
      >
        {dict.settings.saved}
      </p>
      </div>
    </div>
  );
}
