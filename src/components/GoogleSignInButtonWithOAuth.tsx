'use client';

import { useEffect, useRef } from 'react';
import { useGoogleOAuth } from '@react-oauth/google';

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
    ux_mode?: 'popup' | 'redirect';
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

  useEffect(() => {
    if (!scriptLoadedSuccessfully || disabled) return;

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
        ux_mode: 'popup',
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
  }, [clientId, disabled, mode, scriptLoadedSuccessfully]);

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
