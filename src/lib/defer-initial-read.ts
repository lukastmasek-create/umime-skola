// Skip a superseded mount (including Strict Mode's first pass) before starting
// a request. Callers still own cancellation once the request is in flight.
export function deferInitialRead(read: () => void) {
  let cancelled = false;
  void Promise.resolve().then(() => {
    if (!cancelled) read();
  });
  return () => { cancelled = true; };
}
