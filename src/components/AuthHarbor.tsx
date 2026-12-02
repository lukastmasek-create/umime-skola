"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { authEntryHref, type AuthEntryQuery } from "@/lib/auth-next";
import { prefersReducedMotion } from "@/lib/motion";
import type { Locale } from "@/i18n/config";

// Přechod mezi registrací a přihlášením: kamera projde po molu k domečku na lodi (zoom + chůze).
// Registrace stojí na začátku záběru (široký přístav), přihlášení u dveří. Cesta tam přehraje video
// dopředu, cesta zpět jeho obrácenou verzi; obě stránky mají jako pozadí přesně první, resp. poslední
// políčko videa, takže po dojezdu vyměněná stránka neposkočí.

export type HarborScene = "wide" | "door";

const STILL: Record<HarborScene, string> = { wide: "/auth/harbor-start.webp", door: "/auth/harbor-end.webp" };
// Z širokého záběru se jde dopředu ke dveřím, ze dveří se couvá zpět.
const CLIP: Record<HarborScene, string> = { wide: "/auth/harbor-walk.mp4", door: "/auth/harbor-walk-rev.mp4" };
const PLAY_RATE = 1.25;
const SKIP_RATE = 6;
const MAX_WAIT_MS = 7000;

type Travel = (href: string) => void;
const HarborContext = createContext<Travel | null>(null);

type Copy = { skip: string; noAccount: string; register: string; haveAccount: string; login: string };
const COPY: Record<Locale, Copy> = {
  cs: { skip: "Přeskočit", noAccount: "Nemáš účet?", register: "Zaregistruj se", haveAccount: "Už máš účet?", login: "Přihlas se" },
  en: { skip: "Skip", noAccount: "No account yet?", register: "Sign up", haveAccount: "Already have an account?", login: "Log in" },
  de: { skip: "Überspringen", noAccount: "Noch kein Konto?", register: "Registrieren", haveAccount: "Schon ein Konto?", login: "Anmelden" },
  ru: { skip: "Пропустить", noAccount: "Нет аккаунта?", register: "Зарегистрироваться", haveAccount: "Уже есть аккаунт?", login: "Войти" },
  uk: { skip: "Пропустити", noAccount: "Немає акаунта?", register: "Зареєструватися", haveAccount: "Уже є акаунт?", login: "Увійти" },
  ja: { skip: "スキップ", noAccount: "アカウントをお持ちでないですか？", register: "新規登録", haveAccount: "すでにアカウントをお持ちですか？", login: "ログイン" },
  es: { skip: "Omitir", noAccount: "¿Aún no tienes cuenta?", register: "Regístrate", haveAccount: "¿Ya tienes cuenta?", login: "Inicia sesión" },
  fr: { skip: "Passer", noAccount: "Pas encore de compte ?", register: "Inscris-toi", haveAccount: "Déjà un compte ?", login: "Connecte-toi" },
};

