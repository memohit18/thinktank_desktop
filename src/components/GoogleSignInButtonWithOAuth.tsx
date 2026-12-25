'use client';
import Button from '@/components/ui/Button';

import { useEffect, useRef, useState } from 'react';
import { useGoogleOAuth } from '@react-oauth/google';
import {
  installGsiConsoleFilter,
  isEmbeddedAuthBrowser,
} from '@/lib/auth/googleSignInEnvironment';

type GoogleSignInButtonProps = {
  label?: string;
  mode?: 'login' | 'signup';
  onSuccess?: (idToken: string) => void;
  onError?: () => void;
  disabled?: boolean;
};

type GoogleAccountsId = {
  initialize: (config: {
    client_id: string;
    callback: (response: { credential?: string }) => void;
    auto_select?: boolean;
    cancel_on_tap_outside?: boolean;
    context?: 'signin' | 'signup' | 'use';
    itp_support?: boolean;
    use_fedcm_for_button?: boolean;
    use_fedcm_for_prompt?: boolean;
  }) => void;
  renderButton: (
    parent: HTMLElement,
    options: {
      type?: 'standard' | 'icon';
      theme?: 'outline' | 'filled_blue' | 'filled_black';
      size?: 'large' | 'medium' | 'small';
      text?: 'signin_with' | 'signup_with' | 'continue_with' | 'signin';
      shape?: 'rectangular' | 'pill' | 'circle' | 'square';
      width?: number;
      logo_alignment?: 'left' | 'center';
    },
  ) => void;
};

function getGoogleAccountsId(): GoogleAccountsId | null {
  const google = (
    window as Window & {
      google?: { accounts?: { id?: GoogleAccountsId } };
    }
  ).google;
  return google?.accounts?.id ?? null;
}

function buttonWidthFor(container: HTMLElement) {
  return Math.round(
    Math.min(Math.max(container.offsetWidth || 320, 240), 400),
  );
}

function GoogleIcon() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-5 shrink-0">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

/**
 * Standard GIS button (credential JWT → auth-service idToken).
 * Skips GIS entirely in Cursor/Electron (popup + FedCM both fail there).
 * Filters [GSI_LOGGER] console.error so Next.dev doesn't overlay noise.
 */
export default function GoogleSignInButtonWithOAuth({
  label = 'Continue with Google',
  mode = 'login',
  onSuccess,
  onError,
  disabled = false,
}: GoogleSignInButtonProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const lastWidthRef = useRef(0);
  const { clientId, scriptLoadedSuccessfully } = useGoogleOAuth();
  const onSuccessRef = useRef(onSuccess);
  const onErrorRef = useRef(onError);
  onSuccessRef.current = onSuccess;
  onErrorRef.current = onError;

  const [embedded, setEmbedded] = useState(false);

  useEffect(() => {
    setEmbedded(isEmbeddedAuthBrowser());
  }, []);

  useEffect(() => {
    return installGsiConsoleFilter();
  }, []);

  useEffect(() => {
    if (embedded || !scriptLoadedSuccessfully || disabled) return;

    const container = containerRef.current;
    const accountsId = getGoogleAccountsId();
    if (!container || !accountsId || !clientId) return;

    const render = (force = false) => {
      const width = buttonWidthFor(container);
      if (!force && Math.abs(width - lastWidthRef.current) < 8) return;
      lastWidthRef.current = width;

      accountsId.initialize({
        client_id: clientId,
        callback: (response) => {
          if (response.credential) {
            onSuccessRef.current?.(response.credential);
            return;
          }
          onErrorRef.current?.();
        },
        auto_select: false,
        cancel_on_tap_outside: true,
        context: mode === 'signup' ? 'signup' : 'signin',
        itp_support: true,
        use_fedcm_for_button: false,
        use_fedcm_for_prompt: false,
      });

      container.innerHTML = '';
      accountsId.renderButton(container, {
        type: 'standard',
        theme: 'outline',
        size: 'large',
        text: mode === 'signup' ? 'signup_with' : 'continue_with',
        shape: 'rectangular',
        width,
        logo_alignment: 'left',
      });
    };

    render(true);

    const observer = new ResizeObserver(() => {
      render();
    });
    observer.observe(container);

    return () => {
      observer.disconnect();
      container.innerHTML = '';
      lastWidthRef.current = 0;
    };
  }, [clientId, disabled, embedded, mode, scriptLoadedSuccessfully]);

  if (embedded) {
    return (
      <div className="space-y-2">
        <Button variant="none"
          type="button"
          disabled={disabled}
          onClick={() => onErrorRef.current?.()}
          className="flex w-full items-center justify-center gap-3 rounded-lg border border-border bg-background px-4 py-2.5 text-sm font-medium max-lg:h-[3.125rem] max-lg:rounded-2xl max-lg:border-input max-lg:bg-card max-lg:text-[15px] max-lg:font-semibold text-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <GoogleIcon />
          {label}
        </Button>
        <p className="text-center text-xs text-muted-foreground">
          Google sign-in needs Chrome or Safari. In this preview, use email
          instead.
        </p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      role="group"
      aria-label={label}
      className={`flex min-h-11 w-full items-center justify-center overflow-hidden ${
        disabled ? 'pointer-events-none opacity-60' : ''
      }`}
    />
  );
}
