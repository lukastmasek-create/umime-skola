"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { tr8, type Locale } from "@/i18n/config";

const SHOW_PASSWORD = tr8("Zobrazit heslo", "Show password", "Passwort anzeigen", "Показать пароль", "Показати пароль", "パスワードを表示", "Mostrar contraseña", "Afficher le mot de passe");
const HIDE_PASSWORD = tr8("Skrýt heslo", "Hide password", "Passwort verbergen", "Скрыть пароль", "Приховати пароль", "パスワードを非表示", "Ocultar contraseña", "Masquer le mot de passe");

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

  return (
    <div className="auth-field">
      <label htmlFor={id}>{label}</label>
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
