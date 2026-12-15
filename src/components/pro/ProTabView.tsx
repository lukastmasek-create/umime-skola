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
      {tab === "skola" ? <SchoolShopCards locale={locale} /> : <ProToolPile locale={locale} slugs={featuresForTab(tab)} />}
      <p className="mt-6 text-sm text-[var(--muted)]">{tools.toolsHint}</p>
    </SpaceShell>
  );
}
