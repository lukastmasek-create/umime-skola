const KEY = "ush:keyboard-shortcuts";
const CHANGE = "ush:keyboard-shortcuts-change";
let sessionOverride: boolean | undefined;

export function getShortcutsEnabled(): boolean {
  if (sessionOverride !== undefined) return sessionOverride;
  try {
    return window.localStorage.getItem(KEY) !== "off";
  } catch {
    return true;
  }
}

export function subscribeToShortcutsChange(notify: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === KEY || event.key === null) notify();
  }
  window.addEventListener("storage", onStorage);
  window.addEventListener(CHANGE, notify);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(CHANGE, notify);
  };
}

export function setShortcutsEnabled(enabled: boolean) {
  try {
    if (enabled) window.localStorage.removeItem(KEY);
    else window.localStorage.setItem(KEY, "off");
    sessionOverride = undefined;
  } catch {
    sessionOverride = enabled;
  }
  window.dispatchEvent(new Event(CHANGE));
}
