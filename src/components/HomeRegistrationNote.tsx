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
  if (account?.loggedIn !== false) return null;

  return (
    <p className="hero-in home-hero-note" style={{ ["--d" as string]: "0.37s" }}>
      {hint}{" "}
      <Link href={`/${locale}/registrace`} className="home-hero-register">
        {linkLabel}
      </Link>
    </p>
  );
}
