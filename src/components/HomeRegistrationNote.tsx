"use client";

import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { useAccount } from "@/lib/use-account";

export function HomeRegistrationNote({ locale, hint, linkLabel }: {
  locale: Locale;
  hint: string;
  linkLabel: string;
}) {
  const [account] = useAccount();
  if (account?.loggedIn) return null;
  const visible = account?.loggedIn === false;

  // Reserve the actual translated text's wrapped height while the guest check runs.
  return (
    <p className={visible ? "hero-in home-hero-note" : "home-hero-note"} inert={!visible} style={{
      ["--d" as string]: "0.37s",
      visibility: visible ? undefined : "hidden",
    }}>
      {hint}{" "}
      <Link href={`/${locale}/registrace`} className="home-hero-register">
        {linkLabel}
      </Link>
    </p>
  );
}
