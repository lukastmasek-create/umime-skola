"use client";
import { parseAuthRole, readNext, type AuthEntryQuery, type AuthRole } from "@/lib/auth-next";

import { useRef, useState, use } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { notifyAccountChanged } from "@/lib/account-events";
import { getDictionary } from "@/i18n/dictionaries";
import { isLocale, tr8, type Locale } from "@/i18n/config";
import { notFound } from "next/navigation";
import { AuthRolePicker } from "@/components/AuthRolePicker";
import { AuthShell } from "@/components/AuthShell";
import { AuthPasswordField } from "@/components/AuthPasswordField";
import { HarborSwitch } from "@/components/AuthHarbor";

// Doplňkové texty formuláře.
type LoginCopy = {
  badEmail: string;
  done: string;
  who: string;
  roles: readonly [string, string, string];
};
const FORM_TEXT: Record<Locale, LoginCopy> = {
  cs: { badEmail: "Zadej platný e-mail", done: "Přihlášeno", who: "Kdo se přihlašuje", roles: ["Žák", "Učitel", "Rodič"] },
  en: { badEmail: "Enter a valid e-mail", done: "Logged in", who: "Who is logging in", roles: ["Student", "Teacher", "Parent"] },
  de: { badEmail: "Gib eine gültige E-Mail ein", done: "Angemeldet", who: "Wer meldet sich an", roles: ["Schüler", "Lehrer", "Eltern"] },
  ru: { badEmail: "Введи действительный e-mail", done: "Вход выполнен", who: "Кто входит", roles: ["Ученик", "Учитель", "Родитель"] },
  uk: { badEmail: "Введи дійсну адресу електронної пошти", done: "Вхід виконано", who: "Хто входить", roles: ["Учень", "Учитель", "Батьки"] },
  ja: { badEmail: "有効なメールアドレスを入力してください", done: "ログインしました", who: "ログインする方", roles: ["生徒", "先生", "保護者"] },
  es: { badEmail: "Introduce un correo electrónico válido", done: "Sesión iniciada", who: "Quién inicia sesión", roles: ["Estudiante", "Profesor", "Padre o madre"] },
  fr: { badEmail: "Saisis une adresse e-mail valide", done: "Connexion réussie", who: "Qui se connecte", roles: ["Élève", "Enseignant", "Parent"] },
};
const SIGN_IN_UNCONFIRMED = tr8(
  "Přihlášení se nepodařilo potvrdit. Zkontroluj připojení a zkus to znovu.",
  "We couldn’t confirm sign-in. Check your connection and try again.",
  "Die Anmeldung konnte nicht bestätigt werden. Prüfe deine Verbindung und versuche es erneut.",
  "Не удалось подтвердить вход. Проверь подключение и попробуй снова.",
  "Не вдалося підтвердити вхід. Перевір з’єднання та спробуй ще раз.",
  "ログインを確認できませんでした。接続を確認して、もう一度お試しください。",
  "No se pudo confirmar el inicio de sesión. Comprueba tu conexión e inténtalo de nuevo.",
  "Impossible de confirmer la connexion. Vérifie ta connexion Internet et réessaie.",
);
// Kam se po přihlášení jde, když nepřišel odkaz s cílem: podle zvolené role.
const ROLE_HOME = { student: "kurzy", teacher: "tymy", parent: "nastaveni" } as const;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function PrihlaseniPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<AuthEntryQuery>;
}) {
  const { locale } = use(params);
  const entry = use(searchParams);
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale as Locale);

  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const submitLocked = useRef(false);
  const [emailTouched, setEmailTouched] = useState(false);
  const [done, setDone] = useState(false);
  const [pickedRole, setPickedRole] = useState<AuthRole | null>(null);
  const entryRole = pickedRole ?? parseAuthRole(entry.role);
  const role = entryRole ?? "student";
  const switchEntry = { role: entryRole, next: entry.next };
  const f = FORM_TEXT[locale as Locale];
  const unconfirmedMessage = SIGN_IN_UNCONFIRMED[locale];
  const emailBad = emailTouched && email.length > 0 && !EMAIL_RE.test(email);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    // Keep the submit button focusable without allowing a second request.
    if (submitLocked.current) return;
    submitLocked.current = true;
    setError(null);
    setLoading(true);

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    }).catch(() => null);

    setLoading(false);

    if (result?.error) {
      submitLocked.current = false;
      setError(dict.auth.login.error);
      return;
    }
    if (!result?.ok) {
      submitLocked.current = false;
      setError(unconfirmedMessage);
      return;
    }
    setDone(true);

    notifyAccountChanged();
    router.push(readNext(locale) ?? `/${locale}/${ROLE_HOME[role]}`);
    router.refresh();
  }

  return (
    <AuthShell scene="login" entry={switchEntry}>
      <h1 className="mb-1 text-2xl font-bold">
        {dict.auth.login.title}
      </h1>
      <p className="mb-4 text-sm text-[var(--muted)]">{dict.auth.login.subtitle}</p>
      <AuthRolePicker label={f.who} labels={f.roles} role={role} onPick={setPickedRole} />
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="auth-field">
          <label htmlFor="login-email">{dict.auth.login.email}</label>
          <input
            id="login-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            aria-invalid={emailBad}
            aria-describedby={emailBad ? "login-email-msg" : undefined}
            onChange={(e) => setEmail(e.target.value)}
            onBlur={() => setEmailTouched(true)}
            className="auth-input"
          />
          {emailBad && <p id="login-email-msg" className="text-sm font-semibold text-[var(--danger)]">{f.badEmail}</p>}
        </div>
        <div>
          <AuthPasswordField
            id="login-password"
            label={dict.auth.login.password}
            locale={locale}
            autoComplete="current-password"
            value={password}
            onChange={setPassword}
          />
          <div role="alert" aria-atomic="true">
            {error && <p className="mt-4 text-sm text-[var(--danger)]">{error}</p>}
          </div>
        </div>
        <button
          type="submit"
          aria-disabled={loading || done}
          onClick={(event) => {
            if (submitLocked.current) event.preventDefault();
          }}
          className="home-hero-action home-hero-action--gold aria-disabled:cursor-default aria-disabled:opacity-70"
          data-done={done || undefined}
        >
          <span>{done ? `✓ ${f.done}` : loading ? dict.auth.login.submitting : dict.auth.login.submit}</span>
        </button>
      </form>
      <HarborSwitch locale={locale as Locale} to="register" entry={switchEntry} />
    </AuthShell>
  );
}
