"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type CSSProperties, type FormEvent } from "react";
import { getLiveText } from "@/i18n/live";
import { tr8, type Locale } from "@/i18n/config";
import { isSyncMode, MODES } from "@/lib/live/logic";
import { MODE_ACCENT } from "./shared";
import styles from "./LiveHome.module.css";

const paced = tr8("Vlastní tempo", "Own pace", "Eigenes Tempo", "Свой темп", "Власний темп", "自分のペース", "Ritmo propio", "À son rythme");
const together = tr8("Společná kola", "Shared rounds", "Gemeinsame Runden", "Общие раунды", "Спільні раунди", "同時ラウンド", "Rondas en grupo", "Manches communes");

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
    <div className={`refresh-live-home ${styles.home}`}>
      <div className={styles.hero}>
        <picture className={styles.backdrop} aria-hidden="true">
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
            <form onSubmit={submit} aria-labelledby="join-title">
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
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  inputMode="numeric"
                  autoComplete="off"
                  enterKeyHint="go"
                  aria-describedby="join-hint"
                  placeholder="000000"
                />
              </div>
              <button type="submit" disabled={pin.length !== 6} className="game-library-action game-library-action-gold">
                <span>{t.join.button} <span aria-hidden>→</span></span>
              </button>
            </form>

            <section aria-labelledby="host-title" className={styles.host}>
              <div>
                <h2 id="host-title">{t.host.title}</h2>
                <p>{t.host.hint}</p>
              </div>
              <div className={styles.hostActions}>
                <Link href={`${roomPath}/nova`} className="game-library-action game-library-action-violet">
                  <span>{t.host.button} <span aria-hidden>→</span></span>
                </Link>
                <Link href={`${roomPath}/sady`} className={styles.setsLink}>
                  {t.create.manageSets} <span aria-hidden>↗</span>
                </Link>
              </div>
            </section>
          </div>
        </div>
      </div>

      <section aria-labelledby="mode-title" className={`${styles.inner} ${styles.modes}`}>
        <h2 id="mode-title">{t.create.mode}</h2>
        <ul>
          {MODES.map((mode) => (
            <li key={mode} style={{ "--mode": MODE_ACCENT[mode] } as CSSProperties}>
              <Link href={`${roomPath}/nova?mode=${mode}`} className="refresh-mode-link">
                <div className="refresh-mode-art" aria-hidden>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/arena/emblem-${mode.toLowerCase()}.webp`} alt="" width={80} height={80} loading="lazy" decoding="async" />
                </div>
                <div className="refresh-mode-copy">
                  <p className="refresh-mode-meta">{(isSyncMode(mode) ? together : paced)[locale]}</p>
                  <h3>{t.create.modes[mode].name}</h3>
                  <p>{t.create.modes[mode].description}</p>
                  <span className="refresh-mode-action">{t.host.button} <span aria-hidden>→</span></span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
