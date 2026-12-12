"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { tr8, type Locale } from "@/i18n/config";

const SHOW_PASSWORD = tr8("Zobrazit heslo", "Show password", "Passwort anzeigen", "Показать пароль", "Показати пароль", "パスワードを表示", "Mostrar contraseña", "Afficher le mot de passe");
const HIDE_PASSWORD = tr8("Skrýt heslo", "Hide password", "Passwort verbergen", "Скрыть пароль", "Приховати пароль", "パスワードを非表示", "Ocultar contraseña", "Masquer le mot de passe");

const PASSWORD_MINIMUM = tr8(
  "Nejméně {count} znaků",
  "At least {count} characters",
  "Mindestens {count} Zeichen",
  "Не менее {count} символов",
  "Щонайменше {count} символів",
  "{count}文字以上",
  "Al menos {count} caracteres",
  "Au moins {count} caractères",
);

type AuthPasswordFieldProps = {
  id: string;
  label: string;
  locale: Locale;
  value: string;
  onChange: (value: string) => void;
  autoComplete: "current-password" | "new-password";
  minLength?: number;
};

export function AuthPasswordField({ id, label, locale, value, onChange, autoComplete, minLength }: AuthPasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  const VisibilityIcon = visible ? EyeOff : Eye;
  const minimumHintId = minLength ? `${id}-minimum` : undefined;

  return (
    <div className="auth-field">
      <label htmlFor={id}>{label}</label>
      {minimumHintId && (
        <p id={minimumHintId} className="text-sm text-[var(--muted)]">
          {PASSWORD_MINIMUM[locale].replace("{count}", String(minLength))}
        </p>
      )}
      <div className="auth-password">
        <input
          id={id}
          name="password"
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          autoCapitalize="none"
          spellCheck={false}
          required
          minLength={minLength}
          aria-describedby={minimumHintId}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="auth-input"
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={(visible ? HIDE_PASSWORD : SHOW_PASSWORD)[locale]}
          aria-controls={id}
          className="auth-password-toggle"
        >
          <VisibilityIcon size={20} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
