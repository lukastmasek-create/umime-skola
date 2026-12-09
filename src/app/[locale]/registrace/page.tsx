"use client";

import { useState, useRef, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getDictionary } from "@/i18n/dictionaries";
import { isLocale, tr8, type Locale } from "@/i18n/config";
import { notFound } from "next/navigation";
import { AuthRolePicker } from "@/components/AuthRolePicker";
import { AuthShell } from "@/components/AuthShell";
import { AuthPasswordField } from "@/components/AuthPasswordField";
import { HarborSwitch } from "@/components/AuthHarbor";
import { signIn } from "next-auth/react";
import { notifyAccountChanged } from "@/lib/account-events";
import { authEntryHref, parseAuthRole, readNext, type AuthEntryQuery, type AuthRole } from "@/lib/auth-next";
import { TurnstileWidget, type TurnstileHandle } from "@/components/TurnstileWidget";

// Volba role (stejná jako u přihlášení), souhlas s podmínkami a upozornění pro děti do 15 let.
type RegistrationCopy = {
  who: string;
  roles: readonly [string, string, string];
  sub: Record<"student" | "teacher" | "parent", string>;
  consentPre: string;
  terms: string;
  and: string;
  privacy: string;
  consentEnd?: string;
  under15: string;
};
const EXTRA_TEXT: Record<Locale, RegistrationCopy> = {
  cs: {
    who: "Kdo se registruje",
    roles: ["Žák", "Učitel", "Rodič"],
    sub: {
      student: "Účet zdarma: sbírej body, plň úkoly a sleduj, jak se zlepšuješ.",
      teacher: "Zdarma a bez reklam: po registraci založíš třídu a zadáš první úkol.",
      parent: "Zdarma: po registraci propojíš účet s dítětem a uvidíš jeho pokrok.",
    },
    consentPre: "Registrací souhlasíš s",
    terms: "podmínkami používání",
    and: "a bereš na vědomí",
    privacy: "zásady ochrany soukromí",
    under15: "Je ti méně než 15 let? Požádej rodiče, ať si podmínky přečte s tebou a souhlasí s registrací.",
  },
  en: {
    who: "Who is signing up",
    roles: ["Student", "Teacher", "Parent"],
    sub: {
      student: "Free account: collect points, complete tasks and see how you improve.",
      teacher: "Free and ad-free: after signing up you create a class and set the first task.",
      parent: "Free: after signing up you link your child's account and see their progress.",
    },
    consentPre: "By signing up you agree to the",
    terms: "terms of use",
    and: "and acknowledge the",
    privacy: "privacy policy",
    under15: "Under 15? Ask a parent to read the terms with you and agree to the sign-up.",
  },
  de: {
    who: "Wer registriert sich",
    roles: ["Schüler", "Lehrer", "Eltern"],
    sub: {
      student: "Kostenloses Konto: sammle Punkte, löse Aufgaben und sieh, wie du besser wirst.",
      teacher: "Kostenlos und werbefrei: Nach der Registrierung legst du eine Klasse an.",
      parent: "Kostenlos: Nach der Registrierung verknüpfst du das Konto deines Kindes.",
    },
    consentPre: "Mit der Registrierung stimmst du den",
    terms: "Nutzungsbedingungen",
    and: "zu und nimmst die",
    privacy: "Datenschutzerklärung zur Kenntnis",
    under15: "Unter 15? Bitte deine Eltern, die Bedingungen mit dir zu lesen und zuzustimmen.",
  },
  ru: {
    who: "Кто регистрируется",
    roles: ["Ученик", "Учитель", "Родитель"],
    sub: {
      student: "Бесплатный аккаунт: собирай баллы, выполняй задания и следи за успехами.",
      teacher: "Бесплатно и без рекламы: после регистрации создашь класс и первое задание.",
      parent: "Бесплатно: после регистрации свяжешь аккаунт с ребёнком и увидишь его прогресс.",
    },
    consentPre: "Регистрируясь, ты соглашаешься с",
    terms: "условиями использования",
    and: "и принимаешь к сведению",
    privacy: "политику конфиденциальности",
    under15: "Тебе меньше 15 лет? Попроси родителей прочитать условия вместе с тобой и дать согласие.",
  },
  uk: {
    who: "Хто реєструється",
    roles: ["Учень", "Учитель", "Батьки"],
    sub: {
      student: "Безкоштовний обліковий запис: збирай бали, виконуй завдання й стеж за своїм прогресом.",
      teacher: "Безкоштовно й без реклами: після реєстрації можна створити клас і дати перше завдання.",
      parent: "Безкоштовно: після реєстрації можна прив’язати обліковий запис дитини й стежити за її прогресом.",
    },
    consentPre: "Реєструючись, ти погоджуєшся з",
    terms: "умовами користування",
    and: "і береш до відома",
    privacy: "політику конфіденційності",
    under15: "Тобі ще немає 15 років? Попроси когось із батьків прочитати умови разом з тобою та дати згоду на реєстрацію.",
  },
  ja: {
    who: "登録する方",
    roles: ["生徒", "先生", "保護者"],
    sub: {
      student: "無料アカウントでポイントを集めたり、課題に取り組んだり、自分の学習の進み具合を確認したりできます。",
      teacher: "無料で広告はありません。登録後はクラスを作成し、最初の課題を出せます。",
      parent: "無料で登録できます。登録後はお子さまのアカウントを連携し、学習の進み具合を確認できます。",
    },
    consentPre: "登録すると、",
    terms: "利用規約",
    and: "に同意し、",
    privacy: "プライバシーポリシー",
    consentEnd: "を確認したことになります。",
    under15: "15歳未満の場合は、保護者と一緒に利用規約を読み、登録の同意を得てください。",
  },
  es: {
    who: "Quién se registra",
    roles: ["Estudiante", "Profesor", "Padre o madre"],
    sub: {
      student: "Cuenta gratuita: gana puntos, completa tareas y comprueba cómo mejoras.",
      teacher: "Gratis y sin anuncios: al registrarte podrás crear una clase y asignar la primera tarea.",
      parent: "Gratis: al registrarte podrás vincular la cuenta de tu hijo o hija y ver su progreso.",
    },
    consentPre: "Al registrarte, aceptas las",
    terms: "condiciones de uso",
    and: "y tomas conocimiento de la",
    privacy: "política de privacidad",
    under15: "¿Tienes menos de 15 años? Pide a tu padre o a tu madre que lea las condiciones contigo y autorice tu registro.",
  },
  fr: {
    who: "Qui crée un compte",
    roles: ["Élève", "Enseignant", "Parent"],
    sub: {
      student: "Compte gratuit : gagne des points, fais des exercices et suis tes progrès.",
      teacher: "Gratuit et sans publicité : après l’inscription, tu peux créer une classe et donner ton premier devoir.",
      parent: "Gratuit : après l’inscription, tu peux associer le compte de ton enfant et suivre ses progrès.",
    },
    consentPre: "En t’inscrivant, tu acceptes les",
    terms: "conditions d’utilisation",
    and: "et prends connaissance de la",
    privacy: "politique de confidentialité",
    under15: "Tu as moins de 15 ans ? Demande à un parent de lire les conditions avec toi et d’autoriser ton inscription.",
  },
};
const REGISTRATION_UNCONFIRMED = tr8(
  "Registraci se nepodařilo potvrdit. Zkontroluj připojení a zkus to znovu.",
  "We couldn’t confirm your registration. Check your connection and try again.",
  "Deine Registrierung konnte nicht bestätigt werden. Prüfe deine Verbindung und versuche es erneut.",
  "Не удалось подтвердить регистрацию. Проверь подключение и попробуй ещё раз.",
  "Не вдалося підтвердити реєстрацію. Перевір з’єднання та спробуй ще раз.",
  "登録を確認できませんでした。通信環境を確認して、もう一度お試しください。",
  "No pudimos confirmar tu registro. Comprueba tu conexión e inténtalo de nuevo.",
  "Impossible de confirmer ton inscription. Vérifie ta connexion et réessaie.",
);