export function HarborBackdrop({ scene, goTo, children }: { scene: HarborScene; goTo?: string | null; children: ReactNode }) {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const fxRef = useRef<HTMLDivElement>(null);
  const skipRef = useRef<HTMLButtonElement>(null);
  const locale = useLocaleFromPath();
  const [travelling, setTravelling] = useState(false);
  const targetRef = useRef<string | null>(null);
  const doneRef = useRef(false);
  const timerRef = useRef<number | null>(null);

  const arrive = useCallback(() => {
    if (doneRef.current || !targetRef.current) return;
    doneRef.current = true;
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    router.push(targetRef.current);
  }, [router]);

  const travel = useCallback<Travel>((href) => {
    if (targetRef.current) return;
    const v = videoRef.current;
    targetRef.current = href;
    if (!v || prefersReducedMotion()) {
      arrive();
      return;
    }
    // Video zabere přesně plochu scény (stejný ořez jako obrázek pozadí), takže hlavička zůstane vidět.
    const stage = v.closest(".harbor-stage")?.getBoundingClientRect();
    const fx = fxRef.current;
    if (stage && fx) {
      fx.style.top = `${stage.top}px`;
      fx.style.left = `${stage.left}px`;
      fx.style.width = `${stage.width}px`;
      fx.style.height = `${stage.height}px`;
    }
    setTravelling(true);
    v.currentTime = 0;
    v.playbackRate = PLAY_RATE;
    timerRef.current = window.setTimeout(arrive, MAX_WAIT_MS);
    v.play().catch(() => arrive());
  }, [arrive]);

  // Stránka může cestu spustit sama (po úspěšné registraci), nejen kliknutím na odkaz.
  useEffect(() => {
    if (goTo) travel(goTo);
  }, [goTo, travel]);

  const skip = useCallback(() => {
    const v = videoRef.current;
    if (!targetRef.current || doneRef.current) return;
    if (v) v.playbackRate = SKIP_RATE;
  }, []);

  useEffect(() => {
    if (!travelling) return;
    skipRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.key !== "Escape" && (e.target === skipRef.current || (e.key !== " " && e.key !== "Enter"))) return;
      e.preventDefault();
      skip();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [travelling, skip]);

  // Totéž udělá odkaz v hlavičce (Přihlásit / Registrovat) i jakýkoli jiný odkaz na druhou stránku.
  useEffect(() => {
    const otherPage = scene === "wide" ? "prihlaseni" : "registrace";
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.closest(".harbor-switch") || (a.target && a.target !== "_self") || a.origin !== window.location.origin) return;
      const locale = window.location.pathname.split("/")[1];
      if (a.pathname.replace(/\/$/, "") !== `/${locale}/${otherPage}`) return;
      e.preventDefault();
      e.stopPropagation();
      const current = new URLSearchParams(window.location.search);
      const oneValue = (key: string) => {
        const values = current.getAll(key);
        return values.length === 1 ? values[0] : null;
      };
      travel(authEntryHref(locale, otherPage, { role: oneValue("role"), next: oneValue("next") }));
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [scene, travel]);

  useEffect(() => () => { if (timerRef.current !== null) window.clearTimeout(timerRef.current); }, []);

  return (
    <HarborContext.Provider value={travel}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img aria-hidden alt="" src={STILL[scene]} className="harbor-still" decoding="async" fetchPriority="high" />
      <div aria-hidden className="harbor-scrim" />
      {children}
      <div ref={fxRef} className="harbor-fx" data-on={travelling ? "1" : undefined} aria-hidden="true" onClick={skip}>
        <video ref={videoRef} src={CLIP[scene]} poster={STILL[scene]} muted playsInline preload="auto" onEnded={arrive} />
      </div>
      {travelling && (
        <button ref={skipRef} type="button" className="harbor-skip" onClick={skip}>
          {COPY[locale].skip}
        </button>
      )}
    </HarborContext.Provider>
  );
}

function useLocaleFromPath(): Locale {
  const [locale, setLocale] = useState<Locale>("cs");
  useEffect(() => {
    const seg = window.location.pathname.split("/")[1] as Locale;
    const id = window.setTimeout(() => { if (seg in COPY) setLocale(seg); }, 0);
    return () => window.clearTimeout(id);
  }, []);
  return locale;
}

// Odkaz „Nemáš účet? / Už máš účet?“ pod formulářem. Bez JavaScriptu a s modifikátory (nová karta) je to obyčejný odkaz.
export function HarborSwitch({ locale, to, entry }: { locale: Locale; to: "login" | "register"; entry: AuthEntryQuery }) {
  const travel = useContext(HarborContext);
  const c = COPY[locale];
  const href = authEntryHref(locale, to === "login" ? "prihlaseni" : "registrace", entry);
  function onClick(e: React.MouseEvent<HTMLAnchorElement>) {
    if (!travel || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    travel(href);
  }
  return (
    <p className="harbor-switch">
      {to === "login" ? c.haveAccount : c.noAccount}{" "}
      <a href={href} onClick={onClick}>{to === "login" ? c.login : c.register}</a>
    </p>
  );
}
