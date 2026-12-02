"use client";

import { AUTH_ROLES, type AuthRole } from "@/lib/auth-next";

export function AuthRolePicker({ label, labels, role, onPick }: {
  label: string;
  labels: readonly [string, string, string];
  role: AuthRole;
  onPick: (role: AuthRole) => void;
}) {
  const index = AUTH_ROLES.indexOf(role);
  return (
    <div
      className="lg-roles mb-5"
      role="radiogroup"
      aria-label={label}
      style={{ ["--i" as string]: index }}
      onKeyDown={(event) => {
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        const delta = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1
          : event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 0;
        if (!delta) return;
        const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="radio"]'));
        const current = buttons.findIndex((button) => button === event.target);
        if (current < 0) return;
        event.preventDefault();
        const next = (current + delta + AUTH_ROLES.length) % AUTH_ROLES.length;
        onPick(AUTH_ROLES[next]);
        buttons[next]?.focus();
      }}
    >
      <span className="lg-thumb" aria-hidden="true" />
      {AUTH_ROLES.map((key, i) => (
        <button key={key} type="button" role="radio" aria-checked={role === key} tabIndex={role === key ? 0 : -1} onClick={() => onPick(key)}>
          <span>{labels[i]}</span>
        </button>
      ))}
    </div>
  );
}
