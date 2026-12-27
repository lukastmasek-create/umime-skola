"use client";

import { deferInitialRead } from "@/lib/defer-initial-read";
import Link from "next/link";
import { useRouter } from "next/navigation";
import "../game-entry.css";
import "./live-room.css";
import { useCallback, useEffect, useId, useRef, useState, useTransition, type FormEvent, type RefObject } from "react";
import { fmt, getLiveText, roomCodeCopy, roomLookupCopy, type LiveText } from "@/i18n/live";
import { tr8, type Locale } from "@/i18n/config";
import { useAccount } from "@/lib/use-account";
import { forget, liveApi, savePlayer, useLiveView, useStoredIdentity, type ApiResult } from "./api";
import { HostView } from "./HostView";
import { PlayerView } from "./PlayerView";
import { LiveCompanionSocial } from "./LiveCompanionSocial";
import { normalizeRoomPin } from "./room-code";

const joinErrors = {
  "room-locked": tr8("Pořadatel uzamkl připojování.", "The host has locked joining.", "Der Beitritt ist gesperrt.", "Вход закрыт организатором.", "Організатор закрив вхід.", "参加受付は終了しました。", "El anfitrión ha cerrado el acceso.", "L’hôte a fermé les inscriptions."),
  "room-full": tr8("Místnost je plná.", "This room is full.", "Der Raum ist voll.", "Комната заполнена.", "Кімната заповнена.", "満員です。", "La sala está llena.", "La salle est pleine."),
  "rate-limited": tr8("Příliš mnoho pokusů. Zkus to za chvíli.", "Too many attempts. Try again soon.", "Zu viele Versuche. Versuche es gleich erneut.", "Слишком много попыток. Попробуй позже.", "Забагато спроб. Спробуй пізніше.", "試行回数が多すぎます。あとでお試しください。", "Demasiados intentos. Prueba más tarde.", "Trop de tentatives. Réessaie dans un instant."),
};

export function errorText(t: LiveText, code: string | null | undefined): string {
  if (!code) return "";
  return t.errors[code] ?? t.errors.default;
}

function RoomPinEditor({ locale, pin, onCancel, errorId }: {
  locale: Locale;
  pin: string;
  onCancel?: () => void;
  errorId?: string;
}) {
  const t = getLiveText(locale);
  const router = useRouter();
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState(pin);
  const [pending, startTransition] = useTransition();
  const ready = value.length === 6 && value !== pin;

  // Missing rooms keep focus on the error. A deliberate edit focuses the PIN.
  useEffect(() => {
    if (onCancel) {
      input.current?.focus();
      input.current?.select();
    }
  }, [onCancel]);

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (ready && !pending) {
      startTransition(() => router.replace(`/${locale}/hrat-spolecne/${value}`));
    }
  }

  return (
    <form onSubmit={submit} className="live-code-editor" aria-busy={pending}>
      <label htmlFor={id} className="live-code-label">{t.join.pin}</label>
      <p className="live-code-hint" id={`${id}-hint`}>{t.join.hint}</p>
      <input
        ref={input}
        id={id}
        name="pin"
        type="text"
        inputMode="numeric"
        autoComplete="off"
        enterKeyHint="go"
        placeholder="000000"
        value={value}
        onChange={(e) => setValue(normalizeRoomPin(e.target.value))}
        aria-describedby={`${id}-hint${errorId && value === pin ? ` ${errorId}` : ""}`}
        aria-invalid={errorId && value === pin ? true : undefined}
        className="live-code-input"
      />
      <button type="submit" disabled={!ready || pending} className="btn-bouncy btn-primary btn-lg disabled:opacity-50">
        {roomCodeCopy.find[locale]}
      </button>
      {onCancel && (
        <button type="button" className="live-code-action" onClick={onCancel} disabled={pending}>
          {roomCodeCopy.cancel[locale]}
        </button>
      )}
    </form>
  );
}

function RoomError({ locale, pin, error }: { locale: Locale; pin: string; error: string }) {
  const t = getLiveText(locale);
  const heading = useRef<HTMLHeadingElement>(null);
  const headingId = useId();
  const missing = error === "room-not-found";

  useEffect(() => {
    heading.current?.focus();
  }, []);

  return (
    <div className="live-join card mx-auto flex max-w-md flex-col items-center gap-4 p-6 text-center">
      <h1 ref={heading} id={headingId} tabIndex={-1} className="scroll-mt-24 rounded-sm text-lg font-semibold focus:outline-2 focus:outline-offset-4 focus:outline-current">
        {errorText(t, error)}
      </h1>
      {missing && <RoomPinEditor locale={locale} pin={pin} errorId={headingId} />}
      <Link href={`/${locale}/hrat-spolecne`} className={missing ? "live-code-action" : "btn-bouncy btn-primary btn-lg"}>
        {t.title}
      </Link>
    </div>
  );
}

