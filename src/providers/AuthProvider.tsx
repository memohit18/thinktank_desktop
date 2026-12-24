'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { getAccessToken, getRefreshToken } from '@/lib/auth/cookies';
import { isAccessTokenValid, isRefreshTokenValid } from '@/lib/auth/token';
import {
  ensureValidSession,
  hasStoredSession,
  refreshAccessToken,
  scheduleProactiveTokenRefresh,
} from '@/lib/auth/refreshToken';
import {
  SESSION_EXPIRED_EVENT,
  resetSessionExpiryGate,
} from '@/lib/auth/sessionExpiry';

type AuthStatus = 'loading' | 'authenticated' | 'anonymous';

type AuthContextValue = {
  status: AuthStatus;
  isAuthenticated: boolean;
  isLoading: boolean;
  ensureSession: () => Promise<boolean>;
  refreshSession: () => Promise<boolean>;
  syncSessionFromCookies: () => boolean;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('loading');

  const refreshSession = useCallback(async () => {
    const token = await refreshAccessToken({ redirectOnFailure: false });
    const hasSession = token !== null || hasStoredSession();
    setStatus(hasSession ? 'authenticated' : 'anonymous');
    if (token) scheduleProactiveTokenRefresh();
    return hasSession;
  }, []);

  const ensureSession = useCallback(async () => {
    const hasSession = await ensureValidSession();
    setStatus(hasSession ? 'authenticated' : 'anonymous');
    return hasSession;
  }, []);

  const syncSessionFromCookies = useCallback(() => {
    const accessToken = getAccessToken();
    const refreshToken = getRefreshToken();
    const hasSession =
      isAccessTokenValid(accessToken) || isRefreshTokenValid(refreshToken);

    setStatus(hasSession ? 'authenticated' : 'anonymous');
    return hasSession;
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      resetSessionExpiryGate();
      const accessToken = getAccessToken();
      const refreshToken = getRefreshToken();

      // No refresh cookie → truly logged out.
      if (!refreshToken || !isRefreshTokenValid(refreshToken)) {
        if (!cancelled) setStatus('anonymous');
        return;
      }

      // Access still good → authenticated; still schedule proactive refresh.
      if (isAccessTokenValid(accessToken)) {
        if (!cancelled) {
          setStatus('authenticated');
          scheduleProactiveTokenRefresh();
        }
        return;
      }

      // Access expired / missing → use auth-service POST /auth/refresh.
      const token = await refreshAccessToken({ redirectOnFailure: false });
      // Offline or a server error: stay signed in; API calls retry the refresh.
      const hasSession = token !== null || hasStoredSession();

      if (cancelled) return;

      setStatus(hasSession ? 'authenticated' : 'anonymous');

      if (token) {
        scheduleProactiveTokenRefresh();
      }
    }

    void bootstrap();

    const onSessionExpired = () => {
      if (!cancelled) setStatus('anonymous');
    };
    window.addEventListener(SESSION_EXPIRED_EVENT, onSessionExpired);

    return () => {
      cancelled = true;
      window.removeEventListener(SESSION_EXPIRED_EVENT, onSessionExpired);
    };
  }, []);

  const value = useMemo(
    () => ({
      status,
      isAuthenticated: status === 'authenticated',
      isLoading: status === 'loading',
      ensureSession,
      refreshSession,
      syncSessionFromCookies,
    }),
    [status, ensureSession, refreshSession, syncSessionFromCookies],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }

  return context;
}

export default AuthProvider;
