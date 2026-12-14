"use client";

import Link from "next/link";
import "../game-entry.css";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { fmt, getLiveText, type LiveText } from "@/i18n/live";
import { tr8, type Locale } from "@/i18n/config";
import { useAccount } from "@/lib/use-account";
import { forget, liveApi, savePlayer, useLiveView, useStoredIdentity, type ApiResult } from "./api";
import { HostView } from "./HostView";
import { PlayerView } from "./PlayerView";
import { LiveCompanionSocial } from "./LiveCompanionSocial";

const joinErrors = {
  "room-locked": tr8("Pořadatel uzamkl připojování.", "The host has locked joining.", "Der Beitritt ist gesperrt.", "Вход закрыт организатором.", "Організатор закрив вхід.", "参加受付は終了しました。", "El anfitrión ha cerrado el acceso.", "L’hôte a fermé les inscriptions."),
  "room-full": tr8("Místnost je plná.", "This room is full.", "Der Raum ist voll.", "Комната заполнена.", "Кімната заповнена.", "満員です。", "La sala está llena.", "La salle est pleine."),
  "rate-limited": tr8("Příliš mnoho pokusů. Zkus to za chvíli.", "Too many attempts. Try again soon.", "Zu viele Versuche. Versuche es gleich erneut.", "Слишком много попыток. Попробуй позже.", "Забагато спроб. Спробуй пізніше.", "試行回数が多すぎます。あとでお試しください。", "Demasiados intentos. Prueba más tarde.", "Trop de tentatives. Réessaie dans un instant."),
};

export function errorText(t: LiveText, code: string | null | undefined): string {
  if (!code) return "";
  return t.errors[code] ?? t.errors.default;
}

function RoomError({ locale, error }: { locale: Locale; error: string }) {
  const t = getLiveText(locale);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    heading.current?.focus();
  }, []);

  return (
    <div className="live-join card mx-auto flex max-w-md flex-col items-center gap-4 p-6 text-center">
      <h1 ref={heading} tabIndex={-1} className="scroll-mt-24 rounded-sm text-lg font-semibold focus:outline-2 focus:outline-offset-4 focus:outline-current">
        {errorText(t, error)}
      </h1>
      <Link href={`/${locale}/hrat-spolecne`} className="btn-bouncy btn-primary btn-lg">
        {t.title}
      </Link>
    </div>
  );
}

function JoinForm({ locale, pin }: { locale: Locale; pin: string }) {
  const t = getLiveText(locale);
  const [account] = useAccount();
  const [roomCheck, setRoomCheck] = useState<ApiResult<Record<string, unknown>> | null>(null);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const loggedIn = account && account.loggedIn ? account : null;

  useEffect(() => {
    let ignore = false;
    void liveApi(`/rooms/${pin}/join`).then((result) => {
      if (!ignore) setRoomCheck(result);
    });
    return () => { ignore = true; };
  }, [pin]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const r = await liveApi<{ token: string; name: string }>(`/rooms/${pin}/join`, { body: { name: name || loggedIn?.name || "" } });
    setBusy(false);
    if (!r.ok) return setError(r.error);
    savePlayer(pin, r.token, r.name);
  }

  if (!roomCheck) return <p role="status" className="p-6 text-center">{t.create.loading}</p>;
  if (!roomCheck.ok) return <RoomError locale={locale} error={roomCheck.error} />;
  if (error === "room-not-found") return <RoomError locale={locale} error={error} />;

  return (
    <form onSubmit={submit} className="live-join card mx-auto flex max-w-md flex-col gap-4 p-4 sm:p-6">
      <h1 className="text-2xl font-bold" style={{ fontFamily: "var(--font-heading)" }}>
        {t.join.title}
      </h1>
      <p className="guest-pin text-center font-mono text-3xl font-extrabold">{pin}</p>
      {loggedIn ? (
        <p className="text-sm text-[var(--muted)]">{fmt(t.join.loggedInAs, { name: loggedIn.name ?? "" })}</p>
      ) : (
        <label className="flex flex-col gap-1 text-sm font-semibold">
          {t.join.name}
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={16}
            autoComplete="nickname"
            placeholder={t.join.namePlaceholder}
            className="rounded-lg border-2 px-3 py-3 text-lg outline-none focus:border-[var(--brand-500)]"
          />
        </label>
      )}
      {error && (
        <p role="alert" className="text-sm font-semibold text-[var(--danger)]">
          {error in joinErrors ? joinErrors[error as keyof typeof joinErrors][locale] : errorText(t, error)}
        </p>
      )}
      <button type="submit" disabled={busy || (!loggedIn && !name.trim())} className="btn-bouncy btn-primary btn-lg disabled:opacity-50">
        {t.join.button}
      </button>
    </form>
  );
}

export function LiveRoom({ locale, pin }: { locale: Locale; pin: string }) {
  const t = getLiveText(locale);
  // undefined = ještě nevíme (úložiště čteme až v prohlížeči), null = nikdo se nepřihlásil
  const identity = useStoredIdentity(pin);

  const { view, error, serverNow, refresh } = useLiveView(pin, identity ?? null);

  if (identity === undefined) return null;
  if (!identity)
    return (
      <div className="live-join-stage arena-stage px-3 py-6 sm:px-4 sm:py-16">
        <JoinForm locale={locale} pin={pin} />
      </div>
    );

  if (error === "room-not-found") return <RoomError locale={locale} error={error} />;
  if (error === "unauthorized") {
    return (
      <div className="live-join card mx-auto flex max-w-md flex-col items-center gap-4 p-6 text-center">
        <p className="font-semibold">{errorText(t, error)}</p>
        <button
          type="button"
          className="btn-bouncy btn-primary btn-lg"
          onClick={() => forget(pin)}
        >
          {t.join.button}
        </button>
        <Link href={`/${locale}/hrat-spolecne`} className="text-sm font-bold text-[var(--brand-600)] hover:underline">
          {t.title}
        </Link>
      </div>
    );
  }
  if (!view || view.pin !== pin || view.role !== identity.kind) return <p className="text-center text-[var(--muted)]">{t.create.loading}</p>;

  return (
    <div className="fs-classic">
      <div className="arena-stage refresh-game-shell w-full p-3 sm:p-6" style={{ minHeight: "70vh" }} data-arena={view.mode.toLowerCase()}>
        {identity.kind === "host" ? (
          <HostView locale={locale} t={t} view={view} identity={identity} serverNow={serverNow} />
        ) : (
          <><PlayerView key={`${pin}:${view.me?.id}`} locale={locale} t={t} view={view} identity={identity} serverNow={serverNow} /><LiveCompanionSocial key={pin+"-gestures"} locale={locale} view={view} identity={identity} refresh={refresh}/></>
        )}
      </div>
    </div>
  );
}
