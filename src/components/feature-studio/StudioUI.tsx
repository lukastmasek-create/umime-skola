"use client";

import type { ReactNode } from "react";
import { Check, Info, LockKeyhole, Sparkles } from "lucide-react";
import styles from "./FeatureStudio.module.css";

export function StudioPanel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`${styles.panel} ${className}`}>
    {children}
  </section>;
}

export function StudioButton({ children, onClick, variant = "secondary", disabled = false, type = "button", title, className = "" }: {
  children: ReactNode; onClick?: () => void; variant?: "primary" | "secondary" | "quiet" | "danger"; disabled?: boolean; type?: "button" | "submit"; title?: string; className?: string;
}) {
  return <button type={type} title={title} onClick={onClick} disabled={disabled} className={`${styles.button} ${styles[`button_${variant}`]} ${className}`}>
    {children}
  </button>;
}

export function StudioTag({ children, tone = "amber" }: { children: ReactNode; tone?: "amber" | "green" | "blue" | "muted" }) {
  return <span className={`${styles.tag} ${styles[`tag_${tone}`]}`}>{children}</span>;
}

export function StudioEmpty({ title, children, icon = "spark" }: { title: string; children: ReactNode; icon?: "spark" | "lock" | "check" }) {
  const Icon = icon === "lock" ? LockKeyhole : icon === "check" ? Check : Sparkles;
  return <div className={styles.empty}><span className={styles.emptyIcon}><Icon size={20} aria-hidden /></span><div><h3>{title}</h3><p>{children}</p></div></div>;
}

export function StudioCallout({ children, tone = "info" }: { children: ReactNode; tone?: "info" | "success" | "warning" }) {
  return <div className={`${styles.callout} ${styles[`callout_${tone}`]}`} role="note"><Info size={17} aria-hidden /><div>{children}</div></div>;
}

export function PixelStage({ scene, children, label }: { scene: string; children?: ReactNode; label: string }) {
  return <div className={`${styles.stage} ${styles[`stage_${scene}`]}`} role="img" aria-label={label}>
    <div className={styles.stageSky} aria-hidden />
    <div className={styles.stageHorizon} aria-hidden />
    <div className={styles.stageMidground} aria-hidden />
    <div className={styles.stageGround} aria-hidden />
    <span className={`${styles.pixelLantern} ${styles.lanternOne}`} aria-hidden />
    <span className={`${styles.pixelLantern} ${styles.lanternTwo}`} aria-hidden />
    <div className={styles.stageContent}>{children}</div>
    <span className={styles.stageCaption}>{label}</span>
  </div>;
}

export function FormField({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return <label className={styles.field}><span>{label}</span>{children}{hint && <small>{hint}</small>}</label>;
}

export function ProgressMeter({ value, max = 100, label, tone = "amber" }: { value: number; max?: number; label: string; tone?: "amber" | "green" | "blue" }) {
  const safe = Math.max(0, Math.min(100, max ? (value / max) * 100 : 0));
  return <div className={styles.meterWrap}>
    <div className={styles.meterMeta}><span>{label}</span><span>{Math.round(safe)} %</span></div>
    <div className={styles.meter} role="progressbar" aria-label={label} aria-valuenow={Math.round(safe)} aria-valuemin={0} aria-valuemax={100}><span className={styles[`meter_${tone}`]} style={{ width: `${safe}%` }} /></div>
  </div>;
}
