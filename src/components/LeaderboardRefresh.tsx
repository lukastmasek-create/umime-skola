"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { Locale } from "@/i18n/config";

export function LeaderboardRefresh({ locale }: { locale: Locale }) {
  const router = useRouter();
  const [auto, setAuto] = useState(true);
  const [pending, startTransition] = useTransition();
  const cs = locale === "cs";
  useEffect(() => {
    if (!auto) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) startTransition(() => router.refresh());
    }, 75_000);
    return () => window.clearInterval(timer);
  }, [auto, router]);
  return <div className="arena-refresh">
    <span aria-live="polite">{pending ? (cs ? "Obnovuji…" : "Refreshing…") : auto ? (cs ? "Automatická obnova každých 75 s" : "Refreshes every 75 seconds while visible") : (cs ? "Automatická obnova vypnuta" : "Automatic refresh paused")}</span>
    <button type="button" className="arena-control" aria-disabled={pending} onClick={() => { if (!pending) startTransition(() => router.refresh()); }}>{cs ? "Obnovit" : "Refresh"}</button>
    <button type="button" className="arena-control" aria-pressed={auto} onClick={() => setAuto(v => !v)}>{auto ? (cs ? "Pozastavit" : "Pause") : (cs ? "Pokračovat" : "Resume")}</button>
  </div>;
}
