"use client";

import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authEntryHref, type AuthEntryQuery } from "@/lib/auth-next";
import type { Locale } from "@/i18n/config";

export type AuthScene = "register" | "login";

type Copy = { noAccount: string; register: string; haveAccount: string; login: string };
const COPY: Record<Locale, Copy> = {
  cs: { noAccount: "Nemáš účet?", register: "Zaregistruj se", haveAccount: "Už máš účet?", login: "Přihlas se" },
  en: { noAccount: "No account yet?", register: "Sign up", haveAccount: "Already have an account?", login: "Log in" },
  de: { noAccount: "Noch kein Konto?", register: "Registrieren", haveAccount: "Schon ein Konto?", login: "Anmelden" },
  ru: { noAccount: "Нет аккаунта?", register: "Зарегистрироваться", haveAccount: "Уже есть аккаунт?", login: "Войти" },
  uk: { noAccount: "Немає акаунта?", register: "Зареєструватися", haveAccount: "Уже є акаунт?", login: "Увійти" },
  ja: { noAccount: "アカウントをお持ちでないですか？", register: "新規登録", haveAccount: "すでにアカウントをお持ちですか？", login: "ログイン" },
  es: { noAccount: "¿Aún no tienes cuenta?", register: "Regístrate", haveAccount: "¿Ya tienes cuenta?", login: "Inicia sesión" },
  fr: { noAccount: "Pas encore de compte ?", register: "Inscris-toi", haveAccount: "Déjà un compte ?", login: "Connecte-toi" },
};

export function HarborBackdrop({ scene, entry: { role, next }, children }: { scene: AuthScene; entry: AuthEntryQuery; children: ReactNode }) {
  const router = useRouter();
  const background = `/auth/library-${scene}`;

  // Header links also carry the current auth entry when switching forms.
  useEffect(() => {
    const otherPage = scene === "register" ? "prihlaseni" : "registrace";
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.closest(".harbor-switch") || (a.target && a.target !== "_self") || a.origin !== window.location.origin) return;
      const locale = window.location.pathname.split("/")[1];
      if (a.pathname.replace(/\/$/, "") !== `/${locale}/${otherPage}`) return;
      e.preventDefault();
      e.stopPropagation();
      router.push(authEntryHref(locale, otherPage, { role, next }));
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [router, scene, role, next]);

  return (
    <>
      <link rel="preload" as="image" type="image/avif" href={`${background}.avif`} fetchPriority="high" />
      <picture aria-hidden="true">
        <source srcSet={`${background}.avif`} type="image/avif" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img alt="" src={`${background}.webp`} className="auth-backdrop" decoding="async" fetchPriority="high" />
      </picture>
      <div aria-hidden className="auth-backdrop-scrim" />
      {children}
    </>
  );
}

export function HarborSwitch({ locale, to, entry }: { locale: Locale; to: "login" | "register"; entry: AuthEntryQuery }) {
  const c = COPY[locale];
  const href = authEntryHref(locale, to === "login" ? "prihlaseni" : "registrace", entry);
  return (
    <p className={to === "login" ? "harbor-switch login-prompt-text" : "harbor-switch"}>
      {to === "login" ? c.haveAccount : c.noAccount}{" "}
      <Link href={href}>{to === "login" ? c.login : c.register}</Link>
    </p>
  );
}
