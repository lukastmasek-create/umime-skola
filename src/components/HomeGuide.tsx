"use client";

import Link from "next/link";
import { createPortal } from "react-dom";
import { GuideCamp } from "./GuideCamp";
import { npc } from "@/i18n/home-guide";
import { getAvatar } from "@/lib/avatars";
import { usePathname } from "next/navigation";
import { ChevronRight, X } from "lucide-react";
import { lazy, Suspense, useCallback, useId, useRef, useState, type MouseEvent } from "react";
import { Avatar } from "@/components/Avatar";
import { tr8, type Locale } from "@/i18n/config";
import { isFrameId } from "@/lib/cosmetics";
import { getGuideChoices } from "@/lib/guide-choices";
import { loadLastCourse } from "@/lib/last-course";
import { useAccount } from "@/lib/use-account";
import "./home-guide.css";
import "./guide-camp.css";

const HomeConversation = lazy(() => import("./HomeConversation"));

const TEXT = {
  title: tr8("Kde začít?", "Where should I start?", "Wo fange ich an?", "С чего начать?", "З чого почати?", "何から始める？", "¿Por dónde empiezo?", "Par où commencer ?"),
  next: tr8("Kam dál?", "Where next?", "Wohin jetzt?", "Куда дальше?", "Куди далі?", "次はどこへ？", "¿Y ahora qué?", "Et maintenant ?"),
  close: tr8("Zavřít", "Close", "Schließen", "Закрыть", "Закрити", "閉じる", "Cerrar", "Fermer"),
};

function isBackdrop(event: MouseEvent<HTMLDialogElement>) {
  if (event.target !== event.currentTarget) return false;
  const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect();
  return event.clientX < left || event.clientX >= right || event.clientY < top || event.clientY >= bottom;
}

// Next handles hash scrolling but not keyboard focus. A translated header can
// wrap beyond the normal scroll padding. Compensate only while this target
// is focused, without changing offsets on other pages or replacing its CSS.
function focusSection(path: string) {
  const section = document.getElementById(path.slice(1));
  if (!section) return;
  section.focus({ preventScroll: true });
  const header = document.querySelector<HTMLElement>(".site-header");
  if (!header || document.activeElement !== section) return;
  const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  const needed = header.offsetHeight + 12 - padding;
  if (needed <= parseFloat(getComputedStyle(section).scrollMarginTop)) return;
  const previous = section.style.scrollMarginTop;
  section.style.scrollMarginTop = `${needed}px`;
  section.addEventListener("blur", () => { section.style.scrollMarginTop = previous; }, { once: true });
}

export function HomeGuide({ locale }: { locale: Locale }) {
  return <Guide locale={locale} />;
}

function isCoursePath(pathname: string, locale: Locale) {
  const courses = `/${locale}/kurzy`;
  return pathname === courses || pathname.startsWith(`${courses}/`);
}

