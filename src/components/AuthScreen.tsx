'use client';
import Button from '@/components/ui/Button';

import { useRouter, useSearchParams } from 'next/navigation';
import { FormEvent, useEffect, useState } from 'react';
import AuthLayout, {
  AuthCard,
  AuthDivider,
} from '@/components/auth/AuthLayout';
import AuthModeToggle from '@/components/auth/AuthModeToggle';
import GoogleSignInButton from '@/components/GoogleSignInButton';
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

const inputClassName =
  'auth-input w-full rounded-lg border px-3 py-2.5 text-sm outline-none transition-colors disabled:opacity-60';

/** Tokens arrived, but the browser refused to store the login cookies. */
class SessionNotSavedError extends Error {}

function getAuthErrorMessage(error: unknown, fallback: string) {
  if (error instanceof SessionNotSavedError) {
    return 'Your browser didn’t save the login. Check that cookies are allowed and the address starts with https://, then try again.';
  }
  return getApiErrorMessage(error, fallback);
}

export default function AuthScreen() {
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
      const redirectTo = searchParams.get('redirect') || '/dashboard';
      router.replace(redirectTo);
    }

    void restoreFromRefreshCookie();
    return () => {
      cancelled = true;
    };
  }, [router, searchParams, syncSessionFromCookies]);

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
      showToast('Login successful!');

      const redirectTo = searchParams.get('redirect') || '/dashboard';
      router.push(redirectTo);
    } catch (error) {
      const message = getAuthErrorMessage(
        error,
        'Login failed. Please check your credentials and try again.',
      );

      setErrorMessage(message);
      showToast(message, 'error');
      setIsSubmitting(false);
    }
  }

  async function handleSignupSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting || isSigningUp) return;

    setErrorMessage('');

    if (password !== confirmPassword) {
      const message = 'Passwords do not match.';
      setErrorMessage(message);
      showToast(message, 'error');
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
        showToast('Account created successfully!');
        router.push('/dashboard');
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

      setErrorMessage(message);
      showToast(message, 'error');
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
    showToast(successMessage);

    const redirectTo = searchParams.get('redirect') || '/dashboard';
    router.push(redirectTo);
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

      setErrorMessage(message);
      showToast(message, 'error');
      setIsSubmitting(false);
    }
  }

  function handleGoogleError() {
    const message =
      'Google sign-in isn’t available in this preview. Use email here, or open http://localhost:3000 in Chrome/Safari.';
    setErrorMessage(message);
    showToast(message, 'error');
  }

  const isLogin = mode === 'login';
  const isBusy =
    isSubmitting ||
    isLoggingIn ||
    isSigningUp ||
    isGoogleLoggingIn ||
    isGoogleSigningUp ||
    isRestoringSession;

  if (isRestoringSession) {
    return (
      <AuthLayout>
        <AuthCard
          title="Restoring session"
          subtitle="Refreshing your access token — you will be redirected shortly."
        >
          <p className="text-sm text-muted-foreground">Please wait…</p>
        </AuthCard>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <AuthCard
        title={isLogin ? 'Welcome Back' : 'Create Account'}
        subtitle={
          isLogin
            ? 'Please enter your credentials to access your secure portal.'
            : 'Request access to your secure Veyron portal.'
        }
      >
        <AuthModeToggle mode={mode} onChange={setMode} disabled={isBusy} />

        {isLogin ? (
          <form onSubmit={handleLoginSubmit} className="space-y-5">
            {errorMessage ? <AuthError message={errorMessage} /> : null}

            <AuthField label="Email Address" htmlFor="email">
              <div className="relative">
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  disabled={isBusy}
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="name@securecore.tech"
                  className={`${inputClassName} pr-10`}
                />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                  @
                </span>
              </div>
            </AuthField>

            <AuthField
              label="Password"
              htmlFor="password"
              action={
                <Button variant="none"
                  type="button"
                  className="text-sm font-medium text-accent hover:underline"
                >
                  Forgot password?
                </Button>
              }
            >
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  disabled={isBusy}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="••••••••"
                  className={`${inputClassName} pr-10`}
                />
                <Button variant="none"
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                </Button>
              </div>
            </AuthField>

            <Button variant="primary" size="lg"
              type="submit"
              disabled={isBusy}
              aria-busy={isBusy}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-accent-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isBusy ? 'Signing in...' : 'Sign In'}
              {!isBusy ? <ArrowIcon /> : null}
            </Button>
          </form>
        ) : (
          <form onSubmit={(event) => void handleSignupSubmit(event)} className="space-y-5">
            {errorMessage ? <AuthError message={errorMessage} /> : null}

            <AuthField label="Full Name" htmlFor="name">
              <input
                id="name"
                type="text"
                autoComplete="name"
                required
                disabled={isBusy}
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Jane Doe"
                className={inputClassName}
              />
            </AuthField>

            <AuthField label="Email Address" htmlFor="signup-email">
              <div className="relative">
                <input
                  id="signup-email"
                  type="email"
                  autoComplete="email"
                  required
                  disabled={isBusy}
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="name@securecore.tech"
                  className={`${inputClassName} pr-10`}
                />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                  @
                </span>
              </div>
            </AuthField>

            <AuthField label="Password" htmlFor="signup-password">
              <div className="relative">
                <input
                  id="signup-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  disabled={isBusy}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Create a password"
                  className={`${inputClassName} pr-10`}
                />
                <Button variant="none"
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </Button>
              </div>
            </AuthField>

            <AuthField label="Confirm Password" htmlFor="confirm-password">
              <input
                id="confirm-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                disabled={isBusy}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Confirm your password"
                className={inputClassName}
              />
            </AuthField>

            <Button variant="primary" size="lg"
              type="submit"
              disabled={isBusy}
              aria-busy={isBusy}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-accent-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 dark:text-black"
            >
              {isBusy ? 'Creating account...' : 'Create Account'}
              {!isBusy ? <ArrowIcon /> : null}
            </Button>
          </form>
        )}

        <div className="mt-6 space-y-4">
          <AuthDivider />
          <GoogleSignInButton
            label={isLogin ? 'Continue with Google' : 'Sign up with Google'}
            mode={mode}
            disabled={isBusy}
            onSuccess={(idToken) => {
              void handleGoogleSuccess(idToken);
            }}
            onError={handleGoogleError}
          />
        </div>
      </AuthCard>
    </AuthLayout>
  );
}

function AuthField({
  label,
  htmlFor,
  action,
  children,
}: {
  label: string;
  htmlFor: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label htmlFor={htmlFor} className="auth-label text-sm font-semibold">
          {label}
        </label>
        {action}
      </div>
      {children}
    </div>
  );
}

function AuthError({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="rounded-lg border border-red-500/40 bg-red-500/15 px-4 py-3 text-sm font-medium text-red-500 dark:text-red-400"
    >
      {message}
    </div>
  );
}

function ArrowIcon() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className="size-4"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function EyeIcon() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className="size-4"
    >
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className="size-4"
    >
      <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
      <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
      <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
      <line x1="2" x2="22" y1="2" y2="22" />
    </svg>
  );
}
