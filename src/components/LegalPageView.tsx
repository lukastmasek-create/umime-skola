import { Fragment } from "react";
import { CONTACT_EMAIL, getLegalPage } from "@/i18n/legal";
import type { Locale } from "@/i18n/config";
import "./account-surfaces.css";
import "./public-info.css";
import { PageBackdrop } from "@/components/PageBackdrop";

const BADGE_COLORS = ["#ffc933", "#8fd0ff", "#7ee0b0", "#c9a8ff", "#ff8a6b"];

function linkContactEmail(text: string) {
  if (!text.includes(CONTACT_EMAIL)) return text;

  return text.split(CONTACT_EMAIL).map((part, index) => (
    <Fragment key={index}>
      {index > 0 && <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>}
      {part}
    </Fragment>
  ));
}

export function LegalPageView({ kind, locale }: { kind: "privacy" | "terms" | "cookies"; locale: Locale }) {
  const page = getLegalPage(kind, locale);
  return (
    <div className="info-screen legal-page site-page-content mx-auto max-w-3xl">
      <PageBackdrop variant="library" tone="dark" />
      <header className="legal-hero site-page-heading">
        <h1 className="mb-1 text-3xl font-bold" style={{ fontFamily: "var(--font-heading)" }}>
          {page.title}
        </h1>
        <p className="legal-updated">{page.updated}</p>
        <p className="legal-intro">{page.intro}</p>
      </header>

      <aside className="legal-summary" aria-labelledby="legal-summary-title">
        <h2 id="legal-summary-title">{page.summaryTitle}</h2>
        <ul>
          {page.summary.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </aside>

      <nav aria-label={page.tocTitle} className="legal-toc">
        {page.sections.map((s, i) => (
          <a key={s.h} href={`#sekce-${i + 1}`} className="sketch-chip">
            <span aria-hidden style={{ color: BADGE_COLORS[i % BADGE_COLORS.length] }}>{String(i + 1).padStart(2, "0")}</span>
            {s.h}
          </a>
        ))}
      </nav>

      <div className="space-y-5">
        {page.sections.map((s, i) => (
          <section key={s.h} id={`sekce-${i + 1}`} className="legal-card">
            <div className="legal-card-head">
              <span className="legal-badge" style={{ background: BADGE_COLORS[i % BADGE_COLORS.length] }} aria-hidden>
                {String(i + 1).padStart(2, "0")}
              </span>
              <h2>{s.h}</h2>
            </div>
            {s.p && <p>{linkContactEmail(s.p)}</p>}
            {s.list && (
              <ul className="legal-list">
                {s.list.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
            {s.table && (
                <div className="legal-table-wrap" tabIndex={0} role="region" aria-label={s.h}>
                <table className="legal-table">
                  <thead>
                    <tr>
                      {s.table.head.map((th) => (
                        <th key={th} scope="col">
                          {th}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {s.table.rows.map((row) => (
                      <tr key={row[0]}>
                        <th scope="row">{row[0]}</th>
                        {row.slice(1).map((cell, j) => (
                          <td key={`${row[0]}-${j}`}>{cell}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
