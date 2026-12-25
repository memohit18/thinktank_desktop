'use client';

import { ArrowRight, Check } from 'lucide-react';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react';
import AuthTiles, { type TileLayout } from '@/components/auth/phone/AuthTiles';
import { RestoringText } from '@/components/auth/phone/PhoneSessionLoading';
import GoogleSignInButton from '@/components/GoogleSignInButton';
import Button from '@/components/ui/Button';
import { useAuthForm } from '@/hooks/useAuthForm';
import styles from './phoneAuth.module.css';

/** The button's tick, then the tiles' trip to Home. Matches the CSS timings. */
const TICK_MS = 520;
const LANDING_MS = 750;

const wait = (ms: number) =>
  new Promise<void>((resolve) => window.setTimeout(resolve, ms));

/** Phone and tablet sign-in: four tiles that move between the steps. */
export default function PhoneAuthScreen() {
  const [success, setSuccess] = useState<'none' | 'tick' | 'landing'>('none');
  const celebrate = useCallback(async (path: string) => {
    setSuccess('tick');
    await wait(TICK_MS);
    if (path !== '/dashboard') return;
    setSuccess('landing');
    await wait(LANDING_MS);
  }, []);
  const form = useAuthForm({ toastErrors: false, onSuccess: celebrate });

  const [hasEntered, setHasEntered] = useState(false);
  useEffect(() => {
    // One painted frame off screen, so the tiles have somewhere to slide from.
    const timer = window.setTimeout(() => setHasEntered(true), 60);
    return () => window.clearTimeout(timer);
  }, []);

  // Links that ask for a form, such as an expired session, skip the welcome.
  const [leftWelcome, setLeftWelcome] = useState(form.hasRedirect);
  const showsForm = leftWelcome || form.mode === 'signup';
  const [passwordFocused, setPasswordFocused] = useState(false);

  function goTo(mode: 'login' | 'signup') {
    form.setMode(mode);
    form.setErrorMessage('');
    form.setPassword('');
    form.setConfirmPassword('');
    form.setShowPassword(false);
    setPasswordFocused(false);
    setLeftWelcome(true);
  }

  let step: 'welcome' | 'signin' | 'signup' | 'restore' = 'welcome';
  if (form.isRestoringSession) step = 'restore';
  else if (showsForm) step = form.mode === 'signup' ? 'signup' : 'signin';

  const answers = [
    form.name.trim().length > 1,
    /.+@.+\..+/.test(form.email),
    form.password.length > 0,
    form.confirmPassword.length > 0 &&
      form.confirmPassword === form.password,
  ];
  const submitState =
    success !== 'none' ? 'done' : form.isBusy ? 'busy' : 'idle';
  const leaving = success === 'landing' || undefined;
  const fieldProps = { disabled: form.isBusy, required: true };

  /** Editing a field after an error clears it, which straightens the tiles. */
  const onEdit = (setValue: (value: string) => void) => (value: string) => {
    if (form.errorMessage) form.setErrorMessage('');
    setValue(value);
  };

  let layout: TileLayout = step;
  if (success === 'landing') layout = 'home';
  else if (!hasEntered) layout = 'offstage';

  const eyeButton = (
    <button
      type="button"
      aria-label={form.showPassword ? 'Hide password' : 'Show password'}
      aria-pressed={form.showPassword}
      // Keeps the caret in the field, and the phone keyboard open.
      onPointerDown={(event) => event.preventDefault()}
      onClick={() => form.setShowPassword((shown) => !shown)}
      className="absolute right-[3px] top-[3px] grid size-11 place-items-center rounded-xl text-foreground"
    >
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        className="size-5 fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round]"
      >
        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
        <circle cx="12" cy="12" r="3" />
        <path className={styles.slash} d="M3 3l18 18" />
      </svg>
    </button>
  );

  const googleButton = (
    <GoogleSignInButton
      label="Continue with Google"
      mode={form.mode}
      disabled={form.isBusy}
      onSuccess={(idToken) => void form.handleGoogleSuccess(idToken)}
      onError={form.handleGoogleError}
    />
  );

  return (
    <div className="overflow-x-clip bg-background text-foreground">
      <main className={styles.stage}>
        <AuthTiles
          layout={layout}
          shut={
            step === 'signin' &&
            success === 'none' &&
            passwordFocused &&
            !form.showPassword &&
            !form.errorMessage
          }
          fallen={step === 'signin' && Boolean(form.errorMessage)}
          lit={step === 'signup' ? answers : undefined}
          typed={
            step === 'signin'
              ? form.email.length
              : answers.filter(Boolean).length
          }
        />

        {step === 'welcome' ? (
          <section
            key="welcome"
            className={`${styles.pane} ${styles.welcomePane}`}
          >
            <h1 className="text-[40px] font-bold leading-[44px] tracking-[-1.2px]">
              Train, build,
              <br />
              get hired.
            </h1>
            <p className="mt-3 text-[15px] leading-[22px] text-foreground/75">
              Your fitness plan, job search, coding practice and system designs
              in one app.
            </p>
            <div className="mt-auto flex flex-col gap-2 pt-6">
              <SubmitButton
                type="button"
                label="Create account"
                onClick={() => goTo('signup')}
              />
              <button
                type="button"
                onClick={() => goTo('login')}
                className="min-h-11 text-[13px] font-semibold"
              >
                I already have an account
              </button>
            </div>
          </section>
        ) : null}

        {step === 'signin' ? (
          <section
            key="signin"
            data-leaving={leaving}
            className={`${styles.pane} ${styles.signinPane}`}
          >
            <Heading
              title="Welcome back"
              intro="Your plan is where you left it."
            />
            <form
              onSubmit={(event) => void form.handleLoginSubmit(event)}
              className="mt-5 flex flex-col"
            >
              <Field
                {...fieldProps}
                id="phone-email"
                label="Email address"
                type="email"
                autoComplete="email"
                placeholder="name@example.com"
                value={form.email}
                onValue={onEdit(form.setEmail)}
              />
              <Field
                {...fieldProps}
                id="phone-password"
                className="mt-3"
                label="Password"
                type={form.showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Your password"
                value={form.password}
                onValue={onEdit(form.setPassword)}
                onFocus={() => setPasswordFocused(true)}
                onBlur={() => setPasswordFocused(false)}
                error={form.errorMessage}
                action={eyeButton}
              />
              <SubmitButton
                className="mt-6"
                label="Sign in"
                state={submitState}
              />
            </form>
            <div className="mt-3">{googleButton}</div>
            <SwitchLink
              question="New here?"
              action="Create an account"
              disabled={form.isBusy}
              onClick={() => goTo('signup')}
            />
          </section>
        ) : null}

        {step === 'signup' ? (
          <section
            key="signup"
            data-leaving={leaving}
            className={`${styles.pane} ${styles.signupPane}`}
          >
            <Heading
              title="Create your account"
              intro="Each answer switches on a tile."
            />
            <form
              onSubmit={(event) => void form.handleSignupSubmit(event)}
              className="mt-4 flex flex-col gap-2.5"
            >
              <Field
                {...fieldProps}
                id="phone-name"
                label="Full name"
                autoComplete="name"
                placeholder="Your name"
                value={form.name}
                onValue={onEdit(form.setName)}
              />
              <Field
                {...fieldProps}
                id="phone-new-email"
                label="Email address"
                type="email"
                autoComplete="email"
                placeholder="name@example.com"
                value={form.email}
                onValue={onEdit(form.setEmail)}
              />
              <Field
                {...fieldProps}
                id="phone-new-password"
                label="Password"
                type={form.showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Your password"
                value={form.password}
                onValue={onEdit(form.setPassword)}
                action={eyeButton}
              />
              <Field
                {...fieldProps}
                id="phone-repeat-password"
                label="Repeat password"
                type={form.showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Type it again"
                value={form.confirmPassword}
                onValue={onEdit(form.setConfirmPassword)}
                error={form.errorMessage}
              />
              <SubmitButton
                className="mt-1.5"
                label="Create account"
                state={submitState}
              />
            </form>
            <div className="mt-3">{googleButton}</div>
            <SwitchLink
              question="Have an account?"
              action="Sign in"
              disabled={form.isBusy}
              onClick={() => goTo('login')}
            />
          </section>
        ) : null}

        {step === 'restore' ? <RestoringText /> : null}
      </main>
    </div>
  );
}

function Heading({ title, intro }: { title: string; intro: string }) {
  const ref = useRef<HTMLHeadingElement>(null);

  // Tells screen readers that the step changed, without opening the keyboard.
  useEffect(() => ref.current?.focus({ preventScroll: true }), []);

  return (
    <header>
      <h1
        ref={ref}
        tabIndex={-1}
        className="text-[28px] font-bold leading-[34px] tracking-[-0.6px] outline-none"
      >
        {title}
      </h1>
      <p className="mt-1 text-[15px] leading-[22px] text-foreground/75">
        {intro}
      </p>
    </header>
  );
}

type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  id: string;
  label: string;
  onValue: (value: string) => void;
  error?: string;
  action?: ReactNode;
};

function Field({
  id,
  label,
  onValue,
  error,
  action,
  className = '',
  ...input
}: FieldProps) {
  return (
    <div className={className}>
      <label
        htmlFor={id}
        className="mb-1.5 block text-[13px] font-semibold leading-[18px]"
      >
        {label}
      </label>
      <div className="relative">
        <input
          {...input}
          id={id}
          onChange={(event) => onValue(event.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`${styles.input} ${action ? 'pr-13' : ''}`}
        />
        {action}
      </div>
      {error ? (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-2.5 text-[13px] font-semibold leading-[18px] text-[var(--difficulty-hard-text)]"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}

type SubmitButtonProps = {
  label: string;
  state?: 'idle' | 'busy' | 'done';
  type?: 'submit' | 'button';
  className?: string;
  onClick?: () => void;
};

function SubmitButton({
  label,
  state = 'idle',
  type = 'submit',
  className = '',
  onClick,
}: SubmitButtonProps) {
  const Icon = state === 'done' ? Check : ArrowRight;
  return (
    <Button
      variant="none"
      type={type}
      onClick={onClick}
      // Not `disabled`, which would fade the spinner and the tick.
      aria-disabled={state !== 'idle'}
      aria-busy={state === 'busy'}
      data-state={state}
      className={`${styles.submit} ${className}`}
    >
      <span className={styles.submitLabel}>{label}</span>
      <span className={styles.submitIcon}>
        <Icon aria-hidden className="size-[18px]" strokeWidth={2.5} />
      </span>
    </Button>
  );
}

function SwitchLink({
  question,
  action,
  disabled,
  onClick,
}: {
  question: string;
  action: string;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <p className="mt-auto pt-3 text-center text-[13px] font-semibold">
      {question}{' '}
      <button
        type="button"
        disabled={disabled}
        onClick={onClick}
        className="min-h-11 underline underline-offset-4"
      >
        {action}
      </button>
    </p>
  );
}
