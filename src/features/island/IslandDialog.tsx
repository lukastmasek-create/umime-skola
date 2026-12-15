"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { IslandIcon, type IslandIconName } from "./IslandIcon";
import { UI } from "./ui-text";

export function IslandDialog({ title, icon, open, onClose, children }: { title: string; icon: IslandIconName; open: boolean; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  // An immediate reduced-motion unmount can bypass the open-state effect.
  // Close the native dialog first so it still restores the original focus.
  useLayoutEffect(() => {
    const dialog = ref.current;
    return () => { if (dialog?.open) dialog.close(); };
  }, []);

  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) dialog.showModal();
      titleRef.current?.focus({ preventScroll: true });
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open, title]);

  return (
    <dialog ref={ref} className="island-dialog" aria-labelledby="island-place-title" onClose={(event) => { if (open && !event.currentTarget.open) onClose(); }} onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
      <div className="island-dialog-content">
        <header className="island-dialog-head">
          <div className="island-dialog-symbol"><IslandIcon name={icon} size={27} /></div>
          <h2 ref={titleRef} id="island-place-title" tabIndex={-1}>{title}</h2>
          <button type="button" className="island-icon-button" onClick={() => ref.current?.close()} aria-label={UI.locationClose}><IslandIcon name="close" /></button>
        </header>
        <div className="island-dialog-body">{children}</div>
      </div>
    </dialog>
  );
}
