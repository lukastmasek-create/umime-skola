"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, X } from "lucide-react";
import { useId, useRef, useState, type MouseEvent } from "react";
import { Avatar } from "@/components/Avatar";
import { tr8, type Locale } from "@/i18n/config";
import { isFrameId } from "@/lib/cosmetics";
import { getGuideChoices } from "@/lib/guide-choices";
import { loadLastCourse } from "@/lib/last-course";
import { useAccount } from "@/lib/use-account";
import "./home-guide.css";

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
  const trigger = useRef<HTMLButtonElement>(null);
  const choicesList = useRef<HTMLUListElement>(null);
  const pressedBackdrop = useRef(false);
  const [choices, setChoices] = useState<ReturnType<typeof getGuideChoices>>([]);
  const [account] = useAccount();
  const equipped = account?.loggedIn ? account : null;
  const frame = equipped && isFrameId(equipped.frame) ? equipped.frame : null;
  const title = (home ? TEXT.title : TEXT.next)[locale];

  function openGuide() {
    const panel = dialog.current;
    if (!panel || panel.open) return;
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
        ref={trigger}
        type="button"
        className={home ? "home-guide-trigger" : "home-guide-trigger page-guide-trigger footer-link"}
        aria-haspopup="dialog"
        aria-controls={id}
        onClick={openGuide}
      >
        <Avatar id={equipped?.avatar ?? "fox"} icon={equipped?.icon} frame={frame} size={30} />
        <span>{title}</span>
        <ChevronRight className="home-guide-arrow" size={18} aria-hidden="true" />
      </button>
      <dialog
        key={pathname}
        ref={dialog}
        id={id}
        className="home-guide-dialog"
        aria-labelledby={`${id}-title`}
        onClose={(event) => {
          // A link hands focus to its destination, not back to the footer.
          const panel = event.currentTarget;
          if (!panel.open && panel.returnValue !== "navigate") trigger.current?.focus({ preventScroll: true });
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
        </div>
      </dialog>
    </>
  );
}
