"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { getWardrobeText } from "@/i18n/sanctuary-wardrobe";
import type { Locale } from "@/i18n/config";
import "./wardrobe.css";

// Potvrzení při odchodu s neuloženým vzhledem: zavření šuplíku i přechod na jinou stránku.
export function ConfirmUnsaved({
  open,
  locale,
  busy = false,
  message,
  onSave,
  onDiscard,
  onContinue,
  onCloseAutoFocus,
}: {
  open: boolean;
  locale: Locale;
  busy?: boolean;
  message?: string | null;
  onSave: () => void;
  onDiscard: () => void;
  onContinue: () => void;
  onCloseAutoFocus?: (event: Event) => void;
}) {
  const w = getWardrobeText(locale);
  return (
    <Dialog.Root open={open} onOpenChange={(o) => { if (!o) onContinue(); }}>
      <Dialog.Portal container={typeof document !== "undefined" ? (document.querySelector(".profile-page.sx") as HTMLElement | null) : null}>
        <Dialog.Overlay className="wd-confirm-overlay" />
        <Dialog.Content
          className="wd-confirm sx-frame"
          data-tone="gold"
          inert={!open}
          aria-hidden={!open}
          aria-describedby="wd-confirm-desc"
          onCloseAutoFocus={onCloseAutoFocus}
        >
          <span className="sx-frame-sweep" aria-hidden="true" />
          <div className="sx-frame-body wd-confirm-body">
            <Dialog.Title className="sx-title">{w.confirmTitle}</Dialog.Title>
            <Dialog.Description id="wd-confirm-desc" className="sx-muted wd-confirm-copy">{w.confirmBody}</Dialog.Description>
            {message && <p className="sx-notice" data-kind="error" role="alert">{message}</p>}
            <div className="wd-confirm-actions">
              <button type="button" className="sx-btn" data-variant="primary" disabled={busy} aria-busy={busy} onClick={onSave}>
                {busy ? w.saving : w.confirmSave}
              </button>
              <button type="button" className="sx-btn" data-variant="ghost" disabled={busy} onClick={onDiscard}>{w.confirmDiscard}</button>
              <button type="button" className="sx-btn" data-variant="ghost" onClick={onContinue}>{w.confirmContinue}</button>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
