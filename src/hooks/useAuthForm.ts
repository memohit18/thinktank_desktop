'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { type FormEvent, useEffect, useState } from 'react';
import { useToast } from '@/components/ui/Toast';
import { useAuth } from '@/providers/AuthProvider';
import { getRefreshToken, setAuthTokens } from '@/lib/auth/cookies';
import {
  refreshAccessToken,
  scheduleProactiveTokenRefresh,
} from '@/lib/auth/refreshToken';
import { isRefreshTokenValid } from '@/lib/auth/token';
import { extractAuthTokens } from '@/lib/auth/types';
import {
  useGoogleLoginMutation,
  useGoogleSignupMutation,
  useLoginMutation,
  useSignupMutation,
} from '@/lib/services/authApi';
import { getApiErrorMessage } from '@/lib/services/getApiErrorMessage';

/** Tokens arrived, but the browser refused to store the login cookies. */
class SessionNotSavedError extends Error {}

function getAuthErrorMessage(error: unknown, fallback: string) {
  if (error instanceof SessionNotSavedError) {
    return 'Your browser didn’t save the login. Check that cookies are allowed and the address starts with https://, then try again.';
  }
  return getApiErrorMessage(error, fallback);
}

type UseAuthFormOptions = {
  /** Also show errors as a toast. Off where the form itself reacts to them. */
  toastErrors?: boolean;
  /** Runs after sign-in, before leaving for `path`. Replaces the toast. */
  onSuccess?: (path: string) => Promise<void>;
};

/** Sign in, sign up and session restore, shared by the desktop and phone forms. */
export function useAuthForm({
  toastErrors = true,
  onSuccess,
}: UseAuthFormOptions = {}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();
  const { syncSessionFromCookies } = useAuth();
  const [login, { isLoading: isLoggingIn }] = useLoginMutation();
  const [signup, { isLoading: isSigningUp }] = useSignupMutation();
  const [googleLogin, { isLoading: isGoogleLoggingIn }] =
    useGoogleLoginMutation();
  const [googleSignup, { isLoading: isGoogleSigningUp }] =
    useGoogleSignupMutation();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRestoringSession, setIsRestoringSession] = useState(false);
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const redirectTo = searchParams.get('redirect') || '/dashboard';

  useEffect(() => {
    if (searchParams.get('mode') === 'signup') {
      setMode('signup');
    }
  }, [searchParams]);

  // If access expired but refresh cookie is still valid, restore via
  // auth-service POST /auth/refresh and bounce back to the redirect target.
  useEffect(() => {
    let cancelled = false;

    async function restoreFromRefreshCookie() {
      const refreshToken = getRefreshToken();
      if (!refreshToken || !isRefreshTokenValid(refreshToken)) return;

      setIsRestoringSession(true);
      const access = await refreshAccessToken({ redirectOnFailure: false });
      if (cancelled) return;

      if (!access) {
        setIsRestoringSession(false);
        return;
      }

      scheduleProactiveTokenRefresh();
      syncSessionFromCookies();
      router.replace(redirectTo);
    }

    void restoreFromRefreshCookie();
    return () => {
      cancelled = true;
    };
  }, [router, redirectTo, syncSessionFromCookies]);

  function showError(message: string) {
    setErrorMessage(message);
    if (toastErrors) showToast(message, 'error');
  }

  /** Leaves for the app, after the caller's success animation if it has one. */
  async function finish(message: string, path: string) {
    router.prefetch(path);
    if (onSuccess) await onSuccess(path);
    else showToast(message);
    router.push(path);
  }

  function startSession(tokens: { access: string; refresh: string }) {
    setAuthTokens(tokens.access, tokens.refresh);
    // Reads the cookies back; without them the redirect bounces to this page.
    if (!syncSessionFromCookies()) throw new SessionNotSavedError();
    scheduleProactiveTokenRefresh();
  }

  async function handleLoginSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting || isLoggingIn) return;

    setIsSubmitting(true);
    setErrorMessage('');

    try {
      const response = await login({ email, password }).unwrap();
      const tokens = extractAuthTokens(response);

      startSession(tokens);
      await finish('Login successful!', redirectTo);
    } catch (error) {
      const message = getAuthErrorMessage(
        error,
        'Login failed. Please check your credentials and try again.',
      );

      showError(message);
      setIsSubmitting(false);
    }
  }

  async function handleSignupSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting || isSigningUp) return;

    setErrorMessage('');

    if (password !== confirmPassword) {
      const message = 'Passwords do not match.';
      showError(message);
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await signup({
        name: name.trim(),
        email: email.trim(),
        password,
      }).unwrap();

      try {
        const tokens = extractAuthTokens(response);
        startSession(tokens);
        await finish('Account created successfully!', '/dashboard');
        return;
      } catch (error) {
        if (error instanceof SessionNotSavedError) throw error;
        showToast('Account created! Please sign in with your credentials.');
        setMode('login');
        setPassword('');
        setConfirmPassword('');
        setIsSubmitting(false);
      }
    } catch (error) {
      const message = getAuthErrorMessage(
        error,
        'Sign up failed. Please check your details and try again.',
      );

      showError(message);
      setIsSubmitting(false);
    }
  }

  async function completeGoogleSession(
    idToken: string,
    successMessage: string,
  ) {
    const response = await googleLogin({ idToken }).unwrap();
    const tokens = extractAuthTokens(response);

    startSession(tokens);
    await finish(successMessage, redirectTo);
  }

  async function handleGoogleSuccess(idToken: string) {
    if (
      isSubmitting ||
      isLoggingIn ||
      isSigningUp ||
      isGoogleLoggingIn ||
      isGoogleSigningUp
    ) {
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');

    try {
      if (mode === 'signup') {
        await googleSignup({ idToken }).unwrap();
        await completeGoogleSession(idToken, 'Account created successfully!');
        return;
      }

      await completeGoogleSession(idToken, 'Login successful!');
    } catch (error) {
      const message = getAuthErrorMessage(
        error,
        mode === 'signup'
          ? 'Google sign up failed. Please try again.'
          : 'Google sign in failed. Please try again.',
      );

      showError(message);
      setIsSubmitting(false);
    }
  }

  function handleGoogleError() {
    const message =
      'Google sign-in isn’t available in this preview. Use email here, or open http://localhost:3000 in Chrome/Safari.';
    showError(message);
  }

  const isBusy =
    isSubmitting ||
    isLoggingIn ||
    isSigningUp ||
    isGoogleLoggingIn ||
    isGoogleSigningUp ||
    isRestoringSession;

  return {
    mode,
    setMode,
    name,
    setName,
    email,
    setEmail,
    password,
    setPassword,
    confirmPassword,
    setConfirmPassword,
    showPassword,
    setShowPassword,
    errorMessage,
    setErrorMessage,
    isBusy,
    isRestoringSession,
    hasRedirect: searchParams.has('redirect'),
    handleLoginSubmit,
    handleSignupSubmit,
    handleGoogleSuccess,
    handleGoogleError,
  };
}
