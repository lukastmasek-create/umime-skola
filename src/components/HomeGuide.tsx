"use client";

import Link from "next/link";
import { BookOpen, ChevronRight, Flame, History, Users, X } from "lucide-react";
import { useId, useRef, useState, type MouseEvent } from "react";
import { Avatar } from "@/components/Avatar";
import { tr8, type Locale } from "@/i18n/config";
import { isFrameId } from "@/lib/cosmetics";
import { lastCoursePath, loadLastCourse, type LastCourse } from "@/lib/last-course";
import { useAccount } from "@/lib/use-account";

const TEXT = {
  title: tr8("Kde začít?", "Where should I start?", "Wo fange ich an?", "С чего начать?", "З чого почати?", "何から始める？", "¿Por dónde empiezo?", "Par où commencer ?"),
  close: tr8("Zavřít", "Close", "Schließen", "Закрыть", "Закрити", "閉じる", "Cerrar", "Fermer"),
  resume: tr8("Pokračovat v kurzu", "Resume your course", "Kurs fortsetzen", "Продолжить курс", "Продовжити курс", "コースを続ける", "Continuar el curso", "Reprendre le cours"),
  courses: tr8("Vybrat kurz", "Pick a course", "Kurs auswählen", "Выбрать курс", "Обрати курс", "コースを選ぶ", "Elegir un curso", "Choisir un cours"),
  coursesHint: tr8(
    "Vyber si předmět a procvičuj ho hrou.",
    "Choose a subject and practise it by playing.",
    "Wähle ein Fach und übe spielerisch.",
    "Выбери предмет и тренируйся в игре.",
    "Обери предмет і вправляйся в грі.",
    "教科を選んで、ゲームで練習しよう。",
    "Elige una asignatura y practica jugando.",
    "Choisis une matière et entraîne-toi en jouant.",
  ),
};

type DestinationCopy = { name: string; tag: string };

function isBackdrop(event: MouseEvent<HTMLDialogElement>) {
  if (event.target !== event.currentTarget) return false;
  const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect();
  return event.clientX < left || event.clientX >= right || event.clientY < top || event.clientY >= bottom;
}

export function HomeGuide({ locale, daily, together }: {
  locale: Locale;
  daily: DestinationCopy;
  together: DestinationCopy;
}) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const choicesList = useRef<HTMLUListElement>(null);
  const pressedBackdrop = useRef(false);
  const [last, setLast] = useState<LastCourse | null>(null);
  const [account] = useAccount();
  const equipped = account?.loggedIn ? account : null;
  const frame = equipped && isFrameId(equipped.frame) ? equipped.frame : null;
  const title = TEXT.title[locale];

  const choices = [
    { path: "/kurzy", name: TEXT.courses[locale], description: TEXT.coursesHint[locale], Icon: BookOpen },
    { path: "/denni-kviz", name: daily.name, description: daily.tag, Icon: Flame },
    { path: "/hrat-spolecne", name: together.name, description: together.tag, Icon: Users },
  ];
  if (last) {
    choices.unshift({ path: lastCoursePath(last), name: TEXT.resume[locale], description: last.title, Icon: History });
  }

  function openGuide() {
    pressedBackdrop.current = false;
    setLast(loadLastCourse());
    dialog.current?.showModal();
    if (choicesList.current) choicesList.current.scrollTop = 0;
  }

  function closeGuide() {
    dialog.current?.close();
  }

  return (
    <>
      <button ref={trigger} type="button" className="home-guide-trigger" aria-haspopup="dialog" aria-controls={id} onClick={openGuide}>
        <Avatar id={equipped?.avatar ?? "fox"} icon={equipped?.icon} frame={frame} size={30} />
        <span>{title}</span>
        <ChevronRight size={16} aria-hidden="true" />
      </button>
      <dialog
        ref={dialog}
        id={id}
        className="home-guide-dialog"
        aria-labelledby={`${id}-title`}
        onClose={() => trigger.current?.focus({ preventScroll: true })}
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
        <div className="home-guide-card home-main-frame">
          <header className="home-guide-head">
            <h2 id={`${id}-title`} className="type-h2">{title}</h2>
            <button type="button" className="home-guide-close" aria-label={TEXT.close[locale]} onClick={closeGuide}>
              <X size={20} aria-hidden="true" />
            </button>
          </header>
          <ul ref={choicesList} className="home-guide-choices">
            {choices.map(({ path, name, description, Icon }, index) => {
              const nameId = `${id}-choice-${index}-name`;
              const descriptionId = `${id}-choice-${index}-description`;
              return (
                <li key={path}>
                  <Link
                    href={`/${locale}${path}`}
                    className="home-guide-choice"
                    aria-labelledby={nameId}
                    aria-describedby={descriptionId}
                    onNavigate={closeGuide}
                  >
                    <Icon size={22} aria-hidden="true" />
                    <span>
                      <strong id={nameId}>{name}</strong>
                      <span id={descriptionId} className="home-guide-description">{description}</span>
                    </span>
                    <ChevronRight size={18} aria-hidden="true" />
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