// The homepage has its own guide. Courses use only their local instructions and hints.
export function PageGuide({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  if (!pathname || pathname === `/${locale}` || pathname === `/${locale}/` || isCoursePath(pathname, locale)) return null;
  return <Guide locale={locale} pathname={pathname} />;
}

function Guide({ locale, pathname }: { locale: Locale; pathname?: string }) {
  const id = useId();
  const home = !pathname;
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const [camp, setCamp] = useState<HTMLElement | null>(null);
  // Only a mounted homepage populates the footer slot. Both entrances share
  // one dialog and one account subscription, including on client navigation.
  const attachHome = useCallback((element: HTMLButtonElement | null) => {
    if (element) setCamp(document.getElementById("home-guide-camp"));
  }, []);
  const choicesList = useRef<HTMLUListElement>(null);
  const pressedBackdrop = useRef(false);
  const [choices, setChoices] = useState<ReturnType<typeof getGuideChoices>>([]);
  const [account] = useAccount();
  const equipped = account?.loggedIn ? account : null;
  const frame = equipped && isFrameId(equipped.frame) ? equipped.frame : null;
  const title = (home ? TEXT.title : TEXT.next)[locale];

  function openGuide(event: MouseEvent<HTMLButtonElement>) {
    const panel = dialog.current;
    if (!panel || panel.open) return;
    trigger.current = event.currentTarget;
    pressedBackdrop.current = false;
    // Resolve only when requested, including the latest client-side filters
    // and only the sections that actually rendered on this page.
    const route = window.location.pathname + window.location.search;
    setChoices(getGuideChoices(locale, route, loadLastCourse(), Boolean(equipped))
      .filter(({ path }) => !path.startsWith("#") || document.getElementById(path.slice(1))));
    panel.returnValue = "";
    panel.showModal();
    panel.scrollTop = 0;
    if (choicesList.current) choicesList.current.scrollTop = 0;
  }

  function closeGuide() {
    dialog.current?.close();
  }

  return (
    <>
      <button
        ref={home ? attachHome : undefined}
        type="button"
        className={home ? "home-guide-trigger npc-key" : "home-guide-trigger page-guide-trigger footer-link"}
        aria-haspopup="dialog"
        aria-controls={id}
        onClick={openGuide}
      >
        <Avatar id={equipped?.avatar ?? "fox"} icon={equipped?.icon} frame={frame} size={home ? 40 : 30} />
        <span>{title}</span>
        {home ? (
          <svg className="npc-chat-icon" width="28" height="28" viewBox="0 0 20 20" shapeRendering="crispEdges" aria-hidden="true">
            <path fill="#ffcf58" d="M1 4h2V2h14v2h2v10h-2v2H8v2H6v2H4v-4H3v-2H1z" />
            <path fill="#fff7b5" d="M3 3h14v1H3zM2 4h1v8H2z" />
            <path fill="#322136" d="M5 8h2v2H5zm4 0h2v2H9zm4 0h2v2h-2z" />
          </svg>
        ) : <ChevronRight className="home-guide-arrow" size={18} aria-hidden="true" />}
      </button>
      {home && camp && createPortal(
        <button type="button" className="npc-invite" aria-haspopup="dialog" aria-controls={id} onClick={openGuide}>
          <GuideCamp player={equipped} />
          <span className="npc-invite-copy">
            <strong>{getAvatar(equipped?.avatar ?? "fox").names[locale]}</strong>
            <span>{npc.greeting[locale]}</span>
            <span className="npc-invite-action">{npc.talk[locale]} <ChevronRight size={20} aria-hidden="true" /></span>
          </span>
        </button>, camp)}
      <dialog
        key={pathname}
        ref={dialog}
        id={id}
        className={home ? "home-guide-dialog npc-dialog" : "home-guide-dialog"}
        aria-labelledby={`${id}-title`}
        onClose={(event) => {
          // A link hands focus to its destination, not back to the footer.
          const panel = event.currentTarget;
          if (panel.open) return;
          if (home) setChoices([]);
          if (panel.returnValue !== "navigate") trigger.current?.focus({ preventScroll: true });
        }}
        onKeyDown={(event) => event.stopPropagation()}
        onPointerDown={(event) => {
          if (event.isPrimary) pressedBackdrop.current = event.button === 0 && isBackdrop(event);
        }}
        onPointerCancel={(event) => {
          if (event.isPrimary) pressedBackdrop.current = false;
        }}
        onClick={(event) => {
          // A drag from a choice to the backdrop can also produce a click on the dialog.
          const dismiss = pressedBackdrop.current && event.detail > 0 && isBackdrop(event);
          pressedBackdrop.current = false;
          if (dismiss) closeGuide();
        }}
      >
        <div className="home-guide-card">
          <header className="home-guide-head">
            <h2 id={`${id}-title`} className="type-h3">{title}</h2>
            <button type="button" className="home-guide-close" aria-label={TEXT.close[locale]} onClick={closeGuide}>
              <X size={20} strokeWidth={3} aria-hidden="true" />
            </button>
          </header>
          {home ? choices.length > 0 && (
            <Suspense fallback={
              <div className="npc-scroll" aria-busy="true">
                <div className="npc-scene">
                  <GuideCamp player={equipped} />
                  <div className="npc-speech">{npc.greeting[locale]}</div>
                </div>
              </div>
            }>
              <HomeConversation locale={locale} player={equipped} home={choices} onNavigate={() => dialog.current?.close("navigate")} />
            </Suspense>
          ) : (
            <ul ref={choicesList} className="home-guide-choices">
              {choices.map(({ path, name, description }, index) => {
                const nameId = `${id}-choice-${index}-name`;
                const descriptionId = `${id}-choice-${index}-description`;
                return (
                  <li key={path}>
                    <Link
                      href={path.startsWith("#") ? path : `/${locale}${path}`}
                      prefetch={false}
                      className="home-guide-choice"
                      aria-labelledby={nameId}
                      aria-describedby={descriptionId}
                      onNavigate={() => {
                        dialog.current?.close("navigate");
                        if (path.startsWith("#")) focusSection(path);
                      }}
                    >
                      <span>
                        <strong id={nameId}>{name}</strong>
                        <span id={descriptionId} className="home-guide-description">{description}</span>
                      </span>
                      <ChevronRight className="home-guide-arrow" size={20} aria-hidden="true" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </dialog>
    </>
  );
}
