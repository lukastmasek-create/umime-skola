import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { getProTabsText } from "@/i18n/pro-tabs";
import { getProToolsText } from "@/i18n/pro-tools";
import { featuresForTab, type ProTab } from "@/lib/pro-tools/features";
import { SpaceShell } from "@/components/SpaceShell";
import { ProTabs } from "@/components/pro/ProTabs";
import { ProToolPile } from "@/components/pro/ProToolPile";
import { SchoolShopCards } from "@/components/pro/SchoolShopCards";

// Obsah samostatné stránky záložky Rodina nebo Škola.
// Škola ukazuje všech 11 školních nástrojů (stejné karty jako v Obchodu), Rodina jednu kartu za nástroj.
export function ProTabView({ locale, tab }: { locale: Locale; tab: Exclude<ProTab, "pro"> }) {
  const t = getProTabsText(locale);
  const tools = getProToolsText(locale);
  return (
    <SpaceShell scene={tab === "rodina" ? "learning-trail" : "scholars-studio"} title={t.tabs[tab]} subtitle={t.tabText[tab]} wide className="pro-tab-page">
      <ProTabs locale={locale} active={tab} />
      {locale === "cs" && tab === "rodina" && (
        <aside className="card mb-5 space-y-2 p-5">
          <h2 className="font-bold">Než připojíte dítě</h2>
          <p>Dítě mladší 15 let potřebuje souhlas rodiče nebo zákonného zástupce. Pozvánku sdílejte pouze v rodině. Rodinný přehled spravuje plátce s aktivním tarifem Rodina.</p>
          <p>Rodina stojí 400 Kč měsíčně nebo 4 000 Kč ročně. Platba je ukázková. <Link className="underline" href="/cs/pro">Porovnat tarify</Link> · <Link className="underline" href="/cs/ochrana-soukromi">Ochrana soukromí</Link></p>
        </aside>
      )}
      {tab === "skola" ? <SchoolShopCards locale={locale} /> : <ProToolPile locale={locale} slugs={featuresForTab(tab)} />}
      <p className="mt-6 text-sm text-[var(--muted)]">{tools.toolsHint}</p>
    </SpaceShell>
  );
}