// Kam se po registraci jde, když nepřišel odkaz s cílem (stejně jako po přihlášení).
const ROLE_HOME: Record<AuthRole, string> = { student: "kurzy", teacher: "tymy", parent: "nastaveni" };

export default function RegistracePage({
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
  const x = EXTRA_TEXT[locale as Locale];
  const unconfirmedMessage = REGISTRATION_UNCONFIRMED[locale];
  const consentSpace = locale === "ja" ? "" : " ";

  const router = useRouter();
  const [pickedRole, setPickedRole] = useState<AuthRole | null>(null);
  const entryRole = pickedRole ?? parseAuthRole(entry.role);
  const role = entryRole ?? "student";
  const switchEntry = { role: entryRole, next: entry.next };
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const captchaRef = useRef<TurnstileHandle>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    setError(null);
    setLoading(true);

    let res: Response;
    try {
      res = await fetch("/api/registrace", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, turnstileToken: captchaToken }),
      });
    } catch {
      // The response can be lost even if the request reached the server.
      setError(unconfirmedMessage);
      setLoading(false);
      return;
    } finally {
      // Token platí jen jednou, po každém pokusu se widget resetuje.
      captchaRef.current?.reset();
    }

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? dict.auth.register.genericError);
      setLoading(false);
      return;
    }

    // Keep the pending label through automatic sign-in and the handoff.
    const next = readNext(locale);
    // Rovnou přihlásit stejnými údaji; když se to nepovede, uživatel dokončí přes přihlašovací formulář.
    const login = await signIn("credentials", { email, password, redirect: false }).catch(() => null);
    if (login && !login.error) {
      notifyAccountChanged();
      router.push(next ?? `/${locale}/${ROLE_HOME[role]}`);
      router.refresh();
      return;
    }
    router.push(authEntryHref(locale, "prihlaseni", { role: entryRole, next }));
  }

  return (
    <AuthShell scene="register" entry={switchEntry}>
      <h1 className="mb-1 text-2xl font-bold">
        {dict.auth.register.title}
      </h1>
      <p className="mb-4 text-sm text-[var(--muted)]">{role === "student" ? dict.auth.register.subtitle : x.sub[role]}</p>
      <AuthRolePicker label={x.who} labels={x.roles} role={role} onPick={setPickedRole} />
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <label className="auth-field">
          {dict.auth.register.name}
          <input
            name="name"
            type="text"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="auth-input"
          />
        </label>
        <label className="auth-field">
          {dict.auth.register.email}
          <input
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="auth-input"
          />
        </label>
        <AuthPasswordField
          id="register-password"
          label={dict.auth.register.password}
          locale={locale}
          autoComplete="new-password"
          minLength={8}
          value={password}
          onChange={setPassword}
        />
        <TurnstileWidget ref={captchaRef} onToken={setCaptchaToken} locale={locale} />
        <div>
          <p className="text-sm text-[var(--muted)]">
            {x.consentPre}{consentSpace}
            <Link href={`/${locale}/podminky`} className="font-semibold underline">{x.terms}</Link>{consentSpace}
            {x.and}{consentSpace}
            <Link href={`/${locale}/ochrana-soukromi`} className="font-semibold underline">{x.privacy}</Link>{x.consentEnd ?? "."}
          </p>
          {role === "student" && <p className="mt-4 text-sm text-[var(--muted)]">{x.under15}</p>}
          <div role="alert" aria-atomic="true">
            {error && <p className="mt-4 text-sm text-[var(--danger)]">{error}</p>}
          </div>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="home-hero-action home-hero-action--gold"
        >
          <span>{loading ? dict.auth.register.submitting : dict.auth.register.submit}</span>
        </button>
      </form>
      <HarborSwitch locale={locale as Locale} to="login" entry={switchEntry} />
    </AuthShell>
  );
}
