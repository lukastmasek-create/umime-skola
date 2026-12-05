"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { IslandIcon, type IslandIconName } from "./IslandIcon";
import { UI } from "./ui-text";

export function IslandDialog({ title, icon, onClose, children }: { title: string; icon: IslandIconName; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (!dialog) return;
    dialog.showModal();
    return () => {
      dialog.close();
      if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => { titleRef.current?.focus({ preventScroll: true }); }, [title]);

  return (
    <dialog ref={ref} className="island-dialog" aria-labelledby="island-place-title" onCancel={(event) => { event.preventDefault(); onClose(); }} onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="island-dialog-content">
        <header className="island-dialog-head">
          <div className="island-dialog-symbol"><IslandIcon name={icon} size={27} /></div>
          <h2 ref={titleRef} id="island-place-title" tabIndex={-1}>{title}</h2>
          <button type="button" className="island-icon-button" onClick={onClose} aria-label={UI.locationClose}><IslandIcon name="close" /></button>
        </header>
        <div className="island-dialog-body">{children}</div>
      </div>
    </dialog>
  );
}
