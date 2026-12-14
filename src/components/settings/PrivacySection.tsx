"use client";

import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { getSettingsLookText } from "@/i18n/settings-look";
import { SettingRow } from "./ui-kit";

const LOCAL_KEYS = ["theme", "font", "fontSize", "accent", "motion", "contrast", "links", "spacing"];

// Soukromí: odkazy na zásady a smazání místních nastavení (ukládají se jen v prohlížeči).
export function PrivacySection({ locale }: { locale: Locale }) {
  const t = getSettingsLookText(locale);

  function reset() {
    try {
      LOCAL_KEYS.forEach((k) => localStorage.removeItem(k));
    } catch {
      // ignorovat
    }
    window.location.reload();
  }

  return (
    <div className="flex flex-col gap-4">
      <SettingRow title={t.privacy} hint={t.privacyHint}>
        <div className="flex flex-wrap gap-2">
          <Link href={`/${locale}/ochrana-soukromi`} className="settings-link">{t.privacyPolicy}</Link>
          <Link href={`/${locale}/podminky`} className="settings-link">{t.terms}</Link>
        </div>
      </SettingRow>
      <SettingRow title={t.resetTitle} hint={t.resetHint}>
        <button type="button" onClick={reset} className="settings-caution">
          {t.resetBtn}
        </button>
      </SettingRow>
    </div>
  );
}
