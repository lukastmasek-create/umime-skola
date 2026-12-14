"use client";

import { useEffect, useState } from "react";
import { tr8, type Locale } from "@/i18n/config";
import { getSettingsLookText } from "@/i18n/settings-look";
import { post } from "./ui";
import { SettingRow, Switch } from "./ui-kit";

const SAVING = tr8(
  "Ukládám připomínky…",
  "Saving reminders…",
  "Erinnerungen werden gespeichert…",
  "Сохраняем напоминания…",
  "Зберігаємо нагадування…",
  "お知らせの設定を保存しています…",
  "Guardando recordatorios…",
  "Enregistrement des rappels…",
);

const SAVE_ERROR = tr8(
  "Změnu připomínek se nepodařilo uložit. Zkus to znovu.",
  "Couldn’t save the reminder change. Try again.",
  "Die Änderung konnte nicht gespeichert werden. Versuche es erneut.",
  "Не удалось сохранить изменение. Попробуй ещё раз.",
  "Не вдалося зберегти зміну. Спробуй ще раз.",
  "お知らせの変更を保存できませんでした。もう一度お試しください。",
  "No se pudo guardar el cambio. Inténtalo de nuevo.",
  "Impossible d’enregistrer la modification. Réessaie.",
);

// Oznámení: e-mailové připomínky termínů zadání (žák den předem, učitel souhrn po termínu).
export function NotificationsSection({ locale, onSaved }: { locale: Locale; onSaved: () => void }) {
  const t = getSettingsLookText(locale);
  const [state, setState] = useState<{ loggedIn: boolean; deadline: boolean; hasEmail: boolean } | null>(null);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "error">("idle");

  useEffect(() => {
    void fetch("/api/ucet/oznameni")
      .then((r) => r.json())
      .then((d) => setState({ loggedIn: !!d.loggedIn, deadline: !!d.deadline, hasEmail: !!d.hasEmail }))
      .catch(() => setState({ loggedIn: false, deadline: false, hasEmail: false }));
  }, []);

  async function toggle(deadline: boolean) {
    if (!state) return;
    setSaveState("saving");
    const r = await post("/api/ucet/oznameni", { deadline });
    setSaveState(r.ok ? "idle" : "error");
    if (r.ok) {
      setState({ ...state, deadline });
      onSaved();
    }
  }

  return (
    <SettingRow
      title={state?.loggedIn ? t.notifyDeadline : t.notify}
      hint={t.notifyHint}
      control={state?.loggedIn && (
        <Switch checked={state.deadline} onChange={(v) => void toggle(v)} label={t.notifyDeadline} disabled={saveState === "saving"} />
      )}
    >
      {state && !state.loggedIn && <p className="login-prompt-text">{t.notifyLogin}</p>}
      {state?.loggedIn && (
        <>
          <p className="text-sm">{t.notifyDeadlineHint}</p>
          <p role="status" className={`text-sm font-medium ${saveState === "error" ? "mt-2 text-[var(--danger)]" : saveState === "saving" ? "mt-2 text-[var(--faint)]" : ""}`}>
            {saveState === "saving" ? SAVING[locale] : saveState === "error" ? SAVE_ERROR[locale] : null}
          </p>
          {!state.hasEmail && <p className="mt-2 text-sm font-medium text-[var(--danger)]">{t.notifyNoEmail}</p>}
        </>
      )}
    </SettingRow>
  );
}
