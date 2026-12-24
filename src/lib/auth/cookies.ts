import Cookies from 'js-cookie';
import { AI_CONVERSATION_STORAGE_KEY } from '@/lib/fitness/coach/constants';
import { cookieExpiryFromToken } from '@/lib/auth/token';

export const ACCESS_TOKEN_KEY = 'accessToken';
export const REFRESH_TOKEN_KEY = 'refreshToken';
export const AUTH_SYNC_KEY = 'veyron:auth-tokens-updated';

const cookieOptions: Cookies.CookieAttributes = {
  path: '/',
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
};

function broadcastAuthUpdate() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(AUTH_SYNC_KEY, String(Date.now()));
  } catch {
    // private mode / disabled storage — ignore
  }
}

export function setAuthTokens(accessToken: string, refreshToken: string) {
  Cookies.set(ACCESS_TOKEN_KEY, accessToken, {
    ...cookieOptions,
    expires: cookieExpiryFromToken(accessToken, 1),
  });
  Cookies.set(REFRESH_TOKEN_KEY, refreshToken, {
    ...cookieOptions,
    expires: cookieExpiryFromToken(refreshToken, 30),
  });
  broadcastAuthUpdate();
}

export function getAccessToken() {
  return Cookies.get(ACCESS_TOKEN_KEY);
}

export function getRefreshToken() {
  return Cookies.get(REFRESH_TOKEN_KEY);
}

export function clearAuthTokens() {
  Cookies.remove(ACCESS_TOKEN_KEY, { path: '/' });
  Cookies.remove(REFRESH_TOKEN_KEY, { path: '/' });
  // The coach chat is personal: never leave it for the next person to sign in.
  try {
    window.localStorage.removeItem(AI_CONVERSATION_STORAGE_KEY);
  } catch {
    // private mode / disabled storage — ignore
  }
  broadcastAuthUpdate();
}
