/**
 * GIS popup / FedCM cannot complete inside Cursor's embedded browser
 * (Electron). Detect that so we skip the Google button instead of
 * spamming Next's console-error overlay with [GSI_LOGGER] noise.
 */
export function isEmbeddedAuthBrowser(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent;
  return /\bCursor\//i.test(ua) || /\bElectron\//i.test(ua);
}

/** Next.dev overlays every console.error — filter Google's SDK logger. */
export function installGsiConsoleFilter(): () => void {
  if (typeof window === 'undefined') return () => undefined;

  const original = console.error.bind(console);
  console.error = (...args: unknown[]) => {
    const first = args[0];
    const text =
      typeof first === 'string'
        ? first
        : first instanceof Error
          ? first.message
          : String(first ?? '');
    if (text.includes('[GSI_LOGGER]')) return;
    original(...args);
  };

  return () => {
    console.error = original;
  };
}
