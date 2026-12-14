"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, CloudOff, LoaderCircle, LockKeyhole, RotateCcw, ShieldCheck } from "lucide-react";
import type { FeatureId } from "@/lib/feature-studio/types";
import { ANALYTICS_FEATURES, FEATURE_BY_ID } from "@/lib/feature-studio/features";
import { useFeatureState } from "./useFeatureState";
import { FeatureSections } from "./sections/FeatureSections";
import { StudioButton, StudioCallout, StudioPanel, StudioTag, PixelStage } from "./StudioUI";
import styles from "./FeatureStudio.module.css";

type AnalyticsData = Record<string, unknown> & { loggedIn?: boolean; error?: string; stats?: Record<string, unknown>; profile?: Record<string, unknown>; events?: unknown[] };

function StatusLabel({ status, lastSaved, onRetry }: { status: string; lastSaved: string | null; onRetry: () => void }) {
  if (status === "loading") return <span className={styles.status}><LoaderCircle size={14} className="animate-spin" aria-hidden /> Načítám soukromá data</span>;
  if (status === "saving") return <span className={styles.status}><LoaderCircle size={14} className="animate-spin" aria-hidden /> Ukládám</span>;
  if (status === "saved") return <span className={styles.status}><span className={styles.statusDot} aria-hidden /> Uloženo na účtu{lastSaved ? ` · ${new Date(lastSaved).toLocaleTimeString("cs-CZ", { hour: "2-digit", minute: "2-digit" })}` : ""}</span>;
  if (status === "local") return <span className={styles.status}><CheckCircle2 size={14} aria-hidden /> Uloženo v tomto prohlížeči</span>;
  if (status === "offline") return <span className={styles.status}><CloudOff size={14} aria-hidden /> Změny čekají na spojení <button onClick={onRetry} className={styles.statusRetry}>Zkusit znovu</button></span>;
  if (status === "error") return <span className={styles.status}><CloudOff size={14} aria-hidden /> Ukládání není dostupné <button onClick={onRetry} className={styles.statusRetry}>Načíst znovu</button></span>;
  return <span className={styles.status}><LockKeyhole size={14} aria-hidden /> Soukromý prostor</span>;
}

export function FeatureStudio({ feature, locale = "cs" }: { feature: FeatureId; locale?: string }) {
  const meta = FEATURE_BY_ID[feature];
  const persisted = useFeatureState(feature);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(ANALYTICS_FEATURES.has(feature));
  const [analyticsError, setAnalyticsError] = useState(false);

  const loadAnalytics = useCallback(async () => {
    if (!ANALYTICS_FEATURES.has(feature)) return;
    await Promise.resolve();
    setAnalyticsLoading(true);
    setAnalyticsError(false);
    try {
      const response = await fetch("/api/learning-studio/analytics", { cache: "no-store" });
      const data = await response.json().catch(() => ({})) as AnalyticsData;
      if (!response.ok) throw new Error(data.error ?? "analytics-error");
      setAnalytics(data);
    } catch {
      setAnalyticsError(true);
    } finally {
      setAnalyticsLoading(false);
    }
  }, [feature]);

  useEffect(() => {
    const timer = window.setTimeout(() => { void loadAnalytics(); }, 0);
    return () => window.clearTimeout(timer);
  }, [loadAnalytics]);

  const signInUrl = `/${locale}/prihlaseni?next=${encodeURIComponent(`/${locale}/${feature}`)}`;
  const needsGate = meta.requiresAccount && persisted.remote && ["guest", "error"].includes(persisted.status);

  const isPublic = !meta.requiresAccount;

  return <div className={isPublic ? `${styles.root} ${styles.publicRoot}` : styles.root}>
    <header className={styles.hero}>
      <div className={styles.heroInner}>
        <div className={styles.heroTop}>
          <div className={styles.eyebrow}><span className={styles.pixelMark} aria-hidden />{meta.area} <span aria-hidden>·</span> Samostatný nástroj</div>
          <StatusLabel status={persisted.status} lastSaved={persisted.lastSaved} onRetry={persisted.retry} />
        </div>
        <div className={styles.heroLead}>
          <div>
            <h1>{meta.title}</h1>
            <p className={styles.heroDescription}>{meta.description}</p>
            <div className={styles.heroMeta}>
              <StudioTag tone="amber">{meta.kicker}</StudioTag>
              {meta.requiresAccount && <StudioTag tone="blue"><ShieldCheck size={13} aria-hidden /> Soukromé · přihlášení</StudioTag>}
              {meta.staffOnly && <StudioTag tone="muted">Omezeno na ověřené účty učitelů a správců</StudioTag>}
            </div>
          </div>
          <div className={styles.heroScene} aria-hidden={isPublic || undefined}>
            <PixelStage scene={meta.scene} label={meta.title}>
              {!isPublic && <div className={styles.sceneCaptionCopy} aria-hidden>{meta.kicker}</div>}
            </PixelStage>
          </div>
        </div>
      </div>
    </header>

    <div className={styles.main}>
      {needsGate ? (
        <StudioPanel className={styles.accessGate}>
          <StudioCallout tone={persisted.status === "error" ? "warning" : "info"}>
            {persisted.status === "error"
              ? "Soukromá data se nepodařilo načíst. Z bezpečnostních důvodů se neotevře prázdný sešit, který by mohl přepsat uloženou práci. Zkus načtení znovu."
              : <span className="login-prompt-text">Tento pracovní prostor obsahuje soukromá data a ukládá se k uživatelskému účtu. Přihlas se, abys otevřel/a pouze své vlastní záznamy.</span>}
          </StudioCallout>
          <div className={styles.gateActions}>
            {persisted.status === "error" ? <StudioButton variant="primary" onClick={persisted.retry}><RotateCcw size={16} aria-hidden /> Zkusit znovu</StudioButton> : <Link className="login-prompt-action" href={signInUrl}>Přihlásit se bezpečně <ArrowUpRight size={15} aria-hidden /></Link>}
            <span className={styles.smallText}>Přímá adresa nenahrazuje ověření přístupu; obsah čte server jen pro přihlášeného vlastníka.</span>
          </div>
        </StudioPanel>
      ) : persisted.remote && persisted.status === "loading" ? (
        <StudioPanel className={styles.loadingPanel} aria-live="polite"><LoaderCircle size={20} className="animate-spin" aria-hidden /> Ověřuji účet a načítám soukromý pracovní prostor…</StudioPanel>
      ) : (
        <FeatureSections
          feature={feature}
          locale={locale}
          state={persisted.state}
          update={persisted.update}
          saveNow={persisted.saveNow}
          status={persisted.status}
          loggedIn={persisted.loggedIn}
          analytics={analytics as never}
          analyticsLoading={analyticsLoading}
          analyticsError={analyticsError}
          onAnalyticsRetry={() => void loadAnalytics()}
          signInUrl={signInUrl}
        />
      )}
      <div className={styles.featureFooter}>
        <span>Samostatná testovací stránka · není přidána do hlavní navigace</span>
        <span>{meta.requiresAccount ? "Osobní obsah se neposílá do veřejné navigace ani do sitemap." : "Historie a veřejné materiály se zobrazují pouze podle dostupných podkladů."}</span>
      </div>
    </div>
  </div>;
}
