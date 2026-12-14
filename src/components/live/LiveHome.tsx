"use client";

import { ArrowRight, ArrowUpRight, Gamepad2, KeyRound, Play } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { getLiveText } from "@/i18n/live";
import type { Locale } from "@/i18n/config";
import { trialText } from "./mode-copy";
import { ModeWorkshop } from "./ModeWorkshop";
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
                <div className={styles.panelHeading}>
                  <span className={styles.panelIcon} aria-hidden="true"><KeyRound size={25} /></span>
                  <div>
                    <h2 id="join-title">{t.join.title}</h2>
                    <p id="join-hint">{t.join.hint}</p>
                  </div>
                </div>
                <div className={styles.field}>
                  <label htmlFor="live-pin">{t.join.pin}</label>
                  <input
                    id="live-pin"
                    name="pin"
                    type="text"
                    value={pin}
                    onChange={(e) => {
                      const ascii = e.target.value.replace(/[０-９]/g, (digit) => String(digit.charCodeAt(0) - 0xff10));
                      setPin(ascii.replace(/\D/g, "").slice(0, 6));
                    }}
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
                <div className={styles.panelHeading}>
                  <span className={styles.panelIcon} aria-hidden="true"><Play size={25} /></span>
                  <div>
                    <h2 id="host-title">{t.host.title}</h2>
                    <p>{t.host.hint}</p>
                  </div>
                </div>
                <div className={styles.hostActions}>
                  <Link href={`${roomPath}/nova`} className={`game-library-action ${styles.primary}`}>
                    <span>{t.host.button} <ArrowRight size={19} aria-hidden="true" /></span>
                  </Link>
                  <Link href={`${roomPath}/sady`} className={styles.setsLink}>
                    {t.create.manageSets} <ArrowUpRight size={16} aria-hidden="true" />
                  </Link>
                  <a href="#mode-title" className={styles.setsLink}>
                    {trialText.try[locale]} <Gamepad2 size={18} aria-hidden="true" />
                  </a>
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>

      <section aria-labelledby="mode-title" className={`${styles.inner} ${styles.modes}`}>
        <h2 id="mode-title" tabIndex={-1} className={styles.modeHeading}>
          <Gamepad2 aria-hidden="true" size={26} />
          {t.create.mode}
        </h2>
        <ModeWorkshop locale={locale} roomPath={roomPath} />
      </section>
    </div>
  );
}
