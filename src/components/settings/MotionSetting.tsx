"use client";

import { useId } from "react";
import { useMotionSource } from "@/components/useMotionPreference";
import { getSettingsExtraText, motionDeviceHint } from "@/i18n/settings-extra";
import type { Locale } from "@/i18n/config";
import { SettingRow, Switch } from "./ui-kit";

export function MotionSetting({ locale }: { locale: Locale }) {
  const t = getSettingsExtraText(locale);
  const source = useMotionSource();
  const descriptionId = useId();
  const systemOff = source === "system";
  const on = source === "on";

  function toggleMotion(enable: boolean) {
    // A media change can arrive before React has rendered the new state.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (enable) document.documentElement.removeAttribute("data-motion");
    else document.documentElement.setAttribute("data-motion", "off");
    try {
      if (enable) localStorage.removeItem("motion");
      else localStorage.setItem("motion", "off");
    } catch {
      // The preference still applies on this page without storage.
    }
  }

  return (
    <SettingRow title={t.motion} control={
      <span className="settings-motion-control" data-system={systemOff || undefined}>
        <span className="settings-motion-state" aria-hidden="true">
          {source !== null && (on ? t.motionOn : t.motionOff)}
        </span>
        <Switch checked={on} label={t.motion} disabled={systemOff || source === null}
          describedBy={descriptionId} onChange={toggleMotion} />
      </span>
    }>
      <p className="settings-motion-description" id={descriptionId} aria-live="polite">
        {systemOff ? motionDeviceHint[locale] : t.motionHint}
      </p>
    </SettingRow>
  );
}
