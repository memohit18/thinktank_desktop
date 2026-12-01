import { clearAuthTokens } from '@/lib/auth/cookies';

export const SESSION_EXPIRED_EVENT = 'veyron:session-expired';

let redirecting = false;
let expiryCleanup: (() => void) | null = null;

function isAuthPage(pathname: string) {
  return pathname === '/' || pathname === '/signup';
}

/** Optional cleanup hook (e.g. clear proactive refresh timer). */
export function registerSessionExpiryCleanup(cleanup: () => void) {
  expiryCleanup = cleanup;
}

/**
 * Central session-expiry handler.
 * Clears cookies and hard-redirects to login so proxy/layout re-evaluate.
 * Safe to call repeatedly (deduped).
 */
export function handleSessionExpired(options?: {
  redirectPath?: string;
  reason?: string;
}) {
  if (typeof window === 'undefined') return;
  if (redirecting) return;

  clearAuthTokens();
  expiryCleanup?.();

  window.dispatchEvent(
    new CustomEvent(SESSION_EXPIRED_EVENT, {
      detail: { reason: options?.reason ?? 'unauthorized' },
    }),
  );

  const { pathname, search } = window.location;
  if (isAuthPage(pathname)) return;

  const redirectPath =
    options?.redirectPath ?? (`${pathname}${search || ''}` || '/dashboard');

  redirecting = true;
  const loginUrl = `/?redirect=${encodeURIComponent(redirectPath)}`;
  window.location.assign(loginUrl);
}

export function resetSessionExpiryGate() {
  redirecting = false;
}
