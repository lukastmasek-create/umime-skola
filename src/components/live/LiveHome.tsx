"use client";

import { ArrowRight } from "lucide-react";
import "../game-entry.css";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { getLiveText } from "@/i18n/live";
import type { Locale } from "@/i18n/config";
import { trialText } from "./mode-copy";
import { ModeWorkshop } from "./ModeWorkshop";
import { normalizeRoomPin } from "./room-code";
import styles from "./LiveHome.module.css";

export function LiveHome({ locale }: { locale: Locale }) {
  const t = getLiveText(locale);
  const router = useRouter();
  const [pin, setPin] = useState("");
  const roomPath = `/${locale}/hrat-spolecne`;

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pin.length === 6) router.push(`${roomPath}/${pin}`);
  }

  return (
    <div className={styles.home}>
      <picture className={styles.courtyard} aria-hidden="true">
        <source media="(width < 44rem)" srcSet="/arena/plaza-courtyard-phone.webp" width={600} height={819} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/arena/plaza-courtyard.webp" alt="" width={1440} height={960} decoding="async" fetchPriority="low" />
      </picture>
      <div className={styles.hero}>
        <picture className={styles.backdrop} aria-hidden="true">
          <source media="(width < 44rem)" srcSet="/arena/plaza-960.webp" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/arena/plaza.webp"
            srcSet="/arena/plaza-960.webp 960w, /arena/plaza.webp 1672w"
            sizes="(max-width: 700px) 960px, 100vw"
            alt=""
            width={1672}
            height={941}
            decoding="async"
            fetchPriority="high"
          />
        </picture>
        <div className={styles.inner}>
          <header className={styles.header}>
            <h1>{t.title}</h1>
            <p>{t.subtitle}</p>
          </header>

          <div className={styles.actions}>
            <div className={styles.panel}>
              <form onSubmit={submit} aria-labelledby="join-title" className={styles.steppedFace}>
                <div>
                  <h2 id="join-title">{t.join.title}</h2>
                  <p id="join-hint">{t.join.hint}</p>
                </div>
                <div className={styles.field}>
                  <label htmlFor="live-pin">{t.join.pin}</label>
                  <input
                    id="live-pin"
                    name="pin"
                    type="text"
                    value={pin}
                    onChange={(e) => setPin(normalizeRoomPin(e.target.value))}
                    inputMode="numeric"
                    autoComplete="off"
                    enterKeyHint="go"
                    aria-describedby="join-hint"
                    placeholder="000000"
                  />
                </div>
                <button type="submit" disabled={pin.length !== 6} className={`game-library-action ${styles.primary}`}>
                  <span>{t.join.button} <ArrowRight size={19} aria-hidden="true" /></span>
                </button>
              </form>
            </div>

            <div className={`${styles.panel} ${styles.host}`}>
              <section aria-labelledby="host-title" className={styles.steppedFace}>
                <div>
                  <h2 id="host-title">{t.host.title}</h2>
                  <p>{t.host.hint}</p>
                </div>
                <div className={styles.hostActions}>
                  <Link href={`${roomPath}/nova`} className={`game-library-action ${styles.primary}`}>
                    <span>{t.host.button} <ArrowRight size={19} aria-hidden="true" /></span>
                  </Link>
                  <Link href={`${roomPath}/sady`} className={styles.setsLink}>
                    {t.create.manageSets}
                  </Link>
                  <a href="#mode-title" className={styles.setsLink}>
                    {trialText.try[locale]}
                  </a>
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>

      <section aria-labelledby="mode-title" className={`${styles.inner} ${styles.modes}`}>
        <h2 id="mode-title" tabIndex={-1} className={styles.modeHeading}>
          {t.create.mode}
        </h2>
        <ModeWorkshop locale={locale} roomPath={roomPath} />
      </section>
    </div>
  );
}
