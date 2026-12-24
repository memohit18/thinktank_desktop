import {
  AUTH_SYNC_KEY,
  clearAuthTokens,
  getAccessToken,
  getRefreshToken,
  setAuthTokens,
} from '@/lib/auth/cookies';
import {
  handleSessionExpired,
  registerSessionExpiryCleanup,
} from '@/lib/auth/sessionExpiry';
import { extractRefreshTokens, type LoginResponse } from '@/lib/auth/types';
import {
  decodeTokenPayload,
  isAccessTokenValid,
  isRefreshTokenValid,
} from '@/lib/auth/token';

let refreshPromise: Promise<string | null> | null = null;
let refreshTimer: number | null = null;
let crossTabBound = false;

registerSessionExpiryCleanup(() => {
  clearRefreshTimer();
});

function isAuthEndpoint(url: string) {
  return (
    url.includes('/auth/login') ||
    url.includes('/auth/signup') ||
    url.includes('/auth/google') ||
    url.includes('/auth/refresh')
  );
}

/**
 * Only a real rejection ends the session. Server errors, timeouts and rate
 * limits are temporary, so the refresh cookie is kept for the next attempt.
 */
function isRefreshRejected(status: number) {
  return status >= 400 && status < 500 && status !== 408 && status !== 429;
}

/** True while a usable refresh cookie remains, even if a refresh just failed. */
export function hasStoredSession() {
  return isRefreshTokenValid(getRefreshToken());
}

export function clearRefreshTimer() {
  if (refreshTimer !== null) {
    window.clearTimeout(refreshTimer);
    refreshTimer = null;
  }
}

function bindCrossTabAuthSync() {
  if (typeof window === 'undefined' || crossTabBound) return;
  crossTabBound = true;

  window.addEventListener('storage', (event) => {
    if (event.key !== AUTH_SYNC_KEY) return;

    const accessToken = getAccessToken();
    if (isAccessTokenValid(accessToken)) {
      scheduleProactiveTokenRefresh();
      return;
    }

    // Another tab may have rotated refresh — try once without forcing logout.
    void refreshAccessToken({ redirectOnFailure: false }).then((token) => {
      if (token) scheduleProactiveTokenRefresh();
    });
  });
}

/**
 * Schedule refresh before access expiry without tight loops.
 * For short-lived access tokens, skew is half the remaining lifetime.
 */
export function scheduleProactiveTokenRefresh() {
  if (typeof window === 'undefined') return;

  bindCrossTabAuthSync();
  clearRefreshTimer();

  const accessToken = getAccessToken();
  const payload = accessToken ? decodeTokenPayload(accessToken) : null;

  if (!payload?.exp) return;

  const remainingMs = payload.exp * 1000 - Date.now();
  if (remainingMs <= 5_000) {
    void refreshAccessToken({
      redirectOnFailure: false,
      force: true,
    }).then((token) => {
      if (token) scheduleProactiveTokenRefresh();
    });
    return;
  }

  const skewMs = Math.min(60_000, Math.floor(remainingMs / 2));
  const delay = Math.max(1_000, remainingMs - skewMs);

  refreshTimer = window.setTimeout(() => {
    void refreshAccessToken({
      redirectOnFailure: false,
      force: true,
    }).then((token) => {
      if (token) scheduleProactiveTokenRefresh();
    });
  }, delay);
}

export async function refreshAccessToken(options?: {
  redirectOnFailure?: boolean;
  /** When true, refresh even if access JWT is still within grace (proactive). */
  force?: boolean;
}): Promise<string | null> {
  const redirectOnFailure = options?.redirectOnFailure !== false;
  const force = options?.force === true;

  // Another tab may already have a fresh access token (skip for proactive).
  if (!force) {
    const existingAccess = getAccessToken();
    if (isAccessTokenValid(existingAccess)) {
      return existingAccess ?? null;
    }
  }

  const refreshToken = getRefreshToken();

  if (!refreshToken || !isRefreshTokenValid(refreshToken)) {
    clearAuthTokens();
    clearRefreshTimer();
    if (redirectOnFailure) {
      handleSessionExpired({ reason: 'refresh_missing_or_expired' });
    }
    return null;
  }

  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    try {
      const response = await fetch('/api/auth/refresh', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refreshToken }),
      });

      if (!response.ok) {
        // Rotation race: another tab may have already refreshed and updated cookies.
        const racedAccess = getAccessToken();
        if (isAccessTokenValid(racedAccess)) {
          return racedAccess ?? null;
        }

        const latestRefresh = getRefreshToken();
        if (
          latestRefresh &&
          latestRefresh !== refreshToken &&
          isRefreshTokenValid(latestRefresh)
        ) {
          // Cookie was rotated elsewhere — retry once with the new refresh.
          const retry = await fetch('/api/auth/refresh', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refreshToken: latestRefresh }),
          });
          if (retry.ok) {
            const retryData = (await retry.json()) as LoginResponse;
            const tokens = extractRefreshTokens(retryData, latestRefresh);
            setAuthTokens(tokens.access, tokens.refresh);
            scheduleProactiveTokenRefresh();
            return tokens.access;
          }
        }

        if (!isRefreshRejected(response.status)) return null;

        clearAuthTokens();
        clearRefreshTimer();
        if (redirectOnFailure) {
          handleSessionExpired({ reason: 'refresh_rejected' });
        }
        return null;
      }

      const data = (await response.json()) as LoginResponse;
      const tokens = extractRefreshTokens(data, refreshToken);
      setAuthTokens(tokens.access, tokens.refresh);
      scheduleProactiveTokenRefresh();
      return tokens.access;
    } catch (error) {
      // Do not wipe a session if another tab already repaired cookies.
      const rescued = getAccessToken();
      if (isAccessTokenValid(rescued)) {
        return rescued ?? null;
      }

      if (process.env.NODE_ENV === 'development') {
        console.warn('[auth] refresh failed', error);
      }

      // Offline or unreadable response: stay signed in and retry on next use.
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

export async function getValidAccessToken() {
  const accessToken = getAccessToken();

  if (isAccessTokenValid(accessToken)) {
    return accessToken ?? null;
  }

  // prepareHeaders path: let apiSlice decide redirect after a failed retry.
  return refreshAccessToken({ redirectOnFailure: false });
}

export function shouldAttemptTokenRefresh(
  status: number | string | undefined,
  requestUrl: string,
) {
  return status === 401 && !isAuthEndpoint(requestUrl);
}

export async function authFetch(
  input: RequestInfo | URL,
  init: RequestInit = {},
) {
  const requestUrl = String(input);
  const headers = new Headers(init.headers);
  const accessToken = await getValidAccessToken();

  if (accessToken) {
    headers.set('Authorization', `Bearer ${accessToken}`);
  }

  let response = await fetch(input, { ...init, headers });

  if (shouldAttemptTokenRefresh(response.status, requestUrl)) {
    const refreshedToken = await refreshAccessToken();

    if (refreshedToken) {
      headers.set('Authorization', `Bearer ${refreshedToken}`);
      response = await fetch(input, { ...init, headers });
    }
  }

  return response;
}

export async function ensureValidSession() {
  return (await getValidAccessToken()) !== null || hasStoredSession();
}