function RoomLookupRecovery({ locale, pin, retrying, status, onRetry, retryButton }: {
  locale: Locale;
  pin: string;
  retrying: boolean;
  status: string;
  onRetry: () => void;
  retryButton: RefObject<HTMLButtonElement | null>;
}) {
  const t = getLiveText(locale);
  const heading = useRef<HTMLHeadingElement>(null);
  const titleId = useId();
  const hintId = useId();

  useEffect(() => {
    if (document.activeElement === document.body) heading.current?.focus();
  }, []);

  return (
    <section className="live-join card live-lookup-recovery mx-auto max-w-md" aria-labelledby={titleId}>
      <h1 ref={heading} id={titleId} tabIndex={-1} className="live-lookup-focus">
        {roomLookupCopy.unavailable[locale]}
      </h1>
      <p className="live-lookup-code"><span>{t.join.pin}</span><strong>{pin}</strong></p>
      <p id={hintId}>{roomLookupCopy.hint[locale]}</p>
      <div className="live-lookup-actions">
        <button ref={retryButton} type="button" className="btn-primary live-lookup-focus" aria-disabled={retrying} aria-describedby={hintId} onClick={onRetry}>
          {roomLookupCopy.retry[locale]}
        </button>
        <Link href={`/${locale}/hrat-spolecne`} className="live-code-action live-lookup-focus">{t.title}</Link>
      </div>
      <p role="status" className={retrying ? "live-lookup-status" : "sr-only"}>{status}</p>
    </section>
  );
}

function JoinForm({ locale, pin }: { locale: Locale; pin: string }) {
  const t = getLiveText(locale);
  const [account] = useAccount();
  const [roomCheck, setRoomCheck] = useState<ApiResult<Record<string, unknown>> | null>(null);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [editingPin, setEditingPin] = useState(false);
  const editButton = useRef<HTMLButtonElement>(null);
  const retryButton = useRef<HTMLButtonElement>(null);
  const joinHeading = useRef<HTMLHeadingElement>(null);
  const activeLookup = useRef<AbortController | null>(null);
  const focusJoin = useRef(false);
  const [retrying, setRetrying] = useState(false);
  const [lookupStatus, setLookupStatus] = useState("");
  const restoreFocus = useRef(false);
  const cancelEdit = useCallback(() => {
    restoreFocus.current = true;
    setEditingPin(false);
  }, []);
  const [error, setError] = useState<string | null>(null);
  const loggedIn = account && account.loggedIn ? account : null;

  const checkRoom = useCallback(async (retry = false) => {
    if (activeLookup.current) return;
    const request = new AbortController();
    activeLookup.current = request;
    if (retry) {
      setRetrying(true);
      setLookupStatus(roomLookupCopy.checking[locale]);
    }
    // GET checks that the linked room exists; only the nickname form sends POST.
    const result = await liveApi(`/rooms/${pin}/join`, { method: "GET", signal: request.signal });
    if (request.signal.aborted || activeLookup.current !== request) return;
    activeLookup.current = null;
    if (retry) {
      const focused = document.activeElement;
      focusJoin.current = result.ok && (focused === retryButton.current || focused === document.body);
      setRetrying(false);
      setLookupStatus(result.ok ? "" : roomLookupCopy.unavailable[locale]);
    }
    setRoomCheck(result);
  }, [locale, pin]);

  useEffect(() => {
    const cancel = deferInitialRead(checkRoom);
    return () => {
      cancel();
      activeLookup.current?.abort();
      activeLookup.current = null;
    };
  }, [checkRoom]);

  useEffect(() => {
    if (roomCheck?.ok && focusJoin.current) {
      focusJoin.current = false;
      joinHeading.current?.focus();
    }
  }, [roomCheck]);

  useEffect(() => {
    if (!editingPin && restoreFocus.current && editButton.current) {
      restoreFocus.current = false;
      editButton.current.focus();
    }
  }, [editingPin]);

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
  if (!roomCheck.ok) {
    if (roomCheck.status === 0 || (roomCheck.status >= 500 && roomCheck.status < 600)) return (
      <RoomLookupRecovery locale={locale} pin={pin} retrying={retrying} status={lookupStatus} retryButton={retryButton} onRetry={() => void checkRoom(true)} />
    );
    return <RoomError locale={locale} pin={pin} error={roomCheck.error} />;
  }
  if (error === "room-not-found") return <RoomError locale={locale} pin={pin} error={error} />;

  if (editingPin) return (
    <div className="live-join card mx-auto flex max-w-md flex-col gap-4 p-4 sm:p-6">
      <h1 className="text-2xl font-bold" style={{ fontFamily: "var(--font-heading)" }}>
        {roomCodeCopy.change[locale]}
      </h1>
      <RoomPinEditor locale={locale} pin={pin} onCancel={cancelEdit} />
    </div>
  );

  return (
    <form onSubmit={submit} className="live-join card mx-auto flex max-w-md flex-col gap-4 p-4 sm:p-6">
      <h1 ref={joinHeading} tabIndex={-1} className="live-lookup-focus text-2xl font-bold" style={{ fontFamily: "var(--font-heading)" }}>
        {t.join.title}
      </h1>
      <div className="live-code-summary">
        <p className="live-code-current">
          <span>{t.join.pin}</span>
          <strong className="guest-pin">{pin}</strong>
        </p>
        <button ref={editButton} type="button" disabled={busy} className="live-code-action" onClick={() => setEditingPin(true)}>
          {roomCodeCopy.change[locale]}
        </button>
      </div>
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

  if (error === "room-not-found") return <RoomError locale={locale} pin={pin} error={error} />;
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
      <div className="arena-stage refresh-game-shell lr-room w-full" data-arena={view.mode.toLowerCase()}>
        {identity.kind === "host" ? (
          <HostView locale={locale} t={t} view={view} identity={identity} serverNow={serverNow} />
        ) : (
          <><PlayerView key={`${pin}:${view.me?.id}`} locale={locale} t={t} view={view} identity={identity} serverNow={serverNow} /><LiveCompanionSocial key={pin+"-gestures"} locale={locale} view={view} identity={identity} refresh={refresh}/></>
        )}
      </div>
    </div>
  );
}
