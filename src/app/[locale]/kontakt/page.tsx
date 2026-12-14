import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContactForm } from "@/components/ContactForm";
import { getContactText } from "@/i18n/contact";
import { isLocale, type Locale } from "@/i18n/config";
import { auth } from "@/lib/auth";
import { topicFromQuery } from "@/lib/contact";
import { pageMetadata } from "@/lib/seo";
import { PageBackdrop } from "@/components/PageBackdrop";
import "@/components/public-info.css";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getContactText(locale);
  return pageMetadata(locale, "/kontakt", t.title, t.subtitle);
}

export default async function ContactPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ tema?: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { tema } = await searchParams;
  const t = getContactText(locale as Locale);
  const initial = topicFromQuery(tema);

  // Přihlášenému předvyplníme jméno a e-mail; bez databáze/přihlášení formulář funguje taky.
  let name = "";
  let email = "";
  try {
    const session = await auth();
    name = session?.user?.name ?? "";
    email = session?.user?.email ?? "";
  } catch {
    /* přihlášení není pro formulář nutné */
  }

  return (
    <div className="info-screen contact-page site-page-content mx-auto max-w-3xl">
      <PageBackdrop variant="meadow-dawn" tone="dark" />
      <header className="site-page-heading">
        <h1>{t.title}</h1>
        <p>{t.subtitle}</p>
      </header>
      <ContactForm locale={locale as Locale} initialCategory={initial.category} initialTopic={initial.topic} defaultName={name} defaultEmail={email} />
    </div>
  );
}
